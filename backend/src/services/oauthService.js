/**
 * OAuthService - Zero-dependency OAuth 2.0 integration for GitHub and Google
 * Uses Node.js built-in fetch and crypto for CSRF state protection.
 */

const crypto = require('crypto');
const { normalizeName } = require('../utils/nameCase');

const STATE_COOKIE_NAME = 'alumni_oauth_state';

function getBaseUrl(req) {
  return (process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
}

function getProviderConfig(provider, req) {
  const baseUrl = getBaseUrl(req);
  if (provider === 'github') {
    return {
      provider: 'github',
      clientId: (process.env.GITHUB_CLIENT_ID || '').trim(),
      clientSecret: (process.env.GITHUB_CLIENT_SECRET || '').trim(),
      callbackUrl: `${baseUrl}/auth/github/callback`
    };
  }
  if (provider === 'google') {
    return {
      provider: 'google',
      clientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
      clientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),
      callbackUrl: `${baseUrl}/auth/google/callback`
    };
  }
  return null;
}

const OAuthService = {
  STATE_COOKIE_NAME,

  isConfigured(provider, req) {
    const cfg = getProviderConfig(provider, req);
    return Boolean(cfg && cfg.clientId && cfg.clientSecret);
  },

  generateState() {
    return crypto.randomBytes(24).toString('hex');
  },

  buildAuthorizationUrl(provider, req, state) {
    const cfg = getProviderConfig(provider, req);
    if (!cfg || !cfg.clientId || !cfg.clientSecret) {
      return null;
    }

    if (provider === 'github') {
      const params = new URLSearchParams({
        client_id: cfg.clientId,
        redirect_uri: cfg.callbackUrl,
        scope: 'read:user user:email',
        state
      });
      return `https://github.com/login/oauth/authorize?${params.toString()}`;
    }

    if (provider === 'google') {
      const params = new URLSearchParams({
        client_id: cfg.clientId,
        redirect_uri: cfg.callbackUrl,
        response_type: 'code',
        scope: 'openid email profile',
        access_type: 'online',
        prompt: 'select_account',
        state
      });
      return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    }

    return null;
  },

  async exchangeCodeForProfile(provider, code, req) {
    const cfg = getProviderConfig(provider, req);
    if (!cfg || !cfg.clientId || !cfg.clientSecret) {
      throw new Error(`${provider} OAuth yapılandırması eksik.`);
    }

    if (provider === 'github') {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: cfg.clientId,
          client_secret: cfg.clientSecret,
          code,
          redirect_uri: cfg.callbackUrl
        })
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(`GitHub token alınamadı: ${tokenData.error_description || tokenData.error || tokenRes.status}`);
      }

      const accessToken = tokenData.access_token;
      const [userRes, emailsRes] = await Promise.all([
        fetch('https://api.github.com/user', {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/vnd.github+json',
            'User-Agent': 'IU-YBS-Alumni-Portal'
          }
        }),
        fetch('https://api.github.com/user/emails', {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/vnd.github+json',
            'User-Agent': 'IU-YBS-Alumni-Portal'
          }
        })
      ]);

      const ghUser = await userRes.json();
      // Only a verified address may be used: the account is matched by email, so an unverified
      // address someone merely typed into GitHub would let them sign in as its real owner.
      let email = null;
      if (emailsRes.ok) {
        const emails = await emailsRes.json();
        const verified = Array.isArray(emails)
          ? emails.find(e => e.primary && e.verified) || emails.find(e => e.verified)
          : null;
        if (verified) email = verified.email;
      }

      if (!email) {
        throw new Error('GitHub hesabınızdan doğrulanmış bir e-posta adresi alınamadı.');
      }

      const fullName = (ghUser.name || ghUser.login || email.split('@')[0]).trim();
      const parts = fullName.split(/\s+/);
      const firstName = normalizeName(parts[0] || 'GitHub');
      const lastName = normalizeName(parts.length > 1 ? parts.slice(1).join(' ') : 'User');

      return {
        provider: 'github',
        providerUserId: String(ghUser.id),
        email: email.toLowerCase(),
        firstName,
        lastName,
        avatarUrl: ghUser.avatar_url || null
      };
    }

    if (provider === 'google') {
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: cfg.clientId,
          client_secret: cfg.clientSecret,
          code,
          grant_type: 'authorization_code',
          redirect_uri: cfg.callbackUrl
        })
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(`Google token alınamadı: ${tokenData.error_description || tokenData.error || tokenRes.status}`);
      }

      const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
      });
      const gUser = await userRes.json();
      if (!userRes.ok || !gUser.email) {
        throw new Error('Google hesabınızdan e-posta bilgisi alınamadı.');
      }
      // Same rule as GitHub: never match an account by an unverified address
      if (gUser.email_verified !== true && gUser.email_verified !== 'true') {
        throw new Error('Google hesabınızın e-posta adresi doğrulanmamış.');
      }

      return {
        provider: 'google',
        providerUserId: String(gUser.sub),
        email: gUser.email.toLowerCase(),
        firstName: normalizeName(gUser.given_name || gUser.name || 'Google'),
        lastName: normalizeName(gUser.family_name || 'User'),
        avatarUrl: gUser.picture || null
      };
    }

    throw new Error(`Desteklenmeyen OAuth sağlayıcısı: ${provider}`);
  }
};

module.exports = OAuthService;
