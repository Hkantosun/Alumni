/**
 * Announcement View Layer - Responsible for generating HTML representations for Announcement Web Pages.
 * Styled consistently with brand.md via MintlifyTheme.
 * Full CRUD View Templates:
 *   1. Listing View (GET /announcements -> Read All)
 *   2. Detail View (GET /announcements/:id -> Read One)
 *   3. Edit Form View (GET /announcements/:id/edit -> Update Form)
 *   4. Created View (POST /announcements -> Create Response)
 *   5. Updated View (POST /announcements/:id/update -> Update Response)
 *   6. Deleted View (POST /announcements/:id/delete -> Delete Response)
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;

const { displayTitle, formatDate, excerpt, announcementRow, getAnnouncementRowStyles } = require('./announcementShared');
const { renderAttachmentField, renderAttachmentScript, renderAttachments, attachmentNote, getAttachmentStyles } = require('./announcementAttachmentViews');

const CATEGORIES = ['Genel', 'Etkinlik', 'Kariyer & İş', 'Akademik', 'Burs & Destek'];

function categoryOptions(selected) {
  const values = selected && !CATEGORIES.includes(selected) ? [...CATEGORIES, selected] : CATEGORIES;
  return values.map(c => `<option value="${escapeHtml(c)}"${c === selected ? ' selected' : ''}>${escapeHtml(c)}</option>`).join('');
}

function getListStyles() {
  return `
    ${getAnnouncementRowStyles()}
    .an-page { padding-top: clamp(36px, 4vw, 64px); padding-bottom: clamp(72px, 8vw, 128px); }
    .an-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px 40px; flex-wrap: wrap; }
    .an-h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(44px, 5.4vw, 76px); line-height: 1; letter-spacing: -0.03em; color: var(--ink); }
    .an-lead { margin-top: 14px; max-width: 52ch; font-size: 18px; line-height: 1.55; color: var(--charcoal); }

    .an-bar { display: flex; align-items: center; justify-content: space-between; gap: 16px 32px; flex-wrap: wrap; margin-top: clamp(28px, 3vw, 44px); padding-bottom: 20px; border-bottom: 1px solid var(--ink); }
    .an-cats { display: flex; gap: 8px; flex-wrap: wrap; }
    .an-cats a { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 16px; border: 1px solid var(--hairline); border-radius: 999px; font-size: 15px; color: var(--charcoal); text-decoration: none; transition: border-color 0.2s ease, background-color 0.2s ease; }
    .an-cats a span { font-size: 13px; color: var(--steel); }
    .an-cats a:hover { border-color: var(--ink); color: var(--ink); }
    .an-cats a[aria-current] { border-color: var(--ink); background-color: var(--ink); color: #ffffff; }
    .an-cats a[aria-current] span { color: rgba(255, 255, 255, 0.7); }
    .an-search { position: relative; flex: 0 1 300px; }
    .an-search input { width: 100%; min-height: 44px; padding: 10px 14px; border: 1px solid var(--hairline); border-radius: var(--rounded-sm); background-color: #ffffff; font: inherit; font-size: 15px; color: var(--ink); }
    .an-search input:focus { outline: none; border-color: var(--brand-green); box-shadow: 0 0 0 1px var(--brand-green); }

    .an-featured { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 20px; margin-top: 32px; }
    .an-card { position: relative; display: flex; flex-direction: column; padding: clamp(22px, 2.4vw, 32px); background-color: var(--sand); border-radius: var(--rounded-md); }
    .an-card .an-title { font-size: clamp(24px, 2.2vw, 32px); }
    .an-card .an-excerpt { -webkit-line-clamp: 3; }
    .an-card-date { margin-top: auto; padding-top: 18px; font-size: 14px; color: var(--steel); }
    .an-card:hover .an-title a { text-decoration-color: currentColor; }

    .an-month { margin-top: clamp(36px, 4vw, 56px); }
    .an-month[hidden] { display: none; }
    .an-month-h { padding-bottom: 12px; font-size: 14px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--steel); }
    .an-tools { position: relative; z-index: 1; display: flex; align-items: center; gap: 20px; margin-top: 10px; font-size: 15px; }
    .an-tools a, .an-tools button { padding: 6px 0; border: 0; background: none; font: inherit; color: var(--steel); text-decoration: none; cursor: pointer; }
    .an-tools a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }
    .an-tools button:hover { color: var(--brand-error); text-decoration: underline; text-underline-offset: 4px; }
    .an-empty { padding: 56px 0; font-size: 17px; color: var(--steel); }

    .ann-new summary { display: inline-flex; align-items: center; min-height: 48px; padding: 12px 22px; border-radius: var(--rounded-sm); background-color: var(--ink); font-size: 15px; font-weight: 600; color: #ffffff; cursor: pointer; list-style: none; }
    .ann-new summary::-webkit-details-marker { display: none; }
    .ann-new[open] summary { background-color: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
    .ann-form { margin-top: 20px; padding: clamp(20px, 3vw, 36px); background-color: var(--sand); border-radius: var(--rounded-md); }
    .ann-form-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 16px; }
    .full-width { grid-column: 1 / -1; }
    .ann-form-end { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .checkbox-group { display: flex; align-items: center; gap: 10px; font-size: 15px; color: var(--charcoal); }
    .checkbox-group input { width: 18px; height: 18px; accent-color: var(--brand-green-deep); cursor: pointer; }
    .checkbox-group label { cursor: pointer; }
    .an-new-wrap { flex: 1 0 100%; }
    .an-new-wrap:not(:has(details[open])) { flex: 0 0 auto; }

    @media (prefers-reduced-motion: no-preference) {
      .an-row, .an-card { animation: an-in 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
      @keyframes an-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    }
    @media (max-width: 760px) {
      .ann-form-grid { grid-template-columns: 1fr; }
      .an-search { flex: 1 1 100%; }
    }
  `;
}

function renderStatusCard({ title, message, badgeText, badgeClass = 'badge-green', backHref = '/announcements', backLabel = 'Duyuru Listesine Dön' }) {
  return `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${escapeHtml(title)} — İÜ YBS</title>
      <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
      <style>
        ${MintlifyTheme.getBaseStyles()}
      </style>
    </head>
    <body>
      ${MintlifyTheme.renderHeader('announcements')}
      <main class="page-main">
        <div class="page-container u-maxw-560px u-mt-64px">
          <div class="card-base u-text-center u-p-36px">
            <span class="${badgeClass} u-mb-14px">${escapeHtml(badgeText)}</span>
            <h1 class="page-title u-mb-10px">${escapeHtml(title)}</h1>
            <p class="u-fs-15px u-color-steel u-mb-24px">${message}</p>
            <a href="${backHref}" class="btn btn-primary">${escapeHtml(backLabel)}</a>
          </div>
        </div>
      </main>
      ${MintlifyTheme.renderFooter()}
    </body>
    </html>
  `;
}

const { getCurrentUser } = require('../utils/sessionAuth');
const { canAnnounce, canManageAnnouncement } = require('../utils/permissions');

const AnnouncementViews = {
  /**
   * Error or notice page in the site's design; `message` is plain text (escaped here).
   */
  renderMessagePage({ title, message, badgeText = 'Hata', backHref = '/announcements', backLabel = 'Duyurulara dön' }) {
    return renderStatusCard({
      title,
      message: escapeHtml(message),
      badgeText,
      badgeClass: 'badge-error',
      backHref,
      backLabel
    });
  },

  /**
   * 1. READ ALL - Render Announcement Listing HTML View (GET /announcements)
   */
  renderAnnouncementListPage(announcements, { categoryFilter, all = announcements, attachmentsById = {} } = {}) {
    const viewer = getCurrentUser();
    const mayAnnounce = canAnnounce(viewer);
    const isCurrent = c => String(categoryFilter || '').toLocaleLowerCase('tr') === c.toLocaleLowerCase('tr');
    const counts = {};
    all.forEach(a => { const c = a.category || 'Genel'; counts[c] = (counts[c] || 0) + 1; });
    const cats = [
      `<a href="/announcements"${categoryFilter ? '' : ' aria-current="page"'}>Tümü <span>${all.length}</span></a>`,
      ...Object.keys(counts).sort((x, y) => x.localeCompare(y, 'tr')).map(c => `<a href="/announcements?category=${encodeURIComponent(c)}"${isCurrent(c) ? ' aria-current="page"' : ''}>${escapeHtml(c)} <span>${counts[c]}</span></a>`)
    ].join('');

    const tools = a => canManageAnnouncement(viewer, a) ? `<div class="an-tools">
                    <a href="/announcements/${a.id}/edit" aria-label="Düzenle: ${escapeHtml(displayTitle(a.title))}">Düzenle</a>
                    <form action="/announcements/${a.id}/delete" method="POST" class="u-m-0" onsubmit="return confirm('Bu duyuruyu silmek istediğinizden emin misiniz?');">
                      <button type="submit" aria-label="Sil: ${escapeHtml(displayTitle(a.title))}">Sil</button>
                    </form>
                  </div>` : '';

    const newest = (x, y) => new Date(y.createdAt) - new Date(x.createdAt);
    // Pinned notices lead the page; on a category page everything is one list
    const pinned = categoryFilter ? [] : announcements.filter(a => a.isPinned).sort(newest).slice(0, 2);
    const rest = announcements.filter(a => !pinned.includes(a)).sort(newest);

    const featured = pinned.length ? `
            <section class="an-featured" aria-label="Öne çıkan duyurular">${pinned.map(a => `
              <article class="an-card" data-category="${escapeHtml(a.category || 'Genel')}" data-search="${escapeHtml(`${displayTitle(a.title)} ${a.content || ''} ${a.category || ''}`.toLocaleLowerCase('tr'))}">
                <p class="an-kicker">${escapeHtml(a.category || 'Genel')}<span class="an-pin">Sabitlendi</span></p>
                <h2 class="an-title"><a href="/announcements/${a.id}">${escapeHtml(displayTitle(a.title))}</a></h2>
                <p class="an-excerpt">${escapeHtml(excerpt(a.content, 220))}</p>
                <p class="an-card-date">${formatDate(a.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                ${attachmentNote(attachmentsById[a.id])}
                ${tools(a)}
              </article>`).join('')}
            </section>` : '';

    const months = [];
    rest.forEach(a => {
      const key = formatDate(a.createdAt, { month: 'long', year: 'numeric' }) || 'Tarihsiz';
      const group = months.find(m => m.key === key) || months[months.push({ key, items: [] }) - 1];
      group.items.push(a);
    });
    const list = months.map(m => `
            <section class="an-month">
              <h2 class="an-month-h">${escapeHtml(m.key)}</h2>
              <ul class="an-list">${m.items.map(a => announcementRow(a, { extra: attachmentNote(attachmentsById[a.id]) + tools(a) })).join('')}
              </ul>
            </section>`).join('');

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Duyurular — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getListStyles()}
          ${getAttachmentStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('announcements')}

        <main class="page-main">
          <div class="container an-page">
            <header class="an-head">
              <div>
                <h1 class="an-h1">Duyurular</h1>
                <p class="an-lead">Bölüm duyuruları, kariyer günleri, mezun buluşmaları ve akademik ilanlar.</p>
              </div>
              ${mayAnnounce ? `<div class="an-new-wrap">
              <details class="ann-new">
                <summary>Yeni duyuru</summary>
                <form class="ann-form" action="/announcements" method="POST" enctype="multipart/form-data">
                  <div class="ann-form-grid">
                    <div class="form-group">
                      <label for="title">Başlık</label>
                      <input type="text" id="title" name="title" maxlength="255" placeholder="ör. 2026 Mezunlar Buluşması kayıtları başladı" required>
                    </div>
                    <div class="form-group">
                      <label for="category">Kategori</label>
                      <select id="category" name="category">${categoryOptions()}</select>
                    </div>
                    <div class="form-group full-width">
                      <label for="content">Metin</label>
                      <textarea id="content" name="content" rows="6" placeholder="İlk paragraf listede özet olarak görünür." required></textarea>
                    </div>
                    ${renderAttachmentField()}
                  </div>
                  <div class="ann-form-end">
                    <div class="checkbox-group">
                      <input type="checkbox" id="isPinned" name="isPinned" value="true">
                      <label for="isPinned">Sayfanın başına sabitle</label>
                    </div>
                    <button type="submit" class="btn btn-primary">Yayınla</button>
                  </div>
                </form>
              </details>
              </div>` : ''}
            </header>

            <div class="an-bar">
              <nav class="an-cats" aria-label="Kategoriler">${cats}</nav>
              <div class="an-search"><input type="search" id="anSearch" placeholder="Duyurularda ara" aria-label="Duyurularda ara" autocomplete="off"></div>
            </div>

            ${featured}
            ${list}
            <p class="an-empty" id="anNone"${announcements.length ? ' hidden' : ''} role="status">${categoryFilter ? 'Bu kategoride duyuru yok.' : 'Aramanıza uyan duyuru yok.'}</p>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            var input = document.getElementById('anSearch');
            if (!input) return;
            input.addEventListener('input', function () {
              var q = input.value.trim().toLocaleLowerCase('tr');
              var shown = 0;
              document.querySelectorAll('.an-row, .an-card').forEach(function (el) {
                var ok = !q || el.dataset.search.indexOf(q) !== -1;
                el.hidden = !ok;
                if (ok) shown++;
              });
              document.querySelectorAll('.an-month').forEach(function (m) { m.hidden = !m.querySelector('.an-row:not([hidden])'); });
              var f = document.querySelector('.an-featured');
              if (f) f.hidden = !f.querySelector('.an-card:not([hidden])');
              document.getElementById('anNone').hidden = shown > 0;
            });
          })();
        </script>
        ${mayAnnounce ? renderAttachmentScript() : ''}
      </body>
      </html>
    `;
  },

  /**
   * 2. READ ONE - Render Announcement Detail HTML View (GET /announcements/:id)
   */
  renderAnnouncementDetailPage(announcement, { others = [], attachments = [] } = {}) {
    const title = displayTitle(announcement.title);
    const paragraphs = String(announcement.content || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapeHtml(title)} — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getAnnouncementRowStyles()}
          .ad-page { padding-top: clamp(24px, 3vw, 44px); padding-bottom: clamp(72px, 8vw, 128px); }
          .ad-col { max-width: 760px; }
          .ad-back { display: inline-block; padding: 10px 0; font-size: 15px; color: var(--steel); text-underline-offset: 4px; }
          .ad-back:hover { color: var(--ink); }
          .ad-head { margin-top: clamp(16px, 2vw, 28px); padding-bottom: 28px; border-bottom: 1px solid var(--ink); }
          .ad-title { margin-top: 12px; font-family: var(--font-display); font-weight: 400; font-size: clamp(36px, 4.4vw, 60px); line-height: 1.06; letter-spacing: -0.025em; color: var(--ink); text-wrap: balance; overflow-wrap: break-word; }
          .ad-meta { display: flex; gap: 4px 10px; flex-wrap: wrap; margin-top: 18px; font-size: 15px; color: var(--steel); }
          .ad-meta strong { font-weight: 600; color: var(--ink); }
          .ad-text { margin-top: 32px; }
          .ad-text p { font-size: clamp(17px, 1.3vw, 19px); line-height: 1.75; color: var(--ink); overflow-wrap: break-word; }
          .ad-text p + p { margin-top: 1.1em; }
          .ad-text p:first-child { font-size: clamp(19px, 1.5vw, 22px); line-height: 1.6; }
          .ad-tools { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 40px; }
          .ad-more { margin-top: clamp(56px, 6vw, 96px); }
          ${getAttachmentStyles()}
          .ad-more-h { padding-bottom: 14px; font-size: 14px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--steel); }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('announcements')}
        <main class="page-main">
          <div class="container ad-page">
            <article class="ad-col">
              <a class="ad-back" href="/announcements">Tüm duyurular</a>
              <header class="ad-head">
                <p class="an-kicker"><a href="/announcements?category=${encodeURIComponent(announcement.category || 'Genel')}" style="color: inherit; text-decoration: none;">${escapeHtml(announcement.category || 'Genel')}</a>${announcement.isPinned ? '<span class="an-pin">Sabitlendi</span>' : ''}</p>
                <h1 class="ad-title">${escapeHtml(title)}</h1>
                <p class="ad-meta"><strong>${escapeHtml(announcement.author || 'Bölüm Başkanlığı')}</strong><span aria-hidden="true">·</span><time datetime="${announcement.createdAt ? new Date(announcement.createdAt).toISOString() : ''}">${formatDate(announcement.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
              </header>
              <div class="ad-text">${paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
              ${renderAttachments(attachments)}
              ${canManageAnnouncement(getCurrentUser(), announcement) ? `<div class="ad-tools">
                <a href="/announcements/${announcement.id}/edit" class="btn btn-secondary">Düzenle</a>
                <form action="/announcements/${announcement.id}/delete" method="POST" class="u-m-0" onsubmit="return confirm('Bu duyuruyu silmek istediğinizden emin misiniz?');">
                  <button type="submit" class="btn btn-danger">Sil</button>
                </form>
              </div>` : ''}
            </article>

            ${others.length ? `<section class="ad-more ad-col" aria-labelledby="adMore">
              <h2 class="ad-more-h" id="adMore">Diğer duyurular</h2>
              <ul class="an-list">${others.map(a => announcementRow(a)).join('')}
              </ul>
            </section>` : ''}
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * 3. UPDATE FORM - Render Edit Announcement HTML Form View (GET /announcements/:id/edit)
   */
  renderAnnouncementEditPage(announcement, { attachments = [] } = {}) {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Duyuru Düzenle — ${escapeHtml(announcement.title)}</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          .checkbox-group { display: flex; align-items: center; gap: 8px; margin-bottom: 20px; }
          .checkbox-group input { width: 16px; height: 16px; accent-color: var(--brand-green-deep); cursor: pointer; }
          ${getAttachmentStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('announcements')}
        <main class="page-main">
          <div class="page-container u-maxw-680px">
            <div class="u-mb-18px">
              <a href="/announcements" class="btn btn-secondary btn-sm">İptal / Duyurulara Dön</a>
            </div>

            <div class="card-base">
              <div class="card-title-row">
                <h1 class="page-title">Duyuruyu Düzenle</h1>
              </div>

              <form action="/announcements/${announcement.id}/update" method="POST" enctype="multipart/form-data">
                <div class="form-group u-mb-16px">
                  <label for="title">Duyuru Başlığı</label>
                  <input type="text" id="title" name="title" value="${escapeHtml(announcement.title || '')}" required>
                </div>
                <div class="form-group u-mb-16px">
                  <label for="category">Kategori</label>
                  <select id="category" name="category">${categoryOptions(announcement.category)}</select>
                </div>
                <div class="form-group u-mb-16px">
                  <label for="content">Duyuru İçeriği</label>
                  <textarea id="content" name="content" required>${escapeHtml(announcement.content || '')}</textarea>
                </div>
                <div class="u-mb-16px">${renderAttachmentField({ existing: attachments })}</div>
                <div class="checkbox-group">
                  <input type="checkbox" id="isPinned" name="isPinned" value="true" ${announcement.isPinned ? 'checked' : ''}>
                  <label for="isPinned" class="u-cursor-pointer u-fs-14px u-fw-500">Bu duyuruyu başa sabitle</label>
                </div>
                <div class="action-cells">
                  <button type="submit" class="btn btn-primary">Değişiklikleri Kaydet</button>
                  <a href="/announcements" class="btn btn-secondary">İptal</a>
                </div>
              </form>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
        ${renderAttachmentScript()}
      </body>
      </html>
    `;
  },

  /**
   * 4. CREATE RESPONSE - Render Created View (POST /announcements)
   */
  renderAnnouncementCreatedPage(newAnnouncement) {
    return renderStatusCard({
      title: 'Duyuru Başarıyla Yayınlandı',
      message: `<strong>"${escapeHtml(newAnnouncement.title)}"</strong> duyurusu listeye eklendi.`,
      badgeText: 'Yayınlandı',
      badgeClass: 'badge-green'
    });
  },

  /**
   * 5. UPDATE RESPONSE - Render Updated View (POST /announcements/:id/update)
   */
  renderAnnouncementUpdatedPage(updatedAnnouncement) {
    return renderStatusCard({
      title: 'Duyuru Güncellendi',
      message: `<strong>"${escapeHtml(updatedAnnouncement.title)}"</strong> duyurusu güncellendi.`,
      badgeText: 'Güncellendi',
      badgeClass: 'badge-warn'
    });
  },

  /**
   * 6. DELETE RESPONSE - Render Deleted View (POST /announcements/:id/delete)
   */
  renderAnnouncementDeletedPage(deletedAnnouncement) {
    return renderStatusCard({
      title: 'Duyuru Silindi',
      message: `<strong>"${escapeHtml(deletedAnnouncement.title)}"</strong> duyurusu sistemden kaldırıldı.`,
      badgeText: 'Silindi',
      badgeClass: 'badge-error'
    });
  }
};

module.exports = AnnouncementViews;
