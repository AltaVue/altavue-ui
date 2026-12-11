// @comet/ui/theme — the dashboard look (AO-2331, v0.7.0).
//
// The dark glass dashboard that the Scope dashboard introduced (dark navy page,
// slowly drifting glow, glass cards with a lit blue-to-gold edge), built once.
// Plain CSS inside the package for the same reason as the rest of THEME_CSS: an
// app's Tailwind build only scans the app's own files. PlatformTopBar renders it
// on every signed-in page.
//
// LIGHT AND DARK (AO-800, Epic AO-796). A dashboard reads ONLY the --av-dash-*
// names below. They come in two sets. The dark set is what ships today and is
// Scope's dashboard value for value. The light set is written now so that the
// light/dark story only has to switch one thing, but it is NOT shown anywhere
// and has not been contrast-checked: do that when AO-800 turns it on.
// A dashboard picks its set with data-tone on .av-dash:
//   "dark"  (default today)  always the dark set
//   "light"                  always the light set
//   "auto"                   follows <html data-av-theme="dark|light"> on screen, always light in print (what AO-800 will use)
// No app types a dashboard colour and no app uses a .dark class.
//
// Colour rules (AO-2325) still apply: gold text on white is --av-gold-text,
// never --av-gold; the browns are text only; red stays red; no purple.

// The dark colours of a dashboard, written once and used by both the always-dark and the auto rule below.
const DASH_DARK_VARS = `
  --av-dash-bg: var(--av-navy-deep);
  --av-dash-text: var(--av-blue-tint-soft);
  --av-dash-muted: #9aa8c8;
  --av-dash-glass-bg: rgba(255, 255, 255, 0.045);
  --av-dash-glass-border: rgba(255, 255, 255, 0.09);
  --av-dash-glass-shadow: 0 18px 50px -12px rgba(0, 0, 0, 0.55);
  --av-dash-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.07);
  --av-dash-glass-fallback: #0f3a52;
  --av-dash-divider: rgba(255, 255, 255, 0.10);
  --av-dash-row-divider: rgba(255, 255, 255, 0.06);
  --av-dash-row-hover: rgba(255, 255, 255, 0.04);
  --av-dash-track: rgba(255, 255, 255, 0.10);
  --av-dash-chip-fill: rgba(255, 255, 255, 0.06);
  --av-dash-focus: var(--av-dark-focus-ring);
  --av-dash-link: var(--av-blue-bright);
  --av-dash-aurora-1: 26%;
  --av-dash-aurora-2: 22%;
  --av-dash-aurora-3: 16%;
  --av-dash-aurora-4: 14%;
  --av-dash-drift-opacity: 0.9;
  --av-dash-c-blue: var(--av-blue-bright);
  --av-dash-c-warning: var(--av-warning);
  --av-dash-c-gold: var(--av-gold);
  --av-dash-c-tint: var(--av-blue-tint);
  --av-dash-c-success: #34d399;
  --av-dash-c-danger: #f87171;
  --av-dash-t-warning: #fb923c;
  --av-dash-t-success: #34d399;
  --av-dash-t-danger: #f87171;
`

export const DASHBOARD_CSS = `
/* ===== Dashboard: variables ================================================ */
/* Light set (provisional, for AO-800). Also the fallback when data-tone is missing. */
.av-dash {
  --av-navy-deep: #061923;
  --av-dash-bg: var(--av-page-bg);
  --av-dash-text: var(--av-page-text);
  --av-dash-muted: var(--av-page-text-muted);
  --av-dash-glass-bg: rgba(255, 255, 255, 0.62);
  --av-dash-glass-border: rgba(255, 255, 255, 0.75);
  --av-dash-glass-shadow: 0 10px 40px -12px rgba(11, 42, 61, 0.18);
  --av-dash-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  --av-dash-glass-fallback: #ffffff;
  --av-dash-divider: rgba(11, 42, 61, 0.10);
  --av-dash-row-divider: rgba(11, 42, 61, 0.06);
  --av-dash-row-hover: rgba(11, 42, 61, 0.04);
  --av-dash-track: rgba(11, 42, 61, 0.10);
  --av-dash-chip-fill: rgba(11, 42, 61, 0.05);
  --av-dash-focus: var(--av-focus-ring);
  --av-dash-link: var(--av-blue);
  --av-dash-aurora-1: 16%;
  --av-dash-aurora-2: 12%;
  --av-dash-aurora-3: 12%;
  --av-dash-aurora-4: 8%;
  --av-dash-drift-opacity: 0.35;
  --av-dash-c-blue: var(--av-blue);
  --av-dash-c-warning: var(--av-warning);
  --av-dash-c-gold: var(--av-gold-hover);
  --av-dash-c-tint: var(--av-blue-deep);
  --av-dash-c-success: #059669;
  --av-dash-c-danger: #dc2626;
  --av-dash-t-warning: var(--av-warning-text);
  --av-dash-t-success: #047857;
  --av-dash-t-danger: #b91c1c;
}

/* Dark set: Scope's dashboard, value for value. "dark" is always dark. "auto" follows the person's
   Appearance, and (AO-799) only on screen: printed or saved as a PDF, an "auto" dashboard is light. */
.av-dash[data-tone="dark"] {${DASH_DARK_VARS}
}

@media screen {
  html[data-av-theme="dark"] .av-dash[data-tone="auto"] {${DASH_DARK_VARS}
  }
}

@layer components {
  /* ===== Dashboard: page, glow, frame ====================================== */
  .av-dash {
    position: relative;
    min-height: 100%;
    color: var(--av-dash-text);
    background-color: var(--av-dash-bg);
    background-image:
      radial-gradient(60% 55% at 12% 8%, color-mix(in srgb, var(--av-blue) var(--av-dash-aurora-1), transparent) 0%, transparent 60%),
      radial-gradient(55% 50% at 92% 6%, color-mix(in srgb, var(--av-blue-deep) var(--av-dash-aurora-2), transparent) 0%, transparent 62%),
      radial-gradient(70% 60% at 78% 95%, color-mix(in srgb, var(--av-gold) var(--av-dash-aurora-3), transparent) 0%, transparent 60%),
      radial-gradient(50% 45% at 30% 100%, color-mix(in srgb, var(--av-blue-bright) var(--av-dash-aurora-4), transparent) 0%, transparent 60%);
  }
  .av-dash-glow { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  .av-dash-drift {
    position: absolute;
    inset: -20%;
    pointer-events: none;
    filter: blur(60px);
    opacity: var(--av-dash-drift-opacity);
    background-image:
      radial-gradient(35% 35% at 20% 30%, color-mix(in srgb, var(--av-blue) 40%, transparent), transparent 70%),
      radial-gradient(30% 30% at 80% 20%, color-mix(in srgb, var(--av-blue-deep) 36%, transparent), transparent 70%),
      radial-gradient(40% 40% at 70% 80%, color-mix(in srgb, var(--av-gold) 26%, transparent), transparent 70%);
    animation: av-dash-drift 18s ease-in-out infinite alternate;
  }
  .av-dash-inner { position: relative; z-index: 10; box-sizing: border-box; padding: 2rem; max-width: 80rem; margin-left: auto; margin-right: auto; }

  .av-dash-header { margin-bottom: 2rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
  .av-dash-title { margin: 0; font-size: 1.875rem; line-height: 2.25rem; font-weight: 700; letter-spacing: -0.025em; color: var(--av-dash-text); }
  .av-dash-subtitle { margin: 0.25rem 0 0; font-size: 0.875rem; line-height: 1.25rem; color: var(--av-dash-muted); }
  .av-dash-actions { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; justify-content: flex-end; }

  /* ===== Dashboard: glass surface (cards and panels) ======================= */
  .av-dash-glass {
    box-sizing: border-box;
    background: var(--av-dash-glass-bg);
    border: 1px solid var(--av-dash-glass-border);
    border-radius: 1rem;
    box-shadow: var(--av-dash-glass-shadow), var(--av-dash-glass-highlight);
    -webkit-backdrop-filter: blur(18px) saturate(150%);
    backdrop-filter: blur(18px) saturate(150%);
  }

  /* ===== Dashboard: metric cards =========================================== */
  .av-dash-metrics { display: grid; grid-template-columns: 1fr; gap: 1.25rem; margin-bottom: 1.5rem; }
  @media (min-width: 640px) { .av-dash-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (min-width: 1024px) {
    .av-dash-metrics { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .av-dash-metrics[data-cols="3"] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .av-dash-metrics[data-cols="5"] { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  }

  .av-dash-card {
    --av-dash-accent: var(--av-dash-c-blue);
    position: relative;
    padding: 1.5rem;
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  }
  .av-dash-card[data-accent="blue"] { --av-dash-accent: var(--av-dash-c-blue); }
  .av-dash-card[data-accent="warning"] { --av-dash-accent: var(--av-dash-c-warning); }
  .av-dash-card[data-accent="gold"] { --av-dash-accent: var(--av-dash-c-gold); }
  .av-dash-card[data-accent="tint"] { --av-dash-accent: var(--av-dash-c-tint); }
  .av-dash-card[data-accent="success"] { --av-dash-accent: var(--av-dash-c-success); }
  .av-dash-card[data-accent="danger"] { --av-dash-accent: var(--av-dash-c-danger); }
  .av-dash-card:hover {
    transform: translateY(-3px);
    border-color: color-mix(in srgb, var(--av-blue) 45%, var(--av-dash-glass-border));
    box-shadow:
      var(--av-dash-glass-shadow), var(--av-dash-glass-highlight),
      0 0 0 1px color-mix(in srgb, var(--av-blue) 22%, transparent),
      0 22px 60px -18px color-mix(in srgb, var(--av-blue) 40%, transparent);
  }
  /* The lit blue-to-gold hairline around every card. */
  .av-dash-card::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1px;
    background: linear-gradient(135deg, color-mix(in srgb, var(--av-blue) 70%, transparent), transparent 45%, color-mix(in srgb, var(--av-gold) 60%, transparent));
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
    opacity: 0.7;
  }
  .av-dash-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; margin-bottom: 1rem; }
  .av-dash-chip {
    flex: none;
    display: flex; align-items: center; justify-content: center;
    width: 2.75rem; height: 2.75rem;
    border-radius: calc(0.85rem + 4px);
    color: var(--av-dash-accent);
    background: color-mix(in srgb, var(--av-dash-accent) 18%, transparent);
    box-shadow:
      0 0 16px -2px color-mix(in srgb, var(--av-dash-accent) 55%, transparent),
      inset 0 0 0 1px color-mix(in srgb, var(--av-dash-accent) 35%, transparent);
  }
  .av-dash-chip svg { width: 1.375rem; height: 1.375rem; }
  .av-dash-side { display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem; min-width: 0; text-align: right; }
  .av-dash-value {
    font-size: 2.25rem; line-height: 2.5rem; font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--av-dash-text);
    white-space: nowrap;
  }
  /* Long values (money) get smaller so they fit a quarter-width card. Never abbreviated. */
  .av-dash-value[data-size="md"] { font-size: 1.75rem; line-height: 2.25rem; }
  .av-dash-value[data-size="sm"] { font-size: 1.4rem; line-height: 2rem; }
  .av-dash-value[data-tone="warning"] { color: var(--av-dash-t-warning); }
  .av-dash-value[data-tone="success"] { color: var(--av-dash-t-success); }
  .av-dash-value[data-tone="danger"] { color: var(--av-dash-t-danger); }
  .av-dash-unit { margin-left: 0.25rem; font-size: 0.875rem; font-weight: 500; color: var(--av-dash-muted); }
  .av-dash-value-dash { color: var(--av-dash-muted); font-weight: 300; }
  .av-dash-label { display: flex; align-items: center; margin: 0; font-size: 0.875rem; line-height: 1.25rem; font-weight: 500; color: var(--av-dash-muted); }
  .av-dash-note { margin: 0.25rem 0 0; font-size: 0.75rem; line-height: 1rem; color: var(--av-dash-muted); }
  .av-dash-note[data-tone="warning"] { color: var(--av-dash-t-warning); }
  .av-dash-bar-accent { margin-top: 0.75rem; height: 0.25rem; width: 2.5rem; border-radius: 9999px; background: linear-gradient(90deg, var(--av-dash-accent), transparent); }
  .av-dash-progress { margin-top: 0.75rem; height: 0.25rem; border-radius: 9999px; overflow: hidden; background: var(--av-dash-track); }
  .av-dash-progress > span { display: block; height: 100%; border-radius: inherit; background: var(--av-dash-accent); }
  .av-dash-spark { display: block; width: 6rem; height: 1.75rem; color: var(--av-dash-accent); overflow: visible; }
  .av-dash-open { font-size: 0.6875rem; font-weight: 500; color: var(--av-dash-muted); display: inline-flex; align-items: center; gap: 0.125rem; transition: color 0.18s ease; }
  .av-dash-card:hover .av-dash-open { color: var(--av-dash-text); }
  /* A clickable card: one link or button covers the whole card; the help tooltip stays its own control above it. */
  .av-dash-cover { position: absolute; inset: 0; z-index: 1; border-radius: inherit; background: transparent; border: 0; padding: 0; cursor: pointer; }
  .av-dash-cover:focus-visible { outline: 2px solid var(--av-dash-focus); outline-offset: -2px; }
  .av-dash-card-body { position: relative; z-index: 2; pointer-events: none; }
  .av-dash-card-body .av-dash-help { pointer-events: auto; }
  .av-dash-skel { display: inline-block; height: 2rem; width: 4rem; border-radius: 0.5rem; background: var(--av-dash-track); animation: av-dash-pulse 1.4s ease infinite; }

  /* ===== Dashboard: rows of panels ========================================= */
  .av-dash-split { display: grid; grid-template-columns: 1fr; gap: 1.25rem; margin-bottom: 1.5rem; }
  @media (min-width: 1024px) {
    .av-dash-split { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .av-dash-split[data-split="1-1"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .av-dash-split[data-split="2-1"] > :first-child { grid-column: span 2 / span 2; }
    .av-dash-split[data-split="1-2"] > :last-child { grid-column: span 2 / span 2; }
    .av-dash-split[data-split="7-5"] { grid-template-columns: repeat(12, minmax(0, 1fr)); }
    .av-dash-split[data-split="7-5"] > :first-child { grid-column: span 7 / span 7; }
    .av-dash-split[data-split="7-5"] > :last-child { grid-column: span 5 / span 5; }
  }
  .av-dash-panel { overflow: hidden; margin-bottom: 0; }
  .av-dash-panel-head { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 1rem 1.5rem; border-bottom: 1px solid var(--av-dash-divider); }
  .av-dash-panel-title { margin: 0; font-size: 1rem; line-height: 1.5rem; font-weight: 600; color: var(--av-dash-text); }
  .av-dash-panel-link { font-size: 0.875rem; font-weight: 500; color: var(--av-dash-link); text-decoration: none; transition: opacity 0.18s ease; }
  .av-dash-panel-link:hover { opacity: 0.8; }
  .av-dash-panel-body { padding: 1.25rem 1.5rem; }
  .av-dash-panel-body[data-flush="true"] { padding: 0; }
  .av-dash-stack { margin-bottom: 1.5rem; }
  .av-dash-empty { padding: 3rem 1.5rem; text-align: center; font-size: 0.875rem; color: var(--av-dash-muted); }
  .av-dash-list { list-style: none; margin: 0; padding: 0; }
  .av-dash-list > li + li { border-top: 1px solid var(--av-dash-row-divider); }
  .av-dash-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem 1.5rem; color: inherit; text-decoration: none; transition: background-color 0.18s ease; }
  a.av-dash-row:hover, button.av-dash-row:hover { background: var(--av-dash-row-hover); }
  .av-dash-row-main { min-width: 0; }
  .av-dash-row-title { margin: 0; font-size: 0.875rem; line-height: 1.25rem; font-weight: 500; color: var(--av-dash-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .av-dash-row-sub { margin: 0.125rem 0 0; font-size: 0.75rem; line-height: 1rem; color: var(--av-dash-muted); }
  .av-dash-row-end { display: flex; align-items: center; gap: 1rem; flex: none; }

  /* A labelled bar (status breakdown). */
  .av-dash-barrow { --av-dash-bar: var(--av-dash-c-blue); }
  .av-dash-barrow[data-color="warning"] { --av-dash-bar: var(--av-dash-c-warning); }
  .av-dash-barrow[data-color="gold"] { --av-dash-bar: var(--av-dash-c-gold); }
  .av-dash-barrow[data-color="tint"] { --av-dash-bar: var(--av-dash-c-tint); }
  .av-dash-barrow[data-color="success"] { --av-dash-bar: var(--av-dash-c-success); }
  .av-dash-barrow[data-color="danger"] { --av-dash-bar: var(--av-dash-c-danger); }
  .av-dash-barrow-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.375rem; font-size: 0.75rem; line-height: 1rem; }
  .av-dash-barrow-head > span:first-child { font-weight: 500; color: var(--av-dash-muted); }
  .av-dash-barrow-head > span:last-child { font-weight: 700; color: var(--av-dash-text); }
  .av-dash-barrow-track { height: 0.5rem; border-radius: 9999px; overflow: hidden; background: var(--av-dash-track); }
  .av-dash-barrow-track > span { display: block; height: 100%; border-radius: inherit; background: var(--av-dash-bar); box-shadow: 0 0 10px -1px color-mix(in srgb, var(--av-dash-bar) 70%, transparent); transition: width 0.3s ease; }
  .av-dash-bars { display: grid; gap: 1rem; }

  /* A small notice bar (error or information) on a dashboard. */
  .av-dash-notice { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.5rem; padding: 0.75rem 1rem; font-size: 0.875rem; border-radius: 0.75rem; }
  .av-dash-notice[data-tone="danger"] svg { color: var(--av-dash-t-danger); }
  .av-dash-notice[data-tone="warning"] svg { color: var(--av-dash-t-warning); }

  /* Gold glow for the main button in a dashboard header (use with av-btn av-btn-primary). */
  .av-dash-glow-gold { box-shadow: 0 0 0 1px color-mix(in srgb, var(--av-gold) 35%, transparent), 0 12px 40px -10px color-mix(in srgb, var(--av-gold) 55%, transparent); }
}

/* Solid fallbacks where transparency is off or unsupported. */
@media (prefers-reduced-transparency: reduce) {
  .av-dash-glass { -webkit-backdrop-filter: none; backdrop-filter: none; background: var(--av-dash-glass-fallback); }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .av-dash-glass { background: var(--av-dash-glass-fallback); }
}

@keyframes av-dash-drift {
  0% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(3%, -2%, 0) scale(1.08); }
  100% { transform: translate3d(-3%, 2%, 0) scale(1.04); }
}
@keyframes av-dash-pulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .av-dash-drift { animation: none; }
  .av-dash-card, .av-dash-card:hover { transition: none; transform: none; }
  .av-dash-skel { animation: none; }
}
`
