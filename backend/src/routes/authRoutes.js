const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticate, checkAccountStatus } = require('../middlewares/authMiddleware');
const { createRateLimiter } = require('../middlewares/rateLimitMiddleware');

const loginRateLimit = createRateLimiter({
  prefix: 'rl:login',
  maxRequests: 10,
  windowSeconds: 300,
  message: 'Çok fazla başarısız veya ardışık giriş denemesi yaptınız.'
});

const forgotPasswordRateLimit = createRateLimiter({
  prefix: 'rl:forgot_password',
  maxRequests: 5,
  windowSeconds: 600,
  message: 'Çok fazla şifre sıfırlama talebi gönderdiniz.'
});

const registerRateLimit = createRateLimiter({
  prefix: 'rl:register',
  maxRequests: 10,
  windowSeconds: 600,
  message: 'Çok fazla kayıt denemesi yaptınız.'
});

router.get('/register', AuthController.renderRegister);
router.post('/register', registerRateLimit, AuthController.register);

router.get('/verify-email', AuthController.renderVerifyEmail);
router.post('/verify-email', AuthController.verifyEmailCode);
router.post('/resend-verification', forgotPasswordRateLimit, AuthController.resendVerification);

router.get('/login', AuthController.renderLogin);
router.post('/login', loginRateLimit, AuthController.login);

router.get('/forgot-password', AuthController.renderForgotPassword);
router.post('/forgot-password', forgotPasswordRateLimit, AuthController.requestPasswordReset);

router.get('/reset-password', AuthController.renderResetPassword);
router.post('/reset-password', AuthController.resetPassword);

router.get('/auth/github', AuthController.oauthStart('github'));
router.get('/auth/github/callback', AuthController.oauthCallback('github'));

router.get('/auth/google', AuthController.oauthStart('google'));
router.get('/auth/google/callback', AuthController.oauthCallback('google'));

// First Google/GitHub sign-in: choose a role and fill in the profile before the account exists
router.get('/auth/tamamla', AuthController.renderOAuthComplete);
router.post('/auth/tamamla', registerRateLimit, AuthController.completeOAuth);

router.post('/logout', AuthController.logout);
router.get('/logout', AuthController.logout);

router.get('/me', authenticate, checkAccountStatus(), (req, res) => {
  return res.redirect(`/users/${req.user.id}`);
});

module.exports = router;
