/**
 * Remembers where a visitor wanted to go, so signing in (after registering and verifying,
 * or through OAuth) brings them back there.
 */

const { parseCookies } = require('./sessionAuth');

const COOKIE = 'alumni_return_to';
const CLEAR_RETURN_COOKIE = `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

// Only paths inside this site; "//host" and "/\host" would leave it
function safePath(value) {
  return typeof value === 'string' && value.length <= 500 && /^\/(?![/\\])[^\\\x00-\x1f]*$/.test(value) ? value : null;
}

function rememberReturnPath(req, res) {
  const path = safePath(req.query.next);
  if (path) res.append('Set-Cookie', `${COOKIE}=${encodeURIComponent(path)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=3600`);
}

function getReturnPath(req) {
  return safePath(parseCookies(req.headers.cookie)[COOKIE]);
}

module.exports = { CLEAR_RETURN_COOKIE, safePath, rememberReturnPath, getReturnPath };
