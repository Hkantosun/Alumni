/**
 * PanelController - JSON payloads for the React panel (/api/panel)
 */

const UserModel = require('../models/userModel');
const DepartmentModel = require('../models/departmentModel');
const AnnouncementModel = require('../models/announcementModel');
const JobPostingModel = require('../models/jobPostingModel');
const ApplicationModel = require('../models/applicationModel');
const DashboardController = require('./dashboardController');

const USER_FIELDS = ['id', 'name', 'email', 'role', 'phone', 'profile_image_url', 'is_active', 'is_verified', 'created_at'];
const ROLE_PROFILE_FIELDS = [
  'id', 'department_code', 'department_name',
  'graduation_year', 'degree', 'current_job_title', 'current_company', 'current_city', 'available_for_mentorship',
  'student_number', 'enrollment_year', 'expected_graduation_year', 'interests',
  'academic_title', 'office_location', 'research_areas'
];

function pick(source, fields) {
  const out = {};
  for (const field of fields) {
    if (source[field] !== undefined) out[field] = source[field];
  }
  return out;
}

function toUser(user) {
  return pick(user, USER_FIELDS);
}

function toRoleProfile(roleProfile) {
  return roleProfile ? pick(roleProfile, ROLE_PROFILE_FIELDS) : null;
}

function toApplication({ resume_url, cover_letter, ...rest }) {
  return rest;
}

const PanelController = {
  async dashboard(req, res, next) {
    try {
      const user = await UserModel.getById(req.user.id);
      if (!user) return res.status(401).json({ error: 'Oturum bulunamadı.' });

      const data = await DashboardController.loadDashboard(user);
      return res.json({
        user: toUser(user),
        ...data,
        roleProfile: toRoleProfile(data.roleProfile),
        myApplications: data.myApplications.map(toApplication)
      });
    } catch (err) {
      next(err);
    }
  },

  async admin(req, res, next) {
    try {
      const [currentUser, users, departments, announcements, jobPostings, applications] = await Promise.all([
        UserModel.getById(req.user.id),
        UserModel.getAll({ sortBy: 'id', order: 'asc' }),
        DepartmentModel.getAll({ sortBy: 'id', order: 'asc' }),
        AnnouncementModel.getAll({ sortBy: 'id', order: 'desc' }),
        JobPostingModel.getAll({ sortBy: 'id', order: 'desc' }),
        ApplicationModel.getAll({ sortBy: 'id', order: 'desc' })
      ]);
      if (!currentUser) return res.status(401).json({ error: 'Oturum bulunamadı.' });

      return res.json({
        user: toUser(currentUser),
        users: users.map(toUser),
        departments,
        announcements,
        jobPostings,
        applications: applications.map(toApplication)
      });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = PanelController;
