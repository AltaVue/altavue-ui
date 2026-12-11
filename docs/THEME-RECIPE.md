# Light / Dark module recipe (AO-799, for AO-800)

This is the method used on the Launcher in AO-798, written so each module can be converted
without rediscovering anything. Plain version: replace every typed-in colour with a named role,
keep Light exactly as it was, give each role a Dark value, and prove Light did not move.

## 1. Wire the kit in (three small steps)

1. `<head>`: render `<script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />`
   from `@comet/ui/appearance`, and put `suppressHydrationWarning` on `<html>` (the script sets
   `data-av-theme` before React loads). If the app uses a CSP nonce, the script must carry it.
2. `<body>`: a small client file (a "wrapper") renders `<ThemeSync enabled cookieDomain getUserId loadSavedTheme />`.
   It must be a client file because functions cannot be passed from a server layout. The Launcher's
   `components/ThemeSync.tsx` is the copy-paste model: `getUserId` reads the session, `loadSavedTheme`
   reads `user_preferences.theme` for that person and returns `null` on any error.
3. Anywhere the choice changes (only the Launcher's profile page for now) call
   `saveThemeChoice(choice, cookieDomain)`.

`APPEARANCE_ENABLED` stays in each app: true on Dev or a local machine only, until AO-800 completes.
The cookie `av_theme` is on the parent domain, so the choice follows the person across modules.
The database table `user_preferences.theme` is the source of truth; the cookie is a fast copy.

## 2. Convert a module's colours

1. **Count first.** `node tools/theme/colour-inventory.mjs <repo>` lists typed colours (hex, rgb/hsl,
   brand constants, Tailwind palette classes, leftover `dark:` classes). Emails, API routes and PDFs
   are skipped: they stay light.
2. **Role file.** One CSS file (the Launcher's is `app/launcher-theme.css`). Name roles
   `--<prefix>-<kind>-<role>-<original hex>`, for example `--lx-text-muted-6b7280`. The Light value is the
   original colour, always. Dark values go in
   `@media screen { html[data-av-theme="dark"]:has(.av-themed) { ... } }`.
3. **Marker.** Put `<span className="av-themed" />` in the signed-in layout so public pages
   (login, share links) stay light.
4. **Work in colour-only batches.** One batch changes colours and nothing else, so each can be proven.
5. **Sweep list.** Hex codes, `rgb()/rgba()/hsl()`, Tailwind arbitrary values (`bg-[#fff]`),
   Tailwind palette classes (`text-gray-500`), JS constants such as `NAVY`, and **text coloured with the brand navy
   constant or `var(--brand-*)` variables**. This last group is the AO-798 lesson: searching only
   for hex codes misses them.
6. **Leave alone:** email templates, PDF generators, print-only styles, and panels that are dark by design
   (`data-tone="dark"`).
7. **shadcn `.dark` block:** retire it and retarget `@custom-variant dark` to `html[data-av-theme="dark"]`.
8. **Estimation** has its own `data-theme`; map it to `data-av-theme`, do not run two systems.

**Tailwind 4 shortcut (tested).** `text-gray-500` compiles to `color: var(--color-gray-500)`, so
overriding `--color-gray-*` under the dark selector re-colours every palette class at once. Good for
palette-heavy modules (Scope, Estimation, Portal). Caution: `--color-white` is also used for white text
on gold or dark buttons, so do not flip it.

## 3. Charts and print

Charts (Recharts in Vantage, Agile, Scheduler, Time, Estimation) take colours from
`--av-chart-*` through `chartVar()` and `chartSeries(n)` from `@comet/ui/theme`. Never leave an
axis, grid line, tooltip or series as a fixed colour. Print and PDF force Light because every dark
rule is inside `@media screen`; do not add a dark rule outside it (a test fails if you do).

## 4. Prove Light did not change

```
node tools/theme/light-proof.mjs <repo> --base <commit> --head <commit|WORKTREE> \
  --roles <role-css> [--aliases <css> ...] [--allow-file <path> ...]
```

It puts every role back to its Light value, normalises spelling, and compares each changed file with
the original. Every file must say PROVEN identical, apart from files you list with `--allow-file`
(the layout marker, the CSS entry file). Run on the Launcher's AO-798 work it proved 54 of 57 files
identical and 2 allowed structural differences (the third was the role file itself).

## 5. Review Dark and hand over

Open every screen in Dark. Text must reach contrast 4.5 against its background (3 for large text
and icons). Check the top bar menus, modals, tables, forms, charts, empty states and print preview.
Then the usual gate: smoke tests on Dev (state the environment), security review, Light screenshots
before and after.

## 6. Size and order for AO-800 (typed colours: hex / rgb-like / brand constants / palette classes)

| Module | Rough total | Notes |
|---|---|---|
| Stakeholders | ~430 | start here |
| Agile | ~350 | 8 `dark:` leftovers, charts |
| Time | ~800 | charts, money screens (Tier 3) |
| Scheduler | ~1,090 | charts, heavy hex use |
| Vantage | ~1,260 | 6 `dark:` leftovers, charts |
| Estimation | ~1,470 | own `data-theme`, charts |
| Scope | ~1,800 | palette-class heavy |
| Portal | ~1,450 | no Dev or Staging: goes straight to Production, do last and separately |

## 7. Open items

The dashboard Light set is not contrast-checked. Light still has purple badges (tier, PM role,
Waterfall, aurora glow) that conflict with the AO-2325 palette; Dark uses blue. The Drift Guard floor
stays at 0.7.0 until Staging and Production move.
