/**
 * Department View Layer - Responsible for generating HTML representations for Department Web Pages.
 * Styled consistently with brand.md via MintlifyTheme.
 * Supports direct (/departments) and nested links (/departments/:id/job-postings).
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;

// Photos keyed by department code; sources are listed in brand.md
const PHOTOS = {
  YBS: { file: 'ybs', alt: 'Ekranda renkli program kodu' },
  IKT: { file: 'ikt', alt: 'Kapalıçarşı\'da dükkânlarla dolu bir sokak' },
  EKO: { file: 'eko', alt: 'Dizüstü bilgisayarda piyasa verisi grafiği' },
  MLY: { file: 'mly', alt: 'Giderek yükselen madeni para yığınları' },
  ISL: { file: 'isl', alt: 'İstanbul Finans Merkezi gökdelenleri' }
};
// Departments added later get a campus photo
const DEFAULT_PHOTO = { file: 'bina', alt: 'İstanbul Üniversitesi, merkez bina cephesi' };

function photoFor(department) {
  return PHOTOS[department.code] || DEFAULT_PHOTO;
}

const MAX_PANELS_PER_ROW = 6;

function getDepartmentListStyles() {
  return `
    @view-transition { navigation: auto; }
    .dept-head { padding-top: clamp(40px, 4.4vw, 72px); padding-bottom: clamp(28px, 2.6vw, 40px); }
    .dept-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(44px, 5.6vw, 84px); line-height: 1; letter-spacing: -0.03em; color: var(--ink); }
    .dept-lead { margin-top: 14px; max-width: 60ch; font-size: 17px; line-height: 1.55; color: var(--steel); }
    .dept-panels { list-style: none; display: flex; gap: 8px; height: clamp(440px, calc(100vh - 360px), 700px); }
    .dept-panels + .dept-panels { margin-top: 8px; }
    .dept-wrap { padding-bottom: clamp(56px, 6vw, 96px); }
    .dept-panel { position: relative; flex: 1 1 0; min-width: 0; overflow: hidden; border-radius: var(--rounded-sm); background-color: var(--canvas-dark); color: #ffffff; transition: flex-grow 0.7s cubic-bezier(0.2, 0.8, 0.2, 1); }
    .dept-panel.is-open { flex-grow: 5.2; }
    .dept-panel img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 1.1s cubic-bezier(0.2, 0.8, 0.2, 1); transform: scale(1.06); }
    .dept-panel.is-open img { transform: none; }
    .dept-panel::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(8, 16, 28, 0.9), rgba(8, 16, 28, 0.55) 34%, rgba(8, 16, 28, 0.1) 70%), rgba(8, 16, 28, 0.38); transition: background-color 0.5s ease; pointer-events: none; }
    .dept-panel.is-open::after { background-color: transparent; }
    .dept-side { position: absolute; z-index: 1; left: 50%; bottom: clamp(24px, 2.6vw, 40px); max-height: calc(100% - 56px); writing-mode: vertical-rl; transform: translateX(-50%) rotate(180deg); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-family: var(--font-display); font-size: clamp(20px, 1.7vw, 26px); letter-spacing: -0.01em; transition: opacity 0.25s ease 0.15s; pointer-events: none; }
    .dept-panel.is-open .dept-side { opacity: 0; transition-delay: 0s; }
    .dept-body { position: absolute; z-index: 1; left: clamp(22px, 2.8vw, 44px); bottom: clamp(24px, 2.6vw, 40px); width: min(560px, 40vw); opacity: 0; transform: translateY(14px); transition: opacity 0.2s ease, transform 0.2s ease; }
    .dept-panel.is-open .dept-body { opacity: 1; transform: none; transition: opacity 0.5s ease 0.25s, transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) 0.25s; }
    .dept-faculty { font-size: 15px; color: rgba(255, 255, 255, 0.86); }
    .dept-name { margin-top: 10px; font-family: var(--font-display); font-weight: 400; font-size: clamp(32px, 3.6vw, 56px); line-height: 1.06; letter-spacing: -0.02em; text-wrap: balance; }
    .dept-name a { color: inherit; text-decoration: none; }
    .dept-about { margin-top: 14px; max-width: 46ch; font-size: 17px; line-height: 1.5; color: rgba(255, 255, 255, 0.9); }
    .dept-count { display: inline-block; margin-top: 18px; padding: 10px 0; font-size: 16px; font-weight: 600; color: #ffffff; text-underline-offset: 6px; text-decoration-thickness: 1px; }
    .dept-count:hover { text-decoration-thickness: 2px; }
    /* The photo opens the department page; the job link sits above it */
    .dept-open { position: absolute; inset: 0; z-index: 2; }
    .dept-panel:has(.dept-open:focus-visible) { outline: 3px solid var(--brand-gold); outline-offset: -3px; }
    .dept-open:focus-visible { outline: none; }
    .dept-panel.is-open .dept-body { z-index: 3; pointer-events: none; }
    .dept-panel.is-open .dept-count { pointer-events: auto; }
    .dept-panel:not(.is-open) .dept-count { visibility: hidden; }
    .dept-count:focus-visible { outline-color: #ffffff; }
    .dept-empty { padding-bottom: 96px; font-size: 17px; color: var(--steel); }

    @media (prefers-reduced-motion: no-preference) {
      .dept-panel { animation: dept-in 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: calc(var(--i) * 0.07s); }
      @keyframes dept-in { from { opacity: 0; transform: translateY(36px); } to { opacity: 1; transform: none; } }
    }
    @media (max-width: 860px) {
      .dept-panels { flex-direction: column; height: auto; }
      .dept-panel, .dept-panel.is-open { flex: none; min-height: 280px; display: flex; align-items: flex-end; }
      .dept-panel::after, .dept-panel.is-open::after { background-color: rgba(8, 16, 28, 0.12); }
      .dept-side { display: none; }
      .dept-body, .dept-panel.is-open .dept-body { position: relative; left: auto; bottom: auto; width: 100%; padding: 96px 22px 18px; opacity: 1; transform: none; z-index: 3; pointer-events: none; }
      .dept-panel .dept-count, .dept-panel:not(.is-open) .dept-count { visibility: visible; pointer-events: auto; margin-top: 8px; }
    }
    @media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
  `;
}

function getDepartmentDetailStyles() {
  return `
    @view-transition { navigation: auto; }
    .dd-hero { position: relative; display: flex; align-items: flex-end; min-height: clamp(400px, 68vh, 720px); overflow: hidden; background-color: var(--canvas-dark); color: #ffffff; }
    .dd-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .dd-hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(8, 16, 28, 0.88), rgba(8, 16, 28, 0.5) 40%, rgba(8, 16, 28, 0.12) 78%); }
    .dd-head { position: relative; z-index: 1; width: 100%; padding-top: 96px; padding-bottom: clamp(32px, 4vw, 64px); }
    .dd-back { display: inline-block; padding: 10px 0; font-size: 16px; color: #ffffff; text-underline-offset: 5px; text-decoration-thickness: 1px; }
    .dd-back:hover { text-decoration-thickness: 2px; }
    .dd-back:focus-visible { outline-color: #ffffff; }
    .dd-title { max-width: 13em; margin-top: 8px; font-family: var(--font-display); font-weight: 400; font-size: clamp(40px, 6vw, 92px); line-height: 1.02; letter-spacing: -0.03em; text-wrap: balance; overflow-wrap: break-word; }

    .dd-body { display: grid; grid-template-columns: 5fr 7fr; gap: 56px clamp(40px, 8vw, 128px); align-items: start; padding-top: clamp(48px, 6vw, 96px); padding-bottom: clamp(72px, 8vw, 128px); }
    .dd-about { font-family: var(--font-display); font-size: clamp(22px, 1.9vw, 28px); line-height: 1.35; letter-spacing: -0.015em; color: var(--ink); }
    .dd-facts { margin-top: 32px; border-top: 1px solid var(--hairline); }
    .dd-facts div { display: flex; justify-content: space-between; gap: 24px; padding: 14px 0; border-bottom: 1px solid var(--hairline); font-size: 16px; }
    .dd-facts dt { color: var(--steel); }
    .dd-facts dd { color: var(--ink); text-align: right; }
    .dd-body .btn { margin-top: 32px; min-height: 48px; padding: 12px 24px; font-size: 16px; }

    .dd-jobs-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(28px, 2.6vw, 42px); line-height: 1.1; letter-spacing: -0.02em; color: var(--ink); }
    .dd-jobs { list-style: none; margin-top: 24px; border-top: 1px solid var(--ink); }
    .dd-jobs a { display: grid; grid-template-columns: 1fr auto; gap: 4px 32px; padding: 26px 0; border-bottom: 1px solid var(--hairline); color: var(--ink); text-decoration: none; }
    .dd-job-name { font-size: 20px; font-weight: 600; line-height: 1.3; text-decoration: underline transparent 1px; text-underline-offset: 5px; transition: text-decoration-color 0.2s ease; }
    .dd-jobs a:hover .dd-job-name { text-decoration-color: currentColor; }
    .dd-job-type { font-size: 15px; color: var(--steel); padding-top: 4px; white-space: nowrap; }
    .dd-job-meta { grid-column: 1 / -1; font-size: 15px; color: var(--steel); }
    .dd-none { margin-top: 24px; font-size: 17px; line-height: 1.55; color: var(--steel); }

    .dd-next { display: flex; align-items: baseline; justify-content: space-between; gap: 8px 32px; flex-wrap: wrap; padding: 32px 0; border-top: 1px solid var(--hairline); color: var(--ink); text-decoration: none; }
    .dd-next-label { font-size: 15px; color: var(--steel); }
    .dd-next-name { font-family: var(--font-display); font-size: clamp(24px, 2.1vw, 32px); line-height: 1.2; letter-spacing: -0.015em; text-decoration: underline transparent 1px; text-underline-offset: 6px; transition: text-decoration-color 0.2s ease; }
    .dd-next:hover .dd-next-name { text-decoration-color: currentColor; }

    @media (prefers-reduced-motion: no-preference) {
      .dd-title { animation: dd-in 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
      @keyframes dd-in { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
    }
    @media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
    @media (max-width: 900px) {
        .dd-body { grid-template-columns: 1fr; }
      .dd-jobs a { grid-template-columns: 1fr; }
    }
  `;
}

const DepartmentViews = {
  renderDepartmentListPage(departments) {
    const perRow = Math.ceil(departments.length / Math.ceil(departments.length / MAX_PANELS_PER_ROW));
    const renderPanel = (d, i) => {
      const photo = photoFor(d);
      const name = escapeHtml(d.name);
      const count = d.jobPostingsCount || 0;
      return `
              <li class="dept-panel${i % perRow === 0 ? ' is-open' : ''}" style="--i:${i % perRow}">
                <img src="/images/bolumler/${photo.file}.webp" alt="" width="1920" height="1280" style="view-transition-name: bolum-${d.id}">
                <a class="dept-open" href="/departments/${d.id}" aria-label="${name}"></a>
                <span class="dept-side" aria-hidden="true">${name}</span>
                <div class="dept-body">
                  <p class="dept-faculty">${escapeHtml(d.faculty)}</p>
                  <h2 class="dept-name">${name}</h2>
                  ${d.description ? `<p class="dept-about">${escapeHtml(d.description)}</p>` : ''}
                  <a class="dept-count" href="/departments/${d.id}/job-postings" aria-label="${name}: ${count} ilan">${count} ilanı gör</a>
                </div>
              </li>`;
    };

    const rows = [];
    for (let start = 0; start < departments.length; start += perRow) {
      const panels = departments.slice(start, start + perRow).map((d, i) => renderPanel(d, start + i)).join('');
      rows.push(`<ul class="dept-panels">${panels}
            </ul>`);
    }

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Bölümler — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getDepartmentListStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('departments')}

        <main class="page-main">
          <div class="container dept-head">
            <h1 class="dept-title">Bölümler</h1>
            <p class="dept-lead">Fakülte bölümlerini ve bölüme özel iş ilanlarını inceleyin.</p>
          </div>
          <div class="container dept-wrap">
            ${rows.join('') || '<p class="dept-empty">Kayıtlı bölüm bulunamadı.</p>'}
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          document.querySelectorAll('.dept-panels').forEach(function (row) {
            function open(event) {
              var panel = event.target.closest('.dept-panel');
              if (!panel || panel.classList.contains('is-open')) return;
              row.querySelectorAll('.is-open').forEach(function (p) { p.classList.remove('is-open'); });
              panel.classList.add('is-open');
            }
            row.addEventListener('mouseover', open);
            row.addEventListener('focusin', open);
          });
        </script>
      </body>
      </html>
    `;
  },

  renderDepartmentDetailPage(department, jobPostings = [], departments = []) {
    const index = Math.max(0, departments.findIndex(d => Number(d.id) === Number(department.id)));
    const photo = photoFor(department);
    const nextIndex = departments.length > 1 ? (index + 1) % departments.length : -1;
    const next = departments[nextIndex];

    const jobList = jobPostings.length > 0
      ? `<ul class="dd-jobs">${jobPostings.map(j => `
                  <li>
                    <a href="/job-postings/${j.id}">
                      <span class="dd-job-name">${escapeHtml(j.title)}</span>
                      <span class="dd-job-type">${escapeHtml(j.job_type)}</span>
                      <span class="dd-job-meta">${escapeHtml(j.company)}, ${escapeHtml(j.location || 'İstanbul')}</span>
                    </a>
                  </li>`).join('')}
                </ul>`
      : '<p class="dd-none">Bu bölüme henüz atanmış açık bir iş/staj ilanı bulunmamaktadır.</p>';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapeHtml(department.name)} — Bölüm Detayı</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getDepartmentDetailStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('departments')}

        <main class="page-main">
          <div class="dd-hero">
            <img src="/images/bolumler/${photo.file}.webp" alt="${photo.alt}" width="1920" height="1280" style="view-transition-name: bolum-${department.id}">
            <div class="container dd-head">
              <a class="dd-back" href="/departments">Tüm bölümler</a>
              <h1 class="dd-title">${escapeHtml(department.name)}</h1>
            </div>
          </div>

          <div class="container dd-body">
            <div>
              <p class="dd-about">${escapeHtml(department.description || 'Bölüm açıklaması girilmemiş.')}</p>
              <dl class="dd-facts">
                <div><dt>Fakülte</dt><dd>${escapeHtml(department.faculty)}</dd></div>
                <div><dt>Bölüm kodu</dt><dd>${escapeHtml(department.code)}</dd></div>
                <div><dt>İlan sayısı</dt><dd>${jobPostings.length}</dd></div>
              </dl>
              <a href="/departments/${department.id}/job-postings" class="btn btn-primary">Bu Bölümün İlanları</a>
            </div>

            <section aria-labelledby="dd-jobs-title">
              <h2 class="dd-jobs-title" id="dd-jobs-title">Bölüme açılan ilanlar</h2>
              ${jobList}
            </section>
          </div>
          ${next ? `
          <div class="container">
            <a class="dd-next" href="/departments/${next.id}">
              <span class="dd-next-label">Sonraki bölüm</span>
              <span class="dd-next-name">${escapeHtml(next.name)}</span>
            </a>
          </div>` : ''}
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  }
};

module.exports = DepartmentViews;
