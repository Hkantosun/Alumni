const express = require('express');
const router = express.Router();
const ProfileController = require('../controllers/profileController');
const { authenticate, checkAccountStatus } = require('../middlewares/authMiddleware');

router.use(authenticate, checkAccountStatus());

router.get('/', ProfileController.redirectToOwnProfile);
router.post('/settings', ProfileController.updateSettings);
router.post('/avatar', ProfileController.uploadAvatar);
router.post('/resume', ProfileController.uploadResume);

module.exports = router;
