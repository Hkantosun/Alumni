/**
 * Who may do what (ddd.md 6.2 and 6.3). Pure functions, shared by routes, controllers and views,
 * so a button is shown exactly when the server accepts the request. `user` is null for a visitor.
 */

const roleOf = user => String((user && user.role) || 'guest').toLowerCase();
const isSelf = (user, id) => Boolean(user) && id != null && Number(user.id) === Number(id);
const isAdmin = user => roleOf(user) === 'admin';

const JOB_ROLES = ['alumni', 'academic_staff', 'admin'];
const APPLICANT_ROLES = ['student', 'alumni'];
const ANNOUNCEMENT_ROLES = ['academic_staff', 'admin'];

const canPostJobs = user => JOB_ROLES.includes(roleOf(user));
const ownsJob = (user, job) => isSelf(user, job.posted_by_user_id);
const canManageJob = (user, job) => isAdmin(user) || ownsJob(user, job);
const canApplyTo = (user, job) => APPLICANT_ROLES.includes(roleOf(user)) && !ownsJob(user, job);

const isApplicant = (user, app) => isSelf(user, app.applicant_user_id);
const canReviewApplication = (user, app) => isAdmin(user) || isSelf(user, app.job_owner_id);
const canViewApplication = (user, app) => canReviewApplication(user, app) || isApplicant(user, app);
const canWithdraw = (user, app) => isApplicant(user, app) && ['pending', 'under_review'].includes(app.status);

const canAnnounce = user => ANNOUNCEMENT_ROLES.includes(roleOf(user));
const canManageAnnouncement = (user, a) => isAdmin(user) || (canAnnounce(user) && isSelf(user, a.author_id));

// Phone number and CV are not part of the public profile fields
const canSeePrivateProfile = (user, profile) => isSelf(user, profile.id) || ['admin', 'academic_staff'].includes(roleOf(user));

const REVIEW_STATUSES = ['pending', 'under_review', 'accepted', 'rejected'];

/**
 * The part of an application update this user may apply; null when nothing is allowed.
 */
function allowedApplicationUpdate(user, app, body = {}) {
  if (isAdmin(user)) {
    const picked = {};
    ['status', 'resume_url', 'cover_letter'].forEach(key => { if (body[key] !== undefined) picked[key] = body[key]; });
    return Object.keys(picked).length ? picked : null;
  }
  if (body.status === 'withdrawn') return canWithdraw(user, app) ? { status: 'withdrawn' } : null;
  const reviewing = canReviewApplication(user, app) && app.status !== 'withdrawn' && REVIEW_STATUSES.includes(body.status);
  return reviewing ? { status: body.status } : null;
}

/**
 * A user may edit their own account, but role and e-mail are changed by an admin only.
 */
function allowedUserUpdate(user, body = {}) {
  if (isAdmin(user)) return body;
  const { role, email, ...rest } = body;
  return rest;
}

module.exports = {
  JOB_ROLES, APPLICANT_ROLES, ANNOUNCEMENT_ROLES,
  isAdmin, isSelf, canPostJobs, canManageJob, canApplyTo,
  isApplicant, canReviewApplication, canViewApplication, canWithdraw,
  canAnnounce, canManageAnnouncement, canSeePrivateProfile,
  allowedApplicationUpdate, allowedUserUpdate
};
