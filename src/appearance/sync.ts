// The "keep this browser in step with the person's account" logic, with every outside
// dependency handed in so it can be tested without a browser or a database (AO-798, moved
// here by AO-799). ThemeSync.tsx is a thin wrapper that calls this from a React effect.
//
// What it does, in order:
//   1. Applies the cookie again (a safety net if the startup script was blocked) and again
//      whenever the tab regains focus, so a change made in another tab shows up.
//   2. Once per browser tab session, per signed-in person, compares the cookie with the
//      saved choice in the database. The database wins. That is how a choice made on a
//      phone reaches a laptop, and how a brand-new account (no saved row yet) becomes
//      "Same as System".
// It never blocks anything and never throws: if the lookup fails the page keeps the colours
// it already has.

import {
  THEME_SYNC_KEY,
  applyTheme,
  parseThemeChoice,
  readThemeCookie,
  saveThemeChoice,
  type ThemeChoice,
} from './rules'

export interface ThemeSyncLookups {
  /** The signed-in person's id, or null when nobody is signed in or it cannot be read. */
  getUserId: () => Promise<string | null>
  /**
   * The saved choice for that person. Return { theme: null } when they have no saved row
   * (that means "Same as System"), and null when the lookup itself failed (nothing is changed
   * and the lookup is tried again next time).
   */
  loadSavedTheme: (userId: string) => Promise<{ theme: unknown } | null>
}

/** The outside world, replaceable in tests. The defaults are the real browser. */
export interface ThemeSyncEnv {
  readCookie: () => ThemeChoice | null
  apply: (choice: ThemeChoice | null) => void
  save: (choice: ThemeChoice) => void
  /** Where "already compared in this tab" is remembered. null (storage blocked) means: skip the database compare, as the Launcher always did. */
  storage: Pick<Storage, 'getItem' | 'setItem'> | null
  addFocusListener: (fn: () => void) => () => void
}

function safeSessionStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null
  } catch {
    return null // some browsers throw just for touching storage when it is blocked
  }
}

export function browserSyncEnv(cookieDomain?: string | null): ThemeSyncEnv {
  return {
    readCookie: readThemeCookie,
    apply: (c) => void applyTheme(c),
    save: (c) => void saveThemeChoice(c, cookieDomain),
    storage: safeSessionStorage(),
    addFocusListener: (fn) => {
      window.addEventListener('focus', fn)
      return () => window.removeEventListener('focus', fn)
    },
  }
}

/** Starts the sync. Returns a stop function (call it when the component goes away). */
export function startThemeSync(lookups: ThemeSyncLookups, env: ThemeSyncEnv): () => void {
  env.apply(env.readCookie())
  const removeFocus = env.addFocusListener(() => env.apply(env.readCookie()))

  let cancelled = false
  void (async () => {
    try {
      const userId = await lookups.getUserId()
      if (!userId) return
      if (!env.storage) return
      if (env.storage.getItem(THEME_SYNC_KEY) === userId) return

      const result = await lookups.loadSavedTheme(userId)
      if (cancelled || !result) return

      // No saved row means an account created after the AO-798 migration: Same as System.
      const saved = parseThemeChoice(result.theme) ?? 'system'
      env.storage.setItem(THEME_SYNC_KEY, userId)
      if (env.readCookie() !== saved) env.save(saved)
    } catch {
      // Leave the page as it is.
    }
  })()

  return () => {
    cancelled = true
    removeFocus()
  }
}
