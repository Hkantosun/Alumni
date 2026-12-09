/**
 * MailService - Outbound Mailing Service via Mailtrap HTTP API
 * Docs: https://docs.mailtrap.io/api-docs
 *
 * Supports:
 *   - Sandbox API: POST https://sandbox.api.mailtrap.io/api/send/{MAILTRAP_INBOX_ID}
 *   - Live Sending API: POST https://send.api.mailtrap.io/api/send
 */

const { logErrorToFile } = require('../utils/fileLogger');

function getMailtrapEndpoint(modeOverride = null) {
  const mode = (modeOverride || process.env.MAILTRAP_MODE || 'live').toLowerCase();
  if (mode === 'live' || mode === 'production') {
    return 'https://send.api.mailtrap.io/api/send';
  }
  const inboxId = process.env.MAILTRAP_INBOX_ID;
  if (!inboxId) {
    throw new Error('MAILTRAP_INBOX_ID is required when MAILTRAP_MODE=sandbox');
  }
  return `https://sandbox.api.mailtrap.io/api/send/${inboxId}`;
}

async function postToMailtrap(endpoint, token, payload) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const rawBody = await response.text();
  let parsed = null;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    parsed = { raw: rawBody };
  }

  return { ok: response.ok, status: response.status, parsed };
}

const MailService = {
  /**
   * True when an email provider is set up. Without it, sign-up skips email verification
   * (accounts are verified at once) and password reset by email is unavailable.
   */
  isConfigured() {
    return Boolean((process.env.MAILTRAP_API_TOKEN || '').trim());
  },

  /**
   * Low-level Mailtrap API sender (Live Sending API with optional Sandbox fallback)
   */
  async sendEmail({ toEmail, toName, subject, text, html, category = 'Transactional' }) {
    const token = process.env.MAILTRAP_API_TOKEN;
    if (!token) {
      throw new Error('MAILTRAP_API_TOKEN is not configured in environment variables.');
    }

    const mode = (process.env.MAILTRAP_MODE || 'live').toLowerCase();
    const endpoint = getMailtrapEndpoint(mode);
    const fromEmail = process.env.MAIL_FROM_EMAIL || 'hello@demomailtrap.co';
    const fromName = process.env.MAIL_FROM_NAME || 'IU YBS Mezun Portali';

    const demoRedirectTo = (process.env.MAILTRAP_DEMO_REDIRECT_TO || '').trim();
    const effectiveToEmail = (mode === 'live' || mode === 'production') && demoRedirectTo
      ? demoRedirectTo
      : toEmail;
    const effectiveSubject = effectiveToEmail.toLowerCase() !== String(toEmail).toLowerCase()
      ? `${subject} [Alıcı: ${toEmail}]`
      : subject;

    const payload = {
      from: { email: fromEmail, name: fromName },
      to: [{ email: effectiveToEmail, name: toName || effectiveToEmail }],
      subject: effectiveSubject,
      text,
      html,
      category
    };

    const result = await postToMailtrap(endpoint, token, payload);
    if (result.ok) {
      return {
        ...result.parsed,
        deliveryMode: effectiveToEmail !== toEmail ? 'live_demo_redirect' : mode,
        deliveredTo: effectiveToEmail,
        originalTo: toEmail
      };
    }

    // Optional fallback to Mailtrap Sandbox when Demo Domain returns 403 for non-owner recipients
    const allowFallback = String(process.env.MAILTRAP_FALLBACK_SANDBOX || 'true').toLowerCase() === 'true';
    if ((mode === 'live' || mode === 'production') && allowFallback && process.env.MAILTRAP_INBOX_ID) {
      const sandboxEndpoint = getMailtrapEndpoint('sandbox');
      const fallbackResult = await postToMailtrap(sandboxEndpoint, token, payload);
      if (fallbackResult.ok) {
        return { ...fallbackResult.parsed, deliveryMode: 'sandbox_fallback', deliveredTo: 'Mailtrap Sandbox' };
      }
    }

    const errMsg = `Mailtrap API Error (${result.status}): ${JSON.stringify(result.parsed)}`;
    logErrorToFile({
      statusCode: result.status,
      method: 'POST',
      url: endpoint,
      reason: errMsg
    });
    throw new Error(errMsg);
  },

  /**
   * Send Email Verification Code + Clickable Link after Registration
   */
  async sendVerificationEmail({ toEmail, toName, code, verifyUrl }) {
    const subject = 'İÜ YBS Portal — E-posta Adresinizi Doğrulayın';
    const text = [
      `Merhaba ${toName || ''},`,
      '',
      'İstanbul Üniversitesi YBS Mezun & Kariyer Portalına hoş geldiniz!',
      '',
      `E-posta doğrulama kodunuz: ${code}`,
      '',
      `Veya doğrudan doğrulamak için bu bağlantıya tıklayın: ${verifyUrl}`,
      '',
      'Bu kod 24 saat boyunca geçerlidir.'
    ].join('\n');

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #1c1c1e; background: #ffffff; border: 1px solid #e5e5e5; border-radius: 12px;">
        <div style="margin-bottom: 20px;">
          <span style="display: inline-block; background: #00d4a4; color: #0a0a0a; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 9999px;">İÜ YBS PORTAL</span>
        </div>
        <h1 style="font-size: 22px; font-weight: 600; color: #0a0a0a; margin: 0 0 10px;">E-posta Adresinizi Doğrulayın</h1>
        <p style="font-size: 15px; line-height: 1.5; color: #5a5a5c; margin: 0 0 20px;">
          Merhaba <strong>${toName || 'Kullanıcı'}</strong>, kaydınızı tamamlamak ve portala giriş yapabilmek için aşağıdaki 6 haneli doğrulama kodunu girin veya doğrulama butonuna tıklayın.
        </p>
        <div style="background: #f7f7f7; border: 1px solid #e5e5e5; border-radius: 10px; padding: 20px; text-align: center; margin-bottom: 22px;">
          <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.6px; color: #5a5a5c; margin-bottom: 6px;">Doğrulama Kodu</div>
          <div style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #0a0a0a;">${code}</div>
        </div>
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${verifyUrl}" style="display: inline-block; background: #0a0a0a; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 9999px;">E-postamı Doğrula →</a>
        </div>
        <p style="font-size: 12px; color: #888888; margin: 0; border-top: 1px solid #ededed; padding-top: 14px;">
          Bu kod 24 saat boyunca geçerlidir. Eğer bu kaydı siz oluşturmadıysanız bu e-postayı dikkate almayabilirsiniz.
        </p>
      </div>
    `;

    return this.sendEmail({
      toEmail,
      toName,
      subject,
      text,
      html,
      category: 'Email Verification'
    });
  },

  /**
   * Send Password Reset Code + Clickable Link
   */
  async sendPasswordResetEmail({ toEmail, toName, code, resetUrl }) {
    const subject = 'İÜ YBS Portal — Şifre Sıfırlama Talebi';
    const text = [
      `Merhaba ${toName || ''},`,
      '',
      'İstanbul Üniversitesi YBS Portalı hesabınız için şifre sıfırlama talebi aldık.',
      '',
      `Şifre sıfırlama kodunuz: ${code}`,
      '',
      `Veya doğrudan şifrenizi sıfırlamak için bu bağlantıya tıklayın: ${resetUrl}`,
      '',
      'Bu kod ve bağlantı 1 saat boyunca geçerlidir. Talebi siz oluşturmadıysanız bu e-postayı dikkate almayın.'
    ].join('\n');

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #1c1c1e; background: #ffffff; border: 1px solid #e5e5e5; border-radius: 12px;">
        <div style="margin-bottom: 20px;">
          <span style="display: inline-block; background: #0a0a0a; color: #ffffff; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 9999px;">İÜ YBS PORTAL • GÜVENLİK</span>
        </div>
        <h1 style="font-size: 22px; font-weight: 600; color: #0a0a0a; margin: 0 0 10px;">Şifrenizi Sıfırlayın</h1>
        <p style="font-size: 15px; line-height: 1.5; color: #5a5a5c; margin: 0 0 20px;">
          Merhaba <strong>${toName || 'Kullanıcı'}</strong>, hesabınız için şifre sıfırlama talebi oluşturuldu. Aşağıdaki 6 haneli kodu kullanarak veya butona tıklayarak yeni şifrenizi belirleyebilirsiniz.
        </p>
        <div style="background: #f7f7f7; border: 1px solid #e5e5e5; border-radius: 10px; padding: 20px; text-align: center; margin-bottom: 22px;">
          <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.6px; color: #5a5a5c; margin-bottom: 6px;">Şifre Sıfırlama Kodu</div>
          <div style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #0a0a0a;">${code}</div>
        </div>
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${resetUrl}" style="display: inline-block; background: #00d4a4; color: #0a0a0a; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 9999px;">Yeni Şifre Belirle →</a>
        </div>
        <p style="font-size: 12px; color: #888888; margin: 0; border-top: 1px solid #ededed; padding-top: 14px;">
          Bu kod 1 saat boyunca geçerlidir. Eğer bu talebi siz oluşturmadıysanız şifreniz değişmeden güvende kalacaktır.
        </p>
      </div>
    `;

    return this.sendEmail({
      toEmail,
      toName,
      subject,
      text,
      html,
      category: 'Password Reset'
    });
  }
};

module.exports = MailService;
