'use client'

// ---------------------------------------------------------------------------
// Keeps this browser's Appearance in step with the person's account
// (AO-798 in the Launcher; moved to @comet/ui by AO-799, v0.9.0)
// ---------------------------------------------------------------------------
//
// The startup script in <head> (THEME_BOOT_SCRIPT) already drew the page from the
// av_theme cookie and follows the device live in "Same as System" mode. This component
// does the two jobs that need the page to be running: re-apply the cookie on tab focus,
// and compare the cookie with the saved choice in the database once per tab session.
// The logic is in sync.ts; this is only the React wrapper.
//
// The database lookups are handed in, because the package must not know how an app
// reaches its database. A server layout cannot pass functions to a client component, so
// each app keeps a small client file of its own that renders this with its lookups
// (the recipe has a copy-paste example, docs/THEME-RECIPE.md).
//
// Does nothing at all when `enabled` is false (the Launcher keeps Appearance off outside
// Dev until AO-800).

import { useEffect, useRef } from 'react'
import { browserSyncEnv, startThemeSync, type ThemeSyncLookups } from './sync'

export interface ThemeSyncProps extends ThemeSyncLookups {
  /** Whether Appearance is switched on in this build of the app. */
  enabled: boolean
  /** The app's optional parent-domain cookie setting (the Launcher passes NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN). */
  cookieDomain?: string | null
}

export function ThemeSync({ enabled, cookieDomain, getUserId, loadSavedTheme }: ThemeSyncProps) {
  // The lookups are kept in a ref so a new function identity on a re-render never restarts the sync.
  const lookups = useRef<ThemeSyncLookups>({ getUserId, loadSavedTheme })
  lookups.current = { getUserId, loadSavedTheme }

  useEffect(() => {
    if (!enabled) return
    return startThemeSync(
      {
        getUserId: () => lookups.current.getUserId(),
        loadSavedTheme: (id) => lookups.current.loadSavedTheme(id),
      },
      browserSyncEnv(cookieDomain)
    )
  }, [enabled, cookieDomain])

  return null
}
