/**
 * Application View Layer - Responsible for generating HTML representations for Application Web Pages.
 * Styled consistently with brand.md via MintlifyTheme.
 * Supports:
 *   - Direct Route: GET /applications
 *   - Nested Route: GET /job-postings/:jobPostingId/applications
 *   - Nested Route: GET /users/:userId/applications
 *   - Detail Route: GET /applications/:id
 *   - Edit Form: GET /applications/:id/edit
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;
const { companyMark, STATUS_LABELS, formatDate, renderLetterForm, getSharedStyles } = require('./jobShared');
const { isAdmin, isApplicant, canReviewApplication, canWithdraw } = require('../utils/permissions');

// Where the application stands: the first two steps are always shown, the third is the outcome
function statusTrack(app) {
  const outcome = ['accepted', 'rejected', 'withdrawn'].includes(app.status);
  const steps = [
    { label: 'Gönderildi', note: formatDate(app.created_at), done: true },
    { label: 'İnceleniyor', note: '', done: app.status === 'under_review' || (outcome && app.status !== 'withdrawn') },
    { label: outcome ? STATUS_LABELS[app.status] : 'Sonuç', note: outcome ? formatDate(app.updated_at) : '', done: outcome }
  ];
  const current = outcome ? 2 : (app.status === 'under_review' ? 1 : 0);
  return `<ol class="ap-track">${steps.map((st, n) => `
                <li class="${st.done ? 'is-done' : ''}" ${n === current ? 'aria-current="step"' : ''}>
                  <strong>${escapeHtml(st.label)}</strong>${st.note ? `<span>${st.note}</span>` : ''}
                </li>`).join('')}
              </ol>`;
}

function getApplicationStyles() {
  return `
    .ap-page { padding-bottom: clamp(64px, 7vw, 120px); }
    .ap-back { display: inline-block; margin-top: 22px; padding: 10px 0; font-size: 16px; color: var(--steel); text-underline-offset: 5px; }
    .ap-back:hover { color: var(--ink); }
    .ap-grid { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: clamp(36px, 5.6vw, 104px); align-items: start; margin-top: 20px; }
    .ap-letter { border: 1px solid var(--hairline); box-shadow: 0 30px 60px -48px rgba(8, 16, 28, 0.7); }
    .ap-meta div { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 9fr); gap: 4px 20px; padding: 16px 0; border-bottom: 1px solid var(--hairline); font-size: 17px; line-height: 1.5; }
    .ap-meta dt { font-size: 15px; color: var(--steel); }
    .ap-meta dd { overflow-wrap: anywhere; }
    .ap-meta a { color: var(--ink); text-underline-offset: 4px; }
    .ap-sent { margin-top: 18px; padding: 16px 20px; border-left: 3px solid var(--brand-green); background-color: var(--sand); font-size: 16px; line-height: 1.5; color: var(--ink); }
    .ap-sent strong { display: block; font-size: 17px; }
    .ap-answers-h { margin-top: 32px; font-size: 15px; font-weight: 600; color: var(--ink); }
    .ap-answers div { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 4px 20px; padding: 13px 0; border-bottom: 1px solid var(--hairline); font-size: 16px; line-height: 1.5; }
    .ap-answers dt { color: var(--charcoal); }
    .ap-answers dd { font-weight: 600; color: var(--ink); overflow-wrap: anywhere; }
    .ap-text { max-width: 64ch; margin: 32px 0 36px; font-family: var(--font-display); font-size: clamp(19px, 1.4vw, 22px); line-height: 1.65; color: var(--charcoal); white-space: pre-wrap; overflow-wrap: break-word; }
    .ap-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(32px, 2.9vw, 44px); line-height: 1.08; letter-spacing: -0.025em; color: var(--ink); }
    .ap-track { list-style: none; margin-top: 26px; }
    .ap-track li { position: relative; min-height: 72px; padding-left: 34px; color: var(--steel); }
    .ap-track li::before { content: ''; position: absolute; left: 0; top: 4px; z-index: 1; width: 16px; height: 16px; border: 2px solid var(--field-line); border-radius: 50%; background-color: var(--canvas); }
    .ap-track li:not(:last-child)::after { content: ''; position: absolute; left: 7px; top: 20px; bottom: -4px; width: 2px; background-color: var(--hairline); }
    .ap-track .is-done::before { border-color: var(--brand-green); background-color: var(--brand-green); }
    .ap-track [aria-current] { color: var(--ink); }
    .ap-track strong { display: block; font-size: 18px; line-height: 1.35; font-weight: 500; }
    .ap-track [aria-current] strong { font-weight: 700; }
    .ap-track span { font-size: 15px; color: var(--steel); }
    .ap-h2 { margin-top: 16px; padding-top: 22px; border-top: 1px solid var(--hairline); font-size: 16px; font-weight: 600; color: var(--ink); }
    .ap-status-forms { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
    .ap-status-forms .btn { width: 100%; min-height: 48px; padding: 10px 8px; font-size: 16px; }
    .ap-withdraw { grid-template-columns: minmax(0, 1fr); margin-top: 24px; }
    .ap-links { list-style: none; margin-top: 26px; border-top: 1px solid var(--hairline); }
    .ap-links li { border-bottom: 1px solid var(--hairline); }
    .ap-links a { display: block; padding: 13px 0; font-size: 16px; color: var(--ink); text-decoration: none; }
    .ap-links a:hover { text-decoration: underline; text-underline-offset: 5px; }
    .ap-tools { display: flex; gap: 0 22px; margin-top: 10px; }
    .ap-tools a, .ap-tools button { padding: 10px 0; border: 0; background: none; font: inherit; font-size: 16px; color: var(--steel); text-decoration: none; cursor: pointer; }
    .ap-tools a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }
    .ap-tools button:hover { color: var(--brand-error); text-decoration: underline; text-underline-offset: 4px; }
    .ap-narrow { max-width: 900px; margin-top: 20px; }
    .ap-narrow .letter-end { align-items: center; justify-content: flex-start; }
    .ap-message { max-width: 22em; padding: clamp(64px, 10vw, 160px) 0; }
    .ap-message h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(38px, 4.8vw, 68px); line-height: 1.05; letter-spacing: -0.03em; color: var(--ink); }
    .ap-message p { margin: 18px 0 30px; font-size: 18px; line-height: 1.6; color: var(--steel); }
    @media (max-width: 900px) { .ap-grid { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 640px) { .ap-meta div { grid-template-columns: minmax(0, 1fr); } }
  `;
}

function getListStyles() {
  return `
    .aps-page { padding-top: clamp(40px, 4.4vw, 72px); padding-bottom: clamp(64px, 7vw, 120px); }
    .aps-page [hidden] { display: none !important; }
    .aps-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px 48px; flex-wrap: wrap; }
    .aps-head .btn { min-height: 48px; padding: 12px 26px; font-size: 16px; }
    .aps-back { display: inline-block; padding: 10px 0; font-size: 16px; color: var(--steel); text-underline-offset: 5px; }
    .aps-title { max-width: 18em; font-family: var(--font-display); font-weight: 400; font-size: clamp(40px, 5vw, 76px); line-height: 1.02; letter-spacing: -0.03em; color: var(--ink); text-wrap: balance; overflow-wrap: break-word; }
    .aps-lead { margin-top: 14px; font-size: 17px; line-height: 1.55; color: var(--steel); }

    .aps-tools { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px 48px; flex-wrap: wrap; margin-top: clamp(36px, 4vw, 64px); border-bottom: 1px solid var(--ink); }
    .aps-filters { display: flex; gap: clamp(20px, 3vw, 48px); max-width: 100%; overflow-x: auto; }
    .aps-filters button { flex: none; padding: 0 0 16px; border: 0; border-bottom: 3px solid transparent; background: none; font: inherit; text-align: left; color: var(--steel); cursor: pointer; }
    .aps-filters strong { display: block; font-family: var(--font-display); font-weight: 400; font-size: clamp(32px, 3vw, 46px); line-height: 1; }
    .aps-filters span { display: block; margin-top: 8px; font-size: 15px; }
    .aps-filters button:hover, .aps-filters [aria-pressed="true"] { color: var(--ink); }
    .aps-filters [aria-pressed="true"] { border-bottom-color: var(--brand-gold); }
    .aps-search { display: flex; align-items: center; gap: 14px; width: min(320px, 100%); padding-bottom: 14px; font-size: 15px; color: var(--steel); }
    .aps-search input { flex: 1; min-width: 0; min-height: 44px; padding: 8px 12px; border: 1px solid var(--field-line); border-radius: var(--rounded-sm); background-color: #ffffff; font: inherit; font-size: 16px; color: var(--ink); }

    .aps-tools[hidden] + .aps-section { margin-top: clamp(36px, 4vw, 64px); border-top: 1px solid var(--ink); }
    .aps-section + .aps-section { margin-top: clamp(48px, 5vw, 80px); }
    .aps-h2 { padding: 36px 0 12px; font-family: var(--font-display); font-weight: 400; font-size: clamp(26px, 2.4vw, 36px); letter-spacing: -0.02em; color: var(--ink); }
    .aps-group { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 0 clamp(28px, 4vw, 72px); border-bottom: 1px solid var(--field-line); }
    .aps-group.is-single { grid-template-columns: minmax(0, 1fr); }
    .aps-job { position: sticky; top: 84px; align-self: start; display: flex; gap: 18px; padding: 30px 0; }
    .aps-job h3 { font-family: var(--font-display); font-weight: 400; font-size: 23px; line-height: 1.2; letter-spacing: -0.015em; }
    .aps-job h3 a { color: var(--ink); text-decoration: none; }
    .aps-job h3 a:hover { text-decoration: underline; text-underline-offset: 5px; text-decoration-thickness: 1px; }
    .aps-job p { margin-top: 6px; font-size: 15px; color: var(--steel); }

    .aps-list { list-style: none; }
    .aps-row + .aps-row { border-top: 1px solid var(--hairline); }
    .aps-section > .aps-list { border-bottom: 1px solid var(--field-line); }
    .aps-link { display: grid; grid-template-columns: 60px minmax(0, 1fr) 200px; gap: 8px clamp(18px, 2vw, 32px); align-items: start; padding: 28px 0; color: var(--ink); text-decoration: none; }
    .is-person .aps-link { grid-template-columns: minmax(0, 1fr) 200px; }
    .aps-name { display: block; font-size: 20px; font-weight: 600; line-height: 1.3; text-decoration: underline transparent 1px; text-underline-offset: 5px; transition: text-decoration-color 0.2s ease; overflow-wrap: anywhere; }
    .aps-link:hover .aps-name { text-decoration-color: currentColor; }
    .aps-sub { display: block; margin-top: 4px; font-size: 15px; color: var(--steel); overflow-wrap: anywhere; }
    .aps-letter { display: block; max-width: 62ch; margin-top: 12px; font-family: var(--font-display); font-size: 17px; line-height: 1.5; color: var(--charcoal); }
    .aps-state { font-size: 15px; }
    .aps-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; margin: 8px 0 12px; color: var(--brand-green); }
    .aps-bar i { height: 4px; background-color: var(--hairline); }
    .aps-bar i:first-child, .aps-bar.is-under_review i:nth-child(2), .aps-bar.is-accepted i, .aps-bar.is-rejected i { background-color: currentColor; }
    .aps-bar.is-accepted { color: var(--brand-annotate); }
    .aps-bar.is-rejected { color: var(--brand-error); }
    .aps-bar.is-withdrawn { color: var(--steel); }
    .aps-status { display: block; font-weight: 600; }
    .aps-date { display: block; margin-top: 2px; color: var(--steel); }
    .aps-none { padding: 48px 0; font-size: 17px; color: var(--steel); }
    .aps-empty { margin-top: clamp(36px, 4vw, 64px); padding: clamp(40px, 5vw, 80px) 0; border-top: 1px solid var(--ink); border-bottom: 1px solid var(--hairline); }
    .aps-empty p { margin-bottom: 24px; font-family: var(--font-display); font-size: clamp(24px, 2.2vw, 34px); line-height: 1.25; color: var(--ink); }

    .new-app { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 28px clamp(28px, 4vw, 72px); align-items: start; margin-top: clamp(56px, 6vw, 96px); padding: clamp(28px, 5vw, 80px); background-color: var(--canvas-dark); border-radius: var(--rounded-md); scroll-margin-top: 84px; }
    .new-app h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(30px, 3.4vw, 50px); line-height: 1.08; letter-spacing: -0.025em; color: #ffffff; }
    @media (max-width: 900px) {
      .new-app, .aps-group { grid-template-columns: minmax(0, 1fr); }
      .aps-job { position: static; padding-bottom: 6px; }
      .aps-search { width: 100%; }
    }
    @media (max-width: 640px) {
      .aps-link, .is-person .aps-link { grid-template-columns: minmax(0, 1fr); }
      .aps-link .job-mono { width: 48px; height: 48px; }
      .aps-state { margin-top: 6px; }
      .new-app { padding: 28px 18px; }
    }
  `;
}

const ApplicationViews = {
  /**
   * 1. READ ALL - Render Application List Page (Direct & Nested)
   * Sent applications answer "where do I stand", received ones "who applied to this posting".
   */
  renderApplicationListPage(applications, { currentJob = null, currentUser = null, jobPostings = [], user = null } = {}) {
    // The form is offered for the postings this user can still apply to
    const formJob = currentJob ? jobPostings.find(j => j.id === currentJob.id) : null;
    const showForm = currentJob ? Boolean(formJob) : jobPostings.length > 0;
    const personOf = u => `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
    const ownList = currentUser && user && Number(currentUser.id) === Number(user.id);

    const sent = currentJob ? [] : applications.filter(a => isApplicant(user, a) || currentUser);
    const received = applications.filter(a => !sent.includes(a));

    let title = 'Başvurular';
    let lead = 'Gönderdiğiniz ve ilanlarınıza gelen başvurular.';
    if (currentJob) {
      title = currentJob.title;
      lead = `${currentJob.company} ilanına gelen başvurular.`;
    } else if (ownList || (user && user.role === 'student')) {
      title = 'Başvurularım';
      lead = 'Her başvurunuzun hangi aşamada olduğunu buradan izleyin.';
    } else if (currentUser) {
      title = personOf(currentUser);
      lead = 'Bu kişinin yaptığı başvurular.';
    } else if (isAdmin(user)) {
      lead = 'İlanlara gelen bütün başvurular, ilana göre.';
    }

    const row = (a, forReviewer) => {
      const name = a.applicantName || 'Aday #' + a.applicant_user_id;
      const job = a.jobTitle || 'İlan #' + a.job_posting_id;
      const search = `${job} ${a.jobCompany || ''} ${forReviewer ? `${name} ${a.applicantEmail || ''}` : ''} ${STATUS_LABELS[a.status] || ''}`.toLocaleLowerCase('tr');
      const letter = String(a.cover_letter || '').replace(/\s+/g, ' ').trim();
      return `
                <li class="aps-row${forReviewer ? ' is-person' : ''}" data-status="${escapeHtml(a.status)}" data-search="${escapeHtml(search)}">
                  <a class="aps-link" href="/applications/${a.id}">
                    ${forReviewer ? '' : companyMark(a.jobCompany)}
                    <span class="aps-main">
                      <span class="aps-name">${escapeHtml(forReviewer ? name : job)}</span>
                      <span class="aps-sub">${escapeHtml(forReviewer ? a.applicantEmail || '' : a.jobCompany || '')}</span>
                      ${letter ? `<span class="aps-letter">${escapeHtml(letter.length > 150 ? `${letter.slice(0, 147).trimEnd()}...` : letter)}</span>` : ''}
                    </span>
                    <span class="aps-state">
                      <span class="aps-bar is-${escapeHtml(a.status)}" aria-hidden="true"><i></i><i></i><i></i></span>
                      <span class="aps-status">${escapeHtml(STATUS_LABELS[a.status] || a.status)}</span>
                      <span class="aps-date">${formatDate(a.created_at)}</span>
                    </span>
                  </a>
                </li>`;
    };

    const jobGroups = [...new Set(received.map(a => a.job_posting_id))].map(id => {
      const list = received.filter(a => a.job_posting_id === id);
      const first = list[0];
      const head = currentJob ? '' : `
                <div class="aps-job">
                  ${companyMark(first.jobCompany)}
                  <div>
                    <h3><a href="/job-postings/${id}">${escapeHtml(first.jobTitle || 'İlan #' + id)}</a></h3>
                    <p>${escapeHtml(first.jobCompany || '')}</p>
                  </div>
                </div>`;
      return `
              <div class="aps-group${head ? '' : ' is-single'}">${head}
                <ul class="aps-list">${list.map(a => row(a, true)).join('')}
                </ul>
              </div>`;
    }).join('');

    const both = sent.length > 0 && received.length > 0;
    const sections = `
            ${sent.length ? `<section class="aps-section">
              ${both ? '<h2 class="aps-h2">Gönderdikleriniz</h2>' : ''}
              <ul class="aps-list">${sent.map(a => row(a, false)).join('')}
              </ul>
            </section>` : ''}
            ${received.length ? `<section class="aps-section">
              ${both ? '<h2 class="aps-h2">İlanlarınıza gelenler</h2>' : ''}
              ${jobGroups}
            </section>` : ''}`;

    const counts = Object.keys(STATUS_LABELS)
      .map(status => [status, applications.filter(a => a.status === status).length])
      .filter(([, n]) => n > 0);
    const filterButton = (status, label, n) => `<button type="button" data-filter="${status}" aria-pressed="${status === '' ? 'true' : 'false'}"><strong>${n}</strong><span>${label}</span></button>`;

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapeHtml(title)} — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=2" type="image/png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getSharedStyles()}
          ${getListStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('applications')}

        <main class="page-main">
          <div class="container aps-page">
            <div class="aps-head">
              <div>
                ${currentJob ? `<a class="aps-back" href="/job-postings/${currentJob.id}">İlana dön</a>` : ''}
                <h1 class="aps-title">${escapeHtml(title)}</h1>
                <p class="aps-lead">${escapeHtml(lead)}</p>
              </div>
              ${showForm ? '<a href="#new-app-form" class="btn btn-primary">Yeni başvuru</a>' : ''}
            </div>

            ${applications.length ? `<div class="aps-tools"${applications.length === 1 ? ' hidden' : ''}>
              <div class="aps-filters" role="group" aria-label="Duruma göre süz">
                ${filterButton('', 'Tümü', applications.length)}
                ${counts.map(([status, n]) => filterButton(status, STATUS_LABELS[status], n)).join('')}
              </div>
              <label class="aps-search"><span>Ara</span><input type="search" id="appSearch" placeholder="İlan, şirket veya kişi"></label>
            </div>
            ${sections}
            <p class="aps-none" id="appNone" role="status" hidden>Bu süzgece uyan başvuru yok.</p>` : `<div class="aps-empty">
              <p>${currentJob ? 'Bu ilana henüz başvuru yapılmadı.' : 'Henüz başvuru yok.'}</p>
              ${currentJob ? '' : '<a href="/job-postings" class="btn btn-secondary">İlanlara göz at</a>'}
            </div>`}

            ${showForm ? `<section class="new-app" id="new-app-form">
              <h2>Yeni başvuru</h2>
              ${renderLetterForm({ job: formJob, jobPostings, currentUser: user })}
            </section>` : ''}
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            var search = document.getElementById('appSearch');
            if (!search) return;
            var buttons = document.querySelectorAll('[data-filter]');
            var status = '';
            function apply() {
              var q = search.value.trim().toLocaleLowerCase('tr');
              var shown = 0;
              document.querySelectorAll('.aps-row').forEach(function (r) {
                var ok = (!status || r.dataset.status === status) && r.dataset.search.indexOf(q) !== -1;
                r.hidden = !ok;
                if (ok) shown++;
              });
              document.querySelectorAll('.aps-group, .aps-section').forEach(function (g) {
                g.hidden = !g.querySelector('.aps-row:not([hidden])');
              });
              document.getElementById('appNone').hidden = shown > 0;
            }
            buttons.forEach(function (b) {
              b.addEventListener('click', function () {
                status = b.dataset.filter;
                buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
                apply();
              });
            });
            search.addEventListener('input', apply);
          })();
        </script>
      </body>
      </html>
    `;
  },

  /**
   * 2. READ ONE - Render Application Detail Page
   */
  renderApplicationDetailPage(app, user, { sent = false } = {}) {
    const admin = isAdmin(user);
    const reviews = canReviewApplication(user, app);
    const mine = isApplicant(user, app);
    const title = app.jobTitle || 'İlan #' + app.job_posting_id;
    const applicant = app.applicantName || 'Aday #' + app.applicant_user_id;
    const statusForm = (status, label, question) => `
                  <form action="/applications/${app.id}/update" method="POST"${question ? ` onsubmit="return confirm('${question}');"` : ''}>
                    <input type="hidden" name="status" value="${status}">
                    <button type="submit" class="btn btn-secondary">${label}</button>
                  </form>`;

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Başvuru Detayı — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=2" type="image/png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getSharedStyles()}
          ${getApplicationStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('applications')}

        <main class="page-main">
          <div class="container ap-page">
            <a href="/applications" class="ap-back">Tüm başvurular</a>
            ${sent && mine ? `<p class="ap-sent" role="status"><strong>Başvurunuz gönderildi.</strong>İlanı yayınlayan kişi başvurunuzu incelediğinde durumu bu sayfada değişir.</p>` : ''}

            <div class="ap-grid">
              <article class="letter ap-letter">
                <div class="letter-to">
                  ${companyMark(app.jobCompany)}
                  <p><span>${escapeHtml(app.jobCompany || '')}</span>${escapeHtml(title)}</p>
                </div>
                <dl class="ap-meta">
                  <div><dt>Başvuran</dt><dd><a href="/users/${app.applicant_user_id}">${escapeHtml(applicant)}</a>${app.applicantEmail ? `<br>${escapeHtml(app.applicantEmail)}` : ''}</dd></div>
                  ${app.contact_phone && (reviews || mine) ? `<div><dt>Telefon</dt><dd><a href="tel:${escapeHtml(app.contact_phone.replace(/[^0-9+]/g, ''))}">${escapeHtml(app.contact_phone)}</a></dd></div>` : ''}
                  ${app.resume_url && (reviews || mine) ? `<div><dt>Özgeçmiş</dt><dd><a href="${escapeHtml(app.resume_url)}" target="_blank" rel="noopener">CV'yi aç (PDF)</a></dd></div>` : ''}
                  <div><dt>Tarih</dt><dd>${formatDate(app.created_at) || 'Belirtilmedi'}</dd></div>
                </dl>
                ${(app.answers || []).length ? `<p class="ap-answers-h">İlan soruları</p>
                <dl class="ap-answers">${app.answers.map(a => `<div><dt>${escapeHtml(a.label)}</dt><dd>${escapeHtml(a.answer)}</dd></div>`).join('')}</dl>` : ''}
                <p class="ap-text">${app.cover_letter ? escapeHtml(app.cover_letter) : 'Aday ön yazı eklemedi.'}</p>
                <p class="letter-sign">${escapeHtml(applicant)}</p>
              </article>

              <aside class="ap-side">
                <h1 class="ap-title">Başvuru durumu</h1>
                ${statusTrack(app)}

                ${reviews && (admin || app.status !== 'withdrawn') ? `<h2 class="ap-h2">Durumu güncelle</h2>
                <div class="ap-status-forms">
                  ${statusForm('pending', 'Beklemeye al')}
                  ${statusForm('under_review', 'İncelemeye al')}
                  ${statusForm('accepted', 'Kabul et')}
                  ${statusForm('rejected', 'Reddet')}
                </div>` : ''}
                ${canWithdraw(user, app) ? `<div class="ap-status-forms ap-withdraw">${statusForm('withdrawn', 'Başvuruyu geri çek', 'Başvurunuzu geri çekmek istediğinizden emin misiniz? Bu ilana yeniden başvuramazsınız.')}</div>` : ''}

                <ul class="ap-links">
                  <li><a href="/job-postings/${app.job_posting_id}">İlanı görüntüle</a></li>
                  ${reviews ? `<li><a href="/job-postings/${app.job_posting_id}/applications">İlanın diğer başvuruları</a></li>` : ''}
                  ${admin ? `<li><a href="/users/${app.applicant_user_id}/applications">Adayın diğer başvuruları</a></li>` : ''}
                  ${mine ? `<li><a href="/users/${app.applicant_user_id}/applications">Diğer başvurularınız</a></li>` : ''}
                </ul>
                ${admin ? `<div class="ap-tools">
                  <a href="/applications/${app.id}/edit">Düzenle</a>
                  <form action="/applications/${app.id}/delete" method="POST" onsubmit="return confirm('Bu başvuruyu silmek istediğinizden emin misiniz?');">
                    <button type="submit">Sil</button>
                  </form>
                </div>` : ''}
              </aside>
            </div>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * 3. EDIT FORM - Render Edit Application Form
   */
  renderEditForm(app) {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Başvuruyu Düzenle | İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=2" type="image/png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getSharedStyles()}
          ${getApplicationStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('applications')}

        <main class="page-main">
          <div class="container ap-page">
            <a href="/applications/${app.id}" class="ap-back">Başvuruya dön</a>
            <h1 class="ap-title">Başvuruyu düzenle</h1>

            <form action="/applications/${app.id}/update" method="POST" class="letter ap-letter ap-narrow">
              <div class="letter-to">
                ${companyMark(app.jobCompany)}
                <p><span>${escapeHtml(app.jobCompany || '')}</span>${escapeHtml(app.jobTitle || 'İlan #' + app.job_posting_id)}</p>
              </div>
              <div class="letter-field">
                <span>Başvuran</span>
                <p class="letter-who">${escapeHtml(app.applicantName || 'Aday #' + app.applicant_user_id)}</p>
              </div>
              <div class="letter-field">
                <label for="status">Başvuru durumu</label>
                <select id="status" name="status" required>
                  ${Object.entries(STATUS_LABELS).map(([value, label]) => `<option value="${value}" ${app.status === value ? 'selected' : ''}>${label}</option>`).join('')}
                </select>
              </div>
              <div class="letter-field letter-text">
                <label for="cover_letter">Ön yazı</label>
                <textarea id="cover_letter" name="cover_letter" rows="7">${escapeHtml(app.cover_letter || '')}</textarea>
              </div>
              <div class="letter-end">
                <button type="submit" class="btn btn-primary">Değişiklikleri kaydet</button>
                <a href="/applications/${app.id}" class="btn btn-secondary">İptal</a>
              </div>
            </form>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * 4. Shown when the same person applies to the same posting twice
   */
  renderDuplicatePage(jobId) {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Zaten başvurdunuz | İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=2" type="image/png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getApplicationStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('applications')}
        <main class="page-main">
          <div class="container">
            <div class="ap-message">
              <h1>Bu ilana zaten başvurdunuz</h1>
              <p>Bir aday aynı ilana yalnızca bir kez başvurabilir. Önceki başvuruyu başvurular listesinden açabilirsiniz.</p>
              <a href="/applications" class="btn btn-primary">Başvurulara git</a>
              ${jobId ? `<a href="/job-postings/${jobId}" class="btn btn-secondary">İlana dön</a>` : ''}
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  }
};

module.exports = ApplicationViews;
