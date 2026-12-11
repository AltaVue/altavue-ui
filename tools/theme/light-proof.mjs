#!/usr/bin/env node
/**
 * Light proof — step 4 of the module theme recipe (AO-799, docs/THEME-RECIPE.md).
 *
 * READ-ONLY. Proves that turning typed colours into named roles did not change Light: for every file that
 * changed, it puts each role's LIGHT value (and each brand constant's value) back in place of the role and
 * checks the file is then identical to the original, colour for colour, line for line.
 *
 *   node tools/theme/light-proof.mjs <path-to-app-repo> --base <commit> [--head <commit|WORKTREE>]
 *        --roles <css file with the roles>  [--aliases <css file> ...]  [--allow-file <path> ...]
 *
 *   --base      the commit before the conversion started
 *   --head      the commit holding the converted files (default HEAD; WORKTREE = uncommitted files on disk)
 *   --roles     the CSS file that defines the roles. Its FIRST :root { } block is the Light set.
 *   --aliases   CSS files that define the brand constants roles may stand in for (e.g. app/brand-tokens.css)
 *   --allow-file  a changed file that is allowed to differ in more than colour (the roles file, globals.css).
 *               The roles file itself is always reported separately, never proven.
 *
 * Reading the result: PROVEN means every colour in the file is the same value as before. DIFFERS lists the
 * lines that changed in some way other than swapping a colour for its role, so a person can look at them.
 * Exit code 0 = every file proven, 1 = something differs, 2 = could not run.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const argv = process.argv.slice(2)
const repo = argv.find((a) => !a.startsWith('--') && (argv[argv.indexOf(a) - 1] ?? '').startsWith('--') === false)
function opt(name, many = false) {
  const out = []
  for (let i = 0; i < argv.length; i++) if (argv[i] === `--${name}` && argv[i + 1]) out.push(argv[i + 1])
  return many ? out : out[0]
}
const base = opt('base')
const head = opt('head') ?? 'HEAD'
const rolesFile = opt('roles')
const aliasFiles = opt('aliases', true)
const allowFiles = new Set(opt('allow-file', true))
if (!repo || !base || !rolesFile) {
  console.error('Usage: node tools/theme/light-proof.mjs <repo> --base <commit> [--head <commit|WORKTREE>] --roles <css> [--aliases <css> ...] [--allow-file <path> ...]')
  process.exit(2)
}

const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const show = (ref, file) => {
  try {
    return ref === 'WORKTREE' ? fs.readFileSync(path.join(repo, file), 'utf8') : git('show', `${ref}:${file}`)
  } catch {
    return null
  }
}

// ---- read role and alias values (the Light set) ----
function firstRootBlock(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const m = clean.match(/(^|[\s}])(?::root|html)\s*\{/)
  if (!m) return {}
  const start = clean.indexOf('{', m.index)
  let depth = 0
  for (let i = start; i < clean.length; i++) {
    if (clean[i] === '{') depth++
    if (clean[i] === '}' && --depth === 0) return vars(clean.slice(start + 1, i))
  }
  return {}
}
function vars(block) {
  const o = {}
  for (const m of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) o[m[1]] = m[2].trim()
  return o
}
const rolesCss = show(head, rolesFile) ?? ''
const light = firstRootBlock(rolesCss)
const aliases = {}
for (const f of aliasFiles) {
  const css = show(head, f) ?? ''
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  // every top-level :root block counts for brand constants (they are written once, in :root)
  for (const m of clean.matchAll(/:root\s*\{([^}]*)\}/g)) Object.assign(aliases, vars(m[1]))
}
const all = { ...aliases, ...light }

function resolve(name, depth = 0) {
  let v = all[name]
  if (v === undefined || depth > 6) return undefined
  const ref = v.match(/^var\(\s*(--[a-z0-9-]+)\s*(?:,\s*([^)]+))?\)$/i)
  if (ref) return resolve(ref[1], depth + 1) ?? (ref[2] ? ref[2].trim() : undefined)
  return v
}

// ---- normalisation: put every colour in one spelling ----
const hexFix = (h) => {
  h = h.toLowerCase()
  if (h.length === 4) return '#' + [...h.slice(1)].map((c) => c + c).join('')
  if (h.length === 5) return '#' + [...h.slice(1)].map((c) => c + c).join('')
  return h
}
let unresolved = new Set()
// A file may keep a colour in a constant (const NAVY = '#0b2a3d') and use the constant in many places. The
// conversion often swaps those uses for a role. To compare fairly, each file's own colour constants are
// replaced by their values (in the old and the new text separately) and their declarations are dropped.
const COLOUR_LITERAL = String.raw`(?:#[0-9a-fA-F]{3,8}|rgba?\([^'"\`)]*\)|var\(--[a-z0-9-]+\))`
function inlineColourConstants(text) {
  const names = new Map()
  const decl = new RegExp(String.raw`^[ \t]*(?:export\s+)?const\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::\s*string\s*)?=\s*(['"])(${COLOUR_LITERAL})\2\s*(?:as const)?\s*,?;?[ \t]*(?://[^\n]*)?$`, 'gm')
  let t = text.replace(decl, (m, name, q, value) => {
    names.set(name, value)
    return ''
  })
  for (const [name, value] of names) {
    // a bare use of the constant (not a property name like `NAVY:` and not part of a longer word)
    t = t.replace(new RegExp(String.raw`(?<![A-Za-z0-9_$.'"\-])${name}(?![A-Za-z0-9_$:'"\-])`, 'g'), `'${value}'`)
  }
  return t
}

function normalise(text) {
  let t = inlineColourConstants(text)
  // var(--role) and var(--role, fallback) -> the Light value
  t = t.replace(/var\(\s*(--[a-z0-9-]+)\s*(?:,\s*([^)]+))?\)/gi, (m, name, fb) => {
    if (!(name in all)) return m // not one of ours (e.g. a Tailwind or shadcn variable): leave as it is
    const v = resolve(name)
    if (v === undefined) {
      unresolved.add(name)
      return m
    }
    return v
  })
  // Tailwind brand classes: text-brand-navy -> text-[<value>] when the constant is known
  t = t.replace(/\b(text|bg|border|ring|fill|stroke|from|to|via|divide|outline|decoration|accent|caret|shadow|placeholder)-brand-([a-z0-9-]+)\b(?!\])/g, (m, u, n) => {
    const v = resolve('--brand-' + n)
    return v === undefined ? m : `${u}-[${v}]`
  })
  t = t.replace(/\b(text|bg|border|ring|fill|stroke|from|to|via|divide|outline|decoration|accent|caret|shadow|placeholder)-white\b(?!\/)/g, '$1-[#ffffff]')
  t = t.replace(/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b/g, hexFix)
  t = t.replace(/\b(rgba?|hsla?)\(\s*([^)]*?)\s*\)/gi, (m, fn, inner) => `${fn.toLowerCase()}(${inner.replace(/\s*,\s*/g, ',').replace(/\s+/g, ' ')})`)
  t = t.replace(/\[\s*(#[0-9a-f]{3,8}|rgba?\([^\]]*\))\s*\]/g, '[$1]')
  t = t.replace(/"(#[0-9a-f]{3,8}|rgba?\([^"]*\))"/g, "'$1'")
  return t
}

// ---- compare ----
const changed = (head === 'WORKTREE'
  ? git('diff', '--name-only', base).split('\n').concat(git('ls-files', '--others', '--exclude-standard').split('\n'))
  : git('diff', '--name-only', base, head).split('\n')
).filter(Boolean)

let proven = 0
const differs = []
const skipped = []
let replaced = 0
for (const f of changed) {
  if (f === rolesFile) { skipped.push(`${f} (the roles file: Light values are read from it, not proven)`); continue }
  if (!/\.(tsx?|jsx?|mjs|css)$/.test(f)) { skipped.push(`${f} (not a source file)`); continue }
  const before = show(base, f)
  const after = show(head, f)
  if (after === null) { skipped.push(`${f} (deleted)`); continue }
  if (before === null) { skipped.push(`${f} (new file: nothing to compare with)`); continue }
  const nb = normalise(before)
  const na = normalise(after)
  if (nb === na) { proven++; replaced += (after.match(/var\(--(?:lx|av)-/g) ?? []).length; continue }
  const lb = nb.split('\n'), la = na.split('\n')
  const diffs = []
  if (lb.length !== la.length) diffs.push({ line: 0, old: `${lb.length} lines before`, now: `${la.length} lines now` })
  for (let i = 0; i < Math.min(lb.length, la.length); i++) if (lb[i] !== la[i]) diffs.push({ line: i + 1, old: lb[i].trim().slice(0, 140), now: la[i].trim().slice(0, 140) })
  differs.push({ file: f, allowed: allowFiles.has(f), diffs })
}

const bad = differs.filter((d) => !d.allowed)
console.log(`Light proof: ${repo}`)
console.log(`  base ${base}  →  head ${head}; roles read from ${rolesFile} (${Object.keys(light).length} Light values), ${Object.keys(aliases).length} brand constants`)
console.log(`  changed files: ${changed.length}; PROVEN identical in Light: ${proven}; differ: ${differs.length} (${bad.length} not allowed); not compared: ${skipped.length}`)
console.log(`  role uses put back to their Light value across proven files: ${replaced}`)
if (unresolved.size) console.log(`  roles used but with no Light value found (check the roles file): ${[...unresolved].join(', ')}`)
for (const s of skipped) console.log(`  not compared: ${s}`)
for (const d of differs) {
  console.log(`\n  DIFFERS${d.allowed ? ' (allowed)' : ''}: ${d.file}`)
  for (const x of d.diffs.slice(0, 8)) console.log(`    line ${x.line}\n      was: ${x.old}\n      now: ${x.now}`)
  if (d.diffs.length > 8) console.log(`    … and ${d.diffs.length - 8} more`)
}
console.log(bad.length === 0 && unresolved.size === 0 ? '\nRESULT: Light is unchanged in every compared file.' : '\nRESULT: differences need a person to look at them (see above).')
process.exit(bad.length === 0 && unresolved.size === 0 ? 0 : 1)
