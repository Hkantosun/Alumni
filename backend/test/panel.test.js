const { test, mock, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const db = require('../src/db/db');
const UserModel = require('../src/models/userModel');
const DepartmentModel = require('../src/models/departmentModel');
const AnnouncementModel = require('../src/models/announcementModel');
const JobPostingModel = require('../src/models/jobPostingModel');
const ApplicationModel = require('../src/models/applicationModel');
const { wantsJson } = require('../src/utils/respond');
const AdminController = require('../src/controllers/adminController');
const DashboardController = require('../src/controllers/dashboardController');
const PanelController = require('../src/controllers/panelController');

after(() => db.pool.end());
afterEach(() => mock.restoreAll());

function makeReq({ accept = 'text/html', url = '/admin/x', params = {}, body = {}, user = { id: 1, role: 'admin' } } = {}) {
  return {
    originalUrl: url,
    path: url,
    params,
    body,
    query: {},
    user,
    accepts(type) {
      const wanted = String(type);
      return accept.includes(wanted === 'json' ? 'json' : wanted) ? wanted : false;
    }
  };
}

function makeRes() {
  return {
    statusCode: 200,
    body: undefined,
    redirectedTo: undefined,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    redirect(target) { this.redirectedTo = target; return this; },
    send(payload) { this.body = payload; return this; }
  };
}

test('wantsJson: /api path or json-only accept', () => {
  assert.equal(wantsJson(makeReq({ accept: 'text/html', url: '/admin' })), false);
  assert.equal(wantsJson(makeReq({ accept: 'application/json', url: '/admin' })), true);
  assert.equal(wantsJson(makeReq({ accept: 'text/html', url: '/api/panel/admin' })), true);
  assert.equal(wantsJson(makeReq({ accept: 'application/json, text/html', url: '/admin' })), false);
});

test('form POST redirects', async () => {
  mock.method(db, 'query', async () => ({ rows: [{ id: 5 }] }));
  const res = makeRes();
  await AdminController.deleteAnnouncement(makeReq({ params: { id: '5' } }), res, assert.ifError);
  assert.equal(res.redirectedTo, `/admin?msg=${encodeURIComponent('Duyuru #5 silindi.')}`);
});

test('json POST returns message', async () => {
  mock.method(db, 'query', async () => ({ rows: [{ id: 5 }] }));
  const res = makeRes();
  await AdminController.deleteAnnouncement(makeReq({ accept: 'application/json', params: { id: '5' } }), res, assert.ifError);
  assert.equal(res.redirectedTo, undefined);
  assert.deepEqual(res.body, { message: 'Duyuru #5 silindi.' });
});

test('json error uses status', async () => {
  mock.method(db, 'query', async () => ({ rows: [] }));
  const res = makeRes();
  await AdminController.toggleUserVerified(makeReq({ accept: 'application/json', params: { id: '9' } }), res, assert.ifError);
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { error: 'Kullanıcı bulunamadı.' });
});

test('json validation error is 400, form error redirects', async () => {
  const res = makeRes();
  await AdminController.updateUserRole(makeReq({ accept: 'application/json', params: { id: '2' }, body: { role: 'x' } }), res, assert.ifError);
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { error: 'Geçersiz rol değeri.' });

  const res2 = makeRes();
  await AdminController.updateUserRole(makeReq({ params: { id: '2' }, body: { role: 'x' } }), res2, assert.ifError);
  assert.equal(res2.redirectedTo, `/admin?err=${encodeURIComponent('Geçersiz rol değeri.')}`);
});

test('dashboard form error redirects to /dashboard', async () => {
  const res = makeRes();
  await DashboardController.createAnnouncement(makeReq({ url: '/dashboard/announcements', body: {} }), res, assert.ifError);
  assert.equal(res.redirectedTo, `/dashboard?err=${encodeURIComponent('Başlık ve içerik zorunludur.')}`);
});

test('dashboard tolerates null roleProfile', async () => {
  const user = { id: 3, role: 'admin', first_name: 'A', last_name: 'B', email: 'a@b.c', name: 'A B', password_hash: 'secret' };
  mock.method(UserModel, 'getById', async () => user);
  mock.method(UserModel, 'getRoleProfile', async () => null);
  const res = makeRes();
  await PanelController.dashboard(makeReq({ accept: 'application/json', url: '/api/panel/dashboard', user: { id: 3 } }), res, assert.ifError);
  assert.equal(res.body.roleProfile, null);
  assert.equal(res.body.user.id, 3);
  assert.ok(!JSON.stringify(res.body).includes('password_hash'));
  assert.deepEqual(res.body.myApplications, []);
});

test('dashboard student payload strips cover_letter/resume_url', async () => {
  const user = { id: 4, role: 'student', name: 'S', email: 's@x.y' };
  mock.method(UserModel, 'getById', async () => user);
  mock.method(UserModel, 'getRoleProfile', async () => ({ id: 1, user_id: 4, student_number: '1', secret_extra: 'z', department_code: 'CS' }));
  mock.method(ApplicationModel, 'getByApplicantUserId', async () => [
    { id: 1, jobTitle: 'T', status: 'pending', resume_url: 'r', cover_letter: 'c' }
  ]);
  mock.method(db, 'query', async () => ({ rows: [] }));
  const res = makeRes();
  await PanelController.dashboard(makeReq({ accept: 'application/json', url: '/api/panel/dashboard', user: { id: 4 } }), res, assert.ifError);
  const app = res.body.myApplications[0];
  assert.equal(app.jobTitle, 'T');
  assert.ok(!('resume_url' in app) && !('cover_letter' in app));
  assert.equal(res.body.roleProfile.student_number, '1');
  assert.ok(!('secret_extra' in res.body.roleProfile));
});

test('admin payload has no password_hash', async () => {
  mock.method(UserModel, 'getById', async () => ({ id: 1, name: 'A', email: 'a@b.c', role: 'admin', is_active: true, password_hash: 'h' }));
  mock.method(UserModel, 'getAll', async () => [{ id: 1, name: 'A', email: 'a@b.c', role: 'admin', phone: null, profile_image_url: null, is_active: true, is_verified: true, created_at: 'x', password_hash: 'h' }]);
  mock.method(DepartmentModel, 'getAll', async () => []);
  mock.method(AnnouncementModel, 'getAll', async () => []);
  mock.method(JobPostingModel, 'getAll', async () => []);
  mock.method(ApplicationModel, 'getAll', async () => [{ id: 1, status: 'pending', resume_url: 'r', cover_letter: 'c' }]);
  const res = makeRes();
  await PanelController.admin(makeReq({ accept: 'application/json', url: '/api/panel/admin', user: { id: 1, role: 'admin', email: 'a@b.c', name: 'A' } }), res, assert.ifError);
  assert.ok(!JSON.stringify(res.body).includes('password_hash'));
  assert.ok(!JSON.stringify(res.body).includes('cover_letter'));
  assert.deepEqual(Object.keys(res.body).sort(), ['announcements', 'applications', 'departments', 'jobPostings', 'user', 'users']);
  assert.equal(res.body.users.length, 1);
  assert.equal(res.body.user.email, 'a@b.c');
});
