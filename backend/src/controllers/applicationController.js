/**
 * ApplicationController - Web Controller for Application HTML Pages
 * Supports:
 *   - Direct Route: GET /applications
 *   - Nested Route: GET /job-postings/:jobPostingId/applications
 *   - Nested Route: GET /users/:userId/applications
 *   - Detail Route: GET /applications/:id
 *   - CRUD Actions: Create, Update, Delete via web actions
 */

const ApplicationModel = require('../models/applicationModel');
const JobPostingModel = require('../models/jobPostingModel');
const UserModel = require('../models/userModel');
const ApplicationViews = require('../views/applicationViews');
const { canViewApplication, canApplyTo, isApplicant } = require('../utils/permissions');
const { forbidden } = require('../middlewares/accessMiddleware');

const ApplicationController = {
  /**
   * GET /applications (Direct or Nested)
   */
  async renderApplicationList(req, res) {
    try {
      const jobPostingId = req.params.jobPostingId || req.query.jobPostingId;
      const userId = req.params.userId || req.query.userId;

      let currentJob = null;
      let currentUser = null;

      if (jobPostingId) {
        currentJob = await JobPostingModel.getById(jobPostingId);
      }

      if (userId) {
        currentUser = await UserModel.getById(userId);
      }

      const [all, jobPostings] = await Promise.all([
        ApplicationModel.getAll(),
        JobPostingModel.getAll()
      ]);
      const applications = all.filter(a => canViewApplication(req.user, a)
        && (!jobPostingId || a.job_posting_id === Number(jobPostingId))
        && (!userId || a.applicant_user_id === Number(userId)));
      const appliedTo = all.filter(a => isApplicant(req.user, a)).map(a => a.job_posting_id);
      const openJobs = jobPostings.filter(j => canApplyTo(req.user, j) && !appliedTo.includes(j.id));

      const html = ApplicationViews.renderApplicationListPage(applications, {
        currentJob,
        currentUser,
        jobPostings: openJobs,
        user: req.user,
        isNested: Boolean(jobPostingId || userId)
      });

      res.send(html);
    } catch (err) {
      console.error('Error in renderApplicationList:', err);
      res.status(500).send('Başvurular listelenirken hata oluştu: ' + err.message);
    }
  },

  /**
   * GET /applications/:id (Direct Route)
   */
  async renderApplicationDetail(req, res) {
    try {
      const applicationId = req.params.id;
      const application = await ApplicationModel.getById(applicationId);

      if (!application) {
        return res.status(404).send('Başvuru bulunamadı.');
      }

      const html = ApplicationViews.renderApplicationDetailPage(application, req.user, { sent: req.query.sent === '1' });
      res.send(html);
    } catch (err) {
      console.error('Error in renderApplicationDetail:', err);
      res.status(500).send('Başvuru detayı alınırken hata oluştu: ' + err.message);
    }
  },

  /**
   * GET /applications/:id/edit (Direct Route)
   */
  async renderEditForm(req, res) {
    try {
      const applicationId = req.params.id;
      const application = await ApplicationModel.getById(applicationId);

      if (!application) {
        return res.status(404).send('Düzenlenecek başvuru bulunamadı.');
      }

      const html = ApplicationViews.renderEditForm(application);
      res.send(html);
    } catch (err) {
      console.error('Error in renderEditForm:', err);
      res.status(500).send('Form yüklenirken hata oluştu: ' + err.message);
    }
  },

  /**
   * POST /applications (Create Web Action)
   */
  async createApplication(req, res) {
    try {
      const { job_posting_id, cover_letter } = req.body;
      const job = await JobPostingModel.getById(job_posting_id);

      if (!job) {
        return res.status(404).send('Başvurulacak ilan bulunamadı.');
      }
      if (!canApplyTo(req.user, job)) {
        return forbidden(req, res, 'Kendi yayınladığınız ilana başvuramazsınız.');
      }

      const newApp = await ApplicationModel.create({
        job_posting_id,
        applicant_user_id: req.user.id,
        cover_letter
      });

      res.redirect(`/applications/${newApp.id}`);
    } catch (err) {
      console.error('Error in createApplication action:', err);
      if (err.code === '23505') {
        return res.status(409).send(ApplicationViews.renderDuplicatePage(Number(req.body.job_posting_id) || null));
      }
      res.status(500).send('Başvuru oluşturulurken hata oluştu: ' + err.message);
    }
  },

  /**
   * POST /applications/:id/update (Update Web Action)
   */
  async updateApplication(req, res) {
    try {
      const applicationId = req.params.id;
      await ApplicationModel.update(applicationId, req.body);
      res.redirect(`/applications/${applicationId}`);
    } catch (err) {
      console.error('Error in updateApplication action:', err);
      res.status(500).send('Başvuru güncellenirken hata oluştu: ' + err.message);
    }
  },

  /**
   * POST /applications/:id/delete (Delete Web Action)
   */
  async deleteApplication(req, res) {
    try {
      const applicationId = req.params.id;
      await ApplicationModel.delete(applicationId);
      res.redirect('/applications');
    } catch (err) {
      console.error('Error in deleteApplication action:', err);
      res.status(500).send('Başvuru silinirken hata oluştu: ' + err.message);
    }
  }
};

module.exports = ApplicationController;
