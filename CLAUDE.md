# @comet/ui — Repo Notes

**What this repo is:** The shared UI package for AltaVue, so a fix is made once here instead of in nine repos. It holds the field tooltip help system, comments and @mentions, date helpers, finance wording, the AltaVue top bar and its build check, and the unit list and dropdown. The README lists each piece with its version.

**Its part of the stack:** A TypeScript / React package that every module imports. There is also a `connector` folder and a `bin` folder. Read the README before touching either.

**Which AltaVue modules live here:** None. It serves all of them. The package keeps the old Comet name, so do not rename it.

**Anything specific to this repo:**
- Every change ripples to every module. Treat it as Tier 3 and name every module that needs retesting. Consuming repos adopt a new version on `dev` first.
- Import the tooltips from `@comet/ui/help`, never from the root `@comet/ui`. The root entry carries the whole comment editor and adds about 430 KB to every page that imports it.
- The top bar and its `verify` check exist to stop the bar drifting between modules. Do not work around the check.
- Update the version and the contents list in the README with every release.
- Only `main` exists here. The consuming repos' Dev and Staging are where a change gets tested.

---

@docs/ALTAVUE-PLAYBOOK.md
