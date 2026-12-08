/**
 * ApplyController - the step-by-step application form of a posting
 *   GET  /job-postings/:id/apply  form (contact, CV, the posting's questions, cover letter)
 *   POST /job-postings/:id/apply  multipart submit: checks answers, stores the CV, saves the application
 */

const JobPostingModel = require('../models/jobPostingModel');
const ApplicationModel = require('../models/applicationModel');
const UserModel = require('../models/userModel');
const CloudinaryService = require('../services/cloudinaryService');
const ApplyViews = require('../views/applyViews');
const { parseMultipart } = require('../utils/multipartParser');
const { readApplication, isPdf } = require('../utils/applicationForm');
const { canApplyTo } = require('../utils/permissions');
const { forbidden } = require('../middlewares/accessMiddleware');

// Loads what both actions need, or answers the request itself and returns null
async function loadContext(req, res) {
  const job = await JobPostingModel.getById(req.params.id);
  if (!job) {
    res.status(404).send('Başvurulacak ilan bulunamadı.');
    return null;
  }
  if (!canApplyTo(req.user, job)) {
    forbidden(req, res, 'Bu ilana başvuramazsınız.');
    return null;
  }
  const mine = (await ApplicationModel.getAll({ jobPostingId: job.id, userId: req.user.id }))[0];
  if (mine) {
    res.redirect(`/applications/${mine.id}`);
    return null;
  }
  const profile = await UserModel.getById(req.user.id);
  return { job, profile };
}

const ApplyController = {
  async renderForm(req, res, next) {
    try {
      const ctx = await loadContext(req, res);
      if (ctx) res.send(ApplyViews.renderApplyPage(ctx.job, { profile: ctx.profile }));
    } catch (err) {
      next(err);
    }
  },

  async submit(req, res, next) {
    try {
      const ctx = await loadContext(req, res);
      if (!ctx) return;
      const { job, profile } = ctx;

      // 10 MB for the CV plus room for the text fields
      const { fields, files } = await parseMultipart(req, { maxBytes: 11 * 1024 * 1024 });
      const file = files.resume;
      const wantsUpload = fields.resume_choice !== 'profile' || !profile.resume_url;
      const checked = readApplication(job.questions, fields, {
        hasProfileResume: Boolean(profile.resume_url),
        hasUpload: Boolean(file)
      });

      if (wantsUpload && file && !isPdf(file.buffer)) {
        checked.errors.resume = 'Dosya bir PDF değil. Lütfen PDF biçiminde bir CV seçin.';
        checked.ok = false;
      }

      const backWithErrors = errors => {
        const answers = {};
        (job.questions || []).forEach(q => { answers[q.id] = fields[`answer_${q.id}`] || ''; });
        res.status(422).send(ApplyViews.renderApplyPage(job, {
          profile,
          errors,
          values: { ...checked.values, answers }
        }));
      };
      if (!checked.ok) return backWithErrors(checked.errors);

      let resumeUrl = profile.resume_url;
      if (checked.values.resume_choice === 'upload') {
        try {
          const uploaded = await CloudinaryService.uploadResume({
            buffer: file.buffer,
            mimeType: 'application/pdf',
            originalName: file.originalName,
            userId: req.user.id
          });
          resumeUrl = uploaded.url;
        } catch (err) {
          return backWithErrors({ resume: err.message || 'CV yüklenemedi, tekrar deneyin.' });
        }
        if (checked.values.save_to_profile) await UserModel.updateResume(req.user.id, resumeUrl);
      }

      const application = await ApplicationModel.create({
        job_posting_id: job.id,
        applicant_user_id: req.user.id,
        resume_url: resumeUrl,
        cover_letter: checked.values.cover_letter,
        contact_phone: checked.values.contact_phone,
        answers: checked.values.answers
      });

      res.redirect(`/applications/${application.id}?sent=1`);
    } catch (err) {
      // Two submits at once: the second hits the unique (posting, applicant) constraint
      if (err.code === '23505') {
        const mine = (await ApplicationModel.getAll({ jobPostingId: req.params.id, userId: req.user.id }))[0];
        if (mine) return res.redirect(`/applications/${mine.id}`);
      }
      if (/sınırı .* aşıyor/.test(err.message || '')) {
        return res.status(413).send('CV dosyası çok büyük. En fazla 10 MB yükleyebilirsiniz. Geri dönüp başka bir dosya seçin.');
      }
      next(err);
    }
  }
};

module.exports = ApplyController;
