# @comet/ui

Shared internal UI for the AltaVue platform. One copy of the common components,
imported by every module — so a fix is made once here instead of in nine repos.

Contents:

1. the **field-level tooltip help system** (piloted in Tracker, packaged from
   Agile) — v0.1.0
2. the **comments and @mentions** components — v0.2.0
3. **`@comet/ui/dates`** — calendar days and moments in time (AO-2012) — v0.3.0
4. **`@comet/ui/finance`** — contract value and margin wording (AO-1999) — v0.3.0
5. **`@comet/ui/help`** — the tooltip help system on its own (item 1, without
   the comment editor) — v0.3.1
6. **`@comet/ui/topbar`** — THE AltaVue top bar, and **`@comet/ui/verify`**,
   the build check that keeps it from drifting (AO-2063) — v0.4.3 (v0.4.1: type file
   for `@comet/ui/verify`; v0.4.2: the bar stays pinned below the Dev/Staging
   ribbon and the search box clears on a new page; v0.4.3: search hides results
   that open in a module the person cannot open)
7. **`@comet/ui/units`** and **`@comet/ui/units/select`** — the one AltaVue unit list and its dropdown (AO-993) — v0.5.1
8. **`@comet/ui/theme`** — the glass look: theme variables, buttons, chips, sidebar highlight (AO-2321), the dashboard look (AO-2331, v0.7.0), the dark colour set (AO-798, v0.8.0), and chart colours plus print-forces-Light (AO-799, v0.9.0) — v0.9.0
9. **`@comet/ui/appearance`** — the Appearance kit: start-up script, cookie helpers and the sync component, moved out of the Launcher (AO-799) — v0.9.0

> **Import the tooltips from `@comet/ui/help`, not from `@comet/ui`.** The root
> entry also carries the comment editor. In a webpack build, importing the root
> entry from a client component ships the whole editor (~430 KB) to every page,
> even if the module never shows a comment box — found in Agile during AO-2005.
> Use the root entry only in a module that actually renders comments.

Items 3 and 4 are separate, React-free entry points. Importing them does not
load the tooltip or comment-editor code, so none of it reaches the app's build
output. npm still *installs* this package's dependencies (TipTap, and `radix-ui`
as a peer), so an app that uses only these entry points (the Launcher) carries
them in `node_modules` without shipping them. None of them have install
scripts (checked for v0.3.0, AO-2005).

> Plain version: this is the single home for the little help-tooltip components.
> Each app still keeps its own help *text* (its `data/tooltip-glossary.json`);
> only the components live here.

## What it exports

- `FieldHelp` — wraps any label/column-header text; shows a help tooltip on
  hover/focus when the glossary has an entry for the field id.
- `FieldLabel` — drop-in replacement for a form `<Label>` that adds the help.
- `FieldHelpProvider` — supplies a module's glossary to the components.
- `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipProvider` — the Radix
  tooltip primitives, themed for COMET.
- `Label` — the shadcn-style label the components build on.
- `FieldHelpEntry` — the glossary entry type.

## How a module adopts it

1. **Add the dependency** (in the module's `package.json`):

   ```json
   "@comet/ui": "github:mmcdaniel-saber/comet-ui#main"
   ```

   (Pin to a tag like `#v0.1.0` once you start cutting releases — see
   "Versioning" below.)

2. **Transpile it** — in `next.config.ts`:

   ```ts
   const nextConfig: NextConfig = {
     transpilePackages: ['@comet/ui'],
     // ...rest
   }
   ```

   The package ships TypeScript source (no build step); Next compiles it.

3. **Provide the glossary once**, high in the app (e.g. root `layout.tsx`):

   ```tsx
   import glossary from '@/data/tooltip-glossary.json'
   import { FieldHelpProvider, type FieldHelpEntry } from '@comet/ui/help'

   <FieldHelpProvider glossary={glossary as FieldHelpEntry[]}>
     {children}
   </FieldHelpProvider>
   ```

4. **Use the components** at any label/header:

   ```tsx
   import { FieldLabel, FieldHelp } from '@comet/ui/help'

   <FieldLabel fieldId="user_story.story_points">Story Points</FieldLabel>
   <th><FieldHelp fieldId="budget_weekly_cost.variance">Variance</FieldHelp></th>
   ```

   A module that already had local copies can instead point its existing
   `@/components/FieldHelp` and `@/components/ui/tooltip` files at this package
   (one-line re-exports) so none of its call sites change. That's how Agile
   adopted it.

## Theme contract

The tooltip styling uses CSS variables the consuming app must define (the
standard COMET aurora-glass tokens):

- `--color-text` — tooltip background (navy, e.g. `#0a1628`)
- `--color-text-subtle` — the dotted underline on hover/focus
- `--color-accent` — the keyboard focus ring (gold)

Every current module defines these in `app/globals.css`.


## Units of measure (v0.5.1, AO-993)

AltaVue has **one** list of units of measure for the whole platform — 243 units loaded from Saber's Universal Unit of
Measure workbook into two database tables, `unit_catalog` and `unit_aliases`. Customers read it; only Saber changes it,
by migration. This package is the one shared way to use that list on a screen.

> Plain version: every module shows the same unit dropdown, with the same names, the same symbols and the same
> hover definitions. Fix or improve it here once and every module gets it.

Two entry points:

- **`@comet/ui/units`** — plain logic, no React: `resolveUnit` (what does a stored value mean?), `searchUnits`,
  `unitsForMenu`, `groupUnits`, `cleanUnitRows`, `cleanAliasRows`, and the column lists `UNIT_COLUMNS` / `ALIAS_COLUMNS`.
  Safe in a server component, a server action or a test.
- **`@comet/ui/units/select`** — the screen pieces: `UnitSelect` (the dropdown), `UnitLabel` (a unit inside a table or
  sentence, with the meaning on hover) and `UnitListProvider` / `useUnitList` (read the list once per page).

```tsx
import { UnitListProvider, UnitSelect, UnitLabel } from '@comet/ui/units/select'

<UnitListProvider client={supabase}>        {/* reads the list once, shared by everything below */}
  <UnitSelect value={line.unit} onChange={(code) => setLine({ ...line, unit: code })} ariaLabel="Unit" />
  ...
  <td><UnitLabel value={line.unit} /></td>   {/* "hr", hover: "Hour (HR) — ..." */}
</UnitListProvider>
```

What the dropdown does: shows the Core units grouped by category; "Show all units" adds the Extended ones; typing
finds a unit by code, symbol, name or a known spelling ("hrs", "sq ft", "cu yd") and also looks at Extended units;
the specification/utility units (pressure, voltage …) are never offered in quantity menus; a definition strip shows
what the highlighted unit means; the **code** is stored (`FT2`). Each row in the list, and the closed dropdown, shows the unit's **name** once ("Square foot"); its code, symbol and meaning are in the hover text and the strip at the bottom of the list. Read-only labels in tables show the **symbol** (`ft²`). (v0.5.1: rows previously repeated symbol, name and code.)

A stored value nobody can safely convert (old free text such as `NIGHT`, or an ambiguous `TON`) shows a
**"Needs a unit"** flag on screen with the old text beside it. Nothing is ever written into the field for that — it is
only a flag, and choosing a unit replaces it.

**The matching rules mirror the database function `unit_normalize()`** (exact code, then a known spelling that is safe to
convert, then a code in another case, then the unit's name). `src/units/units.test.ts` holds answers taken from the
database itself. If you change the matching rule on either side, change both and run the test.

Like the comment components, this package has no database dependency: `useUnitList` takes the app's own Supabase client
and only calls `from('unit_catalog').select(...)` and `from('unit_aliases').select(...)` on it. The unit tables are
readable by any signed-in user with a full or field seat.

Styling is self-contained (one `<style href="aus-units-v1">` that React 19 puts in the page head once), so the control
looks right in every module without Tailwind scanning this package.


## Comments and @mentions (v0.2.0)

`CommentThread` is the discussion attached to one record. `CommentComposer` is
the rich-text box on its own. `validateCommentDoc` is the security boundary.

> Plain version: this is the shared "comment box" used across AltaVue. It knows
> how comments look and behave; it does not know anything about the database.
> Each app passes in the comments and supplies the save handlers.

### Why the components take data instead of fetching it

`@comet/ui` has no Supabase dependency and must not acquire one — each app wires
up authentication its own way, and a shared component that reached for a database
client would have to know about all of them. So the module owns the data and the
shared component owns the behaviour, exactly as `FieldHelpProvider` works.

In practice each app writes one thin wrapper (perhaps 80 lines) that calls its
own server actions and renders `<CommentThread>`.

### The security model

A comment travels as a structured TipTap document, never as HTML.

1. **On the way in**, the server action calls `validateCommentDoc`, which walks
   the document and rebuilds it from an allow-list of node types, mark types, and
   attributes. Link targets must match `^https?://`. Anything unrecognised is
   dropped, not "cleaned".
2. **On the way out**, `CommentBody` renders that JSON as React elements. There
   is no `dangerouslySetInnerHTML` anywhere in this package.

That pairing is why AltaVue needs no HTML sanitiser library: untrusted markup
never exists in the first place. It is the same model
`comet-customer-portal/src/components/KbMarkdown.tsx` already uses.

`validateCommentDoc` has no React and no browser dependency, so it runs in Node
inside a server action. **Always call it on the server.** A check in the browser
is a convenience, not a control.

`src/comments/doc.test.ts` holds the adversarial test cases — `javascript:` and
`data:` links, unknown nodes and marks, `onclick` attributes, forged mention ids,
control characters, and depth/node/length bombs. Run it with
`npx tsx src/comments/doc.test.ts` after any change to the allow-lists.

### Usage

```tsx
'use client'
import { CommentThread, type CommentRecord } from '@comet/ui'

<CommentThread
  comments={comments}                 // CommentRecord[] you loaded
  currentUserId={userId}
  currentUserIsAdmin={isAdmin}
  enabled={commentsEnabled}           // false renders NOTHING, not an error
  onSubmit={(doc, text, parentId) => postComment({ doc, text, parentId })}
  onEdit={(id, doc, text) => editComment({ id, doc, text })}
  onDelete={(id) => deleteComment(id)}
  onSearchMentions={(query) => searchMentions(projectId, query)}
/>
```

`enabled={false}` rendering nothing is deliberate: it lets the thread be dropped
into a screen before that surface has been registered for comments in the
database, so rollout happens one module at a time with no code changes.

### What the editor produces

Bold, italic, strikethrough, inline code, bullet and numbered lists, links,
block quotes, code blocks, emoji, and @mentions — and nothing else. Headings,
horizontal rules, and underline are switched off on purpose, and the editor's
configuration matches the validator's allow-list exactly, so nothing a person
types is silently discarded on save.

**No attachments.** AltaVue already has two attachment mechanisms; a third would
be a maintenance liability.

### On @mentions

Only people who hold an AltaVue login can be mentioned. External stakeholders
without a user account are neither mentionable nor emailed. `onSearchMentions`
should call the server, which should serve the list from a database function
rather than querying `profiles` from the browser.

### A note on cmdk

The mention picker is deliberately **not** built on cmdk, even though cmdk is
available in Tracker. cmdk takes keyboard focus to run its own filtering, but a
mention picker must leave the caret in the editor, because the person is still
typing. `MentionList` instead receives arrow and Enter keys forwarded from the
editor through TipTap's `onKeyDown`, which is how the suggestion plugin is meant
to be used. It is styled to match the command palette.

### Extra theme tokens used by the comment components

On top of the tooltip contract above:

- `--color-surface`, `--color-background` — the composer and popover backgrounds
- `--color-muted` — inline code, code blocks, hover states
- `--color-border`, `--color-border-strong` — outlines and quote bars
- `--color-text`, `--color-text-muted`, `--color-text-subtle` — text hierarchy
- `--color-accent`, `--color-accent-text` — the Comment button and mention chips
- `--color-danger` — the delete confirmation

Every current module defines these in `app/globals.css`.

## Dates — `@comet/ui/dates` (v0.3.0, AO-2005)

> Plain version: the one copy of the date rules that stop AltaVue showing a date
> a day early for anyone outside UTC. It used to be copy-pasted, byte for byte,
> into eight repos.

The code was moved unchanged from the apps' `lib/dates.ts` (the long comment at
the top of `src/dates/index.ts` explains calendar days versus moments). It has no
React, browser or server dependency.

What stays in each app: `lib/requestTimeZone.ts` (reads the time-zone cookie on
the server) and the `useViewerTimeZone()` hook / `<LocalTime>` component. Those
are tied to Next.js and React, so they are not shared.

## Contract value and margin — `@comet/ui/finance` (v0.3.0, AO-2005)

> Plain version: every sentence AltaVue shows about a project's contract value
> and margin, written once, so Vantage, the Launcher and Agile can never say the
> same number two different ways.

Exports `CONTRACT_TYPES`, `ProjectFinancials`, `normaliseProjectFinancials` (raw
`project_financials` row → typed, null-safe), `formatMoney`, and
`contractSummary(financials, timeZone?, { budgetLocation? })`.

`budgetLocation` is for an app with no Budget tab of its own — the Launcher
passes the module name so the "create a cost budget" sentence tells the reader
where to go. Leave it out where the Budget tab is on the same project.

**What is deliberately not here:** reading the `project_financials` view and the
`user_can_access_budget` permission check. Both need the app's own Supabase
client, and this package has no database or auth dependency and must not
acquire one (see "Why the components take data instead of fetching it" above).
Each app keeps those two small functions in its own `lib/projectFinancials.ts`.

## How an app adopts the dates and finance entry points

Keep the app's existing file and turn it into a forwarder, so none of the
app's imports change:

```ts
// lib/dates.ts
export * from '@comet/ui/dates'
```

```ts
// lib/projectFinancials.ts — shared wording + this app's own data access
export * from '@comet/ui/finance'
// ...then the app's fetchProjectFinancials() and canViewProjectMoney()
```

Never add logic to a forwarder. A change goes here, gets a new tag, and each app
bumps to it.

Run the tests after any change to either entry point:

```
npm test
```

## Requirements

Peer dependencies (already present in every module): `react` 19+,
`react-dom` 19+, `radix-ui` 1.4+.

Real dependencies added in v0.2.0, installed automatically with the package:
`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-mention`, `@tiptap/pm`.
TipTap 3's StarterKit already contains Link, so no separate link extension is
installed. The package still ships raw TypeScript with no build step — consumers
keep `transpilePackages: ['@comet/ui']`.

## Versioning

Every module pins a git tag (`#v0.3.0`), so each one updates on its own schedule.
Bump `version` in `package.json` and create the matching tag when you publish a
change.

Once AO-2005 has shipped: Vantage and Launcher on v0.3.0, Agile on v0.3.1;
Estimation, Scheduler, Scope and Time on v0.1.0 with their own `lib/dates.ts`
(identical to the shared copy). The Customer Portal does not use this package
and keeps its own `src/lib/dates.ts`.

## The platform top bar — `@comet/ui/topbar` (AO-2063, v0.4.0)

> Plain version: there is exactly one top bar in AltaVue, and it lives here.
> Every signed-in page in all eight apps shows it — app switcher, module name,
> global reports, global search, help, profile avatar. No app can change it,
> leave a piece out, or keep its own copy: the build fails if one tries.

### The three layers

1. **One copy, no options.** `PlatformTopBar` takes the module and the data it
   shows, and nothing else — no slots, no style props, no optional pieces. The
   module registry, app switcher, reports menu, search, help button, avatar
   menu, link rules and styling are all in `src/topbar/`. Styling is plain CSS
   shipped with the component (an app's Tailwind does not scan this package).
   **No database or auth code here** (shared package rule 1): the bar is
   display-only.
2. **One spot per app.** Each app renders the bar once, in
   `app/(app)/layout.tsx`, through `components/PlatformTopBarConnector.tsx`.
   Every signed-in page lives under `app/(app)/`. Route groups do not change
   URLs. The only pages allowed outside are listed per module in
   `PUBLIC_PAGES` in `bin/verify.mjs` — adding one needs a release.
3. **A check that blocks the build.** Each app's `next.config.ts` calls
   `verifyPlatformTopBar()` from `@comet/ui/verify`; it runs on every
   `next build` (Vercel included) and `next dev`. The Drift Guard (altavue-auth)
   runs the same rules on GitHub, plus "pins the current version" and "the
   next.config call is present".

### Search shows only what the person can open (v0.4.3)

`comet_search` returns what the database lets the person read. A field seat
(or a Core seat without the add-on seat for a module) can read the projects
and tasks they are on — Time needs them — but cannot open Vantage, Agile or
Scope. The bar therefore drops any result whose destination module is locked
for them (`openableResults()` in `src/topbar/search.ts`, using the same module
access the switcher shows). Display only: each module's guard still refuses on
arrival. While access is loading or cannot be read, nothing is dropped.

### The connector

`connector/PlatformTopBarConnector.tsx` is copied **byte for byte** into every
app at `components/PlatformTopBarConnector.tsx` (line endings are ignored). It
reads the signed-in person, `getModuleAccess()`, the `report_registry` list and
`comet_search` through the app's own `@altavue/auth` client, and passes them
in. Sign out is the call every app already used: `signOut()` then `/login`.
The module comes from a two-line `lib/platformModule.ts`:

```ts
import type { PlatformModuleKey } from '@comet/ui/topbar'
export const PLATFORM_MODULE: PlatformModuleKey = 'agile'
```

Keys: `dashboard` (Launcher — shows SUPER ADMIN under `/super-admin`),
`scoping`, `estimation`, `tracker` (Vantage), `agile`, `scheduler`, `time`,
`stakeholders`. The Customer Portal is not covered — it is a separate
customer site with its own header.

### What the build check fails on

- `lib/platformModule.ts` missing or not exactly the two-line form.
- The connector missing or different from the canonical copy.
- `app/(app)/layout.tsx` missing or not rendering `<PlatformTopBarConnector />`.
- A `page.tsx` outside `app/(app)/` that is not on the module's public list
  (or a public page placed inside it).
- A file named `TopBar`, `AppSwitcher`, `ReportsDropdown`, `GlobalSearch`,
  `AppHeaderActions` or `NavHeader`, or any import of one.
- Anything other than the connector importing `@comet/ui/topbar`.
- `@comet/ui` not pinned as `github:AltaVue/altavue-ui#vX.Y.Z`, or a different
  version installed than the one pinned.

Run it by hand: `npx comet-ui-verify` in an app folder.

### Changing the top bar

Change it here, tag a new version, and move **all eight apps up together**
(the Drift Guard fails any app left behind). Never edit the connector inside an
app. Links: module links follow the host the page is on (dev / staging /
production, altavue-app.com or comet-app.com); the Portal is always production
(AO-1918). Tests: `npm test` (`src/topbar/topbar.test.ts`, `bin/verify.test.mjs`).

## The glass look — `@comet/ui/theme` (AO-2321, v0.6.0; palette v0.6.1)

One central set of theme variables (`src/theme/styles.ts`, `THEME_CSS`) holds
every colour, glow, border and shadow the glass look uses. `PlatformTopBar`
renders it, so every signed-in page in all eight apps has it without any app
loading it separately.

**Light and dark.** The variables come in a light set (`:root` and
`html[data-av-theme="light"]`) and a dark set (`html[data-av-theme="dark"]`,
filled in at v0.8.0 for AO-798). Setting `data-av-theme="light"` or `"dark"` on
`<html>` switches every colour; no component changes. The dark set only lists
what differs from light, so a name missing from it falls back to the light
value. The attribute is `data-av-theme` because Estimation already uses
`data-theme` for its own screens. The sidebar, top bar and search are dark glass
in both themes (the "chrome" block). Brand gold, the gold buttons and the red
delete buttons are the same in both. `src/theme/contrast.test.ts` reads both
sets and fails `npm test` if a text pairing drops below WCAG AA.

**Classes apps use** (styles come from `THEME_CSS`; button, chip and panel
classes sit in Tailwind's `components` layer so a one-off utility on a single
element still wins):

- `av-btn` plus one of `av-btn-primary` (gold glass), `av-btn-secondary`
  (clear glass), `av-btn-dark` (on dark areas), `av-btn-danger` (red glass),
  `av-btn-danger-quiet` (clear glass, red text); sizes `av-btn-sm`,
  `av-btn-xs`, `av-btn-lg`, `av-btn-icon`. `glassButton(variant, size)` builds
  the string.
- `av-chip`, selected with `data-selected="true"` or `aria-pressed="true"`.
- `av-filter-panel`, `av-page-wash`.

**Sidebar.** Put `<SidebarPill activeKey={pathname} />` as the first child of
the menu container and mark the current item `data-active="true"` (with
`aria-current="page"`). The pill slides to the marked item, follows collapse,
resize, fonts and scrolling, and never slides on a page load or with reduced
motion. The sidebar glows are background layers of `.comet-sidebar`, so they
can never block a click.

**Fallbacks.** Under 768px, with reduced transparency, or without backdrop-blur
support, the frosted pieces switch to solid fills (no blur). With reduced
motion there is no slide, hover movement or light sweep.

### v0.6.1 — Arctic Ice + Champagne Gold (AO-2321 part 2, AO-2325 step 1)

The theme variables move from Saber navy #0A1628 and gold #C9A84C to the
approved palette: navy #0B2A3D, darker blue #104E6F, blue #1E7EA0, bright
#4DB6D6, tints #A9E4F7 / #E6F8FF, gold #D1A450, gold hover #A66B2E, soft gold
#F2D7A4, cream #FFF5E1, text-only browns #5C3311 / #2E1A05, orange warning
#C2410C. The in-between shades, the colour rules, the contrast ratios and the
contrast figures are written at the top of `src/theme/styles.ts`.

New variables apps may use: `--av-blue-deep`, `--av-blue`, `--av-blue-bright`,
`--av-blue-tint`, `--av-blue-tint-soft`, `--av-gold-hover`, `--av-cream`,
`--av-gold-text`, `--av-gold-text-strong`, `--av-warning`, `--av-warning-tint`,
`--av-warning-text`, `--av-focus-ring`, `--av-surface-tint`, `--av-backdrop`
(drawer and pop-up backdrop), `--av-sidebar-bg`.

Also in v0.6.1: the sidebar fill comes from `--av-sidebar-bg` (overrides each
app's typed navy), the keyboard focus ring on light pages is #A66B2E (the gold
ring was 2.3:1), the top bar fits a phone screen (brand column drops to the
logo under 641px), and the unit dropdown reads the theme colours.

### v0.8.0 — the dark colour set (AO-798, Epic AO-796)

The dark set of the theme variables is filled in: page `#061923`, surfaces
`#0B2A3D` / `#0F3A52` / `#104E6F`, text `#E6F8FF`, muted text `#A3BFCC`, soft gold
`#F2D7A4` for gold text and the focus ring, `#4DB6D6` for links. Nothing is shown
in dark until an app sets `data-av-theme="dark"` on `<html>`; the Launcher does
this from the person's Appearance choice, and the other modules follow in AO-799
and AO-800.

New role variables (both themes): `--av-surface-raised`, `--av-border`,
`--av-border-strong`, `--av-input-bg`, `--av-link`, `--av-success-text`,
`--av-success-tint`, `--av-danger-tint`, `--av-border-panel`, `--av-text-faint`,
`--av-hover-bg`, `--av-topbar-panel-shadow`. Pages use these instead of typing a
colour. The top bar dropdown panels now read the last five (they used fixed light
greys); the light look is unchanged. `color-scheme` is set per theme so the
browser's own controls and scrollbars match.

Modules to retest after adopting v0.8.0 (all eight): Launcher, Vantage, Scope,
Estimation, Agile, Time, Scheduler, Stakeholders. In light nothing should look
different; open the top bar's app menu and avatar menu in light to confirm.

### v0.9.0 — the shared Appearance kit, chart colours, print (AO-799, Epic AO-796)

**New entry point `@comet/ui/appearance`.** The pieces the Launcher built for AO-798 now live
here so every module wires Appearance in the same way: `THEME_BOOT_SCRIPT` (the tiny script that
sets Light or Dark before the page paints; byte-for-byte the Launcher's), the cookie helpers
(`saveThemeChoice`, `readThemeCookie`, `parseThemeChoice` and friends), and `<ThemeSync>`, which
keeps the screen in step with the saved choice (database wins, re-checks when the tab regains
focus, follows the computer's own Light/Dark setting live in System mode). Each app supplies two
small lookups, who is signed in and what theme is saved for them, so the kit never touches an app's
database code. `APPEARANCE_ENABLED` (Dev only until AO-800) stays in each app on purpose.

**Print always prints Light.** The dark colour set is now inside `@media screen`, so printing and
PDF export ignore Dark. A test fails if a dark rule is ever written outside it. The dashboard
look follows Appearance on screen only; `data-tone="dark"` panels stay dark by design.

**Chart colours.** New roles in both sets: `--av-chart-label`, `-axis`, `-grid`, `-tooltip-bg`,
`-tooltip-border`, `-tooltip-text` and six series colours `--av-chart-series-1..6`. Helpers
`chartVar(role)` and `chartSeries(n)` come from `@comet/ui/theme`. Contrast tests cover them.

**Tools for converting a module** (in `tools/theme/`, not shipped to apps): a colour counter, and a
proof tool that shows every changed line still has the same Light colour. See
`docs/THEME-RECIPE.md`.

Modules to retest after adopting v0.9.0 (all eight): Launcher, Vantage, Scope, Estimation,
Agile, Time, Scheduler, Stakeholders. In Light nothing should look different. Only the Launcher
uses `@comet/ui/appearance` at this version.
