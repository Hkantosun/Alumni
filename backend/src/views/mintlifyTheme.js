/**
 * MintlifyTheme - Centralized Design System Module
 * Implements brand.md (ivory ground, night navy, sparing gold) consistently across every page.
 */

const { getCurrentUser } = require('../utils/sessionAuth');
const { UTILITY_STYLES } = require('./utilityStyles');
const { renderBell, renderUserMenu } = require('./messagingShared');

// Portal logo (docs/logo/from_photo.py) beside the portal wordmark; dark grounds swap to the light file in CSS.
function brandLockup(sub, large = false) {
  return `<span class="brand-lockup${large ? ' brand-lockup-lg' : ''}">
                <img class="brand-mark" src="/images/iu-ybs-logo.png" width="640" height="584" alt="">
                <span class="brand-text"><span class="brand-name">YBS</span><span class="brand-sub">${sub}</span></span>
              </span>`;
}

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ROLE_DISPLAY_LABELS = {
  admin: 'Admin',
  academic_staff: 'Akademik',
  alumni: 'Mezun',
  student: 'Öğrenci',
  guest: 'Ziyaretçi'
};

function getNavItemsForUser(currentUser) {
  const role = currentUser && currentUser.role ? String(currentUser.role).toLowerCase() : 'guest';
  const userId = currentUser && currentUser.id ? currentUser.id : null;

  const byRole = {
    guest: [
      { key: 'home', label: 'Ana Sayfa', href: '/home' },
      { key: 'departments', label: 'Bölümler', href: '/departments' },
      { key: 'job-postings', label: 'İlanlar', href: '/job-postings' },
      { key: 'announcements', label: 'Duyurular', href: '/announcements' },
      { key: 'about', label: 'Hakkında', href: '/about' }
    ],
    student: [
      { key: 'home', label: 'Ana Sayfa', href: '/home' },
      { key: 'users', label: 'Topluluk', href: '/users' },
      { key: 'departments', label: 'Bölümler', href: '/departments' },
      { key: 'job-postings', label: 'İlanlar', href: '/job-postings' },
      { key: 'applications', label: 'Başvurularım', href: userId ? `/users/${userId}/applications` : '/applications' },
      { key: 'announcements', label: 'Duyurular', href: '/announcements' }
    ],
    alumni: [
      { key: 'home', label: 'Ana Sayfa', href: '/home' },
      { key: 'users', label: 'Topluluk', href: '/users' },
      { key: 'departments', label: 'Bölümler', href: '/departments' },
      { key: 'job-postings', label: 'İlanlar', href: '/job-postings' },
      { key: 'my-jobs', label: 'İlanlarım', href: userId ? `/users/${userId}/job-postings` : '/job-postings' },
      { key: 'announcements', label: 'Duyurular', href: '/announcements' }
    ],
    academic_staff: [
      { key: 'home', label: 'Ana Sayfa', href: '/home' },
      { key: 'users', label: 'Topluluk', href: '/users' },
      { key: 'departments', label: 'Bölümler', href: '/departments' },
      { key: 'job-postings', label: 'İlanlar', href: '/job-postings' },
      { key: 'applications', label: 'Başvurular', href: '/applications' },
      { key: 'announcements', label: 'Duyurular', href: '/announcements' }
    ],
    admin: [
      { key: 'home', label: 'Ana Sayfa', href: '/home' },
      { key: 'users', label: 'Topluluk', href: '/users' },
      { key: 'departments', label: 'Bölümler', href: '/departments' },
      { key: 'job-postings', label: 'İlanlar', href: '/job-postings' },
      { key: 'applications', label: 'Başvurular', href: '/applications' },
      { key: 'announcements', label: 'Duyurular', href: '/announcements' }
    ]
  };

  return byRole[role] || byRole.guest;
}

const MintlifyTheme = {
  escapeHtml,

  getBaseStyles() {
    return `
      @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400&family=Geist+Mono:wght@400;500&display=swap');

      :root {
        /* brand.md color tokens */
        --primary: #14202e;
        --on-primary: #ffffff;
        --brand-green: #1b3a5c;
        --brand-green-deep: #122842;
        --brand-green-soft: #e6edf4;
        --brand-gold: #c9a24b;
        --brand-tag: #2a5580;
        --brand-warn: #8f5a06;
        --brand-annotate: #12704d;
        --brand-error: #b3261e;
        --hero-dark-from: #0d1b2e;
        --hero-dark-to: #122842;
        --canvas: #f7f2e8;
        --sand: #efe7d8;
        --paper: #fffdf8;
        --canvas-dark: #0d1b2e;
        --surface: #efe7d8;
        --surface-soft: #f3ecdf;
        --surface-code: #1c1c1e;
        --hairline: #d9cfbd;
        --field-line: #8f8571;
        --hairline-soft: #e4dbca;
        --hairline-dark: #1f1f1f;
        --ink: #14202e;
        --charcoal: #1c1c1e;
        --slate: #3a3a3c;
        --steel: #56534d;
        --stone: #5e5b54;
        --muted: #5e5b54;
        --on-dark: #ffffff;
        --on-dark-muted: #b3b3b3;

        --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        --font-title: 'Cinzel', Georgia, serif;
        --font-display: 'Source Serif 4', Georgia, 'Times New Roman', serif;
        --font-mono: 'Geist Mono', 'SF Mono', Menlo, Consolas, monospace;
        --rounded-xs: 4px;
        --rounded-sm: 6px;
        --rounded-md: 8px;
        --rounded-lg: 12px;
        --rounded-xl: 16px;
        --rounded-xxl: 24px;
        --rounded-full: 9999px;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      html {
        scroll-behavior: smooth;
        background-color: var(--canvas);
        color: var(--ink);
      }

      body {
        font-family: var(--font-sans);
        background-color: var(--canvas);
        color: var(--charcoal);
        font-size: 16px;
        font-weight: 400;
        line-height: 1.50;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        overflow-x: hidden;
      }

      :focus-visible {
        outline: 2px solid var(--brand-green);
        outline-offset: 2px;
      }

      .promo-banner :focus-visible,
      .hero-band :focus-visible,
      .metrics-section :focus-visible {
        outline-color: #ffffff;
      }

      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        * { transition: none !important; }
      }

      .page-main {
        flex: 1;
      }

      .container {
        max-width: 1440px;
        margin: 0 auto;
        padding: 0 clamp(18px, 5vw, 80px);
      }

      .page-container {
        width: 100%;
        max-width: 1440px;
        margin: 56px auto 112px;
        padding: 0 clamp(18px, 5vw, 80px);
      }

      /* TOP PROMO BANNER */
      .promo-banner {
        background-color: var(--canvas-dark);
        color: var(--on-dark);
        font-size: 13px;
        font-weight: 500;
        padding: 10px 16px;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .promo-pill {
        background-color: var(--brand-green);
        color: #ffffff;
        font-size: 11px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: var(--rounded-full);
        letter-spacing: 0.4px;
        text-transform: uppercase;
      }

      .promo-banner a {
        color: var(--brand-green-soft);
        text-decoration: none;
        font-weight: 500;
      }

      /* TOP NAVIGATION (Marketing sticky white bar) */
      .top-nav {
        position: sticky;
        top: 0;
        z-index: 1000;
        height: 64px;
        background-color: rgba(247, 242, 232, 0.94);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border-bottom: 1px solid var(--hairline-soft);
      }

      .top-nav-inner {
        max-width: 1440px;
        height: 100%;
        margin: 0 auto;
        padding: 0 clamp(18px, 5vw, 80px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      }

      .nav-left {
        display: flex;
        align-items: center;
        gap: 24px;
        min-width: 0;
        flex: 1 1 auto;
      }

      .brand-wordmark {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;
        color: var(--ink);
        font-size: 16px;
        font-weight: 600;
        letter-spacing: -0.3px;
        flex-shrink: 0;
        white-space: nowrap;
      }

      .brand-lockup { display: inline-flex; align-items: center; gap: 10px; }
      .brand-mark { width: auto; height: 48px; flex: none; display: block; }
      .footer-region .brand-mark, .nav-over .brand-mark { content: url('/images/iu-ybs-logo-acik.png'); }
      .brand-text { display: flex; align-items: center; gap: 10px; }
      .brand-name { font-family: var(--font-title); font-size: 22px; font-weight: 700; letter-spacing: 0.02em; line-height: 1; }
      .brand-sub { border-left: 1px solid currentColor; padding-left: 10px; font-size: 11px; font-weight: 500; letter-spacing: 0; line-height: 1.3; }
      .brand-lockup-lg { gap: 18px; }
      .brand-lockup-lg .brand-mark { height: 104px; }
      .brand-lockup-lg .brand-text { flex-direction: column; align-items: flex-start; gap: 8px; }
      .brand-lockup-lg .brand-name { font-size: 40px; }
      .brand-lockup-lg .brand-sub { border: 0; padding: 0; font-size: 14px; }

      .nav-links {
        display: flex;
        align-items: center;
        gap: 16px;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
      }

      .nav-links::-webkit-scrollbar {
        display: none;
      }

      .nav-link {
        color: var(--steel);
        text-decoration: none;
        font-size: 14px;
        font-weight: 400;
        line-height: 1.50;
        transition: color 0.15s ease;
        white-space: nowrap;
      }

      .nav-link:hover,
      .nav-link.active {
        color: var(--ink);
      }

      .nav-link.active {
        font-weight: 500;
        position: relative;
      }

      .nav-link.active::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: -6px;
        height: 2px;
        background-color: var(--brand-green);
        border-radius: var(--rounded-full);
      }

      .nav-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      .nav-toggle, .nav-mobile-auth, .nav-mobile-only { display: none; }

      .nav-actions .btn {
        padding: 7px 14px;
        min-height: 34px;
        font-size: 13px;
      }

      .nav-user-pill {
        max-width: 190px;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* BUTTONS */
      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        font-family: var(--font-sans);
        font-size: 14px;
        font-weight: 500;
        line-height: 1.30;
        padding: 10px 20px;
        min-height: 38px;
        border-radius: var(--rounded-md);
        text-decoration: none;
        cursor: pointer;
        border: 1px solid transparent;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        white-space: nowrap;
      }

      .btn-sm {
        padding: 6px 12px;
        min-height: 30px;
        font-size: 13px;
      }

      .btn-primary {
        background-color: var(--primary);
        color: var(--on-primary);
      }

      .btn-primary:hover,
      .btn-primary:active {
        background-color: var(--charcoal);
      }

      .btn-accent-green {
        background-color: var(--brand-green);
        color: #ffffff;
        font-weight: 600;
      }

      .btn-accent-green:hover {
        background-color: var(--brand-green-deep);
      }

      .btn-on-dark {
        background-color: var(--on-dark);
        color: var(--primary);
        font-weight: 500;
      }

      .btn-on-dark:hover {
        background-color: var(--surface);
      }

      .btn-secondary {
        background-color: transparent;
        color: var(--ink);
        border-color: var(--hairline);
      }

      .btn-secondary:hover {
        background-color: var(--surface);
      }

      .btn-secondary-dark {
        background-color: rgba(255, 255, 255, 0.12);
        color: var(--on-dark);
        border-color: rgba(255, 255, 255, 0.28);
        backdrop-filter: blur(8px);
      }

      .btn-secondary-dark:hover {
        background-color: rgba(255, 255, 255, 0.22);
      }

      .btn-ghost {
        background-color: transparent;
        color: var(--ink);
        border-radius: var(--rounded-md);
        padding: 8px 12px;
      }

      .btn-ghost:hover {
        background-color: var(--surface);
      }

      .btn-warn {
        background-color: transparent;
        color: var(--ink);
        border-color: var(--hairline);
      }

      .btn-warn:hover {
        background-color: var(--surface);
      }

      .btn-danger {
        background-color: transparent;
        color: var(--brand-error);
        border-color: rgba(179, 38, 30, 0.35);
      }

      .btn-danger:hover {
        background-color: rgba(179, 38, 30, 0.08);
      }

      .btn-nested {
        background-color: transparent;
        color: var(--brand-tag);
        border-color: var(--hairline);
      }

      .btn-nested:hover {
        background-color: var(--surface);
      }

      /* TYPOGRAPHY HELPERS */
      .mint-dot {
        width: 8px;
        height: 8px;
        border-radius: var(--rounded-full);
        background-color: var(--brand-green);
        display: inline-block;
        flex-shrink: 0;
      }

      .section-kicker {
        display: block;
        font-size: 14px;
        font-weight: 500;
        color: var(--steel);
        margin-bottom: 8px;
      }

      .page-header-block {
        position: relative;
        isolation: isolate;
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 24px 48px;
        flex-wrap: wrap;
        margin-bottom: 0;
        padding: clamp(64px, 8vw, 128px) 0 clamp(40px, 4.5vw, 72px);
        color: #ffffff;
      }

      /* Full-width night band behind list page headers */
      .page-container:has(> .page-header-block) { margin-top: 0; }
      .page-header-block::before {
        content: '';
        position: absolute;
        z-index: -2;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 100vw;
        transform: translateX(-50%);
        background-color: var(--canvas-dark);
      }
      .page-header-block::after {
        content: '';
        position: absolute;
        z-index: -1;
        top: 0;
        bottom: 0;
        right: calc(50% - 50vw);
        width: min(58vw, 1100px);
        background: radial-gradient(circle, rgba(201, 162, 75, 0.8) 1.2px, transparent 1.7px) 0 0 / 24px 24px;
        opacity: 0.45;
        -webkit-mask-image: linear-gradient(90deg, transparent 4%, #000 60%);
        mask-image: linear-gradient(90deg, transparent 4%, #000 60%);
      }
      .page-header-block .page-title { color: #ffffff; }
      .page-header-block .page-subtitle { color: rgba(255, 255, 255, 0.86); }
      .page-header-block .btn { min-height: 46px; padding: 12px 22px; font-size: 15px; background-color: var(--brand-gold); border-color: var(--brand-gold); color: #14202e; }
      .page-header-block .btn:hover { background-color: #dcb964; }
      .page-header-block :focus-visible { outline-color: #ffffff; }

      .page-title {
        font-family: var(--font-display);
        font-size: clamp(36px, 4.8vw, 72px);
        font-weight: 400;
        line-height: 1.05;
        letter-spacing: -0.025em;
        color: var(--ink);
        text-wrap: balance;
      }

      .page-subtitle {
        font-size: 17px;
        line-height: 1.55;
        color: var(--steel);
        margin-top: 14px;
        max-width: 56ch;
      }

      /* CARDS & SURFACES */
      .card-base {
        padding: 0;
        margin: 0 0 56px;
      }

      .card-feature {
        background-color: var(--sand);
        border-radius: var(--rounded-lg);
        padding: clamp(20px, 3vw, 40px);
        margin-bottom: 56px;
      }

      .card-title-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding-bottom: 14px;
        margin-bottom: 18px;
        border-bottom: 1px solid var(--hairline-soft);
        flex-wrap: wrap;
      }

      .card-heading {
        font-family: var(--font-display);
        font-size: clamp(24px, 2.2vw, 32px);
        font-weight: 400;
        line-height: 1.15;
        color: var(--ink);
        letter-spacing: -0.015em;
      }

      /* ROUTE INFO / CALLOUT BANNER */
      .route-info {
        background-color: var(--sand);
        border-radius: var(--rounded-md);
        padding: 16px 20px;
        margin-bottom: 24px;
        font-size: 15px;
        color: var(--slate);
        line-height: 1.55;
      }

      /* BADGES & CODE */
      .code-inline {
        font-family: var(--font-mono);
        font-size: 12px;
        font-weight: 500;
        background-color: var(--surface);
        color: var(--charcoal);
        border: 1px solid var(--hairline);
        border-radius: var(--rounded-xs);
        padding: 2px 6px;
      }

      .badge-type {
        display: inline-block;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.4;
        background-color: var(--surface);
        color: var(--steel);
        border-radius: var(--rounded-sm);
        padding: 3px 9px;
      }

      .badge-tag {
        display: inline-block;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.4;
        background-color: rgba(27, 58, 92, 0.1);
        color: var(--brand-tag);
        border-radius: var(--rounded-sm);
        padding: 3px 9px;
      }

      .badge-green {
        display: inline-block;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.4;
        background-color: rgba(27, 58, 92, 0.1);
        color: var(--brand-green);
        border-radius: var(--rounded-sm);
        padding: 3px 9px;
      }

      .badge-warn {
        display: inline-block;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.4;
        background-color: rgba(143, 90, 6, 0.12);
        color: #7d4e04;
        border-radius: var(--rounded-sm);
        padding: 3px 9px;
      }

      .badge-error {
        display: inline-block;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.4;
        background-color: rgba(179, 38, 30, 0.1);
        color: #a3211a;
        border-radius: var(--rounded-sm);
        padding: 3px 9px;
      }

      /* STATS GRID */
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        border-bottom: 1px solid var(--hairline);
        margin-bottom: 56px;
      }

      .stat-card {
        padding: 32px 24px 32px 0;
        border-right: 1px solid var(--hairline);
      }

      .stat-card + .stat-card { padding-left: 24px; }

      .stat-card:last-child {
        border-right: none;
      }

      .stat-label {
        font-size: 15px;
        font-weight: 400;
        color: var(--steel);
      }

      .stat-value {
        font-family: var(--font-display);
        font-size: clamp(44px, 4.6vw, 68px);
        font-weight: 400;
        line-height: 1;
        color: var(--ink);
        letter-spacing: -0.03em;
        font-variant-numeric: lining-nums;
        margin-top: 10px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      /* FORMS & INPUTS (46px height, 8px radius, 2px solid #1b3a5c focus) */
      .form-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
      }

      .form-group {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .form-group label {
        font-size: 14px;
        font-weight: 500;
        color: var(--charcoal);
      }

      .form-group input,
      .form-group select,
      .form-group textarea,
      .search-input {
        font-family: var(--font-sans);
        background-color: var(--paper);
        color: var(--ink);
        border: 1px solid var(--field-line);
        border-radius: var(--rounded-md);
        padding: 8px 14px;
        font-size: 16px;
        transition: border-color 0.15s ease;
      }

      .form-group input,
      .form-group select,
      .search-input {
        height: 46px;
      }

      .form-group textarea {
        min-height: 96px;
        resize: vertical;
        padding: 10px 12px;
      }

      .form-group input:focus,
      .form-group select:focus,
      .form-group textarea:focus,
      .search-input:focus {
        outline: none;
        border: 2px solid var(--brand-green);
      }

      /* DATA TABLES (feature-comparison-table style) */
      .table-wrap {
        overflow-x: auto;
        border-top: 1px solid var(--ink);
      }

      table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
      }

      th {
        padding: 14px 20px 14px 0;
        font-size: 14px;
        font-weight: 500;
        color: var(--steel);
        border-bottom: 1px solid var(--hairline);
        white-space: nowrap;
      }

      td {
        padding: 20px 20px 20px 0;
        font-size: 15px;
        color: var(--charcoal);
        border-bottom: 1px solid var(--hairline);
        vertical-align: middle;
      }

      tr:last-child td {
        border-bottom: none;
      }

      td.action-cells { display: table-cell; white-space: nowrap; }
      td.action-cells > * { display: inline-flex; margin-right: 6px; }
      td.action-cells > :last-child { margin-right: 0; }
      td:last-child { padding-right: 0; }

      .action-cells {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }

      /* SEARCH / FILTER BAR */
      .filter-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 16px;
        flex-wrap: wrap;
      }

      .search-input {
        min-width: 280px;
        flex: 1;
      }

      /* SIGN-IN PAGES: form left, Beyazıt Tower right */
      .auth-main { display: grid; grid-template-columns: minmax(0, 1fr); }
      .auth-main > div { width: 100%; align-self: center; }
      @media (min-width: 1100px) {
        .auth-main { grid-template-columns: minmax(0, 1fr) 42%; }
        .auth-main::after {
          content: '';
          position: sticky;
          top: 64px;
          height: calc(100vh - 64px);
          background: url('/images/iu_beyazit_kulesi.webp') 51% 50% / cover no-repeat;
        }
      }

      /* FOOTER */
      .footer-region {
        background-color: var(--canvas-dark);
        color: #ffffff;
        padding: 72px 0 56px;
        margin-top: auto;
      }

      .footer-grid {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr;
        gap: 32px;
      }

      .footer-col-title {
        font-size: 14px;
        font-weight: 500;
        color: var(--brand-gold);
        margin-bottom: 14px;
      }

      .footer-region .brand-wordmark { color: #ffffff; }
      .footer-region :focus-visible { outline-color: #ffffff; }

      .footer-links-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .footer-link {
        color: rgba(255, 255, 255, 0.82);
        text-decoration: none;
        font-size: 14px;
        transition: color 0.15s ease;
      }

      .footer-link:hover {
        color: #ffffff;
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .footer-meta-note {
        margin-top: 20px;
        font-size: 14px;
        color: rgba(255, 255, 255, 0.75);
        line-height: 1.5;
      }

      @media (max-width: 1024px) {
        .stats-grid { grid-template-columns: repeat(2, 1fr); }
        .stat-card:nth-child(2) { border-right: none; }
        .stat-card:nth-child(1), .stat-card:nth-child(2) { border-bottom: 1px solid var(--hairline); }
        .footer-grid { grid-template-columns: 1fr 1fr; gap: 40px 32px; }
      }

      /* Phone and tablet header: one row (logo, account, menu button); the links open as a panel below */
      @media (max-width: 1024px) {
        .top-nav { height: 60px; padding: 0; }
        .top-nav-inner { flex-wrap: nowrap; gap: 10px; }
        .nav-left { flex: 1 1 auto; min-width: 0; }
        .nav-actions .nav-guest { display: none; }
        .nav-toggle {
          display: inline-flex; flex-direction: column; justify-content: center; gap: 5px;
          width: 44px; height: 44px; padding: 0 11px; margin-right: -8px;
          background: none; border: 0; color: inherit; cursor: pointer;
        }
        .nav-toggle span { display: block; height: 2px; border-radius: 2px; background-color: currentColor; transition: transform 0.2s ease, opacity 0.2s ease; }
        .top-nav.is-open .nav-toggle span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .top-nav.is-open .nav-toggle span:nth-child(2) { opacity: 0; }
        .top-nav.is-open .nav-toggle span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
        .nav-links {
          display: none;
          position: absolute; top: 100%; left: 0; right: 0;
          flex-direction: column; align-items: stretch; gap: 0;
          max-height: calc(100vh - 60px); overflow-y: auto;
          padding: 4px 18px 20px;
          background-color: var(--canvas, #f7f2e8);
          border-bottom: 1px solid var(--hairline);
          box-shadow: 0 16px 32px rgba(13, 27, 46, 0.12);
        }
        .top-nav.is-open .nav-links { display: flex; }
        .top-nav.is-open { background-color: var(--canvas, #f7f2e8) !important; border-color: var(--hairline-soft) !important; }
        .top-nav.is-open .brand-wordmark, .top-nav.is-open .nav-toggle { color: var(--ink) !important; }
        .top-nav.is-open .nav-link { color: var(--steel) !important; }
        .top-nav.is-open .nav-link.active { color: var(--ink) !important; }
        .nav-links .nav-link { padding: 14px 0; font-size: 16px; border-bottom: 1px solid var(--hairline-soft); }
        .nav-links .nav-link.active::after { display: none; }
        .nav-mobile-auth { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
        .nav-mobile-auth .btn { justify-content: center; }
        .top-nav.is-open .nav-mobile-only { display: block; }
      }

      @media (max-width: 768px) {
        .container, .page-container, .top-nav-inner { padding: 0 18px; }
        .page-container { margin-bottom: 72px; }
        .page-header-block::after { width: 100vw; opacity: 0.32; }
        .search-input { min-width: 0; flex-basis: 100%; }
        .promo-banner { display: none; }
        .brand-sub { display: none; }
        .brand-mark { height: 40px; }
        .nav-user-pill { max-width: 150px; }
        .nav-over .nav-toggle { color: #ffffff; }
        .nav-over .top-nav.is-open .brand-mark { content: url('/images/iu-ybs-logo.png'); }
        .form-grid, .stats-grid, .footer-grid { grid-template-columns: 1fr; }
        .stat-card, .stat-card + .stat-card { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-right: none; border-bottom: 1px solid var(--hairline); }
        .stat-card:last-child { border-bottom: none; }
        .stat-value { margin-top: 0; font-size: 40px; }
      }

${UTILITY_STYLES}
    `;
  },

  renderHeader(activeTab = 'home') {
    const currentUser = getCurrentUser();
    const role = currentUser && currentUser.role ? String(currentUser.role).toLowerCase() : 'guest';
    const roleLabel = ROLE_DISPLAY_LABELS[role] || role;
    const navItems = getNavItemsForUser(currentUser);
    const navLinksHtml = navItems
      .map(item => `<a href="${item.href}" class="nav-link ${activeTab === item.key ? 'active' : ''}">${escapeHtml(item.label)}</a>`)
      .join('\n              ');

    const adminLink = role === 'admin'
      ? `<a href="/admin" class="btn btn-accent-green nav-guest">Admin Panel</a>`
      : '';
    const authActions = currentUser
      ? `
          ${adminLink}
          ${renderBell()}
          ${renderUserMenu(currentUser, roleLabel, escapeHtml)}
        `
      : `
          <a href="/login" class="btn btn-secondary nav-guest">Giriş Yap</a>
          <a href="/register" class="btn btn-accent-green nav-guest">Kayıt Ol</a>
        `;
    // On phones the links fold into a menu; a guest's sign-in buttons move into it too
    const mobileAuth = currentUser
      ? (role === 'admin' ? '<a href="/admin" class="nav-link nav-mobile-only">Admin Panel</a>' : '')
      : `
              <div class="nav-mobile-auth">
                <a href="/login" class="btn btn-secondary">Giriş Yap</a>
                <a href="/register" class="btn btn-accent-green">Kayıt Ol</a>
              </div>`;

    return `
      <div class="promo-banner">
        <span>T.C. İstanbul Üniversitesi İktisat Fakültesi, Yönetim Bilişim Sistemleri Portalı</span>
      </div>

      <header class="top-nav">
        <div class="top-nav-inner">
          <div class="nav-left">
            <a href="/home" class="brand-wordmark" aria-label="İstanbul Üniversitesi YBS Ana Sayfa">
              ${brandLockup('Mezun ve<br>Kariyer Portalı')}
            </a>

            <nav class="nav-links" id="mainNav" aria-label="Ana Menü">
              ${navLinksHtml}
              ${mobileAuth}
            </nav>
          </div>

          <div class="nav-actions">
            ${authActions}
            <button type="button" class="nav-toggle" aria-controls="mainNav" aria-expanded="false" aria-label="Menüyü aç">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>
      <script>
        (function () {
          var header = document.currentScript.previousElementSibling;
          var button = header.querySelector('.nav-toggle');
          function setOpen(open) {
            header.classList.toggle('is-open', open);
            button.setAttribute('aria-expanded', String(open));
            button.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
          }
          button.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
          document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); button.focus(); }
          });
          document.addEventListener('click', function (e) {
            if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
          });
        })();
      </script>
    `;
  },

  renderFooter() {
    return `
      <footer class="footer-region">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="/home" class="brand-wordmark">
                ${brandLockup('Mezun ve Kariyer Portalı', true)}
              </a>
              <p class="footer-meta-note">
                T.C. İstanbul Üniversitesi İktisat Fakültesi<br>
                Yönetim Bilişim Sistemleri Bölümü<br>
                Beyazıt Yerleşkesi, 34452 Fatih / İstanbul
              </p>
            </div>

            <div>
              <div class="footer-col-title">Portal</div>
              <div class="footer-links-list">
                <a href="/home" class="footer-link">Ana Sayfa</a>
                <a href="/job-postings" class="footer-link">İş & Staj İlanları</a>
                ${getCurrentUser() ? '<a href="/applications" class="footer-link">Başvurular</a>' : ''}
                <a href="/announcements" class="footer-link">Duyurular</a>
              </div>
            </div>

            <div>
              <div class="footer-col-title">Topluluk</div>
              <div class="footer-links-list">
                ${getCurrentUser() ? '<a href="/users" class="footer-link">Mezun, öğrenci ve akademisyenler</a>' : ''}
                <a href="/departments" class="footer-link">Bölümler</a>
                <a href="/about" class="footer-link">Hakkında</a>
                <a href="/gizlilik" class="footer-link">Gizlilik Politikası</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    `;
  }
};

module.exports = MintlifyTheme;
