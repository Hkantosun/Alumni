/**
 * Pictures and files attached to announcements: the upload field of the create/edit forms,
 * the gallery and download list of the detail page, and the small count in lists.
 */
const { escapeHtml } = require('./mintlifyTheme');

const MAX_FILES = 6;
const MAX_MB = 10;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,application/pdf,.docx,.xlsx,.pptx';
const TYPE_LABELS = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint'
};

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * File field for the create and edit forms. `existing` attachments get a "remove" box each.
 * The script checks count and size before sending; the server checks again (and the real type).
 */
function renderAttachmentField({ existing = [], id = 'attachments' } = {}) {
  const kept = existing.length
    ? `<ul class="att-existing">${existing.map(a => `
        <li>
          <label><input type="checkbox" name="remove_attachment" value="${a.id}"> Kaldır</label>
          <span class="att-existing-name">${escapeHtml(a.file_name)}</span>
          <span class="att-meta">${a.kind === 'image' ? 'Resim' : (TYPE_LABELS[a.mime_type] || 'Dosya')} · ${formatSize(a.size_bytes)}</span>
        </li>`).join('')}
      </ul>`
    : '';
  return `
    <div class="form-group full-width att-field">
      <label for="${id}">Resim veya dosya ekle <span class="att-optional">(isteğe bağlı)</span></label>
      ${kept}
      <input type="file" id="${id}" name="attachments" multiple accept="${ACCEPT}" data-max-files="${MAX_FILES - existing.length}" data-existing="${existing.length}" aria-describedby="${id}Hint ${id}Error">
      <p class="att-hint" id="${id}Hint">Resim (JPG, PNG, WEBP, GIF), PDF, Word, Excel veya PowerPoint. En fazla ${MAX_FILES} dosya, her biri ${MAX_MB} MB'a kadar. Resimler duyurunun içinde görünür.</p>
      <p class="att-error" id="${id}Error" role="alert" hidden></p>
    </div>`;
}

/** Client-side check for every attachment field of the page (count and size). */
function renderAttachmentScript() {
  return `
    <script>
      (function () {
        var MAX = ${MAX_FILES}, LIMIT = ${MAX_MB} * 1024 * 1024;
        document.querySelectorAll('.att-field input[type=file]').forEach(function (input) {
          var form = input.form;
          var error = document.getElementById(input.id + 'Error');
          function check() {
            var removed = form.querySelectorAll('input[name=remove_attachment]:checked').length;
            var total = Number(input.dataset.existing || 0) - removed + input.files.length;
            var big = Array.prototype.filter.call(input.files, function (f) { return f.size > LIMIT; });
            var msg = '';
            if (total > MAX) msg = 'En fazla ' + MAX + ' resim veya dosya eklenebilir.';
            else if (big.length) msg = '"' + big[0].name + '" 10 MB\\'tan büyük.';
            input.setCustomValidity(msg);
            error.textContent = msg;
            error.hidden = !msg;
          }
          input.addEventListener('change', check);
          form.querySelectorAll('input[name=remove_attachment]').forEach(function (box) { box.addEventListener('change', check); });
        });
      })();
    </script>`;
}

/** Detail page: pictures as a gallery, other files as a download list. */
function renderAttachments(attachments = []) {
  if (!attachments.length) return '';
  const images = attachments.filter(a => a.kind === 'image');
  const files = attachments.filter(a => a.kind !== 'image');
  return `
    ${images.length ? `<div class="att-gallery${images.length === 1 ? ' is-single' : ''}">${images.map(a => `
      <a href="${escapeHtml(a.url)}" target="_blank" rel="noopener"><img src="${escapeHtml(a.url)}" alt="${escapeHtml(a.file_name)}" loading="lazy"></a>`).join('')}
    </div>` : ''}
    ${files.length ? `<section class="att-files" aria-labelledby="attFilesH">
      <h2 class="att-files-h" id="attFilesH">Ekler</h2>
      <ul>${files.map(a => `
        <li><a href="${escapeHtml(a.url)}" download="${escapeHtml(a.file_name)}" target="_blank" rel="noopener">
          <span class="att-type">${escapeHtml(TYPE_LABELS[a.mime_type] || 'Dosya')}</span>
          <span class="att-name">${escapeHtml(a.file_name)}</span>
          <span class="att-meta">${formatSize(a.size_bytes)}</span>
        </a></li>`).join('')}
      </ul>
    </section>` : ''}`;
}

/** Small note for list rows and cards: "2 resim · 1 dosya". */
function attachmentNote(attachments = []) {
  if (!attachments.length) return '';
  const images = attachments.filter(a => a.kind === 'image').length;
  const files = attachments.length - images;
  const parts = [images ? `${images} resim` : '', files ? `${files} dosya` : ''].filter(Boolean);
  return `<p class="att-note">${parts.join(' · ')}</p>`;
}

function getAttachmentStyles() {
  return `
    .att-field input[type=file] { width: 100%; padding: 12px; border: 1px dashed var(--hairline); border-radius: var(--rounded-sm, 6px); background: transparent; cursor: pointer; }
    .att-optional { font-weight: 400; color: var(--steel); }
    .att-hint { margin-top: 8px; font-size: 14px; line-height: 1.45; color: var(--steel); }
    .att-error { margin-top: 8px; font-size: 14px; font-weight: 600; color: #b42318; }
    .att-existing { list-style: none; margin: 4px 0 12px; border-top: 1px solid var(--hairline); }
    .att-existing li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; padding: 10px 0; border-bottom: 1px solid var(--hairline); font-size: 15px; }
    .att-existing label { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; cursor: pointer; }
    .att-existing-name { flex: 1 1 200px; min-width: 0; overflow-wrap: anywhere; color: var(--ink); }
    .att-meta { font-size: 14px; color: var(--steel); white-space: nowrap; }
    .att-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 12px; margin-top: 32px; }
    .att-gallery.is-single { grid-template-columns: minmax(0, 1fr); }
    .att-gallery a { display: block; overflow: hidden; border-radius: var(--rounded-md, 10px); background: var(--canvas-soft, #f3f1ec); }
    .att-gallery img { display: block; width: 100%; height: 100%; max-height: 520px; object-fit: cover; aspect-ratio: 4 / 3; }
    .att-gallery.is-single img { aspect-ratio: auto; object-fit: contain; }
    .att-files { margin-top: 36px; }
    .att-files-h { padding-bottom: 12px; font-size: 14px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--steel); border-bottom: 1px solid var(--ink); }
    .att-files ul { list-style: none; }
    .att-files a { display: flex; align-items: baseline; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--hairline); color: var(--ink); text-decoration: none; }
    .att-files a:hover .att-name { text-decoration: underline; text-underline-offset: 3px; }
    .att-type { flex: none; min-width: 84px; font-size: 13px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--brand-green); }
    .att-name { flex: 1; min-width: 0; overflow-wrap: anywhere; font-size: 16px; }
    .att-note { margin-top: 8px; font-size: 14px; color: var(--steel); }
  `;
}

module.exports = { renderAttachmentField, renderAttachmentScript, renderAttachments, attachmentNote, getAttachmentStyles };
