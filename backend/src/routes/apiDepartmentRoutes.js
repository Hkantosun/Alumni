const express = require('express');
const router = express.Router();
const ApiDepartmentController = require('../controllers/apiDepartmentController');
const { adminOnly } = require('../middlewares/accessMiddleware');

/**
 * REST API Routes for Department resources
 * Base URL: /api/departments
 */

// Direct Routes:
// GET /api/departments - List all departments
router.get('/', ApiDepartmentController.getDepartments);

// POST /api/departments - Create new department
router.post('/', adminOnly, ApiDepartmentController.createDepartment);

// GET /api/departments/:id - Get specific department by ID
router.get('/:id', ApiDepartmentController.getDepartmentById);

// PUT /api/departments/:id - Update department
router.put('/:id', adminOnly, ApiDepartmentController.updateDepartment);

// DELETE /api/departments/:id - Delete department
router.delete('/:id', adminOnly, ApiDepartmentController.deleteDepartment);

// Nested Route:
// GET /api/departments/:departmentId/job-postings - Get job postings for specific department
router.get('/:departmentId/job-postings', ApiDepartmentController.getDepartmentJobPostings);

module.exports = router;
