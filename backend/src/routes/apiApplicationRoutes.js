const express = require('express');
// mergeParams: true allows inheriting :jobPostingId and :userId from parent routers
const router = express.Router({ mergeParams: true });
const ApiApplicationController = require('../controllers/apiApplicationController');
const { signedIn, adminOnly, canApply, viewApplication, updateApplication } = require('../middlewares/accessMiddleware');

/**
 * REST API Routes for Application resources
 * Mount points:
 *   - Direct: /api/applications
 *   - Nested: /api/job-postings/:jobPostingId/applications
 *   - Nested: /api/users/:userId/applications
 */

// GET / - List applications (direct or filtered by nested jobPostingId / userId)
router.get('/', signedIn, ApiApplicationController.getApplications);

// POST / - Create application (inherits jobPostingId / userId if nested)
router.post('/', canApply, ApiApplicationController.createApplication);

// GET /:id - Get specific application by ID
router.get('/:id', viewApplication, ApiApplicationController.getApplicationById);

// PUT /:id - Full update application
router.put('/:id', updateApplication, ApiApplicationController.updateApplication);

// PATCH /:id - Partial update application
router.patch('/:id', updateApplication, ApiApplicationController.patchApplication);

// DELETE /:id - Delete application
router.delete('/:id', adminOnly, ApiApplicationController.deleteApplication);

module.exports = router;
