/**
 * Session & Cookie Authentication Utility
 * Uses Node.js built-in crypto (HMAC-SHA256) and AsyncLocalStorage
 * so all views can read the active user without changing every controller signature.
 */

const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');

const SESSION_COOKIE_NAME = 'alumni_session';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DEV_SESSION_SECRET = 'iu-ybs-alumni-dev-secret-2026';
const SESSION_SECRET = process.env.SESSION_SECRET || DEV_SESSION_SECRET;

// In production a missing or weak secret would let anyone forge an admin session: refuse to start.
if (IS_PRODUCTION && (SESSION_SECRET === DEV_SESSION_SECRET || SESSION_SECRET.length < 32)) {
  throw new Error('SESSION_SECRET must be set to a random value of at least 32 characters when NODE_ENV=production.');
}

// Secure cookies are only sent over HTTPS. On by default in production; COOKIE_SECURE=false turns it off
// (only for a production-mode trial over plain http://localhost).
const COOKIE_SECURE = process.env.COOKIE_SECURE
  ? process.env.COOKIE_SECURE === 'true'
  : IS_PRODUCTION;
const SECURE_ATTR = COOKIE_SECURE ? '; Secure' : '';
// Shared attributes for every cookie this app sets
const COOKIE_ATTRS = `Path=/; HttpOnly; SameSite=Lax${SECURE_ATTR}`;
const authStorage = new AsyncLocalStorage();

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLength), 'base64').toString('utf8');
}

function signSessionToken(user, ttlSeconds = 86400) {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedPayload}.${signature}`;
}

/**
 * Short-lived signed data that is not a session (for example a Google/GitHub sign-in waiting for
 * the person to finish their profile). The purpose is part of the key, so such a token can never
 * be accepted as a session token or for another purpose.
 */
function signData(data, purpose, ttlSeconds) {
  const encoded = base64UrlEncode(JSON.stringify({ ...data, purpose, exp: Math.floor(Date.now() / 1000) + ttlSeconds }));
  const sig = crypto.createHmac('sha256', `${SESSION_SECRET}:${purpose}`).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyData(token, purpose) {
  if (typeof token !== 'string') return null;
  const [encoded, sig, extra] = token.split('.');
  if (!encoded || !sig || extra !== undefined) return null;
  const expected = crypto.createHmac('sha256', `${SESSION_SECRET}:${purpose}`).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(base64UrlDecode(encoded));
    if (data.purpose !== purpose || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const sigBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    if (!payload || !payload.id || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  });
  return cookies;
}

function setSessionCookie(res, token, maxAgeSeconds) {
  const cookieParts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (COOKIE_SECURE) cookieParts.push('Secure');
  res.setHeader('Set-Cookie', cookieParts.join('; '));
}

function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; ${COOKIE_ATTRS}; Max-Age=0`
  );
}

function attachCurrentUser(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  const user = verifySessionToken(token);

  if (token && !user) {
    clearSessionCookie(res);
  }

  req.user = user || null;
  res.locals.currentUser = user || null;

  authStorage.run(user || null, () => next());
}

function getCurrentUser() {
  return authStorage.getStore() || null;
}

module.exports = {
  SESSION_COOKIE_NAME,
  COOKIE_ATTRS,
  parseCookies,
  signSessionToken,
  verifySessionToken,
  signData,
  verifyData,
  setSessionCookie,
  clearSessionCookie,
  attachCurrentUser,
  getCurrentUser
};
