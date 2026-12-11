/**
 * Tests for the shared Appearance kit (@comet/ui/appearance), AO-799.
 *
 * These are the Launcher's AO-798 tests (lib/__tests__/theme.test.ts), carried over so the
 * behaviour is pinned in the place it now lives, plus tests for ThemeSync's logic, which had
 * none in the Launcher. The start-up script is also pinned byte for byte to what the Launcher
 * shipped in AO-798, so moving it into the package cannot have changed it.
 *
 * Run with:  npx tsx src/appearance/appearance.test.ts
 */

import { createHash } from 'node:crypto'
import {
  THEME_ATTRIBUTE,
  THEME_BOOT_SCRIPT,
  THEME_COOKIE,
  THEME_DEFAULT,
  THEME_SYNC_KEY,
  buildThemeCookie,
  parseThemeChoice,
  resolveTheme,
  themeCookieDomain,
  themeFromCookieString,
  type ThemeChoice,
} from './index'
import { startThemeSync, type ThemeSyncEnv, type ThemeSyncLookups } from './sync'

let passed = 0
let failed = 0

function check(name: string, condition: boolean, detail?: unknown) {
  if (condition) {
    passed += 1
    console.log('  PASS  ' + name)
  } else {
    failed += 1
    console.log('  FAIL  ' + name + (detail === undefined ? '' : '  →  ' + JSON.stringify(detail)))
  }
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

console.log('Appearance choice')
check('accepts only light, dark and system',
  parseThemeChoice('light') === 'light' && parseThemeChoice('dark') === 'dark' && parseThemeChoice('system') === 'system' &&
  ['', 'Dark', 'purple', null, undefined, 1, {}].every((v) => parseThemeChoice(v) === null))
check('draws Light when there is no choice', THEME_DEFAULT === 'light' && resolveTheme(null, false) === 'light' && resolveTheme(null, true) === 'light')
check('Light and Dark ignore the device; System follows it',
  resolveTheme('light', true) === 'light' && resolveTheme('dark', false) === 'dark' && resolveTheme('system', true) === 'dark' && resolveTheme('system', false) === 'light')
check('finds the choice among other cookies and ignores garbage',
  themeFromCookieString('a=1; av_theme=dark; b=2') === 'dark' && themeFromCookieString('av_theme=system') === 'system' &&
  themeFromCookieString('a=1; b=2') === null && themeFromCookieString('av_theme=banana') === null &&
  themeFromCookieString('xav_theme=dark') === null && themeFromCookieString('') === null)

console.log('Cookie scope')
check('shared across modules on a subdomain, host-only elsewhere',
  themeCookieDomain('scope.altavue-app.com') === '.altavue-app.com' && themeCookieDomain('app.dev.altavue-app.com') === '.dev.altavue-app.com' &&
  themeCookieDomain('altavue-app.com') === null && themeCookieDomain('localhost') === null && themeCookieDomain('127.0.0.1') === null)
check('honours the same override the consent cookie does', themeCookieDomain('scope.altavue-app.com', '.example.org') === '.example.org')
{
  const c = buildThemeCookie('dark', 'app.altavue-app.com', true)
  check('builds a one-year, first-party, readable-by-script cookie',
    c.includes(`${THEME_COOKIE}=dark`) && c.includes('Path=/') && c.includes('Max-Age=31536000') && c.includes('SameSite=Lax') &&
    c.includes('Secure') && c.includes('Domain=.altavue-app.com') && !c.includes('HttpOnly'), c)
  const l = buildThemeCookie('light', 'localhost', false)
  check('skips Secure on plain http and Domain on localhost', !l.includes('Secure') && !l.includes('Domain='), l)
}

console.log('Startup script')
// Pinned to the exact string the Launcher shipped in AO-798 (computed from lib/themeBootScript.ts on dev, 11 Dec 2026).
const LAUNCHER_BOOT_SHA256 = 'ed5e4c263714d5b579e697f66cb259c44ebf20bee2c132c219f30c220e9d6de8'
check('is byte for byte the script the Launcher shipped in AO-798',
  THEME_BOOT_SCRIPT.length === 653 && createHash('sha256').update(THEME_BOOT_SCRIPT).digest('hex') === LAUNCHER_BOOT_SHA256)

// Runs the exact string that goes in <head>, against a fake page.
function runBoot(opts: { cookie: string; dark: boolean; matchMediaThrows?: boolean; legacyListener?: boolean }) {
  const sets: [string, string][] = []
  let listener: (() => void) | null = null
  const state = { cookie: opts.cookie, dark: opts.dark }
  const mq: Record<string, unknown> = {
    get matches() {
      return state.dark
    },
  }
  if (opts.legacyListener) mq.addListener = (f: () => void) => { listener = f }
  else mq.addEventListener = (_: string, f: () => void) => { listener = f }
  const win = {
    matchMedia: () => {
      if (opts.matchMediaThrows) throw new Error('no matchMedia')
      return mq
    },
  }
  const doc = {
    get cookie() {
      return state.cookie
    },
    documentElement: { setAttribute: (n: string, v: string) => { sets.push([n, v]) } },
  }
  new Function('window', 'document', THEME_BOOT_SCRIPT)(win, doc)
  return { sets, state, fire: () => listener?.(), hasListener: () => listener !== null }
}

{
  let allMatch = true
  const cookies = ['', 'a=1', 'av_theme=light', 'av_theme=dark', 'av_theme=system', 'av_theme=banana', 'a=1; av_theme=dark; b=2']
  for (const cookie of cookies) {
    for (const dark of [false, true]) {
      const choice: ThemeChoice | null = themeFromCookieString(cookie)
      const { sets } = runBoot({ cookie, dark })
      if (!same(sets, [[THEME_ATTRIBUTE, resolveTheme(choice, dark)]])) allMatch = false
    }
  }
  check('gives the same answer as the app code for every cookie and device combination', allMatch)

  const sys = runBoot({ cookie: 'av_theme=system', dark: false })
  const first = same(sys.sets.at(-1), [THEME_ATTRIBUTE, 'light'])
  sys.state.dark = true
  sys.fire()
  const fixed = runBoot({ cookie: 'av_theme=light', dark: false })
  fixed.state.dark = true
  fixed.fire()
  check('in System mode follows the device live, and only then', first && same(sys.sets.at(-1), [THEME_ATTRIBUTE, 'dark']) && same(fixed.sets.at(-1), [THEME_ATTRIBUTE, 'light']))

  const r = runBoot({ cookie: 'av_theme=light', dark: false })
  r.state.cookie = 'av_theme=dark'
  r.fire()
  check('picks up a changed cookie when the device flips', same(r.sets.at(-1), [THEME_ATTRIBUTE, 'dark']))

  check('still sets the attribute when matchMedia is missing, and with older browsers',
    same(runBoot({ cookie: 'av_theme=system', dark: true, matchMediaThrows: true }).sets, [[THEME_ATTRIBUTE, 'light']]) &&
    same(runBoot({ cookie: 'av_theme=dark', dark: false, matchMediaThrows: true }).sets, [[THEME_ATTRIBUTE, 'dark']]) &&
    runBoot({ cookie: 'av_theme=system', dark: true, legacyListener: true }).hasListener())
  check('writes nothing', !THEME_BOOT_SCRIPT.includes('setItem') && !THEME_BOOT_SCRIPT.includes('document.cookie='))
}

console.log('ThemeSync logic (database compare, once per tab)')

function fakeEnv(opts: { cookie: ThemeChoice | null; storage?: Record<string, string> | 'blocked' }) {
  const state = { cookie: opts.cookie, applied: [] as (ThemeChoice | null)[], saved: [] as ThemeChoice[], focus: null as null | (() => void), focusRemoved: false }
  const store = opts.storage === 'blocked' ? null : (opts.storage ?? {})
  const env: ThemeSyncEnv = {
    readCookie: () => state.cookie,
    apply: (c) => { state.applied.push(c) },
    save: (c) => { state.saved.push(c); state.cookie = c },
    storage: store === null ? null : { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v } },
    addFocusListener: (fn) => { state.focus = fn; return () => { state.focusRemoved = true } },
  }
  return { env, state, store }
}
const tick = () => new Promise<void>((r) => setTimeout(r, 0))
function lookups(userId: string | null, result: { theme: unknown } | null | 'throw') {
  const calls = { load: 0 }
  const l: ThemeSyncLookups = {
    getUserId: async () => userId,
    loadSavedTheme: async () => {
      calls.load += 1
      if (result === 'throw') throw new Error('boom')
      return result
    },
  }
  return { l, calls }
}

{
  const { env, state } = fakeEnv({ cookie: 'dark' })
  const { l } = lookups(null, null)
  startThemeSync(l, env)
  check('applies the cookie straight away', same(state.applied, ['dark']))
  state.cookie = 'light'
  state.focus?.()
  check('applies it again when the tab regains focus', same(state.applied, ['dark', 'light']))
}
{
  const { env, state, store } = fakeEnv({ cookie: 'light' })
  const { l, calls } = lookups('u1', { theme: 'dark' })
  startThemeSync(l, env)
  await tick()
  check('the database wins: a different saved choice replaces the cookie', same(state.saved, ['dark']) && calls.load === 1)
  check('...and the tab remembers it compared for that person', store![THEME_SYNC_KEY] === 'u1')
  const again = lookups('u1', { theme: 'dark' })
  startThemeSync(again.l, env)
  await tick()
  check('does not ask the database again in the same tab for the same person', again.calls.load === 0)
  const other = lookups('u2', { theme: 'light' })
  startThemeSync(other.l, env)
  await tick()
  check('a different person signing in on the same tab is compared afresh', other.calls.load === 1 && same(state.saved, ['dark', 'light']))
}
{
  const { env, state } = fakeEnv({ cookie: 'dark' })
  startThemeSync(lookups('u1', { theme: 'dark' }).l, env)
  await tick()
  check('same choice in cookie and database changes nothing', state.saved.length === 0)
}
{
  const { env, state } = fakeEnv({ cookie: 'light' })
  startThemeSync(lookups('u1', { theme: null }).l, env)
  await tick()
  check('no saved row means Same as System', same(state.saved, ['system']))
}
{
  const { env, state } = fakeEnv({ cookie: 'light' })
  startThemeSync(lookups('u1', { theme: 'banana' }).l, env)
  await tick()
  check('a garbled saved value is treated like no saved row (Same as System)', same(state.saved, ['system']))
}
{
  const { env, state, store } = fakeEnv({ cookie: 'light' })
  startThemeSync(lookups('u1', null).l, env)
  await tick()
  check('a failed lookup changes nothing and is not remembered, so it is tried again', state.saved.length === 0 && store![THEME_SYNC_KEY] === undefined)
}
{
  const { env, state } = fakeEnv({ cookie: 'light' })
  startThemeSync(lookups('u1', 'throw').l, env)
  await tick()
  check('a lookup that throws is swallowed and the page keeps its colours', state.saved.length === 0)
}
{
  const { env, state } = fakeEnv({ cookie: 'light' })
  const { l, calls } = lookups(null, { theme: 'dark' })
  startThemeSync(l, env)
  await tick()
  check('nobody signed in: no lookup, no change', calls.load === 0 && state.saved.length === 0)
}
{
  const { env, state } = fakeEnv({ cookie: 'light', storage: 'blocked' })
  const { l, calls } = lookups('u1', { theme: 'dark' })
  startThemeSync(l, env)
  await tick()
  check('blocked browser storage: the compare is skipped (as the Launcher always did), nothing breaks', calls.load === 0 && state.saved.length === 0 && same(state.applied, ['light']))
}
{
  const { env, state } = fakeEnv({ cookie: 'light' })
  let release: (v: { theme: unknown }) => void = () => {}
  const slow: ThemeSyncLookups = { getUserId: async () => 'u1', loadSavedTheme: () => new Promise((r) => { release = r }) }
  const stop = startThemeSync(slow, env)
  await tick()
  stop()
  release({ theme: 'dark' })
  await tick()
  check('stopping before the answer arrives changes nothing and removes the focus listener', state.saved.length === 0 && state.focusRemoved)
}

console.log(`\n${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
