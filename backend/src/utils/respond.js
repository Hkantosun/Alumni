/**
 * Respond helpers: JSON for API/React clients, redirect for classic form posts.
 */

function wantsJson(req) {
  const url = String(req.originalUrl || req.path || '');
  if (url.startsWith('/api')) return true;
  return Boolean(req.accepts('json')) && !req.accepts('html');
}

function respondOk(req, res, path, message) {
  if (wantsJson(req)) {
    return res.status(200).json({ message });
  }
  return res.redirect(`${path}?msg=${encodeURIComponent(message)}`);
}

function respondErr(req, res, path, error, status) {
  if (wantsJson(req)) {
    const code = status || (String(error).includes('bulunamadı') ? 404 : 400);
    return res.status(code).json({ error });
  }
  return res.redirect(`${path}?err=${encodeURIComponent(error)}`);
}

module.exports = { wantsJson, respondOk, respondErr };
