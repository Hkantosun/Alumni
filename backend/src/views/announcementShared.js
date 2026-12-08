/**
 * Announcement row shared by the announcements page and the home page: a small date column,
 * then category, title and a two-line excerpt. No icons or emoji: the category names the kind.
 */

const { escapeHtml } = require('./mintlifyTheme');

// Titles typed with emoji or pictographs are shown without them; stored data is unchanged
function displayTitle(title) {
  const text = String(title || '')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return text || String(title || '-');
}

function formatDate(value, options) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', ...options });
}

// First paragraph, cut at a word boundary
function excerpt(content, max = 180) {
  const first = String(content || '').split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim();
  if (first.length <= max) return first;
  return `${first.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

function announcementRow(a, { headingLevel = 3, extra = '' } = {}) {
  const created = a.createdAt || a.created_at;
  const iso = created ? new Date(created).toISOString() : '';
  const pinned = a.isPinned || a.is_pinned;
  const title = escapeHtml(displayTitle(a.title));
  const search = escapeHtml(`${displayTitle(a.title)} ${a.content || ''} ${a.category || ''}`.toLocaleLowerCase('tr'));
  return `
              <li class="an-row" data-category="${escapeHtml(a.category || 'Genel')}" data-search="${search}">
                <time class="an-date"${iso ? ` datetime="${iso}"` : ''}><span>${formatDate(created, { day: 'numeric' })}</span>${formatDate(created, { month: 'short', year: 'numeric' })}</time>
                <div class="an-body">
                  <p class="an-kicker">${escapeHtml(a.category || 'Genel')}${pinned ? '<span class="an-pin">Sabitlendi</span>' : ''}</p>
                  <h${headingLevel} class="an-title"><a href="/announcements/${a.id}">${title}</a></h${headingLevel}>
                  <p class="an-excerpt">${escapeHtml(excerpt(a.content))}</p>
                  ${extra}
                </div>
              </li>`;
}

function getAnnouncementRowStyles() {
  return `
    .an-list { list-style: none; border-top: 1px solid var(--hairline); }
    .an-row { position: relative; display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 0 clamp(20px, 3vw, 48px); padding: 26px 0; border-bottom: 1px solid var(--hairline); }
    .an-row[hidden] { display: none; }
    .an-date { display: block; padding-top: 4px; font-size: 14px; line-height: 1.3; color: var(--steel); }
    .an-date span { display: block; font-family: var(--font-display); font-size: 34px; line-height: 1; letter-spacing: -0.02em; color: var(--ink); font-variant-numeric: lining-nums; }
    .an-kicker { display: flex; align-items: center; gap: 12px; font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--brand-green); }
    .an-pin { padding-left: 12px; border-left: 1px solid var(--hairline); color: var(--steel); }
    .an-title { margin-top: 8px; max-width: 38em; font-family: var(--font-display); font-weight: 400; font-size: clamp(22px, 1.9vw, 27px); line-height: 1.22; letter-spacing: -0.015em; text-wrap: balance; overflow-wrap: break-word; }
    .an-title a { color: var(--ink); text-decoration: underline transparent 1px; text-underline-offset: 5px; transition: text-decoration-color 0.2s ease; }
    .an-title a::after { content: ''; position: absolute; inset: 0; }
    .an-row:hover .an-title a, .an-title a:focus-visible { text-decoration-color: currentColor; }
    .an-excerpt { margin-top: 8px; max-width: 68ch; font-size: 16px; line-height: 1.6; color: var(--charcoal); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    @media (max-width: 640px) {
      .an-row { grid-template-columns: minmax(0, 1fr); gap: 8px; }
      .an-date { display: flex; align-items: baseline; gap: 6px; padding-top: 0; }
      .an-date span { display: inline; font-family: inherit; font-size: inherit; letter-spacing: 0; color: inherit; }
    }
  `;
}

module.exports = { displayTitle, formatDate, excerpt, announcementRow, getAnnouncementRowStyles };
