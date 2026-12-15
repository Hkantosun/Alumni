/**
 * User View Layer - Responsible for generating HTML representations for User Web Pages.
 * Styled consistently with brand.md via MintlifyTheme.
 * Full CRUD View Templates:
 *   1. Listing View (GET /users -> Read All)
 *   2. Detail View (GET /users/:id -> Read One)
 *   3. Edit Form View (GET /users/:id/edit -> Update Form)
 *   4. Created View (POST /users -> Create Response)
 *   5. Updated View (POST /users/:id/update -> Update Response)
 *   6. Deleted View (POST /users/:id/delete -> Delete Response)
 */

const MintlifyTheme = require('./mintlifyTheme');
const DashboardViews = require('./dashboardViews');
const academicStaff = require('../data/academicStaff');
const { escapeHtml } = MintlifyTheme;
const { isAdmin, isSelf, canSeePrivateProfile } = require('../utils/permissions');
const { renderConnectActions } = require('./messagingShared');

function renderStatusCard({ title, message, badgeText, badgeClass = 'badge-green', backHref = '/users', backLabel = 'Topluluğa Dön' }) {
  return `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${escapeHtml(title)} — İÜ YBS</title>
      <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
      <style>
        ${MintlifyTheme.getBaseStyles()}
      </style>
    </head>
    <body>
      ${MintlifyTheme.renderHeader('users')}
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

function getDirectoryStyles() {
  return `
    .al-band { background-color: #efe7d8; }
    .page-main [hidden] { display: none !important; }
    .al-head { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 16px 48px; align-items: end; padding-top: clamp(44px, 5vw, 84px); padding-bottom: clamp(32px, 4vw, 64px); }
    .al-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(52px, 8.4vw, 132px); line-height: 0.95; letter-spacing: -0.04em; color: var(--ink); }
    .al-lead { max-width: 30ch; font-family: var(--font-display); font-size: clamp(19px, 1.6vw, 24px); line-height: 1.4; color: var(--charcoal); }
    .al-bar { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px 40px; flex-wrap: wrap; padding: 22px 0 26px; border-top: 1px solid #cdc1ab; }
    .al-tabs { display: flex; gap: 28px; max-width: 100%; overflow-x: auto; }
    .al-tabs button { flex: none; min-height: 48px; padding: 0; border: 0; border-bottom: 3px solid transparent; background: none; font: inherit; font-size: 17px; color: var(--charcoal); cursor: pointer; }
    .al-tabs button:hover { color: var(--ink); }
    .al-tabs [aria-pressed="true"] { border-bottom-color: var(--brand-green); font-weight: 600; color: var(--ink); }
    .al-fields { display: flex; align-items: flex-end; gap: 14px; flex-wrap: wrap; }
    .al-fields label > span:first-child { display: block; margin-bottom: 6px; font-size: 14px; color: var(--charcoal); }
    .al-fields input[type="search"], .al-fields select, .al-new input, .al-new select { width: 100%; min-height: 48px; padding: 10px 12px; border: 1px solid var(--field-line); border-radius: var(--rounded-sm); background-color: #ffffff; font: inherit; font-size: 16px; color: var(--ink); }
    .al-fields input[type="search"] { width: 220px; }
    .al-fields select { width: 240px; }
    .al-check { display: flex; align-items: center; gap: 10px; min-height: 48px; font-size: 16px; color: var(--ink); cursor: pointer; }
    .al-check input { width: 20px; height: 20px; accent-color: var(--brand-green); }

    .al-page { padding-top: clamp(16px, 2vw, 32px); padding-bottom: clamp(64px, 7vw, 120px); }
    .al-year { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 9fr); gap: 8px clamp(24px, 4vw, 72px); padding: clamp(28px, 3vw, 48px) 0; border-bottom: 1px solid var(--hairline); }
    .al-when { position: sticky; top: 84px; align-self: start; font-family: var(--font-display); font-weight: 400; font-size: clamp(48px, 5.6vw, 88px); line-height: 0.95; letter-spacing: -0.04em; color: var(--brand-green); }
    .al-when.is-word { font-size: clamp(30px, 2.8vw, 44px); line-height: 1.1; letter-spacing: -0.02em; }
    .al-when span { display: block; margin-top: 8px; font-family: var(--font-sans); font-size: 15px; letter-spacing: 0; line-height: 1.4; color: var(--steel); }
    .al-people { list-style: none; }
    .al-people .al-person + .al-person { margin-top: 28px; padding-top: 28px; border-top: 1px solid var(--hairline); }
    .al-link { display: flex; gap: 18px; color: var(--ink); text-decoration: none; }
    .al-face { display: grid; flex: none; place-items: center; width: 64px; height: 64px; border-radius: 50%; object-fit: cover; font-family: var(--font-display); font-size: 23px; color: #ffffff; }
    .tone-0 { background-color: #1b3a5c; } .tone-1 { background-color: #735718; } .tone-2 { background-color: #3f5a4f; } .tone-3 { background-color: #6b3b36; }
    .al-text { display: grid; flex: 1; grid-template-columns: minmax(0, 4fr) minmax(0, 5fr) 160px; gap: 8px clamp(16px, 2vw, 32px); align-items: start; min-width: 0; padding-top: 4px; }
    .al-text span { display: block; overflow-wrap: anywhere; }
    .al-text > .al-name { font-family: var(--font-display); font-size: 24px; line-height: 1.15; letter-spacing: -0.015em; text-decoration: underline transparent 1px; text-underline-offset: 5px; transition: text-decoration-color 0.2s ease; }
    .al-link:hover .al-name { text-decoration-color: currentColor; }
    .al-text .al-line { font-size: 16px; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .al-text .al-meta { margin-top: 4px; font-size: 15px; line-height: 1.45; color: var(--steel); }
    .al-text > .al-mentor, .al-text > .al-duty { font-size: 15px; font-weight: 600; color: var(--brand-annotate); }
    .al-admin { display: flex; align-items: center; gap: 0 20px; margin: 4px 0 0 82px; font-size: 15px; color: var(--brand-error); }
    .al-admin a, .al-admin button { padding: 10px 0; border: 0; background: none; font: inherit; color: var(--steel); text-decoration: none; cursor: pointer; }
    .al-admin a:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }
    .al-admin button:hover { color: var(--brand-error); text-decoration: underline; text-underline-offset: 4px; }
    .al-none { padding: 56px 0; font-size: 17px; color: var(--steel); }
    .al-new { margin-top: 48px; padding: 8px 24px; background-color: #efe7d8; border-radius: var(--rounded-md); }
    .al-new summary { padding: 16px 0; font-size: 17px; font-weight: 600; color: var(--ink); cursor: pointer; }
    .al-new form { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: 16px; align-items: end; padding: 8px 0 24px; }
    .al-new label > span { display: block; margin-bottom: 6px; font-size: 14px; color: var(--charcoal); }
    .al-new .btn { min-height: 48px; padding: 10px 22px; font-size: 16px; }
    @media (max-width: 1000px) { .al-text { grid-template-columns: minmax(0, 1fr); gap: 6px; } .al-new form { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 760px) {
      .al-head, .al-year { grid-template-columns: minmax(0, 1fr); }
      .al-when { position: static; margin-bottom: 20px; }
      .al-fields, .al-fields label, .al-fields input[type="search"], .al-fields select { width: 100%; }
      .al-tabs { gap: 22px; }
    }
  `;
}

const UserViews = {
  /**
   * 1. READ ALL - People directory (GET /users), laid out as a yearbook: alumni by graduation
   * year, students by entry year, academic staff by department. Portal accounts of staff and
   * admins are listed for admins only.
   */
  renderUserListPage(people, viewer) {
    const admin = isAdmin(viewer);
    const groups = [
      { key: 'alumni', label: 'Mezunlar', list: people.filter(p => p.role === 'alumni') },
      { key: 'student', label: 'Öğrenciler', list: people.filter(p => p.role === 'student') },
      { key: 'staff', label: 'Akademik kadro', list: [] },
      ...(admin ? [{ key: 'accounts', label: 'Portal hesapları', list: people.filter(p => ['academic_staff', 'admin'].includes(p.role)) }] : [])
    ];
    const staffCount = academicStaff.departments.reduce((n, d) => n + d.people.length, 0);
    const departments = [...new Set([...people.map(p => p.department).filter(Boolean), ...academicStaff.departments.map(d => d.name)])].sort((a, b) => a.localeCompare(b, 'tr'));
    const mentors = groups[0].list.filter(p => p.mentor).length;

    // Generated cartoon avatars are not portraits; initials are shown instead
    const portrait = p => {
      const url = p.profile_image_url || '';
      if (url && !/dicebear\.com/.test(url)) return `<img class="al-face" src="${escapeHtml(url)}" alt="" width="64" height="64" loading="lazy">`;
      const initials = [p.first_name, p.last_name].map(n => [...String(n || '')][0] || '').join('').toLocaleUpperCase('tr') || '?';
      return `<span class="al-face tone-${p.id % 4}" aria-hidden="true">${escapeHtml(initials)}</span>`;
    };

    const describe = p => {
      if (p.role === 'alumni') return [p.job, p.company].filter(Boolean).join(', ');
      if (p.role === 'student') return p.interests || '';
      if (p.role === 'admin') return 'Portal yönetimi';
      return [p.title, p.research].filter(Boolean).join(', ');
    };

    const card = p => {
      const line = describe(p);
      const meta = [p.department, p.city].filter(Boolean).join(', ');
      const search = `${p.name} ${line} ${meta} ${p.year || ''}`.toLocaleLowerCase('tr');
      return `
                  <li class="al-person" data-dept="${escapeHtml(p.department || '')}" data-mentor="${p.mentor ? 1 : 0}" data-search="${escapeHtml(search)}">
                    <a class="al-link" href="/users/${p.id}">
                      ${portrait(p)}
                      <span class="al-text">
                        <span class="al-name">${escapeHtml(p.name || p.email)}</span>
                        <span class="al-info">
                          ${line ? `<span class="al-line">${escapeHtml(line)}</span>` : ''}
                          ${meta ? `<span class="al-meta">${escapeHtml(meta)}</span>` : ''}
                        </span>
                        ${p.mentor ? '<span class="al-mentor">Mentörlük veriyor</span>' : ''}
                      </span>
                    </a>
                    ${admin || isSelf(viewer, p.id) ? `<div class="al-admin">
                      ${admin && !p.is_active ? '<span>Pasif hesap</span>' : ''}
                      <a href="/users/${p.id}/edit" aria-label="${escapeHtml(p.name)}: düzenle">Düzenle</a>
                      ${admin ? `<form action="/users/${p.id}/delete" method="POST" onsubmit="return confirm('Bu kullanıcıyı silmek istediğinizden emin misiniz?');"><button type="submit" aria-label="${escapeHtml(p.name)}: sil">Sil</button></form>` : ''}
                    </div>` : ''}
                  </li>`;
    };

    // Key staff only (heads, deputies, division chairs), laid out like the alumni and student cards
    const staffSections = () => academicStaff.departments.map(d => `
              <section class="al-year" data-group="staff">
                <h2 class="al-when is-word">${escapeHtml(d.name)}<span>${d.people.length} akademisyen</span></h2>
                <ul class="al-people">${d.people.map(([title, name, duty, unit, slug, photo], i) => {
                  const initials = name.split(' ').filter(Boolean).map(n => [...n][0]).filter((_, j, a) => j === 0 || j === a.length - 1).join('').toLocaleUpperCase('tr');
                  const face = photo
                    ? `<img class="al-face" src="${academicStaff.PHOTO_BASE}${escapeHtml(photo)}" alt="" width="64" height="64" loading="lazy">`
                    : `<span class="al-face tone-${i % 4}" aria-hidden="true">${escapeHtml(initials)}</span>`;
                  return `
                  <li class="al-person" data-dept="${escapeHtml(d.name)}" data-mentor="0" data-search="${escapeHtml(`${title} ${name} ${duty} ${unit} ${d.name}`.toLocaleLowerCase('tr'))}">
                    <a class="al-link" href="${academicStaff.PROFILE_BASE}${escapeHtml(slug)}" target="_blank" rel="noopener noreferrer">
                      ${face}
                      <span class="al-text">
                        <span class="al-name">${escapeHtml(name)}</span>
                        <span class="al-info">
                          <span class="al-line">${escapeHtml(title)}</span>
                          <span class="al-meta">${escapeHtml(unit)}</span>
                        </span>
                        ${duty ? `<span class="al-duty">${escapeHtml(duty)}</span>` : ''}
                      </span>
                    </a>
                  </li>`;
                }).join('')}
                </ul>
              </section>`).join('');

    const sectionsOf = g => {
      if (g.key === 'staff') return staffSections();
      const years = g.key === 'accounts' ? [''] : [...new Set(g.list.map(p => p.year || ''))].sort((a, b) => Number(b) - Number(a));
      return years.map(y => {
        const list = g.list.filter(p => g.key === 'accounts' || (p.year || '') === y);
        const head = g.key === 'accounts' ? g.label : (y || 'Yıl yok');
        const note = y ? (g.key === 'alumni' ? 'mezunları' : 'girişliler') : '';
        return list.length ? `
              <section class="al-year" data-group="${g.key}">
                <h2 class="al-when${y ? '' : ' is-word'}">${head}${note ? `<span>${note}</span>` : ''}</h2>
                <ul class="al-people">${list.map(card).join('')}
                </ul>
              </section>` : '';
      }).join('');
    };

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Topluluk — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getDirectoryStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('users')}

        <main class="page-main">
          <div class="al-band">
            <div class="container al-head">
              <h1 class="al-title">Topluluk</h1>
              <p class="al-lead">${groups[0].list.length} mezun, ${groups[1].list.length} öğrenci, ${staffCount} akademisyen. ${mentors} mezun öğrencilere mentörlük veriyor.</p>
            </div>
            <div class="container">
              <div class="al-bar">
                <div class="al-tabs" role="group" aria-label="Kişi grubu">
                  ${groups.map((g, i) => `<button type="button" data-tab="${g.key}" aria-pressed="${i === 0}">${g.label} <span>${g.key === 'staff' ? staffCount : g.list.length}</span></button>`).join('')}
                </div>
                <div class="al-fields">
                  <label><span>Ara</span><input type="search" id="alSearch" placeholder="Ad, unvan, şirket"></label>
                  <label><span>Bölüm</span><select id="alDept"><option value="">Tüm bölümler</option>${departments.map(d => `<option>${escapeHtml(d)}</option>`).join('')}</select></label>
                  <label class="al-check"><input type="checkbox" id="alMentor"><span>Yalnızca mentörler</span></label>
                </div>
              </div>
            </div>
          </div>

          <div class="container al-page">
            ${groups.map(sectionsOf).join('')}
            <p class="al-none" id="alNone" role="status" hidden>Bu süzgece uyan kişi yok.</p>

            ${admin ? `<details class="al-new">
              <summary>Yeni kullanıcı ekle</summary>
              <form action="/users" method="POST">
                <label><span>Ad soyad</span><input type="text" name="name" required></label>
                <label><span>E-posta</span><input type="email" name="email" required></label>
                <label><span>Rol</span><select name="role">
                  <option value="Alumni">Mezun</option>
                  <option value="Student">Öğrenci</option>
                  <option value="Academic Staff">Akademik personel</option>
                </select></label>
                <button type="submit" class="btn btn-primary">Kullanıcı ekle</button>
              </form>
            </details>` : ''}
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            var tabs = document.querySelectorAll('[data-tab]');
            var search = document.getElementById('alSearch');
            var dept = document.getElementById('alDept');
            var mentor = document.getElementById('alMentor');
            var group = 'alumni';
            function apply() {
              var q = search.value.trim().toLocaleLowerCase('tr');
              var onlyMentors = group === 'alumni' && mentor.checked;
              var shown = 0;
              document.querySelectorAll('.al-year').forEach(function (section) {
                var mine = section.dataset.group === group;
                var any = false;
                section.querySelectorAll('.al-person').forEach(function (p) {
                  var ok = mine && p.dataset.search.indexOf(q) !== -1 && (!dept.value || p.dataset.dept === dept.value) && (!onlyMentors || p.dataset.mentor === '1');
                  p.hidden = !ok;
                  if (ok) { any = true; shown++; }
                });
                section.hidden = !any;
              });
              mentor.closest('label').hidden = group !== 'alumni';
              document.getElementById('alNone').hidden = shown > 0;
            }
            tabs.forEach(function (t) {
              t.addEventListener('click', function () {
                group = t.dataset.tab;
                tabs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
                apply();
              });
            });
            [search, dept, mentor].forEach(function (f) { f.addEventListener('input', apply); });
            apply();
          })();
        </script>
      </body>
      </html>
    `;
  },

  /**
   * 2. READ ONE - Profile page (GET /users/:id): identity header, about and facts on the left,
   * contact, CV and portal links on the right. The owner (or an admin) edits on the same page,
   * in the "Profili düzenle" section at the bottom.
   */
  renderUserDetailPage(user, roleProfile = null, { currentUser = null, msg = null, err = null, connection = null } = {}) {
    const isOwner = Boolean(currentUser && Number(currentUser.id) === Number(user.id));
    const canEdit = isOwner || isAdmin(currentUser);
    const showPrivate = canSeePrivateProfile(currentUser, user);
    const role = String(user.role || '').toLowerCase();
    const rp = roleProfile || {};
    const name = user.name || [user.first_name, user.last_name].filter(Boolean).join(' ') || `Kullanıcı #${user.id}`;

    const roleLabels = { admin: 'Yönetici', academic_staff: 'Akademik kadro', alumni: 'Mezun', student: 'Öğrenci' };
    const degreeLabels = { bachelor: 'Lisans', master: 'Yüksek lisans', phd: 'Doktora', doctorate: 'Doktora', associate: 'Ön lisans' };
    const degree = rp.degree ? (degreeLabels[String(rp.degree).toLowerCase()] || rp.degree) : '';
    const department = rp.department_name ? `${rp.department_name}` : '';
    const clean = v => String(v == null ? '' : v).trim();

    // Generated cartoon avatars are not portraits; initials are shown instead (as in the directory)
    const photo = user.profile_image_url && !/dicebear\.com/.test(user.profile_image_url) ? user.profile_image_url : '';
    const initials = [user.first_name, user.last_name].map(n => [...String(n || '')][0] || '').join('').toLocaleUpperCase('tr')
      || [...name][0].toLocaleUpperCase('tr');
    const face = size => photo
      ? `<img class="pf-face" src="${escapeHtml(photo)}" alt="" width="${size}" height="${size}">`
      : `<span class="pf-face tone-${user.id % 4}" aria-hidden="true">${escapeHtml(initials)}</span>`;

    // One line under the name that says who this is
    let tagline = '';
    if (role === 'alumni') {
      const job = [clean(rp.current_job_title), clean(rp.current_company)].filter(Boolean).join(', ');
      tagline = [job, clean(rp.current_city)].filter(Boolean).join(' · ');
    } else if (role === 'student') {
      tagline = [rp.enrollment_year ? `${rp.enrollment_year} girişli` : '', rp.expected_graduation_year ? `${rp.expected_graduation_year} mezuniyeti bekleniyor` : ''].filter(Boolean).join(' · ');
    } else if (role === 'academic_staff') {
      tagline = clean(rp.academic_title);
    }

    const about = role === 'alumni' ? clean(rp.bio) : role === 'student' ? clean(rp.career_goals) : role === 'academic_staff' ? clean(rp.research_areas) : '';
    const aboutHeading = role === 'student' ? 'Kariyer hedefi' : role === 'academic_staff' ? 'Araştırma alanları' : 'Hakkında';
    const interests = role === 'student' ? clean(rp.interests).split(',').map(s => s.trim()).filter(Boolean) : [];

    const facts = (role === 'alumni' ? [
      ['Bölüm', department], ['Mezuniyet', [rp.graduation_year, degree].filter(Boolean).join(', ')],
      ['Pozisyon', clean(rp.current_job_title)], ['Kurum', clean(rp.current_company)], ['Şehir', clean(rp.current_city)]
    ] : role === 'student' ? [
      ['Bölüm', department], ['Öğrenci numarası', clean(rp.student_number)], ['Program', degree],
      ['Eğitim dönemi', [rp.enrollment_year, rp.expected_graduation_year].filter(Boolean).join(' – ')]
    ] : role === 'academic_staff' ? [
      ['Bölüm', department], ['Unvan', clean(rp.academic_title)], ['Ofis', clean(rp.office_location)], ['Görüşme saatleri', clean(rp.office_hours)]
    ] : []).filter(([, v]) => v);
    if (user.createdAt) facts.push(['Portala katılım', new Date(user.createdAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })]);

    const linkedin = /^https?:\/\//i.test(clean(rp.linkedin_url)) ? clean(rp.linkedin_url) : '';
    const flash = err
      ? `<p class="pf-flash is-error" role="alert">${escapeHtml(err)}</p>`
      : msg ? `<p class="pf-flash" role="status">${escapeHtml(msg)}</p>` : '';

    const aboutSection = about || interests.length || canEdit ? `
              <section class="pf-section">
                <h2 class="pf-h">${aboutHeading}</h2>
                ${about ? about.split(/\n\s*\n/).map(p => `<p class="pf-about">${escapeHtml(p)}</p>`).join('') : ''}
                ${interests.length ? `<p class="pf-sub">İlgi alanları</p><ul class="pf-tags">${interests.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>` : ''}
                ${!about && !interests.length ? `<p class="pf-empty">Henüz bir şey yazılmamış. <a href="#duzenle">Profili düzenle</a> bölümünden ekleyebilirsiniz.</p>` : ''}
              </section>` : '';

    const contactRows = [
      ['E-posta', `<a href="mailto:${escapeHtml(user.email || '')}">${escapeHtml(user.email || '-')}</a>`],
      ...(showPrivate && user.phone ? [['Telefon', `<a href="tel:${escapeHtml(String(user.phone).replace(/\s+/g, ''))}">${escapeHtml(user.phone)}</a>`]] : []),
      ...(linkedin ? [['LinkedIn', `<a href="${escapeHtml(linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(linkedin.replace(/^https?:\/\/(www\.)?/i, ''))}</a>`]] : [])
    ];

    const resumeBox = showPrivate ? `
              <section class="pf-box">
                <h2 class="pf-box-h">Özgeçmiş</h2>
                ${user.resume_url
                  ? `<a class="pf-file" href="${escapeHtml(user.resume_url)}" target="_blank" rel="noopener"><span class="pf-file-type">PDF</span><span>Özgeçmişi aç</span></a>`
                  : `<p class="pf-muted">${isOwner ? 'Henüz özgeçmiş yüklemediniz. Yüklediğiniz CV, ilan başvurularında tek tıkla kullanılabilir.' : 'Özgeçmiş yüklenmemiş.'}</p>`}
                ${canEdit ? `
                <form class="pf-upload" action="/profile/resume?targetUserId=${user.id}" method="POST" enctype="multipart/form-data">
                  <label for="resumeFile">${user.resume_url ? 'Yeni PDF ile değiştir' : 'PDF yükle'} <span>En fazla 10 MB</span></label>
                  <input type="file" id="resumeFile" name="resume" accept="application/pdf,.pdf" required>
                  <button type="submit" class="btn btn-secondary btn-sm">Yükle</button>
                </form>` : ''}
              </section>` : '';

    const portalLinks = [
      ...(canEdit ? [[`/users/${user.id}/applications`, isOwner ? 'Başvurularım' : 'Başvuruları']] : []),
      ...(role !== 'student' ? [[`/users/${user.id}/job-postings`, isOwner ? 'Açtığım ilanlar' : 'Açtığı ilanlar']] : []),
      ...(isOwner && isAdmin(currentUser) ? [['/admin', 'Yönetim paneli']] : [])
    ];

    // One block of the settings form: title and note on the left, fields on the right
    const group = (title, note, fields) => `
                  <fieldset class="pe-group">
                    <legend class="pe-legend"><span>${title}</span>${note ? `<small>${note}</small>` : ''}</legend>
                    <div class="pe-fields">${fields}</div>
                  </fieldset>`;
    const field = (id, label, input, { wide = false, hint = '', hideLabel = false } = {}) => `
                      <div class="form-group${wide ? ' pe-wide' : ''}">
                        <label for="${id}"${hideLabel ? ' class="pe-sr"' : ''}>${label}${hint ? ` <span class="pf-hint">${hint}</span>` : ''}</label>
                        ${input}
                      </div>`;
    const text = (id, value, attrs = '') => `<input type="text" id="${id}" name="${id}" value="${escapeHtml(value || '')}" ${attrs}>`;
    const area = (id, value, max, attrs = '') => `<textarea id="${id}" name="${id}" rows="5" maxlength="${max}" data-count="${max}" ${attrs}>${escapeHtml(value || '')}</textarea><span class="pe-count" data-count-for="${id}"></span>`;

    const personal = group('Kişisel bilgiler', 'Adınız profilinizde ve mesajlarda görünür.',
      field('first_name', 'Ad', text('first_name', user.first_name, 'required autocomplete="given-name"')) +
      field('last_name', 'Soyad', text('last_name', user.last_name, 'required autocomplete="family-name"')) +
      field('phone', 'Telefon', `<input type="tel" id="phone" name="phone" value="${escapeHtml(user.phone || '')}" placeholder="0555 000 00 00" autocomplete="tel">`, { wide: true, hint: 'Yalnızca siz ve yöneticiler görür' }));

    let roleGroups = '';
    if (role === 'alumni' && roleProfile) {
      roleGroups =
        group('Kariyer', 'Topluluk sayfasında adınızın altında görünür.',
          field('current_job_title', 'Pozisyon', text('current_job_title', rp.current_job_title, 'placeholder="ör. Veri Analisti"')) +
          field('current_company', 'Kurum', text('current_company', rp.current_company, 'placeholder="ör. TrendyTech"')) +
          field('current_city', 'Şehir', text('current_city', rp.current_city, 'placeholder="ör. İstanbul"')) +
          field('linkedin_url', 'LinkedIn adresi', `<input type="url" id="linkedin_url" name="linkedin_url" value="${escapeHtml(rp.linkedin_url || '')}" placeholder="https://linkedin.com/in/...">`)) +
        group('Hakkında', 'Kendinizi birkaç cümleyle anlatın.',
          field('bio', 'Hakkında', area('bio', rp.bio, 1000, 'placeholder="Kariyeriniz, uzmanlık alanlarınız ve öğrencilere nasıl yardımcı olabileceğiniz"'), { wide: true, hideLabel: true })) +
        group('Mentörlük', 'Açıkken öğrenciler size mentörlük talebi gönderebilir.', `
                      <label class="pe-switch pe-wide">
                        <input type="checkbox" name="available_for_mentorship" ${rp.available_for_mentorship ? 'checked' : ''}>
                        <span class="pe-track" aria-hidden="true"></span>
                        <span><strong>Öğrencilere mentörlük vermeye açığım</strong><small>Profilinizde "Mentörlük veriyor" etiketi görünür.</small></span>
                      </label>`);
    } else if (role === 'student' && roleProfile) {
      roleGroups =
        group('İlgi alanları', 'Mezunlar sizi bu alanlarla bulur.',
          field('interests', 'İlgi alanları', text('interests', rp.interests, 'placeholder="ör. Veri bilimi, Web geliştirme"'), { wide: true, hint: 'Virgülle ayırın' }) +
          '<div class="pe-chips pe-wide" data-chips-for="interests" aria-hidden="true"></div>') +
        group('Kariyer hedefi', 'Staj ve mezuniyet sonrası planlarınız.',
          field('career_goals', 'Kariyer hedefi', area('career_goals', rp.career_goals, 1000, 'placeholder="Staj ve mezuniyet sonrası hedefleriniz"'), { wide: true, hideLabel: true }));
    } else if (role === 'academic_staff' && roleProfile) {
      roleGroups =
        group('Akademik bilgiler', 'Öğrencilerin size ulaşması için.',
          field('academic_title', 'Unvan', text('academic_title', rp.academic_title, 'placeholder="ör. Doç. Dr."')) +
          field('office_location', 'Ofis', text('office_location', rp.office_location, 'placeholder="ör. B Blok 214"')) +
          field('office_hours', 'Görüşme saatleri', text('office_hours', rp.office_hours, 'placeholder="ör. Salı ve Perşembe 13:00–15:00"'), { wide: true })) +
        group('Araştırma alanları', '', field('research_areas', 'Araştırma alanları', area('research_areas', rp.research_areas, 1000), { wide: true, hideLabel: true }));
    }

    const editSection = canEdit ? `
          <section class="pf-edit" id="duzenle" aria-labelledby="pf-edit-h">
            <div class="page-container">
              <div class="pe-top">
                <h2 class="pf-edit-h" id="pf-edit-h">Profili düzenle</h2>
                <a href="#" class="pe-view" onclick="window.scrollTo({ top: 0, behavior: 'smooth' }); return false;">Profili görüntüle ↑</a>
              </div>
              <div class="pf-edit-grid">
                <aside class="pe-side">
                  <form class="pe-photo" action="/profile/avatar?targetUserId=${user.id}" method="POST" enctype="multipart/form-data">
                    <label for="avatarFile" class="pe-avatar" title="Fotoğrafı değiştir">
                      <span id="avatarPreview">${face(132)}</span>
                      <span class="pe-avatar-cta">Değiştir</span>
                    </label>
                    <input type="file" id="avatarFile" name="avatar" accept="image/jpeg,image/png,image/webp" required class="pe-file">
                    <p class="pe-photo-name">${escapeHtml(name)}</p>
                    <p class="pf-hint">JPG, PNG veya WEBP, en fazla 5 MB</p>
                    <div class="pe-photo-acts" hidden>
                      <button type="submit" class="btn btn-primary btn-sm">Fotoğrafı kaydet</button>
                      <button type="button" class="pe-link" data-photo-cancel>Vazgeç</button>
                    </div>
                    <label for="avatarFile" class="btn btn-secondary btn-sm pe-photo-pick">Fotoğraf seç</label>
                  </form>
                </aside>
                <form class="pe-form" id="profileForm" action="/profile/settings?targetUserId=${user.id}" method="POST">
                  ${personal}
                  ${roleGroups}
                  <div class="pe-bar">
                    <span class="pe-dirty" data-dirty hidden>Kaydedilmemiş değişiklikler var</span>
                    <button type="reset" class="pe-link">Değişiklikleri geri al</button>
                    <button type="submit" class="btn btn-primary">Değişiklikleri kaydet</button>
                  </div>
                </form>
              </div>
            </div>
          </section>
          <script>
            (function() {
              var form = document.getElementById('profileForm');
              if (!form) return;
              var dirty = form.querySelector('[data-dirty]');
              var initial = new URLSearchParams(new FormData(form)).toString();
              function check() { dirty.hidden = new URLSearchParams(new FormData(form)).toString() === initial; }
              form.querySelectorAll('[data-count]').forEach(function(el) {
                var out = form.querySelector('[data-count-for="' + el.id + '"]');
                function upd() { out.textContent = el.value.length + ' / ' + el.getAttribute('data-count'); }
                el.addEventListener('input', upd); upd();
              });
              var chips = form.querySelector('[data-chips-for]');
              if (chips) {
                var src = document.getElementById(chips.getAttribute('data-chips-for'));
                var draw = function() {
                  chips.innerHTML = '';
                  src.value.split(',').map(function(t) { return t.trim(); }).filter(Boolean).forEach(function(t) {
                    var c = document.createElement('span'); c.textContent = t; chips.appendChild(c);
                  });
                };
                src.addEventListener('input', draw); draw();
              }
              form.addEventListener('input', check);
              form.addEventListener('change', check);
              form.addEventListener('reset', function() {
                setTimeout(function() {
                  form.querySelectorAll('[data-count], [data-chips-for]').forEach(function(el) { el.dispatchEvent(new Event('input')); });
                  check();
                }, 0);
              });
              var leaving = false;
              form.addEventListener('submit', function() { leaving = true; });
              window.addEventListener('beforeunload', function(e) { if (!leaving && !dirty.hidden) { e.preventDefault(); e.returnValue = ''; } });

              // Photo: preview the chosen file before saving
              var file = document.getElementById('avatarFile');
              var preview = document.getElementById('avatarPreview');
              var acts = document.querySelector('.pe-photo-acts');
              var pick = document.querySelector('.pe-photo-pick');
              var original = preview.innerHTML;
              file.addEventListener('change', function() {
                var f = file.files && file.files[0];
                if (!f) return;
                if (f.size > 5 * 1024 * 1024) { alert('Fotoğraf en fazla 5 MB olabilir.'); file.value = ''; return; }
                var url = URL.createObjectURL(f);
                preview.innerHTML = '<img class="pf-face" src="' + url + '" alt="" width="132" height="132">';
                acts.hidden = false; pick.hidden = true;
              });
              document.querySelector('[data-photo-cancel]').addEventListener('click', function() {
                file.value = ''; preview.innerHTML = original; acts.hidden = true; pick.hidden = false;
              });
            })();
          </script>` : '';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapeHtml(name)} — Profil | İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          .pf-page { padding-top: clamp(20px, 2.4vw, 36px); padding-bottom: clamp(56px, 6vw, 96px); }
          .pf-back { display: inline-block; padding: 8px 0; font-size: 15px; color: var(--steel); text-decoration: underline; text-underline-offset: 4px; }
          .pf-back:hover { color: var(--ink); }
          .pf-flash { margin-top: 16px; padding: 12px 16px; border-left: 3px solid var(--brand-green); background-color: #efe7d8; font-size: 15px; color: var(--ink); }
          .pf-flash.is-error { border-left-color: var(--brand-error); }

          .pf-head { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 28px; align-items: center; margin-top: 20px; padding-bottom: clamp(28px, 3vw, 44px); border-bottom: 1px solid var(--ink); }
          .pf-face { display: grid; place-items: center; width: 120px; height: 120px; border-radius: 50%; object-fit: cover; font-family: var(--font-display); font-size: 42px; color: #ffffff; }
          #avatarPreview .pf-face { width: 132px; height: 132px; font-size: 44px; }
          .tone-0 { background-color: #1b3a5c; } .tone-1 { background-color: #735718; } .tone-2 { background-color: #3f5a4f; } .tone-3 { background-color: #6b3b36; }
          .pf-kicker { font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--brand-green); }
          .pf-name { margin-top: 6px; font-family: var(--font-display); font-weight: 400; font-size: clamp(36px, 4.2vw, 60px); line-height: 1.04; letter-spacing: -0.025em; color: var(--ink); overflow-wrap: break-word; }
          .pf-tagline { margin-top: 10px; font-size: 18px; line-height: 1.45; color: var(--charcoal); }
          .pf-marks { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 10px; font-size: 14px; color: var(--steel); }
          .pf-marks .is-on { color: var(--brand-annotate); font-weight: 600; }
          .pf-actions { display: flex; flex-direction: column; gap: 10px; align-items: stretch; }

          .pf-grid { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: clamp(32px, 5vw, 80px); padding-top: clamp(28px, 3vw, 44px); }
          .pf-section + .pf-section { margin-top: 40px; }
          .pf-h { padding-bottom: 12px; border-bottom: 1px solid var(--hairline); font-size: 13px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--steel); }
          .pf-about { margin-top: 18px; max-width: 64ch; font-size: 18px; line-height: 1.65; color: var(--ink); }
          .pf-sub { margin-top: 22px; font-size: 14px; font-weight: 600; color: var(--charcoal); }
          .pf-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; list-style: none; }
          .pf-tags li { padding: 5px 12px; border: 1px solid var(--hairline); border-radius: 999px; font-size: 14px; color: var(--charcoal); }
          .pf-empty { margin-top: 18px; font-size: 16px; color: var(--steel); }
          .pf-empty a { color: var(--ink); text-underline-offset: 4px; }
          .pf-facts { display: grid; grid-template-columns: 180px minmax(0, 1fr); }
          .pf-facts dt, .pf-facts dd { padding: 14px 0; border-bottom: 1px solid var(--hairline); font-size: 16px; line-height: 1.45; }
          .pf-facts dt { color: var(--steel); }
          .pf-facts dd { color: var(--ink); overflow-wrap: anywhere; }

          .pf-side { display: grid; gap: 16px; align-content: start; }
          .pf-box { padding: 22px 24px; background-color: #efe7d8; border-radius: var(--rounded-md); }
          .pf-box-h { margin-bottom: 12px; font-family: var(--font-display); font-weight: 400; font-size: 22px; color: var(--ink); }
          .pf-contact { display: grid; gap: 12px; }
          .pf-contact dt { font-size: 13px; color: var(--steel); }
          .pf-contact dd { font-size: 15px; overflow-wrap: anywhere; }
          .pf-contact a, .pf-links a { color: var(--ink); text-decoration: underline; text-decoration-color: rgba(18, 40, 66, 0.3); text-underline-offset: 4px; }
          .pf-contact a:hover, .pf-links a:hover { text-decoration-color: currentColor; }
          .pf-file { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background-color: var(--paper, #fbf8f2); border: 1px solid #d9cdb7; border-radius: var(--rounded-sm); color: var(--ink); font-weight: 600; text-decoration: none; }
          .pf-file:hover { border-color: var(--ink); }
          .pf-file-type { padding: 3px 6px; border-radius: 4px; background-color: var(--ink); color: #ffffff; font-size: 11px; letter-spacing: 0.06em; }
          .pf-muted { font-size: 15px; line-height: 1.5; color: var(--charcoal); }
          .pf-upload { display: grid; gap: 8px; margin-top: 16px; padding-top: 16px; border-top: 1px solid #d9cdb7; }
          .pf-upload label { font-size: 14px; font-weight: 600; color: var(--charcoal); }
          .pf-upload label span, .pf-hint { font-weight: 400; color: var(--steel); font-size: 13px; }
          .pf-upload input[type="file"], .pf-photo input[type="file"] { max-width: 100%; font-size: 14px; }
          .pf-upload .btn { justify-self: start; }
          .pf-links { display: grid; gap: 10px; list-style: none; font-size: 15px; }

          .pf-edit > .page-container { padding-top: 0; padding-bottom: 0; }
          .pf-edit { padding: clamp(44px, 5vw, 80px) 0; background-color: #efe7d8; border-top: 1px solid #d9cdb7; scroll-margin-top: 72px; }
          .pe-top { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding-bottom: 18px; border-bottom: 1px solid var(--ink); }
          .pf-edit-h { font-family: var(--font-display); font-weight: 400; font-size: clamp(30px, 3vw, 44px); letter-spacing: -0.02em; color: var(--ink); }
          .pe-view { font-size: 14px; color: var(--steel); text-underline-offset: 4px; }
          .pe-view:hover { color: var(--ink); }
          .pf-edit-grid { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: clamp(28px, 4vw, 64px); margin-top: 32px; align-items: start; }
          .pe-side { position: sticky; top: 96px; }
          .pe-photo { display: grid; justify-items: center; gap: 6px; padding: 24px 20px; background-color: #ffffff; border: 1px solid #d9cdb7; border-radius: 14px; text-align: center; }
          .pe-avatar { position: relative; display: block; border-radius: 50%; cursor: pointer; }
          .pe-avatar .pf-face { width: 132px; height: 132px; font-size: 44px; }
          .pe-avatar-cta { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 50%; background-color: rgba(13, 27, 46, 0.55); color: #ffffff; font-size: 14px; font-weight: 600; opacity: 0; transition: opacity 0.15s ease; }
          .pe-avatar:hover .pe-avatar-cta, .pe-file:focus-visible + * .pe-avatar-cta { opacity: 1; }
          .pe-file { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
          .pe-file:focus-visible ~ .pe-photo-pick { outline: 2px solid var(--ink); outline-offset: 2px; }
          .pe-photo-name { margin-top: 10px; font-family: var(--font-display); font-size: 20px; line-height: 1.2; color: var(--ink); }
          .pe-photo-acts { display: grid; gap: 6px; justify-items: center; margin-top: 10px; }
          .pe-photo-acts[hidden], .pe-photo-pick[hidden] { display: none !important; }
          .pe-photo-pick { margin-top: 10px; cursor: pointer; }
          .pe-link { padding: 6px 4px; border: 0; background: none; font: inherit; font-size: 14px; color: var(--steel); text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
          .pe-link:hover { color: var(--ink); }

          .pe-form { display: grid; gap: 0; min-width: 0; }
          .pe-group { display: grid; grid-template-columns: minmax(0, 220px) minmax(0, 1fr); gap: 16px clamp(20px, 3vw, 48px); margin: 0; padding: 28px 0; border: 0; border-bottom: 1px solid #d9cdb7; min-width: 0; }
          .pe-group:first-child { padding-top: 4px; }
          .pe-legend { float: left; width: 100%; padding: 0; display: grid; gap: 6px; align-content: start; }
          .pe-legend span { font-size: 16px; font-weight: 600; color: var(--ink); }
          .pe-legend small { font-size: 14px; line-height: 1.5; color: var(--steel); }
          .pe-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 18px; min-width: 0; }
          .pe-wide { grid-column: 1 / -1; }
          .pe-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
          .pe-fields .form-group input, .pe-fields .form-group textarea { background-color: #ffffff; }
          .pe-fields .form-group input:focus, .pe-fields .form-group textarea:focus { outline: 2px solid var(--ink); outline-offset: 1px; border-color: var(--ink); }
          .pe-count { align-self: flex-end; font-size: 12px; color: var(--steel); }
          .pe-chips { display: flex; flex-wrap: wrap; gap: 6px; }
          .pe-chips span { padding: 4px 12px; border-radius: 999px; background-color: #ffffff; border: 1px solid #d9cdb7; font-size: 13px; color: var(--ink); }
          .pe-switch { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 14px; align-items: start; padding: 16px 18px; background-color: #ffffff; border: 1px solid #d9cdb7; border-radius: 12px; cursor: pointer; }
          .pe-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
          .pe-track { position: relative; width: 44px; height: 26px; margin-top: 1px; border-radius: 13px; background-color: #cfc5b3; transition: background-color 0.15s ease; }
          .pe-track::after { content: ''; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background-color: #ffffff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2); transition: transform 0.15s ease; }
          .pe-switch input:checked + .pe-track { background-color: var(--brand-green-deep, #1b3a5c); }
          .pe-switch input:checked + .pe-track::after { transform: translateX(18px); }
          .pe-switch input:focus-visible + .pe-track { outline: 2px solid var(--ink); outline-offset: 2px; }
          .pe-switch strong { display: block; font-size: 15px; font-weight: 600; color: var(--ink); }
          .pe-switch small { display: block; margin-top: 2px; font-size: 13px; color: var(--steel); }
          .pe-bar { position: sticky; bottom: 0; z-index: 5; display: flex; align-items: center; justify-content: flex-end; gap: 16px; flex-wrap: wrap; margin-top: 8px; padding: 16px 0; background-color: #efe7d8; border-top: 1px solid #d9cdb7; }
          .pe-dirty { margin-right: auto; font-size: 14px; color: #8a5a12; }
          .pe-dirty::before { content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 8px; border-radius: 50%; background-color: var(--brand-gold, #c9a24b); vertical-align: 1px; }
          .pe-dirty[hidden] { display: none; }

          @media (max-width: 960px) {
            .pf-grid, .pf-edit-grid { grid-template-columns: minmax(0, 1fr); }
            .pe-side { position: static; }
            .pe-group { grid-template-columns: minmax(0, 1fr); }
            .pf-head { grid-template-columns: auto minmax(0, 1fr); }
            .pf-actions { grid-column: 1 / -1; flex-direction: row; flex-wrap: wrap; }
          }
          @media (max-width: 600px) {
            .pf-head { grid-template-columns: minmax(0, 1fr); gap: 18px; }
            .pf-face { width: 88px; height: 88px; font-size: 32px; }
            .pf-facts { grid-template-columns: minmax(0, 1fr); }
            .pf-facts dt { padding-bottom: 2px; border-bottom: 0; font-size: 14px; }
            .pf-facts dd { padding-top: 0; }
            .pe-fields { grid-template-columns: minmax(0, 1fr); }
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('users')}
        <main class="page-main">
          <div class="page-container pf-page">
            <a href="/users" class="pf-back">← Topluluk</a>
            ${flash}

            <header class="pf-head">
              <span id="heroFace">${face(120)}</span>
              <div>
                <p class="pf-kicker">${escapeHtml([roleLabels[role] || user.role, department].filter(Boolean).join(' · '))}</p>
                <h1 class="pf-name">${escapeHtml(name)}</h1>
                ${tagline ? `<p class="pf-tagline">${escapeHtml(tagline)}</p>` : ''}
                <p class="pf-marks">
                  ${user.is_verified ? '<span>Doğrulanmış hesap</span>' : ''}
                  ${role === 'alumni' && rp.available_for_mentorship ? '<span class="is-on">Mentörlük veriyor</span>' : ''}
                </p>
              </div>
              <div class="pf-actions">
                ${isOwner ? `<a href="#duzenle" class="btn btn-primary">Profili düzenle</a>` : ''}
                ${!isOwner && connection ? renderConnectActions(user, connection, escapeHtml) : ''}
                ${!isOwner && canEdit ? `<a href="#duzenle" class="btn btn-secondary">Profili düzenle</a>` : ''}
                ${!isOwner && !canEdit ? `<a href="mailto:${escapeHtml(user.email || '')}" class="btn btn-secondary">E-posta gönder</a>` : ''}
                ${showPrivate && user.resume_url ? `<a href="${escapeHtml(user.resume_url)}" target="_blank" rel="noopener" class="btn btn-secondary">Özgeçmiş</a>` : ''}
              </div>
            </header>

            <div class="pf-grid">
              <div>
                ${aboutSection}
                ${facts.length ? `
                <section class="pf-section">
                  <h2 class="pf-h">${role === 'alumni' ? 'Eğitim ve kariyer' : role === 'academic_staff' ? 'Akademik bilgiler' : 'Eğitim'}</h2>
                  <dl class="pf-facts">${facts.map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join('')}</dl>
                </section>` : ''}
              </div>

              <aside class="pf-side" aria-label="İletişim ve bağlantılar">
                <section class="pf-box">
                  <h2 class="pf-box-h">İletişim</h2>
                  <dl class="pf-contact">${contactRows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
                </section>
                ${resumeBox}
                <section class="pf-box">
                  <h2 class="pf-box-h">Portalda</h2>
                  <ul class="pf-links">${portalLinks.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
                </section>
              </aside>
            </div>
          </div>
          ${editSection}
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * 3. UPDATE FORM - Render Edit User HTML Form View (GET /users/:id/edit)
   */
  renderUserEditPage(user, viewer) {
    const admin = isAdmin(viewer);
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Kullanıcı Düzenle — ${escapeHtml(user.name)}</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('users')}
        <main class="page-main">
          <div class="page-container u-maxw-620px">
            <div class="u-mb-18px">
              <a href="/users" class="btn btn-secondary btn-sm">← İptal / Listeye Dön</a>
            </div>

            <div class="card-base">
              <div class="card-title-row">
                <h1 class="page-title">Kullanıcı Düzenle</h1>
              </div>

              <form action="/users/${user.id}/update" method="POST">
                <div class="form-group u-mb-16px">
                  <label for="name">Ad Soyad</label>
                  <input type="text" id="name" name="name" value="${escapeHtml(user.name || '')}" required>
                </div>
                <div class="form-group u-mb-16px">
                  <label for="email">E-posta Adresi</label>
                  <input type="email" id="email" name="email" value="${escapeHtml(user.email || '')}" ${admin ? 'required' : 'disabled'}>
                </div>
                ${admin ? `<div class="form-group u-mb-24px">
                  <label for="role">Rol / Durum</label>
                  <select id="role" name="role">
                    <option value="Alumni" ${(user.role || '').toLowerCase() === 'alumni' ? 'selected' : ''}>Mezun (Alumni)</option>
                    <option value="Student" ${(user.role || '').toLowerCase() === 'student' ? 'selected' : ''}>Öğrenci (Student)</option>
                    <option value="Academic Staff" ${(user.role || '').toLowerCase().includes('academic') ? 'selected' : ''}>Akademik Personel</option>
                    <option value="admin" ${(user.role || '').toLowerCase() === 'admin' ? 'selected' : ''}>Yönetici</option>
                  </select>
                </div>` : ''}
                <div class="action-cells">
                  <button type="submit" class="btn btn-primary">Değişiklikleri Kaydet</button>
                  <a href="/users" class="btn btn-secondary">İptal</a>
                </div>
              </form>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * 4. CREATE RESPONSE - Render Created View (POST /users)
   */
  renderUserCreatedPage(newUser) {
    return renderStatusCard({
      title: 'Kullanıcı Başarıyla Oluşturuldu',
      message: `<strong>${escapeHtml(newUser.name)}</strong> (${escapeHtml(newUser.email)}) sisteme eklendi.`,
      badgeText: 'Kayıt Oluşturuldu',
      badgeClass: 'badge-green'
    });
  },

  /**
   * 5. UPDATE RESPONSE - Render Updated View (POST /users/:id/update)
   */
  renderUserUpdatedPage(updatedUser) {
    return renderStatusCard({
      title: 'Kullanıcı Bilgileri Güncellendi',
      message: `<strong>${escapeHtml(updatedUser.name)}</strong> bilgileri başarıyla kaydedildi.`,
      badgeText: 'Güncellendi',
      badgeClass: 'badge-warn'
    });
  },

  /**
   * 6. DELETE RESPONSE - Render Deleted View (POST /users/:id/delete)
   */
  renderUserDeletedPage(deletedUser) {
    return renderStatusCard({
      title: 'Kullanıcı Silindi',
      message: `<strong>${escapeHtml(deletedUser.name)}</strong> kaydı sistemden kaldırıldı.`,
      badgeText: 'Silindi',
      badgeClass: 'badge-error'
    });
  }
};

module.exports = UserViews;
