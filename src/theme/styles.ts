// @comet/ui/theme — the AltaVue glass look (AO-2321).
//
// ONE central place for every colour, glow, border and shadow the glass look
// uses. Components read these names; nothing types a colour in directly.
//
// Light / dark: the variables come in two sets. The light set below is the look
// that ships today. The dark set is deliberately empty and is filled in by the
// light/dark theme work (Epic AO-796). The app switches sets by setting ONE
// attribute on <html>:  data-av-theme="light" | "dark". No component changes.
// (The attribute is data-av-theme, not data-theme, because Estimation already
// uses data-theme="glass" / "aurora" on its own screens.)
//
// The sidebar and top bar are dark glass in BOTH themes, so their values live
// in the "chrome" block and are not repeated in the dark set. Brand gold is the
// same in both themes.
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

export const THEME_CSS = `
/* ===== Theme variables ===================================================== */
:root,
html[data-av-theme="light"] {
  /* brand (identical in both themes) */
  --av-navy: #0a1628;
  --av-gold: #c9a84c;
  --av-gold-soft: #f0cd78;
  --av-blue-glow: #2257e6;

  /* page */
  --av-page-bg: #f7f9fd;
  --av-page-text: #0a1628;
  --av-page-text-muted: #51607e;
  --av-surface-strong: #ffffff;
  --av-wash-gold: rgba(201, 168, 76, 0.16);
  --av-wash-blue: rgba(34, 87, 230, 0.12);

  /* clear glass (secondary buttons) */
  --av-glass-fill-top: rgba(255, 255, 255, 0.80);
  --av-glass-fill-bottom: rgba(255, 255, 255, 0.50);
  --av-glass-border: rgba(10, 20, 40, 0.12);
  --av-glass-border-hover: rgba(201, 168, 76, 0.55);
  --av-glass-shadow: 0 4px 14px rgba(10, 20, 40, 0.08);
  --av-glass-shadow-hover: 0 6px 18px rgba(10, 20, 40, 0.10), 0 0 0 3px rgba(201, 168, 76, 0.12);
  --av-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.95);
  --av-glass-text: #0a1628;
  --av-glass-fallback: #ffffff;

  /* gold glass (primary buttons, selected chips) */
  --av-gold-glass-top: rgba(236, 196, 88, 0.96);
  --av-gold-glass-bottom: rgba(196, 152, 42, 0.90);
  --av-gold-glass-border: rgba(255, 255, 255, 0.55);
  --av-gold-glass-shadow: 0 8px 18px rgba(201, 168, 76, 0.35);
  --av-gold-glass-shadow-hover: 0 10px 24px rgba(201, 168, 76, 0.45), 0 0 0 3px rgba(240, 205, 120, 0.25);
  --av-gold-glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.65);
  --av-gold-glass-text: #0a1628;

  /* red glass (delete, remove) */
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
  --av-panel-shadow: 0 8px 28px rgba(10, 20, 40, 0.07);
  --av-chip-fill: rgba(255, 255, 255, 0.70);
  --av-chip-border: rgba(10, 20, 40, 0.10);
  --av-chip-highlight: inset 0 1px 0 #ffffff;
  --av-chip-text: #0a1628;

  /* light sweep across a button on hover */
  --av-sweep: rgba(255, 255, 255, 0.45);
}

/* Dark theme — intentionally empty until the light/dark theme story (Epic AO-796).
   Expected to change: --av-page-*, --av-surface-strong, --av-wash-*, --av-glass-*,
   --av-panel-*, --av-chip-* and the shadow strengths. Brand gold stays the same.
   The sidebar and top bar ("chrome" block below) are already dark in both themes. */
html[data-av-theme="dark"] {
}

/* Chrome: sidebar, top bar and search. Dark glass in every theme. */
:root {
  --av-on-dark: #ffffff;
  --av-on-dark-muted: #98a8c8;
  --av-on-dark-placeholder: #8fa0c4;
  --av-dark-glass-fill: rgba(255, 255, 255, 0.08);
  --av-dark-glass-border: rgba(255, 255, 255, 0.18);

  --av-topbar-top: rgba(14, 28, 56, 0.86);
  --av-topbar-bottom: rgba(10, 20, 40, 0.78);
  --av-topbar-border: rgba(255, 255, 255, 0.10);
  --av-topbar-shadow: 0 8px 24px rgba(10, 20, 40, 0.18);
  --av-topbar-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.10);
  --av-topbar-fallback: rgba(10, 20, 40, 0.95);
  --av-topbar-glow-blue: rgba(34, 87, 230, 0.35);
  --av-topbar-glow-gold: rgba(201, 168, 76, 0.22);

  --av-sidebar-glow-blue: rgba(34, 87, 230, 0.55);
  --av-sidebar-glow-gold: rgba(201, 168, 76, 0.30);

  --av-pill-top: rgba(255, 255, 255, 0.16);
  --av-pill-bottom: rgba(255, 255, 255, 0.05);
  --av-pill-border: rgba(240, 205, 120, 0.45);
  --av-pill-glow: 0 0 20px rgba(201, 168, 76, 0.35);
  --av-pill-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.32);
  --av-pill-fallback: rgba(30, 50, 100, 0.85);
  --av-pill-ease: cubic-bezier(0.3, 1.25, 0.5, 1);
  --av-pill-duration: 0.42s;

  --av-search-fill: rgba(255, 255, 255, 0.07);
  --av-search-fill-focus: rgba(255, 255, 255, 0.11);
  --av-search-fallback: rgba(255, 255, 255, 0.12);
  --av-search-border: rgba(255, 255, 255, 0.18);
  --av-search-border-hover: rgba(255, 255, 255, 0.30);
  --av-search-border-focus: rgba(240, 205, 120, 0.75);
  --av-search-ring: 0 0 0 3px rgba(240, 205, 120, 0.20);
  --av-search-glow: 0 0 24px rgba(201, 168, 76, 0.40);
  --av-search-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.18);

  --av-gold-circle-border: rgba(255, 255, 255, 0.35);
  --av-gold-circle-glow: 0 0 16px rgba(201, 168, 76, 0.45);
}

/* ===== Sidebar (all eight modules) ========================================= */
/* The two soft glows are painted as background layers of the sidebar itself, so
   nothing sits on top of the menu and nothing can block a click. */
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
  .av-btn:focus-visible { outline: 2px solid var(--av-gold); outline-offset: 2px; }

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
  .av-chip:focus-visible { outline: 2px solid var(--av-gold); outline-offset: 2px; }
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
