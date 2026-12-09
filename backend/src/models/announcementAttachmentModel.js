/**
 * Files and pictures attached to announcements (table announcement_attachments).
 */
const db = require('../db/db');

const COLUMNS = 'id, announcement_id, url, file_name, mime_type, size_bytes, kind, created_at';

const AnnouncementAttachmentModel = {
  async listFor(announcementId) {
    const { rows } = await db.query(
      `SELECT ${COLUMNS} FROM announcement_attachments WHERE announcement_id = $1 ORDER BY id ASC;`,
      [announcementId]
    );
    return rows;
  },

  /** Attachments of many announcements at once: { [announcementId]: [attachment, ...] } */
  async listForMany(announcementIds) {
    const ids = announcementIds.map(Number).filter(Number.isInteger);
    if (!ids.length) return {};
    const { rows } = await db.query(
      `SELECT ${COLUMNS} FROM announcement_attachments WHERE announcement_id = ANY($1::int[]) ORDER BY id ASC;`,
      [ids]
    );
    return rows.reduce((byId, row) => {
      (byId[row.announcement_id] = byId[row.announcement_id] || []).push(row);
      return byId;
    }, {});
  },

  async add(announcementId, { url, fileName, mimeType, sizeBytes, kind }) {
    const { rows } = await db.query(
      `INSERT INTO announcement_attachments (announcement_id, url, file_name, mime_type, size_bytes, kind)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS};`,
      [announcementId, url, fileName, mimeType, sizeBytes, kind]
    );
    return rows[0];
  },

  /** Removes the given attachments of this announcement only; returns the removed rows. */
  async remove(announcementId, attachmentIds) {
    const ids = attachmentIds.map(Number).filter(Number.isInteger);
    if (!ids.length) return [];
    const { rows } = await db.query(
      `DELETE FROM announcement_attachments WHERE announcement_id = $1 AND id = ANY($2::int[]) RETURNING ${COLUMNS};`,
      [announcementId, ids]
    );
    return rows;
  }
};

module.exports = AnnouncementAttachmentModel;
