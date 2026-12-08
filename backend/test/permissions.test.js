const { test, mock, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const db = require('../src/db/db');
const JobPostingModel = require('../src/models/jobPostingModel');
const ApplicationModel = require('../src/models/applicationModel');
const ApplicationController = require('../src/controllers/applicationController');
const JobPostingController = require('../src/controllers/jobPostingController');
const p = require('../src/utils/permissions');
const { safePath } = require('../src/utils/returnTo');
const { renderLetterForm } = require('../src/views/jobShared');

after(() => db.pool.end());
afterEach(() => mock.restoreAll());

const admin = { id: 1, role: 'admin' };
const staff = { id: 2, role: 'academic_staff' };
const alumni = { id: 3, role: 'alumni' };
const student = { id: 4, role: 'student' };
const everyone = [null, student, alumni, staff, admin];

const job = { id: 9, posted_by_user_id: 3 };
const app = { id: 7, job_posting_id: 9, applicant_user_id: 4, job_owner_id: 3, status: 'pending' };

test('role matrix', () => {
  assert.deepEqual(everyone.map(p.canPostJobs), [false, false, true, true, true]);
  assert.deepEqual(everyone.map(u => p.canManageJob(u, job)), [false, false, true, false, true]);
  assert.deepEqual(everyone.map(u => p.canApplyTo(u, job)), [false, true, false, false, false]);
  assert.deepEqual(everyone.map(u => p.canViewApplication(u, app)), [false, true, true, false, true]);
  assert.deepEqual(everyone.map(u => p.canReviewApplication(u, app)), [false, false, true, false, true]);
  assert.deepEqual(everyone.map(p.canAnnounce), [false, false, false, true, true]);
  assert.deepEqual(everyone.map(u => p.canManageAnnouncement(u, { author_id: 2 })), [false, false, false, true, true]);
});

test('missing owner never matches', () => {
  assert.equal(p.canManageJob(alumni, { posted_by_user_id: null }), false);
  assert.equal(p.canReviewApplication(alumni, { job_owner_id: undefined }), false);
});

test('application updates', () => {
  assert.equal(p.allowedApplicationUpdate(student, app, { status: 'accepted' }), null);
  assert.deepEqual(p.allowedApplicationUpdate(student, app, { status: 'withdrawn', cover_letter: 'x' }), { status: 'withdrawn' });
  assert.equal(p.allowedApplicationUpdate(student, { ...app, status: 'rejected' }, { status: 'withdrawn' }), null);
  assert.deepEqual(p.allowedApplicationUpdate(alumni, app, { status: 'accepted', resume_url: 'x' }), { status: 'accepted' });
  assert.equal(p.allowedApplicationUpdate(alumni, app, { status: 'withdrawn' }), null);
  assert.equal(p.allowedApplicationUpdate(alumni, { ...app, status: 'withdrawn' }, { status: 'accepted' }), null);
  assert.deepEqual(p.allowedApplicationUpdate(admin, app, { resume_url: 'x' }), { resume_url: 'x' });
});

test('role and e-mail are admin only', () => {
  assert.deepEqual(p.allowedUserUpdate(student, { name: 'A', role: 'admin', email: 'b@c.d' }), { name: 'A' });
  assert.deepEqual(p.allowedUserUpdate(admin, { role: 'alumni' }), { role: 'alumni' });
});

test('return path stays inside the site', () => {
  assert.equal(safePath('/job-postings/5#quick-apply'), '/job-postings/5#quick-apply');
  ['//evil.test', '/\\evil.test', 'https://evil.test', '/a\\b', '/a\r\nX: y', '', undefined, ['/a']].forEach(v => assert.equal(safePath(v), null));
});

function makeRes() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    send(body) { this.body = body; return this; },
    json(body) { this.body = body; return this; },
    redirect(to) { this.redirectedTo = to; return this; }
  };
}

test('applicant and poster come from the session, not from the form', async () => {
  mock.method(JobPostingModel, 'getById', async () => job);
  const createApp = mock.method(ApplicationModel, 'create', async () => ({ id: 70 }));
  const res = makeRes();
  await ApplicationController.createApplication({ user: student, body: { job_posting_id: '9', applicant_user_id: '99', status: 'accepted' } }, res);
  assert.equal(res.redirectedTo, '/applications/70');
  assert.equal(createApp.mock.calls[0].arguments[0].applicant_user_id, 4);
  assert.equal(createApp.mock.calls[0].arguments[0].status, undefined);

  const createJob = mock.method(JobPostingModel, 'create', async () => ({ id: 90 }));
  await JobPostingController.createJobPosting({ user: alumni, body: { title: 't', company: 'c', description: 'd', posted_by_user_id: '99' } }, makeRes());
  assert.equal(createJob.mock.calls[0].arguments[0].posted_by_user_id, 3);
});

test('application form has no person picker', () => {
  const html = renderLetterForm({ job: { id: 9, company: 'A', title: 'B' }, currentUser: { id: 4, name: 'Ada Kaya', role: 'student' } });
  assert.ok(!html.includes('applicant_user_id'));
  assert.ok(html.includes('Ada Kaya'));
});
