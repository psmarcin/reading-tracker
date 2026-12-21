## Context

sw.js has no version number on purpose: it compares file contents and offers a reload. The repo has no tags or releases. GitHub runs CI and deploys; git.pshome.pl holds the issues and has Actions off. `gh` and `tea` (login `pshome`) are both set up locally.

## Goals / Non-Goals

**Goals:** one hand-written changelog that feeds the in-app sheet and both hosts' releases, with no build step.

**Non-Goals:** popup text generated from commits; syncing "seen" across devices; CI on git.pshome.pl; changing the "New version ready" prompt; auto-dismissing the sheet.

## Decisions

- **`js/changes.js` as ES module data.** The app imports it (cached offline via sw.js FILES) and node imports it for release notes. Alternative: `CHANGELOG.md` parsed in the browser: more code and a markdown parser for one list. Versions are CalVer (`YYYY.MM.DD[.N]`) so the reader reads them as dates.
- **Which entries to show: pure `L.unseenChanges(changes, seen, hasData)`** in logic.js:
  - `seen === changes[0].version` → none
  - no `seen` → `hasData ? [changes[0]] : []` (fresh install is silent)
  - `seen` at index i → `changes.slice(0, min(i, 5))`
  - `seen` not in the list → `[changes[0]]`
- **Startup** (app.js, after the first `render()`): compute, store `changes[0].version` in `reading-tracker-seen` before showing (a crash never loops the sheet), show only when no other dialog is open. Side key rather than a blob setting: a blob field would sync and trigger saves and merges for a per-device UI fact.
- **Sheet** in a new `news.js`: content with `html\`\`` from ui.js (one heading per version, a list of items), `#news` opened with `showModal()`, the sheet itself focused (iPhone keyboard rule), Close and backdrop close it. Its `actions` merge in app.js; 530-handlers keeps keys unique.
- **Release notes script** `test/release-notes.mjs` (node stdlib): `--version` prints the top version; without flags prints the items as bullets, then `## Code` with `git log --no-merges --format='- %s' <prev>..HEAD`, prev = `git describe --tags --abbrev=0 --match 'v*' --exclude v<version>`; no prev → "First tagged release" and no list.
- **GitHub release from CI** (the reader's choice): the deploy job, after the deploy steps, runs `gh release view v$V || node test/release-notes.mjs | gh release create v$V --target $GITHUB_SHA --title $V --notes-file -` with `GH_TOKEN`. The deploy job (push to main only) gets `contents: write` and checkout `fetch-depth: 0`. A push with no new version finds the release and does nothing.
- **git.pshome.pl release from `just`**: `just release` fetches tags from origin and prints the version and notes (plan only); `just release apply` creates the release with `tea release create --login pshome --repo psmarcin/reading-tracker --tag v<V> --target main`, skipping a version that already has one. Run after the GitHub deploy, when main is pushed to both remotes.

## Risks / Trade-offs

- [Two branches edit the top entry of changes.js] → a small merge conflict, resolved by hand at merge time.
- [A user-visible change forgets its entry] → it ships with no sheet and no release; CLAUDE.md's Workflow names the rule.
- [Release step fails after a good deploy] → the job shows red while the site is live; re-run the job or create the release by hand with the same script.
- [git.pshome.pl release forgotten] → the GitHub release still exists; `just release apply` can run any time later.

## Migration Plan

No data change. The first deploy creates the first tag and release; the reader sees the seeded entry once. Rollback to an older deploy leaves `reading-tracker-seen` unused.
