# TooToo Next — Development Journal

## 2026-11-26

* Theo's iframe gimmick is supported
* added: added txt = txt.replace( /\<!--@@@/, "" ).replace( /\@@@--\>/, "" );
* //Read me appears at top ~ already supported
*   headingFont: '"Windsor", serif',     // heading + title face
  headingFontUrl: 'https://pushme-pullyou.github.io/assets/fonts/Windsor%20Regular.ttf',
* Titles header bar to use current font
## 2026-11-22 Header title

Settled 2026-11-22, and added to [SPEC.md](SPEC.md) §6 (Header). For the next release.

**Left to right:**

1. **Icon:** the `faviconFile` image; when none is set, a small GitHub mark. It links to the repo on GitHub: `https://github.com/<owner>/<repo>`.
2. **Owner:** the owner's GitHub login as-is (e.g. `pushme-pullyou`), linking to their home page: `https://<owner>.github.io`.
3. **Repo:** the repo name, linking to its Pages site: `https://<owner>.github.io/<repo>`. Always the Pages URL; checking whether the repo has Pages stays "Later".
4. **App name:** `appName` from the settings block (e.g. "TooToo Next"), linking back to the start: this page with no file open. Left out when it only repeats the repo name ("TooToo Next" after `tootoo-next`, ignoring case, spaces and punctuation).
5. **Subtitle:** `subtitle`, as today.

**The owner's own site repo** (`<owner>/<owner>.github.io`): leave out the repo; show only the owner, linking to `https://<owner>.github.io`. Example: [pushme-pullyou](https://pushme-pullyou.github.io).

**Local folders:**

* A clone of a GitHub repo: owner / repo links as usual, with 📂 in front to show the files come from disk.
* No GitHub repo: 📂 and the folder name in place of owner / repo, with no links.

**No repo known:** owner and repo are left out, and the icon links nowhere.

## File header: the file on GitHub

Settled 2026-11-22, and added to [SPEC.md](SPEC.md) §6 (File header). For the next release.

* A small GitHub mark before the breadcrumbs, linking to the open file on GitHub: `https://github.com/<owner>/<repo>/blob/<branch>/<path>` (`HEAD` when no branch is set). Same tab.
* The breadcrumbs drop the repo name at the start (the mark leads to the repo): `folder / … / file`. Folders still link to their README.
* **↗ New tab** stays: it opens the raw file, this opens the GitHub page.
* A local clone links to the pushed file, titled "on GitHub (may differ from your local copy)". No GitHub repo, no mark.


## 2026-11-21

* **Repo started.** A new sibling repo for the TooToo and Dolittle rebuild, so
  today's Dolittle, production and the 16 installs stay untouched on r1 while the
  new design takes shape. It is a local git repo only for now, with no GitHub
  remote.

* **First decisions**, recorded in [SPEC.md](SPEC.md) §3:
  * Fresh start.
  * Pull releases, not push.
  * Notify-only update check.
  * Config embedded in `index.html`.
  * One core plus views and loaders.
  * Same vanilla, `file://` constraints.
  * Hand-doable swap for any installer.
  * A new sibling repo.

* **Next:** work through the open topics in SPEC.md §10 one at a time, then derive
  a staged build prompt from the settled spec.

* **v1 scope agreed** (SPEC.md decisions 9–11, §6):
  * Browser view only; Hub and Gallery come next.
  * Local files through a folder picker, which replaces the side-by-side trick.
  * Today's features carried, except a few moved to later: branch switcher,
    smart Pages links, hover counts, SheetJS, notebooks.
  * PDF, CSV and HTML become loaders fetched on demand.
  * The self-test moves to the test pages.

* **Config block and swap agreed** (SPEC.md decisions 12–15, §4, §5):
  * The block is today's `window.TOOTOO_CONFIG = { … }` between
    `TOOTOO-CONFIG-START` / `END` markers early in `<head>`, so each install
    migrates by paste.
  * A fresh release lists every key, commented.
  * The update notice offers **Download updated index.html**, with the page's
    own block inserted into rN.
  * No config editor in v1.
  * Still to check: whether a `file://` page can fetch from the release site
    (CORS).

* **Release host agreed** (SPEC.md decisions 16–19, §5):
  * Releases stay in `pushme-pullyou/tootoo`: frozen `releases/rN/`, the root
    `index.html` as the latest release, and a GitHub Release page per rN.
  * Installs read `releases/latest.json` on Pages, which allows cross-origin
    fetches and uses no API quota.
  * The check runs at most once a day.
  * Config keys `checkForUpdates` and `updateUrl`.
  * The notice is shown only on `file://` or when a token is saved, so public
    readers never see it.

* **Browser tests** (a scratch test page, Chrome 157 via `file://`):
  * Passed: fetching r1 from GitHub Pages, a readable 404 for `latest.json`, and
    the merged-file download. The swap download (decision 13) works.
  * The folder picker exists, but the first tries ended in `AbortError`. Still
    open.

* **Folder picker settled** (SPEC.md decision 10, §10):
  * The picker failed in Chrome 157 on every site, with no dialog. Cause: a
    Chrome 157 bug, fixed by updating to 158.
  * In Edge it read `G:\…\theo-armour-sandbox` (603 files) in 0.6 s from
    `file://`. After a fresh visit it reused the stored folder with one
    permission click.
  * The folder-upload input (`webkitdirectory`) works in every browser.
  * Decision 10 is now: picker first with "Reopen last folder", falling back to
    the upload input when the picker is missing or fails.

* **Architecture agreed** (SPEC.md decisions 20–23, §4):
  * Classic `<script src>` files that run straight from `src/index.html`; the
    assembler only inlines them, with no dev/production split.
  * One `state` object with one writer per field, plus `on` / `emit` events.
  * marked and DOMPurify at startup; other libraries on demand.
  * Budget: about 300 lines per file and about 2,500 for v1.
  * GitHub and local sources share one four-function interface. Loaders and
    views are small objects.

* **Testing agreed** (SPEC.md decisions 24–27, §9):
  * One `tests/index.html` with a homemade `test` / `assert` and a mock source.
    `?release=1` runs it against the assembled file.
  * Agents run it in headless Chrome (`--dump-dom`) and read
    `PASS n / FAIL n`. Checked: it waits for async tests and network fetches.
    The output must go to a file.
  * A separate live smoke page for the GitHub API, run by hand.
  * Release gate: the suite, the live page, and a manual checklist.

* **Workshop and migration agreed** (SPEC.md decisions 28–31, §7, §8):
  * This repo becomes Dolittle after migration. The old one is archived as
    `dolittle-2026-11`.
  * Commands are `build`, `test`, `release` and `update <install>`.
  * `INSTALL-LIST.md` becomes Theo's checklist with a release column.
  * r2 is the first rebuild release, piloted on `theo-armour-sandbox`, then the
    other 15.
  * Each install's `tootoo.config.js` is deleted in its migration commit, and
    rollback is a revert.

* **Cloned repo on `file://` agreed** (SPEC.md decision 32):
  * The page shows a start panel: Reopen \<folder\> or Open folder, plus Browse
    GitHub instead. Nothing is fetched from GitHub until you choose.
  * The choice is remembered per page path.
  * This replaces today's flag-dependent side-by-side read with one click.
* **Spec complete** apart from Hub and Gallery, which come after v1.
  * Next: the staged build prompt.

* **Build prompt drafted** in [BUILD-PROMPT.md](https://github.com/pushme-pullyou/tootoo/blob/cb86c5a/BUILD-PROMPT.md):
  * Part A holds the rules for every stage.
  * Part B has eight stages: scaffold and test harness; core; sources and mock;
    shell, tree, content and Browser view; loaders; update and swap; release
    mode and docs; pilot.
  * Part C lists the work after v1.
  * Theo runs one stage at a time ("build stage N"). Each stage ends with
    `run-tests.ps1` at `FAIL 0`, a journal entry, and a stop.
  * The v1 config keys come from today's `core.js` defaults: `preferPagesUrls`
    dropped; `view`, `checkForUpdates` and `updateUrl` added; `hiddenFiles`
    defaults to `index.bak`.

* **Stage 0 built: scaffold and test harness.**
  * `src/index.html` has the config block between the exact markers, with every
    v1 key commented out and a short note. marked 12.0.2 and DOMPurify 3.4.1 are
    pinned from today's build. `src/styles.css` holds only the tokens and the
    dark-mode block.
  * `assemble.ps1` stamps `tootoo-release`, inlines `src/` scripts and the
    stylesheet, and writes `build/index.html` (gitignored). It refuses an
    inlined file that contains `</script` or `</style`, or a config marker. A
    marker inside `update.js` would give the release two blocks and break the
    swap, so Stage 5 must build the marker strings from parts.
  * `tests/test.js` (45 lines): `test`, `assert`, `assertEqual`, `assertThrows`
    and `runTests`. A script that fails to load, or throws while loading,
    counts as a failure, so a broken file can't give a false `FAIL 0`.
  * `run-tests.ps1` runs both modes and prints the failing test names and the
    line counts. Chrome's stderr log noise goes to a side file.
  * Checked: a failing test, a missing test file, a missing `src/` file and a
    marker in a source file all exit non-zero. Both `src/index.html` and the
    build open with no console errors.
  * **Learned:** top-level `const Router = …` in a classic script is a global
    binding but not a `window` property, so the release-mode tests can't read
    `frame.contentWindow.Router`. Stage 6 can use `frame.contentWindow.eval(
    'Router' )`, or each file can also set `window.Router`.

* **Stage 1 built: core config, state, events and router** (167 lines together).
  * `core/config.js`: `Config.defaults`, `Config.merge( block )` and
    `Config.unknownKeys( block )`, then the frozen `CONFIG`. Arrays are copied
    and frozen too. A test pastes the sandbox's `tootoo.config.js` as-is: the
    last `subtitle` wins, and `faviconLetters` and `faviconColor` are listed as
    unknown.
  * `core/state.js`: `state` plus `Events.on` / `off` / `emit`, with the
    ownership table in the header. An unknown event name throws, so a typo
    can't fail silently. A failing listener is logged and the next one still
    runs.
  * `core/router.js`: `parse`, `build`, `current`, `setRepo`, `start`. The URL's
    repo is used only when it has both owner and repo; otherwise CONFIG's.
    Other query params, such as `?source=mock`, are kept.
  * **New event `open-requested`:** on a hash change the router asks for the
    file, and `content.js` opens it and owns `currentPath`. The router can't
    write `currentPath` itself. Deep links on first load use
    `Router.current()` after `tree-loaded`.
  * **Learned:** the URL `hash` setter drops one leading `#`, so a heading with
    no path (`##top`) needs the `#` added by hand. The round-trip test caught
    it.
  * Classic scripts share one global scope, so each file keeps its helpers
    inside its namespace object, test files included.
  * The test harness gained a 5-second timeout per test, and a test that checks
    `tests/index.html` loads the same `src/` scripts, in the same order, as
    `src/index.html`.

## 2026-11-22

* **`index.bak` always hidden** (Theo, answering Stage 1's question). A block
  that sets `hiddenFiles`, like the sandbox's, would have replaced the default
  and shown `index.bak`. The tree now always hides it, and the `hiddenFiles`
  default is `[]`. SPEC.md §5 and BUILD-PROMPT.md updated. `open-requested`
  added to the SPEC.md §4 event list.

* **Stage 2 built: sources and the mock.**
  * `sources/github.js` (137 lines): the four functions over the REST API.
    Errors carry a `kind` (`rate-limit`, `bad-token`, `private`,
    `missing-branch`, `too-large`, `not-found`, `http`), and `needsToken` is
    true for the first three, so Stage 3's shell can open the token panel. A
    tree 404 checks whether the repo is readable, to tell a missing branch from
    a private repo. Without a token, files come from raw (no headers, no
    preflight, no quota); with one, from the Contents API. There is a 50-file
    text cache.
  * **Repo detection order:** `?owner=&repo=`, then CONFIG, then the
    `*.github.io` host. That is today's proven order. BUILD-PROMPT.md said host
    before CONFIG, which would ignore an installer's explicit block on Pages.
    `Router.start( repo )` now takes the result.
  * The token key is `<storagePrefix>:githubToken`, without today's
    `location.pathname`, so tokens saved under r1 need entering once more.
  * `sources/local.js` (195 lines): the same four functions over a folder
    handle, or over the `webkitdirectory` upload. `.git` stays out of the tree;
    only `.git/config` and `.git/HEAD` are read, to find the GitHub repo. Then
    the start panel: Reopen \<folder\> / Open folder / Browse \<owner/repo\> on
    GitHub instead. The remembered choice comes first. A picker that throws,
    whether a cancel or the Chrome 157 bug (both give `AbortError`), reveals
    the upload button.
  * Tests: `tests/mock-source.js`, `tests/source-contract.js` (a reusable
    contract check, run on the mock, a fake folder handle and fake uploaded
    files) and `tests/test-sources.js`.
  * **Learned: IndexedDB on `file://` never answers in headless Chrome.** No
    success, no error. So every IndexedDB call now gives up after 2 s, and the
    panel still appears, without memory. The tests use an in-memory store, and
    the real IndexedDB is checked on the manual checklist.
  * **Learned: `--virtual-time-budget` treats a page waiting on a Blob or file
    read as idle**, and either jumps to the next timer or dumps the page
    early. The Stage 1 per-test timeout fired falsely, and runs stalled in a
    different place each time. Fix: `runTests` keeps the page busy with a
    `MessageChannel` loop until it ends, and the per-test timeout is gone.
    `run-tests.ps1` stops Chrome after 60 s of real time and names the last
    test that finished. Three runs in a row, all `FAIL 0`.

* **Stage 3 built: shell, tree, content and the Browser view** (JS + CSS now
  1,436 of 2,500).
  * `ui/shell.js` (192 lines): the header (☰, brand, owner / repo links or
    📂 folder, subtitle, ⌂, 🌓, A− / A+, ⚙️, ?), the footer rights line, the
    About and token panels, branding from CONFIG, and dark mode and text size
    saved per page. Theme color and heading font are set on `<body>`, so an
    explicit color also wins in dark mode.
  * `ui/tree.js` (284 lines): the visibility rules (`index.bak` always hidden),
    sorting with blog mode, the filter, the keyboard, README and latest-post
    auto-open, and resize and collapse saved per page. Narrow screens start
    collapsed. Rows are plain `#path` links, so a click, an arrow key or a
    deep link all open files the same way: hash → `open-requested` → content.
  * `ui/content.js` (132 lines): breadcrumbs (a folder links to its README),
    raw ↔ rendered (remembered per file type), copy, new tab, download. A file
    is drawn off-page and swapped in, so a slow earlier file can't land on top
    of a newer one. `history.replaceState` keeps the address on the open file.
  * `views/browser.js` (94 lines): layout, mount / unmount, the source choice
    (`?source=mock` on the source page only, the start panel on `file://`,
    GitHub otherwise), the tree load and the first file. The view owns
    `state.source` and `state.tree`; SPEC.md §4 and `state.js` updated.
  * `loaders/index.js` is a plain-text stub until Stage 4.
  * Tests (`tests/test-ui.js`, 12 tests): tree order and hidden rules, blog
    mode, root README, the rights line, the mounted view, event order, deep
    link, missing file, filter, keyboard, and a token error opening the panel.
  * **Learned:** the assembler must inline stylesheets before scripts. A
    `<link rel="stylesheet">` string inside `shell.js` was matched after the
    script pass. Each pass now only scans the original text.
  * **Learned:** headless Chrome won't make a window narrower than about 500px,
    so phone width was checked by putting the page in a 390px iframe. It also
    remembers window size per profile, which made a test depend on the
    previous run. `run-tests.ps1` now passes `--window-size=1200,800`.
  * Screenshots checked: desktop (blog mode open on the latest post), phone
    width, and the `file://` start panel. No console errors.

* **Stage 4 built: loaders** (JS + CSS now 1,815 of 2,500).
  * Each loader file defines one object; `loaders/index.js` loads last and
    builds the extension table from them. Loader contract:
    `{ extensions, library?, toggle?( ext ), render( file, element ) }`.
  * `markdown.js`: marked → DOMPurify into an inert `<template>`, so images
    don't start loading from the wrong place while links are fixed. Headings
    get GitHub-style ids, with `-1`, `-2` for repeats. Relative links become
    `#path#heading` (a folder opens its README); relative images load through
    the source. Fenced code is highlighted. A heading in the open file now only
    scrolls, without re-rendering.
  * `code.js`: highlight.js 11.9.0 (common languages), the one CDN library
    loaded on demand. Its colors are our own CSS rules, so dark mode needs no
    theme file. The Raw view of Markdown, HTML, CSV and SVG goes through it.
  * `media.js` (images, SVG, audio, video), `pdf.js` (the browser's viewer in
    a frame), `csv.js` (a small hand-written parser, first 2,000 rows),
    `text.js`.
  * `html.js`: an unsandboxed frame. It loads the real published page when
    running on the repo's own Pages site, or the file beside the app on
    `file://` when the picked folder is the app's folder (same size).
    Otherwise it uses a blob copy. A page containing `TOOTOO_CONFIG` is never
    previewed, so the app can't show itself recursively.
  * Unknown types: text, unless the first 4 KB hold a zero byte, then a
    download note. Known binary types (zip, docx, fonts…) skip that read.
    Text over 2 MB is offered for download. Copy hides for binary types.
  * Typed blob URLs (SVG, audio, video, PDF), because raw GitHub serves them
    as plain bytes. They are freed when the next file opens.
  * Tests (`tests/test-loaders.js`, 11): every mock sample, Markdown links /
    images / ids / sanitizing, the TooToo guard, unknown text and binary,
    library-once (with `tests/fake-library.js`), toggles, path resolving, CSV
    quoting. The test page now loads marked and DOMPurify from the CDN, so
    the suite needs the network.
  * Screenshots checked: Markdown, highlighted code, CSV table, HTML frame. No
    console errors.

* **Stage 5 built: update check and swap** (`core/update.js`, 168 lines; JS +
  CSS now 1,987 of 2,500).
  * The check runs only on a numbered release (never `dev`), only for a likely
    maintainer (`file://` or a saved token), and only if `checkForUpdates`.
    It reads `updateUrl` at most once a day, and remembers both the time and
    the answer (`<storagePrefix>:update`), so the notice shows all day without
    asking again. `r9` < `r10`. Failures, a 404 and a malformed `latest.json`
    are all silent.
  * The notice sits above the file: "TooToo rN available (this page has rM)",
    What's new, **⬇ Download updated index.html**, ✕.
  * The swap replaces rN's block, markers included, with the page's own, as
    text. The page's source is fetched for exact bytes; when that isn't allowed
    (`file://` without the flag), the block is rebuilt from the DOM's comment
    and `<script>` nodes, where the browser has already turned CRLF into LF. A
    missing, doubled or backwards marker is a clear error, and the notice then
    explains the by-hand swap.
  * The markers are built from parts in `update.js`, so the assembled file
    still has each one exactly once.
  * Tests (`tests/test-update.js`, 10): numbers, the maintainer rule, once a
    day with a fake clock, the quiet cases, silent failures, byte-for-byte
    swap (CRLF, comments, unknown and duplicated keys, non-ASCII), marker
    errors, `src/index.html` swapping into itself unchanged, the DOM rebuild,
    and the notice → download → saved file.
  * **Checked end to end on real files:** r2 and r3 assembled into a scratch
    folder, the r2 install given its own block (theme color, ☕, a retired key,
    CRLF) and a local `latest.json`. Opened via `file://`, it showed "TooToo r3
    available" in its own theme color. The merged file was byte-identical to
    r3 with the install's block (94,475 bytes).

* **Stage 6 built: release mode, live page, checklist, docs.** v1 is ready to
  release as r2, once `live.html` and the checklist pass by hand.
  * **`?release=1` now runs the whole suite inside `build/index.html`.**
    `tests/index.html` keeps one list of test files. In `src/` mode it loads the
    source files and the tests into itself. In release mode it opens the build
    in a frame, unmounts the build's own startup view, adds the same test files
    to the frame, and reads the results back. The tests therefore exercise the
    inlined code. (Top-level `const` names aren't `window` properties, so the
    page reaches `BrowserView` and `runTests` through `contentWindow.eval`.)
    Checked by breaking `index.bak` hiding in the build only: the `src/` run
    passed, the release run failed 4 tests.
  * `tests/test-release.js` (4, release mode only): the suite runs on inlined
    code; no `<script src>` or stylesheet link points into `src/`; exactly one
    release stamp; each marker once; the block matches `src/index.html`. It
    caught a comment in `browser.js` that spelled out a script tag.
  * `tests/live.html` (5 tests, about 7 requests): the tootoo tree on its
    default branch, the source contract on GitHub, missing branch, missing
    repo, and the release site (`latest.json` 200 or 404, r1 published). It
    shows the remaining API quota. Passed once in headless Chrome.
  * `tests/CHECKLIST.md`: the §9 manual list, plus what the headless runs
    can't reach: IndexedDB on `file://`, the real picker, dark mode, media
    playback, and a step-by-step fake r1 → r2 update.
  * `INSTALL-LIST.md` (16 installs, all r1, Julia-Morgan left out), `AGENTS.md`
    (rules, the four commands, where things are), and `README.md` (open, test,
    changelog).
  * Totals: `src PASS 75 / FAIL 0`, `release PASS 78 / FAIL 0`, JS + CSS 1,987
    of 2,500.

* **Fix: the README never replaced the start panel** (found by Theo on the
  checklist: the sandbox folder's tree loaded, but the content still said
  "Open this repo from disk?").
  * Cause: the panel was drawn over the whole `.file-view`, wiping content's
    header and body. The README then rendered into the old, detached body.
    The tests always passed the mock source directly, so they never went
    through the start panel.
  * Fix: the panel goes inside `.file-body`, so the first message replaces it.
    The view clears `state.tree` on mount, and content ignores
    `open-requested` until a tree has loaded. A stale hash change from an
    earlier test had re-opened the old tree's README over the panel, and in
    real use a hash change before the tree loads could have done the same.
  * New test: the real startup path on `file://` with a fake picker. Pick a
    folder; its README shows, the panel is gone, the header says 📂 pages. It
    fails without the fix.
  * `src PASS 76 / FAIL 0`, `release PASS 79 / FAIL 0`.

* **Release r2 cut** (`release`, 2026-11-22). The gate: `src PASS 76 / FAIL 0`,
  `release PASS 79 / FAIL 0`, `live.html` passed, CHECKLIST worked through by
  Theo (the Pages install item waits for the pilot).
  * `pushme-pullyou-tootoo` commit `91bd46a`: `releases/r2/index.html` (the
    default block), `releases/latest.json`, and the root `index.html` as r2
    with tootoo's own settings switched on in the default block (theme,
    subtitle, Fraunces, rights owners), rather than its old
    `tootoo.config.js` pasted as-is: the root is the demo strangers copy, and
    that file's comments describe r1. `tootoo.config.js` deleted;
    `releases/r1/` keeps its own copy.
  * README rewritten where it described r1 (config, storage keys, SheetJS,
    sandboxed previews); FORKING.md marked as r1; AGENTS.md and CLAUDE.md
    point at this repo as the workshop.
  * GitHub Release `r2 — 2026-11-22` with `index.html` attached (96,588
    bytes). Tag `r2` here on `d2001ab`.
  * Learned: r1 kept the token per page (`<prefix>:<pathname>:githubToken`),
    v1 per prefix, so a saved token must be entered again once. The release
    notes say so.
  * **Next:** Stage 7, the pilot: `update theo-armour-sandbox`.

* **Pilot: `update theo-armour-sandbox`** (Stage 7).
  * r2's `index.html` with the sandbox's `tootoo.config.js` pasted as-is
    between the markers, inside a `<script>`. Everything after the block is
    byte-identical to `releases/r2/index.html`. The old r1 file is now
    `index.bak`, and `tootoo.config.js` is deleted. `INSTALL-LIST.md` row → r2.
  * Checked via `file://` in headless Chrome: Sandbox in Patua One, the gold
    theme, the second `subtitle`, the start panel, no console errors.
  * **Learned:** the Claude in Chrome extension can't open `file://` pages, so
    the `update` check uses headless Chrome (`--screenshot`, `--dump-dom`).
  * **Learned:** r1 linked `favicon.ico` in its own `<head>`. In r2 the tab
    icon comes only from `faviconFile`, so an as-is paste leaves an install
    with no icon unless its block sets that key. The sandbox's block now sets
    `faviconFile: 'favicon.ico'`; the other 15 will need the same line.
  * Committed in the sandbox as `67c9a03`.
  * **Next:** live with it a few days, locally and on Pages, then the other 15.

* **A root `index.html` for the workshop.** The repo, now
  `pushme-pullyou/tootoo-next`, had no front page. Its root `index.html` is
  r2 with its own settings switched on in the default block (owner/repo,
  appName "TooToo Next", subtitle, theme, `storagePrefix: 'tootoo-next'`,
  rights owners), so Pages and `file://` both browse this repo. It's the
  17th row in INSTALL-LIST, updated with `update tootoo-next`, never by hand.
  The release, not `build/`, because a build changes with every edit.
  * Live check after the push: the root page and `/src/` browse the repo on
    Pages (47 files, README). `/tests/` ran `PASS 75 / FAIL 1`: the
    start-panel test only applies on `file://`. It now returns early
    elsewhere. `run-tests.ps1` still `PASS 76 / FAIL 0` and `PASS 79 / FAIL 0`.
  * Favicon: the pushmi-pullyu icon from `pushme-pullyou-assets`, copied as
    `favicon.svg` and set as `faviconFile` in the root page's block. A
    relative name works on Pages and on `file://`.

* **Header title rebuilt** to the new SPEC §6 Header (settled today in
  `0-tootoo-next-agenda.md`). For r3.
  * Left to right: the icon (`faviconFile`, or a built-in GitHub mark in the
    text color) → the repo on GitHub; the owner → `https://<owner>.github.io/`;
    the repo → its Pages site; the app name → back to the start; the subtitle.
  * The owner's own site repo shows only the owner. A local clone shows 📂
    before owner / repo; a folder without a GitHub repo shows 📂 and its name.
    With no repo, the icon has no link.
  * `Shell.titleLinks( owner, repo )` holds the rules, as a pure function
    with its own test. The view test checks the four links in order.
  * `src PASS 77 / FAIL 0`, `release PASS 80 / FAIL 0`; JS + CSS 2,021 / 2,500.

* **The file on GitHub** (SPEC §6 File header, settled today). A small GitHub
  mark before the breadcrumbs links to the open file's page on GitHub,
  `…/blob/<branch or HEAD>/<path>`. For r3.
  * `Content.githubUrl( owner, repo, branch, path )` is pure and tested
    (spaces, a branch with a slash, no repo). The view tests check the link on
    the mock, and on a local clone with its "may differ" title.
  * `src PASS 78 / FAIL 0`, `release PASS 81 / FAIL 0`; JS + CSS 2,031 / 2,500.

* **The root `index.html` runs the latest build** (Theo: a broken build on the
  front page gets fixed sooner). `assemble.ps1` step 4: on a `dev` build only,
  it rewrites the root with the new build plus the root's own config block,
  the same text swap as an update. `-Release rN` leaves it alone, so cutting a
  release can't stamp it. Checked: block byte-identical, stamp `dev`, new
  header in place; `src PASS 78 / FAIL 0`, `release PASS 81 / FAIL 0`.
  INSTALL-LIST's 17th row now says `dev (every build)`; SPEC §4 notes the
  addition.

* **No repeated name in the header** (Theo, from the r3 preview: "tootoo-next"
  then "TooToo Next"). The app name is now left out when it only repeats the
  name before it, ignoring case, spaces and punctuation
  (`Shell.sameName`, tested). "Pages" after `theo-armour.github.io` still
  shows. SPEC §6 Header item 4 updated. r3 held for this.
  * `src PASS 79 / FAIL 0`, `release PASS 82 / FAIL 0`; JS + CSS 2,040 / 2,500.
  * Also from the preview: the breadcrumbs drop the repo name at the start,
    since the GitHub mark already leads to the repo. They read
    `folder / … / file`. Tests unchanged in number: 79 and 82, FAIL 0.

* **Release r3 cut** (`release`, 2026-11-22): the new header, no repeated
  names, and the file-on-GitHub mark.
  * Gate: `src PASS 79 / FAIL 0`, `release PASS 82 / FAIL 0`, `live.html`
    `PASS 5 / FAIL 0` (headless). The by-hand checklist wasn't rerun; Theo
    reviewed the header from screenshots, and two rounds of his feedback went
    in before the cut.
  * tootoo-next `9315831`, tag `r3`, release on `pushme-pullyou/tootoo-next`.
    `pushme-pullyou-tootoo` `0137096`: `releases/r3/index.html`, root
    `index.html` as r3 with its own block carried over byte for byte,
    `latest.json` → r3. GitHub Release `r3 — 2026-11-22` with `index.html`
    (100,098 bytes). All four URLs serve 200; the demo's header shows
    `pushme-pullyou / tootoo` with "TooToo" hidden.
  * Learned: running `assemble.ps1` from a nested `pwsh` under the Bash
    tool is blocked by the execution policy, and the release script then
    copied the old `dev` build without stopping. Caught before any commit;
    the release script now checks the build's stamp.
  * Next: the sandbox (on r2) should now show "r3 available" when opened
    from disk. A real test of the update notice.
  * `update theo-armour-sandbox` to r3: sandbox `dcfb7b9`. Block carried
    byte for byte; the r2 file is now `index.bak`. Committed only those two
    files; Theo's uncommitted edit stayed out, and a pending remote commit
    was rebased in with `--autostash`.

## 2026-11-23

* **The other 15 installs moved to r3** (r1 → r3 directly; the sandbox was
  already on r3). Each commit: r3's `index.html` with the install's
  `tootoo.config.js` pasted between the markers, the r1 file as `index.bak`,
  `tootoo.config.js` removed. All 15 checked from `file://` first (title,
  stamp, theme color); 13 Pages sites serve r3.
  * Settings choices (Theo): heritage-happenings.github.io and
    heritage-happenings-documents took their uncommitted `tootoo.config.js`
    edits (the latter with "papees" → "papers"). theo-armour-2026's
    uncommitted file held pushme-pullyou's settings, a stray paste, so its
    committed settings went in; the stray copy is kept in the scratch folder.
  * **Google Drive vs git.** In 5 repos the deleted `tootoo.config.js` came
    back before the commit, so it was kept (or, in documents, committed with
    Theo's edit); follow-up commits removed it. In theo-armour-pages a stale
    `.git/index.lock` blocked the commit, and after it the index was
    reported corrupt; removing the stale lock, then rebuilding the index
    from HEAD (`git reset`), fixed it. Nothing was lost; GitHub had every
    commit. Lesson for batch git work on `G:`: one repo at a time, and
    verify each commit's files before pushing.
  * theo-armour-agenda and theo-armour-wikitheo: their Pages builds had
    been failing for weeks before r3 (since 2026-11-20 and 2026-11-02), so
    their live sites still show old pages. Pre-existing; the r3 commits
    started a new build for each.

* **Pages builds and `.nojekyll`.** wikitheo's Pages build had failed since
  2026-11-02: `timeline/rive-gaouch-m-and-wisconsin-dc.md` was a JPEG, which
  Jekyll can't read. Renamed to `.jpg` (wikitheo `d370fdb`). agenda's failed
  on Wikipedia `{{cite …}}` markup that Jekyll reads as Liquid.
  * Added an empty `.nojekyll` to wikitheo and 12 more public installs
    (pages and qdata had one), so Pages serves files as they are and no file
    can break the build. All 13 rebuilt and serve r3 (tootoo-next: `dev`).
    Checked first: no install uses front matter or Liquid; genealogy's
    `_codex-backup…` folders become servable, but that repo is public.
  * **Private repos, public Pages:** theo-armour/agenda and theo-armour/aa
    are private, but their Pages sites are public, so their files are
    readable by URL without a token. TooToo's token rule only covers what
    TooToo reads through the API. Left alone, no `.nojekyll`; the fix is
    Theo's setting: Pages → Source: None. TooToo still reads them locally,
    or online from another install with a token.

* **Tidy-up.** CHECKLIST's last item ticked: the live sandbox (r3) browses
  its repo with no parameters and opens `sample-page.html` at its published
  URL. INSTALL-LIST: the intro and the pilot note brought up to date, plus a
  note never to publish Pages for a private repo. `tests/release-scratch/`
  (Theo's checklist copies of the build, about 6,300 lines) removed; git
  keeps them.
  * Still untested on a real install: the "rN available" notice and its
    download. Next release: open any install from disk and use the button.

* **Decision 28 revised: tootoo-next becomes `tootoo`; Dolittle stays the
  core.** Theo: rename today's `tootoo` to `tootoo-2026` (left active) and
  this repo to `tootoo`; Dolittle stays the family's core, which spawns
  TooToo, GubGub, DabDab and JipJip (the Menagerie). Shared code moves into
  Dolittle when GubGub begins ("always afraid of abstracting too soon").
  * The catch: every install's update check reads
    `pushme-pullyou.github.io/tootoo/releases/latest.json`, and Pages
    addresses aren't forwarded on a rename. So this repo becomes the release
    host too: `releases/` copied in from the old repo's committed blobs, all
    five files byte-identical.
  * The root page stays the latest build (Theo); the README's new "Get
    TooToo" section points strangers to Releases.
  * Step 1 of 6 done (prepare). Next: rename old `tootoo` → `tootoo-2026`,
    then this repo → `tootoo`, then fix GitHub Releases, links and Dolittle.

* **The swap is done.** `pushme-pullyou/tootoo` → `tootoo-2026` (README
  banner `f0adf58`, left active), then `tootoo-next` → `tootoo`. Both local
  remotes repointed. `/tootoo/releases/latest.json` answered r3 from the new
  repo straight after the second rename, so no install's update check broke.
  The rename cancelled one tootoo-2026 Pages run; another followed.
  * Names: journal and agenda renamed to `0-tootoo-journal.md` and
    `0-tootoo-agenda.md`; README, AGENTS and SPEC titled "TooToo"; Pages links
    point to `/tootoo/`. The root page's block now says `repo: 'tootoo'`,
    `appName: 'TooToo'` (hidden as a repeat). `storagePrefix` stays
    `'tootoo-next'`, so saved settings and the token survive.

* **Header: the default app name is no longer shown.** Theo saw "TooToo" in
  genealogy's header. Not a broken copy: genealogy sets no `appName`, so the
  default showed, and "TooToo" doesn't repeat "genealogy".
  theo-armour.github.io had the same gap. New rule (SPEC.md §6 Header, item
  4): the app name shows only when the install sets its own `appName` and it
  isn't a repeat of the name before it. `Shell.showsAppName` in
  `src/ui/shell.js`; one new test, one changed. The tab title and About
  still use the default.
  * For the next release: installs see the change only after r4 and
    `update <install>`.

* **`tootoo-2026` renamed `tootoo-2026-11`** (Theo), to sit beside
  `tootoo-2026-10`. The entries above keep the name as it was at the time.
  SPEC.md, the old repo's README banner, the pushme-pullyou.github.io README
  and the global instructions now say `tootoo-2026-11`.
  * Found on the way: the local folder `pushme-pullyou-tootoo-2026-10` had
    its remote pointing at `pushme-pullyou/tootoo`, now this repo. Repointed
    to `pushme-pullyou/tootoo-2026-10`.

* **Build date and description, in the page head and in About** (Theo's
  agenda). SPEC.md §4 (the assembler) and §6 (Page head and About).
  * `assemble.ps1` stamps `<meta name="tootoo-built">` with the date and
    writes a banner comment under the doctype: release, date, source repo,
    "edit only the settings block". Date only, so the root `index.html`
    changes at most once a day from rebuilds.
  * The page has `<meta name="description">` with TooToo's own sentence. New
    setting `description`: an install's own sentence replaces it at startup.
    About shows the description under the subtitle, and "· built
    YYYY-MM-DD" after the release number.
  * Considered and dropped: `<meta name="color-scheme">`. It follows the
    operating system, while dark mode here is the reader's toggle, so the
    two would disagree after a toggle.
  * Tests: one new in `test-ui.js`, one new release check. 81 and 85 pass.

* **Back to top** (Theo's agenda; SPEC.md §6 Back to top). A round ↑ at the
  bottom right of the files panel and of the open file, shown after about
  200 px of scrolling. The 2026 build had the same two buttons.
  * How: the view (`src/views/browser.js`) adds a zero-height holder with
    `position: sticky; bottom: 0` as each panel's last child, and the button
    sits just above it. No fixed positioning, so it works the same when the
    sidebar slides over the content on a phone.
  * Learned: `tests/index.html` runs `src/` without `styles.css`, so a test
    that needs a scrolling panel must set the panel's height and overflow
    itself.
  * Checked by eye in headless Chrome on the mock: both buttons sit inside
    their panel's bottom-right corner. 82 and 86 pass.

* **Retired icon settings removed from the installs** (Theo's agenda).
  `faviconLetters` and `faviconColor` deleted from the settings blocks of
  nine installs: 2025, 2026, aa, agenda, pages, qdata, sandbox, wikitheo and
  tech. The app already ignored them (r2 on); the only visible effect is
  that About no longer lists them under "Settings this release ignores".
  Each block was run after the edit to confirm it is still valid. The
  source keeps its tests for retired keys: any older block may hold one.

* **Default description reworded** (Theo): "Content brought to you by
  TooToo, the single-file GitHub repository viewer."

* **Three new settings: `startFile`, `links`, `noindex`** (SPEC.md §6 Start
  file, links, noindex).
  * `startFile`: `Content.startPath` picks the start: the named file, or the
    named folder's README, else the root README. Used at first load and for
    an empty address (the app name's link).
  * `links`: `Shell.linksHtml` draws `[ { label, url } ]` at the right of
    the footer and in About. The footer is now a flex row: rights line left,
    links right.
  * `noindex`: `Shell.robotsHtml` adds the robots tag at startup. A request
    only: private-repo Pages sites are still public by address (see the
    note above on agenda and aa).
  * One new test covers all three. 83 and 87 pass; 2,106 of 2,500 lines.
  * Not yet seen in a browser: the footer with links in it.

* **Two more settings: `darkMode`, `bodyFont`** (SPEC.md §6 Dark mode and
  text font).
  * `darkMode`: `'auto'` (default), `'light'` or `'dark'` decides how the
    page starts for a reader who has never used 🌓 (`Shell.startsDark`).
    Their own toggle is still remembered and wins.
  * `bodyFont`: sets `--font-body`. Learned: `--font-heading: var(--font-body)`
    on `:root` is worked out at `:root`, so overriding `--font-body` on
    `<body>` doesn't reach the headings. `applyBranding` therefore sets
    both, then `headingFont` on top when the install has one.
  * One new test. 2,114 of 2,500 lines.

* **Simplifying, after an audit** (Theo asked what could go). The audit
  found no unused functions, styles or style variables. Four changes:
  * **`sourceRepoUrl` retired.** About's "source and updates" link now
    always goes to TooToo (`Shell.tootooUrl`). Fourteen installs had set
    the key to their own repo, a meaning left over from the 2026 build, so
    the link led to the wrong place.
  * **`view` retired** while there is one view; startup mounts
    `BrowserView` directly. Decision 5 and the View contract in SPEC.md
    say it returns with a second view.
  * **One `release()`.** `Shell.release` was a copy of `Update.release`;
    removed.
  * **Install settings cleaned** (all 17, the workshop's own page
    included): `sourceRepoUrl`, `preferPagesUrls` (one install; never a
    TooToo setting) and commented-out `view` lines removed, and
    `tootoo.config.js` taken out of `hiddenFiles` (the file went at r3).
    Each block was run before and after to confirm nothing else changed.
  * Left for later: `theme-changed` has no listener in the app; four
    settings no install uses (`hideDatedBackups`, `autoOpenFolderReadme`,
    `rightsText`, `updateUrl`).
  * 85 and 89 pass.

* **`examples/` is back** (Theo): one or two small files of every type
  TooToo shows, plus folders for the tree. The live demo had nothing but
  source code to show, and nobody had a set of files to look at before a
  release.
  * Carried over from the 2026 repo's `examples/` (102 files, 6.4 MB):
    80 files here. Left out: types with no viewer yet (3D models, zip,
    Excel), near-duplicate HTML folders, and the old bug-repro note.
  * **Pictures need a credit** (Theo's rule): kept only what can be
    credited, with the credits in `examples/README.md`. Left out for lack
    of one: the Noun Project icon, `complexity.png`, `pano.mp4`, the BART
    map (© BART) and the photo-album PDF (another person's). Also left
    out: `concept.md`, which belongs to another project.
  * `heritage-front.jpg` (Theo's photo) is a 1600-pixel copy, 476 KB, not
    the 1.2 MB original. The two Dolittle pictures were the same drawing;
    one kept.
  * READMEs rewritten for this TooToo: what to try in each folder.
  * Not yet seen in a browser: the page reads GitHub, and these are not
    pushed.

* **About and the GitHub token are pop-ups** (Theo: at the top of the page
  they were invisible once you had scrolled). SPEC.md §6 Pop-up panels.
  * The `.panel` section moved out of the scrolling `.content` to the end
    of the view, and is `position: fixed`, centred. One large box-shadow
    dims the page behind it, so there is no extra backdrop element.
  * Closes on ✕, Escape, a click outside, or the same header button
    (`Shell.onPanelKey`, `Shell.onOutsideClick`).
  * Checked by eye in headless Chrome on the mock, with the page scrolled.
    One new test. 86 and 90 pass; 2,134 of 2,500 lines.

* **r4 released** (commit `2e7bc04`, tag `r4`, GitHub Release "r4 —
  2026-11-23" with `index.html` attached). In it: the default app name
  hidden, build date and description, back to top, the pop-up panels, six
  new settings (`description`, `startFile`, `links`, `noindex`, `darkMode`,
  `bodyFont`), and `view` and `sourceRepoUrl` retired.
  * Gate: suite 86 and 90 pass; `tests/live.html` 5 pass (run headless).
    The by-hand checklist was **not** worked through for r4 (Theo's call
    to release): dark mode, phone width and the new settings are unseen in
    a real browser.
  * Pages served `latest.json` = r4 and `releases/r4/index.html` within a
    minute of the push; the published file matches the local one byte for
    byte.
  * No install updated yet: all 16 stay on r3 until `update <install>` or
    the "r4 available" download, which is the notice's first real test.

* **First install on r4: theo-armour.github.io** (`c0895c6`). r4's page
  with the install's settings block carried over byte for byte; the r3
  page kept as `index.bak`. Checked from `file://` before the push (header
  shows only the owner, About says r4 · built 2026-11-23), and the live
  page matched the local file a minute after it. INSTALL-LIST row to r4.

* **Two more installs on r4, moved by Theo:** collection (`1725978`) and
  sandbox (`64daa09`). Both are committed and live on r4, and Theo reports
  r4 working there "and elsewhere", which stands in for the by-hand look
  that the release skipped. INSTALL-LIST rows to r4. Three installs are on
  r4; thirteen remain on r3.
  * Not recorded: whether he used the "r4 available" notice and its
    download. Neither repo has the r3 page as `index.bak`.

* **Docs caught up with r4.** README: Settings and Examples sections, and
  the r4 changelog entry. CHECKLIST: an "Added in r4" section (unticked),
  and the real-install step no longer asks for `tootoo.config.js`.
  BUILD-PROMPT: marked done and kept as history, with a note that
  "never edit `pushme-pullyou-tootoo`" meant the old repo.
  * Left alone: the workshop page's `storagePrefix: 'tootoo-next'`.
    Changing it would drop the page's saved token, dark mode and sidebar
    width for anyone who has used it.

* **All 16 installs on r4.** The remaining 13 moved from r3 in one pass,
  one repo at a time: r4's page with the install's settings block carried
  over byte for byte, and the r3 page kept as `index.bak`. Before each
  commit: the page outside its block equals `releases/r4/index.html`, the
  block equals the old one, and the new file opens from `file://` with its
  header. INSTALL-LIST rows to r4.
  * A check of mine misread the release stamp (a pattern that also matched
    the "r" in "release"), so the first pass swapped all 13 and committed
    none. The swaps were right; a second pass verified and committed them.
  * **agenda again:** `git commit -- <paths>` crashed (segmentation fault)
    and left `index.lock` and `next-index-*.lock`, as it did earlier today
    in the same repo. Cleared the stale locks and committed the staged
    files with a plain `git commit`, which worked. Lesson for that repo:
    stage, then commit without paths.

* **Private repos.** README gains a "Private repos" section: a read-only
  fine-grained token, and three ways to open a private repo with no Pages
  site (from the folder, from GitHub, or through any public install with
  `?owner=&repo=`). No code changed: TooToo already reads private repos
  through the API when a token is saved.
  * agenda's Pages site unpublished (it was public; the repo is private).
  * The same note sits in each of Theo's three private repos (agenda, aa,
    qdata) as a comment-only `.gitignore`: it travels with the repo and is
    not content. **qdata is private but still has a public Pages site.**

## 2026-11-25

* **Video and audio in Markdown.** `markdown.js` now loads relative
  `<video>`, `<audio>` and `<source>` `src` through the source, as it
  already did for `<img>` (`fixImages` → `fixMedia`). Before, a
  `<video><source src="images/clip.mp4">` in a Markdown file resolved
  against the TooToo page, not the Markdown file's folder, so the video
  never loaded. Found in `theo-armour/collection`. New test: a `<source>`
  inside `<video>` and a bare `<audio src>` both get blob URLs. A missing
  media file loses its `src`; only an `<img>` gets the "(not found)" note.
* **Example: video in Markdown.** `examples/video/pano.mp4` (940 KB, from
  `pushme-pullyou/assets/test-cases`, as in the old tootoo examples) and
  `video-in-markdown.md`, which plays it with `<video><source>`. A new
  by-hand line in `tests/CHECKLIST.md` points at it.

* **r5 released** (tag `r5`, GitHub Release "r5 — 2026-11-25" with
  `index.html` attached). In it: relative video and audio in Markdown load
  through the source.
  * Gate: suite 87 and 91 pass; `tests/live.html` 5 pass (run headless).
    By hand, only the new line: the video in
    `examples/video/video-in-markdown.md` plays (Theo, from `file://`).
    The rest of the checklist was not worked through again.

## 2026-11-26

* **Markdown: shown only in TooToo.** HTML wrapped in `<!--@@@` …
  `@@@-->` is a comment on GitHub, so it stays hidden there; `markdown.js`
  (`unwrap`) drops the markers before marked runs, so TooToo shows it.
  Every pair is unwrapped, not just the first; a plain comment stays
  hidden. Added to SPEC.md §6 (Markdown: shown only in TooToo).
* **Iframes in Markdown.** DOMPurify strips `<iframe>` by default, so
  unwrapping alone showed nothing. It now keeps them (plus `allow` and
  `allowfullscreen`), and `fixFrames` removes any whose `src` isn't
  `http:` or `https:`: a relative one would load against the TooToo page.
  New test: one web-page iframe kept, relative and `javascript:` ones
  removed, a second `@@@` pair unwrapped, a plain comment hidden.
  Suite 88 and 92 pass. Not released yet.
* **Header titles use the heading font.** Only the app name did; the
  owner / repo links were in the text font, so an install with a
  `headingFont` such as Windsor showed its repo name in system-ui. Now
  `.repo-links` uses `--font-heading` too (which falls back to `bodyFont`,
  then the built-in face). The subtitle keeps the text font. One line in
  SPEC.md §6 (Header). From the agenda's 2026-11-23 list.
* **Windsor is the built-in heading font.** `styles.css` declares it with
  `@font-face` (from `pushme-pullyou.github.io/assets/fonts/`, which sends
  `Access-Control-Allow-Origin: *`, so it loads from `file://` too) and
  sets `--font-heading: "Windsor", serif`. Text stays system-ui. The rules
  are unchanged: `headingFont` wins, else headings follow `bodyFont`. The
  font downloads only when a page uses it. Installs that leave
  `headingFont` empty will switch to Windsor headings at their next
  update. SPEC.md §6 (Dark mode and text font; Header) and the
  config-block comment updated.
* **Header titles a touch bigger.** App name 1.25em → 1.4em, owner / repo
  1em → 1.15em, both with `line-height: 1.2`. The header buttons (30.8 px
  at 16 px text) set its height, and the app name was already 30.0 px at
  line-height 1.5, so a bigger size alone would have grown the header.
  Measured in headless Chrome: app name 26.9 px, owner / repo 22.1 px,
  header still 47.6 px.
* **A fresh release's config block is empty.** The 30-odd commented keys
  in `src/index.html` are gone; two comment lines remain, an example and
  a pointer to the README's Settings list. SPEC.md decision 14 revised
  (and its echo in decision 15 and the §4 example), README Settings
  intro updated. Existing installs keep their own blocks: the swap
  carries them forward unchanged, comments and all.
* **One size for the header title.** At first load the app name showed
  (1.4em); once the repo loaded it was dropped for repeating the repo
  name, and owner / repo (1.15em) took its place, so the title seemed to
  shrink. Both now use `--font-size-title: 1.4em` in `:root`. Measured:
  both 26.9 px, header still 47.6 px.
* **Code review, two fixes.**
  * **HTML blob previews are sandboxed.** A blob URL runs as the page that
    made it, so an `.html` file previewed from a blob copy (anything not
    on the repo's own Pages site or beside a `file://` page) could read
    `localStorage`, including the saved GitHub token. Browsing a
    stranger's repo with `?owner=&repo=` made that a real risk. Blob
    frames now get `sandbox="allow-scripts allow-forms allow-popups"`:
    scripts still run, walled off. Real Pages and local files are
    unchanged (same site anyway). New test: the attribute, and
    `contentDocument` is null once loaded. With the sandbox line removed,
    the test fails.
  * **Filter is linear.** `runFilter` used `hits.includes()` per row, so
    each keystroke grew with the square of the file count; now a `Set`.
    Covered by the existing filter test; no timing test (too flaky).
  * Also noted, not changed: Markdown keeps `<style>` (a README can
    restyle the app); blob URLs from a token's "New tab" are never freed;
    every 403 reads as a rate limit; tree.js (284), styles.css and
    shell.js are near the 300-line file limit.
* **No 📂 in the header.** It marked a local folder but did nothing, and
  most readers are online. A clone now shows owner / repo exactly as
  online; a folder with no GitHub repo shows just its name. The local
  hint that remains: the file header's GitHub mark is titled "may differ
  from your local copy", and About says "the folder 📂 <name>". SPEC.md
  §6 (Header), the UI test and CHECKLIST.md updated.
* **License link in the footer.** When the repo has `LICENSE`,
  `LICENSE.md`, `LICENSE.txt` or `COPYING` at the top level, the footer
  reads "© 2026 owner · No rights reserved · License", and the link opens
  the file in the app. No setting. The footer is drawn again on
  `tree-loaded`, since the repo is known before its files are. Most of
  Theo's repos have a LICENSE; this repo, TooToo itself, does not. New
  test; SPEC.md §6 (Start file, links, noindex). shell.js is now 287
  lines, close to the ~300 limit.
* **MIT license added** at the repo root (`LICENSE`), the same text as
  the old `tootoo-2026-11` repo: "Copyright (c) 2026 TooToo Authors". The
  footer's License link now shows here too.
* **This repo's footer drops "No rights reserved".** `rightsText: ''` in
  the root `index.html` config block, so the footer reads "© 2026
  pushme-pullyou · License". The built-in default is unchanged for other
  installs.
* **No rights text by default.** `rightsText` now defaults to `''`
  (was "No rights reserved"), so the footer reads "© 2026 owner", plus
  "· License" when the repo has one. An install that wants a line sets
  `rightsText`; existing blocks that set it keep it. Note for the next
  release: installs that never set it lose "No rights reserved" when
  they update. Test updated.
  The root block's own `rightsText: ''` was then removed as redundant.

* **r6 released** (tag `r6`, GitHub Release "r6 — 2026-11-26" with
  `index.html` attached). In it: `<!--@@@ … @@@-->` blocks and web-page
  iframes in Markdown; Windsor as the built-in heading font, header titles
  one size; an empty config block in fresh releases; the footer's License
  link and no default rights text; sandboxed HTML blob previews; a faster
  filter; no 📂 in the header.
  * Gate: suite 90 and 94 pass; `tests/live.html` 5 pass (run headless).
    By hand: Theo ticked Back to top, Pop-ups, About and the header's
    app name. Not re-checked: Settings in a copy of the build, dark mode
    and phone width with a pop-up, one real install via `file://`.
    Theo chose to release without them.
  * Installs that update will see two visible changes: Windsor headings
    (unless they set `headingFont` or `bodyFont`), and no "No rights
    reserved" (unless they set `rightsText`).

## 2026-11-27

* **All 16 installs on r6.** pushme-pullyou.github.io first, then the
  other 15 in one pass: each block swapped into r6, the old page kept as
  `index.bak`, each checked (block byte-for-byte, the rest identical to
  r6, then opened from `file://` headless), and committed and pushed
  with only `index.html` and `index.bak`. Uncommitted work left alone in
  heritage-happenings.github.io (a PDF) and collection (agenda, journal).
  pushme-pullyou-assets had an uncommitted r5 page; it became its
  `index.bak`. Five installs set no heading font and now show Windsor
  headings: heritage-happenings documents and .github.io, assets,
  genealogy, wikitheo.
* **Learned: do the swap with a regex, not `.IndexOf`, in PowerShell.**
  The first swap (pushme-pullyou.github.io) found no markers through
  `String.IndexOf( string )`, which is culture-sensitive there, and
  wrote r6 with an empty block; checks that compared two failed results
  said "True". `LastIndexOf( string, StringComparison )` also bound to
  the `( string, int )` overload. `[regex]::Matches` with
  `[regex]::Escape` gives exact positions and counts. Check that the old
  block is non-empty before writing.

## 2026-11-30

* **Bookmarklet** in the README (new section): on a github.com repo
  page it opens `pushme-pullyou.github.io/tootoo/?owner=&repo=` in a new
  tab, with `branch` and `#path` on a file or folder page. Theo chose the
  host, a new tab, deep links, and the README as its home (GitHub strips
  `javascript:` links, so it's a line to paste). Tested headless, both
  the readable logic (9 addresses) and the exact one-line text. A branch
  with `/` in its name can't be told from the path; noted in the README.
* **A folder in the address opens its README** (`Content.fileFor`).
  Before, `#docs` said "Not found: docs", so the bookmarklet's folder
  links would have failed. New test. SPEC.md §6 Content row.
* INSTALL-LIST: `theo-armour/qdata` added to the private repos note.

## 2026-12-12

* **New tab showed an HTML file's source** (found by Theo). The code did
  what SPEC.md said: "↗ New tab opens the raw file". Theo meant "the file
  itself"; it was built as GitHub's raw address, which serves every HTML
  file as plain text. With a token the blob copy carried no HTML type, so
  it showed as source too.
* **The rule now: New tab shows what the content pane shows** (Theo).
  HTML only for now; SPEC.md §6 has a new "New tab" section. The real
  page where the pane uses one (the repo's own Pages site, a local file
  beside the page), else a sandboxed copy filling the tab. Public or
  private, Pages or not, token or not: all the same. With Raw on, and
  for other file types, the file itself, as before.
* **Code:** `HtmlLoader.tabUrl` and `wrapper` (a small page with the
  copy in a sandboxed `srcdoc` frame, so the saved token stays out of
  reach), `Content.tabUrl` and `Content.describe`. `fileUrl` in the
  sources is unchanged. Three new tests: one loads the tab's page and
  checks its script runs without storage.
* **Why it got through, and what changed:**
  * The spec named a mechanism, not what the reader sees. The new
    section says what shows, case by case.
  * The checklist said "New tab works once": no file type, no expected
    result. It is now a grid: file type × public / token / local, each
    with its result. All unticked: to walk before the next release.
  * The mock and a local folder both hand back a typed HTML blob, so the
    bug only showed on real GitHub. The grid covers that by hand.
  * Spec, code and tests came from one reading (the agent's), so the
    tests proved code = spec, not spec = intent. Outcome sentences are
    what Theo can check.
* **Not done:** a TooToo page with no real address still opens as source
  from GitHub (a sandboxed TooToo can't run). Markdown and code in a new
  tab still open as plain text. Using a repo's Pages address from
  elsewhere stays Later.
* **Learned:** `run-tests.ps1` runs from the PowerShell tool; from Git
  Bash, `pwsh -File` is refused as unsigned. In the `?release=1` run the
  suite sits in a frame, so a test page must post to `parent.parent`,
  not `top`.
* **Second pass, same day: images and PDFs showed source in a new tab**
  (found by Theo, with a token saved). Older than the HTML fix, and the
  same cause: GitHub labels every file read with a token
  `application/vnd.github.raw+json` (checked with curl, for an HTML file
  and a PNG), and New tab handed that label to the browser. The first
  pass fixed HTML only. Now `Content.tabUrl` gives the tab a copy
  labelled by file type (`Loaders.types` plus the new
  `Loaders.imageTypes`); text types, and Raw, are labelled plain text.
  The same with or without a token, which also fixes a PDF downloading
  and an SVG showing source from GitHub's raw address. SPEC.md §6 New
  tab says so.
* **Learned:** the mock handed back correctly labelled files, so the
  suite could not see this. The New tab test now runs on a source that
  mislabels every file the way GitHub does with a token. And: fixing one
  cell of a grid is not checking the grid. The agent should have walked
  every file type × source before reporting the first pass done.
* **Third pass, same day: New tab opens the file's real address** (Theo:
  "simply drop the hash"). `…/tootoo/#examples/images/heritage-front.jpg`
  opens `…/tootoo/examples/images/heritage-front.jpg`: a permanent link
  to share, bookmark or download from, for every file type. It replaces
  "what the pane shows" as the rule. Used when TooToo browses the repo it
  is served from (every Pages install), and on `file://` when the picked
  folder is the page's own. Raw is ignored there.
* **The fallback is the day's earlier copy** (Theo's choice), for a repo
  TooToo isn't served from: `?owner=&repo=`, the bookmarklet, a private
  repo read from another site, a folder elsewhere on disk. Dropping the
  hash there would give a 404, or another file with the same path.
* **Code:** `Content.tabUrl` asks `HtmlLoader.realUrl` first, for every
  type; `HtmlLoader.tabUrl` now only makes the copy. `pagesUrl` takes the
  page's address as a second argument, so a test can check it: four
  addresses, including Theo's example. SPEC.md §6 New tab is rewritten;
  the checklist has two grids, own site and another repo.
* **Checked on the live site** (curl): Pages serves the JPG as
  `image/jpeg`, `.md` as `text/markdown` and `.js` as JavaScript;
  `.ps1` and `.gitignore` come as plain bytes, so they download.
* **To watch:** an install without `.nojekyll` won't serve `.md` files
  as written, or names starting with `_` or `.`. This repo has one; the
  installs haven't been checked. With `?branch=`, the real address still
  shows the published branch.
* **About shows the build time** (Theo: hard to tell whether the page is
  the latest build). `assemble.ps1` stamps `tootoo-built` and the banner
  with `YYYY-MM-DD HH:MM`, Pacific time: "TooToo release dev · built
  2026-12-12 12:10". `Shell.builtText` still accepts a date-only stamp
  (r1 to r6). SPEC.md §4 and §6 updated. The cost: a same-day rebuild no
  longer gives the same file, so the root `index.html` shows as changed
  after every test run, even with no change in `src/`.
* **Checked on the live site in Chrome** (the agent, after Theo's push;
  a token was saved in that browser). About read "built 2026-12-12
  12:10". On the repo's own site, real clicks on New tab opened the JPG,
  the `.htm` page and the PDF at the app's address without the `#`.
  Browsing `theo-armour/sandbox` from there (the fallback): the HTML
  copy ran with its script and styles, the PNG showed, Markdown showed
  as text; the PDF copy is a valid, correctly labelled PDF, but the
  agent's screenshots can't see Chrome's PDF viewer, so that cell is
  unconfirmed. `tests/live.html`: PASS 5 / FAIL 0. Still for Theo: the
  PDF copy by eye, the fallback without a token, Raw on, and `file://`.
  The checklist boxes are left for him to tick.
* **Noticed:** an image or PDF copy's tab is titled with the blob's id,
  not the file name. Cosmetic; not changed.
* **r7 released** (tag `r7`, GitHub Release "r7 — 2026-12-12" with
  `index.html` attached). In it: New tab opens the file's real address
  (the app's address without the `#`), with a labelled copy as the
  fallback; About shows the build time; a folder in the address opens
  its README (from 2026-11-30).
  * Gate: suite 95 and 99 pass; `tests/live.html` 5 pass (in Chrome, on
    the live site). By hand: the agent's Chrome checks above. Theo chose
    to cut r7 without the four open New tab cells (the PDF copy by eye,
    the fallback without a token, Raw on, `file://`) and to test on the
    installs instead. Still unticked from before: Settings in a copy of
    the build, dark mode with a pop-up open, one install via `file://`.
* **All 16 installs on r7.** One pass: each block swapped into r7 with
  the regex script from the r6 pass's lesson, the old r6 page kept as
  `index.bak`, each checked (block character for character, the rest
  identical to r7, then opened from `file://` headless: the start panel
  drew, with the install's own title), and committed and pushed with
  only `index.html` and `index.bak`. agenda and qdata were behind GitHub
  and were fast-forwarded first. agenda and collection had no
  `index.bak`; they do now. Uncommitted work left alone in
  heritage-happenings.github.io (a PDF), sandbox (`links.md`) and
  wikitheo (two shell scripts).
* **Learned:** `git commit` crashed (a segmentation fault) in
  theo-armour-pages, on Google Drive, leaving `.git/index.lock` and a
  `next-index` lock. With no git process running, removing the two
  locks and committing again worked. And: a headless check must look
  for something only the running page draws. "Open folder" is also in
  the script's own text, so the check counts it: two in the file, three
  on the page.
* **Each copy's own title and description.** Theo noticed every copy
  says "TooToo" in the tab and carries TooToo's sentence. Two causes:
  no install set `description` and one set no `appName`; and the
  file's `<title>` and description tag sit outside the config block, so
  they were always TooToo's (the tab while loading, and link previews,
  which run no script).
  * **Source:** `Update.withHead` writes the install's `appName` and
    `description` into the new file's `<title>` and description tag,
    after the swap, in the "rN available" download. A setting left out
    keeps TooToo's. One new test. SPEC §5 and §6 say so.
  * **`update <install>`** (SPEC §8, AGENTS.md) now writes the head the
    same way, and stops when an install has no `appName` or
    `description` of its own: the agent drafts both from the README and
    Theo approves them. That is the task for every new copy.
  * Suite: 96 and 100 pass. `src/` is 2226 lines of 2500.
  * **The 16 installs:** each block got a `description` (drafted from
    its README, approved by Theo), genealogy also an `appName`
    ("Genealogy"), and each file's `<title>` and description tag were
    rewritten to match. Still r7; the r7 page as it was is `index.bak`.
    Checked: the diff is those three or four lines only, the rest equals
    r7, and each opens from `file://` headless with its own title and
    description. Committed and pushed in all 16 as "Own title and
    description", with only `index.html` and `index.bak`.
  * **Not yet done:** a release with the download fix. Until an install
    runs one, the in-app download would write TooToo's title again;
    `update` does it right.
* **Learned:** the release test counts the description tag's opening
  text in the build, so the code that looks for the tag can't hold that
  text whole: its pattern has `\s+` between the attributes. And: three
  blocks write their keys JSON-style (`"appName": …`). The survey
  looked for bare keys, reported them as nameless, and a second
  `appName` went in above the real one; the headless check caught it
  (the tab showed the old name) and the extra line was removed. A
  survey of settings should ask the running page, not grep the text.
* **r8 built** (2026-12-12 15:57): the download writes the install's
  own title and description into the new file. Gate: suite 96 and 100
  pass; `tests/live.html` 5 pass (headless from `file://`, no token).
  By hand: nothing new; the open boxes in `tests/CHECKLIST.md` are the
  same ones r7 went out with.
* **r8 released, and all 16 installs on r8** (tag `r8`, GitHub Release
  "r8 — 2026-12-12"). The installs moved by `update`, not by their own
  download button: r7's download would have written TooToo's title
  back. Each block came through character for character, the rest
  equals r8 with the install's own title and description in the head,
  and each opens from `file://` headless with them. `index.bak` is the
  r7 page.
* **New install: theo-armour/gedcom-viewer** (r8). Its viewers moved
  into `viewers/`, so the root `index.html` became TooToo: r8 with
  appName "GEDCOM Viewer" and a description Theo approved, written
  into the block, `<title>` and description tag. A first install has
  no `tootoo.config.js` and no `index.bak`. It differs from
  `releases/r8/index.html` only there, and opens from `file://`
  headless with its name. 18th row in INSTALL-LIST. Staged, not
  committed: Theo commits.
* **Two more installs, both on r8** (now 18 rows besides this repo's
  own). Theo asked which folders in `2026-theo-github` could use
  TooToo.
  * **pushme-pullyou/2019:** migrated from the pre-release build. Its
    `tootoo.config.js` went into the block as-is, plus a `description`;
    the config file was deleted in the same commit; the old page is
    `index.bak`. No `.nojekyll` added: old links may rely on Pages
    rendering its Markdown.
  * **2022-EIR-COA:** a first install (six PDFs and a README), with
    only `appName` and `description` in its block, and a `.nojekyll`.
    The repo has moved to `Julia-Morgan-Building/2022-EIR-COA`; the
    local remote still names `theo-armour` and GitHub redirects.
  * Left out: `Julia-Morgan-Building.github.io` (hand-customized Hub
    build), gubgub and `2026-ta-gh-io-refactor` (their own pages),
    dolittle (Theo's call, not asked for), and two folders that are not
    repos.
* **Dolittle is an install too, on r8.** Its old `tootoo.config.js`
  went into the block as-is, plus a `description`; the old page is
  `index.bak`. Unlike the other migrations, the config file stays: the
  retired pipeline's pages (`tootoo-reference.html`,
  `tools/config-editor.html`, `assemble.ps1`) still read it. Watch for:
  Dolittle's own `assemble.ps1` would write the old dev build over
  `index.html`, and its AGENTS.md still calls that file generated.
  No `.nojekyll` there.
* **Proposal in SPEC.md §6: "Get TooToo for your repo".** Theo asked
  how a stranger installs TooToo and whether it needs a utility. Today
  it is the README's four steps, the third being hand-editing the
  settings block. The proposal: a line in About opens a pop-up asking
  for a name and description, then downloads the latest release with
  those written in. Marked proposed, not settled, not built; five open
  points for Theo are listed with it.

## 2026-12-13

* **Built: "Get TooToo for your repo"** (SPEC §6, now settled: About
  only, no off switch). A line in About opens a form in the same
  pop-up: name, description, owner and repo. The button fetches the
  latest release, writes the answers into its settings block, title
  and description tag, and offers the file.
  * **Code:** new `src/ui/get.js` (76 lines). `shell.js` gained three
    lines and is at 291 of 300. `src/` is 2,306 of 2,500.
  * **Typed text is written by one function,** `Get.quote`:
    `JSON.stringify`, then `<` as a code, so a typed `</script>` can't
    end the block. The test runs the built block and compares what
    comes out with what went in.
  * **Tests:** two new; suite 98 and 102 pass. Seen by eye in a
    headless screenshot of the build (About's new line, and the form).
    Not yet tried by hand in a normal browser window: a new CHECKLIST
    line covers it.
  * README: "Get TooToo" leads with it; changelog entries for r7, r8
    and this.
* **Learned:** a button inside the pop-up that replaces the pop-up's
  contents is detached by the time the document's click handler runs,
  so `panel.contains( target )` said "outside" and closed it.
  `event.composedPath()` still holds the panel.
* **For Theo to weigh:** owner and repo are filled in from the repo on
  screen, as the spec says. A stranger on someone else's install who
  leaves them as they are gets a copy that shows that other repo. The
  form says "change these if it isn't the one shown here"; leaving
  both empty by default would be safer for strangers.
* **A folder opens its index.html** (Theo's ask: as on the web). New
  `Tree.opensIn( folder )`: the folder's own `index.html` or
  `index.htm`, else its README (`readmeIn`). Used everywhere a folder
  is opened: the first click in the tree, a folder in the address, a
  Markdown link to a folder, the breadcrumbs and a `startFile` folder.
  The root keeps its README, since its `index.html` is the app.
  SPEC.md §6 says so now. `src` 99 pass, `release` 103 pass; JS + CSS
  2312 / 2500. By hand, not done yet: the new box in
  `tests/CHECKLIST.md`.
* **Learned: why NewwwTab "didn't appear".** Two causes. On the
  sandbox's Pages site the front page itself was served empty (0
  bytes, while `/index.html` was whole): a bad deployment, not TooToo;
  a fresh Pages build was requested. Elsewhere the page was a
  sandboxed blob copy, which has no address: its redirect goes
  nowhere and its `fetch` of the Markdown beside it fails. On the
  repo's own site the redirect and the fetch both work.
* **Not done:** a nested folder whose `index.html` is itself a TooToo
  install opens to the "isn't previewed inside TooToo" message, not
  its README. Skipping it would mean reading the file before opening.
* **Examples:** `examples/html/index-html/` and `redirect-html/`
  (renamed from `redirect-hrml`), each with a README. The NewwwTab
  link list there is now a short public sample: the first one pushed
  (d6841b6) was Theo's own list.
* **r9 built** (2026-12-13 23:01): a folder opens its `index.html`,
  and Get TooToo for your repo. Gate: suite 99 and 103 pass;
  `tests/live.html` 5 pass (headless from `file://`, no token).
  `tests/CHECKLIST.md` has no open boxes. Boxes 1 and 2 (folder
  `index.html`, the Get form) were done with real clicks in Chrome on
  the workshop site. The other three (settings, dark and phone width
  with a pop-up, the sandbox's block in a copy) were done headless on
  copies of the build, with a script clicking "Browse GitHub instead"
  and "?", and a 380 px frame standing in for a phone.
* **All 20 installs on r9** by `update`. Each block came through
  character for character, the rest equals `releases/r9/index.html`
  with the install's own title and description in the head, and each
  opens from `file://` headless with its title. `index.bak` is the r8
  page. Three repos had other uncommitted work (heritage-happenings
  .github.io, assets, wikitheo): only `index.html` and `index.bak`
  were staged there.

## 2026-12-16

* **No more `index.bak` in Theo's installs.** All 20 were deleted, and
  `update` now replaces `index.html` directly, because Git keeps the old
  one (AGENTS.md, SPEC.md §5, §7, §8). TooToo still tells other people to
  rename their old file, and still hides `index.bak` in the tree.
* **BUILD-PROMPT.md removed:** it built v1 and is done. It is in the
  history, up to commit `cb86c5a`.

## 2026-12-27

* **↗ New tab on an SVG no longer runs its scripts as this site.** A
  review found that an SVG with no real address (any repo browsed with
  `?owner=&repo=`) opened as a copy labelled `image/svg+xml`. A
  `<script>` inside it ran as the install's own site and could read the
  saved GitHub token. The tab now gets a small page holding the SVG in
  an `<img>`, where it is only a picture (`Content.tabUrl`, SPEC.md §6
  New tab). Raw still opens the source as text, and a file with a real
  address still opens there.
* **Learned:** the test had fixed the old behaviour in place (it checked
  for `image/svg+xml`), so a passing suite said nothing about this. HTML
  was sandboxed from the start; SVG is the other type that can carry
  scripts.
* **Test fix:** the New tab test now turns `raw:svg` off in its
  `finally`. The headless Chrome profile is kept between runs, so a run
  that failed midway left Raw on and made the next run fail too.
* **A 403 with a token saved is no longer called "60 requests an hour
  used up".** `GitHub.check` now tells three cases apart. No token: the
  60-an-hour message, as before. A token, and GitHub says 0 requests
  left (or answers 429): `token-limit`, "try again within the hour". A
  token, with requests left: `forbidden`, the token was refused for this
  repo. All three still open the token pop-up.
* **The token pop-up points to GitHub.** When it opens because of an
  error and the repo is known, it adds "You can always read the files on
  GitHub itself", with a link to the repo (Theo's idea).
* **Clearing the filter no longer hides the open file.** Filter, open a
  match, press Escape: the folders went back to how they were before the
  filter, which closed the folder of the file just opened. They still go
  back, except the folders above the open file, which stay open
  (`Tree.runFilter`).
* **Save with an empty box no longer removes the token.** It used to
  clear the saved token and reload, with no warning. Now it does nothing
  but put the cursor back in the box; only Remove removes
  (`Shell.onClick`).
* **A failed update check no longer counts as checked.** A network
  error, a 404 or a bad `latest.json` used to be remembered as the day's
  check, so nothing was tried again for 24 hours. Now only a real answer
  is remembered: after a failure the next page load asks again, and a
  release already remembered still shows (`Update.check`, SPEC.md §5).
  Still silent, and still only for likely maintainers.
* **`?branch=` now shows that branch's HTML, not the published page.**
  On the repo's own Pages site, an HTML file's frame and ↗ New tab used
  the published address even when the address asked for another branch,
  so the page shown and its Raw source could be two different versions.
  Now a `?branch=` that differs from the install's own `branch` setting
  means no real address: the pane and the tab get a copy from the branch
  asked for (`HtmlLoader.pagesUrl`).
* **SPEC.md revised:** §6 New tab said "with `?branch=` it still shows
  the published branch". That was a settled line (2026-12-12), now
  reversed. The cost: TooToo can't tell which branch Pages publishes, so
  `?branch=main` on an install with no `branch` setting also gets a
  copy, without a permanent link, though `main` is what is published.
* **Images read with a token are freed again.** With a token saved,
  `GitHub.fileUrl` makes a blob URL for each image, and `Loaders.urlFor`
  passed it on untracked, so every picture stayed in memory until the
  page closed. It is now tracked and freed when the next file opens,
  like the other copies.
* **Left as they are: ↗ New tab copies.** They are never freed, on
  purpose: the tab needs its copy for as long as it is open (a reload, a
  video seeking), and TooToo can't tell when a tab closes. SPEC.md §6
  already says the copy lasts until TooToo is closed.
* **r10 built** (2026-12-27 11:07): the six fixes above. Gate: suite
  101 and 105 pass; `tests/live.html` 5 pass (headless from `file://`,
  no token). `tests/CHECKLIST.md` gained "Added in r10": Theo did its
  first four boxes by hand in Chrome. The fifth (`?branch=` on the live
  site) can only be done once r10 is published, and stays open.
* **Not checked by hand:** the three 403 messages. Nothing easy gives a
  real 403, so they are tested against canned responses only.
* **Installs:** all still on r9 until `update` is run for each.
* **Nine new installs, on r10:** the seven SFLPRS record repos,
  `theo-armour/koudacheff-private` and
  `theo-armour/2026-ta-gh-io-refactor`. Theo approved each name and
  description first; the SFLPRS ones come from each README. Every block
  sets `appName`, `description`, `storagePrefix` and `branch: 'main'`
  (one GitHub request a visit, not two). Each file equals
  `releases/r10/index.html` but for its block, title and description,
  and opens from `file://` headless with its title. Committed and pushed
  in each repo; rows added to INSTALL-LIST.md.
* **`koudacheff-private`** is private with no Pages site, so its block
  also sets `owner` and `repo`. Theo's rule: a private repo may hold
  TooToo, since its files need a token; publishing Pages for it is
  still what to avoid.
* **`2026-ta-gh-io-refactor`:** its own page, The Shelf, moved from
  `index.html` to `shelf.html`; `sphere.html` links there now, and
  `.nojekyll` was added.
* **`sflprs.github.io`** was left alone: it keeps its own page.
* **The 20 older installs moved to r10** by `update`. Each block came
  through character for character, and the rest equals
  `releases/r10/index.html` but for the title and description, which
  were carried over from the r9 file. Each opens from `file://` headless
  on r10, with a title and description that match what its own settings
  produce. `theo-armour-sandbox` was 11 commits behind GitHub (NewwwTab
  data only), so it is pulled before its commit.
* **After r10, for the next release: three reader fixes** from the
  koudacheff review (agenda 2026-12-25; SPEC.md §6 "Reading a page").
  * **Job 2, jumps:** a heading now stops below the file's bar
    (`scroll-margin-top`, set to the bar's real height at the jump).
    Back and Forward return to the place left: the place is saved in the
    history entry 200 ms after scrolling stops, and read back when that
    entry is reached again (`Content.onScroll`, `onOpenRequested`).
  * **Job 5, the tab:** a Markdown page's first `#` heading names the
    tab. `file-rendered` now carries `title`; `Shell.showTitle` listens
    to it as well as `file-selected`.
  * **Job 4, wrapping only:** long words and addresses wrap in Markdown.
    The one-button menu for phones is not done.
* **Learned:** the browser restores scroll only for the page itself,
  not for a panel that scrolls inside it, which is why Back went to the
  top. `syncHash` used to wipe the entry's state; it keeps it now.
* **Not tested by hand:** the tests cover the jump, Back and the title
  headless. How it feels on a phone, and on koudacheff's real pages,
  still needs a look.
* **Size:** 2,366 of 2,500; `shell.js` 297, `tree.js` 293.

### Branch set in the 20 older installs

* **What:** each of the 20 installs that predate r10 now names its
  branch in its settings block, so it no longer asks GitHub for the
  default branch on every load. One line added per install; nothing
  outside the block changed.
* **Values:** `'main'` for 19; `'master'` for
  `heritage-happenings.github.io`, which is still on `master`.
* **Checked:** each `index.html` differs from before by exactly one
  added line. Four opened headless from disk and started.
* **Not done:** not committed or pushed; the live sites change when
  Theo commits.

### One button for the file's buttons on phones (agenda 2026-12-25, job 4)

* **What:** at 700px or less, Raw, Copy, New tab and Download wait
  behind one ⋯ button and drop down as a list. Wider screens are
  unchanged.
* **Shuts on:** a choice (Copy stays up to say "Copied"), ⋯ again, a
  tap elsewhere, another file.
* **Where:** `content.js` (button, `setMenu`, `onOutsideClick`),
  `styles.css` (the narrow-screen rules), SPEC §6 "Reading a page".
* **Not tested by hand:** the test covers open and shut, not the look.
  The headless window is wider than 700px, so the narrow layout itself
  has not been seen.

### The last file list, for GitHub's hourly limit (agenda 2026-12-25, job 3)

* **What:** `github.js` keeps each good file list in the browser. When
  GitHub says the hourly limit is used up, `listTree` returns the kept
  list and the page asked for opens; no token pop-up.
* **Only the limit:** `rate-limit` and `token-limit`. Every other error
  is reported as before. A first-time reader has nothing kept.
* **Chosen, not asked:** the kept list is a fallback only. It is not
  shown first and refreshed after, because a second listing redraws
  the tree and shuts its folders, and `tree.js` is at its cap.
* **Not shown:** nothing tells the reader the list may be out of date.
* **Where:** `github.js` (`treeKey`, `remember`, `remembered`,
  `listTree`, `fetchTree`), one test in `test-sources.js`, SPEC §6
  "At GitHub's hourly limit".
* **Not tested against real GitHub:** canned answers only.

### Budget raised to 2,750; search proposed

* **Budget:** Theo raised the total from 2,500 to 2,750 lines of JS +
  CSS, for search and the gallery, each in its own file. The 300 lines
  per file stays. Changed in AGENTS.md, SPEC.md (decision 23),
  README.md and `run-tests.ps1`.
* **Search (agenda 2026-12-25, job 1):** a proposal is in SPEC §6,
  "Search inside the pages". Not settled, not built: Theo reads it
  first. Three points are left open there.
* **Checked:** nothing run; no source changed, only the two numbers in
  `run-tests.ps1`.

### Search inside the pages built (agenda 2026-12-25, job 1)

* **Decided by Theo:** Enter starts the search; Markdown only; no
  page limit until it has been tried on real repos.
* **What:** Enter in the filter box reads every Markdown page the tree
  shows, once, six at a time, and lists the pages holding all the
  words: heading, a line around the first match, most matches first,
  50 at most. A result opens its page with the words marked, scrolled
  to the first. Escape, or typing again, brings the tree back.
* **Name filter too:** words now match one by one in any order, and
  accents don't count, so "Sergei Kudashev" finds the names with
  "Vladimirovich" between.
* **Where:** new `src/ui/search.js` (153 lines); one line each in
  `tree.js`, `browser.js`, `src/index.html`, `tests/index.html`; two
  rules in `styles.css` (still 300, two older rules joined up); two
  tests; SPEC §6 "Search inside the pages", now settled.
* **Checked:** `src PASS 107 / FAIL 0`, `release PASS 111 / FAIL 0`;
  2,577 of 2,750.
* **Not tried on a real repo:** only the mock's handful of pages. The
  wait on koudacheff's pages, the look of the results and the marks,
  and a phone are all unseen.

### Gallery: a folder's pictures (agenda 2026-12-25, job 7)

* **Decided:** Theo said "do the gallery" after my proposal: per
  folder, opened from a 🖼 Gallery row in the tree. The details below
  are mine; he tries it before it counts as settled.
* **What:** a folder with two or more pictures gets a 🖼 Gallery row,
  first in its list. It opens a page of thumbnails with file names;
  a click opens the picture; Back returns to the place left.
* **Address:** the folder's path plus a slash, `#photos/`.
* **Loading:** thumbnails are the pictures themselves, fetched only as
  their tiles come near the screen.
* **Not the Gallery view** of decisions 5 and 9: that stays "Later".
* **Where:** new `src/ui/gallery.js` (49 lines); `tree.js` (the row,
  and the file count leaves it out); `content.js` (hands the page
  over, names the bar, hides the file buttons); three rules in
  `styles.css` (299: the `.sidebar` rule went onto one line); one
  test; SPEC §6 "Gallery: a folder's pictures".
* **Checked:** `src PASS 108 / FAIL 0`, `release PASS 112 / FAIL 0`;
  2,628 of 2,750.
* **Not seen:** the page itself. The test checks what is on it, not
  how it looks, and the lazy loading was tested by calling it, not by
  scrolling. Not tried on koudacheff's 200 pictures or with a token.
* **Whole, not cropped** (Theo, same day): each thumbnail shows the
  whole picture inside its tile. The gallery is for checking pictures.
* **Cropped again** (Theo, same day): put back so he can compare the
  two. Whole or cropped is still open.
* **Whole it is** (Theo, same day, after comparing): settled.

### Review before r11

* **Read:** everything in `src/` changed since r10, plus the two new
  files.
* **Fixed:** the kept file list had one slot per repo, so a visit with
  `?branch=` replaced it, and at the limit a reader who asked for no
  branch could be shown that other branch. Now one list per branch
  asked for. Test extended; SPEC corrected.
* **Left for Theo:** the filter box doesn't say Enter searches the
  pages; arrow keys moving down a folder now land on 🖼 Gallery first
  and open it; with a token, each gallery thumbnail and each page read
  by search is one request.
* **Not verified:** SPEC says GitHub's raw address has no hourly limit.
  It is not counted against the 60 an hour, but whether it throttles
  heavy use was not checked.
* **The box says so** (Theo): the filter's placeholder is now "Filter,
  or Enter to search"; the `/` key hint moved to its tooltip.
* **CHECKLIST:** "Added in r11" written: eleven hand checks.

### r11 built (2026-12-27 19:43)

* **In it:** search inside the pages; the word-by-word name filter;
  the folder gallery; heading jumps and Back; tab titles; wrapping;
  the phone menu; the kept file list; the per-branch fix from the
  review.
* **Gate:** suites `src PASS 108 / FAIL 0`, `release PASS 112 / FAIL 0`;
  `tests/live.html` `PASS 5 / FAIL 0`; Theo: "checks pass". Ten of the
  eleven r11 boxes ticked; the optional kept-file-list box is left
  open, as it can't be staged by hand.
* **Written:** `releases/r11/index.html` (134,630 bytes, stamped r11),
  `releases/latest.json`, README changelog.
* **Installs:** all 29 stay on r10 until `update`.
* **Agenda updated:** a 2026-12-27 section with what is left, and a
  "Done in r11" line under each finished job of 2026-12-25.

### All 29 installs updated to r11

* **What:** every install in INSTALL-LIST.md moved from r10 to r11,
  each keeping its settings block, title and description.
* **Checked, all 29:** outside the block, title and description the
  file is r11 byte for byte; the block and title are unchanged; opened
  headless from disk, each starts and shows the new search box.
* **Committed and pushed** in each repo: "Update TooToo to r11", only
  `index.html`.
* **Two stale locks:** `koudacheff-github-io` and
  `board-of-directors-2000-2020` each failed their first commit and
  left `.git/index.lock` behind, with no git process running. Removed,
  committed, pushed; `git fsck` clean. Third and fourth odd git moment
  on Google Drive today.
* **Left alone:** an uncommitted `README.md` edit of Theo's in
  `koudacheff-github-io`.

### marked and DOMPurify copied into the file (agenda 2026-12-25, job 6, the small half)

* **What:** the two startup libraries are no longer fetched from
  jsDelivr. Their published files are in `src/lib/` and
  `assemble.ps1` inlines them like any other source file, so a
  Markdown page shows even if the CDN is gone or blocked.
* **Versions, unchanged:** marked 12.0.2 (35,479 bytes) and DOMPurify
  3.4.1 (24,823 bytes), downloaded 2026-12-27 from the same jsDelivr
  addresses the page used. Never edit them; a new version is a new
  download. Their licence banners are kept.
* **Cost:** the build grows from about 135 KB to 195 KB.
* **Still from the CDN, on demand:** highlight.js and the other
  libraries a file type needs.
* **Where:** `src/lib/` (new), `src/index.html`, `tests/index.html`,
  `tests/test-scaffold.js` (the script-list test skips `lib/`),
  `run-tests.ps1` (`lib/` is listed but not counted in the budget),
  AGENTS.md and SPEC.md (decision 22, §2, source layout).
* **Checked:** `src PASS 108 / FAIL 0`, `release PASS 112 / FAIL 0`;
  the build holds both libraries and has no jsDelivr tag for them.
* **Not checked:** a page load with the network off.

### Do search engines see each page? (agenda 2026-12-25, job 6, the large half)

* **Answer: no. They see one page per site.** A web search limited to
  koudacheff.github.io returned exactly one result:
  `https://koudacheff.github.io/#README.md`, titled "README.md ·
  Koudacheff", with the README's text. None of the other 260 Markdown
  pages. The same search on theo-armour.github.io returned one TooToo
  page per install, never a second page of an install.
* **Why:** every page's address is the site's address plus `#path`.
  Google's own guidance says Search generally doesn't support the part
  after `#`: all of a site's pages are one address to it. It does run
  the script, so it sees the start page with its README.
* **Nothing else is there to find:** without scripts the page body is
  empty; koudacheff has `.nojekyll`, so no Markdown file is turned
  into an HTML page; there is no `sitemap.xml` or `robots.txt`.
* **Limits of the test:** the search tool is not Google itself. Google
  Search Console, or typing `site:koudacheff.github.io` into Google,
  is the definitive check, and only Theo can do it.
* **Ways out, none built:** (1) a script that writes one plain HTML
  page per Markdown file plus a `sitemap.xml`, run before each push;
  (2) turn Jekyll back on so GitHub makes the pages; (3) leave it:
  the site is found through its start page only.
* **Checked without the CDN** (same day): the dev page on the mock
  source, opened headless with `cdn.jsdelivr.net` pointed at nothing,
  still draws the README as Markdown.
* **Search engines and the Archive:** Theo: cover it later. The
  findings are above; the sitemap experiment and the archive.org
  upload are not started.
* **CHECKLIST:** "Added in r12" written: one hand check.

### r12 built (2026-12-27 20:26)

* **In it:** marked and DOMPurify inside the file. Nothing else.
* **Gate:** suites `src PASS 108 / FAIL 0`, `release PASS 112 / FAIL 0`;
  `tests/live.html` `PASS 5 / FAIL 0`; the dev page draws Markdown
  with the CDN blocked. Theo: "go". The one r12 hand check is not
  ticked: it was not done by hand on a real repo.
* **Written:** `releases/r12/index.html` (194,855 bytes, stamped r12),
  `releases/latest.json`, README changelog.
* **Installs:** all 29 stay on r11 until `update`.

### All 29 installs updated to r12

* **What:** every install in INSTALL-LIST.md moved from r11 to r12,
  each keeping its settings block, title and description.
* **Checked, all 29:** outside the block, title and description the
  file is r12 byte for byte; the block and title are unchanged.
* **Committed and pushed** in each repo: "Update TooToo to r12", only
  `index.html`. Four commits crashed on the first try and went through
  on the retry. Confirmed on GitHub for four repos, and four live
  sites serve r12.
* **Google Drive stopped serving files, twice:** each time right after
  `git fsck` ran across the install repos. Folder listings still
  worked; every file read failed until Drive was restarted. Nothing
  was lost: the pushes had reached GitHub.
* **Lesson:** no `git fsck` in batches on the Drive repos. Check a
  push on GitHub and on the live site instead.
* **Not checked:** `git fsck` on 20 of the 29 repos; the nine that ran
  were clean.
* **INSTALL-LIST.md:** all 29 rows say r12. Agenda line marked done.
