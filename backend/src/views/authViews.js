/**
 * AuthViews - HTML Templates for User Registration
 * Styled consistently with DESIGN.md (Mintlify Design System) via MintlifyTheme.
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;

const ROLE_LABELS = {
  alumni: 'Mezun (Alumni)',
  student: 'Öğrenci (Student)',
  academic_staff: 'Akademik Personel'
};

const AuthViews = {
  /**
   * Render the Registration Page (GET /register)
   */
  renderRegisterPage({ departments = [], formData = {}, error = null } = {}) {
    const selectedRole = ['alumni', 'student', 'academic_staff'].includes(formData.role)
      ? formData.role
      : 'alumni';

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
      : '';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Kayıt Ol — İÜ YBS Mezun & Kariyer Portalı</title>
        <style>
          ${MintlifyTheme.getBaseStyles()}

          .register-shell {
            max-width: 780px;
            margin: 40px auto 72px;
            padding: 0 24px;
          }

          .register-header {
            margin-bottom: 24px;
          }

          .register-card {
            background-color: var(--canvas);
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-xl);
            padding: 32px;
          }

          .section-divider {
            border: none;
            border-top: 1px solid var(--hairline-soft);
            margin: 24px 0;
          }

          .section-label {
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: var(--steel);
            margin-bottom: 14px;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .role-selector-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 12px;
            margin-bottom: 8px;
          }

          .role-card {
            position: relative;
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-lg);
            padding: 14px 16px;
            cursor: pointer;
            background-color: var(--surface-soft);
            transition: border-color 0.15s ease, background-color 0.15s ease;
            display: flex;
            flex-direction: column;
            gap: 4px;
          }

          .role-card:hover {
            border-color: var(--stone);
          }

          .role-card.active {
            border: 2px solid var(--brand-green);
            background-color: var(--canvas);
          }

          .role-card input[type="radio"] {
            position: absolute;
            opacity: 0;
            pointer-events: none;
          }

          .role-card-title {
            font-size: 14px;
            font-weight: 600;
            color: var(--ink);
          }

          .role-card-desc {
            font-size: 12px;
            color: var(--steel);
            line-height: 1.4;
          }

          .role-section {
            display: none;
          }

          .role-section.active {
            display: block;
          }

          .checkbox-row {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px 14px;
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-md);
            background-color: var(--surface-soft);
            cursor: pointer;
            font-size: 14px;
            color: var(--charcoal);
          }

          .checkbox-row input[type="checkbox"] {
            width: 16px;
            height: 16px;
            accent-color: var(--brand-green-deep);
            cursor: pointer;
          }

          .alert-error {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
            padding: 12px 16px;
            border-radius: var(--rounded-md);
            font-size: 14px;
            margin-bottom: 20px;
          }

          .form-actions {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-top: 24px;
            flex-wrap: wrap;
          }

          .field-hint {
            font-size: 12px;
            color: var(--stone);
          }

          @media (max-width: 768px) {
            .register-card { padding: 22px 18px; }
            .role-selector-grid { grid-template-columns: 1fr; }
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('register')}

        <main class="page-main">
          <div class="register-shell">
            <div class="register-header">
              <span class="section-kicker"><span class="mint-dot"></span> HESAP OLUŞTURMA</span>
              <h1 class="page-title">Portala Kayıt Ol</h1>
              <p class="page-subtitle">Mezun, aktif öğrenci veya akademik personel olarak İstanbul Üniversitesi YBS ağına katılın.</p>
            </div>

            <div class="register-card">
              ${errorBanner}

              <form action="/register" method="POST" id="registerForm">
                <!-- 1. ROL SEÇİMİ -->
                <div class="section-label">1. Üyelik Türü Seçin</div>
                <div class="role-selector-grid" role="radiogroup" aria-label="Üyelik Türü">
                  <label class="role-card ${selectedRole === 'alumni' ? 'active' : ''}" data-role-card="alumni">
                    <input type="radio" name="role" value="alumni" ${selectedRole === 'alumni' ? 'checked' : ''}>
                    <span class="role-card-title">Mezun (Alumni)</span>
                    <span class="role-card-desc">Kariyer bilgisi paylaşın, iş ilanı açın ve mentörlük verin.</span>
                  </label>

                  <label class="role-card ${selectedRole === 'student' ? 'active' : ''}" data-role-card="student">
                    <input type="radio" name="role" value="student" ${selectedRole === 'student' ? 'checked' : ''}>
                    <span class="role-card-title">Öğrenci (Student)</span>
                    <span class="role-card-desc">İş ve staj ilanlarına başvurun, mezunlardan mentörlük alın.</span>
                  </label>

                  <label class="role-card ${selectedRole === 'academic_staff' ? 'active' : ''}" data-role-card="academic_staff">
                    <input type="radio" name="role" value="academic_staff" ${selectedRole === 'academic_staff' ? 'checked' : ''}>
                    <span class="role-card-title">Akademik Personel</span>
                    <span class="role-card-desc">Duyuru ve etkinlik yayınlayın, bölüm mezunlarını takip edin.</span>
                  </label>
                </div>

                <hr class="section-divider">

                <!-- 2. TEMEL HESAP BİLGİLERİ -->
                <div class="section-label">2. Temel Kimlik & İletişim Bilgileri</div>
                <div class="form-grid">
                  <div class="form-group">
                    <label for="first_name">Ad *</label>
                    <input type="text" id="first_name" name="first_name" value="${escapeHtml(formData.first_name || '')}" placeholder="ör. Zeynep" required>
                  </div>

                  <div class="form-group">
                    <label for="last_name">Soyad *</label>
                    <input type="text" id="last_name" name="last_name" value="${escapeHtml(formData.last_name || '')}" placeholder="ör. Kaya" required>
                  </div>

                  <div class="form-group">
                    <label for="email">E-posta Adresi *</label>
                    <input type="email" id="email" name="email" value="${escapeHtml(formData.email || '')}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" required>
                  </div>

                  <div class="form-group">
                    <label for="phone">Telefon</label>
                    <input type="tel" id="phone" name="phone" value="${escapeHtml(formData.phone || '')}" placeholder="ör. +90 555 123 45 67">
                  </div>

                  <div class="form-group" style="grid-column: 1 / -1;">
                    <label for="department_id">Bölüm *</label>
                    <select id="department_id" name="department_id" required>
                      <option value="">Bölüm seçiniz...</option>
                      ${departmentOptions}
                    </select>
                  </div>

                  <div class="form-group">
                    <label for="password">Şifre *</label>
                    <input type="password" id="password" name="password" minlength="6" placeholder="En az 6 karakter" required>
                    <span class="field-hint">Güvenliğiniz için en az 6 karakter olmalıdır.</span>
                  </div>

                  <div class="form-group">
                    <label for="confirm_password">Şifre Tekrar *</label>
                    <input type="password" id="confirm_password" name="confirm_password" minlength="6" placeholder="Şifrenizi tekrar girin" required>
                  </div>
                </div>

                <hr class="section-divider">

                <!-- 3. ROLE ÖZGÜ PROFİL BİLGİLERİ -->
                <div class="section-label">3. Rol Profil Detayları</div>

                <!-- ALUMNI SECTION -->
                <div class="role-section ${selectedRole === 'alumni' ? 'active' : ''}" data-role-section="alumni">
                  <div class="form-grid">
                    <div class="form-group">
                      <label for="graduation_year">Mezuniyet Yılı *</label>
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

                    <div class="form-group" style="justify-content: flex-end;">
                      <label class="checkbox-row" for="available_for_mentorship">
                        <input type="checkbox" id="available_for_mentorship" name="available_for_mentorship" ${formData.available_for_mentorship ? 'checked' : ''}>
                        <span>Öğrencilere mentörlük vermeye açığım</span>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- STUDENT SECTION -->
                <div class="role-section ${selectedRole === 'student' ? 'active' : ''}" data-role-section="student">
                  <div class="form-grid">
                    <div class="form-group">
                      <label for="student_number">Öğrenci Numarası *</label>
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
                      <label for="enrollment_year">Giriş Yılı *</label>
                      <input type="number" id="enrollment_year" name="enrollment_year" min="2000" max="2030" value="${escapeHtml(formData.enrollment_year || '2023')}" data-role-required="student">
                    </div>

                    <div class="form-group">
                      <label for="expected_graduation_year">Tahmini Mezuniyet Yılı *</label>
                      <input type="number" id="expected_graduation_year" name="expected_graduation_year" min="2024" max="2035" value="${escapeHtml(formData.expected_graduation_year || '2027')}" data-role-required="student">
                    </div>

                    <div class="form-group" style="grid-column: 1 / -1;">
                      <label for="interests">İlgi Alanları & Teknolojiler</label>
                      <input type="text" id="interests" name="interests" value="${escapeHtml(formData.interests || '')}" placeholder="ör. Veri Analitiği, Full-Stack Web, ERP Sistemleri">
                    </div>
                  </div>
                </div>

                <!-- ACADEMIC STAFF SECTION -->
                <div class="role-section ${selectedRole === 'academic_staff' ? 'active' : ''}" data-role-section="academic_staff">
                  <div class="form-grid">
                    <div class="form-group">
                      <label for="academic_title">Akademik Unvan *</label>
                      <select id="academic_title" name="academic_title" data-role-required="academic_staff">
                        <option value="Prof. Dr." ${formData.academic_title === 'Prof. Dr.' ? 'selected' : ''}>Prof. Dr.</option>
                        <option value="Doç. Dr." ${formData.academic_title === 'Doç. Dr.' ? 'selected' : ''}>Doç. Dr.</option>
                        <option value="Dr. Öğr. Üyesi" ${formData.academic_title === 'Dr. Öğr. Üyesi' ? 'selected' : ''}>Dr. Öğr. Üyesi</option>
                        <option value="Öğr. Gör." ${formData.academic_title === 'Öğr. Gör.' ? 'selected' : ''}>Öğr. Gör.</option>
                        <option value="Arş. Gör." ${formData.academic_title === 'Arş. Gör.' ? 'selected' : ''}>Arş. Gör.</option>
                      </select>
                    </div>

                    <div class="form-group">
                      <label for="office_location">Ofis / Oda</label>
                      <input type="text" id="office_location" name="office_location" value="${escapeHtml(formData.office_location || '')}" placeholder="ör. İktisat Fakültesi Kat 3, Oda 312">
                    </div>

                    <div class="form-group" style="grid-column: 1 / -1;">
                      <label for="research_areas">Araştırma Alanları</label>
                      <input type="text" id="research_areas" name="research_areas" value="${escapeHtml(formData.research_areas || '')}" placeholder="ör. Yönetim Bilişim Sistemleri, Karar Destek Sistemleri, Yapay Zekâ">
                    </div>
                  </div>
                </div>

                <div class="form-actions">
                  <a href="/users" class="btn btn-secondary">Kayıtlı Kullanıcılar</a>
                  <button type="submit" class="btn btn-accent-green">Hesabı Oluştur →</button>
                </div>
              </form>
            </div>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            const roleRadios = document.querySelectorAll('input[name="role"]');
            const roleCards = document.querySelectorAll('.role-card');
            const roleSections = document.querySelectorAll('.role-section');

            function syncRoleUI(role) {
              roleCards.forEach(card => {
                card.classList.toggle('active', card.dataset.roleCard === role);
              });

              roleSections.forEach(section => {
                const isActive = section.dataset.roleSection === role;
                section.classList.toggle('active', isActive);

                section.querySelectorAll('input, select, textarea').forEach(field => {
                  field.disabled = !isActive;
                  if (field.dataset.roleRequired) {
                    field.required = isActive;
                  }
                });
              });
            }

            roleRadios.forEach(radio => {
              radio.addEventListener('change', (e) => syncRoleUI(e.target.value));
            });

            const checkedRadio = document.querySelector('input[name="role"]:checked');
            syncRoleUI(checkedRadio ? checkedRadio.value : 'alumni');

            const form = document.getElementById('registerForm');
            form.addEventListener('submit', function (e) {
              const pwd = document.getElementById('password').value;
              const confirm = document.getElementById('confirm_password').value;
              if (pwd !== confirm) {
                e.preventDefault();
                alert('Şifre ve Şifre Tekrar alanları eşleşmiyor. Lütfen kontrol ediniz.');
              }
            });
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
        <main class="page-main">
          <div class="page-container" style="max-width: 580px; margin-top: 56px;">
            <div class="card-base" style="text-align: center; padding: 36px;">
              <span class="badge-green" style="margin-bottom: 14px;">Kayıt Tamamlandı</span>
              <h1 style="font-size: 24px; font-weight: 600; color: var(--ink); margin-bottom: 8px;">Hoş Geldiniz, ${escapeHtml(user.name)}</h1>
              <p style="font-size: 15px; color: var(--steel);">Hesabınız ve rol profiliniz PostgreSQL veritabanına başarıyla kaydedildi.</p>

              <div class="summary-box">
                <div class="summary-row">
                  <span class="summary-key">Kullanıcı ID</span>
                  <span class="summary-val"><span class="code-inline">#${user.id}</span></span>
                </div>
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

              <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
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
        <style>
          ${MintlifyTheme.getBaseStyles()}

          .login-shell {
            max-width: 480px;
            margin: 56px auto 80px;
            padding: 0 24px;
          }

          .login-card {
            background-color: var(--canvas);
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-xl);
            padding: 32px;
          }

          .password-wrap {
            position: relative;
            display: flex;
            align-items: center;
          }

          .password-wrap input {
            width: 100%;
            padding-right: 76px;
          }

          .toggle-pwd-btn {
            position: absolute;
            right: 8px;
            background: var(--surface);
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-sm);
            padding: 4px 10px;
            font-size: 12px;
            font-weight: 500;
            color: var(--charcoal);
            cursor: pointer;
          }

          .toggle-pwd-btn:hover {
            background: var(--hairline-soft);
          }

          .checkbox-row {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            color: var(--steel);
            cursor: pointer;
            margin-top: 4px;
          }

          .checkbox-row input[type="checkbox"] {
            width: 15px;
            height: 15px;
            accent-color: var(--brand-green-deep);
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

          .login-footer-link {
            text-align: center;
            margin-top: 20px;
            padding-top: 18px;
            border-top: 1px solid var(--hairline-soft);
            font-size: 14px;
            color: var(--steel);
          }

          .login-footer-link a {
            color: var(--ink);
            font-weight: 600;
            text-decoration: none;
          }

          .login-footer-link a:hover {
            text-decoration: underline;
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}

        <main class="page-main">
          <div class="login-shell">
            <div style="margin-bottom: 22px;">
              <span class="section-kicker"><span class="mint-dot"></span> OTURUM AÇMA</span>
              <h1 class="page-title">Portala Giriş Yap</h1>
              <p class="page-subtitle">Kayıtlı e-posta adresiniz ve şifrenizle oturum açın.</p>
            </div>

            <div class="login-card">
              ${errorBanner}
              ${infoBanner}

              <form action="/login" method="POST" style="display: grid; gap: 16px;">
                <div class="form-group">
                  <label for="email">E-posta Adresi</label>
                  <input type="email" id="email" name="email" value="${escapeHtml(formData.email || '')}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" required autofocus>
                </div>

                <div class="form-group">
                  <label for="password">Şifre</label>
                  <div class="password-wrap">
                    <input type="password" id="password" name="password" placeholder="Şifreniz" required>
                    <button type="button" class="toggle-pwd-btn" id="togglePwdBtn">Göster</button>
                  </div>
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
                  <label class="checkbox-row" for="remember_me" style="margin-top: 0;">
                    <input type="checkbox" id="remember_me" name="remember_me" ${formData.remember_me ? 'checked' : ''}>
                    <span>Oturumu açık tut (7 gün)</span>
                  </label>
                  <a href="/forgot-password" style="font-size: 13px; color: var(--ink); font-weight: 500; text-decoration: none;">Şifremi Unuttum?</a>
                </div>

                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 4px;">Giriş Yap →</button>
              </form>

              ${(() => {
                const hasGithub = Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
                const hasGoogle = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
                if (!hasGithub && !hasGoogle) return '';
                const githubBtn = hasGithub ? `
                  <a href="/auth/github" class="btn btn-secondary" style="width:100%;box-sizing:border-box;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
                    GitHub ile Giriş Yap
                  </a>` : '';
                const googleBtn = hasGoogle ? `
                  <a href="/auth/google" class="btn btn-secondary" style="width:100%;box-sizing:border-box;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"/></svg>
                    Google ile Giriş Yap
                  </a>` : '';
                return `
                  <div style="display:flex;align-items:center;gap:12px;margin:20px 0 16px;color:var(--stone);font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">
                    <span style="flex:1;height:1px;background:var(--hairline-soft);"></span>
                    <span>veya</span>
                    <span style="flex:1;height:1px;background:var(--hairline-soft);"></span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:10px;width:100%;">
                    ${githubBtn}
                    ${googleBtn}
                  </div>
                `;
              })()}

              <div class="login-footer-link">
                Henüz hesabınız yok mu? <a href="/register">Kayıt Olun</a>
              </div>
            </div>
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
        <style>
          ${MintlifyTheme.getBaseStyles()}
          .verify-shell {
            max-width: 500px;
            margin: 56px auto 80px;
            padding: 0 24px;
          }
          .verify-card {
            background-color: var(--canvas);
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-xl);
            padding: 32px;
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
        <main class="page-main">
          <div class="verify-shell">
            <div style="margin-bottom: 22px;">
              <span class="section-kicker"><span class="mint-dot"></span> E-POSTA DOĞRULAMA</span>
              <h1 class="page-title">Hesabınızı Doğrulayın</h1>
              <p class="page-subtitle">E-posta kutunuza gönderilen 6 haneli doğrulama kodunu aşağıya girin veya maildeki doğrulama bağlantısına tıklayın.</p>
            </div>

            <div class="verify-card">
              ${errorBanner}
              ${infoBanner}

              <form action="/verify-email" method="POST" style="display: grid; gap: 16px;">
                <div class="form-group">
                  <label for="email">E-posta Adresi</label>
                  <input type="email" id="email" name="email" value="${escapeHtml(email)}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" required>
                </div>

                <div class="form-group">
                  <label for="code">6 Haneli Doğrulama Kodu</label>
                  <input type="text" id="code" name="code" class="code-input" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required autofocus>
                </div>

                <button type="submit" class="btn btn-accent-green" style="width: 100%;">E-postayı Doğrula →</button>
              </form>

              <div class="resend-box">
                <p style="font-size: 13px; color: var(--steel); margin-bottom: 10px;">Doğrulama maili ulaşmadı mı?</p>
                <form action="/resend-verification" method="POST" style="display: inline-flex; gap: 8px; align-items: center;">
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
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main">
          <div class="page-container" style="max-width: 540px; margin-top: 64px;">
            <div class="card-base" style="text-align: center; padding: 36px;">
              <span class="badge-green" style="margin-bottom: 14px;">E-posta Doğrulandı</span>
              <h1 style="font-size: 24px; font-weight: 600; color: var(--ink); margin-bottom: 10px;">Tebrikler, ${escapeHtml(user.name)}!</h1>
              <p style="font-size: 15px; color: var(--steel); margin-bottom: 24px;">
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
      ? `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px 16px;border-radius:8px;font-size:14px;margin-bottom:18px;"><strong>Hata:</strong> ${escapeHtml(error)}</div>`
      : '';
    const infoBanner = info
      ? `<div style="background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:12px 16px;border-radius:8px;font-size:14px;margin-bottom:18px;">${escapeHtml(info)}</div>`
      : '';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Şifremi Unuttum — İÜ YBS</title>
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main">
          <div class="page-container" style="max-width: 480px; margin-top: 56px;">
            <div style="margin-bottom: 22px;">
              <span class="section-kicker"><span class="mint-dot"></span> HESAP KURTARMA</span>
              <h1 class="page-title">Şifremi Unuttum</h1>
              <p class="page-subtitle">Kayıtlı e-posta adresinizi girin; size 6 haneli şifre sıfırlama kodu ve bağlantısı gönderelim.</p>
            </div>

            <div class="card-base" style="padding: 32px;">
              ${errorBanner}
              ${infoBanner}

              <form action="/forgot-password" method="POST" style="display: grid; gap: 16px;">
                <div class="form-group">
                  <label for="email">E-posta Adresi</label>
                  <input type="email" id="email" name="email" value="${escapeHtml(email)}" placeholder="ör. zeynep.kaya@istanbul.edu.tr" required autofocus>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%;">Sıfırlama Maili Gönder →</button>
              </form>

              <div style="text-align: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--hairline-soft); font-size: 14px; color: var(--steel);">
                Şifrenizi hatırladınız mı? <a href="/login" style="color: var(--ink); font-weight: 600; text-decoration: none;">Giriş Yap</a>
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
      ? `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px 16px;border-radius:8px;font-size:14px;margin-bottom:18px;"><strong>Hata:</strong> ${escapeHtml(error)}</div>`
      : '';
    const infoBanner = info
      ? `<div style="background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:12px 16px;border-radius:8px;font-size:14px;margin-bottom:18px;">${escapeHtml(info)}</div>`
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
            <input type="text" id="code" name="code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" style="font-family: var(--font-mono); font-size: 18px; letter-spacing: 5px; text-align: center;" required>
          </div>
        `;

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Yeni Şifre Belirle — İÜ YBS</title>
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main">
          <div class="page-container" style="max-width: 480px; margin-top: 56px;">
            <div style="margin-bottom: 22px;">
              <span class="section-kicker"><span class="mint-dot"></span> ŞİFRE SIFIRLAMA</span>
              <h1 class="page-title">Yeni Şifre Belirle</h1>
              <p class="page-subtitle">Mailinize gelen 6 haneli kodu ve yeni şifrenizi girerek hesabınızı güncelleyin.</p>
            </div>

            <div class="card-base" style="padding: 32px;">
              ${errorBanner}
              ${infoBanner}

              <form action="/reset-password" method="POST" style="display: grid; gap: 16px;">
                ${identityFields}
                <div class="form-group">
                  <label for="password">Yeni Şifre *</label>
                  <input type="password" id="password" name="password" minlength="6" placeholder="En az 6 karakter" required>
                </div>
                <div class="form-group">
                  <label for="confirm_password">Yeni Şifre Tekrar *</label>
                  <input type="password" id="confirm_password" name="confirm_password" minlength="6" placeholder="Yeni şifrenizi tekrar girin" required>
                </div>
                <button type="submit" class="btn btn-accent-green" style="width: 100%;">Şifremi Güncelle →</button>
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
        <style>${MintlifyTheme.getBaseStyles()}</style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('login')}
        <main class="page-main">
          <div class="page-container" style="max-width: 540px; margin-top: 64px;">
            <div class="card-base" style="text-align: center; padding: 36px;">
              <span class="badge-green" style="margin-bottom: 14px;">Şifre Güncellendi</span>
              <h1 style="font-size: 24px; font-weight: 600; color: var(--ink); margin-bottom: 10px;">Şifreniz Başarıyla Sıfırlandı</h1>
              <p style="font-size: 15px; color: var(--steel); margin-bottom: 24px;">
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
