// @comet/ui/appearance — the shared Appearance kit (Light / Dark / Same as System). AO-799, v0.9.0.
//
// Built in the Launcher for AO-798 and moved here so every module wires it in with a few lines
// (see docs/THEME-RECIPE.md):
//   1. <head>:   <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
//   2. <body>:   a small client file that renders <ThemeSync .../> with the app's two database lookups
//   3. anywhere that changes the choice: saveThemeChoice(choice, cookieDomain)
// The colours themselves come from @comet/ui/theme (THEME_CSS), switched by data-av-theme on <html>.
export {
  THEME_CHOICES,
  THEME_COOKIE,
  THEME_ATTRIBUTE,
  THEME_DEFAULT,
  THEME_SYNC_KEY,
  parseThemeChoice,
  resolveTheme,
  themeFromCookieString,
  themeCookieDomain,
  buildThemeCookie,
  readThemeCookie,
  systemPrefersDark,
  applyTheme,
  saveThemeChoice,
} from './rules'
export type { ThemeChoice, ResolvedTheme } from './rules'
export { THEME_BOOT_SCRIPT } from './bootScript'
export { ThemeSync } from './ThemeSync'
export type { ThemeSyncProps } from './ThemeSync'
export { startThemeSync, browserSyncEnv } from './sync'
export type { ThemeSyncLookups, ThemeSyncEnv } from './sync'
