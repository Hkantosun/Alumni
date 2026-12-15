/**
 * AuthViews - HTML Templates for User Registration
 * Styled consistently with brand.md via MintlifyTheme.
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;

const ROLE_LABELS = {
  alumni: 'Mezun (Alumni)',
  student: 'Öğrenci (Student)',
  academic_staff: 'Akademik Personel'
};

/**
 * Google / GitHub buttons, shown only for the providers whose keys are set. On the login page
 * they follow the form ("veya" above them); on the register page they come first and the
 * divider below them leads to the e-mail form. A first sign-in through either provider goes on
 * to /auth/tamamla, where the role and profile are chosen.
 */
function renderSocialButtons({ verb = 'Giriş Yap', dividerAfter = false } = {}) {
  const hasGithub = Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
  const hasGoogle = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  if (!hasGithub && !hasGoogle) return '';
  const githubBtn = hasGithub ? `
                  <a href="/auth/github" class="btn btn-secondary u-w-100pct u-box-sizing-border-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
                    GitHub ile ${verb}
                  </a>` : '';
  const googleBtn = hasGoogle ? `
                  <a href="/auth/google" class="btn btn-secondary u-w-100pct u-box-sizing-border-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"/></svg>
                    Google ile ${verb}
                  </a>` : '';
  const divider = label => `
                  <div class="u-display-flex u-items-center u-gap-12px u-m-20px-0-16px u-color-stone u-fs-12px u-ls-0_5px">
                    <span class="u-flex-1 u-h-1px u-bg-hairline-soft"></span>
                    <span>${label}</span>
                    <span class="u-flex-1 u-h-1px u-bg-hairline-soft"></span>
                  </div>`;
  const buttons = `
                  <div class="u-display-flex u-flexdir-column u-gap-10px u-w-100pct">
                    ${githubBtn}
                    ${googleBtn}
                  </div>`;
  return dividerAfter ? buttons + divider('veya e-posta ile') : divider('veya') + buttons;
}

const AuthViews = {
  /**
   * Render the Registration Page (GET /register)
   */
  renderRegisterPage({ departments = [], formData = {}, error = null, info = null, oauth = null } = {}) {
    // oauth = { providerLabel, email }: first Google/GitHub sign-in completing its profile
    // (no email or password fields; the email comes from the provider)
    // After a Google/GitHub sign-in nothing is preselected: the person must pick their role
    const selectedRole = ['alumni', 'student', 'academic_staff'].includes(formData.role)
      ? formData.role
      : (oauth ? null : 'alumni');

    const departmentOptions = departments.map(dept => {
      const selected = String(formData.department_id || '') === String(dept.id) ? 'selected' : '';
      return `<option value="${dept.id}" ${selected}>${escapeHtml(dept.code)} — ${escapeHtml(dept.name)}</option>`;
    }).join('');

    const errorBanner = error
      ? `
        <div class="alert-error" role="alert">
          <strong>Kayıt Tamamlanamadı:</strong> ${escapeHtml(error)}
        </div>
      `
      : (info ? `<p class="reg-info" role="status">${escapeHtml(info)}</p>` : '');

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${oauth ? 'Profilini Tamamla' : 'Kayıt Ol'} — İÜ YBS Mezun & Kariyer Portalı</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}

          .reg-main { display: grid; grid-template-columns: minmax(0, 1fr); }
          .reg-rail { position: relative; min-height: 200px; background-color: #35608c; }
          .reg-rail-in { position: absolute; inset: 0; overflow: hidden; }
          .reg-rail img { width: 100%; height: 100%; object-fit: cover; object-position: 34% 50%; }
          .reg-social { margin-top: 24px; }
          .reg-steps { list-style: none; counter-reset: step; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 30px; }
          .reg-steps li { counter-increment: step; padding-top: 12px; border-top: 2px solid var(--hairline); font-size: 15px; color: var(--steel); }
          .reg-steps li::before { content: counter(step) '. '; }
          .reg-steps li.is-done { border-color: var(--brand-green); }
          .reg-steps li[aria-current] { border-color: var(--brand-gold); color: var(--ink); font-weight: 600; }

          .reg-body { padding: clamp(36px, 4.4vw, 72px) clamp(18px, 5vw, 80px) clamp(56px, 6vw, 96px); }
          .reg-form-wrap { width: 100%; max-width: 640px; }
          .reg-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(40px, 4vw, 60px); line-height: 1.04; letter-spacing: -0.03em; color: var(--ink); }
          .reg-sub { margin-top: 10px; font-size: 16px; color: var(--steel); }
          .reg-sub a { color: var(--ink); font-weight: 600; text-underline-offset: 4px; }
          .reg-step { min-width: 0; margin-top: 36px; border: 0; padding: 0; }
          .reg-step[hidden], .reg-actions [hidden] { display: none; }
          .reg-step legend { padding: 0; margin-bottom: 20px; font-family: var(--font-display); font-size: 24px; letter-spacing: -0.01em; color: var(--ink); }
          .reg-step legend:focus { outline: none; }
          .reg-shared { margin-bottom: 20px; }
          .reg-step .form-grid { gap: 20px; }

          .role-list { border-top: 1px solid var(--hairline); }
          .role-card { position: relative; display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 2px 18px; align-items: center; padding: 20px 16px; border-bottom: 1px solid var(--hairline); cursor: pointer; transition: background-color 0.2s ease; }
          .role-card:hover { background-color: var(--surface-soft); }
          .role-card:has(:checked) { background-color: var(--sand); }
          .role-card:has(:focus-visible) { outline: 2px solid var(--brand-green); outline-offset: -2px; }
          .role-card input { grid-row: 1 / span 2; width: 20px; height: 20px; accent-color: var(--brand-green); }
          .role-card input:focus-visible { outline: none; }
          .role-card-title { font-family: var(--font-display); font-size: 24px; line-height: 1.2; letter-spacing: -0.01em; color: var(--ink); }
          .role-card-desc { grid-column: 2; font-size: 16px; line-height: 1.45; color: var(--steel); }

          .role-section { display: none; }
          .role-section.active { display: block; }
          .more { margin-top: 24px; border-top: 1px solid var(--hairline); }
          .more summary { padding: 16px 0; font-size: 16px; font-weight: 600; color: var(--ink); cursor: pointer; }
          .more[open] { padding-bottom: 8px; }
          .checkbox-row { display: flex; align-items: center; gap: 12px; min-height: 46px; font-size: 16px; color: var(--charcoal); cursor: pointer; }
          .checkbox-row input { width: 20px; height: 20px; accent-color: var(--brand-green); }
          .alert-error { margin-top: 24px; padding: 14px 18px; border: 1px solid #e3b4ae; border-radius: var(--rounded-sm); background-color: #fbeeec; color: #8a1f16; font-size: 16px; }
          .reg-info { margin-top: 24px; padding: 14px 18px; border: 1px solid var(--hairline); border-radius: var(--rounded-sm); background-color: var(--sand); font-size: 17px; line-height: 1.5; color: var(--ink); }
          .reg-actions { display: flex; gap: 12px; margin-top: 36px; }
          .reg-actions .btn { min-height: 52px; padding: 14px 32px; font-size: 16px; }
          .reg-actions .btn-primary { flex: 1; }

          @media (min-width: 1000px) {
            .reg-main { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); }
            .reg-rail-in { position: sticky; inset: auto; top: 64px; height: calc(100vh - 104px); min-height: 600px; max-height: 1100px; }
            .reg-body { padding-left: clamp(40px, 6vw, 96px); }
          }
          @media (max-width: 560px) { .reg-step .form-grid { grid-template-columns: minmax(0, 1fr); } }
          @media (prefers-reduced-motion: no-preference) {
            .reg-step:not([hidden]) { animation: reg-in 0.45s cubic-bezier(0.2, 0.8, 0.2, 1); }
            @keyframes reg-in { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: none; } }
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('register')}

        <main class="page-main reg-main">
          <div class="reg-rail">
            <div class="reg-rail-in">
              <img src="/images/portal/meydan.webp" alt="Beyazıt Meydanı, İstanbul Üniversitesi ana kapısı ve Beyazıt Kulesi, arkada Boğaz" width="1560" height="1835">
            </div>
          </div>

          <div class="reg-body">
            <div class="reg-form-wrap">
              <h1 class="reg-title">${oauth ? 'Profilini tamamla' : 'Kayıt ol'}</h1>
              ${oauth
                ? `<p class="reg-sub">${escapeHtml(oauth.providerLabel)} hesabınla giriş yaptın. Portalı kullanmak için üyelik türünü ve bölüm bilgilerini seç. <a href="/login">Vazgeç</a></p>`
                : '<p class="reg-sub">Zaten hesabınız var mı? <a href="/login">Giriş yap</a></p>'}
              ${oauth ? '' : `<div class="reg-social">${renderSocialButtons({ verb: 'Kayıt Ol', dividerAfter: true })}</div>`}
              <ol class="reg-steps">
                <li data-step-label>Üyelik türü</li>
                <li data-step-label>Hesap bilgileri</li>
                <li data-step-label>Bölüm ve profil</li>
              </ol>
              ${errorBanner}

              <form action="${oauth ? '/auth/tamamla' : '/register'}" method="POST" id="registerForm">
                <fieldset class="reg-step" data-step>
                  <legend tabindex="-1">Portala hangi sıfatla katılıyorsunuz?</legend>
                  <div class="role-list">
                      <label class="role-card">
                        <input type="radio" name="role" value="alumni" ${selectedRole === 'alumni' ? 'checked' : ''} required>
                        <span class="role-card-title">Mezun</span>
                        <span class="role-card-desc">Kariyer bilgisi paylaşın, iş ilanı açın ve mentörlük verin.</span>
                      </label>
                      <label class="role-card">
                        <input type="radio" name="role" value="student" ${selectedRole === 'student' ? 'checked' : ''}>
                        <span class="role-card-title">Öğrenci</span>
                        <span class="role-card-desc">İş ve staj ilanlarına başvurun, mezunlardan mentörlük alın.</span>
                      </label>
                      <label class="role-card">
                        <input type="radio" name="role" value="academic_staff" ${selectedRole === 'academic_staff' ? 'checked' : ''}>
                        <span class="role-card-title">Akademik personel</span>
                        <span class="role-card-desc">Duyuru ve etkinlik yayınlayın, bölüm mezunlarını takip edin.</span>
                      </label>
                  </div>
                </fieldset>

                <fieldset class="reg-step" data-step>
                  <legend tabindex="-1">Hesap bilgileriniz</legend>
                  <div class="form-grid">
                    <div class="form-group">
                    <label for="first_name">Ad</label>
                    <input type="text" id="first_name" name="first_name" value="${escapeHtml(formData.first_name || '')}" placeholder="ör. Zeynep" autocomplete="given-name" required>
                  </div>
                    <div class="form-group">
                    <label for="last_name">Soyad</label>
                    <input type="text" id="last_name" name="last_name" value="${escapeHtml(formData.last_name || '')}" placeholder="ör. Kaya" autocomplete="family-name" required>
                  </div>
                    <div class="form-group u-grid-column-1--1">
                    <label for="email">E-posta Adresi</label>
                    ${oauth
                      ? `<input type="email" id="email" value="${escapeHtml(oauth.email)}" readonly aria-describedby="emailNote">
                         <small id="emailNote" class="u-color-steel">${escapeHtml(oauth.providerLabel)} hesabından alındı, değiştirilemez.</small>`
                      : `<input type="email" id="email" name="email" value="${escapeHtml(formData.email || '')}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" autocomplete="email" required>`}
                  </div>
                  ${oauth ? '' : `
                    <div class="form-group">
                    <label for="password">Şifre</label>
                    <input type="password" id="password" name="password" minlength="6" autocomplete="new-password" placeholder="En az 6 karakter" required>
                  </div>
                    <div class="form-group">
                    <label for="confirm_password">Şifre Tekrar</label>
                    <input type="password" id="confirm_password" name="confirm_password" minlength="6" placeholder="Şifrenizi tekrar girin" autocomplete="new-password" required>
                  </div>`}
                  </div>
                </fieldset>

                <fieldset class="reg-step" data-step>
                  <legend tabindex="-1">Bölüm ve profil bilgileriniz</legend>
                  <div class="form-grid reg-shared">
                    <div class="form-group u-grid-column-1--1">
                    <label for="department_id">Bölüm</label>
                    <select id="department_id" name="department_id" required>
                      <option value="">Bölüm seçiniz...</option>
                      ${departmentOptions}
                    </select>
                  </div>
                    <div class="form-group">
                    <label for="phone">Telefon (isteğe bağlı)</label>
                    <input type="tel" autocomplete="tel" id="phone" name="phone" value="${escapeHtml(formData.phone || '')}" placeholder="ör. +90 555 123 45 67">
                  </div>
                  </div>
                    <div class="role-section ${selectedRole === 'alumni' ? 'active' : ''}" data-role-section="alumni">
                      <div class="form-grid">
                    <div class="form-group">
                      <label for="graduation_year">Mezuniyet Yılı</label>
                      <input type="number" id="graduation_year" name="graduation_year" min="1950" max="2030" value="${escapeHtml(formData.graduation_year || '2022')}" data-role-required="alumni">
                    </div>
                    <div class="form-group">
                      <label for="alumni_degree">Derece</label>
                      <select id="alumni_degree" name="degree">
                        <option value="Bachelor" ${formData.degree === 'Bachelor' ? 'selected' : ''}>Lisans (Bachelor)</option>
                        <option value="Master" ${formData.degree === 'Master' ? 'selected' : ''}>Yüksek Lisans (Master)</option>
                        <option value="PhD" ${formData.degree === 'PhD' ? 'selected' : ''}>Doktora (PhD)</option>
                      </select>
                    </div>
                      </div>
                      <details class="more">
                        <summary>İsteğe bağlı bilgiler</summary>
                        <div class="form-grid">
                    <div class="form-group">
                      <label for="current_job_title">Güncel Pozisyon</label>
                      <input type="text" id="current_job_title" name="current_job_title" value="${escapeHtml(formData.current_job_title || '')}" placeholder="ör. Kıdemli İş Analisti">
                    </div>
                    <div class="form-group">
                      <label for="current_company">Şirket / Kurum</label>
                      <input type="text" id="current_company" name="current_company" value="${escapeHtml(formData.current_company || '')}" placeholder="ör. Tech Solutions A.Ş.">
                    </div>
                    <div class="form-group">
                      <label for="current_city">Şehir</label>
                      <input type="text" id="current_city" name="current_city" value="${escapeHtml(formData.current_city || '')}" placeholder="ör. İstanbul">
                    </div>
                    <div class="form-group u-justify-flex-end"><label class="checkbox-row" for="available_for_mentorship">
                        <input type="checkbox" id="available_for_mentorship" name="available_for_mentorship" ${formData.available_for_mentorship ? 'checked' : ''}>
                        <span>Öğrencilere mentörlük vermeye açığım</span>
                      </label></div></div>
                      </details>
                    </div>
                    <div class="role-section ${selectedRole === 'student' ? 'active' : ''}" data-role-section="student">
                      <div class="form-grid">
                    <div class="form-group">
                      <label for="student_number">Öğrenci Numarası</label>
                      <input type="text" id="student_number" name="student_number" value="${escapeHtml(formData.student_number || '')}" placeholder="ör. 2024001085" data-role-required="student">
                    </div>
                    <div class="form-group">
                      <label for="student_degree">Eğitim Düzeyi</label>
                      <select id="student_degree" name="degree">
                        <option value="Bachelor" ${formData.degree === 'Bachelor' ? 'selected' : ''}>Lisans (Bachelor)</option>
                        <option value="Master" ${formData.degree === 'Master' ? 'selected' : ''}>Yüksek Lisans (Master)</option>
                        <option value="PhD" ${formData.degree === 'PhD' ? 'selected' : ''}>Doktora (PhD)</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label for="enrollment_year">Giriş Yılı</label>
                      <input type="number" id="enrollment_year" name="enrollment_year" min="2000" max="2030" value="${escapeHtml(formData.enrollment_year || '2023')}" data-role-required="student">
                    </div>
                    <div class="form-group">
                      <label for="expected_graduation_year">Tahmini Mezuniyet Yılı</label>
                      <input type="number" id="expected_graduation_year" name="expected_graduation_year" min="2024" max="2035" value="${escapeHtml(formData.expected_graduation_year || '2027')}" data-role-required="student">
                    </div>
                      </div>
                      <details class="more">
                        <summary>İsteğe bağlı bilgiler</summary>
                        <div class="form-grid">
                    <div class="form-group u-grid-column-1--1">
                      <label for="interests">İlgi Alanları & Teknolojiler</label>
                      <input type="text" id="interests" name="interests" value="${escapeHtml(formData.interests || '')}" placeholder="ör. Veri Analitiği, Full-Stack Web, ERP Sistemleri">
                    </div></div>
                      </details>
                    </div>
                    <div class="role-section ${selectedRole === 'academic_staff' ? 'active' : ''}" data-role-section="academic_staff">
                      <div class="form-grid">
                    <div class="form-group">
                      <label for="academic_title">Akademik Unvan</label>
                      <select id="academic_title" name="academic_title" data-role-required="academic_staff">
                        <option value="Prof. Dr." ${formData.academic_title === 'Prof. Dr.' ? 'selected' : ''}>Prof. Dr.</option>
                        <option value="Doç. Dr." ${formData.academic_title === 'Doç. Dr.' ? 'selected' : ''}>Doç. Dr.</option>
                        <option value="Dr. Öğr. Üyesi" ${formData.academic_title === 'Dr. Öğr. Üyesi' ? 'selected' : ''}>Dr. Öğr. Üyesi</option>
                        <option value="Öğr. Gör." ${formData.academic_title === 'Öğr. Gör.' ? 'selected' : ''}>Öğr. Gör.</option>
                        <option value="Arş. Gör." ${formData.academic_title === 'Arş. Gör.' ? 'selected' : ''}>Arş. Gör.</option>
                      </select>
                    </div>
                      </div>
                      <details class="more">
                        <summary>İsteğe bağlı bilgiler</summary>
                        <div class="form-grid">
                    <div class="form-group">
                      <label for="office_location">Ofis / Oda</label>
                      <input type="text" id="office_location" name="office_location" value="${escapeHtml(formData.office_location || '')}" placeholder="ör. İktisat Fakültesi Kat 3, Oda 312">
                    </div>
                    <div class="form-group u-grid-column-1--1">
                      <label for="research_areas">Araştırma Alanları</label>
                      <input type="text" id="research_areas" name="research_areas" value="${escapeHtml(formData.research_areas || '')}" placeholder="ör. Yönetim Bilişim Sistemleri, Karar Destek Sistemleri, Yapay Zekâ">
                    </div></div>
                      </details>
                    </div>
                </fieldset>

                <div class="reg-actions">
                  <button type="button" class="btn btn-secondary" id="regBack" hidden>Geri</button>
                  <button type="button" class="btn btn-primary" id="regNext" hidden>Devam et</button>
                  <button type="submit" class="btn btn-primary" id="regSubmit">${oauth ? 'Kaydı tamamla' : 'Hesabı oluştur'}</button>
                </div>
              </form>
            </div>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            const form = document.getElementById('registerForm');
            const steps = Array.from(form.querySelectorAll('[data-step]'));
            const labels = Array.from(document.querySelectorAll('[data-step-label]'));
            const back = document.getElementById('regBack');
            const next = document.getElementById('regNext');
            const submit = document.getElementById('regSubmit');
            const password = document.getElementById('password');
            const confirm = document.getElementById('confirm_password');
            let current = 0;

            // Validation runs step by step, so a hidden step never blocks the form
            form.noValidate = true;

            function syncRole() {
              const checked = form.querySelector('input[name="role"]:checked');
              const role = checked ? checked.value : null;
              form.querySelectorAll('.role-section').forEach(function (section) {
                const isActive = section.dataset.roleSection === role;
                section.classList.toggle('active', isActive);
                section.querySelectorAll('input, select, textarea').forEach(function (field) {
                  field.disabled = !isActive;
                  if (field.dataset.roleRequired) field.required = isActive;
                });
              });
            }

            function show(index, moveFocus) {
              current = index;
              steps.forEach(function (step, i) { step.hidden = i !== index; });
              labels.forEach(function (label, i) {
                label.classList.toggle('is-done', i < index);
                if (i === index) label.setAttribute('aria-current', 'step');
                else label.removeAttribute('aria-current');
              });
              back.hidden = index === 0;
              next.hidden = index === steps.length - 1;
              submit.hidden = index !== steps.length - 1;
              if (moveFocus) steps[index].querySelector('legend').focus();
            }

            function checkPasswords() {
              if (!password || !confirm) return; // profile completion after Google/GitHub sign-in has no password
              confirm.setCustomValidity(confirm.value && password.value !== confirm.value ? 'Şifreler eşleşmiyor.' : '');
            }

            function stepIsValid() {
              checkPasswords();
              const invalid = Array.from(steps[current].querySelectorAll('input, select, textarea')).find(function (field) {
                return !field.disabled && !field.checkValidity();
              });
              if (!invalid) return true;
              const more = invalid.closest('details');
              if (more) more.open = true;
              invalid.reportValidity();
              return false;
            }

            if (password && confirm) {
              password.addEventListener('input', checkPasswords);
              confirm.addEventListener('input', checkPasswords);
            }
            form.querySelectorAll('input[name="role"]').forEach(function (radio) { radio.addEventListener('change', syncRole); });
            back.addEventListener('click', function () { show(current - 1, true); });
            next.addEventListener('click', function () { if (stepIsValid()) show(current + 1, true); });
            form.addEventListener('submit', function (event) {
              if (!stepIsValid()) { event.preventDefault(); return; }
              if (current < steps.length - 1) { event.preventDefault(); show(current + 1, true); }
            });

            syncRole();
            show(${error ? 1 : 0}, false);
          })();
        </script>
      </body>
      </html>
    `;
  },

  /**
   * Render Registration Success Page (POST /register)
   */
  renderRegisterSuccessPage({ user, departmentName }) {
    const roleLabel = ROLE_LABELS[user.role] || user.role;
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Kayıt Başarılı — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          .summary-box {
            text-align: left;
            background-color: var(--surface-soft);
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-md);
            padding: 16px 20px;
            margin: 20px 0 24px;
            display: grid;
            gap: 10px;
            font-size: 14px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            border-bottom: 1px solid var(--hairline-soft);
            padding-bottom: 8px;
          }
          .summary-row:last-child {
            border-bottom: none;
            padding-bottom: 0;
          }
          .summary-key {
            color: var(--steel);
            font-weight: 500;
          }
          .summary-val {
            color: var(--ink);
            font-weight: 600;
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('register')}
        <main class="page-main auth-main">
          <div class="page-container u-maxw-580px u-mt-56px">
            <div class="card-base u-text-center u-p-36px">
              <span class="badge-green u-mb-14px">Kayıt Tamamlandı</span>
              <h1 class="page-title u-mb-8px">Hoş Geldiniz, ${escapeHtml(user.name)}</h1>
              <p class="u-fs-15px u-color-steel">Hesabınız ve rol profiliniz başarıyla kaydedildi.</p>

              <div class="summary-box">
                <div class="summary-row">
                  <span class="summary-key">E-posta</span>
                  <span class="summary-val">${escapeHtml(user.email)}</span>
                </div>
                <div class="summary-row">
                  <span class="summary-key">Rol</span>
                  <span class="summary-val"><span class="badge-tag">${escapeHtml(roleLabel)}</span></span>
                </div>
                <div class="summary-row">
                  <span class="summary-key">Bölüm</span>
                  <span class="summary-val">${escapeHtml(departmentName || '-')}</span>
                </div>
              </div>

              <div class="u-display-flex u-gap-10px u-justify-center u-flex-wrap-wrap">
                <a href="/users/${user.id}" class="btn btn-primary">Profili Görüntüle</a>
                <a href="/users" class="btn btn-secondary">Tüm Kullanıcılar</a>
                <a href="/home" class="btn btn-secondary">Ana Sayfa</a>
              </div>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * Render Login Page (GET /login)
   */
  renderLoginPage({ formData = {}, error = null, info = null } = {}) {
    const errorBanner = error
      ? `<div class="alert-error" role="alert"><strong>Giriş Başarısız:</strong> ${escapeHtml(error)}</div>`
      : '';
    const infoBanner = info
      ? `<div class="alert-info" role="status">${escapeHtml(info)}</div>`
      : '';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Giriş Yap — İÜ YBS Mezun & Kariyer Portalı</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}

          .login-main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
          .login-side { display: grid; align-items: center; padding: clamp(32px, 4vw, 64px) clamp(32px, 5vw, 96px) clamp(32px, 4vw, 64px) max(clamp(18px, 5vw, 80px), calc((100vw - 1440px) / 2 + clamp(18px, 5vw, 80px))); }
          .login-panel { width: 100%; max-width: 480px; }
          .login-photo { position: relative; min-height: clamp(600px, calc(100vh - 104px), 960px); overflow: hidden; background-color: #1c3455; }
          .login-photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
          .login-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(40px, 3.8vw, 56px); line-height: 1.04; letter-spacing: -0.03em; color: var(--ink); }
          .login-sub { margin-top: 10px; font-size: 16px; line-height: 1.5; color: var(--steel); }
          .login-form { display: grid; gap: 20px; margin-top: 30px; }
          .login-form .btn { width: 100%; min-height: 52px; font-size: 16px; }
          .password-wrap { position: relative; }
          .password-wrap input { width: 100%; padding-right: 92px; }
          .toggle-pwd-btn { position: absolute; right: 2px; top: 1px; bottom: 1px; padding: 0 16px; border: 0; background: none; font: inherit; font-size: 15px; font-weight: 600; color: var(--ink); cursor: pointer; }
          .toggle-pwd-btn:hover { text-decoration: underline; text-underline-offset: 4px; }
          .login-row { display: flex; align-items: center; justify-content: space-between; gap: 8px 20px; flex-wrap: wrap; font-size: 15px; }
          .login-row a { color: var(--ink); text-underline-offset: 4px; }
          .checkbox-row { display: flex; align-items: center; gap: 10px; min-height: 44px; color: var(--charcoal); cursor: pointer; }
          .checkbox-row input[type="checkbox"] { width: 18px; height: 18px; accent-color: var(--brand-green); }
          .alert-error, .alert-info { margin-top: 24px; padding: 14px 18px; border: 1px solid #e3b4ae; border-radius: var(--rounded-sm); background-color: #fbeeec; color: #8a1f16; font-size: 16px; }
          .alert-info { border-color: var(--hairline); background-color: var(--sand); color: var(--ink); }
          .login-footer-link { margin-top: 28px; padding-top: 22px; border-top: 1px solid var(--hairline); font-size: 16px; color: var(--steel); }
          .login-footer-link a { color: var(--ink); font-weight: 600; text-underline-offset: 4px; }
          @media (prefers-reduced-motion: no-preference) {
            .login-panel { animation: login-in 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
            @keyframes login-in { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
            .login-photo img { animation: login-photo 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
            @keyframes login-photo { from { opacity: 0; transform: scale(1.06); } to { opacity: 1; transform: none; } }
          }
          @media (max-width: 900px) {
            .login-main { grid-template-columns: minmax(0, 1fr); }
            .login-side { padding: 32px 18px 56px; }
            .login-panel { max-width: none; }
            .login-photo { order: -1; min-height: 220px; }
            .login-photo img { object-position: 50% 22%; }
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}

        <main class="page-main login-main">
          <div class="login-side">
            <div class="login-panel">
              <h1 class="login-title">Giriş yap</h1>
              <p class="login-sub">Kayıtlı e-posta adresiniz ve şifrenizle oturum açın.</p>
              ${errorBanner}
              ${infoBanner}

              <form action="/login" method="POST" class="login-form">
                <div class="form-group">
                  <label for="email">E-posta Adresi</label>
                  <input type="email" id="email" name="email" value="${escapeHtml(formData.email || '')}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" autocomplete="email" required autofocus>
                </div>

                <div class="form-group">
                  <label for="password">Şifre</label>
                  <div class="password-wrap">
                    <input type="password" id="password" name="password" placeholder="Şifreniz" autocomplete="current-password" required>
                    <button type="button" class="toggle-pwd-btn" id="togglePwdBtn">Göster</button>
                  </div>
                </div>

                <div class="login-row">
                  <label class="checkbox-row" for="remember_me">
                    <input type="checkbox" id="remember_me" name="remember_me" ${formData.remember_me ? 'checked' : ''}>
                    <span>Oturumu açık tut (7 gün)</span>
                  </label>
                  <a href="/forgot-password">Şifremi unuttum</a>
                </div>

                <button type="submit" class="btn btn-primary">Giriş yap</button>
              </form>

              ${renderSocialButtons({ verb: 'Giriş Yap', dividerAfter: false })}

              <div class="login-footer-link">
                Henüz hesabınız yok mu? <a href="/register">Kayıt ol</a>
              </div>
            </div>
          </div>
          <div class="login-photo">
            <img src="/images/portal/kule.webp" alt="Beyazıt Kulesi" width="1500" height="1891">
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            const btn = document.getElementById('togglePwdBtn');
            const input = document.getElementById('password');
            if (btn && input) {
              btn.addEventListener('click', function () {
                const isPwd = input.type === 'password';
                input.type = isPwd ? 'text' : 'password';
                btn.textContent = isPwd ? 'Gizle' : 'Göster';
              });
            }
          })();
        </script>
      </body>
      </html>
    `;
  },

  /**
   * Render Email Verification Page (GET /verify-email & after POST /register)
   */
  renderVerifyEmailPage({ email = '', error = null, info = null } = {}) {
    const errorBanner = error
      ? `<div class="alert-error" role="alert"><strong>Doğrulama Hatası:</strong> ${escapeHtml(error)}</div>`
      : '';
    const infoBanner = info
      ? `<div class="alert-info" role="status">${escapeHtml(info)}</div>`
      : '';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>E-posta Doğrulama — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          .verify-shell {
            max-width: 500px;
            margin: 56px auto 80px;
            padding: 0 24px;
          }
          .verify-card {
            padding: 0;
          }
          .alert-error {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
            padding: 12px 16px;
            border-radius: var(--rounded-md);
            font-size: 14px;
            margin-bottom: 18px;
          }
          .alert-info {
            background-color: #ecfdf5;
            border: 1px solid #a7f3d0;
            color: #065f46;
            padding: 12px 16px;
            border-radius: var(--rounded-md);
            font-size: 14px;
            margin-bottom: 18px;
          }
          .code-input {
            font-family: var(--font-mono) !important;
            font-size: 20px !important;
            letter-spacing: 6px;
            text-align: center;
          }
          .resend-box {
            margin-top: 20px;
            padding-top: 18px;
            border-top: 1px solid var(--hairline-soft);
            text-align: center;
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('register')}
        <main class="page-main auth-main">
          <div class="verify-shell">
            <div class="u-mb-22px">
              <h1 class="page-title">Hesabınızı Doğrulayın</h1>
              <p class="page-subtitle">E-posta kutunuza gönderilen 6 haneli doğrulama kodunu aşağıya girin veya maildeki doğrulama bağlantısına tıklayın.</p>
            </div>

            <div class="verify-card">
              ${errorBanner}
              ${infoBanner}

              <form action="/verify-email" method="POST" class="u-display-grid u-gap-16px">
                <div class="form-group">
                  <label for="email">E-posta Adresi</label>
                  <input type="email" id="email" name="email" value="${escapeHtml(email)}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" required>
                </div>

                <div class="form-group">
                  <label for="code">6 Haneli Doğrulama Kodu</label>
                  <input type="text" id="code" name="code" class="code-input" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required autofocus>
                </div>

                <button type="submit" class="btn btn-accent-green u-w-100pct">E-postayı Doğrula →</button>
              </form>

              <div class="resend-box">
                <p class="u-fs-13px u-color-steel u-mb-10px">Doğrulama maili ulaşmadı mı?</p>
                <form action="/resend-verification" method="POST" class="u-display-inline-flex u-gap-8px u-items-center">
                  <input type="hidden" name="email" value="${escapeHtml(email)}">
                  <button type="submit" class="btn btn-secondary btn-sm">Doğrulama Mailini Tekrar Gönder</button>
                </form>
              </div>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * Render Email Verified Confirmation Page
   */
  renderVerifySuccessPage({ user }) {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>E-posta Doğrulandı — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main auth-main">
          <div class="page-container u-maxw-540px u-mt-64px">
            <div class="card-base u-text-center u-p-36px">
              <span class="badge-green u-mb-14px">E-posta Doğrulandı</span>
              <h1 class="page-title u-mb-10px">Tebrikler, ${escapeHtml(user.name)}!</h1>
              <p class="u-fs-15px u-color-steel u-mb-24px">
                <strong>${escapeHtml(user.email)}</strong> adresi başarıyla doğrulandı. Artık hesabınızla giriş yapabilirsiniz.
              </p>
              <a href="/login" class="btn btn-primary">Giriş Yap →</a>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * Render Forgot Password Page (GET /forgot-password)
   */
  renderForgotPasswordPage({ email = '', error = null, info = null } = {}) {
    const errorBanner = error
      ? `<div class="u-bg-hexfef2f2 u-border-1px-solid-hexfecaca u-color-hex991b1b u-p-12px-16px u-radius-8px u-fs-14px u-mb-18px"><strong>Hata:</strong> ${escapeHtml(error)}</div>`
      : '';
    const infoBanner = info
      ? `<div class="u-bg-hexecfdf5 u-border-1px-solid-hexa7f3d0 u-color-hex065f46 u-p-12px-16px u-radius-8px u-fs-14px u-mb-18px">${escapeHtml(info)}</div>`
      : '';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Şifremi Unuttum — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main auth-main">
          <div class="page-container u-maxw-480px">
            <div class="u-mb-22px">
              <h1 class="page-title">Şifremi Unuttum</h1>
              <p class="page-subtitle">Kayıtlı e-posta adresinizi girin; size 6 haneli şifre sıfırlama kodu ve bağlantısı gönderelim.</p>
            </div>

            <div class="card-base">
              ${errorBanner}
              ${infoBanner}

              <form action="/forgot-password" method="POST" class="u-display-grid u-gap-16px">
                <div class="form-group">
                  <label for="email">E-posta Adresi</label>
                  <input type="email" id="email" name="email" value="${escapeHtml(email)}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" required autofocus>
                </div>
                <button type="submit" class="btn btn-primary u-w-100pct">Sıfırlama Maili Gönder →</button>
              </form>

              <div class="u-text-center u-mt-20px u-pt-16px u-border-top-1px-solid-hairline-soft u-fs-14px u-color-steel">
                Şifrenizi hatırladınız mı? <a href="/login" class="u-color-ink u-fw-600 u-decoration-none">Giriş Yap</a>
              </div>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  },

  /**
   * Render Reset Password Page (GET /reset-password)
   */
  renderResetPasswordPage({ email = '', token = '', error = null, info = null } = {}) {
    const errorBanner = error
      ? `<div class="u-bg-hexfef2f2 u-border-1px-solid-hexfecaca u-color-hex991b1b u-p-12px-16px u-radius-8px u-fs-14px u-mb-18px"><strong>Hata:</strong> ${escapeHtml(error)}</div>`
      : '';
    const infoBanner = info
      ? `<div class="u-bg-hexecfdf5 u-border-1px-solid-hexa7f3d0 u-color-hex065f46 u-p-12px-16px u-radius-8px u-fs-14px u-mb-18px">${escapeHtml(info)}</div>`
      : '';

    const identityFields = token
      ? `<input type="hidden" name="token" value="${escapeHtml(token)}">`
      : `
          <div class="form-group">
            <label for="email">E-posta Adresi</label>
            <input type="email" id="email" name="email" value="${escapeHtml(email)}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" required>
          </div>
          <div class="form-group">
            <label for="code">6 Haneli Sıfırlama Kodu</label>
            <input type="text" id="code" name="code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" class="u-font-font-mono u-fs-18px u-ls-5px u-text-center" required>
          </div>
        `;

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Yeni Şifre Belirle — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main auth-main">
          <div class="page-container u-maxw-480px">
            <div class="u-mb-22px">
              <h1 class="page-title">Yeni Şifre Belirle</h1>
              <p class="page-subtitle">Mailinize gelen 6 haneli kodu ve yeni şifrenizi girerek hesabınızı güncelleyin.</p>
            </div>

            <div class="card-base">
              ${errorBanner}
              ${infoBanner}

              <form action="/reset-password" method="POST" class="u-display-grid u-gap-16px">
                ${identityFields}
                <div class="form-group">
                  <label for="password">Yeni Şifre *</label>
                  <input type="password" id="password" name="password" minlength="6" placeholder="En az 6 karakter" required>
                </div>
                <div class="form-group">
                  <label for="confirm_password">Yeni Şifre Tekrar *</label>
                  <input type="password" id="confirm_password" name="confirm_password" minlength="6" placeholder="Yeni şifrenizi tekrar girin" required>
                </div>
                <button type="submit" class="btn btn-accent-green u-w-100pct">Şifremi Güncelle →</button>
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
   * Render Password Reset Success Page
   */
  renderResetSuccessPage({ user }) {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Şifre Güncellendi — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main auth-main">
          <div class="page-container u-maxw-540px u-mt-64px">
            <div class="card-base u-text-center u-p-36px">
              <span class="badge-green u-mb-14px">Şifre Güncellendi</span>
              <h1 class="page-title u-mb-10px">Şifreniz Başarıyla Sıfırlandı</h1>
              <p class="u-fs-15px u-color-steel u-mb-24px">
                <strong>${escapeHtml(user.email)}</strong> hesabı için yeni şifreniz kaydedildi. Artık yeni şifrenizle giriş yapabilirsiniz.
              </p>
              <a href="/login" class="btn btn-primary">Giriş Yap →</a>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  }
};

module.exports = AuthViews;
