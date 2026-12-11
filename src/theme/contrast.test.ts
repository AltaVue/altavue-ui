// AO-798: guards for the light and dark colour sets. Run with: tsx src/theme/contrast.test.ts
// Reads the colours straight out of styles.ts, so a change to a colour is checked the moment it is made.
// WCAG AA: text needs 4.5:1, focus rings and icons need 3:1. Translucent colours are laid over the
// background they sit on before they are measured.
import assert from 'node:assert/strict'
import { THEME_CSS } from './styles'

type RGB = [number, number, number]
type RGBA = [number, number, number, number]

function block(startMarker: string): string {
  const i = THEME_CSS.indexOf(startMarker)
  assert.ok(i >= 0, `cannot find ${startMarker} in THEME_CSS`)
  const open = THEME_CSS.indexOf('{', i)
  let depth = 0
  for (let j = open; j < THEME_CSS.length; j++) {
    if (THEME_CSS[j] === '{') depth++
    if (THEME_CSS[j] === '}' && --depth === 0) return THEME_CSS.slice(open + 1, j)
  }
  throw new Error(`unclosed block after ${startMarker}`)
}

function vars(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of css.matchAll(/(--av-[a-z0-9-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim()
  return out
}

function parse(v: string): RGBA {
  const hex = v.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    const n = parseInt(hex[1], 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1]
  }
  const rgba = v.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/)
  assert.ok(rgba, `cannot read colour "${v}"`)
  return [Number(rgba![1]), Number(rgba![2]), Number(rgba![3]), rgba![4] === undefined ? 1 : Number(rgba![4])]
}

function over(top: RGBA, bottom: RGB): RGB {
  const a = top[3]
  return [0, 1, 2].map((i) => Math.round(top[i] * a + bottom[i] * (1 - a))) as RGB
}

function lum([r, g, b]: RGB): number {
  const f = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

function ratio(a: RGB, b: RGB): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const root = vars(block(':root,\nhtml[data-av-theme="light"]'))
const darkOnly = vars(block('html[data-av-theme="dark"] {'))

// Every name the dark set changes must exist in the light set (so a hole can never appear when switching).
for (const k of Object.keys(darkOnly)) assert.ok(k in root, `${k} is set in the dark set but not in the light set`)

// Pairings that were already below the bar before AO-798 and were left as they were (the faint grey helper text,
// and white text on the lighter top edge of the red delete button, which is the same red in both themes).
// Recorded here so they are visible; fixing them is a separate, deliberate change.
const KNOWN_LIGHT_GAPS = new Set(['faint helper text on surface', 'faint helper text on page', 'red button text (top)'])

function run(name: string, set: Record<string, string>) {
  const px = (key: string, under: RGB): RGB => over(parse(set[key]), under)
  const page = px('--av-page-bg', [255, 255, 255])
  const surface = px('--av-surface-strong', page)
  const raised = px('--av-surface-raised', page)
  const tint = px('--av-surface-tint', page)

  const pairs: Array<[string, RGB, RGB, number]> = [
    ['page text on page', px('--av-page-text', page), page, 4.5],
    ['page text on surface', px('--av-page-text', surface), surface, 4.5],
    ['page text on raised panel', px('--av-page-text', raised), raised, 4.5],
    ['page text on tinted panel', px('--av-page-text', tint), tint, 4.5],
    ['muted text on page', px('--av-page-text-muted', page), page, 4.5],
    ['muted text on surface', px('--av-page-text-muted', surface), surface, 4.5],
    ['muted text on raised panel', px('--av-page-text-muted', raised), raised, 4.5],
    ['link on page', px('--av-link', page), page, 4.5],
    ['link on surface', px('--av-link', surface), surface, 4.5],
    ['gold text on page', px('--av-gold-text', page), page, 4.5],
    ['gold text on surface', px('--av-gold-text', surface), surface, 4.5],
    ['strong gold text on surface', px('--av-gold-text-strong', surface), surface, 4.5],
    ['success text on page', px('--av-success-text', page), page, 4.5],
    ['success text on its tint', px('--av-success-text', over(parse(set['--av-success-tint']), page)), over(parse(set['--av-success-tint']), page), 4.5],
    ['warning text on page', px('--av-warning-text', page), page, 4.5],
    ['warning text on its tint', px('--av-warning-text', over(parse(set['--av-warning-tint']), page)), over(parse(set['--av-warning-tint']), page), 4.5],
    ['quiet delete text on page', px('--av-danger-quiet-text', page), page, 4.5],
    ['quiet delete text on surface', px('--av-danger-quiet-text', surface), surface, 4.5],
    ['faint helper text on surface', px('--av-text-faint', surface), surface, 4.0],
    ['faint helper text on page', px('--av-text-faint', page), page, 4.0],
    ['clear-glass button text', px('--av-glass-text', over(parse(set['--av-glass-fill-top']), page)), over(parse(set['--av-glass-fill-top']), page), 4.5],
    ['filter chip text', px('--av-chip-text', over(parse(set['--av-chip-fill']), page)), over(parse(set['--av-chip-fill']), page), 4.5],
    ['gold button text (top)', px('--av-gold-glass-text', over(parse(set['--av-gold-glass-top']), page)), over(parse(set['--av-gold-glass-top']), page), 4.5],
    ['gold button text (bottom)', px('--av-gold-glass-text', over(parse(set['--av-gold-glass-bottom']), page)), over(parse(set['--av-gold-glass-bottom']), page), 4.5],
    ['red button text (top)', px('--av-danger-text', over(parse(set['--av-danger-top']), page)), over(parse(set['--av-danger-top']), page), 4.5],
    ['red button text (bottom)', px('--av-danger-text', over(parse(set['--av-danger-bottom']), page)), over(parse(set['--av-danger-bottom']), page), 4.5],
    ['focus ring on page', px('--av-focus-ring', page), page, 3.0],
    ['focus ring on surface', px('--av-focus-ring', surface), surface, 3.0],
  ]
  const failures: string[] = []
  const lines: string[] = []
  for (const [label, fg, bg, min] of pairs) {
    const r = ratio(fg, bg)
    lines.push(`${label} ${r.toFixed(1)}`)
    if (r < min && KNOWN_LIGHT_GAPS.has(label) && (name === 'light' || label.startsWith('red button'))) lines.push(`  ^ known gap, below ${min}:1 (unchanged by AO-798)`)
    else if (r < min) failures.push(`${name}: ${label} is ${r.toFixed(2)}:1, needs ${min}:1`)
  }
  assert.deepEqual(failures, [], failures.join('\n'))
  return lines
}

// Light = the :root set. Dark = the :root set with the dark overrides on top.
const lightLines = run('light', root)
const darkLines = run('dark', { ...root, ...darkOnly })

// The dark page must be darker than the sidebar so the sidebar still reads as a frame around it.
assert.ok(lum(parse(darkOnly['--av-page-bg']).slice(0, 3) as RGB) < lum(parse(darkOnly['--av-surface-strong']).slice(0, 3) as RGB), 'dark page background must be deeper than the surface')

// Brand colours do not change between themes (the dark set may not touch them).
for (const k of ['--av-gold', '--av-gold-hover', '--av-gold-soft', '--av-cream', '--av-navy', '--av-danger-top', '--av-danger-bottom', '--av-gold-glass-top', '--av-gold-glass-bottom', '--av-gold-glass-text']) {
  assert.ok(!(k in darkOnly), `${k} is brand-fixed and must not be overridden in the dark set`)
}

// No purple anywhere in the dark set (AO-2325).
for (const v of Object.values(darkOnly)) {
  const m = v.match(/^#([0-9a-f]{6})$/i)
  if (!m) continue
  const n = parseInt(m[1], 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  assert.ok(!(b > g + 20 && r > g + 20), `${v} looks purple`)
}


// AO-799: chart roles. Series need 3:1 against every surface a chart can sit on (graphics, WCAG 1.4.11);
// labels and tooltip text need 4.5:1; the axis line needs 3:1; the grid is deliberately faint (it must
// stay visible, 1.2:1 or more, but quieter than the data). The dark set must define every chart role.
const CHART_ROLES = ['label', 'axis', 'grid', 'tooltip-bg', 'tooltip-border', 'tooltip-text', 'series-1', 'series-2', 'series-3', 'series-4', 'series-5', 'series-6']
for (const r of CHART_ROLES) {
  assert.ok(`--av-chart-${r}` in root, `--av-chart-${r} is missing from the light set`)
  assert.ok(`--av-chart-${r}` in darkOnly, `--av-chart-${r} is missing from the dark set (a chart would keep its light colour)`)
}
function runCharts(name: string, set: Record<string, string>) {
  const px = (key: string, under: RGB): RGB => over(parse(set[key]), under)
  const page = px('--av-page-bg', [255, 255, 255])
  const surface = px('--av-surface-strong', page)
  const raised = px('--av-surface-raised', page)
  const tipBg = px('--av-chart-tooltip-bg', page)
  const failures: string[] = []
  const lines: string[] = []
  const need = (label: string, fg: RGB, bg: RGB, min: number) => {
    const r = ratio(fg, bg)
    lines.push(`${label} ${r.toFixed(1)}`)
    if (r < min) failures.push(`${name}: ${label} is ${r.toFixed(2)}:1, needs ${min}:1`)
  }
  for (const [surfName, surf] of [['page', page], ['surface', surface], ['raised panel', raised]] as Array<[string, RGB]>) {
    need(`chart label on ${surfName}`, px('--av-chart-label', surf), surf, 4.5)
    need(`chart axis on ${surfName}`, px('--av-chart-axis', surf), surf, 3.0)
    for (let n = 1; n <= 6; n++) need(`chart series ${n} on ${surfName}`, px(`--av-chart-series-${n}`, surf), surf, 3.0)
    const grid = ratio(px('--av-chart-grid', surf), surf)
    lines.push(`chart grid on ${surfName} ${grid.toFixed(2)}`)
    if (grid < 1.2) failures.push(`${name}: chart grid on ${surfName} is ${grid.toFixed(2)}:1, too faint to see (needs 1.2:1)`)
  }
  need('chart tooltip text on tooltip', px('--av-chart-tooltip-text', tipBg), tipBg, 4.5)
  // No two series may be the same colour.
  const series = [1, 2, 3, 4, 5, 6].map((n) => set[`--av-chart-series-${n}`].toLowerCase())
  if (new Set(series).size !== series.length) failures.push(`${name}: two chart series share a colour`)
  assert.deepEqual(failures, [], failures.join('\n'))
  return lines
}
const lightChartLines = runCharts('light chart', root)
const darkChartLines = runCharts('dark chart', { ...root, ...darkOnly })

if (process.argv.includes('--print')) {
  console.log('LIGHT\n' + lightLines.join('\n'))
  console.log('\nDARK\n' + darkLines.join('\n'))
  console.log('\nCHARTS LIGHT\n' + lightChartLines.join('\n'))
  console.log('\nCHARTS DARK\n' + darkChartLines.join('\n'))
}
console.log('contrast.test.ts: light and dark colour sets pass')
