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
  const publicId = `user_${userId}_${timestamp}`;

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
  }
};

module.exports = CloudinaryService;
