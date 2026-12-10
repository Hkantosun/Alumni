/**
 * AnnouncementController - Web Page Controller for Announcement resources
 * Full CRUD Operations integrated with PostgreSQL database and View Layer (AnnouncementViews):
 *   1. READ ALL   (GET /announcements)            -> renderAnnouncementList
 *   2. READ ONE   (GET /announcements/:id)        -> renderAnnouncementDetail
 *   3. EDIT FORM  (GET /announcements/:id/edit)   -> renderEditForm
 *   4. CREATE     (POST /announcements)           -> createAnnouncement
 *   5. UPDATE     (POST /announcements/:id/update -> updateAnnouncement
 *                  & PUT /announcements/:id)
 *   6. DELETE     (POST /announcements/:id/delete -> deleteAnnouncement
 *                  & DELETE /announcements/:id)
 */

const AnnouncementModel = require('../models/announcementModel');
const AnnouncementAttachmentModel = require('../models/announcementAttachmentModel');
const AnnouncementViews = require('../views/announcementViews');
const CloudinaryService = require('../services/cloudinaryService');
const { parseMultipart } = require('../utils/multipartParser');

// Pictures and files per announcement; each file is checked by CloudinaryService (10 MB, allowed types)
const MAX_ATTACHMENTS = 6;

/**
 * The form fields and the attached files. The create and edit forms are sent as multipart
 * (they can carry files); a plain form or JSON body still works, without files.
 */
async function readAnnouncementForm(req) {
  if (!/^multipart\/form-data/i.test(req.headers['content-type'] || '')) {
    return { payload: req.body || {}, files: [] };
  }
  const { fields, fileList } = await parseMultipart(req, {
    maxBytes: MAX_ATTACHMENTS * CloudinaryService.ATTACHMENT_MAX_BYTES + 1024 * 1024
  });
  return { payload: fields, files: fileList.filter(f => f.fieldName === 'attachments') };
}

/** Checks every new file before anything is saved; throws a message for the author. */
function checkAttachments(files, alreadyAttached = 0) {
  if (files.length + alreadyAttached > MAX_ATTACHMENTS) {
    throw new Error(`Bir duyuruya en fazla ${MAX_ATTACHMENTS} resim veya dosya eklenebilir.`);
  }
  return files.map(file => ({ file, checked: CloudinaryService.checkAnnouncementFile(file) }));
}

async function storeAttachments(announcementId, checkedFiles, userId) {
  for (const { file, checked } of checkedFiles) {
    const stored = await CloudinaryService.uploadAnnouncementFile({ buffer: file.buffer, checked, userId });
    await AnnouncementAttachmentModel.add(announcementId, {
      url: stored.url,
      fileName: checked.fileName,
      mimeType: checked.mime,
      sizeBytes: file.buffer.length,
      kind: checked.kind
    });
  }
}

function attachmentErrorPage(message, backHref) {
  return AnnouncementViews.renderMessagePage({ title: 'Dosya yüklenemedi', message, backHref, backLabel: 'Geri dön' });
}

const AnnouncementController = {
  /**
   * 1. READ ALL (GET /announcements)
   */
  async renderAnnouncementList(req, res) {
    try {
      const { sortBy = 'created_at', order = 'desc', category } = req.query;
      const announcements = await AnnouncementModel.getAll({ sortBy, order, category });
      const all = category ? await AnnouncementModel.getAll({ sortBy, order }) : announcements;
      const attachmentsById = await AnnouncementAttachmentModel.listForMany(announcements.map(a => a.id));
      const htmlView = AnnouncementViews.renderAnnouncementListPage(announcements, { categoryFilter: category, all, attachmentsById });
      res.send(htmlView);
    } catch (err) {
      console.error('Error in renderAnnouncementList:', err);
      res.status(500).send(AnnouncementViews.renderMessagePage({ title: 'Duyurular yüklenemedi', message: 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' }));
    }
  },

  /**
   * 2. READ ONE (GET /announcements/:id)
   */
  async renderAnnouncementDetail(req, res) {
    try {
      const announcementId = req.params.id;
      const announcement = await AnnouncementModel.getById(announcementId);

      if (!announcement) {
        return res.status(404).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru bulunamadı', message: 'Bu duyuru kaldırılmış ya da hiç yayınlanmamış olabilir.' }));
      }

      const others = (await AnnouncementModel.getAll({ sortBy: 'created_at', order: 'desc' }))
        .filter(a => a.id !== announcement.id)
        .slice(0, 3);
      const attachments = await AnnouncementAttachmentModel.listFor(announcement.id);
      const htmlView = AnnouncementViews.renderAnnouncementDetailPage(announcement, { others, attachments });
      res.send(htmlView);
    } catch (err) {
      console.error('Error in renderAnnouncementDetail:', err);
      res.status(500).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru açılamadı', message: 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' }));
    }
  },

  /**
   * 3. EDIT FORM (GET /announcements/:id/edit)
   */
  async renderEditForm(req, res) {
    try {
      const announcementId = req.params.id;
      const announcement = await AnnouncementModel.getById(announcementId);

      if (!announcement) {
        return res.status(404).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru bulunamadı', message: 'Düzenlemek istediğiniz duyuru kaldırılmış olabilir.' }));
      }

      const attachments = await AnnouncementAttachmentModel.listFor(announcement.id);
      const htmlView = AnnouncementViews.renderAnnouncementEditPage(announcement, { attachments });
      res.send(htmlView);
    } catch (err) {
      console.error('Error in renderEditForm:', err);
      res.status(500).send(AnnouncementViews.renderMessagePage({ title: 'Düzenleme formu açılamadı', message: 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' }));
    }
  },

  /**
   * 4. CREATE (POST /announcements)
   */
  async createAnnouncement(req, res) {
    try {
      let payload;
      let checkedFiles;
      try {
        const form = await readAnnouncementForm(req);
        payload = form.payload;
        checkedFiles = checkAttachments(form.files);
      } catch (err) {
        return res.status(400).send(attachmentErrorPage(err.message, '/announcements'));
      }

      if (!payload || !payload.title || Object.keys(payload).length === 0) {
        return res.status(400).send(AnnouncementViews.renderMessagePage({ title: 'Başlık zorunlu', message: 'Lütfen duyuruya bir başlık yazıp tekrar deneyin.' }));
      }

      const newAnnouncement = await AnnouncementModel.create({ ...payload, author_id: req.user.id });
      await storeAttachments(newAnnouncement.id, checkedFiles, req.user.id);
      return res.redirect(303, `/announcements/${newAnnouncement.id}`);
    } catch (err) {
      console.error('Error in createAnnouncement:', err);
      res.status(500).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru kaydedilemedi', message: 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' }));
    }
  },

  /**
   * 5. UPDATE (POST /announcements/:id/update & PUT /announcements/:id)
   */
  async updateAnnouncement(req, res) {
    try {
      const announcementId = req.params.id;
      const backHref = `/announcements/${encodeURIComponent(announcementId)}/edit`;
      let payload;
      let files;
      try {
        ({ payload, files } = await readAnnouncementForm(req));
      } catch (err) {
        return res.status(400).send(attachmentErrorPage(err.message, backHref));
      }

      // Ticked "remove" boxes first, so their places can take new files
      const toRemove = [].concat(payload.remove_attachment || []);
      delete payload.remove_attachment;

      const existing = await AnnouncementModel.getById(announcementId);
      let checkedFiles = [];
      if (existing) {
        const remaining = (await AnnouncementAttachmentModel.listFor(existing.id))
          .filter(a => !toRemove.map(String).includes(String(a.id))).length;
        try {
          checkedFiles = checkAttachments(files, remaining);
        } catch (err) {
          return res.status(400).send(attachmentErrorPage(err.message, backHref));
        }
      }

      const updatedAnnouncement = await AnnouncementModel.update(announcementId, payload);

      if (!updatedAnnouncement) {
        return res.status(404).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru bulunamadı', message: 'Güncellemek istediğiniz duyuru kaldırılmış olabilir.' }));
      }

      const removed = await AnnouncementAttachmentModel.remove(updatedAnnouncement.id, toRemove);
      removed.forEach(a => CloudinaryService.removeLocalAnnouncementFile(a.url));
      await storeAttachments(updatedAnnouncement.id, checkedFiles, req.user.id);

      return res.redirect(303, `/announcements/${updatedAnnouncement.id}`);
    } catch (err) {
      console.error('Error in updateAnnouncement:', err);
      res.status(500).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru güncellenemedi', message: 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' }));
    }
  },

  /**
   * 6. DELETE (POST /announcements/:id/delete & DELETE /announcements/:id)
   */
  async deleteAnnouncement(req, res) {
    try {
      const announcementId = req.params.id;
      const attachments = Number.isInteger(Number(announcementId))
        ? await AnnouncementAttachmentModel.listFor(Number(announcementId))
        : [];
      const deletedAnnouncement = await AnnouncementModel.delete(announcementId);
      if (deletedAnnouncement) attachments.forEach(a => CloudinaryService.removeLocalAnnouncementFile(a.url));

      if (!deletedAnnouncement) {
        return res.status(404).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru bulunamadı', message: 'Silmek istediğiniz duyuru zaten kaldırılmış.' }));
      }

      const htmlView = AnnouncementViews.renderAnnouncementDeletedPage(deletedAnnouncement);
      res.send(htmlView);
    } catch (err) {
      console.error('Error in deleteAnnouncement:', err);
      res.status(500).send(AnnouncementViews.renderMessagePage({ title: 'Duyuru silinemedi', message: 'Beklenmeyen bir hata oluştu. Lütfen biraz sonra tekrar deneyin.' }));
    }
  }
};

module.exports = AnnouncementController;
