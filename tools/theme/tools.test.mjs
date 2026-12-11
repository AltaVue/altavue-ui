// AO-799: self-test for the theme tools. Run with: node tools/theme/tools.test.mjs
// A proof tool that cannot fail proves nothing, so this builds a tiny throwaway app in a temp folder and checks that
// light-proof.mjs passes a correct conversion and FAILS three kinds of wrong ones; and that colour-inventory.mjs counts.
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const proof = path.join(here, 'light-proof.mjs')
const inventory = path.join(here, 'colour-inventory.mjs')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'av-theme-tools-'))
const git = (...a) => execFileSync('git', ['-C', tmp, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' })
const write = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text) }
const run = (extra) => spawnSync('node', [proof, tmp, '--roles', 'app/roles.css', '--aliases', 'app/brand.css', ...extra], { encoding: 'utf8' })

git('init', '-q')
write('app/brand.css', ':root { --brand-navy: #0b2a3d; --brand-gold: #d1a450; }\n')
write('app/roles.css', ':root {\n  --lx-text-heading-111827: #111827;\n  --lx-surface-ffffff: #ffffff;\n  --lx-text-navy-0b2a3d: #0b2a3d;\n}\n@media screen { html[data-av-theme="dark"] { --lx-text-heading-111827: #f1f7fb; } }\n')
write('app/A.tsx', `const NAVY = 'var(--brand-navy)'\nexport const A = () => <h1 style={{ color: '#111827', background: '#ffffff' }} className="text-[#111827]">x<b style={{ color: NAVY }}>y</b></h1>\n`)
write('app/B.tsx', `export const B = () => <p style={{ color: '#111827' }}>one</p>\n`)
write('app/C.tsx', `export const C = () => <p style={{ color: '#111827' }}>two</p>\n`)
write('app/D.tsx', `export const D = () => <p style={{ color: '#111827' }}>four</p>\n`)
git('add', '-A'); git('commit', '-q', '-m', 'base')
const base = git('rev-parse', 'HEAD').trim()

// A: correct conversion (hex -> role, shorthand and double quotes, brand constant use -> role)
write('app/A.tsx', `const NAVY = 'var(--brand-navy)'\nexport const A = () => <h1 style={{ color: 'var(--lx-text-heading-111827)', background: "var(--lx-surface-ffffff)" }} className="text-[var(--lx-text-heading-111827)]">x<b style={{ color: 'var(--lx-text-navy-0b2a3d)' }}>y</b></h1>\n`)
git('add', '-A'); git('commit', '-q', '-m', 'good')
let r = run(['--base', base, '--head', 'HEAD'])
assert.equal(r.status, 0, 'a correct conversion must pass:\n' + r.stdout + r.stderr)
assert.match(r.stdout, /PROVEN identical in Light: 1/)

// B: the role's Light value is NOT the colour it replaced (a Light change) -> must fail
write('app/B.tsx', `export const B = () => <p style={{ color: 'var(--lx-text-navy-0b2a3d)' }}>one</p>\n`)
git('add', '-A'); git('commit', '-q', '-m', 'wrong light value')
r = run(['--base', base, '--head', 'HEAD'])
assert.equal(r.status, 1, 'a role with the wrong Light value must fail:\n' + r.stdout)
assert.match(r.stdout, /DIFFERS: app\/B\.tsx/)

// C: a non-colour edit slipped into a colour change -> must fail
write('app/B.tsx', `export const B = () => <p style={{ color: '#111827' }}>one</p>\n`)
write('app/C.tsx', `export const C = () => <p style={{ color: 'var(--lx-text-heading-111827)' }}>two, edited</p>\n`)
git('add', '-A'); git('commit', '-q', '-m', 'sneaky text change')
r = run(['--base', base, '--head', 'HEAD'])
assert.equal(r.status, 1, 'a changed word must fail')
assert.match(r.stdout, /DIFFERS: app\/C\.tsx/)

// D: a role name that has no value in the roles file -> must fail
write('app/C.tsx', `export const C = () => <p style={{ color: '#111827' }}>two</p>\n`)
write('app/D.tsx', `export const D = () => <p style={{ color: 'var(--lx-text-typo-111827)' }}>four</p>\n`)
git('add', '-A'); git('commit', '-q', '-m', 'unknown role')
r = run(['--base', base, '--head', 'HEAD'])
assert.equal(r.status, 1, 'an unknown role must fail')

// the same wrong files are accepted only when explicitly allowed
r = run(['--base', base, '--head', 'HEAD', '--allow-file', 'app/D.tsx', '--allow-file', 'app/B.tsx'])
assert.match(r.stdout, /DIFFERS \(allowed\): app\/D\.tsx/)

// inventory counts typed colours, brand constants and palette classes, and ignores comments and anchors
write('app/inv.tsx', `// #ff0000 in a comment is not counted\nexport const X = () => <a href="#top" className="text-gray-500 bg-white text-brand-navy" style={{ color: '#abc', border: '1px solid rgba(0,0,0,0.1)', background: 'var(--brand-gold)' }} />\n`)
const inv = JSON.parse(execFileSync('node', [inventory, tmp, '--json'], { encoding: 'utf8' }))
const row = inv.allFiles.find((f) => f.file === 'app/inv.tsx')
assert.equal(row.hex, 1, 'one typed hex (the comment and the anchor are ignored)')
assert.equal(row.function, 1)
assert.equal(row.brand, 2, 'text-brand-navy and var(--brand-gold)')
assert.equal(row.palette, 2, 'text-gray-500 and bg-white')

fs.rmSync(tmp, { recursive: true, force: true })
console.log('tools.test.mjs: light-proof passes a correct conversion and fails three wrong ones; colour-inventory counts correctly')
