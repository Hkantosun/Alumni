const express = require('express');
// mergeParams: true allows accessing :departmentId and :userId when mounted on nested paths
const router = express.Router({ mergeParams: true });
const JobPostingController = require('../controllers/jobPostingController');
const ApplyController = require('../controllers/applyController');
const { canCreateJob, jobOwner, canApply } = require('../middlewares/accessMiddleware');

/**
 * Web Page Routes for Job Posting resources & HTML Views
 * Mount points:
 *   - Direct: /job-postings
 *   - Nested: /departments/:departmentId/job-postings
 *   - Nested: /users/:userId/job-postings
 */

// 1. READ ALL - Render Job Postings List Page (Direct or Nested)
router.get('/', JobPostingController.renderJobPostingList);

// 2. CREATE - Create Job Posting via Web Form Action
router.post('/', canCreateJob, JobPostingController.createJobPosting);

// 3. EDIT FORM - Render Edit Job Posting Form
router.get('/:id/edit', jobOwner, JobPostingController.renderEditForm);

// 3.1 APPLY - Step-by-step application form (contact, CV, screening questions, cover letter)
router.get('/:id/apply', canApply, ApplyController.renderForm);
router.post('/:id/apply', canApply, ApplyController.submit);

// 4. READ ONE - Render Job Posting Detail Page
router.get('/:id', JobPostingController.renderJobPostingDetail);

// 5. UPDATE - Update Job Posting via Web Form Action (POST & PUT)
router.post('/:id/update', jobOwner, JobPostingController.updateJobPosting);
router.put('/:id', jobOwner, JobPostingController.updateJobPosting);

// 6. DELETE - Delete Job Posting via Web Action (POST & DELETE)
router.post('/:id/delete', jobOwner, JobPostingController.deleteJobPosting);
router.delete('/:id', jobOwner, JobPostingController.deleteJobPosting);

module.exports = router;
