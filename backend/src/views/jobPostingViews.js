/**
 * Job Posting View Layer - Responsible for generating HTML representations for Job Posting Web Pages.
 * Styled consistently with brand.md via MintlifyTheme.
 * Supports:
 *   - Direct Route: GET /job-postings (Read All)
 *   - Nested Route: GET /departments/:departmentId/job-postings (Filter by Department)
 *   - Nested Route: GET /users/:userId/job-postings (Filter by Poster)
 *   - Detail Route: GET /job-postings/:id (Read One)
 *   - Edit Form: GET /job-postings/:id/edit
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;
const { companyMark, statusTag, formatDate, getSharedStyles } = require('./jobShared');
const { getCurrentUser } = require('../utils/sessionAuth');
const { canPostJobs, canManageJob, canApplyTo } = require('../utils/permissions');
const { QUESTION_TYPES, MAX_QUESTIONS } = require('../utils/applicationForm');

const JOB_TYPE_LABELS = { 'Full-time': 'Tam zamanlı', 'Internship': 'Staj', 'Part-time': 'Yarı zamanlı', 'Contract': 'Sözleşmeli', 'Remote': 'Uzaktan' };

function jobTypeLabel(type) {
  return JOB_TYPE_LABELS[type] || type || '';
}

function isRemote(job) {
  return job.job_type === 'Remote' || Boolean(job.location && job.location.toLowerCase().includes('remote'));
}

// Question builder rows of the create and edit forms
const QUESTION_FORM_STYLES = `
    .q-set { border: 0; }
    .q-set legend { font-size: 15px; font-weight: 600; color: var(--ink); }
    .q-opt { font-weight: 400; color: var(--steel); }
    .q-hint { margin: 4px 0 10px; font-size: 14px; color: var(--steel); }
    .q-row { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 2fr) minmax(0, 3fr) minmax(0, 2fr); gap: 10px; margin-top: 10px; }
    @media (max-width: 760px) { .q-row { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .q-row input:first-child { grid-column: 1 / -1; } }
`;

function getJobListStyles() {
  return `
    ${getSharedStyles()}
    .jobs-hero { position: relative; display: flex; align-items: flex-end; min-height: clamp(300px, 46vh, 440px); background-color: var(--canvas-dark); color: #ffffff; overflow: hidden; }
    .jobs-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 55%; }
    .jobs-hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to right, rgba(8, 16, 28, 0.9), rgba(8, 16, 28, 0.72) 38%, rgba(8, 16, 28, 0.12) 82%); }
    .jobs-hero .container { position: relative; z-index: 1; width: 100%; padding-top: 72px; padding-bottom: 88px; }
    .jobs-title { max-width: 16em; font-family: var(--font-display); font-weight: 400; font-size: clamp(40px, 5vw, 76px); line-height: 1.02; letter-spacing: -0.03em; text-wrap: balance; overflow-wrap: break-word; }
    .jobs-lead { margin-top: 14px; max-width: 40ch; font-size: 17px; line-height: 1.55; color: #ffffff; }
    .jobs-lead a { color: #ffffff; text-underline-offset: 4px; }
    .jobs-hero :focus-visible { outline-color: #ffffff; }

    .jobs-bar { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1.2fr) auto; align-items: end; margin-top: -48px; background-color: var(--paper); border: 1px solid var(--hairline); border-radius: var(--rounded-md); box-shadow: 0 18px 40px -24px rgba(8, 16, 28, 0.45); }
    .jobs-bar.no-dept { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) auto; }
    .jobs-field { align-self: stretch; padding: 16px 22px 12px; border-right: 1px solid var(--hairline); }
    .jobs-field label { display: block; font-size: 14px; font-weight: 600; color: var(--ink); }
    .jobs-field input, .jobs-field select { width: 100%; min-height: 40px; padding: 0; border: 0; border-radius: 0; background-color: transparent; font: inherit; font-size: 17px; color: var(--ink); }
    .jobs-field input:focus, .jobs-field select:focus { outline: none; box-shadow: none; }
    .jobs-field:focus-within { box-shadow: inset 0 -2px 0 var(--brand-green); }
    .jobs-new { align-self: center; margin: 14px 18px; min-height: 52px; padding: 14px 24px; font-size: 16px; white-space: nowrap; }
    .jobs-count { margin-top: 32px; font-size: 15px; color: var(--steel); }

    .jobs-board { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: clamp(24px, 2.6vw, 40px); align-items: start; margin-top: 14px; padding-bottom: clamp(48px, 5vw, 80px); }
    .jobs-list { list-style: none; border-top: 1px solid var(--hairline); }
    .job-row { border-bottom: 1px solid var(--hairline); }
    .job-row[hidden], .job-view[hidden], .jobs-none[hidden], .jobs-panel[hidden] { display: none; }
    .job-pick { position: relative; display: grid; grid-template-columns: 60px minmax(0, 1fr); gap: 18px; align-items: center; padding: 18px 16px 18px 0; color: var(--ink); text-decoration: none; transition: padding 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.2s ease; }
    .job-pick:hover { background-color: var(--sand); padding-left: 16px; padding-right: 0; }
    .job-pick-name { display: block; font-size: 18px; font-weight: 600; line-height: 1.3; text-wrap: balance; }
    .job-pick-meta { display: block; margin-top: 3px; font-size: 15px; color: var(--steel); }

    .jobs-panel { position: sticky; top: 88px; max-height: calc(100vh - 112px); overflow-y: auto; padding: clamp(28px, 3vw, 52px); background-color: var(--paper); border: 1px solid var(--hairline); border-radius: var(--rounded-md); }
    .job-view-top { display: flex; align-items: center; gap: 16px; font-size: 17px; color: var(--charcoal); }
    .job-view-name { margin-top: 20px; font-family: var(--font-display); font-weight: 400; font-size: clamp(30px, 3vw, 46px); line-height: 1.08; letter-spacing: -0.025em; color: var(--ink); text-wrap: balance; overflow-wrap: break-word; }
    .job-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 28px; border-top: 1px solid var(--hairline); }
    .job-facts div { padding: 14px 16px 14px 0; border-bottom: 1px solid var(--hairline); }
    .job-facts dt { font-size: 14px; color: var(--steel); }
    .job-facts dd { margin-top: 2px; font-size: 16px; color: var(--ink); }
    .job-facts a { color: inherit; text-underline-offset: 4px; text-decoration-thickness: 1px; }
    .job-text { margin-top: 26px; max-width: 62ch; font-size: 17px; line-height: 1.65; color: var(--charcoal); white-space: pre-wrap; overflow-wrap: break-word; }
    .job-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 30px; }
    .job-actions .btn { min-height: 50px; padding: 13px 24px; font-size: 16px; }
    .job-apply { display: block; margin-top: 30px; padding: clamp(20px, 2vw, 28px); background-color: var(--sand); border-radius: var(--rounded-sm); }
    .job-apply-title { display: block; font-family: var(--font-display); font-size: clamp(22px, 1.8vw, 26px); line-height: 1.2; letter-spacing: -0.015em; color: var(--ink); }
    .job-apply-note { margin-top: 6px; max-width: 56ch; font-size: 15px; line-height: 1.5; color: var(--charcoal); }
    .job-apply textarea { display: block; width: 100%; margin-top: 16px; min-height: 132px; padding: 14px 16px; border: 1px solid var(--hairline); border-radius: var(--rounded-sm); background-color: var(--paper); font: inherit; font-size: 16px; line-height: 1.55; color: var(--ink); resize: vertical; }
    .job-apply textarea:focus { outline: none; border-color: var(--brand-green); box-shadow: 0 0 0 1px var(--brand-green); }
    .job-apply-end { display: flex; align-items: center; gap: 12px 24px; flex-wrap: wrap; margin-top: 16px; }
    .job-apply-end .btn { min-height: 50px; padding: 13px 26px; font-size: 16px; }
    .job-apply.is-done { border-left: 3px solid var(--brand-green); }
    .job-more { padding: 10px 0; font-size: 16px; color: var(--ink); text-underline-offset: 5px; }
    .job-tools { display: flex; gap: 0 22px; flex-wrap: wrap; margin-top: 22px; font-size: 15px; }
    .job-tools a, .job-tools button { padding: 9px 0; border: 0; background: none; font: inherit; color: var(--steel); text-decoration: none; cursor: pointer; }
    .job-tools a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }
    .job-tools button:hover { color: var(--brand-error); text-decoration: underline; text-underline-offset: 4px; }
    ${QUESTION_FORM_STYLES}
    .jobs-none { padding: 40px 0 96px; font-size: 17px; color: var(--steel); }

    .jobs-form { scroll-margin-top: 80px; margin-bottom: clamp(56px, 6vw, 96px); border-top: 1px solid var(--ink); }
    .jobs-form summary { display: flex; justify-content: space-between; align-items: baseline; gap: 24px; padding: 24px 0; font-family: var(--font-display); font-size: clamp(24px, 2.1vw, 32px); letter-spacing: -0.015em; color: var(--ink); cursor: pointer; list-style: none; }
    .jobs-form summary::-webkit-details-marker { display: none; }
    .jobs-form summary::after { content: 'Aç'; font-family: var(--font-sans); font-size: 16px; letter-spacing: 0; text-decoration: underline; text-underline-offset: 5px; }
    .jobs-form[open] summary::after { content: 'Kapat'; }

    @media (min-width: 981px) {
      .job-pick[aria-current] { padding-left: 16px; padding-right: 0; background-color: var(--sand); }
      .job-pick[aria-current]::after { content: ''; position: absolute; right: calc(-1 * clamp(24px, 2.6vw, 40px)); top: 50%; width: clamp(24px, 2.6vw, 40px); height: 1px; background-color: var(--ink); }
    }
    @media (prefers-reduced-motion: no-preference) {
      .jobs-title, .jobs-bar { animation: jobs-in 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
      .jobs-bar { animation-delay: 0.12s; }
      .job-view:not([hidden]) { animation: jobs-in 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
      @keyframes jobs-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    }
    @media (max-width: 980px) {
      .jobs-bar, .jobs-bar.no-dept { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .jobs-field:first-child { grid-column: 1 / -1; border-right: 0; border-bottom: 1px solid var(--hairline); }
      .jobs-field:nth-child(3) { border-right: 0; }
      .jobs-new { grid-column: 1 / -1; justify-self: stretch; border-top: 0; }
      .no-dept .jobs-new { grid-column: auto; }
      .jobs-board { grid-template-columns: minmax(0, 1fr); }
      .jobs-panel { display: none; }
      .jobs-hero::after { background: rgba(8, 16, 28, 0.62); }
    }
  `;
}

function registerLink(reason, next) {
  return `/register?reason=${reason}&next=${encodeURIComponent(next)}`;
}

// A visitor is asked to register first; members who cannot apply get no button
function applyButton(user, job, { label, href }) {
  if (!user) return `<a href="${registerLink('basvuru', `/job-postings/${job.id}/apply`)}" class="btn btn-primary">${label}</a>`;
  return canApplyTo(user, job) ? `<a href="${href}" class="btn btn-primary">${label}</a>` : '';
}

// What the application asks for, shown before the applicant starts
function applySummary(j) {
  const count = (j.questions || []).length;
  return ['İletişim bilgileri', 'PDF CV', count ? `${count} ilan sorusu` : null, 'isteğe bağlı ön yazı'].filter(Boolean).join(' · ');
}

// Apply box of the list panel; the application itself is the step-by-step page /job-postings/:id/apply
function quickApply(viewer, j) {
  const detail = `<a href="/job-postings/${j.id}" class="job-more">İlanın tamamını aç</a>`;
  if (j.myApplicationId) {
    return `<div class="job-apply is-done">
                    <p class="job-apply-title">Bu ilana başvurdunuz</p>
                    <p class="job-apply-note">Başvurunuzun durumunu başvuru sayfanızdan takip edebilirsiniz.</p>
                    <div class="job-apply-end"><a href="/applications/${j.myApplicationId}" class="btn btn-secondary">Başvurunuzu görün</a>${detail}</div>
                  </div>`;
  }
  if (!viewer) {
    return `<div class="job-apply">
                    <p class="job-apply-title">Kolay başvuru</p>
                    <p class="job-apply-note">${applySummary(j)}. Başvurmak için öğrenci veya mezun hesabıyla giriş yapın.</p>
                    <div class="job-apply-end">${applyButton(viewer, j, { label: 'Kayıt ol ve başvur' })}<a href="/login?next=${encodeURIComponent(`/job-postings/${j.id}/apply`)}" class="job-more">Giriş yap</a></div>
                  </div>`;
  }
  if (!canApplyTo(viewer, j)) return `<div class="job-actions">${detail}</div>`;
  return `<div class="job-apply">
                    <p class="job-apply-title">Kolay başvuru</p>
                    <p class="job-apply-note">${applySummary(j)}. Yaklaşık 3 dakika sürer.</p>
                    <div class="job-apply-end"><a href="/job-postings/${j.id}/apply" class="btn btn-primary">Başvur</a>${detail}</div>
                  </div>`;
}

// Up to MAX_QUESTIONS screening questions the poster asks every applicant; empty rows are ignored
function questionFields(questions = []) {
  const typeNames = { yes_no: 'Evet / Hayır', number: 'Sayı', select: 'Seçenekli', text: 'Kısa yanıt' };
  const rows = Array.from({ length: MAX_QUESTIONS }, (_, i) => {
    const q = questions[i] || {};
    const n = i + 1;
    return `
                      <div class="q-row">
                        <input type="text" name="question_label_${n}" maxlength="200" value="${escapeHtml(q.label || '')}" placeholder="${n === 1 ? 'Örn: SQL ile çalıştınız mı?' : `${n}. soru`}" aria-label="${n}. soru">
                        <select name="question_type_${n}" aria-label="${n}. sorunun yanıt türü">${QUESTION_TYPES.map(t => `<option value="${t}"${(q.type || 'yes_no') === t ? ' selected' : ''}>${typeNames[t]}</option>`).join('')}</select>
                        <input type="text" name="question_options_${n}" value="${escapeHtml((q.options || []).join(', '))}" placeholder="Seçenekler: A, B, C" aria-label="${n}. sorunun seçenekleri (yalnızca seçenekli soru için)">
                        <select name="question_required_${n}" aria-label="${n}. soru zorunlu mu"><option value="1"${q.required === false ? '' : ' selected'}>Zorunlu</option><option value="0"${q.required === false ? ' selected' : ''}>İsteğe bağlı</option></select>
                      </div>`;
  }).join('');
  return `
                  <fieldset class="form-group u-grid-column-1--1 q-set">
                    <legend>Başvuru soruları <span class="q-opt">(isteğe bağlı, en fazla ${MAX_QUESTIONS})</span></legend>
                    <p class="q-hint">Adaylar başvururken bu soruları yanıtlar. Seçenekli sorularda seçenekleri virgülle ayırın.</p>
                    <input type="hidden" name="questions_form" value="1">${rows}
                  </fieldset>`;
}

const JobPostingViews = {
  /**
   * 1. READ ALL - Render Job Postings List Page
   */
  renderJobPostingListPage(jobPostings, { departments = [], currentDepartment = null, currentUser = null } = {}) {
    const viewer = getCurrentUser();
    const mayPost = canPostJobs(viewer);
    let headerTitle = 'İş ve staj ilanları';
    let lead = 'Mezunlarımız ve partner kurumlar tarafından açılan iş, staj ve uzaktan çalışma pozisyonları.';
    const allLink = '<a href="/job-postings">Tüm ilanları gör</a>';

    if (currentDepartment) {
      headerTitle = `${escapeHtml(currentDepartment.name)} (${escapeHtml(currentDepartment.code)}) ilanları`;
      lead = `Yalnızca ${escapeHtml(currentDepartment.name)} (${escapeHtml(currentDepartment.faculty)}) bölümüne hedeflenmiş ilanlar listeleniyor. ${allLink}`;
    } else if (currentUser) {
      const authorName = `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() || currentUser.email;
      headerTitle = `${escapeHtml(authorName)} tarafından paylaşılan ilanlar`;
      lead = `Yalnızca ${escapeHtml(authorName)} (${escapeHtml(currentUser.role)}) tarafından yayınlanmış ilanlar listeleniyor. ${allLink}`;
    }

    const totalCount = jobPostings.length;
    const otherTypes = [...new Set(jobPostings.map(j => j.job_type))].filter(t => t && !['Full-time', 'Internship', 'Remote'].includes(t));
    const typeOptions = [
      ['', 'Tümü', totalCount],
      ...['Full-time', 'Internship', ...otherTypes].map(t => [t, jobTypeLabel(t), jobPostings.filter(j => j.job_type === t).length]),
      ['Remote', 'Uzaktan', jobPostings.filter(isRemote).length]
    ].map(([value, label, count]) => `<option value="${escapeHtml(value)}">${escapeHtml(label)} (${count})</option>`).join('');

    const showDeptFilter = !currentDepartment && departments.length > 0;
    const deptFilterOptions = departments.map(d =>
      `<option value="${d.id}">${escapeHtml(d.name)} (${jobPostings.filter(j => Number(j.department_id) === Number(d.id)).length})</option>`).join('');

    const locationText = (j) => (!j.location || j.location.toLowerCase() === 'remote' ? 'Uzaktan' : j.location);
    const rows = jobPostings.map(j => {
      const searchAttr = escapeHtml(`${j.title} ${j.company} ${j.department_name || ''} ${j.job_type} ${jobTypeLabel(j.job_type)}`.toLocaleLowerCase('tr').replace(/ı/g, 'i'));
      const types = [j.job_type, isRemote(j) ? 'Remote' : ''].filter(Boolean).join('|');
      const place = [locationText(j), jobTypeLabel(j.job_type)].filter((v, i, list) => v && list.indexOf(v) === i).join(', ');
      return `
                <li class="job-row" data-id="${j.id}" data-search="${searchAttr}" data-types="${escapeHtml(types)}" data-dept="${j.department_id || ''}">
                  <a class="job-pick" href="/job-postings/${j.id}">
                    ${companyMark(j.company)}
                    <span>
                      <span class="job-pick-name">${escapeHtml(j.title)}</span>
                      <span class="job-pick-meta">${escapeHtml(j.company)}, ${escapeHtml(place)}</span>
                    </span>
                  </a>
                </li>`;
    }).join('');

    const views = jobPostings.map(j => {
      const appCount = j.applicationsCount !== undefined ? j.applicationsCount : 0;
      const title = escapeHtml(j.title);
      return `
                <article class="job-view" data-id="${j.id}" hidden>
                  <p class="job-view-top">${companyMark(j.company)}${escapeHtml(j.company)}</p>
                  <h2 class="job-view-name">${title}</h2>
                  <dl class="job-facts">
                    <div><dt>Konum</dt><dd>${escapeHtml(locationText(j))}</dd></div>
                    <div><dt>Çalışma şekli</dt><dd>${escapeHtml(jobTypeLabel(j.job_type))}</dd></div>
                    <div><dt>Bölüm</dt><dd>${j.department_id ? `<a href="/departments/${j.department_id}/job-postings" title="Bölüm ilanlarını filtrele">${escapeHtml(j.department_name || j.department_code)}</a>` : 'Genel'}</dd></div>
                    <div><dt>Yayınlayan</dt><dd>${j.posted_by_user_id ? `<a href="/users/${j.posted_by_user_id}/job-postings" title="Kullanıcının ilanlarını gör">${escapeHtml(j.postedBy || 'Kullanıcı #' + j.posted_by_user_id)}</a>` : 'Anonim'}</dd></div>
                  </dl>
                  <p class="job-text">${escapeHtml(j.description || '')}</p>
                  ${quickApply(viewer, j)}
                  ${canManageJob(viewer, j) ? `<div class="job-tools">
                    <a href="/job-postings/${j.id}/applications" title="Bu ilana yapılan başvuruları incele">${appCount} başvuru</a>
                    <a href="/job-postings/${j.id}/edit" aria-label="Düzenle: ${title}">Düzenle</a>
                    <form action="/job-postings/${j.id}/delete" method="POST" class="u-display-inline" onsubmit="return confirm('Bu iş ilanını silmek istediğinizden emin misiniz?');">
                      <button type="submit" aria-label="Sil: ${title}">Sil</button>
                    </form>
                  </div>` : ''}
                </article>`;
    }).join('');

    const deptOptions = departments.map(d => `
      <option value="${d.id}" ${currentDepartment && currentDepartment.id === d.id ? 'selected' : ''}>
        ${escapeHtml(d.code)} - ${escapeHtml(d.name)}
      </option>
    `).join('');

    let newJobButton = '';
    if (mayPost) newJobButton = '<a href="#new-job-form" class="btn btn-primary jobs-new" id="newJobLink">Yeni ilan oluştur</a>';
    else if (!viewer) newJobButton = `<a href="${registerLink('ilan', '/job-postings#new-job-form')}" class="btn btn-primary jobs-new">Yeni ilan oluştur</a>`;

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${headerTitle} — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getJobListStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('job-postings')}

        <main class="page-main">
          <div class="jobs-hero">
            <img src="/images/portal/ofis.webp" alt="Açık ofiste dizüstü bilgisayarla çalışan biri" width="1920" height="1280">
            <div class="container">
              <h1 class="jobs-title">${headerTitle}</h1>
              <p class="jobs-lead">${lead}</p>
            </div>
          </div>

          <div class="container">
            <div class="jobs-bar${showDeptFilter ? '' : ' no-dept'}" role="search">
              <div class="jobs-field">
                <label for="jobSearch">Ara</label>
                <input type="search" id="jobSearch" placeholder="Pozisyon, şirket veya bölüm">
              </div>
              <div class="jobs-field">
                <label for="jobTypeFilter">Çalışma şekli</label>
                <select id="jobTypeFilter">${typeOptions}</select>
              </div>
              ${showDeptFilter ? `<div class="jobs-field">
                <label for="jobDeptFilter">Bölüm</label>
                <select id="jobDeptFilter"><option value="">Tüm bölümler</option>${deptFilterOptions}</select>
              </div>` : ''}
              ${newJobButton}
            </div>

            <p class="jobs-count" id="resultCount" aria-live="polite">${totalCount} ilan gösteriliyor</p>
            <p class="jobs-none" id="jobsNone"${totalCount ? ' hidden' : ''}>Henüz bu kriterlere uygun iş veya staj ilanı bulunmamaktadır.</p>
            <div class="jobs-board">
              <ul class="jobs-list">${rows}
              </ul>
              <div class="jobs-panel" id="jobPanel" hidden>${views}
              </div>
            </div>

            ${mayPost ? `<!-- CREATE JOB POSTING FORM -->
            <details class="jobs-form" id="new-job-form">
              <summary>Yeni iş veya staj ilanı yayınla</summary>
              <div class="card-feature">
              <form action="/job-postings" method="POST">
                <div class="form-grid u-mb-18px">
                  <div class="form-group">
                    <label for="title">İlan / Pozisyon Başlığı <span class="badge-error u-ml-6px">ZORUNLU</span></label>
                    <input type="text" id="title" name="title" placeholder="Örn: Senior Frontend Developer" required>
                  </div>

                  <div class="form-group">
                    <label for="company">Şirket / Kurum Adı <span class="badge-error u-ml-6px">ZORUNLU</span></label>
                    <input type="text" id="company" name="company" placeholder="Örn: Trendyol Tech" required>
                  </div>

                  <div class="form-group">
                    <label for="location">Konum / Şehir</label>
                    <input type="text" id="location" name="location" placeholder="İstanbul / Remote" value="Remote">
                  </div>

                  <div class="form-group">
                    <label for="job_type">Çalışma Şekli</label>
                    <select id="job_type" name="job_type">
                      <option value="Full-time">Tam Zamanlı (Full-time)</option>
                      <option value="Internship">Staj (Internship)</option>
                      <option value="Remote">Uzaktan (Remote)</option>
                      <option value="Part-time">Yarı Zamanlı (Part-time)</option>
                      <option value="Contract">Sözleşmeli (Contract)</option>
                    </select>
                  </div>

                  <div class="form-group">
                    <label for="department_id">Hedef Bölüm (İlişkili Bölüm)</label>
                    <select id="department_id" name="department_id">
                      <option value="">Genel (Tüm Bölümlere Açık)</option>
                      ${deptOptions}
                    </select>
                  </div>


                  <div class="form-group u-grid-column-1--1">
                    <label for="description">Pozisyon Detayları, Yetkinlikler ve Aranan Kriterler *</label>
                    <textarea id="description" name="description" rows="4" placeholder="Pozisyon gereksinimleri, teknolojiler ve aranan kriterleri buraya giriniz..." required></textarea>
                  </div>
${questionFields()}
                </div>

                <button type="submit" class="btn btn-primary">İlanı Yayınla</button>
              </form>
              </div>
            </details>` : ''}
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            const rows = Array.from(document.querySelectorAll('.job-row'));
            const views = Array.from(document.querySelectorAll('.job-view'));
            const panel = document.getElementById('jobPanel');
            const search = document.getElementById('jobSearch');
            const type = document.getElementById('jobTypeFilter');
            const dept = document.getElementById('jobDeptFilter');
            const wide = window.matchMedia('(min-width: 981px)');
            let selected = '';

            function select(id) {
              selected = id;
              panel.hidden = !id;
              panel.scrollTop = 0;
              views.forEach(function (view) { view.hidden = view.dataset.id !== id; });
              rows.forEach(function (row) {
                const link = row.querySelector('.job-pick');
                if (row.dataset.id === id) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
              });
            }

            function filterJobs() {
              const query = search.value.toLocaleLowerCase('tr').replace(/ı/g, 'i').trim();
              const visible = rows.filter(function (row) {
                const match = row.dataset.search.includes(query)
                  && (!type.value || row.dataset.types.split('|').includes(type.value))
                  && (!dept || !dept.value || row.dataset.dept === dept.value);
                row.hidden = !match;
                return match;
              });
              document.getElementById('resultCount').textContent = visible.length + ' ilan gösteriliyor';
              document.getElementById('jobsNone').hidden = visible.length > 0;
              if (!visible.some(function (row) { return row.dataset.id === selected; })) {
                select(visible.length ? visible[0].dataset.id : '');
              }
            }

            rows.forEach(function (row) {
              row.querySelector('.job-pick').addEventListener('click', function (event) {
                // Narrow screens and modified clicks follow the link to the posting
                if (!wide.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                select(row.dataset.id);
              });
            });
            search.addEventListener('input', filterJobs);
            type.addEventListener('change', filterJobs);
            if (dept) dept.addEventListener('change', filterJobs);

            const form = document.getElementById('new-job-form');
            if (form) {
              const openForm = function () { form.open = true; };
              document.getElementById('newJobLink').addEventListener('click', openForm);
              if (location.hash === '#new-job-form') openForm();
            }

            filterJobs();
          })();
        </script>
      </body>
      </html>
    `;
  },

  /**
   * 2. READ ONE - Render Job Posting Detail Page
   */
  renderJobPostingDetailPage(job, { applications = [], user = null, myApplication = null } = {}) {
    const manages = canManageJob(user, job);
    const applies = canApplyTo(user, job) && !myApplication;
    const appCount = applications.length;
    const expired = job.expires_at && new Date(job.expires_at) < new Date();

    const facts = [
      ['Konum', escapeHtml(job.location || 'Uzaktan')],
      ['Çalışma şekli', escapeHtml(jobTypeLabel(job.job_type))],
      ['Bölüm', job.department_id
        ? `<a href="/departments/${job.department_id}/job-postings">${escapeHtml(job.department_name || job.department_code)}</a>`
        : 'Tüm bölümler'],
      ['Yayın tarihi', formatDate(job.created_at) || 'Belirtilmedi']
    ];
    if (job.expires_at) facts.push([expired ? 'Başvuru süresi doldu' : 'Son başvuru', formatDate(job.expires_at)]);

    const applicantRows = applications.map(a => `
                <li class="jd-person">
                  <div>
                    <a href="/users/${a.applicant_user_id}" class="jd-person-name">${escapeHtml(a.applicantName || 'Aday #' + a.applicant_user_id)}</a>
                    <span>${escapeHtml(a.applicantEmail || '')}</span>
                  </div>
                  <span class="jd-person-date">${formatDate(a.created_at)}</span>
                  ${statusTag(a.status)}
                  <div class="jd-person-links">
                    <a href="/applications/${a.id}">İncele</a>
                  </div>
                </li>`).join('');

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapeHtml(job.title)} — ${escapeHtml(job.company)} | İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getSharedStyles()}

          .jd-back { display: inline-block; margin-top: 22px; padding: 10px 0; font-size: 16px; color: var(--steel); text-underline-offset: 5px; }
          .jd-back:hover { color: var(--ink); }
          .jd-head { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: clamp(20px, 2.8vw, 44px); align-items: center; padding: clamp(20px, 2.6vw, 40px) 0 clamp(32px, 3.6vw, 56px); }
          .jd-head .job-mono { width: clamp(84px, 10vw, 152px); height: clamp(84px, 10vw, 152px); border-radius: var(--rounded-md); font-size: clamp(36px, 4.4vw, 68px); padding: clamp(8px, 0.9vw, 14px); object-fit: contain; }
          .jd-company { font-size: clamp(17px, 1.4vw, 20px); color: var(--charcoal); }
          .jd-title { margin-top: 6px; max-width: 20em; font-family: var(--font-display); font-weight: 400; font-size: clamp(34px, 4.6vw, 72px); line-height: 1.04; letter-spacing: -0.03em; color: var(--ink); text-wrap: balance; overflow-wrap: break-word; }
          .jd-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); border-top: 1px solid var(--ink); border-bottom: 1px solid var(--hairline); }
          .jd-facts div { padding: 18px 20px 20px 0; }
          .jd-facts dt { font-size: 15px; color: var(--steel); }
          .jd-facts dd { margin-top: 3px; font-size: 18px; line-height: 1.35; color: var(--ink); }
          .jd-facts a { color: inherit; text-underline-offset: 4px; text-decoration-thickness: 1px; }

          .jd-body { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: clamp(36px, 7vw, 128px); align-items: start; padding: clamp(40px, 4.6vw, 76px) 0 clamp(56px, 6vw, 104px); }
          .jd-h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(26px, 2.2vw, 34px); line-height: 1.15; letter-spacing: -0.02em; color: var(--ink); }
          .jd-text { margin-top: 18px; max-width: 64ch; font-family: var(--font-display); font-size: clamp(19px, 1.5vw, 23px); line-height: 1.6; color: var(--charcoal); white-space: pre-wrap; overflow-wrap: break-word; }
          .jd-side { position: sticky; top: 96px; }
          .jd-actions { display: grid; gap: 12px; }
          .jd-actions .btn { min-height: 56px; font-size: 17px; white-space: normal; text-align: center; }
          .jd-note { margin-top: 20px; font-size: 16px; line-height: 1.55; color: var(--steel); overflow-wrap: anywhere; }
          .jd-note a { color: var(--ink); text-underline-offset: 4px; }
          .jd-tools { display: flex; gap: 0 22px; margin-top: 10px; }
          .jd-tools a, .jd-tools button { padding: 10px 0; border: 0; background: none; font: inherit; font-size: 16px; color: var(--steel); text-decoration: none; cursor: pointer; }
          .jd-tools a:hover, .jd-tools button:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }
          .jd-tools button:hover { color: var(--brand-error); }

          .jd-apply { background-color: var(--canvas-dark); color: #ffffff; scroll-margin-top: 64px; }
          .jd-apply .container { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); gap: clamp(32px, 6vw, 112px); align-items: start; padding-top: clamp(52px, 6vw, 104px); padding-bottom: clamp(52px, 6vw, 104px); }
          .jd-apply-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(36px, 4.2vw, 64px); line-height: 1.04; letter-spacing: -0.03em; color: #ffffff; text-wrap: balance; }
          .jd-apply-lead { margin-top: 18px; max-width: 34ch; font-size: 18px; line-height: 1.6; color: rgba(255, 255, 255, 0.86); }
          .jd-apply-steps { list-style: none; counter-reset: s; border-top: 1px solid rgba(255, 255, 255, 0.22); }
          .jd-apply-steps li { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 2px 14px; padding: 16px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.22); counter-increment: s; }
          .jd-apply-steps li::before { content: counter(s); grid-row: span 2; display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid rgba(255, 255, 255, 0.5); border-radius: 50%; font-size: 14px; font-weight: 600; }
          .jd-apply-steps strong { font-size: 17px; color: #ffffff; }
          .jd-apply-steps span { font-size: 15px; line-height: 1.5; color: rgba(255, 255, 255, 0.78); }
          .jd-apply-go { margin-top: 28px; min-height: 56px; padding: 15px 34px; font-size: 17px; background-color: #ffffff; color: var(--ink); border-color: #ffffff; }
          .jd-apply-go:hover { background-color: var(--sand); }

          .jd-people { padding-top: clamp(52px, 6vw, 96px); padding-bottom: clamp(56px, 6vw, 104px); }
          .jd-people-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px 24px; flex-wrap: wrap; padding-bottom: 18px; border-bottom: 1px solid var(--ink); }
          .jd-people-head a { font-size: 16px; color: var(--ink); text-underline-offset: 5px; }
          .jd-people ul { list-style: none; }
          .jd-person { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 2.4fr) minmax(0, 2fr) auto; gap: 8px 24px; align-items: center; padding: 18px 0; border-bottom: 1px solid var(--hairline); }
          .jd-person > .app-status { justify-self: start; }
          .jd-person span { font-size: 15px; color: var(--steel); overflow-wrap: anywhere; }
          .jd-person .app-status { font-size: 14px; color: var(--brand-warn); }
          .jd-person .is-under_review { color: var(--brand-tag); } .jd-person .is-accepted { color: var(--brand-annotate); } .jd-person .is-rejected { color: var(--brand-error); } .jd-person .is-withdrawn { color: var(--steel); }
          .jd-person-name { display: block; font-size: 18px; font-weight: 600; color: var(--ink); text-decoration: none; }
          .jd-person-name:hover { text-decoration: underline; text-underline-offset: 4px; }
          .jd-person-links { display: flex; gap: 20px; justify-content: flex-end; }
          .jd-person-links a { padding: 10px 0; font-size: 16px; color: var(--ink); text-underline-offset: 4px; }
          .jd-empty { padding: 28px 0; font-size: 17px; color: var(--steel); }

          @media (prefers-reduced-motion: no-preference) {
            .jd-head .job-mono, .jd-title { animation: jd-in 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
            .jd-title { animation-delay: 0.08s; }
            @keyframes jd-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
          }
          @media (max-width: 900px) {
            .jd-body, .jd-apply .container { grid-template-columns: minmax(0, 1fr); }
            .jd-side { position: static; }
            .jd-apply { scroll-margin-top: 130px; }
            .jd-person { grid-template-columns: minmax(0, 1fr) auto; }
            .jd-person > div:first-child { grid-column: 1 / -1; }
            .jd-person-links { grid-column: 1 / -1; justify-content: flex-start; }
          }
          @media (max-width: 560px) {
            .jd-head { grid-template-columns: minmax(0, 1fr); }
            .jd-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('job-postings')}

        <main class="page-main">
          <div class="container">
            <a href="/job-postings" class="jd-back">Tüm ilanlar</a>

            <header class="jd-head">
              ${companyMark(job.company)}
              <div>
                <p class="jd-company">${escapeHtml(job.company)}</p>
                <h1 class="jd-title">${escapeHtml(job.title)}</h1>
              </div>
            </header>

            <dl class="jd-facts">
              ${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
            </dl>

            <div class="jd-body">
              <section>
                <h2 class="jd-h2">İlan açıklaması</h2>
                <p class="jd-text">${escapeHtml(job.description)}</p>
              </section>

              <aside class="jd-side">
                <div class="jd-actions">
                  ${myApplication
                    ? `<a href="/applications/${myApplication.id}" class="btn btn-primary">Başvurunuzu görüntüleyin</a>`
                    : applyButton(user, job, { label: 'Başvur', href: `/job-postings/${job.id}/apply` })}
                </div>
                <p class="jd-note">
                  Yayınlayan: <a href="/users/${job.posted_by_user_id}/job-postings">${escapeHtml(job.postedBy || 'Kullanıcı #' + job.posted_by_user_id)}</a>${user && job.poster_email ? `<br>${escapeHtml(job.poster_email)}` : ''}
                </p>
                ${manages ? `<div class="jd-tools">
                  <a href="/job-postings/${job.id}/edit">Düzenle</a>
                  <form action="/job-postings/${job.id}/delete" method="POST" onsubmit="return confirm('Bu ilanı silmek istediğinizden emin misiniz?');">
                    <button type="submit">Sil</button>
                  </form>
                </div>` : ''}
              </aside>
            </div>
          </div>

          ${applies ? `<section class="jd-apply" id="quick-apply">
            <div class="container">
              <div>
                <h2 class="jd-apply-title">Bu ilana başvurun</h2>
                <p class="jd-apply-lead">Başvuru ${(job.questions || []).length ? 'dört' : 'üç'} kısa adımdan oluşur ve yaklaşık 3 dakika sürer.</p>
              </div>
              <div>
                <ol class="jd-apply-steps">
                  <li><strong>İletişim bilgileri</strong><span>Ad ve e-posta profilinizden gelir, telefonunuzu eklersiniz.</span></li>
                  <li><strong>Özgeçmiş</strong><span>Profilinizdeki CV'yi seçin ya da yeni bir PDF yükleyin.</span></li>
                  ${(job.questions || []).length ? `<li><strong>İlan soruları</strong><span>${escapeHtml(job.company)} ${job.questions.length} soru soruyor.</span></li>` : ''}
                  <li><strong>Ön yazı ve onay</strong><span>İsteğe bağlı ön yazınızı yazar, başvurunuzu gözden geçirip gönderirsiniz.</span></li>
                </ol>
                <a href="/job-postings/${job.id}/apply" class="btn jd-apply-go">Başvuruya başla</a>
              </div>
            </div>
          </section>` : ''}

          ${manages ? `<section class="container jd-people">
            <div class="jd-people-head">
              <h2 class="jd-h2">Gelen başvurular (${appCount})</h2>
              <a href="/job-postings/${job.id}/applications">Başvuruları gör</a>
            </div>
            ${appCount > 0 ? `<ul>${applicantRows}</ul>` : '<p class="jd-empty">Bu ilana henüz başvuru yapılmadı.</p>'}
          </section>` : ''}
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * 3. EDIT FORM - Render Edit Job Posting Form
   */
  renderEditForm(job, departments = []) {
    const deptOptions = departments.map(d => `
      <option value="${d.id}" ${job.department_id === d.id ? 'selected' : ''}>
        ${escapeHtml(d.code)} - ${escapeHtml(d.name)}
      </option>
    `).join('');

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>İlanı Düzenle | İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${QUESTION_FORM_STYLES}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('job-postings')}

        <main class="page-main">
          <div class="page-container u-maxw-820px">
            <div class="u-mb-18px">
              <a href="/job-postings/${job.id}" class="btn btn-secondary btn-sm">← İptal / İlan Detayına Dön</a>
            </div>

            <div class="card-base">
              <div class="card-title-row">
                <h1 class="page-title">İlanı Düzenle</h1>
              </div>

              <form action="/job-postings/${job.id}/update" method="POST">
                <div class="form-grid u-mb-20px">
                  <div class="form-group u-grid-column-1--1">
                    <label for="title">İlan / Pozisyon Başlığı *</label>
                    <input type="text" id="title" name="title" value="${escapeHtml(job.title)}" required>
                  </div>

                  <div class="form-group">
                    <label for="company">Şirket / Kurum Adı *</label>
                    <input type="text" id="company" name="company" value="${escapeHtml(job.company)}" required>
                  </div>

                  <div class="form-group">
                    <label for="location">Konum / Şehir</label>
                    <input type="text" id="location" name="location" value="${escapeHtml(job.location || 'Remote')}">
                  </div>

                  <div class="form-group">
                    <label for="job_type">Çalışma Şekli</label>
                    <select id="job_type" name="job_type">
                      <option value="Full-time" ${job.job_type === 'Full-time' ? 'selected' : ''}>Tam Zamanlı (Full-time)</option>
                      <option value="Internship" ${job.job_type === 'Internship' ? 'selected' : ''}>Staj (Internship)</option>
                      <option value="Remote" ${job.job_type === 'Remote' ? 'selected' : ''}>Uzaktan (Remote)</option>
                      <option value="Part-time" ${job.job_type === 'Part-time' ? 'selected' : ''}>Yarı Zamanlı (Part-time)</option>
                      <option value="Contract" ${job.job_type === 'Contract' ? 'selected' : ''}>Sözleşmeli (Contract)</option>
                    </select>
                  </div>

                  <div class="form-group">
                    <label for="department_id">Hedef Bölüm</label>
                    <select id="department_id" name="department_id">
                      <option value="">Genel (Tüm Bölümler)</option>
                      ${deptOptions}
                    </select>
                  </div>


                  <div class="form-group u-grid-column-1--1">
                    <label for="description">İlan Açıklaması ve Kriterler *</label>
                    <textarea id="description" name="description" rows="6" required>${escapeHtml(job.description)}</textarea>
                  </div>
${questionFields(job.questions)}
                </div>

                <div class="action-cells">
                  <button type="submit" class="btn btn-primary">Değişiklikleri Kaydet</button>
                  <a href="/job-postings/${job.id}" class="btn btn-secondary">İptal</a>
                </div>
              </form>
            </div>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  }
};

module.exports = JobPostingViews;
