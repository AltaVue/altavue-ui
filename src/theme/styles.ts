import { DASHBOARD_CSS } from './dashboard-styles'

// @comet/ui/theme — the AltaVue glass look (AO-2321).
//
// ONE central place for every colour, glow, border and shadow the glass look
// uses. Components read these names; nothing types a colour in directly.
//
// Light / dark: the variables come in two sets. The light set is the look that
// has shipped since v0.6.1. The dark set was filled in at v0.8.0 (AO-798, Epic
// AO-796). The app switches sets by setting ONE attribute on <html>:
// data-av-theme="light" | "dark". No component changes. (The attribute is
// data-av-theme, not data-theme, because Estimation already uses
// data-theme="glass" / "aurora" on its own screens.) The Launcher sets it from
// the person's Appearance choice (Light / Dark / Same as System, which is
// settled into light or dark before it reaches this file).
//
// The sidebar and top bar are dark glass in BOTH themes, so their values live
// in the "chrome" block and are not repeated in the dark set. Brand gold, the
// gold buttons and red delete buttons are the same in both themes.
//
// The dark set is checked by src/theme/contrast.test.ts, which reads the values
// straight out of this file and fails `npm test` if any text pairing drops
// below WCAG AA (4.5:1 for text, 3:1 for focus rings and graphics). Change a
// dark colour and the test tells you at once if it is too faint.
//
// PALETTE (AO-2321 part 2, v0.6.1; approved by Michael 2 Dec 2026, full mapping
// and rules in Jira AO-2325): Arctic Ice blue + Champagne Gold replace the old
// Saber navy #0A1628 and gold #C9A84C.
//
//   Arctic Ice     #0B2A3D navy (sidebar, top bar, main text)
//                  #104E6F darker blue (headers, hover on dark, solid pill fallback)
//                  #1E7EA0 blue (links, info, glows)   #4DB6D6 bright highlight on dark
//                  #A9E4F7 / #E6F8FF light blue tints (selected rows, chips, tinted panels)
//   Champagne Gold #D1A450 gold (primary buttons, brand)   #A66B2E hover / pressed
//                  #F2D7A4 soft gold (glows, pill border)   #FFF5E1 cream tint
//                  #5C3311 / #2E1A05 browns: TEXT ONLY, never a background
//
// Colour rules (AO-2325):
//   - Never #D1A450 text on white (2.3:1). Gold text on white is #5C3311
//     (10.8:1); #A66B2E only for large or bold text (4.4:1).
//   - Page background stays near-white; #E6F8FF is for tinted panels only.
//   - Red stays red for delete. Warning is clearly orange (#C2410C), never gold.
//   - Keyboard focus ring: #A66B2E on light pages (4.4:1 against white; the old
//     gold ring was 2.3:1, below the 3:1 a focus ring needs), soft gold on the
//     dark chrome (10.6:1).
//
// Contrast checked 2 Dec 2026 (WCAG; text needs 4.5:1, icons and rings 3:1):
//   white on sidebar 14.9 | muted menu text on sidebar 7.7 | selected icon 10.6
//   gold "VUE" on top bar 5.8 | search placeholder 4.7 | typed search text 10.8
//   navy on gold button 8.6 (top) / 6.3 (bottom) | navy on clear glass 14.9
//   page text 14.2 | muted page text 6.1 | white on #1E7EA0 4.6 | white on #104E6F 9.0
//   navy on #E6F8FF 13.6 | navy on cream 13.7 | white on warning 5.2 | white on red 5.2
//
// Dark set checked 10 Dec 2026 (v0.8.0, AO-798), measured by contrast.test.ts:
//   page text on page 16.4 | on surface 13.6 | on raised panel 11.0 | on tinted panel 8.2
//   muted text on page 9.3 | on surface 7.7 | on raised panel 6.2
//   link #4DB6D6 on page 7.7 | on surface 6.4 | gold text on page 12.8 | on surface 10.6
//   success text 9.3 | warning text 7.9 | quiet red text on page 6.5 | faint helper text 6.5
//   clear-glass button text 12.5 | filter chip text 14.1 | navy on gold button 7.8 / 5.1
//   focus ring (soft gold) on page 12.8 | on surface 10.6
//   Known gaps, same red in both themes and unchanged: white on the lighter top edge of the
//   red delete button (3.6 light, 4.0 dark; the lower half is 5.2 / 6.5), and the faint grey
//   helper text in the top bar dropdowns in the LIGHT theme (3.5 on white, as before).
//
// Ships as plain CSS inside the package for the same reason as the top bar: an
// app's Tailwind build only scans the app's own files. PlatformTopBar renders
// it, and every signed-in page in all eight apps renders PlatformTopBar.
//
// Layering: the button, chip and panel classes sit in Tailwind's "components"
// layer, so a one-off utility class on a single button (w-full, h-8, px-2)
// still wins, exactly as it would over any other component class. The sidebar
// and top-bar rules are unlayered on purpose: they are chrome, not something a
// page should be able to restyle.

const BASE_CSS = `
/* ===== Theme variables ===================================================== */
:root,
html[data-av-theme="light"] {
  /* brand (identical in both themes) — Arctic Ice + Champagne Gold */
  --av-navy: #0b2a3d;
  --av-blue-deep: #104e6f;
  --av-blue: #1e7ea0;
  --av-blue-bright: #4db6d6;
  --av-blue-tint: #a9e4f7;
  --av-blue-tint-soft: #e6f8ff;
  --av-gold: #d1a450;
  --av-gold-hover: #a66b2e;
  --av-gold-soft: #f2d7a4;
  --av-cream: #fff5e1;
  --av-gold-text: #5c3311;
  --av-gold-text-strong: #2e1a05;
  --av-blue-glow: #1e7ea0;
  --av-warning: #c2410c;
  --av-warning-tint: #ffedd5;
  --av-warning-text: #9a3412;
  --av-focus-ring: #a66b2e;

  /* tells the browser to draw its own controls and scrollbars in this theme */
  color-scheme: light;

  /* page */
  --av-page-bg: #f6fafc;
  --av-page-text: #0b2a3d;
  --av-page-text-muted: #4a6274;
  --av-surface-strong: #ffffff;
  --av-surface-raised: #ffffff;
  --av-surface-tint: #e6f8ff;
  /* roles pages use instead of typing a colour (added v0.8.0): dividers and
     outlines, text-box fill, links, and the green / red text and tints */
  --av-border: rgba(11, 42, 61, 0.12);
  --av-border-strong: rgba(11, 42, 61, 0.28);
  --av-input-bg: #ffffff;
  --av-link: #104e6f;
  --av-success-text: #047857;
  --av-success-tint: #d1fae5;
  --av-danger-tint: #fee2e2;
  /* top bar dropdown panels: outline, faint small text and row hover. These are
     the colours the panels always used (the faint grey is 3.5:1 on white, below
     the 4.5:1 bar; left as it was so the light look does not change, and listed
     in contrast.test.ts as a known gap) */
  --av-border-panel: #e2e8f0;
  --av-text-faint: #888888;
  --av-hover-bg: #f8f9fb;
  --av-topbar-panel-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);
  --av-wash-gold: rgba(209, 164, 80, 0.16);
  --av-wash-blue: rgba(30, 126, 160, 0.12);
  --av-backdrop: rgba(11, 42, 61, 0.45);

  /* clear glass (secondary buttons) */
  --av-glass-fill-top: rgba(255, 255, 255, 0.80);
  --av-glass-fill-bottom: rgba(255, 255, 255, 0.50);
  --av-glass-border: rgba(11, 42, 61, 0.12);
  --av-glass-border-hover: rgba(209, 164, 80, 0.60);
  --av-glass-shadow: 0 4px 14px rgba(11, 42, 61, 0.08);
  --av-glass-shadow-hover: 0 6px 18px rgba(11, 42, 61, 0.10), 0 0 0 3px rgba(209, 164, 80, 0.14);
  --av-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.95);
  --av-glass-text: #0b2a3d;
  --av-glass-fallback: #ffffff;

  /* gold glass (primary buttons, selected chips) */
  --av-gold-glass-top: rgba(227, 190, 116, 0.96);
  --av-gold-glass-bottom: rgba(201, 154, 72, 0.92);
  --av-gold-glass-pressed: rgba(184, 132, 60, 0.94);
  --av-gold-glass-border: rgba(255, 255, 255, 0.55);
  --av-gold-glass-shadow: 0 8px 18px rgba(209, 164, 80, 0.35);
  --av-gold-glass-shadow-hover: 0 10px 24px rgba(209, 164, 80, 0.45), 0 0 0 3px rgba(242, 215, 164, 0.30);
  --av-gold-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.65);
  --av-gold-glass-text: #0b2a3d;

  /* red glass (delete, remove) — red stays red */
  --av-danger-top: rgba(232, 76, 76, 0.96);
  --av-danger-bottom: rgba(196, 36, 36, 0.92);
  --av-danger-border: rgba(255, 255, 255, 0.45);
  --av-danger-shadow: 0 8px 18px rgba(220, 38, 38, 0.30);
  --av-danger-shadow-hover: 0 10px 24px rgba(220, 38, 38, 0.40), 0 0 0 3px rgba(248, 113, 113, 0.25);
  --av-danger-text: #ffffff;
  --av-danger-quiet-text: #b91c1c;
  --av-danger-quiet-border: rgba(220, 38, 38, 0.35);
  --av-danger-quiet-ring: 0 0 0 3px rgba(220, 38, 38, 0.12);

  /* light frosted panels and filter chips */
  --av-panel-fill: rgba(255, 255, 255, 0.62);
  --av-panel-border: rgba(255, 255, 255, 0.90);
  --av-panel-shadow: 0 8px 28px rgba(11, 42, 61, 0.07);
  --av-chip-fill: rgba(255, 255, 255, 0.70);
  --av-chip-border: rgba(11, 42, 61, 0.10);
  --av-chip-highlight: inset 0 1px 0 #ffffff;
  --av-chip-text: #0b2a3d;

  /* light sweep across a button on hover */
  --av-sweep: rgba(255, 255, 255, 0.45);

  /* chart roles (added v0.9.0, AO-799): axis, grid, labels, tooltip and six series colours, so a
     chart can follow the theme. Light values are on white or the page; every series is 3:1 or
     better against the surfaces it sits on, checked by contrast.test.ts. Use chartVar() and
     chartSeries() from @comet/ui/theme; never type a chart colour. */
  --av-chart-label: #4a6274;
  --av-chart-axis: #6f8798;
  --av-chart-grid: rgba(11, 42, 61, 0.10);
  --av-chart-tooltip-bg: #ffffff;
  --av-chart-tooltip-border: rgba(11, 42, 61, 0.18);
  --av-chart-tooltip-text: #0b2a3d;
  --av-chart-series-1: #1e7ea0;
  --av-chart-series-2: #a66b2e;
  --av-chart-series-3: #047857;
  --av-chart-series-4: #c2410c;
  --av-chart-series-5: #64748b;
  --av-chart-series-6: #104e6f;
}

/* Dark theme (v0.8.0, AO-798). Only what differs from the light set is listed.
   Page background is deeper than the sidebar (#0b2a3d) so the chrome still reads
   as a frame around the page. Brand gold, the gold glass buttons, the red glass
   buttons and the sidebar / top bar are the same as in the light set. Text that
   was a dark brown or navy on light becomes soft gold or ice on dark. Every text
   pairing here is checked by src/theme/contrast.test.ts.

   AO-799: the whole dark set sits inside @media screen, so anything printed or saved
   as a PDF is always drawn with the light set, whatever the person's Appearance is
   (ink on dark panels is unreadable on paper). src/theme/print.test.ts fails the
   build if a dark rule is ever added outside @media screen. */
@media screen {
  html[data-av-theme="dark"] {
    color-scheme: dark;

    /* page */
    --av-page-bg: #061923;
    --av-page-text: #e6f8ff;
    --av-page-text-muted: #a3bfcc;
    --av-surface-strong: #0b2a3d;
    --av-surface-raised: #0f3a52;
    --av-surface-tint: #104e6f;
    --av-border: rgba(169, 228, 247, 0.16);
    --av-border-strong: rgba(169, 228, 247, 0.32);
    --av-input-bg: #0b2a3d;
    --av-link: #4db6d6;
    --av-success-text: #34d399;
    --av-success-tint: rgba(52, 211, 153, 0.14);
    --av-danger-tint: rgba(248, 113, 113, 0.14);
    --av-border-panel: rgba(169, 228, 247, 0.18);
    --av-text-faint: #8fb0c0;
    --av-hover-bg: rgba(255, 255, 255, 0.06);
    --av-topbar-panel-shadow: 0 8px 28px rgba(0, 0, 0, 0.50);
    --av-wash-gold: rgba(209, 164, 80, 0.10);
    --av-wash-blue: rgba(77, 182, 214, 0.10);
    --av-backdrop: rgba(2, 10, 16, 0.60);

    /* brand text colours that were dark browns on light */
    --av-gold-text: #f2d7a4;
    --av-gold-text-strong: #fff5e1;
    --av-warning-tint: rgba(251, 146, 60, 0.14);
    --av-warning-text: #fb923c;
    --av-focus-ring: #f2d7a4;

    /* clear glass (secondary buttons) */
    --av-glass-fill-top: rgba(255, 255, 255, 0.10);
    --av-glass-fill-bottom: rgba(255, 255, 255, 0.04);
    --av-glass-border: rgba(169, 228, 247, 0.16);
    --av-glass-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
    --av-glass-shadow-hover: 0 6px 18px rgba(0, 0, 0, 0.45), 0 0 0 3px rgba(209, 164, 80, 0.18);
    --av-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.10);
    --av-glass-text: #e6f8ff;
    --av-glass-fallback: #0f3a52;

    /* quiet delete button: lighter red so it reads on dark */
    --av-danger-quiet-text: #f87171;
    --av-danger-quiet-border: rgba(248, 113, 113, 0.40);
    --av-danger-quiet-ring: 0 0 0 3px rgba(248, 113, 113, 0.18);

    /* frosted panels and filter chips */
    --av-panel-fill: rgba(255, 255, 255, 0.05);
    --av-panel-border: rgba(169, 228, 247, 0.14);
    --av-panel-shadow: 0 8px 28px rgba(0, 0, 0, 0.35);
    --av-chip-fill: rgba(255, 255, 255, 0.06);
    --av-chip-border: rgba(169, 228, 247, 0.14);
    --av-chip-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.08);
    --av-chip-text: #e6f8ff;

    --av-sweep: rgba(255, 255, 255, 0.12);

    /* chart roles on dark (see the light set for what they are) */
    --av-chart-label: #a3bfcc;
    --av-chart-axis: #6f93a6;
    --av-chart-grid: rgba(169, 228, 247, 0.14);
    --av-chart-tooltip-bg: #0f3a52;
    --av-chart-tooltip-border: rgba(169, 228, 247, 0.28);
    --av-chart-tooltip-text: #e6f8ff;
    --av-chart-series-1: #4db6d6;
    --av-chart-series-2: #d1a450;
    --av-chart-series-3: #34d399;
    --av-chart-series-4: #fb923c;
    --av-chart-series-5: #94a3b8;
    --av-chart-series-6: #a9e4f7;
  }
}

/* Chrome: sidebar, top bar and search. Dark glass in every theme. */
:root {
  --av-sidebar-bg: #0b2a3d;
  --av-on-dark: #ffffff;
  --av-on-dark-muted: #a3bfcc;
  --av-on-dark-placeholder: #8fb0c0;
  --av-dark-glass-fill: rgba(255, 255, 255, 0.08);
  --av-dark-glass-fill-hover: rgba(255, 255, 255, 0.14);
  --av-dark-glass-border: rgba(255, 255, 255, 0.18);
  --av-dark-divider: rgba(255, 255, 255, 0.10);
  --av-dark-focus-ring: #f2d7a4;

  --av-topbar-top: rgba(16, 52, 74, 0.86);
  --av-topbar-bottom: rgba(11, 42, 61, 0.80);
  --av-topbar-border: rgba(255, 255, 255, 0.10);
  --av-topbar-shadow: 0 8px 24px rgba(11, 42, 61, 0.18);
  --av-topbar-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.10);
  --av-topbar-fallback: rgba(11, 42, 61, 0.96);
  --av-topbar-glow-blue: rgba(77, 182, 214, 0.28);
  --av-topbar-glow-gold: rgba(209, 164, 80, 0.22);

  --av-sidebar-glow-blue: rgba(30, 126, 160, 0.55);
  --av-sidebar-glow-gold: rgba(209, 164, 80, 0.28);

  --av-pill-top: rgba(255, 255, 255, 0.16);
  --av-pill-bottom: rgba(255, 255, 255, 0.05);
  --av-pill-border: rgba(242, 215, 164, 0.50);
  --av-pill-glow: 0 0 20px rgba(209, 164, 80, 0.35);
  --av-pill-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.32);
  --av-pill-fallback: rgba(16, 78, 111, 0.90);
  --av-pill-ease: cubic-bezier(0.3, 1.25, 0.5, 1);
  --av-pill-duration: 0.42s;

  --av-search-fill: rgba(255, 255, 255, 0.07);
  --av-search-fill-focus: rgba(255, 255, 255, 0.11);
  --av-search-fallback: rgba(255, 255, 255, 0.12);
  --av-search-border: rgba(255, 255, 255, 0.18);
  --av-search-border-hover: rgba(255, 255, 255, 0.30);
  --av-search-border-focus: rgba(242, 215, 164, 0.80);
  --av-search-ring: 0 0 0 3px rgba(242, 215, 164, 0.22);
  --av-search-glow: 0 0 24px rgba(209, 164, 80, 0.40);
  --av-search-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.18);

  --av-gold-circle-border: rgba(255, 255, 255, 0.35);
  --av-gold-circle-glow: 0 0 16px rgba(209, 164, 80, 0.45);
  --av-gold-circle-glow-hover: 0 0 22px rgba(209, 164, 80, 0.60);
}

/* ===== Sidebar (all eight modules) ========================================= */
/* The two soft glows are painted as background layers of the sidebar itself, so
   nothing sits on top of the menu and nothing can block a click. */
/* The sidebar's own fill comes from the theme (v0.6.1). Each app still types its
   old navy inline on the sidebar (#0a1628; Estimation #0a0f1a; Agile and Time a
   token), so this rule needs !important to win over an inline style. Chrome is
   not something a page restyles, and AO-2325 removes the typed colours later. */
html .comet-sidebar { background-color: var(--av-sidebar-bg) !important; }
.comet-sidebar {
  background-image:
    radial-gradient(240px circle at 12% 6%, var(--av-sidebar-glow-blue), transparent 70%),
    radial-gradient(220px circle at 92% 94%, var(--av-sidebar-glow-gold), transparent 70%);
  background-repeat: no-repeat;
}
.comet-sidebar .comet-sidebar-nav { position: relative; }
:where(.comet-sidebar) :has(> .av-sb-pill) { position: relative; }

/* The one highlight that slides to the active item. */
.av-sb-pill {
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  pointer-events: none;
  opacity: 0;
  border-radius: 12px;
  background: linear-gradient(180deg, var(--av-pill-top) 0%, var(--av-pill-bottom) 100%);
  border: 1px solid var(--av-pill-border);
  box-shadow: var(--av-pill-glow), var(--av-pill-highlight);
  -webkit-backdrop-filter: blur(14px) saturate(170%);
  backdrop-filter: blur(14px) saturate(170%);
  will-change: transform;
}
.av-sb-pill[data-animate="true"] {
  transition:
    transform var(--av-pill-duration) var(--av-pill-ease),
    width var(--av-pill-duration) var(--av-pill-ease),
    height var(--av-pill-duration) var(--av-pill-ease);
}

/* Items: muted at rest, white and nudged right on hover, white text and soft-gold
   icon when selected. Selected items paint no background of their own. */
html .comet-sidebar .comet-nav-link {
  transition: color 0.18s ease, background-color 0.18s ease, padding 0.2s ease, gap 0.2s ease, transform 0.2s ease;
}
/* Unavailable items (aria-disabled) keep their own dimmed look and do not move. */
html .comet-sidebar .comet-nav-link:not([data-active="true"]):not([aria-disabled="true"]) { color: var(--av-on-dark-muted); }
html .comet-sidebar .comet-nav-link:not([data-active="true"]):not([aria-disabled="true"]):hover {
  color: var(--av-on-dark);
  background-color: transparent;
  transform: translateX(3px);
}
html .comet-sidebar .comet-nav-link[data-active="true"] { color: var(--av-on-dark); background-color: transparent; }
html .comet-sidebar .comet-nav-link[data-active="true"] svg { color: var(--av-gold-soft); }

/* ===== Buttons (one shared set) ============================================ */
@layer components {
  .av-btn {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 38px;
    padding: 0 16px;
    border-radius: 12px;
    border: 1px solid transparent;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    text-decoration: none;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
  }
  .av-btn > svg { flex-shrink: 0; }
  /* the soft light sweep, once per hover */
  .av-btn::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: linear-gradient(110deg, transparent 30%, var(--av-sweep) 50%, transparent 70%);
    transform: translateX(-120%);
  }
  .av-btn:hover::after { transform: translateX(120%); transition: transform 0.7s ease; }
  .av-btn:hover { transform: translateY(-1px); }
  .av-btn:active { transform: translateY(0); }
  .av-btn:focus-visible { outline: 2px solid var(--av-focus-ring); outline-offset: 2px; }

  .av-btn-sm { height: 32px; padding: 0 12px; border-radius: 10px; font-size: 13px; gap: 6px; }
  .av-btn-xs { height: 26px; padding: 0 9px; border-radius: 8px; font-size: 12px; gap: 4px; }
  .av-btn-lg { height: 42px; padding: 0 22px; }
  .av-btn-icon { width: 38px; padding: 0; }
  .av-btn-sm.av-btn-icon { width: 32px; }
  .av-btn-xs.av-btn-icon { width: 26px; }

  /* Primary — gold glass */
  .av-btn-primary {
    color: var(--av-gold-glass-text);
    background: linear-gradient(180deg, var(--av-gold-glass-top) 0%, var(--av-gold-glass-bottom) 100%);
    border-color: var(--av-gold-glass-border);
    box-shadow: var(--av-gold-glass-shadow), var(--av-gold-glass-highlight);
  }
  .av-btn-primary:hover { box-shadow: var(--av-gold-glass-shadow-hover), var(--av-gold-glass-highlight); }
  .av-btn-primary:active { background: linear-gradient(180deg, var(--av-gold-glass-bottom) 0%, var(--av-gold-glass-pressed) 100%); }
  /* on the dark chrome the light-page ring would be too dark: soft gold instead */
  .av-btn-dark:focus-visible { outline-color: var(--av-dark-focus-ring); }

  /* Secondary — clear glass */
  .av-btn-secondary {
    color: var(--av-glass-text);
    background: linear-gradient(180deg, var(--av-glass-fill-top) 0%, var(--av-glass-fill-bottom) 100%);
    border-color: var(--av-glass-border);
    box-shadow: var(--av-glass-shadow), var(--av-glass-highlight);
    -webkit-backdrop-filter: blur(10px) saturate(160%);
    backdrop-filter: blur(10px) saturate(160%);
  }
  .av-btn-secondary:hover { border-color: var(--av-glass-border-hover); box-shadow: var(--av-glass-shadow-hover), var(--av-glass-highlight); }

  /* On dark areas (sidebar, top bar, dark dashboards) — white-tinted glass */
  .av-btn-dark {
    color: var(--av-on-dark);
    background: var(--av-dark-glass-fill);
    border-color: var(--av-dark-glass-border);
    box-shadow: var(--av-topbar-highlight);
    -webkit-backdrop-filter: blur(10px) saturate(160%);
    backdrop-filter: blur(10px) saturate(160%);
  }
  .av-btn-dark:hover { border-color: var(--av-pill-border); box-shadow: var(--av-pill-glow), var(--av-topbar-highlight); }

  /* Dangerous actions stay red — same shape, shine and glow, in red tones */
  .av-btn-danger {
    color: var(--av-danger-text);
    background: linear-gradient(180deg, var(--av-danger-top) 0%, var(--av-danger-bottom) 100%);
    border-color: var(--av-danger-border);
    box-shadow: var(--av-danger-shadow), var(--av-gold-glass-highlight);
  }
  .av-btn-danger:hover { box-shadow: var(--av-danger-shadow-hover), var(--av-gold-glass-highlight); }
  /* A quieter delete (clear glass, red text) for places that were outlined red */
  .av-btn-danger-quiet {
    color: var(--av-danger-quiet-text);
    background: linear-gradient(180deg, var(--av-glass-fill-top) 0%, var(--av-glass-fill-bottom) 100%);
    border-color: var(--av-danger-quiet-border);
    box-shadow: var(--av-glass-shadow), var(--av-glass-highlight);
  }
  .av-btn-danger-quiet:hover { box-shadow: var(--av-glass-shadow), var(--av-danger-quiet-ring), var(--av-glass-highlight); }

  /* Disabled: 50% opacity, no glow, no movement, no sweep */
  .av-btn:disabled,
  .av-btn[aria-disabled="true"],
  .av-btn[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
  .av-btn:disabled::after,
  .av-btn[aria-disabled="true"]::after,
  .av-btn[data-disabled]::after { display: none; }

  /* ===== Filter chips and the panel that holds them ======================== */
  .av-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    padding: 0 12px;
    border-radius: 9999px;
    border: 1px solid var(--av-chip-border);
    background: var(--av-chip-fill);
    box-shadow: var(--av-chip-highlight);
    color: var(--av-chip-text);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease;
  }
  .av-chip:hover { border-color: var(--av-glass-border-hover); }
  .av-chip:focus-visible { outline: 2px solid var(--av-focus-ring); outline-offset: 2px; }
  .av-chip[data-selected="true"],
  .av-chip[aria-pressed="true"],
  .av-chip[aria-selected="true"] {
    color: var(--av-gold-glass-text);
    font-weight: 600;
    background: linear-gradient(180deg, var(--av-gold-glass-top) 0%, var(--av-gold-glass-bottom) 100%);
    border-color: var(--av-gold-glass-border);
    box-shadow: var(--av-gold-glass-shadow), var(--av-gold-glass-highlight);
  }

  .av-filter-panel {
    background: var(--av-panel-fill);
    border: 1px solid var(--av-panel-border);
    border-radius: 16px;
    box-shadow: var(--av-panel-shadow);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
  }

  /* The faint colour wash behind light pages (glass needs colour behind it). */
  .av-page-wash {
    background-color: var(--av-page-bg);
    background-image:
      radial-gradient(60% 55% at 100% 0%, var(--av-wash-gold) 0%, transparent 60%),
      radial-gradient(60% 55% at 0% 100%, var(--av-wash-blue) 0%, transparent 60%);
    background-attachment: fixed;
  }
}

/* ===== Phones, older devices, reduced transparency: solid fallbacks ======== */
@media (max-width: 767px), (prefers-reduced-transparency: reduce) {
  .av-sb-pill { -webkit-backdrop-filter: none; backdrop-filter: none; background: var(--av-pill-fallback); }
  .av-btn-secondary, .av-btn-danger-quiet { -webkit-backdrop-filter: none; backdrop-filter: none; background: var(--av-glass-fallback); }
  .av-btn-dark, .av-filter-panel { -webkit-backdrop-filter: none; backdrop-filter: none; }
  .av-filter-panel { background: var(--av-glass-fallback); }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .av-sb-pill { background: var(--av-pill-fallback); }
  .av-btn-secondary, .av-btn-danger-quiet, .av-filter-panel { background: var(--av-glass-fallback); }
}

/* ===== Reduced motion: no slide, no hover movement, no sweep =============== */
@media (prefers-reduced-motion: reduce) {
  .av-sb-pill, .av-sb-pill[data-animate="true"] { transition: none !important; }
  html .comet-sidebar .comet-nav-link:not([data-active="true"]):not([aria-disabled="true"]):hover { transform: none; }
  .av-btn, .av-btn:hover, .av-btn:active { transform: none; }
  .av-btn::after { display: none; }
}
`

// AO-2331 (v0.7.0): the dashboard look rides along with the rest of the theme, so every signed-in page already has it.
export const THEME_CSS = BASE_CSS + DASHBOARD_CSS
