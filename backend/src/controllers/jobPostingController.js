/**
 * JobPostingController - Web Controller for Job Posting HTML Pages
 * Supports:
 *   - Direct Route: GET /job-postings
 *   - Nested Route: GET /departments/:departmentId/job-postings
 *   - Nested Route: GET /users/:userId/job-postings
 *   - Detail Route: GET /job-postings/:id
 *   - CRUD Actions: Create, Update, Delete via web forms
 */

const JobPostingModel = require('../models/jobPostingModel');
const DepartmentModel = require('../models/departmentModel');
const UserModel = require('../models/userModel');
const ApplicationModel = require('../models/applicationModel');
const JobPostingViews = require('../views/jobPostingViews');
const { isApplicant } = require('../utils/permissions');
const { getCurrentUser } = require('../utils/sessionAuth');
const { readQuestions } = require('../utils/applicationForm');

const JobPostingController = {
  /**
   * GET /job-postings (Direct & Nested)
   */
  async renderJobPostingList(req, res) {
    try {
      const departmentId = req.params.departmentId || req.query.departmentId;
      const userId = req.params.userId || req.query.userId;

      let currentDepartment = null;
      let currentUser = null;

      if (departmentId) {
        currentDepartment = await DepartmentModel.getById(departmentId);
      }

      if (userId) {
        currentUser = await UserModel.getById(userId);
      }

      const [jobPostings, departments, allApplications] = await Promise.all([
        JobPostingModel.getAll({ departmentId, userId }),
        DepartmentModel.getAll(),
        ApplicationModel.getAll()
      ]);

      // Application count per posting, and the viewer's own application so the list can link to it
      const viewer = getCurrentUser();
      const appCountMap = {};
      const myApplicationMap = {};
      allApplications.forEach(a => {
        appCountMap[a.job_posting_id] = (appCountMap[a.job_posting_id] || 0) + 1;
        if (viewer && Number(a.applicant_user_id) === Number(viewer.id)) myApplicationMap[a.job_posting_id] = a.id;
      });
      jobPostings.forEach(j => {
        j.applicationsCount = appCountMap[j.id] || 0;
        j.myApplicationId = myApplicationMap[j.id] || null;
      });

      const html = JobPostingViews.renderJobPostingListPage(jobPostings, {
        departments,
        currentDepartment,
        currentUser,
        isNested: Boolean(departmentId || userId)
      });

      res.send(html);
    } catch (err) {
      console.error('Error in renderJobPostingList:', err);
      res.status(500).send('İlanlar listelenirken hata oluştu: ' + err.message);
    }
  },

  /**
   * GET /job-postings/:id (Direct Route)
   */
  async renderJobPostingDetail(req, res) {
    try {
      const jobId = req.params.id;
      const [job, applications] = await Promise.all([
        JobPostingModel.getById(jobId),
        ApplicationModel.getByJobPostingId(jobId)
      ]);

      if (!job) {
        return res.status(404).send('İlan bulunamadı.');
      }

      const html = JobPostingViews.renderJobPostingDetailPage(job, {
        applications,
        user: req.user,
        myApplication: applications.find(a => isApplicant(req.user, a)) || null
      });
      res.send(html);
    } catch (err) {
      console.error('Error in renderJobPostingDetail:', err);
      res.status(500).send('İlan detayı alınırken hata oluştu: ' + err.message);
    }
  },

  /**
   * GET /job-postings/:id/edit (Direct Route)
   */
  async renderEditForm(req, res) {
    try {
      const jobId = req.params.id;
      const [job, departments] = await Promise.all([
        JobPostingModel.getById(jobId),
        DepartmentModel.getAll()
      ]);

      if (!job) {
        return res.status(404).send('Düzenlenecek ilan bulunamadı.');
      }

      const html = JobPostingViews.renderEditForm(job, departments);
      res.send(html);
    } catch (err) {
      console.error('Error in renderEditForm:', err);
      res.status(500).send('Düzenleme formu yüklenirken hata oluştu.');
    }
  },

  /**
   * POST /job-postings (Create Web Action)
   */
  async createJobPosting(req, res) {
    try {
      const { title, company, location, job_type, department_id, application_link, description } = req.body;

      if (!title || !company || !description) {
        return res.status(400).send('Lütfen gerekli alanları (başlık, şirket, açıklama) doldurun.');
      }

      const newJob = await JobPostingModel.create({
        title,
        company,
        location,
        job_type,
        department_id: department_id || null,
        posted_by_user_id: req.user.id,
        application_link,
        description,
        questions: readQuestions(req.body)
      });

      // Redirect to newly created job detail page
      res.redirect(`/job-postings/${newJob.id}`);
    } catch (err) {
      console.error('Error in createJobPosting action:', err);
      res.status(500).send('İlan kaydedilirken bir hata oluştu: ' + err.message);
    }
  },

  /**
   * POST /job-postings/:id/update (Update Web Action)
   */
  async updateJobPosting(req, res) {
    try {
      const jobId = req.params.id;
      // The form does not carry the expiry date or the active flag, so only the sent fields change
      const updates = { ...req.body };
      if (req.body.questions_form === '1') updates.questions = readQuestions(req.body);
      await JobPostingModel.patch(jobId, updates);
      res.redirect(`/job-postings/${jobId}`);
    } catch (err) {
      console.error('Error in updateJobPosting action:', err);
      res.status(500).send('İlan güncellenirken hata oluştu.');
    }
  },

  /**
   * POST /job-postings/:id/delete (Delete Web Action)
   */
  async deleteJobPosting(req, res) {
    try {
      const jobId = req.params.id;
      await JobPostingModel.delete(jobId);
      res.redirect('/job-postings');
    } catch (err) {
      console.error('Error in deleteJobPosting action:', err);
      res.status(500).send('İlan silinirken hata oluştu.');
    }
  }
};

module.exports = JobPostingController;
