// Chart colour roles (AO-799, @comet/ui v0.9.0).
//
// A chart's axis, grid, labels, tooltip and series colours come from theme variables, so the same
// chart reads correctly in Light and Dark and is always Light when printed or saved as a PDF. The
// values live in THEME_CSS (styles.ts); this file only gives them names so a typo cannot slip in.
//
//   <XAxis stroke={chartVar('axis')} tick={{ fill: chartVar('label') }} />
//   <CartesianGrid stroke={chartVar('grid')} />
//   <Line stroke={chartSeries(1)} />
//
// The values are CSS variables, so they work wherever the chart library draws SVG and lets you pass a
// colour string (Recharts does). A library that draws to a canvas cannot read a CSS variable; read it
// once with getComputedStyle(document.documentElement).getPropertyValue(...) and redraw when
// data-av-theme changes. Every chart in the platform today is Recharts (SVG).

export const CHART_SERIES_COUNT = 6

export type ChartRole = 'label' | 'axis' | 'grid' | 'tooltip-bg' | 'tooltip-border' | 'tooltip-text'

/** The colour for one chart role, as a CSS variable reference. */
export function chartVar(role: ChartRole): string {
  return `var(--av-chart-${role})`
}

/**
 * The colour for the nth data series, counting from 1. After the sixth it starts again, so a chart
 * with more series still draws, but give each series another cue too (a dash style, a label).
 */
export function chartSeries(n: number): string {
  const i = Number.isFinite(n) ? Math.max(1, Math.floor(n)) : 1
  return `var(--av-chart-series-${((i - 1) % CHART_SERIES_COUNT) + 1})`
}
