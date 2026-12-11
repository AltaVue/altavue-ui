#!/usr/bin/env node
/**
 * Colour inventory — step 1 of the module theme recipe (AO-799, docs/THEME-RECIPE.md).
 *
 * READ-ONLY. Walks one app's source and lists every colour that is typed into the code, so you know
 * the size of the job before touching anything and can check afterwards that nothing was missed.
 *
 *   node tools/theme/colour-inventory.mjs <path-to-app-repo> [--json] [--files]
 *
 * It counts, per kind and per file:
 *   hex       #fff, #0b2a3d, #0b2a3dcc                      (anywhere: classes, styles, css)
 *   function  rgb(), rgba(), hsl(), hsla(), oklch(), color-mix(...) with a typed colour inside
 *   brand     a brand constant used as a colour: var(--brand-*), text-brand-*, bg-brand-*, border-brand-* ...
 *             (THESE are the ones the AO-798 first pass missed: navy text on a navy Dark page vanishes)
 *   palette   a Tailwind palette class: text-gray-500, bg-slate-50, border-red-200, bg-white, text-black ...
 *   dark      a leftover Tailwind dark: variant or a .dark class rule (the platform switches on data-av-theme, not .dark)
 *   role      a colour already read from a role variable (var(--lx-*), var(--av-*)): already done
 *
 * Skipped on purpose: node_modules, .next, _to_delete, supabase, scripts, tests, graphify-out, markdown, and
 * files that must stay light (emails, API routes, PDFs): they are listed separately as "stays light".
 */
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const root = args.find((a) => !a.startsWith('--'))
if (!root) {
  console.error('Usage: node tools/theme/colour-inventory.mjs <path-to-app-repo> [--json] [--files]')
  process.exit(2)
}
const asJson = args.includes('--json')
const showFiles = args.includes('--files')

const SKIP_DIRS = new Set(['node_modules', '.next', '.git', '_to_delete', 'supabase', 'scripts', 'graphify-out', 'docs', 'public', 'dist', 'build', 'coverage', '.vercel', 'Claude outputs', 'test-results', 'playwright-report'])
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css'])
const isTest = (f) => /(\.test\.|\.spec\.|__tests__|\/tests?\/)/.test(f)
const staysLight = (rel) => /(^|\/)api\//.test(rel) || /email/i.test(rel) || /(^|\/)pdf/i.test(rel) || /\/pdf\//i.test(rel) || /(opengraph-image|icon\.|apple-icon)/.test(rel)

const PALETTE_NAMES = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const UTIL = 'text|bg|border|ring|fill|stroke|from|to|via|divide|outline|decoration|accent|caret|shadow|placeholder'
const re = {
  hex: /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b/g,
  func: /\b(?:rgba?|hsla?|oklch|oklab|hwb|lab|lch)\(\s*[^)]*\)/g,
  brand: new RegExp(`var\\(--brand-[a-z0-9-]+\\)|\\b(?:${UTIL})-brand-[a-z0-9-]+|\\[var\\(--brand-[a-z0-9-]+\\)\\]`, 'g'),
  palette: new RegExp(`\\b(?:${UTIL})-(?:(?:${PALETTE_NAMES})-\\d{2,3}|white|black)(?:/\\d+)?\\b`, 'g'),
  dark: /\bdark:[a-z0-9\-\[\]#:./()%]+|(?:^|[\s,}])\.dark\b/g,
  role: /var\(--(?:lx|av)-[a-z0-9-]+\)/g,
}

function* walk(dir, base) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.') continue
    const full = path.join(dir, e.name)
    const rel = path.relative(base, full).split(path.sep).join('/')
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue
      yield* walk(full, base)
    } else if (EXTS.has(path.extname(e.name)) && !isTest(rel)) yield [full, rel]
  }
}

function stripNoise(text, ext) {
  // Drop comments so a colour mentioned in a comment is not counted, and anchors like href="#top".
  let t = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
  if (ext !== '.css') t = t.replace(/(^|[^:'"`])\/\/[^\n]*/g, (m, p1) => p1 + ' '.repeat(m.length - p1.length))
  t = t.replace(/(href|to|id|htmlFor|aria-controls|aria-labelledby)\s*=\s*["'{`]+#[A-Za-z0-9_-]*/g, (m) => ' '.repeat(m.length))
  t = t.replace(/(?:href|url|push|replace)\(\s*["'`][^"'`]*#[A-Za-z0-9_-]*["'`]/g, (m) => ' '.repeat(m.length))
  return t
}

const totals = { hex: 0, function: 0, brand: 0, palette: 0, dark: 0, role: 0 }
const perFile = []
const stayLightFiles = []
const hexValues = new Map()
const brandValues = new Map()
const paletteValues = new Map()
let scanned = 0

for (const [full, rel] of walk(root, root)) {
  scanned++
  const raw = fs.readFileSync(full, 'utf8')
  const text = stripNoise(raw, path.extname(full))
  const count = (r) => (text.match(r) ?? [])
  const hexes = count(re.hex)
  const funcs = count(re.func)
  const brands = count(re.brand)
  const pals = count(re.palette)
  const darks = count(re.dark)
  const roles = count(re.role)
  const row = { file: rel, hex: hexes.length, function: funcs.length, brand: brands.length, palette: pals.length, dark: darks.length, role: roles.length }
  const typed = row.hex + row.function + row.brand + row.palette + row.dark
  if (staysLight(rel)) {
    if (typed) stayLightFiles.push({ ...row })
    continue
  }
  for (const k of Object.keys(totals)) totals[k] += row[k]
  for (const h of hexes) hexValues.set(h.toLowerCase(), (hexValues.get(h.toLowerCase()) ?? 0) + 1)
  for (const b of brands) brandValues.set(b, (brandValues.get(b) ?? 0) + 1)
  for (const p of pals) paletteValues.set(p, (paletteValues.get(p) ?? 0) + 1)
  if (typed) perFile.push(row)
}

perFile.sort((a, b) => b.hex + b.function + b.brand + b.palette + b.dark - (a.hex + a.function + a.brand + a.palette + a.dark))
const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n)

const report = {
  repo: path.resolve(root),
  filesScanned: scanned,
  typedColoursToConvert: totals.hex + totals.function + totals.brand + totals.palette,
  totals,
  filesWithTypedColours: perFile.length,
  distinctHex: hexValues.size,
  distinctBrandUses: brandValues.size,
  distinctPaletteClasses: paletteValues.size,
  staysLight: stayLightFiles,
  topFiles: perFile.slice(0, 25),
  topHex: top(hexValues, 15),
  topBrand: top(brandValues, 15),
  topPalette: top(paletteValues, 15),
  allFiles: showFiles || asJson ? perFile : undefined,
}

if (asJson) {
  console.log(JSON.stringify(report, null, 2))
} else {
  console.log(`Colour inventory: ${report.repo}`)
  console.log(`  files scanned ${scanned}; files with typed colours ${perFile.length}`)
  console.log(`  to convert: ${totals.hex} hex, ${totals.function} rgb/hsl/etc, ${totals.brand} brand-constant uses, ${totals.palette} Tailwind palette classes`)
  console.log(`  leftovers to retire: ${totals.dark} dark: variants or .dark rules; already on role variables: ${totals.role}`)
  console.log(`  distinct: ${hexValues.size} hex values, ${brandValues.size} brand uses, ${paletteValues.size} palette classes`)
  if (stayLightFiles.length) console.log(`  stays light on purpose (emails, API routes, PDFs): ${stayLightFiles.length} files with typed colours, leave them alone`)
  console.log('\nBiggest files:')
  for (const r of (showFiles ? perFile : perFile.slice(0, 15))) console.log(`  ${String(r.hex + r.function + r.brand + r.palette + r.dark).padStart(5)}  ${r.file}  (hex ${r.hex}, fn ${r.function}, brand ${r.brand}, palette ${r.palette}, dark ${r.dark})`)
  console.log('\nMost used hex: ' + top(hexValues, 10).map(([k, v]) => `${k}×${v}`).join('  '))
  if (brandValues.size) console.log('Most used brand: ' + top(brandValues, 8).map(([k, v]) => `${k}×${v}`).join('  '))
  if (paletteValues.size) console.log('Most used palette: ' + top(paletteValues, 8).map(([k, v]) => `${k}×${v}`).join('  '))
}
