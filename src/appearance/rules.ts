// ---------------------------------------------------------------------------
// Appearance (Light / Dark / Same as System) - the rules, in one place
// (AO-798 built them in the Launcher; AO-799 moved them here, @comet/ui v0.9.0)
// ---------------------------------------------------------------------------
//
// WHAT THIS IS, IN PLAIN TERMS
// Each person chooses how AltaVue looks: Light, Dark, or "Same as System"
// (follow the computer or phone). The choice is saved to their account (table
// public.user_preferences, column theme) so it follows them to any device. A
// copy is also kept in a small cookie, av_theme, so the very first thing the
// browser draws is already in the right colours, and so every AltaVue module on
// the same browser can read it without asking the database.
//
// HOW THE SCREEN CHANGES
// The cookie is turned into one attribute on <html>: data-av-theme="light" or
// "dark". The shared theme in this package (@comet/ui/theme) switches its colour
// set on that attribute (the attribute name is part of the package, do not rename
// it). "System" is settled here: it becomes light or dark depending on the device,
// right now.
//
// WHY A COOKIE AND NOT localStorage
// AltaVue lives on many hosts under one domain, localStorage is per host, and a
// cookie on the parent domain is read by all of them. The cookie is NOT HttpOnly
// on purpose: the startup script in the page head and the Appearance control both
// have to read and write it from the browser.
//
// SOURCE OF TRUTH: the database. The cookie is a copy. ThemeSync (sync.ts and
// ThemeSync.tsx) compares them once per browser tab session and the database wins,
// so a change made on another device arrives the next time the person signs in
// on this one.
//
// WHO SEES THIS: each app decides whether the setting is switched on (the Launcher
// keeps it to Dev until AO-800 releases it). That switch is an app setting and is
// not part of this package.
//
// bootScript.ts mirrors resolveTheme() below exactly, and appearance.test.ts runs
// that script against this code so the two cannot drift apart.

export type ThemeChoice = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_CHOICES: readonly ThemeChoice[] = ['light', 'dark', 'system']

/** The cookie that holds the choice: one of the three words above, nothing else. */
export const THEME_COOKIE = 'av_theme'

/** The attribute on <html> that the shared colour sets switch on. Owned by @comet/ui. */
export const THEME_ATTRIBUTE = 'data-av-theme'

/** What a browser with no cookie draws. Existing people were set to Light by the AO-798 migration. */
export const THEME_DEFAULT: ThemeChoice = 'light'

/** Remembered for a year; the database copy is what really lasts. */
const THEME_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365

/** Tab-session flag so the database is compared once per sign-in per tab, not on every page. */
export const THEME_SYNC_KEY = 'altavue.theme.synced'

/** Anything that is not exactly light, dark or system is not a choice. */
export function parseThemeChoice(value: unknown): ThemeChoice | null {
  return value === 'light' || value === 'dark' || value === 'system' ? value : null
}

/** Turn a choice into what is drawn. No choice at all draws the default (Light). */
export function resolveTheme(choice: ThemeChoice | null, systemPrefersDark: boolean): ResolvedTheme {
  const c = choice ?? THEME_DEFAULT
  if (c === 'system') return systemPrefersDark ? 'dark' : 'light'
  return c
}

/** Find the choice inside a document.cookie string. A missing or garbled value is no choice. */
export function themeFromCookieString(cookies: string): ThemeChoice | null {
  const prefix = THEME_COOKIE + '='
  let found: ThemeChoice | null = null
  for (const part of cookies.split(';')) {
    const trimmed = part.trim()
    if (trimmed.startsWith(prefix)) found = parseThemeChoice(trimmed.slice(prefix.length))
  }
  return found
}

/**
 * The parent domain to set the cookie on, so one choice covers every module.
 * Same rule as the Launcher's consent cookie (and the same optional override):
 *   scope.altavue-app.com  -> .altavue-app.com   (shared across modules)
 *   altavue-app.com        -> host-only
 *   localhost / an IP      -> host-only
 */
export function themeCookieDomain(hostname: string, override?: string | null): string | null {
  if (override) return override
  if (hostname === 'localhost' || hostname === '127.0.0.1' || /^\[?[0-9a-f:.]+\]?$/i.test(hostname)) {
    return null
  }
  const labels = hostname.split('.')
  if (labels.length >= 3) return '.' + labels.slice(1).join('.')
  return null
}

/** The exact cookie text to store. Secure follows the real protocol so plain-http local work still functions. */
export function buildThemeCookie(choice: ThemeChoice, hostname: string, https: boolean, override?: string | null): string {
  const parts = [
    `${THEME_COOKIE}=${choice}`,
    'Path=/',
    `Max-Age=${THEME_COOKIE_MAX_AGE_SECONDS}`,
    'SameSite=Lax',
  ]
  if (https) parts.push('Secure')
  const domain = themeCookieDomain(hostname, override)
  if (domain) parts.push(`Domain=${domain}`)
  return parts.join('; ')
}

// ---- Browser-only helpers (each is a safe no-op on the server) ----

export function readThemeCookie(): ThemeChoice | null {
  if (typeof document === 'undefined') return null
  return themeFromCookieString(document.cookie)
}

export function systemPrefersDark(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  } catch {
    return false
  }
}

/** Put the right attribute on <html> for this choice. Returns what was drawn. */
export function applyTheme(choice: ThemeChoice | null): ResolvedTheme {
  const resolved = resolveTheme(choice, systemPrefersDark())
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, resolved)
  }
  return resolved
}

/**
 * Remember a choice in this browser (cookie) and show it now. The database save is the caller's job.
 * `cookieDomainOverride` is the app's optional parent-domain setting (the Launcher passes its
 * NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN). It is a parameter, not read here, because an app's
 * environment values are not visible inside a package.
 */
export function saveThemeChoice(choice: ThemeChoice, cookieDomainOverride?: string | null): ResolvedTheme {
  if (typeof document !== 'undefined') {
    document.cookie = buildThemeCookie(
      choice,
      window.location.hostname,
      window.location.protocol === 'https:',
      cookieDomainOverride
    )
  }
  return applyTheme(choice)
}
