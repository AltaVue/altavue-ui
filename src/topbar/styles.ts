// @comet/ui/topbar — the bar's styling (AO-2063; glass look AO-2321).
//
// Ships inside the package on purpose: an app's Tailwind build only scans the
// app's own files, so utility classes in a shared component can silently come
// out unstyled. Plain CSS with an avtb- prefix cannot collide with app styles.
//
// The brand column follows the sidebar width through --sidebar-w and the
// data-sidebar attribute on <html> (AO-1964), which every app already sets.
//
// Colours come from the theme variables in ../theme/styles.ts (THEME_CSS), which
// PlatformTopBar renders alongside this. Each var() carries the same value as a
// fallback so the bar still draws correctly if the theme block ever fails to load.
// The bar is dark glass in both the light and the future dark theme.

export const NAVY = '#0b2a3d'
export const GOLD = '#d1a450'
export const GOLD_BRIGHT = '#D4AF37'

const FONT = 'var(--font-sans, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif)'

const GOLD_GLASS = 'linear-gradient(180deg,var(--av-gold-glass-top,rgba(227,190,116,0.96)) 0%,var(--av-gold-glass-bottom,rgba(201,154,72,0.92)) 100%)'

export const TOPBAR_CSS = `
.avtb-bar{position:sticky;top:0;z-index:50;display:flex;align-items:center;height:64px;flex-shrink:0;width:100%;box-sizing:border-box;
  background:
    radial-gradient(420px 180px at 6% 50%,var(--av-topbar-glow-blue,rgba(77,182,214,0.28)),transparent 70%),
    radial-gradient(380px 170px at 96% 50%,var(--av-topbar-glow-gold,rgba(209,164,80,0.22)),transparent 70%),
    linear-gradient(180deg,var(--av-topbar-top,rgba(16,52,74,0.86)) 0%,var(--av-topbar-bottom,rgba(11,42,61,0.80)) 100%);
  -webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%);
  border-bottom:1px solid var(--av-topbar-border,rgba(255,255,255,0.10));
  box-shadow:var(--av-topbar-shadow,0 8px 24px rgba(11,42,61,0.18)),var(--av-topbar-highlight,inset 0 1px 0 rgba(255,255,255,0.10));
  font-family:${FONT};color:var(--av-on-dark,#fff)}
.avtb-bar *{box-sizing:border-box}
.avtb-brand{position:relative;display:flex;align-items:center;gap:12px;height:100%;flex-shrink:0;padding:0 24px;
  width:var(--sidebar-w,260px);min-width:var(--sidebar-w,260px);border-right:1px solid rgba(255,255,255,0.1)}
html[data-sidebar-motion] .avtb-brand{transition:width .2s ease,min-width .2s ease}
html[data-sidebar="collapsed"] .avtb-brand{justify-content:center;padding-left:0;padding-right:0;gap:0}
html[data-sidebar="collapsed"] .avtb-hide-collapsed{display:none}
.avtb-brand-link{min-width:0;text-decoration:none;color:inherit}
.avtb-brand-name{font-size:14px;font-weight:700;letter-spacing:.06em;line-height:1.15;white-space:nowrap;color:var(--av-on-dark,#fff)}
.avtb-brand-name span{color:var(--av-gold,${GOLD})}
.avtb-brand-sub{color:rgba(255,255,255,0.60);font-size:11px;margin-top:2px;white-space:nowrap}
.avtb-middle{position:relative;display:flex;align-items:center;gap:8px;flex:1;min-width:0;padding:0 20px}
.avtb-right{position:relative;display:flex;align-items:center;gap:16px;padding:0 24px 0 12px;flex-shrink:0}
.avtb-iconbtn{display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:12px;padding:8px;flex-shrink:0;cursor:pointer;
  color:var(--av-on-dark,#fff);background:var(--av-dark-glass-fill,rgba(255,255,255,0.08));border:1px solid var(--av-dark-glass-border,rgba(255,255,255,0.18));
  box-shadow:var(--av-topbar-highlight,inset 0 1px 0 rgba(255,255,255,0.10));transition:background-color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}
.avtb-iconbtn:hover,.avtb-iconbtn[aria-expanded="true"]{background:var(--av-dark-glass-fill-hover,rgba(255,255,255,0.14));border-color:var(--av-pill-border,rgba(242,215,164,0.50));
  box-shadow:var(--av-pill-glow,0 0 20px rgba(209,164,80,0.35)),var(--av-topbar-highlight,inset 0 1px 0 rgba(255,255,255,0.10))}
.avtb-iconbtn:focus-visible,.avtb-help:focus-visible,.avtb-avatar-btn:focus-visible{outline:2px solid var(--av-dark-focus-ring,#f2d7a4);outline-offset:2px}
.avtb-item:focus-visible{outline:2px solid var(--av-focus-ring,#a66b2e);outline-offset:2px}
.avtb-help{display:flex;align-items:center;justify-content:center;width:32px;height:32px;flex-shrink:0;border-radius:9999px;cursor:pointer;
  background:${GOLD_GLASS};color:var(--av-gold-glass-text,${NAVY});border:1px solid var(--av-gold-circle-border,rgba(255,255,255,0.35));
  box-shadow:var(--av-gold-circle-glow,0 0 16px rgba(209,164,80,0.45)),var(--av-gold-glass-highlight,inset 0 1px 0 rgba(255,255,255,0.65));
  font-size:15px;font-weight:700;line-height:1;transition:transform .2s ease,box-shadow .2s ease}
.avtb-help:hover{transform:translateY(-1px);box-shadow:var(--av-gold-circle-glow-hover,0 0 22px rgba(209,164,80,0.6)),var(--av-gold-glass-highlight,inset 0 1px 0 rgba(255,255,255,0.65))}
.avtb-avatar-btn{display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;padding:0;cursor:pointer;overflow:hidden;
  background:${GOLD_GLASS};color:var(--av-gold-glass-text,${NAVY});border:1px solid var(--av-gold-circle-border,rgba(255,255,255,0.35));
  box-shadow:var(--av-gold-circle-glow,0 0 16px rgba(209,164,80,0.45)),var(--av-gold-glass-highlight,inset 0 1px 0 rgba(255,255,255,0.65));
  font-size:14px;font-weight:700;transition:transform .2s ease,box-shadow .2s ease}
.avtb-avatar-btn:hover{transform:translateY(-1px);box-shadow:var(--av-gold-circle-glow-hover,0 0 22px rgba(209,164,80,0.6))}
.avtb-avatar-btn img{width:100%;height:100%;object-fit:cover;display:block}
.avtb-search{position:relative;flex:1;max-width:420px;min-width:120px}
.avtb-search input{width:100%;height:38px;border-radius:12px;border:1px solid var(--av-search-border,rgba(255,255,255,0.18));
  background:var(--av-search-fill,rgba(255,255,255,0.07));
  -webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%);
  box-shadow:var(--av-search-highlight,inset 0 1px 0 rgba(255,255,255,0.18));
  color:var(--av-on-dark,#fff);font-size:13px;padding:0 64px 0 36px;outline:none;font-family:inherit;
  transition:background-color .25s ease,border-color .25s ease,box-shadow .25s ease}
.avtb-search input::placeholder{color:var(--av-on-dark-placeholder,#8fb0c0);opacity:1}
.avtb-search input:hover{border-color:var(--av-search-border-hover,rgba(255,255,255,0.30))}
.avtb-search input:focus{background:var(--av-search-fill-focus,rgba(255,255,255,0.11));border-color:var(--av-search-border-focus,rgba(242,215,164,0.80));
  box-shadow:var(--av-search-ring,0 0 0 3px rgba(242,215,164,0.22)),var(--av-search-glow,0 0 24px rgba(209,164,80,0.40)),var(--av-search-highlight,inset 0 1px 0 rgba(255,255,255,0.18))}
.avtb-search-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);z-index:1;color:var(--av-on-dark-placeholder,#8fb0c0);pointer-events:none;display:flex;transition:color .25s ease}
.avtb-search:focus-within .avtb-search-icon{color:var(--av-gold-soft,#f2d7a4)}
.avtb-kbd{position:absolute;right:8px;top:50%;transform:translateY(-50%);z-index:1;font-size:11px;line-height:1;color:var(--av-on-dark-muted,#a3bfcc);
  background:var(--av-dark-glass-fill,rgba(255,255,255,0.08));border:1px solid var(--av-dark-glass-border,rgba(255,255,255,0.18));
  box-shadow:var(--av-topbar-highlight,inset 0 1px 0 rgba(255,255,255,0.10));border-radius:6px;padding:4px 6px;pointer-events:none}
.avtb-panel{position:fixed;z-index:9999;background:var(--av-surface-strong,#fff);border:0.5px solid var(--av-border-panel,#e2e8f0);border-radius:12px;box-shadow:var(--av-topbar-panel-shadow,0 4px 24px rgba(0,0,0,0.12));
  padding:12px;color:var(--av-page-text,${NAVY});font-family:${FONT};max-height:calc(100vh - 96px);overflow-y:auto}
.avtb-panel-head{margin-bottom:8px;padding-bottom:8px;border-bottom:0.5px solid var(--av-border-panel,#e2e8f0)}
.avtb-panel-title{font-weight:600;font-size:13px;color:var(--av-page-text,${NAVY})}
.avtb-panel-sub{font-size:12px;color:var(--av-text-faint,#888);margin-top:1px}
.avtb-panel-foot{border-top:0.5px solid var(--av-border-panel,#e2e8f0);margin-top:8px;padding-top:8px;text-align:center;font-size:11px;color:var(--av-text-faint,#aaa)}
.avtb-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:4px}
.avtb-item{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:left;padding:10px 12px;border:none;border-radius:8px;background:transparent;
  cursor:pointer;font-family:inherit;color:var(--av-page-text,${NAVY});text-decoration:none}
.avtb-item:hover,.avtb-item[data-active="true"]{background:var(--av-hover-bg,#f8f9fb)}
.avtb-item[data-current="true"]{background:var(--av-surface-tint,#e6f8ff);box-shadow:inset 3px 0 0 var(--av-blue,#1e7ea0)}
.avtb-item[data-locked="true"]{opacity:.55}
.avtb-item-icon{flex-shrink:0;display:flex;align-items:center;margin-top:1px}
.avtb-item-name{font-size:13px;font-weight:500;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.avtb-item-note{font-size:10px;color:var(--av-text-faint,#888);margin-top:2px}
.avtb-item-lock{font-size:10px;color:var(--av-gold-text,#5c3311);font-weight:500;margin-top:2px}
.avtb-item-desc{font-size:11px;color:var(--av-text-faint,#888);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.avtb-group{font-size:10px;font-weight:700;color:var(--av-text-faint,#888);letter-spacing:.08em;text-transform:uppercase;padding:2px 12px 6px}
.avtb-msg{padding:20px 12px;text-align:center;font-size:12px;color:var(--av-text-faint,#888)}
.avtb-menu-btn{display:block;width:100%;text-align:left;padding:8px 12px;border:none;border-radius:8px;background:transparent;cursor:pointer;
  font-size:13px;color:var(--av-page-text,${NAVY});text-decoration:none;font-family:inherit}
.avtb-menu-btn:hover,.avtb-menu-btn:focus-visible{background:var(--av-hover-bg,#f8f9fb);outline:none}
.avtb-menu-btn[disabled]{opacity:.6;cursor:default}
@media (max-width:900px){.avtb-kbd{display:none}.avtb-search input{padding-right:12px}.avtb-middle{padding:0 12px}.avtb-right{gap:10px;padding-right:12px}}
@media (max-width:640px){.avtb-brand-sub{display:none}
  /* Phones (AO-2321 part 2): the brand column drops to the logo (as when the sidebar is
     collapsed) and the search box may shrink, so it no longer runs under the ? and avatar. */
  .avtb-brand{width:64px;min-width:64px;justify-content:center;padding-left:0;padding-right:0;gap:0}
  .avtb-brand .avtb-hide-collapsed{display:none}
  .avtb-search{min-width:0}
  .avtb-middle{padding:0 8px}
  .avtb-right{gap:8px;padding:0 10px 0 4px}}
@media (max-width:767px),(prefers-reduced-transparency:reduce){
  .avtb-bar{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--av-topbar-fallback,rgba(11,42,61,0.96))}
  .avtb-search input{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--av-search-fallback,rgba(255,255,255,0.12))}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
  .avtb-bar{background:var(--av-topbar-fallback,rgba(11,42,61,0.96))}
  .avtb-search input{background:var(--av-search-fallback,rgba(255,255,255,0.12))}}
@media (prefers-reduced-motion:reduce){.avtb-help:hover,.avtb-avatar-btn:hover{transform:none}
  .avtb-bar *,.avtb-search input{transition:none}}
@media print{.avtb-bar{display:none}}
`
