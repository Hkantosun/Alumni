/**
 * CloudinaryService - Signed Upload REST API for Avatars & PDF Resumes
 * Uses Node.js built-in crypto + fetch (zero external dependencies).
 * Falls back cleanly to local static storage (/uploads/...) if Cloudinary env vars are not set.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { logErrorToFile } = require('../utils/fileLogger');

const LOCAL_UPLOAD_ROOT = path.join(__dirname, '..', 'public', 'uploads');

function getCloudinaryConfig() {
  return {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim()
  };
}

function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

function signCloudinaryParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter(k => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .sort()
    .map(k => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

function saveLocally({ buffer, subFolder, originalName, userId }) {
  const ext = path.extname(originalName || '').toLowerCase() || (subFolder === 'resumes' ? '.pdf' : '.png');
  const safeExt = ext.replace(/[^a-z0-9.]/g, '') || '.bin';
  const dir = path.join(LOCAL_UPLOAD_ROOT, subFolder);
  fs.mkdirSync(dir, { recursive: true });

  const fileName = `u${userId}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${safeExt}`;
  const fullPath = path.join(dir, fileName);
  fs.writeFileSync(fullPath, buffer);

  return {
    url: `/uploads/${subFolder}/${fileName}`,
    storage: 'local'
  };
}

async function uploadToCloudinary({ buffer, mimeType, originalName, folder, resourceType, userId }) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  // Random part: several files of one user in the same second must not overwrite each other.
  // Raw files (PDF, Office) keep their extension so they download with it.
  const rawExt = resourceType === 'raw' ? path.extname(originalName || '').toLowerCase().replace(/[^a-z0-9.]/g, '') : '';
  const publicId = `user_${userId}_${timestamp}_${crypto.randomBytes(4).toString('hex')}${rawExt}`;

  const signParams = {
    folder,
    public_id: publicId,
    timestamp
  };
  const signature = signCloudinaryParams(signParams, apiSecret);

  const form = new FormData();
  const blob = new Blob([buffer], { type: mimeType || 'application/octet-stream' });
  form.append('file', blob, originalName || `${publicId}`);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;
  const response = await fetch(endpoint, { method: 'POST', body: form });
  const data = await response.json();

  if (!response.ok || !data.secure_url) {
    const errMsg = `Cloudinary Upload Error (${response.status}): ${JSON.stringify(data)}`;
    logErrorToFile({
      statusCode: response.status,
      method: 'POST',
      url: endpoint,
      reason: errMsg
    });
    throw new Error(errMsg);
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    storage: 'cloudinary'
  };
}

/**
 * The real type of an announcement attachment, read from the file's first bytes; the name and
 * the browser's content type are not trusted. The stored file always gets the extension of the
 * detected type, so an upload can never be served as HTML or script.
 */
const ATTACHMENT_TYPES = [
  { ext: '.jpg', mime: 'image/jpeg', kind: 'image', test: b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: '.png', mime: 'image/png', kind: 'image', test: b => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: '.gif', mime: 'image/gif', kind: 'image', test: b => b.slice(0, 6).toString('latin1') === 'GIF87a' || b.slice(0, 6).toString('latin1') === 'GIF89a' },
  { ext: '.webp', mime: 'image/webp', kind: 'image', test: b => b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP' },
  { ext: '.pdf', mime: 'application/pdf', kind: 'file', test: b => b.slice(0, 5).toString('latin1') === '%PDF-' }
];
// Word, Excel and PowerPoint files are ZIP archives; the name says which one
const OFFICE_TYPES = {
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
};
const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;

function detectAttachmentType(buffer, originalName) {
  const known = ATTACHMENT_TYPES.find(t => buffer.length >= 12 && t.test(buffer));
  if (known) return { ext: known.ext, mime: known.mime, kind: known.kind };
  const ext = path.extname(originalName || '').toLowerCase();
  const isZip = buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  if (isZip && OFFICE_TYPES[ext]) return { ext, mime: OFFICE_TYPES[ext], kind: 'file' };
  return null;
}

/** The name shown to readers: path and control characters removed, length capped. */
function cleanFileName(originalName, ext) {
  const base = path.basename(String(originalName || '')).replace(/[\u0000-\u001f\u007f"<>\\/]/g, '').trim();
  const stem = (base.replace(/\.[^.]*$/, '') || 'dosya').slice(0, 120);
  return `${stem}${ext}`;
}

const CloudinaryService = {
  isConfigured: isCloudinaryConfigured,

  async uploadAvatar({ buffer, mimeType, originalName, userId }) {
    const allowedImages = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedImages.includes(mimeType)) {
      throw new Error('Yalnızca JPG, PNG, WEBP veya GIF formatında profil fotoğrafı yükleyebilirsiniz.');
    }
    if (buffer.length > 5 * 1024 * 1024) {
      throw new Error('Profil fotoğrafı en fazla 5 MB olabilir.');
    }

    if (isCloudinaryConfigured()) {
      try {
        return await uploadToCloudinary({
          buffer,
          mimeType,
          originalName,
          folder: 'alumni_portal/avatars',
          resourceType: 'image',
          userId
        });
      } catch (err) {
        console.warn('Cloudinary avatar upload failed, falling back to local storage:', err.message);
      }
    }

    return saveLocally({ buffer, subFolder: 'avatars', originalName, userId });
  },

  async uploadResume({ buffer, mimeType, originalName, userId }) {
    const isPdf = mimeType === 'application/pdf' || (originalName && originalName.toLowerCase().endsWith('.pdf'));
    if (!isPdf) {
      throw new Error('Yalnızca PDF (.pdf) formatında özgeçmiş (CV) yükleyebilirsiniz.');
    }
    if (buffer.length > 10 * 1024 * 1024) {
      throw new Error('CV dosyası en fazla 10 MB olabilir.');
    }

    if (isCloudinaryConfigured()) {
      try {
        return await uploadToCloudinary({
          buffer,
          mimeType: 'application/pdf',
          originalName,
          folder: 'alumni_portal/resumes',
          resourceType: 'raw',
          userId
        });
      } catch (err) {
        console.warn('Cloudinary resume upload failed, falling back to local storage:', err.message);
      }
    }

    return saveLocally({ buffer, subFolder: 'resumes', originalName, userId });
  },

  /**
   * Checks an announcement attachment without storing it. Returns { ext, mime, kind, fileName }
   * or throws a message for the author.
   */
  checkAnnouncementFile({ buffer, originalName }) {
    if (buffer.length > ATTACHMENT_MAX_BYTES) {
      throw new Error(`"${cleanFileName(originalName, path.extname(String(originalName || '')))}" 10 MB'tan büyük. Dosya başına en fazla 10 MB yüklenebilir.`);
    }
    const type = detectAttachmentType(buffer, originalName);
    if (!type) {
      throw new Error(`"${cleanFileName(originalName, path.extname(String(originalName || '')))}" desteklenmiyor. Resim (JPG, PNG, WEBP, GIF), PDF, Word, Excel veya PowerPoint dosyası yükleyebilirsiniz.`);
    }
    return { ...type, fileName: cleanFileName(originalName, type.ext) };
  },

  /** Stores a checked announcement attachment (see checkAnnouncementFile). */
  async uploadAnnouncementFile({ buffer, checked, userId }) {
    if (isCloudinaryConfigured()) {
      try {
        return await uploadToCloudinary({
          buffer,
          mimeType: checked.mime,
          originalName: checked.fileName,
          folder: 'alumni_portal/announcements',
          resourceType: checked.kind === 'image' ? 'image' : 'raw',
          userId
        });
      } catch (err) {
        console.warn('Cloudinary announcement upload failed, falling back to local storage:', err.message);
      }
    }
    return saveLocally({ buffer, subFolder: 'announcements', originalName: `file${checked.ext}`, userId });
  },

  /** Deletes a locally stored announcement attachment; files on Cloudinary are left as they are. */
  removeLocalAnnouncementFile(url) {
    const match = /^\/uploads\/announcements\/([A-Za-z0-9_.-]+)$/.exec(String(url || ''));
    if (!match) return;
    fs.rm(path.join(LOCAL_UPLOAD_ROOT, 'announcements', match[1]), { force: true }, () => {});
  },

  detectAttachmentType,
  ATTACHMENT_MAX_BYTES
};

module.exports = CloudinaryService;
