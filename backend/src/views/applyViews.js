/**
 * Application page (GET /job-postings/:id/apply), laid out like the "easy apply" flows of large
 * job boards: contact details, CV, the posting's own questions, then a cover letter and a review.
 * Without JavaScript every step shows at once and the form still submits.
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;
const { companyMark, getSharedStyles } = require('./jobShared');

const JOB_TYPE_LABELS = { 'Full-time': 'Tam zamanlı', 'Internship': 'Staj', 'Part-time': 'Yarı zamanlı', 'Contract': 'Sözleşmeli', 'Remote': 'Uzaktan' };

function fileName(url) {
  const last = decodeURIComponent(String(url || '').split('/').pop() || '');
  return last.length > 40 ? `${last.slice(0, 37)}…` : (last || 'CV.pdf');
}

function getApplyStyles() {
  return `
    ${getSharedStyles()}
    .ap-page { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); gap: clamp(28px, 5vw, 88px); align-items: start; padding-top: clamp(24px, 3vw, 44px); padding-bottom: clamp(56px, 6vw, 104px); }
    .ap-back { display: inline-block; padding: 10px 0; font-size: 16px; color: var(--steel); text-underline-offset: 5px; }
    .ap-back:hover { color: var(--ink); }

    .ap-side { position: sticky; top: 96px; }
    .ap-job { display: flex; align-items: center; gap: 16px; margin-top: 14px; font-size: 16px; color: var(--charcoal); }
    .ap-title { margin-top: 18px; font-family: var(--font-display); font-weight: 400; font-size: clamp(30px, 3vw, 44px); line-height: 1.06; letter-spacing: -0.025em; color: var(--ink); text-wrap: balance; }
    .ap-meta { margin-top: 10px; font-size: 16px; color: var(--steel); }
    .ap-steps { list-style: none; margin-top: 36px; border-top: 1px solid var(--hairline); counter-reset: step; }
    .ap-steps li { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--hairline); font-size: 16px; color: var(--steel); counter-increment: step; }
    .ap-steps li::before { content: counter(step); display: grid; flex: none; place-items: center; width: 30px; height: 30px; border: 1px solid var(--hairline); border-radius: 50%; font-size: 14px; font-weight: 600; }
    .ap-steps li.is-now { color: var(--ink); font-weight: 600; }
    .ap-steps li.is-now::before { border-color: var(--ink); background-color: var(--ink); color: #ffffff; }
    .ap-steps li.is-done::before { content: '✓'; border-color: var(--brand-green); background-color: var(--brand-green); color: #ffffff; }
    .ap-safe { margin-top: 22px; font-size: 14px; line-height: 1.55; color: var(--steel); }

    .ap-form { padding: clamp(24px, 3.2vw, 52px); background-color: var(--paper); border: 1px solid var(--hairline); border-radius: var(--rounded-md); box-shadow: 0 24px 56px -40px rgba(8, 16, 28, 0.55); }
    .ap-progress { display: flex; align-items: center; gap: 16px; font-size: 14px; color: var(--steel); }
    .ap-bar { flex: 1; height: 4px; background-color: var(--hairline); border-radius: 2px; overflow: hidden; }
    .ap-bar span { display: block; height: 100%; width: 25%; background-color: var(--brand-green); transition: width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1); }
    .ap-step { margin-top: 26px; border: 0; }
    .ap-step + .ap-step { margin-top: 44px; }
    .js .ap-step + .ap-step { margin-top: 26px; }
    .js .ap-step:not(.is-now) { display: none; }
    .ap-step legend { font-family: var(--font-display); font-size: clamp(26px, 2.2vw, 32px); line-height: 1.15; letter-spacing: -0.02em; color: var(--ink); }
    .ap-step-lead { margin-top: 6px; font-size: 16px; line-height: 1.5; color: var(--charcoal); }

    .ap-field { margin-top: 22px; }
    .ap-field > label, .ap-q-label { display: block; font-size: 15px; font-weight: 600; color: var(--ink); }
    .ap-opt { font-weight: 400; color: var(--steel); }
    .ap-field input[type="text"], .ap-field input[type="tel"], .ap-field input[type="email"], .ap-field input[type="number"], .ap-field select, .ap-field textarea {
      display: block; width: 100%; margin-top: 8px; min-height: 50px; padding: 12px 14px; border: 1px solid var(--field-line, var(--hairline)); border-radius: var(--rounded-sm); background-color: #ffffff; font: inherit; font-size: 16px; color: var(--ink);
    }
    .ap-field input[readonly] { background-color: var(--sand); color: var(--charcoal); }
    .ap-field textarea { min-height: 190px; line-height: 1.6; resize: vertical; }
    .ap-field input:focus, .ap-field select:focus, .ap-field textarea:focus { outline: none; border-color: var(--brand-green); box-shadow: 0 0 0 1px var(--brand-green); }
    .ap-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 18px; }
    .ap-hint { margin-top: 6px; font-size: 14px; color: var(--steel); }
    .ap-error { margin-top: 6px; font-size: 14px; font-weight: 600; color: var(--brand-error); }
    .ap-field.has-error input, .ap-field.has-error select, .ap-field.has-error textarea, .ap-field.has-error .ap-drop { border-color: var(--brand-error); }
    .ap-alert { margin-top: 20px; padding: 14px 16px; border-left: 3px solid var(--brand-error); background-color: #fbf1ef; font-size: 15px; color: var(--ink); }

    .ap-choice { display: grid; gap: 12px; margin-top: 18px; }
    .ap-card { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 14px; align-items: center; padding: 16px 18px; border: 1px solid var(--hairline); border-radius: var(--rounded-sm); background-color: #ffffff; cursor: pointer; }
    .ap-card:has(input:checked) { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
    .ap-card input { width: 18px; height: 18px; accent-color: var(--ink); }
    .ap-card strong { font-size: 16px; color: var(--ink); }
    .ap-card span { grid-column: 2; font-size: 14px; color: var(--steel); overflow-wrap: anywhere; }
    .ap-card a { color: var(--ink); text-underline-offset: 3px; }
    .ap-drop { position: relative; display: grid; place-items: center; gap: 6px; margin-top: 12px; padding: 28px 18px; border: 1.5px dashed var(--stone, var(--hairline)); border-radius: var(--rounded-sm); background-color: #ffffff; text-align: center; font-size: 15px; color: var(--charcoal); transition: border-color 0.2s ease, background-color 0.2s ease; }
    .ap-drop.is-over { border-color: var(--brand-green); background-color: var(--sand); }
    .ap-drop strong { font-size: 16px; color: var(--ink); }
    .ap-drop input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
    .ap-drop .ap-file { font-weight: 600; color: var(--brand-green); }
    .ap-check { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 15px; color: var(--charcoal); }
    .ap-check input { width: 18px; height: 18px; accent-color: var(--ink); }

    .ap-yesno { display: flex; gap: 10px; margin-top: 8px; }
    .ap-yesno label { position: relative; }
    .ap-yesno input { position: absolute; opacity: 0; }
    .ap-yesno span { display: inline-grid; place-items: center; min-width: 96px; min-height: 46px; padding: 0 20px; border: 1px solid var(--hairline); border-radius: 999px; background-color: #ffffff; font-size: 15px; font-weight: 600; color: var(--ink); cursor: pointer; }
    .ap-yesno input:checked + span { border-color: var(--ink); background-color: var(--ink); color: #ffffff; }
    .ap-yesno input:focus-visible + span { outline: 2px solid var(--brand-green); outline-offset: 2px; }
    .ap-unit { display: flex; align-items: center; gap: 10px; }
    .ap-unit input { max-width: 160px; }
    .ap-unit span { margin-top: 8px; font-size: 15px; color: var(--steel); }

    .ap-review { margin-top: 26px; border-top: 1px solid var(--hairline); }
    .ap-review div { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 4px 18px; padding: 12px 0; border-bottom: 1px solid var(--hairline); font-size: 15px; }
    .ap-review dt { color: var(--steel); }
    .ap-review dd { color: var(--ink); overflow-wrap: anywhere; }

    .ap-nav { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 34px; padding-top: 22px; border-top: 1px solid var(--hairline); }
    .ap-nav .btn { min-height: 52px; padding: 14px 28px; font-size: 16px; }
    .ap-nav [hidden] { display: none; }
    .no-js-only { display: none; }
    html:not(.js) .no-js-only { display: block; }
    html:not(.js) [data-next], html:not(.js) [data-prev] { display: none; }

    @media (max-width: 900px) {
      .ap-page { grid-template-columns: minmax(0, 1fr); }
      .ap-side { position: static; }
      .ap-steps { display: none; }
    }
    @media (max-width: 560px) { .ap-two, .ap-review div { grid-template-columns: minmax(0, 1fr); } .ap-nav .btn { flex: 1; } }
  `;
}

function errorText(errors, key) {
  return errors[key] ? `<p class="ap-error" id="err-${key}">${escapeHtml(errors[key])}</p>` : '';
}

function renderQuestion(q, values, errors) {
  const key = `answer_${q.id}`;
  const given = (values.answers || {})[q.id] || '';
  const optional = q.required ? '' : ' <span class="ap-opt">(isteğe bağlı)</span>';
  const req = q.required ? ' required' : '';
  const described = errors[key] ? ` aria-describedby="err-${key}" aria-invalid="true"` : '';
  let control;
  if (q.type === 'yes_no') {
    control = `<div class="ap-yesno" role="radiogroup" aria-labelledby="lbl-${q.id}">${['Evet', 'Hayır'].map(v => `
                    <label><input type="radio" name="${key}" value="${v}"${given === v ? ' checked' : ''}${req}><span>${v}</span></label>`).join('')}
                  </div>`;
  } else if (q.type === 'select') {
    control = `<select id="${key}" name="${key}"${req}${described}>
                    <option value="">Seçin</option>${(q.options || []).map(o => `<option${given === o ? ' selected' : ''}>${escapeHtml(o)}</option>`).join('')}
                  </select>`;
  } else if (q.type === 'number') {
    control = `<div class="ap-unit"><input type="number" id="${key}" name="${key}" min="0" step="any" inputmode="decimal" value="${escapeHtml(given)}"${req}${described}>${q.unit ? `<span>${escapeHtml(q.unit)}</span>` : ''}</div>`;
  } else {
    control = `<input type="text" id="${key}" name="${key}" maxlength="500" value="${escapeHtml(given)}"${req}${described}>`;
  }
  const labelTag = q.type === 'yes_no'
    ? `<span class="ap-q-label" id="lbl-${q.id}">${escapeHtml(q.label)}${optional}</span>`
    : `<label for="${key}">${escapeHtml(q.label)}${optional}</label>`;
  return `
                <div class="ap-field${errors[key] ? ' has-error' : ''}" data-question="${escapeHtml(q.label)}">
                  ${labelTag}
                  ${control}
                  ${errorText(errors, key)}
                </div>`;
}

const ApplyViews = {
  /**
   * @param job        posting, with questions
   * @param profile    the applicant's user row (name, email, phone, resume_url)
   * @param values     earlier input when the form comes back with errors
   * @param errors     field name -> message
   */
  renderApplyPage(job, { profile, values = {}, errors = {} } = {}) {
    const questions = job.questions || [];
    const hasQuestions = questions.length > 0;
    const steps = ['İletişim bilgileri', 'Özgeçmiş', ...(hasQuestions ? ['İlan soruları'] : []), 'Ön yazı ve onay'];
    const name = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || profile.email;
    const phone = values.contact_phone !== undefined ? values.contact_phone : (profile.phone || '');
    const choice = values.resume_choice || (profile.resume_url ? 'profile' : 'upload');
    const anyError = Object.keys(errors).length > 0;
    const place = [job.location, JOB_TYPE_LABELS[job.job_type] || job.job_type].filter(Boolean).join(' · ');

    // The step that holds the first error opens first
    const stepOfError = errors.contact_phone ? 0 : errors.resume ? 1 : Object.keys(errors).some(k => k.startsWith('answer_')) ? 2 : -1;

    const questionStep = hasQuestions ? `
              <fieldset class="ap-step" data-step="2">
                <legend>İlan soruları</legend>
                <p class="ap-step-lead">${escapeHtml(job.company)} bu pozisyon için birkaç bilgi istiyor.</p>
                ${questions.map(q => renderQuestion(q, values, errors)).join('')}
              </fieldset>` : '';

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Başvur: ${escapeHtml(job.title)} — ${escapeHtml(job.company)} | İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=3" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <script>document.documentElement.classList.add('js');</script>
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getApplyStyles()}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('job-postings')}

        <main class="page-main">
          <div class="container ap-page">
            <aside class="ap-side">
              <a href="/job-postings/${job.id}" class="ap-back">İlana dön</a>
              <p class="ap-job">${companyMark(job.company)}${escapeHtml(job.company)}</p>
              <h1 class="ap-title">${escapeHtml(job.title)}</h1>
              <p class="ap-meta">${escapeHtml(place)}</p>
              <ol class="ap-steps" id="apSteps">${steps.map((s, i) => `<li${i === 0 ? ' class="is-now"' : ''}>${s}</li>`).join('')}</ol>
              <p class="ap-safe">Başvurunuzu, CV'niz ve yanıtlarınızla birlikte yalnızca ilanı yayınlayan kişi ve portal yöneticileri görür.</p>
            </aside>

            <form class="ap-form" id="apForm" action="/job-postings/${job.id}/apply" method="POST" enctype="multipart/form-data" novalidate data-first="${Math.max(stepOfError, 0)}">
              <div class="ap-progress" aria-live="polite"><span id="apCount">Adım 1 / ${steps.length}</span><div class="ap-bar"><span id="apBar"></span></div></div>
              ${anyError ? '<p class="ap-alert" role="alert">Başvurunuz gönderilmedi. İşaretli alanları düzeltin.</p>' : ''}

              <fieldset class="ap-step is-now" data-step="0">
                <legend>İletişim bilgileri</legend>
                <p class="ap-step-lead">İşveren size bu bilgilerle ulaşır. Ad ve e-posta profilinizden gelir.</p>
                <div class="ap-two">
                  <div class="ap-field"><label for="ap-name">Ad soyad</label><input type="text" id="ap-name" value="${escapeHtml(name)}" readonly></div>
                  <div class="ap-field"><label for="ap-email">E-posta</label><input type="email" id="ap-email" value="${escapeHtml(profile.email)}" readonly></div>
                </div>
                <div class="ap-field${errors.contact_phone ? ' has-error' : ''}">
                  <label for="contact_phone">Telefon</label>
                  <input type="tel" id="contact_phone" name="contact_phone" autocomplete="tel" inputmode="tel" placeholder="0532 123 45 67" value="${escapeHtml(phone)}" required pattern="\\+?[0-9\\s()\\-]{10,20}"${errors.contact_phone ? ' aria-describedby="err-contact_phone" aria-invalid="true"' : ''}>
                  ${errorText(errors, 'contact_phone')}
                </div>
              </fieldset>

              <fieldset class="ap-step" data-step="1">
                <legend>Özgeçmiş</legend>
                <p class="ap-step-lead">PDF biçiminde, en fazla 10 MB.</p>
                <div class="ap-field${errors.resume ? ' has-error' : ''}">
                  <div class="ap-choice">
                    ${profile.resume_url ? `<label class="ap-card"><input type="radio" name="resume_choice" value="profile"${choice === 'profile' ? ' checked' : ''}><strong>Profilimdeki CV'yi kullan</strong><span><a href="${escapeHtml(profile.resume_url)}" target="_blank" rel="noopener">${escapeHtml(fileName(profile.resume_url))}</a></span></label>` : ''}
                    <label class="ap-card"><input type="radio" name="resume_choice" value="upload"${choice === 'upload' ? ' checked' : ''}><strong>${profile.resume_url ? 'Yeni CV yükle' : 'CV yükle'}</strong><span>${profile.resume_url ? 'Bu başvuru için başka bir CV gönderin.' : 'Profilinizde kayıtlı CV yok. Bu başvuru için PDF yükleyin.'}</span></label>
                  </div>
                  <div class="ap-upload" id="apUpload"${choice === 'profile' ? ' hidden' : ''}>
                    <div class="ap-drop" id="apDrop">
                      <strong>PDF dosyasını buraya bırakın</strong>
                      <span>ya da seçmek için tıklayın</span>
                      <span class="ap-file" id="apFile" aria-live="polite"></span>
                      <input type="file" id="resume" name="resume" accept="application/pdf,.pdf" aria-label="CV dosyası (PDF)">
                    </div>
                    <label class="ap-check"><input type="checkbox" name="save_to_profile" value="1"${values.save_to_profile || !profile.resume_url ? ' checked' : ''}>Bu CV'yi profilime de kaydet</label>
                  </div>
                  ${errorText(errors, 'resume')}
                </div>
              </fieldset>
              ${questionStep}

              <fieldset class="ap-step" data-step="${steps.length - 1}">
                <legend>Ön yazı ve onay</legend>
                <p class="ap-step-lead">Ön yazı isteğe bağlıdır ama öne çıkmanızı sağlar.</p>
                <div class="ap-field">
                  <label for="cover_letter">Ön yazı <span class="ap-opt">(isteğe bağlı)</span></label>
                  <textarea id="cover_letter" name="cover_letter" maxlength="4000" placeholder="${escapeHtml(job.company)} ekibine neden katılmak istediğinizi ve bu pozisyona neler getireceğinizi anlatın.">${escapeHtml(values.cover_letter || '')}</textarea>
                </div>
                <dl class="ap-review" id="apReview" aria-label="Başvuru özeti"></dl>
              </fieldset>

              <div class="ap-nav">
                <button type="button" class="btn btn-secondary" data-prev hidden>Geri</button>
                <span></span>
                <button type="button" class="btn btn-primary" data-next>İleri</button>
                <button type="submit" class="btn btn-primary" data-submit hidden>Başvuruyu gönder</button>
              </div>
              <p class="no-js-only ap-hint">Tüm alanları doldurup "Başvuruyu gönder" düğmesine basın.</p>
            </form>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}

        <script>
          (function () {
            var form = document.getElementById('apForm');
            var steps = [].slice.call(form.querySelectorAll('.ap-step'));
            var marks = [].slice.call(document.querySelectorAll('#apSteps li'));
            var prev = form.querySelector('[data-prev]'), next = form.querySelector('[data-next]'), send = form.querySelector('[data-submit]');
            var file = document.getElementById('resume'), drop = document.getElementById('apDrop'), upload = document.getElementById('apUpload');
            var now = Number(form.dataset.first) || 0;

            function show(i) {
              now = i;
              steps.forEach(function (s, k) { s.classList.toggle('is-now', k === i); });
              marks.forEach(function (m, k) { m.className = k === i ? 'is-now' : (k < i ? 'is-done' : ''); });
              prev.hidden = i === 0;
              next.hidden = i === steps.length - 1;
              send.hidden = i !== steps.length - 1;
              document.getElementById('apCount').textContent = 'Adım ' + (i + 1) + ' / ' + steps.length;
              document.getElementById('apBar').style.width = ((i + 1) / steps.length * 100) + '%';
              if (i === steps.length - 1) review();
            }

            function resumeChoice() {
              var picked = form.querySelector('input[name="resume_choice"]:checked');
              return picked ? picked.value : 'upload';
            }

            // Checks the visible step; the browser shows its own message on the first bad field
            function valid(step) {
              var fields = [].slice.call(step.querySelectorAll('input, select, textarea'));
              for (var k = 0; k < fields.length; k++) {
                if (fields[k].offsetParent !== null && !fields[k].checkValidity()) { fields[k].reportValidity(); return false; }
              }
              if (step.dataset.step === '1' && resumeChoice() === 'upload') {
                var f = file.files[0];
                if (!f) { file.setCustomValidity('PDF biçiminde bir CV seçin.'); file.reportValidity(); file.setCustomValidity(''); return false; }
                if (!/\\.pdf$/i.test(f.name)) { file.setCustomValidity('Yalnızca PDF dosyası yükleyebilirsiniz.'); file.reportValidity(); file.setCustomValidity(''); return false; }
                if (f.size > 10 * 1024 * 1024) { file.setCustomValidity('CV en fazla 10 MB olabilir.'); file.reportValidity(); file.setCustomValidity(''); return false; }
              }
              return true;
            }

            function review() {
              var rows = [['Telefon', document.getElementById('contact_phone').value]];
              rows.push(['CV', resumeChoice() === 'profile' ? 'Profilimdeki CV' : (file.files[0] ? file.files[0].name : '—')]);
              [].slice.call(form.querySelectorAll('[data-question]')).forEach(function (q) {
                var input = q.querySelector('input:checked, select, input[type="text"], input[type="number"]');
                var value = input ? input.value : '';
                if (input && input.type === 'number' && value) { var unit = q.querySelector('.ap-unit span'); if (unit) value += ' ' + unit.textContent; }
                rows.push([q.dataset.question, value || '—']);
              });
              var box = document.getElementById('apReview');
              box.innerHTML = '';
              rows.forEach(function (r) {
                var d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
                dt.textContent = r[0]; dd.textContent = r[1]; d.appendChild(dt); d.appendChild(dd); box.appendChild(d);
              });
            }

            next.addEventListener('click', function () { if (valid(steps[now])) { show(now + 1); form.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
            prev.addEventListener('click', function () { show(now - 1); });
            form.addEventListener('submit', function (e) {
              for (var k = 0; k < steps.length; k++) { show(k); if (!valid(steps[k])) { e.preventDefault(); return; } }
              send.disabled = true; send.textContent = 'Gönderiliyor…';
            });
            form.addEventListener('keydown', function (e) {
              if (e.key === 'Enter' && e.target.tagName === 'INPUT' && now < steps.length - 1) { e.preventDefault(); next.click(); }
            });

            [].slice.call(form.querySelectorAll('input[name="resume_choice"]')).forEach(function (r) {
              r.addEventListener('change', function () { upload.hidden = resumeChoice() !== 'upload'; });
            });
            file.addEventListener('change', function () { document.getElementById('apFile').textContent = file.files[0] ? file.files[0].name : ''; });
            ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.add('is-over'); }); });
            ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.remove('is-over'); }); });

            show(now);
          })();
        </script>
      </body>
      </html>
    `;
  }
};

module.exports = ApplyViews;
