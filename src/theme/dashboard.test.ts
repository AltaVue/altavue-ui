// AO-2331: guards for the dashboard look. Run with: tsx src/theme/dashboard.test.ts
import assert from 'node:assert/strict'
import { DASHBOARD_CSS } from './dashboard-styles'
import { THEME_CSS } from './styles'

// 1. The stylesheet is balanced (an unclosed brace would swallow every rule after it).
assert.equal(DASHBOARD_CSS.split('{').length, DASHBOARD_CSS.split('}').length, 'unbalanced braces in DASHBOARD_CSS')

// 2. It rides along with the theme, so every signed-in page has it.
assert.ok(THEME_CSS.includes('.av-dash-card'), 'THEME_CSS does not include the dashboard styles')

// 3. Light and dark sets define exactly the same --av-dash-* names (so switching sets can never leave a hole).
function names(block: string): string[] {
  // Each name once: since AO-799 the dark values are written twice (always-dark, and auto-on-screen-only).
  return [...new Set([...block.matchAll(/(--av-dash-[a-z0-9-]+)\s*:/g)].map((m) => m[1]))].sort()
}
const lightStart = DASHBOARD_CSS.indexOf('.av-dash {')
const darkStart = DASHBOARD_CSS.indexOf('.av-dash[data-tone="dark"]')
const layerStart = DASHBOARD_CSS.indexOf('@layer components')
const light = names(DASHBOARD_CSS.slice(lightStart, darkStart))
const dark = names(DASHBOARD_CSS.slice(darkStart, layerStart))
assert.deepEqual(dark, light, 'the dark and light variable sets differ')

// 4. Every --av-dash-* a rule reads is defined in the sets (the accent and bar variables are set per element).
const perElement = new Set(['--av-dash-accent', '--av-dash-bar'])
const defined = new Set(light)
const used = [...DASHBOARD_CSS.matchAll(/var\((--av-dash-[a-z0-9-]+)/g)].map((m) => m[1])
for (const u of used) assert.ok(defined.has(u) || perElement.has(u), `${u} is read but never defined`)

// 5. Colour rules (AO-2325): no purple, no old navy or gold, no typed brand gold, no .dark class hack.
for (const bad of ['#0a1628', '#c9a84c', '#0a0f1a', '#965fdc', '#7c3aed', '#8b5cf6', '#4f46e5', '#6366f1', '#e0e7ff', '#3730a3']) {
  assert.ok(!DASHBOARD_CSS.toLowerCase().includes(bad), `old or purple colour ${bad} in DASHBOARD_CSS`)
}
assert.ok(!/#d1a450/i.test(DASHBOARD_CSS), 'brand gold must come from --av-gold, not be typed')
assert.ok(!/\.dark\b/.test(DASHBOARD_CSS), 'DASHBOARD_CSS must not use a .dark class')

// 6. Dark values are Scope's dashboard values (the baseline). Changing these changes how Scope looks.
const darkBlock = DASHBOARD_CSS.slice(darkStart, layerStart)
for (const v of ['#9aa8c8', 'rgba(255, 255, 255, 0.045)', 'rgba(255, 255, 255, 0.09)', '0 18px 50px -12px rgba(0, 0, 0, 0.55)']) {
  assert.ok(darkBlock.includes(v), `dark set lost Scope's value ${v}`)
}

// 7. Backticks or template markers would break the string it lives in.
assert.ok(!DASHBOARD_CSS.includes('${'), 'template marker in CSS')

console.log('dashboard.test: ok')
