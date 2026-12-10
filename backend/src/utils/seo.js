/**
 * Search engines and link previews:
 *   - seoTags: a middleware that adds a description, canonical link and Open Graph / Twitter tags
 *     to every HTML page that has none, so a shared link shows a title, text and picture
 *   - robots.txt and sitemap.xml handlers
 * Private pages (panel, messages, profile settings, sign-in flows) are kept out of search results.
 */
const JobPostingModel = require('../models/jobPostingModel');
const AnnouncementModel = require('../models/announcementModel');

const SITE_NAME = 'İÜ YBS Mezun ve Kariyer Portalı';
const DEFAULT_DESCRIPTION = 'İstanbul Üniversitesi İktisat Fakültesi mezunları, öğrencileri ve akademisyenleri için iş ve staj ilanları, duyurular ve mezun ağı.';
const SHARE_IMAGE = '/images/kampus_poster.jpg';

const DESCRIPTIONS = {
  '/home': DEFAULT_DESCRIPTION,
  '/about': 'Portal, İstanbul Üniversitesi İktisat Fakültesi mezunlarını, öğrencilerini ve hocalarını bir araya getirir.',
  '/job-postings': 'Mezunlarımız ve partner kurumların açtığı iş, staj ve uzaktan çalışma ilanları; başvuru doğrudan portaldan.',
  '/announcements': 'Bölüm duyuruları, kariyer günleri, mezun buluşmaları ve akademik ilanlar.',
  '/departments': 'İktisat Fakültesi bölümleri ve her bölüme özel iş ve staj ilanları.',
  '/register': 'Mezun, öğrenci veya akademisyen olarak portala katılın; Google veya GitHub ile de kayıt olabilirsiniz.',
  '/login': 'İÜ YBS Mezun ve Kariyer Portalı hesabınıza giriş yapın.'
};

// Pages that never belong in search results
const PRIVATE_PREFIXES = ['/admin', '/dashboard', '/mesajlar', '/profile', '/auth', '/api', '/verify-email', '/reset-password', '/forgot-password'];

function baseUrl(req) {
  return (process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
}

function escapeAttr(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function decodeTitle(html) {
  const match = /<title>([\s\S]*?)<\/title>/i.exec(html);
  return match ? match[1].trim().replace(/\s+/g, ' ') : SITE_NAME;
}

/** The tags for one page; `html` is the page (its <title> and any existing description are reused). */
function buildTags(html, req) {
  const base = baseUrl(req);
  const path = req.path === '/' ? '/home' : req.path;
  const url = `${base}${path}`;
  const title = decodeTitle(html);
  const existing = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  const description = existing ? existing[1] : escapeAttr(DESCRIPTIONS[path] || DEFAULT_DESCRIPTION);
  const isPrivate = PRIVATE_PREFIXES.some(p => path === p || path.startsWith(`${p}/`));
  return [
    existing ? '' : `<meta name="description" content="${description}">`,
    isPrivate ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${escapeAttr(url)}">`,
    '<meta name="theme-color" content="#0d1b2e">',
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}">`,
    '<meta property="og:locale" content="tr_TR">',
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${escapeAttr(url)}">`,
    `<meta property="og:image" content="${base}${SHARE_IMAGE}">`,
    '<meta name="twitter:card" content="summary_large_image">'
  ].filter(Boolean).join('\n        ');
}

/** Adds the tags to HTML pages sent with res.send, once, just before </head>. */
function seoTags(req, res, next) {
  const send = res.send.bind(res);
  res.send = function (body) {
    if (typeof body === 'string' && req.method === 'GET' && res.statusCode === 200
        && body.includes('</head>') && !body.includes('property="og:title"')) {
      body = body.replace('</head>', `        ${buildTags(body, req)}\n      </head>`);
    }
    return send(body);
  };
  next();
}

function robotsTxt(req, res) {
  const disallow = PRIVATE_PREFIXES.map(p => `Disallow: ${p}`).join('\n');
  res.type('text/plain').send(`User-agent: *\n${disallow}\n\nSitemap: ${baseUrl(req)}/sitemap.xml\n`);
}

async function sitemapXml(req, res, next) {
  try {
    const base = baseUrl(req);
    const [jobs, announcements] = await Promise.all([
      JobPostingModel.getAll({ isActive: true }),
      AnnouncementModel.getAll({ sortBy: 'created_at', order: 'desc' })
    ]);
    const day = d => (d ? new Date(d).toISOString().slice(0, 10) : null);
    const urls = [
      ...['/home', '/job-postings', '/announcements', '/departments', '/about', '/register', '/gizlilik'].map(p => ({ loc: p })),
      ...jobs.map(j => ({ loc: `/job-postings/${j.id}`, lastmod: day(j.createdAt || j.created_at) })),
      ...announcements.map(a => ({ loc: `/announcements/${a.id}`, lastmod: day(a.updatedAt || a.updated_at) }))
    ];
    const body = urls.map(u => `  <url><loc>${escapeAttr(base + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
  } catch (err) {
    next(err);
  }
}

module.exports = { seoTags, robotsTxt, sitemapXml, buildTags };
