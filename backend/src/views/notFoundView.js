/**
 * NotFoundView - Generic 404 View Layer
 * Styled consistently with brand.md via MintlifyTheme.
 */

const MintlifyTheme = require('./mintlifyTheme');
const { escapeHtml } = MintlifyTheme;

const NotFoundView = {
  renderNotFoundPage({ requestedUrl = '', reason = '', method = 'GET' } = {}) {
    const displayUrl = escapeHtml(requestedUrl || 'Bilinmeyen Sayfa');
    const displayReason = escapeHtml(reason || 'Ulaşmaya çalıştığınız sayfa veya kaynak sistemde bulunamadı ya da kaldırılmış olabilir.');

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>404 Sayfa Bulunamadı — İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=2" type="image/png">
        <style>
          ${MintlifyTheme.getBaseStyles()}

          .not-found-wrap {
            width: 100%;
            max-width: 760px;
            margin: 64px auto 88px;
            padding: 0 24px;
          }

          .big-code {
            font-family: var(--font-display);
            font-size: clamp(120px, 19vw, 260px);
            font-weight: 400;
            letter-spacing: -0.04em;
            line-height: 0.9;
            color: var(--ink);
            margin-bottom: 24px;
          }

          .reason-panel {
            background-color: var(--surface-soft);
            border: 1px solid var(--hairline);
            border-radius: var(--rounded-md);
            padding: 18px 20px;
            text-align: left;
            margin: 24px 0 28px;
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('')}

        <main class="page-main not-found-wrap">
          <div class="not-found-card">
            <div class="big-code">404</div>
            <h1 class="page-title u-mb-10px">
              Aradığınız Sayfa Bulunamadı
            </h1>
            <p class="u-fs-15px u-color-steel">
              İstediğiniz adres sistemimizde kayıtlı bir sayfaya veya kaynağa işaret etmiyor.
            </p>

            <div class="reason-panel">
              <div class="u-fs-14px u-fw-600 u-color-brand-error u-mb-6px">
                Geçersiz İstek / Hata Sebebi
              </div>
              <div class="u-fs-14px u-color-charcoal u-lh-1_55">
                ${displayReason}
              </div>
              <div class="u-mt-10px">
                <span class="code-inline">${escapeHtml(method)} ${displayUrl}</span>
              </div>
            </div>

            <div class="action-cells">
              <a href="/home" class="btn btn-primary">Ana Sayfaya Dön</a>
              <a href="/job-postings" class="btn btn-accent-green">İş İlanlarını İncele</a>
            </div>
          </div>
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  }
};

module.exports = NotFoundView;
