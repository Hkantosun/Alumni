/**
 * Pieces shared by the job posting and application pages: company logo tile, status labels
 * and the application form, which is laid out as a letter.
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;

const COMPANY_LOGOS = [
  ['trendyol', 'trendyol'], ['getir', 'getir'], ['turkcell', 'turkcell'], ['peak', 'peak'], ['dream games', 'dreamgames'],
  ['insider', 'insiderone'], ['hepsiburada', 'hepsiburada'], ['aselsan', 'aselsan'], ['baykar', 'baykar'], ['togg', 'togg'],
  ['arçelik', 'arcelik'], ['google', 'google'], ['tübitak', 'tubitak'], ['iş portföy', 'isportfoy']
];

// Whole-word match at the start of the name, so "Getirgil" does not get the Getir logo
function companyLogo(company) {
  const name = String(company || '').toLocaleLowerCase('tr').replace(/ı/g, 'i');
  const found = COMPANY_LOGOS.find(([key]) => name === key || name.startsWith(`${key} `));
  return found ? `/images/sirketler/${found[1]}.webp` : null;
}

// Same company always gets the same tone
function monogramTone(company) {
  return [...String(company || '')].reduce((sum, ch) => sum + ch.codePointAt(0), 0) % 4;
}

function companyMark(company) {
  const logo = companyLogo(company);
  return logo
    ? `<img class="job-mono" src="${logo}" alt="" width="64" height="64">`
    : `<span class="job-mono tone-${monogramTone(company)}" aria-hidden="true">${escapeHtml([...String(company || '?')][0].toLocaleUpperCase('tr'))}</span>`;
}

const STATUS_LABELS = {
  pending: 'Beklemede',
  under_review: 'İnceleniyor',
  accepted: 'Kabul edildi',
  rejected: 'Reddedildi',
  withdrawn: 'Geri çekildi'
};

function statusTag(status) {
  return `<span class="app-status is-${escapeHtml(status)}">${escapeHtml(STATUS_LABELS[status] || status)}</span>`;
}

function personName(u) {
  return u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
}

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
}

/**
 * Application form, sent in the name of the signed-in user. With `job` the posting is fixed;
 * otherwise it is picked from `jobPostings`.
 */
function renderLetterForm({ job = null, jobPostings = [], currentUser }) {
  const jobOptions = jobPostings.map(j => `<option value="${j.id}">${escapeHtml(j.title)} (${escapeHtml(j.company)})</option>`).join('');
  const name = escapeHtml(personName(currentUser));

  const target = job
    ? `<div class="letter-to">
                  ${companyMark(job.company)}
                  <p><span>${escapeHtml(job.company)}</span>${escapeHtml(job.title)}</p>
                  <input type="hidden" name="job_posting_id" value="${job.id}">
                </div>`
    : `<div class="letter-field">
                  <label for="job_posting_id">Başvurulacak ilan</label>
                  <select id="job_posting_id" name="job_posting_id" required>${jobOptions}</select>
                </div>`;

  return `
              <form action="/applications" method="POST" class="letter">
                ${target}
                <div class="letter-field">
                  <span>Başvuran</span>
                  <p class="letter-who">${name}</p>
                </div>
                <div class="letter-field letter-text">
                  <label for="cover_letter">Ön yazı</label>
                  <textarea id="cover_letter" name="cover_letter" rows="7" required placeholder="Bu pozisyon için neden uygun olduğunuzu kısaca anlatın."></textarea>
                </div>
                <div class="letter-end">
                  <p class="letter-sign">${name}</p>
                  <button type="submit" class="btn btn-primary">Başvuruyu gönder</button>
                </div>
              </form>`;
}

function getSharedStyles() {
  return `
    .job-mono { display: grid; flex: none; place-items: center; width: 60px; height: 60px; border: 1px solid var(--hairline); border-radius: var(--rounded-sm); background-color: #ffffff; font-family: var(--font-display); font-size: 24px; color: #ffffff; }
    .tone-0 { background-color: #1b3a5c; } .tone-1 { background-color: #735718; } .tone-2 { background-color: #3f5a4f; } .tone-3 { background-color: #6b3b36; }

    .app-status { display: inline-block; padding: 4px 12px; border: 1px solid currentColor; border-radius: var(--rounded-sm); font-size: 14px; font-weight: 600; line-height: 1.4; color: var(--brand-warn); white-space: nowrap; }
    .app-status.is-under_review { color: var(--brand-tag); }
    .app-status.is-accepted { color: var(--brand-annotate); }
    .app-status.is-rejected { color: var(--brand-error); }
    .app-status.is-withdrawn { color: var(--steel); }

    .letter { padding: clamp(24px, 3.4vw, 60px); background-color: var(--paper); border-radius: var(--rounded-xs); color: var(--ink); box-shadow: 0 30px 60px -36px rgba(8, 16, 28, 0.7); }
    .letter-to { display: flex; align-items: center; gap: 18px; padding-bottom: 24px; border-bottom: 1px solid var(--ink); }
    .letter-to p { font-family: var(--font-display); font-size: clamp(20px, 1.8vw, 26px); line-height: 1.2; letter-spacing: -0.015em; }
    .letter-to span { display: block; font-family: var(--font-sans); font-size: 15px; letter-spacing: 0; color: var(--steel); }
    .letter-field { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 4px 20px; align-items: center; border-bottom: 1px solid var(--hairline); }
    .letter-field label, .letter-field > span { font-size: 15px; line-height: 1.35; color: var(--steel); }
    .letter-field input, .letter-field select { width: 100%; min-height: 58px; padding: 0; border: 0; border-radius: 0; background-color: transparent; font-family: var(--font-sans); font-size: 17px; color: var(--ink); text-overflow: ellipsis; }
    .letter-field select { margin-left: -4px; }
    .letter-field ::placeholder { color: var(--stone); opacity: 1; }
    .letter-field input:focus, .letter-field select:focus, .letter-field textarea:focus { outline: none; }
    .letter-field:focus-within { border-bottom-color: var(--brand-green); box-shadow: 0 1px 0 var(--brand-green); }
    .letter-who { padding: 16px 0; font-size: 17px; }
    .letter-text { grid-template-columns: minmax(0, 1fr); border-bottom: 0; padding-top: 20px; }
    .letter-text:focus-within { box-shadow: none; }
    .letter-field textarea { display: block; width: 100%; min-height: 252px; padding: 0; border: 0; border-radius: 0; font-family: var(--font-display); font-size: 20px; line-height: 36px; color: var(--ink); resize: vertical; background: repeating-linear-gradient(transparent 0 35px, var(--hairline) 35px 36px) local; }
    .letter-text textarea:focus-visible { box-shadow: 0 0 0 2px var(--brand-green); }
    .letter-end { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; flex-wrap: wrap; margin-top: 28px; }
    .letter-sign { font-family: var(--font-display); font-style: italic; font-size: clamp(22px, 2vw, 30px); color: var(--brand-green); }
    .letter-end .btn { min-height: 54px; padding: 14px 32px; font-size: 16px; }
    @media (max-width: 640px) {
      .letter-field { grid-template-columns: minmax(0, 1fr); padding-top: 14px; }
      .letter-field input, .letter-field select { min-height: 46px; }
      .letter-end .btn { width: 100%; }
    }
  `;
}

module.exports = { companyMark, statusTag, STATUS_LABELS, formatDate, renderLetterForm, getSharedStyles };
