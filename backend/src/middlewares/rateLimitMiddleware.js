/**
 * Rate Limit Middleware powered by Redis
 * Protects sensitive authentication endpoints (/login, /forgot-password, /register)
 * against brute-force and abuse.
 */

const RedisService = require('../services/redisService');
const MintlifyTheme = require('../views/mintlifyTheme');
const { logErrorToFile } = require('../utils/fileLogger');

const { escapeHtml } = MintlifyTheme;

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd && typeof fwd === 'string') {
    return fwd.split(',')[0].trim();
  }
  return req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
}

function createRateLimiter({
  prefix = 'rl',
  maxRequests = 10,
  windowSeconds = 300,
  message = 'Çok fazla istek gönderdiniz. Lütfen bir süre sonra tekrar deneyiniz.',
  keyBy = null // optional req => string, e.g. the signed-in user's id instead of the IP
} = {}) {
  return async (req, res, next) => {
    const ip = getClientIp(req);
    const key = `${prefix}:${(keyBy && keyBy(req)) || ip}`;
    const result = await RedisService.incrementWithWindow(key, windowSeconds);

    // Graceful degradation: allow request if Redis is unavailable
    if (!result) {
      return next();
    }

    const remaining = Math.max(0, maxRequests - result.count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(result.ttl));

    if (result.count > maxRequests) {
      const reason = `Rate limit exceeded on ${req.method} ${req.originalUrl} from ${ip} (${result.count}/${maxRequests}, retry in ${result.ttl}s).`;
      logErrorToFile({
        statusCode: 429,
        method: req.method,
        url: req.originalUrl || req.url,
        reason
      });

      res.setHeader('Retry-After', String(result.ttl));

      if ((req.originalUrl || '').startsWith('/api') || (req.accepts('json') && !req.accepts('html'))) {
        return res.status(429).json({
          status: 429,
          error: 'Too Many Requests',
          reason: message,
          retryAfterSeconds: result.ttl
        });
      }

      return res.status(429).send(`
        <!DOCTYPE html>
        <html lang="tr">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>429 Çok Fazla İstek — İÜ YBS</title>
          <style>${MintlifyTheme.getBaseStyles()}</style>
        </head>
        <body>
          ${MintlifyTheme.renderHeader('login')}
          <main class="page-main">
            <div class="page-container" style="max-width: 540px; margin-top: 64px;">
              <div class="card-base" style="text-align: center; padding: 36px;">
                <span class="badge-tag" style="margin-bottom: 14px;">HTTP 429 • RATE LIMIT</span>
                <h1 style="font-size: 24px; font-weight: 600; color: var(--ink); margin-bottom: 10px;">Çok Fazla Deneme</h1>
                <p style="font-size: 15px; color: var(--steel); margin-bottom: 20px;">${escapeHtml(message)}</p>
                <p style="font-size: 13px; color: var(--stone); margin-bottom: 24px;">Lütfen yaklaşık <strong>${result.ttl} saniye</strong> sonra tekrar deneyiniz.</p>
                <a href="/home" class="btn btn-primary">Ana Sayfaya Dön</a>
              </div>
            </div>
          </main>
          ${MintlifyTheme.renderFooter()}
        </body>
        </html>
      `);
    }

    return next();
  };
}

module.exports = { createRateLimiter };
