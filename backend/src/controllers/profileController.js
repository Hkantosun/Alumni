/**
 * ProfileController - User Profile Settings, Avatar & PDF CV Uploads (Cloudinary / Local)
 */

const UserModel = require('../models/userModel');
const CloudinaryService = require('../services/cloudinaryService');
const RedisService = require('../services/redisService');
const { parseMultipart } = require('../utils/multipartParser');

function resolveTargetUserId(req) {
  const requestedId = parseInt(req.query.targetUserId, 10);
  if (!isNaN(requestedId) && String(req.user.role || '').toLowerCase() === 'admin') {
    return requestedId;
  }
  return req.user.id;
}

const ProfileController = {
  redirectToOwnProfile(req, res) {
    return res.redirect(`/users/${req.user.id}`);
  },

  async updateSettings(req, res, next) {
    const targetId = resolveTargetUserId(req);
    try {
      const updated = await UserModel.updateProfileSettings(targetId, req.body || {});
      if (!updated) {
        return res.redirect(`/users/${targetId}?err=${encodeURIComponent('Kullanıcı bulunamadı.')}`);
      }
      await RedisService.del('cache:home:data');
      return res.redirect(`/users/${targetId}?msg=${encodeURIComponent('Profil ayarlarınız başarıyla güncellendi.')}`);
    } catch (err) {
      return res.redirect(`/users/${targetId}?err=${encodeURIComponent(err.message || 'Profil güncellenemedi.')}`);
    }
  },

  async uploadAvatar(req, res) {
    const targetId = resolveTargetUserId(req);
    try {
      const { files } = await parseMultipart(req, { maxBytes: 5 * 1024 * 1024 });
      const file = files.avatar;
      if (!file) {
        return res.redirect(`/users/${targetId}?err=${encodeURIComponent('Lütfen yüklenecek bir profil fotoğrafı seçiniz.')}`);
      }

      const uploaded = await CloudinaryService.uploadAvatar({
        buffer: file.buffer,
        mimeType: file.mimeType,
        originalName: file.originalName,
        userId: targetId
      });

      await UserModel.updateAvatar(targetId, uploaded.url);
      await RedisService.del('cache:home:data');

      const msg = uploaded.storage === 'cloudinary'
        ? 'Profil fotoğrafınız Cloudinary üzerine başarıyla yüklendi.'
        : 'Profil fotoğrafınız başarıyla yüklendi.';
      return res.redirect(`/users/${targetId}?msg=${encodeURIComponent(msg)}`);
    } catch (err) {
      return res.redirect(`/users/${targetId}?err=${encodeURIComponent(err.message || 'Fotoğraf yüklenemedi.')}`);
    }
  },

  async uploadResume(req, res) {
    const targetId = resolveTargetUserId(req);
    try {
      const { files } = await parseMultipart(req, { maxBytes: 10 * 1024 * 1024 });
      const file = files.resume;
      if (!file) {
        return res.redirect(`/users/${targetId}?err=${encodeURIComponent('Lütfen yüklenecek bir PDF CV dosyası seçiniz.')}`);
      }

      const uploaded = await CloudinaryService.uploadResume({
        buffer: file.buffer,
        mimeType: file.mimeType,
        originalName: file.originalName,
        userId: targetId
      });

      await UserModel.updateResume(targetId, uploaded.url);
      const msg = uploaded.storage === 'cloudinary'
        ? 'PDF özgeçmişiniz Cloudinary üzerine başarıyla yüklendi.'
        : 'PDF özgeçmişiniz başarıyla yüklendi.';
      return res.redirect(`/users/${targetId}?msg=${encodeURIComponent(msg)}`);
    } catch (err) {
      return res.redirect(`/users/${targetId}?err=${encodeURIComponent(err.message || 'CV yüklenemedi.')}`);
    }
  }
};

module.exports = ProfileController;
