/**
 * AuthController - Web Controller for User Registration
 */

const UserModel = require('../models/userModel');
const DepartmentModel = require('../models/departmentModel');
const AuthViews = require('../views/authViews');
const MailService = require('../services/mailService');
const OAuthService = require('../services/oauthService');
const {
  parseCookies,
  COOKIE_ATTRS,
  signData,
  verifyData,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie
} = require('../utils/sessionAuth');
const { CLEAR_RETURN_COOKIE, safePath, rememberReturnPath, getReturnPath } = require('../utils/returnTo');

const ALLOWED_SELF_REGISTER_ROLES = ['alumni', 'student', 'academic_staff'];

// A first-time Google/GitHub sign-in waits here (signed, 30 minutes) until the profile is filled in
const OAUTH_PENDING_COOKIE = 'alumni_oauth_pending';
const OAUTH_PENDING_PURPOSE = 'oauth-pending';
const OAUTH_PENDING_TTL = 30 * 60;
const PROVIDER_LABELS = { github: 'GitHub', google: 'Google' };

/**
 * Role, department and role-specific fields, shared by registration and OAuth profile completion.
 * Returns an error message, or null when the fields are valid.
 */
function validateProfileFields(formData, departments) {
  const role = (formData.role || '').trim().toLowerCase();
  const departmentId = parseInt(formData.department_id, 10);

  if (!(formData.first_name || '').trim() || !(formData.last_name || '').trim()) {
    return 'Ad ve soyad alanları zorunludur.';
  }
  if (!ALLOWED_SELF_REGISTER_ROLES.includes(role)) {
    return 'Geçersiz üyelik türü seçildi.';
  }
  if (!departments.find(d => d.id === departmentId)) {
    return 'Lütfen geçerli bir bölüm seçiniz.';
  }

  if (role === 'alumni') {
    const gradYear = parseInt(formData.graduation_year, 10);
    if (isNaN(gradYear) || gradYear < 1950 || gradYear > 2035) {
      return 'Lütfen 1950 veya sonrası için geçerli bir mezuniyet yılı giriniz.';
    }
  } else if (role === 'student') {
    const studentNumber = (formData.student_number || '').trim();
    const enrollmentYear = parseInt(formData.enrollment_year, 10);
    const expectedGradYear = parseInt(formData.expected_graduation_year, 10);
    if (!studentNumber) {
      return 'Öğrenci kaydı için öğrenci numarası zorunludur.';
    }
    if (isNaN(enrollmentYear) || isNaN(expectedGradYear) || expectedGradYear < enrollmentYear) {
      return 'Tahmini mezuniyet yılı, giriş yılından küçük olamaz.';
    }
  } else if (role === 'academic_staff') {
    if (!(formData.academic_title || '').trim()) {
      return 'Akademik personel kaydı için akademik unvan zorunludur.';
    }
  }
  return null;
}

function readOAuthPending(req) {
  return verifyData(parseCookies(req.headers.cookie)[OAUTH_PENDING_COOKIE], OAUTH_PENDING_PURPOSE);
}


const REGISTER_REASONS = {
  basvuru: 'İlana başvurmak için önce kayıt olun.',
  ilan: 'İlan yayınlamak için önce kayıt olun. İlanları mezunlar ve akademik personel yayınlayabilir.'
};

const AuthController = {
  /**
   * GET /register - Render registration form
   */
  async renderRegister(req, res, next) {
    try {
      if (req.user) {
        return res.redirect(safePath(req.query.next) || '/home');
      }
      rememberReturnPath(req, res);
      const departments = await DepartmentModel.getAll();
      res.send(AuthViews.renderRegisterPage({ departments, info: REGISTER_REASONS[req.query.reason] || null }));
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /register - Validate input, create user + role profile in a transaction
   */
  async register(req, res, next) {
    const formData = req.body || {};
    try {
      const departments = await DepartmentModel.getAll();

      const renderError = (statusCode, message) => {
        return res.status(statusCode).send(
          AuthViews.renderRegisterPage({ departments, formData, error: message })
        );
      };

      const firstName = (formData.first_name || '').trim();
      const lastName = (formData.last_name || '').trim();
      const email = (formData.email || '').trim().toLowerCase();
      const password = formData.password || '';
      const confirmPassword = formData.confirm_password || '';
      const role = (formData.role || '').trim().toLowerCase();
      const departmentId = parseInt(formData.department_id, 10);

      if (!firstName || !lastName || !email || !password) {
        return renderError(400, 'Ad, soyad, e-posta ve şifre alanları zorunludur.');
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return renderError(400, 'Lütfen geçerli bir e-posta adresi giriniz.');
      }

      if (password.length < 6) {
        return renderError(400, 'Şifre en az 6 karakter uzunluğunda olmalıdır.');
      }

      if (password !== confirmPassword) {
        return renderError(400, 'Şifre ve şifre tekrarı birbiriyle eşleşmiyor.');
      }

      const profileError = validateProfileFields(formData, departments);
      if (profileError) {
        return renderError(400, profileError);
      }

      // Check existing email early
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return renderError(409, 'Bu e-posta adresi ile sistemde zaten kayıtlı bir hesap bulunmaktadır.');
      }

      const { user, verification } = await UserModel.registerWithProfile(formData);

      // No email provider yet: verify the account at once so the person can sign in
      if (!MailService.isConfigured()) {
        const verifiedUser = await UserModel.verifyEmailByToken(verification.token);
        return res.status(201).send(AuthViews.renderVerifySuccessPage({ user: verifiedUser || user }));
      }

      const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
      const verifyUrl = `${baseUrl}/verify-email?token=${encodeURIComponent(verification.token)}`;

      let infoMessage = `Kayıt oluşturuldu! ${user.email} adresine 6 haneli doğrulama kodu ve doğrulama bağlantısı gönderildi.`;
      let errorMessage = null;

      try {
        const mailResult = await MailService.sendVerificationEmail({
          toEmail: user.email,
          toName: user.name,
          code: verification.code,
          verifyUrl
        });
        if (mailResult && mailResult.deliveryMode === 'live_demo_redirect') {
          infoMessage = `Kayıt oluşturuldu! Doğrulama kodu ${mailResult.deliveredTo} adresine gönderildi.`;
        } else if (mailResult && mailResult.deliveryMode === 'sandbox_fallback') {
          infoMessage = `Kayıt oluşturuldu! Doğrulama maili Mailtrap Sandbox gelen kutusuna gönderildi.`;
        }
      } catch (mailErr) {
        console.error('Mailtrap verification email error:', mailErr.message);
        infoMessage = null;
        errorMessage = `Hesabınız oluşturuldu ancak ${user.email} adresine mail gönderilemedi: ${mailErr.message}`;
      }

      return res.status(201).send(
        AuthViews.renderVerifyEmailPage({
          email: user.email,
          info: infoMessage,
          error: errorMessage
        })
      );
    } catch (err) {
      if (err && err.code === '23505') {
        const departments = await DepartmentModel.getAll().catch(() => []);
        const detail = err.constraint && err.constraint.includes('student_number')
          ? 'Bu öğrenci numarası sistemde zaten kayıtlıdır.'
          : 'Bu e-posta veya benzersiz bilgi sistemde zaten kayıtlıdır.';
        return res.status(409).send(
          AuthViews.renderRegisterPage({ departments, formData, error: detail })
        );
      }
      next(err);
    }
  },

  /**
   * GET /login - Render login form
   */
  renderLogin(req, res) {
    if (req.user) {
      return res.redirect('/home');
    }
    rememberReturnPath(req, res);
    let info = null;
    if (req.query.loggedOut) info = 'Oturumunuz güvenli bir şekilde sonlandırıldı.';
    else if (req.query.next) info = 'Bu sayfayı görmek için giriş yapın. Hesabınız yoksa önce kayıt olun.';
    res.send(AuthViews.renderLoginPage({ info }));
  },

  /**
   * POST /login - Authenticate user and issue signed HttpOnly session cookie
   */
  async login(req, res, next) {
    const formData = req.body || {};
    try {
      const email = (formData.email || '').trim().toLowerCase();
      const password = formData.password || '';
      const rememberMe = formData.remember_me === 'on' || formData.remember_me === true || formData.remember_me === 'true';

      if (!email || !password) {
        return res.status(400).send(
          AuthViews.renderLoginPage({
            formData,
            error: 'E-posta adresi ve şifre alanları zorunludur.'
          })
        );
      }

      const user = await UserModel.findAuthByEmail(email);
      if (!user || !UserModel.verifyPassword(password, user.password_hash)) {
        return res.status(401).send(
          AuthViews.renderLoginPage({
            formData,
            error: 'E-posta adresi veya şifre hatalı.'
          })
        );
      }

      if (!user.is_active) {
        return res.status(403).send(
          AuthViews.renderLoginPage({
            formData,
            error: 'Hesabınız askıya alınmış veya pasif durumdadır. Lütfen yönetici ile iletişime geçiniz.'
          })
        );
      }

      if (!user.is_verified) {
        return res.status(403).send(
          AuthViews.renderVerifyEmailPage({
            email: user.email,
            error: 'Giriş yapmadan önce e-posta adresinizi doğrulamanız gerekmektedir. Mail kutunuzdaki 6 haneli kodu giriniz.'
          })
        );
      }

      const ttlSeconds = rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60;
      const token = signSessionToken(user, ttlSeconds);
      setSessionCookie(res, token, ttlSeconds);

      res.append('Set-Cookie', CLEAR_RETURN_COOKIE);
      return res.redirect(getReturnPath(req) || '/home');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /logout & GET /logout - Clear session cookie and redirect to login
   */
  logout(req, res) {
    clearSessionCookie(res);
    return res.redirect('/login?loggedOut=1');
  },

  /**
   * GET /verify-email - Verify via ?token=... link or show verification code form
   */
  async renderVerifyEmail(req, res, next) {
    try {
      const token = (req.query.token || '').trim();
      if (token) {
        const verifiedUser = await UserModel.verifyEmailByToken(token);
        if (!verifiedUser) {
          return res.status(400).send(
            AuthViews.renderVerifyEmailPage({
              error: 'Doğrulama bağlantısı geçersiz veya süresi dolmuş.'
            })
          );
        }
        return res.send(AuthViews.renderVerifySuccessPage({ user: verifiedUser }));
      }

      return res.send(
        AuthViews.renderVerifyEmailPage({
          email: req.query.email || '',
          info: req.query.info || null
        })
      );
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /verify-email - Verify via email + 6-digit code
   */
  async verifyEmailCode(req, res, next) {
    try {
      const email = (req.body.email || '').trim().toLowerCase();
      const code = (req.body.code || '').trim();

      if (!email || !code) {
        return res.status(400).send(
          AuthViews.renderVerifyEmailPage({
            email,
            error: 'E-posta adresi ve 6 haneli doğrulama kodu zorunludur.'
          })
        );
      }

      const verifiedUser = await UserModel.verifyEmailByCode(email, code);
      if (!verifiedUser) {
        return res.status(400).send(
          AuthViews.renderVerifyEmailPage({
            email,
            error: 'Doğrulama kodu hatalı veya süresi dolmuş.'
          })
        );
      }

      return res.send(AuthViews.renderVerifySuccessPage({ user: verifiedUser }));
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /resend-verification - Generate new code/token and re-send via Mailtrap
   */
  async resendVerification(req, res, next) {
    try {
      const email = (req.body.email || '').trim().toLowerCase();
      if (!email) {
        return res.status(400).send(
          AuthViews.renderVerifyEmailPage({
            error: 'Lütfen doğrulama maili gönderilecek e-posta adresini giriniz.'
          })
        );
      }

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(404).send(
          AuthViews.renderVerifyEmailPage({
            email,
            error: 'Bu e-posta adresine kayıtlı bir hesap bulunamadı.'
          })
        );
      }

      if (user.is_verified) {
        return res.send(AuthViews.renderVerifySuccessPage({ user }));
      }

      const verification = await UserModel.createVerificationToken(user.id);

      // No email provider yet: accounts made before that would otherwise stay locked out
      if (!MailService.isConfigured()) {
        const verifiedUser = await UserModel.verifyEmailByToken(verification.token);
        return res.send(AuthViews.renderVerifySuccessPage({ user: verifiedUser || user }));
      }

      const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
      const verifyUrl = `${baseUrl}/verify-email?token=${encodeURIComponent(verification.token)}`;

      const mailResult = await MailService.sendVerificationEmail({
        toEmail: user.email,
        toName: user.name,
        code: verification.code,
        verifyUrl
      });

      const resendInfo = mailResult && mailResult.deliveryMode === 'sandbox_fallback'
        ? 'Yeni doğrulama kodu Mailtrap Sandbox gelen kutusuna gönderildi.'
        : `Yeni 6 haneli doğrulama kodu ${user.email} adresine gönderildi.`;

      return res.send(
        AuthViews.renderVerifyEmailPage({
          email: user.email,
          info: resendInfo
        })
      );
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /forgot-password - Render forgot password form
   */
  renderForgotPassword(req, res) {
    res.send(AuthViews.renderForgotPasswordPage({ email: req.query.email || '' }));
  },

  /**
   * POST /forgot-password - Create reset token and send email via Mailtrap
   */
  async requestPasswordReset(req, res, next) {
    const email = (req.body.email || '').trim().toLowerCase();
    try {
      if (!email) {
        return res.status(400).send(
          AuthViews.renderForgotPasswordPage({
            error: 'Lütfen kayıtlı e-posta adresinizi giriniz.'
          })
        );
      }

      if (!MailService.isConfigured()) {
        return res.status(503).send(
          AuthViews.renderForgotPasswordPage({
            email,
            error: 'E-posta ile şifre sıfırlama şu anda kullanılamıyor. Şifrenizi sıfırlamak için site yöneticisiyle iletişime geçin.'
          })
        );
      }

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(404).send(
          AuthViews.renderForgotPasswordPage({
            email,
            error: 'Bu e-posta adresine kayıtlı bir kullanıcı bulunamadı.'
          })
        );
      }

      const reset = await UserModel.createPasswordResetToken(user.id);
      const baseUrl = process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`;
      const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(reset.token)}`;

      let resetInfo = `Şifre sıfırlama kodu ve bağlantısı ${user.email} adresine gönderildi.`;
      try {
        const mailResult = await MailService.sendPasswordResetEmail({
          toEmail: user.email,
          toName: user.name,
          code: reset.code,
          resetUrl
        });
        if (mailResult && mailResult.deliveryMode === 'live_demo_redirect') {
          resetInfo = `Şifre sıfırlama kodu ve bağlantısı ${mailResult.deliveredTo} adresine gönderildi.`;
        } else if (mailResult && mailResult.deliveryMode === 'sandbox_fallback') {
          resetInfo = `Şifre sıfırlama kodu ve bağlantısı ${user.email} adına Mailtrap Sandbox gelen kutusuna gönderildi (demo domain kısıtı nedeniyle test kutusuna düştü).`;
        }
      } catch (mailErr) {
        console.error('Mailtrap password reset email error:', mailErr.message);
        return res.status(502).send(
          AuthViews.renderForgotPasswordPage({
            email,
            error: `Şifre sıfırlama maili ${user.email} adresine gönderilemedi: ${mailErr.message}`
          })
        );
      }

      return res.send(
        AuthViews.renderResetPasswordPage({
          email: user.email,
          info: resetInfo
        })
      );
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /reset-password - Render reset password form (supports ?token=... or manual code)
   */
  renderResetPassword(req, res) {
    res.send(
      AuthViews.renderResetPasswordPage({
        email: req.query.email || '',
        token: req.query.token || ''
      })
    );
  },

  /**
   * POST /reset-password - Validate new password and reset via token or (email + code)
   */
  async resetPassword(req, res, next) {
    const email = (req.body.email || '').trim().toLowerCase();
    const code = (req.body.code || '').trim();
    const token = (req.body.token || '').trim();
    const password = req.body.password || '';
    const confirmPassword = req.body.confirm_password || '';

    try {
      if (password.length < 6) {
        return res.status(400).send(
          AuthViews.renderResetPasswordPage({
            email,
            token,
            error: 'Yeni şifre en az 6 karakter uzunluğunda olmalıdır.'
          })
        );
      }

      if (password !== confirmPassword) {
        return res.status(400).send(
          AuthViews.renderResetPasswordPage({
            email,
            token,
            error: 'Yeni şifre ve şifre tekrarı birbiriyle eşleşmiyor.'
          })
        );
      }

      const updatedUser = await UserModel.resetPassword({
        email,
        code,
        token,
        newPassword: password
      });

      if (!updatedUser) {
        return res.status(400).send(
          AuthViews.renderResetPasswordPage({
            email,
            token,
            error: 'Sıfırlama kodu veya bağlantısı geçersiz ya da süresi dolmuş.'
          })
        );
      }

      return res.send(AuthViews.renderResetSuccessPage({ user: updatedUser }));
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /auth/:provider - Start OAuth 2.0 flow (github | google)
   */
  oauthStart(provider) {
    return (req, res) => {
      if (!OAuthService.isConfigured(provider, req)) {
        const envHint = provider === 'github'
          ? 'GITHUB_CLIENT_ID ve GITHUB_CLIENT_SECRET'
          : 'GOOGLE_CLIENT_ID ve GOOGLE_CLIENT_SECRET';
        return res.status(503).send(
          AuthViews.renderLoginPage({
            error: `${provider === 'github' ? 'GitHub' : 'Google'} OAuth henüz yapılandırılmamış. Lütfen .env dosyasına ${envHint} değerlerini ekleyiniz.`
          })
        );
      }

      const state = OAuthService.generateState();
      const authUrl = OAuthService.buildAuthorizationUrl(provider, req, state);

      res.setHeader(
        'Set-Cookie',
        `${OAuthService.STATE_COOKIE_NAME}=${encodeURIComponent(state)}; ${COOKIE_ATTRS}; Max-Age=600`
      );
      return res.redirect(authUrl);
    };
  },

  /**
   * GET /auth/:provider/callback - Complete OAuth 2.0 flow and sign user in
   */
  /**
   * GET /auth/tamamla - First Google/GitHub sign-in: choose a role and fill in the profile
   */
  async renderOAuthComplete(req, res, next) {
    try {
      const pending = readOAuthPending(req);
      if (!pending) {
        return res.redirect('/login');
      }
      const departments = await DepartmentModel.getAll();
      return res.send(AuthViews.renderRegisterPage({
        departments,
        formData: { first_name: pending.firstName, last_name: pending.lastName },
        oauth: { providerLabel: PROVIDER_LABELS[pending.provider] || pending.provider, email: pending.email }
      }));
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /auth/tamamla - Create the account for a first-time Google/GitHub sign-in
   */
  async completeOAuth(req, res, next) {
    const formData = req.body || {};
    try {
      const pending = readOAuthPending(req);
      if (!pending) {
        return res.status(400).send(AuthViews.renderLoginPage({
          error: 'Oturumun süresi doldu. Lütfen Google veya GitHub ile tekrar giriş yapın.'
        }));
      }

      const departments = await DepartmentModel.getAll();
      const oauthView = { providerLabel: PROVIDER_LABELS[pending.provider] || pending.provider, email: pending.email };
      const renderError = (statusCode, message) => res.status(statusCode).send(
        AuthViews.renderRegisterPage({ departments, formData, error: message, oauth: oauthView })
      );

      const profileError = validateProfileFields(formData, departments);
      if (profileError) {
        return renderError(400, profileError);
      }

      // The email comes only from the signed provider identity, never from the form
      if (await UserModel.findByEmail(pending.email)) {
        return renderError(409, 'Bu e-posta adresiyle zaten bir hesap var. Lütfen tekrar Google veya GitHub ile giriş yapın.');
      }

      const user = await UserModel.createOAuthUser(pending, formData);

      const ttlSeconds = 7 * 24 * 60 * 60;
      const sessionToken = signSessionToken(user, ttlSeconds);
      res.setHeader('Set-Cookie', [
        `${OAUTH_PENDING_COOKIE}=; ${COOKIE_ATTRS}; Max-Age=0`,
        `alumni_session=${encodeURIComponent(sessionToken)}; ${COOKIE_ATTRS}; Max-Age=${ttlSeconds}`,
        CLEAR_RETURN_COOKIE
      ]);
      return res.redirect(getReturnPath(req) || '/home');
    } catch (err) {
      if (err && err.code === '23505') {
        const departments = await DepartmentModel.getAll().catch(() => []);
        return res.status(409).send(AuthViews.renderRegisterPage({
          departments,
          formData,
          error: 'Bu öğrenci numarası veya e-posta sistemde zaten kayıtlı.',
          oauth: { providerLabel: PROVIDER_LABELS[(readOAuthPending(req) || {}).provider] || '', email: (readOAuthPending(req) || {}).email || '' }
        }));
      }
      next(err);
    }
  },

  oauthCallback(provider) {
    return async (req, res, next) => {
      try {
        const { code, state, error: oauthErr } = req.query || {};
        if (oauthErr) {
          return res.status(400).send(
            AuthViews.renderLoginPage({
              error: `OAuth girişi iptal edildi veya reddedildi (${oauthErr}).`
            })
          );
        }

        const cookies = parseCookies(req.headers.cookie);
        const expectedState = cookies[OAuthService.STATE_COOKIE_NAME];
        if (!code || !state || !expectedState || state !== expectedState) {
          return res.status(400).send(
            AuthViews.renderLoginPage({
              error: 'OAuth güvenlik doğrulaması (state) başarısız oldu. Lütfen tekrar deneyiniz.'
            })
          );
        }

        const profile = await OAuthService.exchangeCodeForProfile(provider, code, req);
        const user = await UserModel.findOAuthUser(profile);

        // First sign-in: no account yet. Keep the verified provider identity in a signed cookie
        // and ask for the role and profile before creating anything.
        if (!user) {
          const pending = signData({
            provider: profile.provider,
            providerUserId: profile.providerUserId,
            email: profile.email,
            firstName: profile.firstName,
            lastName: profile.lastName,
            avatarUrl: profile.avatarUrl
          }, OAUTH_PENDING_PURPOSE, OAUTH_PENDING_TTL);
          res.setHeader('Set-Cookie', [
            `${OAuthService.STATE_COOKIE_NAME}=; ${COOKIE_ATTRS}; Max-Age=0`,
            `${OAUTH_PENDING_COOKIE}=${encodeURIComponent(pending)}; ${COOKIE_ATTRS}; Max-Age=${OAUTH_PENDING_TTL}`
          ]);
          return res.redirect('/auth/tamamla');
        }

        if (!user.is_active) {
          return res.status(403).send(
            AuthViews.renderLoginPage({
              error: 'Hesabınız pasif durumdadır. Lütfen yönetici ile iletişime geçiniz.'
            })
          );
        }

        const ttlSeconds = 7 * 24 * 60 * 60;
        const sessionToken = signSessionToken(user, ttlSeconds);
        res.setHeader('Set-Cookie', [
          `${OAuthService.STATE_COOKIE_NAME}=; ${COOKIE_ATTRS}; Max-Age=0`,
          `alumni_session=${encodeURIComponent(sessionToken)}; ${COOKIE_ATTRS}; Max-Age=${ttlSeconds}`,
          CLEAR_RETURN_COOKIE
        ]);

        return res.redirect(getReturnPath(req) || (user.role === 'admin' ? '/dashboard' : '/home'));
      } catch (err) {
        console.error(`OAuth ${provider} callback error:`, err.message);
        return res.status(400).send(
          AuthViews.renderLoginPage({
            error: `Sosyal giriş tamamlanamadı: ${err.message}`
          })
        );
      }
    };
  }
};

module.exports = AuthController;
