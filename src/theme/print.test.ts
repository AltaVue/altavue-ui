// AO-799: print and PDF always draw Light. Run with: tsx src/theme/print.test.ts
//
// The dark colours may only ever be switched on inside @media screen. Anything printed or saved as a
// PDF then falls back to the light set whatever the person's Appearance is. This test reads the shipped
// CSS and fails if any rule that reacts to data-av-theme="dark" is outside @media screen, so a later
// edit cannot quietly put dark ink on a printed page.
import assert from 'node:assert/strict'
import { THEME_CSS } from './styles'
import { DASHBOARD_CSS } from './dashboard-styles'
import { chartSeries, chartVar, CHART_SERIES_COUNT } from './charts'

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
}

// For each place data-av-theme="dark" appears in a selector, list the at-rules it sits inside.
function enclosing(css: string): Array<{ at: string; chain: string[] }> {
  const clean = stripComments(css)
  const out: Array<{ at: string; chain: string[] }> = []
  const stack: string[] = []
  let prelude = ''
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (ch === '{') {
      const sel = prelude.trim()
      if (sel.includes('data-av-theme="dark"') && !sel.startsWith('@')) {
        out.push({ at: sel.replace(/\s+/g, ' '), chain: stack.filter((s) => s.startsWith('@')) })
      }
      stack.push(sel)
      prelude = ''
    } else if (ch === '}') {
      stack.pop()
      prelude = ''
    } else if (ch === ';') {
      prelude = ''
    } else {
      prelude += ch
    }
  }
  return out
}

const found = [...enclosing(THEME_CSS), ...enclosing(DASHBOARD_CSS)]
assert.ok(found.length >= 2, `expected at least the theme dark set and the auto dashboard rule, found ${found.length}`)
for (const f of found) {
  assert.ok(f.chain.some((a) => /^@media\s+screen$/.test(a)), `dark rule outside @media screen (it would print dark): ${f.at}`)
}

// A dashboard that is always dark (data-tone="dark") is deliberately dark everywhere; only "auto" follows Appearance.
assert.ok(/\.av-dash\[data-tone="dark"\]\s*\{/.test(DASHBOARD_CSS), 'the always-dark dashboard rule is missing')

// Chart colour names point at variables that exist in the theme.
for (const r of ['label', 'axis', 'grid', 'tooltip-bg', 'tooltip-border', 'tooltip-text'] as const) {
  const v = chartVar(r).match(/var\((--av-chart-[a-z-]+)\)/)![1]
  assert.ok(THEME_CSS.includes(v + ':'), `${v} is not defined in THEME_CSS`)
}
for (let n = 1; n <= CHART_SERIES_COUNT; n++) {
  const v = chartSeries(n).match(/var\((--av-chart-series-\d)\)/)![1]
  assert.ok(THEME_CSS.includes(v + ':'), `${v} is not defined in THEME_CSS`)
}
assert.equal(chartSeries(7), chartSeries(1), 'series colours wrap round after the sixth')
assert.equal(chartSeries(0), chartSeries(1), 'a series number below 1 is treated as 1')
assert.equal(chartSeries(Number.NaN), chartSeries(1), 'a series number that is not a number is treated as 1')

console.log(`print.test.ts: ${found.length} dark rules all inside @media screen; chart names resolve`)
