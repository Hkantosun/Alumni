const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticate, checkAccountStatus } = require('../middlewares/authMiddleware');

router.get('/register', AuthController.renderRegister);
router.post('/register', AuthController.register);

router.get('/verify-email', AuthController.renderVerifyEmail);
router.post('/verify-email', AuthController.verifyEmailCode);
router.post('/resend-verification', AuthController.resendVerification);

router.get('/login', AuthController.renderLogin);
router.post('/login', AuthController.login);

router.get('/forgot-password', AuthController.renderForgotPassword);
router.post('/forgot-password', AuthController.requestPasswordReset);

router.get('/reset-password', AuthController.renderResetPassword);
router.post('/reset-password', AuthController.resetPassword);

router.post('/logout', AuthController.logout);
router.get('/logout', AuthController.logout);

router.get('/me', authenticate, checkAccountStatus(), (req, res) => {
  return res.redirect(`/users/${req.user.id}`);
});

module.exports = router;
