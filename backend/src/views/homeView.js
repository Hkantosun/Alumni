/**
 * HomeView - Istanbul University Management Information Systems (İÜ YBS)
 * Opening: full-bleed silent campus video without the gate intro (videos/kampus.mp4, cut from main(1).mov at 10.1 s;
 * 720p 30 fps H.264, about 6 MB). Bump ?v= on the video and poster when the files change.
 */

const MintlifyTheme = require('./mintlifyTheme');
const { getCurrentUser } = require('../utils/sessionAuth');
const { isAdmin } = require('../utils/permissions');
const { announcementRow, getAnnouncementRowStyles } = require('./announcementShared');
const { escapeHtml } = MintlifyTheme;

function getHomeSpecificStyles() {
  return `
    /* HERO WITH SILENT FULL-BLEED VIDEO */
    .hero-band {
      position: relative;
      overflow: hidden;
      min-height: 100vh;
      min-height: 100svh;
      display: flex;
      align-items: flex-end;
      margin-top: calc(-1 * var(--head-h, 0px));
      padding: 180px 0 128px;
      background-color: #0b1524;
      color: var(--on-dark);
    }

    .hero-band .container { width: 100%; }

    .hero-video-wrapper {
      position: absolute;
      inset: 0;
      z-index: 0;
      overflow: hidden;
    }

    .hero-bg-video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      display: block;
    }

    .hero-atmospheric-scrim {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background:
        linear-gradient(90deg, rgba(8, 16, 28, 0.9) 0%, rgba(8, 16, 28, 0.68) 45%, rgba(8, 16, 28, 0.12) 100%),
        linear-gradient(0deg, rgba(8, 16, 28, 0.72) 0%, rgba(8, 16, 28, 0) 60%),
        linear-gradient(180deg, rgba(8, 16, 28, 0.8) 0%, rgba(8, 16, 28, 0) 220px);
    }


    /* Header over the video until the page scrolls (script adds nav-over) */
    .nav-over .promo-banner { position: relative; z-index: 1001; background-color: transparent; }
    .nav-over .top-nav { background-color: transparent; border-color: transparent; backdrop-filter: none; -webkit-backdrop-filter: none; }
    .nav-over .brand-wordmark, .nav-over .nav-link, .nav-over .nav-link:hover, .nav-over .nav-link.active { color: #ffffff; }
    .nav-over .nav-link.active::after { background-color: var(--brand-gold); }
    .nav-over .nav-actions .btn { background-color: rgba(8, 16, 28, 0.35); border-color: rgba(255, 255, 255, 0.55); color: #ffffff; }
    .nav-over .nav-actions .btn:hover { background-color: rgba(8, 16, 28, 0.65); }
    .nav-over .nav-actions .btn-accent-green { background-color: #ffffff; border-color: #ffffff; color: var(--brand-green); }
    .nav-over .nav-actions .btn-accent-green:hover { background-color: var(--brand-green-soft); }
    .nav-over .top-nav :focus-visible { outline-color: #ffffff; }
    .top-nav { transition: background-color 0.3s ease, border-color 0.3s ease; }

    .hero-inner {
      position: relative;
      z-index: 2;
      max-width: 540px;
    }

    .hero-display {
      font-family: var(--font-display);
      font-size: clamp(36px, 4.4vw, 60px);
      font-weight: 400;
      line-height: 1.08;
      letter-spacing: -0.02em;
      color: var(--on-dark);
      text-wrap: balance;
      margin-bottom: 20px;
    }

    .hero-subtitle {
      font-size: 17px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.92);
      max-width: 480px;
      margin-bottom: 28px;
    }

    .hero-cta-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .hero-cta-row .btn { min-height: 46px; padding: 12px 22px; font-size: 15px; }

    /* HERO ACTIONS */
    .btn.btn-gold { background-color: var(--brand-gold); border-color: var(--brand-gold); color: #14202e; }
    .btn.btn-gold:hover { background-color: #dcb964; border-color: #dcb964; }

    /* SECTIONS: alternate ivory, sand and night navy */
    .section-band { padding: clamp(72px, 9vw, 144px) 0; }
    .band-sand { background-color: var(--sand); }
    .band-night { background-color: var(--canvas-dark); color: #ffffff; }
    .band-night :focus-visible { outline-color: #ffffff; }

    .section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px 32px; flex-wrap: wrap; margin-bottom: clamp(28px, 4vw, 56px); }

    .heading-2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(40px, 6vw, 92px); line-height: 1.02; letter-spacing: -0.03em; color: inherit; text-wrap: balance; }
    .heading-3 { font-family: var(--font-display); font-weight: 400; font-size: clamp(30px, 3.4vw, 52px); line-height: 1.08; letter-spacing: -0.02em; margin-bottom: 28px; }

    .section-link { color: inherit; font-size: 16px; font-weight: 600; text-underline-offset: 5px; text-decoration-thickness: 1px; }
    .section-link:hover { text-decoration-thickness: 2px; }

    /* LIVE COUNTS */
    .count-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px clamp(40px, 8vw, 128px); align-items: end; }
    .count-grid a { color: inherit; text-decoration: none; }
    .count-num { font-family: var(--font-display); font-weight: 400; letter-spacing: -0.04em; line-height: 0.86; font-variant-numeric: lining-nums tabular-nums; }
    .count-lead .count-num { font-size: clamp(120px, 19vw, 300px); }
    .count-lead .count-label { display: block; margin-top: 24px; font-size: 17px; color: rgba(255, 255, 255, 0.86); }
    .count-rows { list-style: none; border-bottom: 1px solid rgba(255, 255, 255, 0.3); }
    .count-rows a { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 22px 0; border-top: 1px solid rgba(255, 255, 255, 0.3); font-size: 17px; }
    .count-rows .count-num { font-size: clamp(44px, 4.6vw, 72px); line-height: 1; }
    .count-grid a:hover .count-num { color: var(--brand-gold); }
    .count-num { transition: color 0.2s ease; }

    /* JOB FEED */
    .pill-tabs-row { position: relative; display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; margin-bottom: 36px; padding: 4px; border-radius: 10px; background-color: var(--sand); }
    .pill-thumb { position: absolute; left: 0; top: 0; border-radius: var(--rounded-md); background-color: var(--canvas-dark); transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), height 0.2s ease; }
    .pill-tab { position: relative; background-color: transparent; color: var(--steel); border: 0; border-radius: var(--rounded-md); min-height: 44px; padding: 8px 18px; font-family: var(--font-sans); font-size: 15px; font-weight: 500; cursor: pointer; transition: color 0.2s ease; }
    .pill-tab:hover { color: var(--ink); }
    .pill-tab.active { color: #ffffff; background-color: var(--canvas-dark); }
    .has-thumb .pill-tab.active { background-color: transparent; }

    .job-grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: clamp(40px, 8vw, 128px); align-items: start; }
    .job-grid.no-feature { grid-template-columns: 1fr; }
    .job-grid .property-row { grid-column: 2; }
    .job-grid.no-feature .property-row { grid-column: 1; }
    .property-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 26px 0; border-bottom: 1px solid var(--hairline); text-decoration: none; color: var(--ink); }
    .job-grid .property-row:nth-child(2), .job-grid.no-feature { border-top: 1px solid var(--hairline); }
    .property-left { min-width: 0; }
    .property-title, .property-desc { display: block; }
    .property-title { font-size: 20px; font-weight: 600; line-height: 1.3; text-decoration: underline transparent 1px; text-underline-offset: 5px; transition: text-decoration-color 0.2s ease; }
    .property-row:hover .property-title, .portal-link:hover .portal-name, a.feature-comparison-row:hover > span:first-child { text-decoration-color: currentColor; }
    .property-desc { margin-top: 4px; font-size: 15px; color: var(--steel); }
    .property-tags { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
    .job-grid .property-feature { grid-column: 1; grid-row: 1 / span 4; flex-direction: column; align-items: flex-start; gap: 24px; padding: 0 0 32px; border: 0; }
    .property-feature .property-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(34px, 4.2vw, 64px); line-height: 1.04; letter-spacing: -0.025em; }
    .property-feature .property-desc { font-size: 17px; margin-top: 18px; }
    .property-feature .property-desc + .property-desc { margin-top: 12px; line-height: 1.6; max-width: 48ch; }
    .feature-note { font-size: 15px; font-weight: 600; color: var(--steel); }
    .property-empty { padding: 28px 0; color: var(--steel); }

    /* ANNOUNCEMENTS */

    /* PORTAL */
    .portal-split { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 8vw, 128px); align-items: start; }
    .portal-intro { position: sticky; top: 128px; }
    .portal-intro p { margin-top: 28px; font-size: 18px; line-height: 1.6; color: rgba(255, 255, 255, 0.86); max-width: 40ch; }
    .portal-list { list-style: none; border-top: 1px solid rgba(255, 255, 255, 0.3); }
    .portal-list li { border-bottom: 1px solid rgba(255, 255, 255, 0.3); }
    .portal-link { display: block; padding: 40px 0; text-decoration: none; color: inherit; }
    .portal-name { display: block; font-family: var(--font-display); font-size: clamp(28px, 2.8vw, 42px); line-height: 1.1; letter-spacing: -0.02em; text-decoration: underline transparent 1px; text-underline-offset: 7px; transition: text-decoration-color 0.2s ease; }
    .portal-desc { display: block; margin-top: 10px; font-size: 17px; color: rgba(255, 255, 255, 0.8); }

    /* VISION */
    .vision-band { position: relative; padding-top: clamp(72px, 9vw, 144px); text-align: center; }
    .vision-text { position: relative; z-index: 1; }
    .vision-photo { display: block; width: 100%; height: auto; aspect-ratio: 1896 / 1000; object-fit: cover; margin-top: clamp(56px, 6vw, 96px); }
    .vision-quote { max-width: 30em; margin: 0 auto; font-family: var(--font-display); font-size: clamp(27px, 2.9vw, 46px); line-height: 1.2; letter-spacing: -0.02em; text-wrap: balance; }
    .vision-source { margin-top: 28px; font-size: 16px; color: var(--steel); }

    /* DEPARTMENTS & FOCUS AREAS */
    .two-col-tables { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 8vw, 128px); align-items: start; }
    .feature-comparison-table { border-top: 1px solid #cdc1ab; }
    .feature-comparison-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 0; border-bottom: 1px solid #cdc1ab; text-decoration: none; color: var(--ink); font-size: 18px; }
    a.feature-comparison-row > span:first-child { text-decoration: underline transparent 1px; text-underline-offset: 5px; transition: text-decoration-color 0.2s ease; }
    .row-meta { font-size: 15px; color: var(--steel); white-space: nowrap; }

    /* CLOSING CALL */
    .join-band { position: relative; isolation: isolate; overflow: hidden; display: flex; align-items: center; min-height: min(900px, 62vw); padding: clamp(72px, 9vw, 144px) 0; border-bottom: 1px solid rgba(255, 255, 255, 0.2); }
    .join-inner { width: 100%; }
    .join-inner > div { max-width: 560px; }
    .join-inner p { margin-top: 28px; font-size: 18px; line-height: 1.6; color: rgba(255, 255, 255, 0.86); max-width: 38ch; }
    .join-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 36px; }
    .join-actions .btn { min-height: 48px; padding: 12px 26px; font-size: 16px; }
    .join-net { position: absolute; z-index: -1; right: 0; top: 0; width: 66%; height: 100%; -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 30%); mask-image: linear-gradient(90deg, transparent 0%, #000 30%); }

    /* MOTION: content is fully visible without JavaScript or with reduced motion */
    .cut { display: inline-block; overflow: hidden; vertical-align: bottom; padding: 0.12em 0 0.16em; margin: -0.12em 0 -0.16em; }
    .cut > span { display: inline-block; }

    @media (prefers-reduced-motion: no-preference) {
      .cut > span { animation: cut-rise 0.85s cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: calc(0.12s + var(--i) * 0.09s); }
      .hero-subtitle, .hero-band .hero-cta-row { animation: soft-in 0.7s ease-out both; }
      .hero-subtitle { animation-delay: 0.6s; }
      .hero-band .hero-cta-row { animation-delay: 0.78s; }
      .reveal-wait { opacity: 0; transform: translateY(28px); }
      .reveal-in { transition: opacity 0.7s ease-out, transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1); }
      @keyframes cut-rise { from { transform: translateY(115%); } to { transform: none; } }
      @keyframes soft-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    }

    @media (max-width: 1024px) {
      .portal-intro { position: static; }
      .count-grid, .job-grid, .portal-split, .two-col-tables { grid-template-columns: 1fr; }
      .job-grid .property-row, .job-grid .property-feature { grid-column: 1; grid-row: auto; }
      .join-band { display: block; min-height: 0; padding-bottom: 0; }
      .join-net { position: static; display: block; width: 100%; height: 300px; margin-top: 16px; -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 40%); mask-image: linear-gradient(180deg, transparent 0%, #000 40%); }
    }

    @media (max-width: 768px) {
      .vision-photo { aspect-ratio: 4 / 5; }
      .hero-band { padding: calc(var(--head-h, 200px) + 40px) 0 104px; }
      .hero-atmospheric-scrim { background: linear-gradient(0deg, rgba(8, 16, 28, 0.88) 0%, rgba(8, 16, 28, 0.5) 60%, rgba(8, 16, 28, 0.75) 100%); }
      .hero-cta-row .btn, .join-actions, .join-actions .btn { width: 100%; }
      .property-row { flex-direction: column; align-items: flex-start; gap: 12px; }
      .property-tags { justify-content: flex-start; }
      .portal-link { padding: 28px 0; }
    }
  `;
}

const VISION_TEXT = "1453'ten bugüne uzanan köklü akademik mirasımızı, veriye dayalı bir bakışla buluşturarak mezunlarımız ve öğrencilerimiz arasında kalıcı bir köprü kuruyoruz.";

// Pages that need an account are offered to members; a visitor is offered registration instead
const heroActions = () => `
                <div class="hero-cta-row">
                  <a href="/job-postings" class="btn btn-gold">İlanları İncele</a>
                  ${getCurrentUser()
                    ? `<a href="/users" class="btn btn-on-dark">Mezun Ağı</a>
                  <a href="/applications" class="btn btn-secondary-dark">Başvurular</a>`
                    : '<a href="/register" class="btn btn-on-dark">Kayıt Ol</a>'}
                </div>`;

function renderVideoHero() {
  return `
          <!-- HERO BAND WITH FULL-BLEED SILENT BEYAZIT VIDEO -->
          <section class="hero-band">
            <div class="hero-video-wrapper">
              <video
                id="heroGateVideo"
                class="hero-bg-video"
                autoplay
                muted
                loop
                playsinline
                webkit-playsinline
                preload="metadata"
                poster="/images/kampus_poster.jpg?v=2"
                onended="this.currentTime = 0; this.play();"
                aria-label="İstanbul Üniversitesi Beyazıt kampüsü tanıtım videosu">
                <source src="/videos/kampus.mp4?v=2" type="video/mp4">
              </video>
              <div class="hero-atmospheric-scrim"></div>
            </div>

            <div class="container">
              <div class="hero-inner">
                <h1 class="hero-display">
                  ${'Mezun, öğrenci ve kariyer köprüsü.'.split(' ').map((w, i) => `<span class="cut"><span style="--i:${i}">${w}</span></span>`).join(' ')}
                </h1>
                <p class="hero-subtitle">
                  Türkiye'nin ilk üniversitesinde bilişim ve yönetim vizyonunu geleceğe taşıyoruz. İlanlar, başvurular ve akademik ağ tek platformda.
                </p>
                ${heroActions()}
              </div>
            </div>
          </section>`;
}

const HomeView = {
  renderHomePage({ users = [], jobPostings = [], applications = [], departments = [], announcements = [] } = {}) {
    const totalUsers = users.length;
    const totalJobs = jobPostings.length;
    const totalApps = applications.length;
    const totalDepts = departments.length;

    const alumniCount = users.filter(u => (u.role || '').toLowerCase() === 'alumni').length;
    const studentCount = users.filter(u => (u.role || '').toLowerCase() === 'student').length;
    const activeJobs = jobPostings.filter(j => j.is_active !== false);
    const displayJobs = (activeJobs.length > 0 ? activeJobs : jobPostings).slice(0, 5);

    const jobRowsHtml = displayJobs.length > 0
      ? displayJobs.map((job, index) => {
          const jobType = escapeHtml(job.job_type || 'Full-time');
          const filterKey = jobType.toLowerCase();
          const featured = index === 0;
          const text = String(job.description || '');
          const summary = text.length > 150 ? `${text.slice(0, 147).trimEnd()}...` : text;
          return `
            <a href="/job-postings/${job.id}" class="property-row${featured ? ' property-feature' : ''}" data-job-type="${filterKey}">
              ${featured ? '<span class="feature-note">En yeni ilan</span>' : ''}
              <span class="property-left">
                <span class="property-title">${escapeHtml(job.title)}</span>
                <span class="property-desc">${escapeHtml(job.company)}, ${escapeHtml(job.location || 'İstanbul')}</span>
                ${featured && summary ? `<span class="property-desc">${escapeHtml(summary)}</span>` : ''}
              </span>
              <span class="property-tags">
                <span class="badge-type">${jobType}</span>
                ${job.department_code ? `<span class="badge-tag">${escapeHtml(job.department_code)}</span>` : ''}
              </span>
            </a>
          `;
        }).join('')
      : `
        <div class="property-empty">
          Henüz aktif ilan bulunmamaktadır. <a href="/job-postings" class="section-link">Yeni ilan ekleyin</a>
        </div>
      `;

    // Pinned first, then newest; the same row as the announcements page
    const newsRowsHtml = [...announcements]
      .sort((a, b) => Number(Boolean(b.is_pinned || b.isPinned)) - Number(Boolean(a.is_pinned || a.isPinned)) || new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt))
      .slice(0, 3)
      .map(a => announcementRow(a))
      .join('');

    // Closing band: visitors are invited to join, admins get the admin panel, other members see nothing
    const viewer = getCurrentUser();
    const joinHtml = viewer
      ? (isAdmin(viewer)
        ? `<h2 class="heading-2">Yönetim paneli</h2>
                <p>Kullanıcıları, ilanları ve duyuruları yönetim panelinden düzenleyin.</p>
                <div class="join-actions"><a href="/admin" class="btn btn-gold">Panele git</a></div>`
        : '')
      : `<h2 class="heading-2">Ağın parçası olun</h2>
                <p>Öğrenci, mezun veya akademisyen olarak kaydolun; ilanlara başvurun ve mezunlarla bağlantı kurun.</p>
                <div class="join-actions">
                  <a href="/register" class="btn btn-gold">Kayıt Ol</a>
                  <a href="/login" class="btn btn-secondary-dark">Giriş Yap</a>
                </div>`;

    const deptRowsHtml = departments.length > 0
      ? departments.map(d => `
          <a href="/departments/${d.id}/job-postings" class="feature-comparison-row">
            <span>${escapeHtml(d.name)}</span>
            <span class="row-meta">${d.jobPostingsCount || 0} ilan</span>
          </a>
        `).join('')
      : `
        <a href="/departments" class="feature-comparison-row">
          <span>Yönetim Bilişim Sistemleri</span>
          <span class="row-meta">Bölümler</span>
        </a>
      `;

    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>İstanbul Üniversitesi YBS — Mezun ve Kariyer Bilgi Sistemi</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${getHomeSpecificStyles()}
          ${getAnnouncementRowStyles()}
          .band-sand .an-list, .band-sand .an-row { border-color: #cdc1ab; }
        </style>
      </head>
      <body>
        <script>
          document.body.classList.add('nav-over');
        </script>
        ${MintlifyTheme.renderHeader('home')}

        <main class="page-main">
          ${renderVideoHero()}

          <!-- LIVE COUNTS -->
          <section class="section-band band-night" id="portal-sayilari" aria-label="Portal sayıları">
            <div class="container count-grid">
              <a href="/users" class="count-lead">
                <span class="count-num" data-count="${totalUsers}">${totalUsers}</span>
                <span class="count-label">Kayıtlı kullanıcı (${alumniCount} mezun, ${studentCount} öğrenci)</span>
              </a>
              <ul class="count-rows">
                <li><a href="/job-postings"><span>İş ve staj ilanı</span><span class="count-num" data-count="${totalJobs}">${totalJobs}</span></a></li>
                <li><a href="/applications"><span>Başvuru</span><span class="count-num" data-count="${totalApps}">${totalApps}</span></a></li>
                <li><a href="/departments"><span>Akademik bölüm</span><span class="count-num" data-count="${totalDepts}">${totalDepts}</span></a></li>
              </ul>
            </div>
          </section>

          <!-- JOB FEED -->
          <section class="section-band">
            <div class="container">
              <div class="section-head">
                <h2 class="heading-2">Son açılan ilanlar</h2>
                <a href="/job-postings" class="section-link">Tüm ilanları gör</a>
              </div>
              <div class="pill-tabs-row" role="group" aria-label="İlan türü filtresi">
                <button type="button" class="pill-tab active" data-filter="all" aria-pressed="true">Tümü (${displayJobs.length})</button>
                <button type="button" class="pill-tab" data-filter="full-time" aria-pressed="false">Tam zamanlı</button>
                <button type="button" class="pill-tab" data-filter="internship" aria-pressed="false">Staj</button>
                <button type="button" class="pill-tab" data-filter="remote" aria-pressed="false">Uzaktan</button>
              </div>
              <div class="property-list job-grid" id="mintlifyJobFeed">
                ${jobRowsHtml}
              </div>
              <p class="property-empty" id="jobFeedEmpty" hidden>Bu türde yeni ilan yok. Tüm ilanlar sayfasına bakabilirsiniz.</p>
            </div>
          </section>

          <!-- LATEST ANNOUNCEMENTS -->
          <section class="section-band band-sand">
            <div class="container">
              <div class="section-head">
                <h2 class="heading-2">Duyurular</h2>
                <a href="/announcements" class="section-link">Tüm duyuruları gör</a>
              </div>
              ${newsRowsHtml ? `<ul class="an-list">${newsRowsHtml}
              </ul>` : '<p class="property-empty">Henüz duyuru yok.</p>'}
            </div>
          </section>

          <!-- PORTAL SECTIONS -->
          <section class="section-band band-night">
            <div class="container portal-split">
              <div class="portal-intro">
                <h2 class="heading-2">Mezuniyetten sonra da aynı çatı altında</h2>
                <p>İlanları takip edin, başvurunuzun durumunu görün, mezunlara ulaşın ve bölüm duyurularını okuyun.</p>
              </div>
              <ul class="portal-list">
                <li><a href="/applications" class="portal-link">
                  <span class="portal-name">Başvuru takibi</span>
                  <span class="portal-desc">Ön yazılar ve değerlendirme durumları.</span>
                </a></li>
                <li><a href="/users" class="portal-link">
                  <span class="portal-name">Mezun ve öğrenci ağı</span>
                  <span class="portal-desc">Mezun, öğrenci ve akademisyen profilleri.</span>
                </a></li>
                <li><a href="/departments" class="portal-link">
                  <span class="portal-name">Bölümler</span>
                  <span class="portal-desc">Bölümler ve bölümlere yönelik ilanlar.</span>
                </a></li>
                <li><a href="/announcements" class="portal-link">
                  <span class="portal-name">Duyurular ve etkinlikler</span>
                  <span class="portal-desc">Kariyer günleri, mezun buluşmaları ve bölüm duyuruları.</span>
                </a></li>
              </ul>
            </div>
          </section>

          <!-- VISION -->
          <section class="vision-band">
            <div class="container vision-text">
              <blockquote class="vision-quote">${VISION_TEXT}</blockquote>
              <p class="vision-source">İstanbul Üniversitesi İktisat Fakültesi, Yönetim Bilişim Sistemleri Bölümü</p>
            </div>
            <img class="vision-photo" src="/images/portal/kule-genis.webp" width="2880" height="1519" alt="Mavi gökyüzü önünde Beyazıt Kulesi" loading="lazy">
          </section>

          <!-- DEPARTMENTS & ACADEMIC FOCUS -->
          <section class="section-band band-sand">
            <div class="container two-col-tables">
              <div>
                <h2 class="heading-3">Bölümler</h2>
                <div class="feature-comparison-table">
                  ${deptRowsHtml}
                </div>
              </div>
              <div>
                <h2 class="heading-3">YBS odak alanları</h2>
                <div class="feature-comparison-table">
                  <div class="feature-comparison-row">Veri Bilimi ve İş Zekası</div>
                  <div class="feature-comparison-row">Kurumsal Yazılım ve Web Geliştirme</div>
                  <div class="feature-comparison-row">Siber Güvenlik ve BT Yönetişimi</div>
                  <div class="feature-comparison-row">Yapay Zeka ve Süreç Otomasyonu</div>
                </div>
              </div>
            </div>
          </section>

          ${joinHtml ? `<!-- CLOSING CALL -->
          <section class="join-band band-night">
            <div class="container join-inner">
              <div>
                ${joinHtml}
              </div>
            </div>
            <canvas class="join-net" aria-hidden="true"></canvas>
          </section>` : ''}
        </main>

        ${MintlifyTheme.renderFooter()}

        <!-- SILENT HERO VIDEO OPTIMIZATIONS + JOB FEED FILTER -->
        <script>
          (function() {
            const video = document.getElementById('heroGateVideo');
            if (video) {
              video.muted = true;
              video.volume = 0;

              if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver(function(entries) {
                  entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                      if (video.paused) video.play().catch(function() {});
                    } else {
                      if (!video.paused) video.pause();
                    }
                  });
                }, { threshold: 0.15 });
                observer.observe(video);
              }

              video.addEventListener('ended', function() {
                video.currentTime = 0;
                video.play().catch(function() {});
              });

              const playPromise = video.play();
              if (playPromise !== undefined) {
                playPromise.catch(function() {
                  video.muted = true;
                  video.play().catch(function() {});
                });
              }
            }

            // Header sits over the video until the page scrolls
            function measureHead() {
              const head = document.querySelector('.promo-banner').offsetHeight + document.querySelector('.top-nav').offsetHeight;
              document.documentElement.style.setProperty('--head-h', head + 'px');
            }
            function headState() {
              document.body.classList.toggle('nav-over', window.scrollY < 40);
            }
            measureHead();
            window.addEventListener('resize', measureHead);
            window.addEventListener('scroll', headState, { passive: true });
            headState();

            // The video's own "İstanbul Üniversitesi" title shot (about 11.3-14.3 s) is skipped:
            // the clip cuts from the arch shot straight to the tower, without darkening the hero
            if (video) {
              const SKIP_FROM = 10.9, SKIP_TO = 14.6;
              const skipTitle = function() {
                const t = video.currentTime;
                if (t >= SKIP_FROM && t < SKIP_TO) video.currentTime = SKIP_TO;
              };
              // Frame callbacks catch the cut on time; timeupdate is the fallback for older browsers
              video.addEventListener('timeupdate', skipTitle);
              if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
                const onFrame = function() { skipTitle(); video.requestVideoFrameCallback(onFrame); };
                video.requestVideoFrameCallback(onFrame);
              }
            }

            const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            // Segmented filter: the thumb slides to the active tab
            const tabRow = document.querySelector('.pill-tabs-row');
            const thumb = document.createElement('span');
            thumb.className = 'pill-thumb';
            thumb.setAttribute('aria-hidden', 'true');
            tabRow.prepend(thumb);
            tabRow.classList.add('has-thumb');
            function placeThumb() {
              const a = tabRow.querySelector('.pill-tab.active');
              thumb.style.width = a.offsetWidth + 'px';
              thumb.style.height = a.offsetHeight + 'px';
              thumb.style.transform = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)';
            }
            placeThumb();
            new ResizeObserver(placeThumb).observe(tabRow);

            if (motionOk && 'IntersectionObserver' in window) {
              // Counters run once when they come into view
              const counters = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                  if (!entry.isIntersecting) return;
                  counters.unobserve(entry.target);
                  const el = entry.target;
                  const end = Number(el.dataset.count) || 0;
                  const started = performance.now();
                  (function tick(now) {
                    const t = Math.min(1, Math.max(0, (now - started) / 1100));
                    el.textContent = String(Math.round(end * (1 - Math.pow(1 - t, 3))));
                    if (t < 1) requestAnimationFrame(tick);
                  })(started);
                });
              }, { threshold: 0.4 });
              document.querySelectorAll('[data-count]').forEach(function(el) { counters.observe(el); });

              // Sections below the fold come into focus on scroll
              const reveals = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                  if (!entry.isIntersecting) return;
                  reveals.unobserve(entry.target);
                  entry.target.classList.add('reveal-in');
                  entry.target.classList.remove('reveal-wait');
                });
              }, { threshold: 0.08 });
              document.querySelectorAll('.section-head, .property-list, .an-row, .portal-intro, .portal-list > li, .two-col-tables > div, .join-inner').forEach(function(el) {
                if (el.getBoundingClientRect().top < window.innerHeight) return;
                el.classList.add('reveal-wait');
                reveals.observe(el);
              });
            }

            const tabs = document.querySelectorAll('.pill-tab');
            const rows = document.querySelectorAll('#mintlifyJobFeed .property-row');
            tabs.forEach(function(tab) {
              tab.addEventListener('click', function() {
                tabs.forEach(function(t) { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
                tab.classList.add('active');
                tab.setAttribute('aria-pressed', 'true');
                placeThumb();
                const filter = tab.getAttribute('data-filter');
                let shown = 0;
                rows.forEach(function(row) {
                  const type = row.getAttribute('data-job-type') || '';
                  const match = filter === 'all' || type.indexOf(filter) !== -1;
                  row.style.display = match ? 'flex' : 'none';
                  if (match) {
                    if (motionOk) row.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: shown * 45, easing: 'ease-out', fill: 'backwards' });
                    shown += 1;
                  }
                });
                const feature = document.querySelector('.property-feature');
                document.getElementById('mintlifyJobFeed').classList.toggle('no-feature', !feature || feature.style.display === 'none');
                document.getElementById('jobFeedEmpty').hidden = shown > 0 || rows.length === 0;
              });
            });
          })();

          // Closing band: gold member network that assembles into "YBS"; every few seconds a member flies in
          (function() {
            const canvas = document.querySelector('.join-net');
            if (!canvas) return;
            const band = canvas.closest('.join-band');
            const ctx = canvas.getContext('2d');
            const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const GOLD = '201, 162, 75';
            const JOIN_EVERY = 2200;
            const LETTER_NODES = 300;
            const DRIFT_NODES = 26;
            let w = 0, h = 0, step = 10, reach = 18, nodes = [], visible = false, running = false, last = 0, nextJoin = 0, pointer = null;
            function rand(a, b) { return a + Math.random() * (b - a); }
            function edgePoint() {
              const side = Math.floor(Math.random() * 4);
              return side === 0 ? { x: -20, y: rand(0, h) } : side === 1 ? { x: w + 20, y: rand(0, h) } : side === 2 ? { x: rand(0, w), y: -20 } : { x: rand(0, w), y: h + 20 };
            }
            // Sample the letters: fill "YBS" on a hidden canvas and keep grid points that land on ink
            function letterPoints() {
              const stacked = getComputedStyle(canvas).position === 'static';
              const boxW = stacked ? w * 0.86 : Math.min(w * 0.6, h * 1.4);
              const off = document.createElement('canvas');
              off.width = Math.ceil(w);
              off.height = Math.ceil(h);
              const o = off.getContext('2d');
              const family = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'Georgia, serif';
              let size = 100;
              o.font = '700 ' + size + 'px ' + family;
              size = Math.min(size * boxW / o.measureText('YBS').width, h * 0.62);
              o.font = '700 ' + size + 'px ' + family;
              o.textAlign = 'center';
              o.textBaseline = 'middle';
              o.fillStyle = '#000';
              o.fillText('YBS', stacked ? w / 2 : w * 0.6, h / 2);
              const data = o.getImageData(0, 0, off.width, off.height).data;
              let ink = 0;
              for (let i = 3; i < data.length; i += 16) if (data[i] > 128) ink += 4;
              step = Math.max(5, Math.sqrt(ink / LETTER_NODES));
              reach = step * 1.9;
              const points = [];
              for (let y = step / 2; y < off.height; y += step) {
                for (let x = step / 2; x < off.width; x += step) {
                  const jx = x + rand(-0.3, 0.3) * step;
                  const jy = y + rand(-0.3, 0.3) * step;
                  const at = (Math.round(jy) * off.width + Math.round(jx)) * 4 + 3;
                  if (data[at] > 128) points.push({ x: jx, y: jy });
                }
              }
              return points;
            }
            function build(scatter) {
              const ratio = Math.min(window.devicePixelRatio || 1, 2);
              w = canvas.clientWidth;
              h = canvas.clientHeight;
              canvas.width = Math.round(w * ratio);
              canvas.height = Math.round(h * ratio);
              ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
              nodes = letterPoints().map(function(home) {
                const start = scatter ? { x: rand(0, w), y: rand(0, h) } : home;
                return { hx: home.x, hy: home.y, x: start.x, y: start.y, r: rand(1.1, 2.2), phase: rand(0, 6.3), born: -1e9 };
              });
              for (let i = 0; i < DRIFT_NODES; i += 1) {
                nodes.push({ drift: true, x: rand(0, w), y: rand(0, h), vx: rand(-0.16, 0.16), vy: rand(-0.16, 0.16), r: rand(0.9, 1.6), born: -1e9 });
              }
            }
            function move(now, dt) {
              nodes.forEach(function(n) {
                if (n.drift) {
                  n.x += n.vx * dt;
                  n.y += n.vy * dt;
                  if (n.x < 0 || n.x > w) n.vx *= -1;
                  if (n.y < 0 || n.y > h) n.vy *= -1;
                } else {
                  const tx = n.hx + Math.sin(now / 1400 + n.phase) * step * 0.22;
                  const ty = n.hy + Math.cos(now / 1700 + n.phase) * step * 0.22;
                  n.x += (tx - n.x) * Math.min(1, 0.045 * dt);
                  n.y += (ty - n.y) * Math.min(1, 0.045 * dt);
                }
                if (pointer) {
                  const dx = n.x - pointer.x;
                  const dy = n.y - pointer.y;
                  const d = Math.hypot(dx, dy) || 1;
                  if (d < 80) {
                    n.x += (dx / d) * (80 - d) * 0.12 * dt;
                    n.y += (dy / d) * (80 - d) * 0.12 * dt;
                  }
                }
              });
            }
            function draw(now) {
              ctx.clearRect(0, 0, w, h);
              nodes.forEach(function(n) { n.young = Math.max(0, 1 - (now - n.born) / 2600); });
              ctx.lineWidth = 1;
              for (let i = 0; i < nodes.length; i += 1) {
                const a = nodes[i];
                for (let j = i + 1; j < nodes.length; j += 1) {
                  const b = nodes[j];
                  const span = a.drift || b.drift ? reach * 3 : reach;
                  const d = Math.hypot(a.x - b.x, a.y - b.y);
                  if (d > span) continue;
                  const alpha = (1 - d / span) * (a.drift || b.drift ? 0.22 : 0.7) * (1 + 1.4 * Math.max(a.young, b.young));
                  ctx.strokeStyle = 'rgba(' + GOLD + ',' + alpha.toFixed(3) + ')';
                  ctx.beginPath();
                  ctx.moveTo(a.x, a.y);
                  ctx.lineTo(b.x, b.y);
                  ctx.stroke();
                }
              }
              nodes.forEach(function(n) {
                ctx.fillStyle = 'rgba(' + GOLD + ',' + (n.drift ? 0.5 : 0.9) + ')';
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r + n.young * 1.4, 0, Math.PI * 2);
                ctx.fill();
                if (n.young > 0) {
                  ctx.strokeStyle = 'rgba(' + GOLD + ',' + (n.young * 0.7).toFixed(3) + ')';
                  ctx.beginPath();
                  ctx.arc(n.x, n.y, n.r + (1 - n.young) * 22, 0, Math.PI * 2);
                  ctx.stroke();
                }
              });
            }
            function tick(now) {
              if (!visible) { running = false; return; }
              const dt = last ? Math.min(3, (now - last) / 16.7) : 1;
              last = now;
              if (now > nextJoin) {
                const n = nodes[Math.floor(Math.random() * (nodes.length - DRIFT_NODES))];
                if (n) { const from = edgePoint(); n.x = from.x; n.y = from.y; n.born = now; }
                nextJoin = now + JOIN_EVERY;
              }
              move(now, dt);
              draw(now);
              requestAnimationFrame(tick);
            }
            function start() {
              if (still || running || !visible) return;
              running = true;
              last = 0;
              nextJoin = performance.now() + 2400;
              requestAnimationFrame(tick);
            }
            const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
            fontsReady.then(function() {
              build(!still);
              draw(performance.now());
              let resizeTimer = 0;
              window.addEventListener('resize', function() {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(function() { build(false); draw(performance.now()); }, 150);
              });
              if (still) return;
              band.addEventListener('pointermove', function(event) {
                const box = canvas.getBoundingClientRect();
                const x = event.clientX - box.left;
                const y = event.clientY - box.top;
                pointer = x >= 0 && y >= 0 && x <= box.width && y <= box.height ? { x: x, y: y } : null;
              });
              band.addEventListener('pointerleave', function() { pointer = null; });
              if ('IntersectionObserver' in window) {
                new IntersectionObserver(function(entries) {
                  visible = entries[0].isIntersecting;
                  start();
                }, { threshold: 0.25 }).observe(canvas);
              } else {
                visible = true;
                start();
              }
            });
          })();
        </script>
      </body>
      </html>
    `;
  },

  renderAboutPage() {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Hakkında — İÜ YBS Mezun ve Kariyer Portalı</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}

          .about-head { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: clamp(28px, 5vw, 96px); align-items: end; padding-top: clamp(44px, 5vw, 88px); padding-bottom: clamp(36px, 4vw, 64px); }
          .about-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(38px, 5.2vw, 84px); line-height: 1.02; letter-spacing: -0.035em; color: var(--ink); text-wrap: balance; }
          .about-lead { font-size: 18px; line-height: 1.6; color: var(--charcoal); }
          .about-photo { position: relative; }
          .about-photo img { display: block; width: 100%; height: clamp(280px, 58vh, 660px); object-fit: cover; object-position: 50% 56%; }
          .about-who { padding-top: clamp(52px, 6vw, 104px); padding-bottom: clamp(52px, 6vw, 104px); }
          .about-h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(30px, 3.2vw, 50px); line-height: 1.08; letter-spacing: -0.025em; color: var(--ink); }
          .about-rows { margin-top: 28px; border-top: 1px solid var(--ink); }
          .about-rows > div { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 6fr) 9em; gap: 8px 32px; align-items: baseline; padding: 26px 0; border-bottom: 1px solid var(--hairline); }
          .about-rows dt { font-family: var(--font-display); font-size: clamp(24px, 2vw, 32px); letter-spacing: -0.015em; color: var(--ink); }
          .about-rows dd { font-size: 17px; line-height: 1.6; color: var(--charcoal); max-width: 56ch; }
          .about-rows a { justify-self: end; font-size: 16px; color: var(--ink); text-underline-offset: 5px; }
          .about-place { background-color: var(--sand); }
          .about-place .container { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 28px 48px; align-items: end; padding-top: clamp(44px, 5vw, 80px); padding-bottom: clamp(44px, 5vw, 80px); }
          .about-place address { margin-top: 14px; font-style: normal; font-size: 18px; line-height: 1.6; color: var(--charcoal); }
          .about-actions { display: flex; gap: 12px; flex-wrap: wrap; }
          .about-actions .btn { min-height: 52px; padding: 14px 28px; font-size: 16px; }
          .about-place .btn-secondary { border-color: var(--field-line); }
          @media (max-width: 900px) {
            .about-head, .about-place .container, .about-rows > div { grid-template-columns: minmax(0, 1fr); }
            .about-rows a { justify-self: start; padding: 8px 0; }
          }
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('about')}

        <main class="page-main">
          <div class="container about-head">
            <h1 class="about-title">Bölümün mezunları, öğrencileri ve hocaları aynı yerde</h1>
            <p class="about-lead">Bu portal, İstanbul Üniversitesi İktisat Fakültesi Yönetim Bilişim Sistemleri Bölümü için hazırlandı. Amacı mezunlarla bağı korumak, öğrencilere iş ve staj yolunu açmak.</p>
          </div>

          <div class="about-photo">
            <img src="/images/portal/kutuphane.webp" alt="İstanbul Üniversitesi İktisat Fakültesi Kütüphanesi okuma salonu" width="2560" height="1537">
          </div>

          <section class="container about-who">
            <h2 class="about-h2">Portalı kimler kullanır</h2>
            <dl class="about-rows">
              <div><dt>Öğrenciler</dt><dd>İş ve staj ilanlarını inceler, portaldan başvurur, başvurunun durumunu takip eder.</dd><a href="/job-postings">İlanlara bak</a></div>
              <div><dt>Mezunlar</dt><dd>Çalıştıkları kurumdaki ilanları paylaşır, dönem arkadaşlarına ve öğrencilere ulaşır.</dd><a href="/users">Topluluğu aç</a></div>
              <div><dt>Akademik personel</dt><dd>Duyuruları yayımlar, bölüm öğrencilerinin ve mezunlarının yolunu izler.</dd><a href="/announcements">Duyuruları oku</a></div>
            </dl>
          </section>

          <section class="about-place">
            <div class="container">
              <div>
                <h2 class="about-h2">Beyazıt Yerleşkesi</h2>
                <address>T.C. İstanbul Üniversitesi İktisat Fakültesi<br>Yönetim Bilişim Sistemleri Bölümü<br>34452 Fatih / İstanbul</address>
              </div>
              <div class="about-actions">
                <a href="/register" class="btn btn-primary">Kayıt ol</a>
                <a href="/home" class="btn btn-secondary">Ana sayfa</a>
              </div>
            </div>
          </section>
        </main>

        ${MintlifyTheme.renderFooter()}
      </body>
      </html>
    `;
  }
};

module.exports = HomeView;
