/**
 * Utility classes shared by every server-rendered page (included by MintlifyTheme.getBaseStyles).
 * One class holds one declaration. !important keeps the priority the former inline styles had.
 * Shorthand properties come first so that longhand classes can refine them.
 */
const UTILITY_STYLES = `
  .u-bg-hexecfdf5 { background: #ecfdf5 !important; }
  .u-bg-hexfef2f2 { background: #fef2f2 !important; }
  .u-bg-hexfff { background: #fff !important; }
  .u-bg-hairline-soft { background: var(--hairline-soft) !important; }
  .u-bg-surface-soft { background: var(--surface-soft) !important; }
  .u-border-1px-solid-hexa7f3d0 { border: 1px solid #a7f3d0 !important; }
  .u-border-1px-solid-hexfecaca { border: 1px solid #fecaca !important; }
  .u-border-1px-solid-hairline { border: 1px solid var(--hairline) !important; }
  .u-border-1px-solid-hairline-soft { border: 1px solid var(--hairline-soft) !important; }
  .u-color-hex065f46 { color: #065f46 !important; }
  .u-color-hex991b1b { color: #991b1b !important; }
  .u-color-hexfcd34d { color: #fcd34d !important; }
  .u-color-rgba-255-255-255-0_82 { color: rgba(255,255,255,0.82) !important; }
  .u-color-brand-annotate { color: var(--brand-annotate) !important; }
  .u-color-brand-error { color: var(--brand-error) !important; }
  .u-color-brand-green-soft { color: var(--brand-green-soft) !important; }
  .u-color-brand-tag { color: var(--brand-tag) !important; }
  .u-color-charcoal { color: var(--charcoal) !important; }
  .u-color-ink { color: var(--ink) !important; }
  .u-color-steel { color: var(--steel) !important; }
  .u-color-stone { color: var(--stone) !important; }
  .u-cursor-pointer { cursor: pointer !important; }
  .u-display-flex { display: flex !important; }
  .u-display-grid { display: grid !important; }
  .u-display-inline { display: inline !important; }
  .u-display-inline-flex { display: inline-flex !important; }
  .u-flex-1 { flex: 1 !important; }
  .u-gap-10px { gap: 10px !important; }
  .u-gap-12px { gap: 12px !important; }
  .u-gap-14px { gap: 14px !important; }
  .u-gap-16px { gap: 16px !important; }
  .u-gap-18px { gap: 18px !important; }
  .u-gap-20px { gap: 20px !important; }
  .u-gap-6px { gap: 6px !important; }
  .u-gap-8px { gap: 8px !important; }
  .u-h-16px { height: 16px !important; }
  .u-h-1px { height: 1px !important; }
  .u-h-32px { height: 32px !important; }
  .u-h-auto { height: auto !important; }
  .u-m-0 { margin: 0 !important; }
  .u-m-20px-0-10px { margin: 20px 0 10px !important; }
  .u-m-20px-0-16px { margin: 20px 0 16px !important; }
  .u-p-10px-14px { padding: 10px 14px !important; }
  .u-p-12px-16px { padding: 12px 16px !important; }
  .u-p-16px-20px { padding: 16px 20px !important; }
  .u-p-18px { padding: 18px !important; }
  .u-p-24px { padding: 24px !important; }
  .u-p-32px { padding: 32px !important; }
  .u-p-36px { padding: 36px !important; }
  .u-p-4px-8px { padding: 4px 8px !important; }
  .u-p-7px-10px { padding: 7px 10px !important; }
  .u-w-100pct { width: 100% !important; }
  .u-w-16px { width: 16px !important; }
  .u-w-180px { width: 180px !important; }
  .u-w-190px { width: 190px !important; }
  .u-accent-color-brand-green-deep { accent-color: var(--brand-green-deep) !important; }
  .u-items-center { align-items: center !important; }
  .u-radius-10px { border-radius: 10px !important; }
  .u-radius-6px { border-radius: 6px !important; }
  .u-radius-8px { border-radius: 8px !important; }
  .u-radius-rounded-md { border-radius: var(--rounded-md) !important; }
  .u-border-top-1px-solid-hairline-soft { border-top: 1px solid var(--hairline-soft) !important; }
  .u-box-sizing-border-box { box-sizing: border-box !important; }
  .u-flexdir-column { flex-direction: column !important; }
  .u-flex-wrap-wrap { flex-wrap: wrap !important; }
  .u-font-font-mono { font-family: var(--font-mono) !important; }
  .u-fs-11px { font-size: 11px !important; }
  .u-fs-12px { font-size: 12px !important; }
  .u-fs-13px { font-size: 13px !important; }
  .u-fs-14px { font-size: 14px !important; }
  .u-fs-15px { font-size: 15px !important; }
  .u-fs-16px { font-size: 16px !important; }
  .u-fs-18px { font-size: 18px !important; }
  .u-fs-24px { font-size: 24px !important; }
  .u-fs-26px { font-size: 26px !important; }
  .u-font-style-italic { font-style: italic !important; }
  .u-fw-500 { font-weight: 500 !important; }
  .u-fw-600 { font-weight: 600 !important; }
  .u-grid-column-1--1 { grid-column: 1 / -1 !important; }
  .u-grid-column-1--1-2 { grid-column: 1/-1 !important; }
  .u-justify-center { justify-content: center !important; }
  .u-justify-flex-end { justify-content: flex-end !important; }
  .u-justify-space-between { justify-content: space-between !important; }
  .u-justify-self-start { justify-self: start !important; }
  .u-ls-neg-0_4px { letter-spacing: -0.4px !important; }
  .u-ls-0_5px { letter-spacing: 0.5px !important; }
  .u-ls-5px { letter-spacing: 5px !important; }
  .u-lh-1_55 { line-height: 1.55 !important; }
  .u-lh-1_6 { line-height: 1.6 !important; }
  .u-lh-1_7 { line-height: 1.7 !important; }
  .u-mb-0 { margin-bottom: 0 !important; }
  .u-mb-10px { margin-bottom: 10px !important; }
  .u-mb-12px { margin-bottom: 12px !important; }
  .u-mb-14px { margin-bottom: 14px !important; }
  .u-mb-16px { margin-bottom: 16px !important; }
  .u-mb-18px { margin-bottom: 18px !important; }
  .u-mb-20px { margin-bottom: 20px !important; }
  .u-mb-22px { margin-bottom: 22px !important; }
  .u-mb-24px { margin-bottom: 24px !important; }
  .u-mb-28px { margin-bottom: 28px !important; }
  .u-mb-4px { margin-bottom: 4px !important; }
  .u-mb-6px { margin-bottom: 6px !important; }
  .u-mb-8px { margin-bottom: 8px !important; }
  .u-ml-10px { margin-left: 10px !important; }
  .u-ml-6px { margin-left: 6px !important; }
  .u-ml-8px { margin-left: 8px !important; }
  .u-mt-0 { margin-top: 0 !important; }
  .u-mt-10px { margin-top: 10px !important; }
  .u-mt-14px { margin-top: 14px !important; }
  .u-mt-20px { margin-top: 20px !important; }
  .u-mt-24px { margin-top: 24px !important; }
  .u-mt-2px { margin-top: 2px !important; }
  .u-mt-3px { margin-top: 3px !important; }
  .u-mt-4px { margin-top: 4px !important; }
  .u-mt-56px { margin-top: 56px !important; }
  .u-mt-64px { margin-top: 64px !important; }
  .u-mt-6px { margin-top: 6px !important; }
  .u-maxw-480px { max-width: 480px !important; }
  .u-maxw-540px { max-width: 540px !important; }
  .u-maxw-560px { max-width: 560px !important; }
  .u-maxw-580px { max-width: 580px !important; }
  .u-maxw-620px { max-width: 620px !important; }
  .u-maxw-680px { max-width: 680px !important; }
  .u-maxw-720px { max-width: 720px !important; }
  .u-maxw-740px { max-width: 740px !important; }
  .u-maxw-820px { max-width: 820px !important; }
  .u-maxw-880px { max-width: 880px !important; }
  .u-maxw-920px { max-width: 920px !important; }
  .u-pt-16px { padding-top: 16px !important; }
  .u-text-center { text-align: center !important; }
  .u-decoration-none { text-decoration: none !important; }
  .u-text-transform-uppercase { text-transform: uppercase !important; }
  .u-white-space-pre-wrap { white-space: pre-wrap !important; }
  .u-word-break-break-all { word-break: break-all !important; }
  .u-cols-repeat-2-1fr { grid-template-columns: repeat(2, 1fr) !important; }
  .u-cols-repeat-5-1fr { grid-template-columns: repeat(5, 1fr) !important; }
  @media (max-width: 768px) {
    .u-cols-repeat-5-1fr { grid-template-columns: repeat(2, 1fr) !important; }
  }
`;

module.exports = { UTILITY_STYLES };
