const express = require('express');
const router = express.Router();
const PanelController = require('../controllers/panelController');
const { authenticate, checkAccountStatus, authorize } = require('../middlewares/authMiddleware');

router.get('/dashboard', authenticate, checkAccountStatus(), authorize('admin'), PanelController.dashboard);
router.get('/admin', authenticate, checkAccountStatus(), authorize('admin'), PanelController.admin);

module.exports = router;
