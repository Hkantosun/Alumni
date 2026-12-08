/**
 * Route guards built on authMiddleware and utils/permissions.
 */

const { authenticate, checkAccountStatus, authorize, requireOwnership, sendAuthError } = require('./authMiddleware');
const { JOB_ROLES, APPLICANT_ROLES, ANNOUNCEMENT_ROLES, canViewApplication, allowedApplicationUpdate, allowedUserUpdate } = require('../utils/permissions');
const JobPostingModel = require('../models/jobPostingModel');
const ApplicationModel = require('../models/applicationModel');
const AnnouncementModel = require('../models/announcementModel');

const signedIn = [authenticate, checkAccountStatus()];
const verified = [authenticate, checkAccountStatus({ requireVerified: true })];
const adminOnly = [...signedIn, authorize('admin')];

const canCreateJob = [...verified, authorize(...JOB_ROLES)];
const jobOwner = [...canCreateJob, requireOwnership(async req => ((await JobPostingModel.getById(req.params.id)) || {}).posted_by_user_id)];

const canCreateAnnouncement = [...verified, authorize(...ANNOUNCEMENT_ROLES)];
const announcementOwner = [...canCreateAnnouncement, requireOwnership(async req => ((await AnnouncementModel.getById(req.params.id)) || {}).author_id)];

const userSelf = [...signedIn, requireOwnership(req => req.params.id)];

function filterUserUpdate(req, res, next) {
  req.body = allowedUserUpdate(req.user, req.body);
  next();
}

function forbidden(req, res, reason) {
  return sendAuthError(req, res, { statusCode: 403, errorTitle: 'Forbidden', reason });
}

// A missing application falls through to the controller, which answers 404
async function loadApplication(req, res, next) {
  try {
    const application = await ApplicationModel.getById(req.params.id);
    if (application && !canViewApplication(req.user, application)) {
      return forbidden(req, res, 'Bu başvuruyu yalnızca başvuran, ilanın sahibi ve yönetici görebilir.');
    }
    req.application = application;
    return next();
  } catch (err) {
    return next(err);
  }
}

// Completes the body from the stored row, so a status change never clears the CV link or the letter
function filterApplicationUpdate(req, res, next) {
  const app = req.application;
  if (!app) return next();
  const picked = allowedApplicationUpdate(req.user, app, req.body);
  if (!picked) return forbidden(req, res, 'Başvuruda bu değişikliği yapma yetkiniz yok.');
  req.body = { status: app.status, resume_url: app.resume_url, cover_letter: app.cover_letter, ...picked };
  return next();
}

const canApply = [...verified, authorize(...APPLICANT_ROLES)];
const viewApplication = [...signedIn, loadApplication];
const updateApplication = [...verified, loadApplication, filterApplicationUpdate];

module.exports = {
  signedIn, adminOnly, canCreateJob, jobOwner, canCreateAnnouncement, announcementOwner,
  userSelf, updateUser: [...userSelf, filterUserUpdate],
  canApply, viewApplication, updateApplication, forbidden
};
