# TooToo — Specification

**Status:** draft · **Created:** 2026-11-21 · **Owner:** Theo

This spec describes the rebuild of TooToo, the single-file GitHub repository viewer, and of the Dolittle workshop that builds and releases it. The build prompt for an AI agent will be derived from this document once it is settled.

---

## 1. Purpose & audiences

TooToo turns a repository into a readable website. It shows a file tree, renders Markdown and other file types, and runs as one HTML file with no server.

People it serves:

- **Theo's own installs:** about 16 repos and sites today (see `pushme-pullyou-dolittle/INSTALL-LIST.md`).
- **Anyone else:** a stranger should be able to:
  - download TooToo;
  - point it at their own repo by editing the config block;
  - publish it on GitHub Pages;
  - later see that a new release exists and update their copy.

  None of this should need an agent or Dolittle access.
- **Students reading the code:** each source file should be small and plain enough to follow.

What drives the rebuild:

- **Too many copies.** Today Dolittle pushes the same `index.html` into 16 repos and publishes each one. Installs still drift through hand-edits.
- **Code too big.** About 6,000 lines of source and a 3,700-line build.
- **Many app types.** A Hub, photo and sflprs galleries, notebooks, and file-type loaders loaded on demand.
- **Local files.** Browse folders on disk, not only GitHub repos.

## 2. Constraints

- Vanilla HTML, CSS and JavaScript (ES2020+). No frameworks, no package managers, no build tools beyond plain text assembly. No Node.js.
- Static hosting only: GitHub Pages, or opened directly via `file://`. No backend.
- The delivered app is **one self-contained `index.html`**, including its config.
- Functional style: `const`, arrow functions, template literals, async/await. No `var`, no classes, no `this`.
- Beginner-readable. CSS custom properties in `:root`. Dark mode supported.
- Dependencies are pinned to exact versions, whether kept in `src/lib/` or loaded from a CDN.

## 3. Decisions

| # | Decision | Why |
| --- | --- | --- |
| 1 | **Fresh start.** New code is written from this spec. Today's `src/`, `tootoo-reference.html` and the Dolittle journal serve as a feature inventory and a record of hard-won fixes, not as a code base. | The current code grew feature by feature; a rewrite from a clear spec is smaller and easier to read. |
| 2 | **Pull, not push.** Each install holds its own fully working `index.html`. Dolittle publishes numbered releases (`rN`) and never writes into installs. | The installer, whether Theo or a stranger, decides when to upgrade, and the 16-repo sync and publish goes away. |
| 3 | **Update check = notify only.** From time to time the install checks for a newer `rN` and shows "rN available" with a link. It does not rewrite itself. | A web page can't write its own file without extra permissions, and staying passive keeps the page safe and simple. |
| 4 | **Config inside `index.html`.** One clearly marked block holds all per-install settings. `tootoo.config.js` goes away. | One file is the whole install. The marked block can be moved mechanically during an update. |
| 5 | **One core + views + loaders, one release.** The core holds the tree, data sources (GitHub API, local folder), routing and config. A config setting picks the view (browser, Hub, gallery); revised 2026-11-23: with one view there is no `view` setting, and it returns when a second view exists. Heavy file-type loaders are fetched only when needed. | One product and one update channel, with a small core. New app types become views, not new apps. |
| 6 | **Constraints unchanged:** see §2. | They are what make TooToo work anywhere with no install. |
| 7 | **The swap is doable by hand** by any installer: a few plain steps, possibly helped by a tool (§10). | Strangers must be able to update without Theo's agent. |
| 8 | **New sibling repo**, `pushme-pullyou-tootoo-next`. Today's Dolittle and installs stay on r1 until this replaces them. Releases still go to `pushme-pullyou/tootoo`, so the public URL and rN numbering continue. | The working system is not disturbed while the new one takes shape. |
| 9 | **v1 ships the Browser view only**, meaning today's tree + content viewer. Hub and Gallery are the first views after v1. | Smallest useful v1. Building Hub and Gallery on a working core tests the view contract for real. |
| 10 | **Local files via a folder picker with a fallback.** "Open folder" uses the File System Access picker (Chrome, Edge), and "Reopen last folder" reuses the stored folder at the cost of one permission click per visit. When the picker is missing (Firefox, Safari) or fails, it falls back to the folder-upload input (`<input type="file" webkitdirectory>`): same tree, no memory. It replaces today's "read files beside `index.html`" trick. Tested 2026-11-21 (§10). | One local mode that works for any folder in every browser, remembered where the browser allows it. |
| 11 | **v1 features = the §6 table.** | It replaces today's build for all 16 installs with a smaller core. |
| 12 | **The config block is a JS object.** It is `window.TOOTOO_CONFIG = { … }` in a `<script>` between marker comments, near the top of `index.html` (format in §4). | Same as today's `tootoo.config.js`, so each install migrates by pasting its file in. Comments are allowed and the syntax is forgiving. |
| 13 | **Built-in swap download.** The "rN available" notice has a **Download updated index.html** button. The page fetches rN, inserts its own config block, and offers the merged file. It still never writes files. | Anyone can update from a browser, with no agent and no hand-copying. |
| 14 | **A fresh release's block is empty,** apart from a two-line comment pointing to the README's Settings list. Revised 2026-11-26; it used to list every key, commented, with a note. | Shorter and cleaner to edit; the keys are documented once, in the README. |
| 15 | **No config editor in v1.** The block is edited by hand. Revisit after v1. | Smaller v1. The README's Settings list makes hand-editing easy. |
| 16 | **Releases are hosted in `pushme-pullyou/tootoo`**, with `releases/latest.json` on GitHub Pages as the marker (layout in §5). | Pages files allow cross-origin fetches and don't use the GitHub API's 60/hour quota. The swap download needs both. |
| 17 | **Check once a day.** The check runs on page load, at most once per 24 hours per browser. The last check is remembered in localStorage, and failures are silent. | Fresh enough, and quiet. |
| 18 | **Two config keys:** `checkForUpdates` (default `true`) and `updateUrl` (default: the `latest.json` above). | An installer can turn the check off. Someone who forks and builds their own TooToo can point installs at their own releases. |
| 19 | **The notice is shown only to likely maintainers:** when the page is opened via `file://`, or when a GitHub token is saved. Public readers of a Pages site never see it. | The message is meant for whoever maintains the install, not for its readers. |
| 20 | **Classic scripts, inlined for release.** `src/index.html` loads plain `<script src>` files in order: shared globals, one namespace object per file. The assembler only inlines those tags (and the stylesheet) into the release file. There is no dev/production split. | The source runs straight from `file://` in any browser, with no flag. The assembler stays trivial. |
| 21 | **State + events.** One `state` object with one writer per field (today's rule), plus a tiny `on` / `emit` that parts react to. | Views subscribe instead of being wired in by hand, which Hub and Gallery will need. |
| 22 | **Libraries:** marked and DOMPurify load at startup. highlight.js, PDF, CSV and the rest load the first time a file needs them. All are pinned versions. Revised 2026-12-27: marked and DOMPurify are no longer fetched from a CDN. Their published files are kept in `src/lib/` and inlined into the build, so Markdown pages show even if the CDN is gone or blocked (agenda 2026-12-25, job 6). The rest still come from the CDN when first needed. | Nearly every page shows a README; everything else stays off the startup path. |
| 23 | **Size budget:** at most about 300 lines per source file, and about 2,750 lines for all of v1 (JS + CSS). Today it's about 6,000. Raised from 2,500 on 2026-12-27, to make room for search and the gallery, each in a file of its own. | A student can read any file in one sitting, and the whole app in an afternoon. |
| 24 | **One test page + a mock source:** `tests/index.html` loads `src/` directly, uses a homemade `test` / `assert`, and runs against `tests/mock-source.js` (§9). | Offline, no API quota, no framework. One place to look. |
| 25 | **Agents verify with headless Chrome** (`--dump-dom`) and read the `PASS n / FAIL n` line. | The build prompt's stages can check themselves, with no installs. |
| 26 | **Live GitHub tests on a separate smoke page**, run by hand before a release. | Real-world coverage without spending quota on every run. |
| 27 | **Release gate:** the suite on `src/` and on the assembled file, the live smoke page, and a short manual checklist. | Some things only a person can check: the picker click, how it looks, phone width. |
| 28 | ~~**This repo becomes Dolittle.**~~ **Revised 2026-11-23: this repo becomes `pushme-pullyou/tootoo`**, TooToo's own workshop and release host; today's `tootoo` is renamed `tootoo-2026-11` and stays active. **Dolittle stays the family's core**: the Menagerie hub (TooToo, GubGub, DabDab, JipJip) with the shared rules and plans (§8). | TooToo keeps the name people know, and one repo holds its source and releases. Shared code moves into Dolittle when GubGub begins, not before: what's worth sharing shows up with the second animal, so no abstracting too soon. |
| 29 | **Workshop commands: `build`, `test`, `release`, `update <install>`.** `INSTALL-LIST.md` becomes Theo's checklist with a release column (§8). | Theo can update his own installs in one step, while every install still chooses its release. |
| 30 | **Migration: r2 is the first rebuild release. Pilot on `theo-armour-sandbox`**, then the other 15 in one batch (§7). | One low-stakes install proves the paste-as-is path first. |
| 31 | **Delete each install's `tootoo.config.js` in its migration commit.** | No stale second config to confuse anyone. Git keeps it, and rollback is a revert. |
| 32 | **On `file://`, offer the folder first.** A start panel shows **📂 Reopen \<folder\>** when this page has a remembered folder, or **📂 Open folder** otherwise, plus **Browse GitHub instead**. Nothing is fetched from GitHub until you choose. The folder and the local/GitHub choice are remembered **per page path**, and the panel opens on the remembered choice. | Opening a cloned repo from disk is usually about local files, including unpushed edits. One click (which Chrome requires anyway) replaces today's flag-dependent side-by-side read. |

## 4. Architecture

Settled 2026-11-21 (decisions 20–23).

### Source layout

```text
src/
  index.html            dev page = the app: holds the config block, loads the files below in order
  styles.css            tokens in :root, then one section per part
  lib/                  marked and DOMPurify as published (pinned, never edited); inlined into the build
  core/
    config.js           built-in defaults, merged with window.TOOTOO_CONFIG
    state.js            the one state object + on / emit
    router.js           ?owner=&repo= and #path#heading
    update.js           daily check, "rN available", swap download (§5)
  sources/
    github.js           GitHub REST API: tree, files, token, rate limits, "too large"
    local.js            folder picker + upload-input fallback (decision 10); file:// start panel (decision 32)
  ui/
    shell.js            header, footer, theme, A−/A+, About
    get.js              "Get TooToo for your repo": the pop-up and the file it builds (§6)
    tree.js             sidebar tree, filter, keyboard, resize / collapse
    search.js           search inside the Markdown pages: reads them once, lists and marks matches
    gallery.js          a folder's pictures as a page of thumbnails
    content.js          file header (breadcrumbs, actions) + hands the file to a loader
  loaders/
    index.js            extension → loader table; loads libraries on demand
    markdown.js  code.js  media.js  text.js  pdf.js  csv.js  html.js
  views/
    browser.js          v1: shell + tree + content
tests/                  regression pages that open via file:// (§9)
assemble.ps1            inline <script src> / <link> → one release index.html
```

### Contracts

- **Source:** each source provides the same four async functions, so the tree and content code never know where files come from:
  - `listTree()` → `[ { path, type: 'file' | 'folder', size } ]`
  - `readText( path )`
  - `readBlob( path )`
  - `fileUrl( path )`: a URL for a new tab or an iframe (raw GitHub, Pages, or a blob URL).
- **Loader:** `{ extensions: [ … ], library?: [ pinned CDN URLs ], render( file, element ) }`. `loaders/index.js` picks the loader by extension, loads its libraries the first time (once per page), then calls `render`. Unknown types fall back to the text or download loader.
- **View:** `{ name, mount( element ), unmount() }`. With one view, startup mounts `BrowserView` directly (the `view` setting was dropped 2026-11-23 and returns with a second view). A view composes the `ui/` parts and subscribes to events. It never reaches into another view.
- **Events:** emitted by the part that owns the state change. Initial set:
  - `repo-changed`
  - `tree-loaded`
  - `file-selected`
  - `file-rendered`
  - `theme-changed`
  - `update-available`
  - `open-requested`: the router reports a hash change; `content.js` opens the file and owns `currentPath` (added in Stage 1)

### State ownership

The one-writer rule from today's `ARCHITECTURE.md` carries over. Each field of `state` has exactly one owner; everyone else reads it and listens for its event.

| Field | Owner |
| --- | --- |
| `owner`, `repo`, `branch` | `router.js` / `sources/*` |
| `source`, `tree` | the view, which picks the source and asks it for the tree; via `tree-loaded` (changed in Stage 3) |
| `currentPath` | `content.js` |
| `release`, `latest` | `update.js` |

### The assembler

`assemble.ps1` reads `src/index.html` and replaces each `<script src="…">` and `<link rel="stylesheet" href="…">` that points into `src/` with the file's contents inline. It stamps the `tootoo-release` meta and writes one `index.html`. CDN tags are left alone. Nothing else: no config swap, no templates.

Added 2026-11-23: it also stamps `<meta name="tootoo-built" content="YYYY-MM-DD">` with the build date, and writes a one-line banner comment under the doctype naming the release, the date and the source repo. Since 2026-12-12 the stamp also holds the time, `YYYY-MM-DD HH:MM` in Pacific time, so About tells one build from the next on the same day. (Before, the date alone meant a same-day rebuild gave the same file; now every build differs by its stamp, and the root `index.html` changes with each test run.)

One addition (2026-11-22): a `dev` build also refreshes this repo's own root `index.html` with the new build, carrying the root's config block over unchanged (the same text swap as an update). So the workshop's front page always runs the latest build, and a broken build shows there first. Release builds (`-Release rN`) leave it alone.

### The config block (settled: decisions 12–14)

```html
<!-- TOOTOO-CONFIG-START: your settings. Updates carry this block forward unchanged. -->
<script>
window.TOOTOO_CONFIG = {
  owner: 'theo-armour',
  repo: 'pages',
  appName: 'Pages',
  // themeColor: '#3a8856',       // highlight color
  // hiddenFolders: [ 'Images' ], // folder names to hide, at any depth
};
</script>
<!-- TOOTOO-CONFIG-END -->
```

- **Placement:** early in `<head>`, so it's easy to find by hand and runs before the app code.
- **Markers:** the two comment lines are exact, unique strings. The swap replaces everything between them, markers included, with the old file's copy. It treats the block as text and never runs or rewrites it.
- **Reading:** the app merges `window.TOOTOO_CONFIG` over its built-in defaults, as today. A missing key means use the default. A key the app doesn't know is ignored, so an older block works in a newer release.
- **Release stamp:** lives outside the block, e.g. `<meta name="tootoo-release" content="r2">`, so the swap always gets the new number.

## 5. Release & update model

**Settled:**

- Releases are numbered `r1`, `r2`, … The first was cut on 2026-11-21 from the old build, so the rebuild's first release continues from r2.
- Each release is one self-contained `index.html` with a default config block.
- **Release host** (decision 16), all in `pushme-pullyou/tootoo`, served at `https://pushme-pullyou.github.io/tootoo/`. Since 2026-11-23 (decision 28, revised) that repo is this workshop itself, so `releases/` sits beside `src/`; r1–r3 were copied over byte for byte from the old repo, now `tootoo-2026-11`:

  | Path | What |
  | --- | --- |
  | `releases/rN/index.html` | Each release, frozen and never changed once cut |
  | `releases/latest.json` | The marker installs read, e.g. `{ "release": "r2", "date": "2026-12-01", "url": "https://pushme-pullyou.github.io/tootoo/releases/r2/index.html", "notes": "https://github.com/pushme-pullyou/tootoo/releases/tag/r2" }` |
  | `index.html` (root) | The latest build (`dev`), refreshed by every `assemble.ps1`; also the live demo. Strangers download a release instead (the README says how) |
  | GitHub Release `rN` | The release notes page, with `index.html` attached |

- **The check** (decisions 17–19):
  - On page load, at most once a day per browser, if `checkForUpdates` is on and the visitor is a likely maintainer (opened via `file://`, or a GitHub token is saved).
  - It fetches `updateUrl` and compares the `release` number with the page's own `tootoo-release` stamp, numerically.
  - When a newer release exists it shows a quiet notice: "rN available", with a link to the notes and the download button.
  - Failures are silent. A failed check doesn't count as the day's check: the next page load tries again (2026-12-27).
  - The About panel always shows the installed release number.
- **The swap** (decision 13):
  1. In the notice, click **Download updated index.html**. The page fetches rN's `index.html`, swaps in its own config block between the markers, writes its own name and description into the head (§6), and offers the merged file for download.
  2. Rename the old `index.html` to `index.bak`.
  3. Put the downloaded file in place as `index.html`, then commit and publish as usual.
- **Doing it by hand** gives the same result, and is the fallback when the download can't run: download rN, then copy everything from `TOOTOO-CONFIG-START` to `TOOTOO-CONFIG-END` from the old file over the same block in the new one.
- `index.bak` is always hidden from the tree, whatever `hiddenFiles` says (settled 2026-11-22: a block that sets `hiddenFiles`, like the sandbox's, would otherwise replace a default and show it). Git keeps old versions too; the `.bak` is for people without git. Theo's own installs don't keep one (2026-12-16).

**Open** (see §10): whether a `file://` page can fetch the marker and rN's `index.html`. If it can't, a helper page on the release site does step 1 of the swap instead.

## 6. Feature inventory

Agreed 2026-11-21. Drawn from today's build (`pushme-pullyou-tootoo/README.md` features, `pushme-pullyou-dolittle/src/ARCHITECTURE.md` and the component READMEs). The journals there record the hard-won fixes worth keeping in mind.

| Area | Features | v1 |
| --- | --- | --- |
| **Shell** | One file; header; footer with rights text; dark mode; A−/A+ font size; favicon / brand icon; heading font; theme color | **Carry.** Branding comes from the config block |
| **Sources** | GitHub API: tree, files, token, rate-limit handling, "too large" notice. Auto-detect the repo from `.git/config`, the Pages URL or `?owner=&repo=`. File cache | **Carry.** The file cache gets simpler |
| **Local** | Folder picker (decision 10) | **New in v1.** Replaces today's "read files beside `index.html`" |
| **Tree** | Collapsible folders; cross-tree filter; keyboard navigation; hidden folders/files; dated backups hidden; README first + auto-open (a folder's own `index.html` before its README, added 2026-12-13); blog-mode sorting; resize / collapse | **Carry** |
| | Hover counts and sizes | **Later** |
| **Content** | Markdown; highlighted code; images; audio / video; SVG; raw ↔ rendered toggle; copy / new tab / download; deep links `#file#heading` (a folder opens its README, added 2026-11-30; its `index.html` first, 2026-12-13) | **Carry** |
| **Heavy formats** | PDF, CSV, HTML preview | **v1, as loaders fetched on demand** |
| | Spreadsheets (SheetJS), notebooks | **Later**, as loaders |
| **Navigation** | ⌂ home link; plain owner / repo links | **Carry.** The header title is settled below (Header) |
| | Branch switcher; repo picker form; smart Pages-vs-GitHub links (`has_pages`) | **Later** |
| **Update** | "rN available" notice (§5) | **New in v1** |
| **Extras** | Self-test in About | **Drop from the app**; moves into the test pages (§9) |
| | Standalone component preview pages | **Drop** |
| | Config editor tool, header preview editor | **Drop for v1** (decision 15) |
| **Views** | Browser | **v1** |
| | Hub, Gallery | **Later**, the first views after v1. (A folder's pictures as a page, inside the Browser view, was built 2026-12-27: see "Gallery: a folder's pictures".) |

### Header

Settled 2026-11-22, after r2; it ships in the next release. The title part of the header, left to right:

1. **Icon:** the `faviconFile` image; when none is set, a small built-in GitHub mark. It links to the repo on GitHub: `https://github.com/<owner>/<repo>`.
2. **Owner:** the owner's GitHub login as-is (e.g. `pushme-pullyou`), linking to their home page: `https://<owner>.github.io`.
3. **Repo:** the repo name, linking to its Pages site: `https://<owner>.github.io/<repo>`. Always the Pages URL; checking whether a repo has Pages (`has_pages`) stays **Later**.
4. **App name:** `appName`, linking back to the start: this page with no file open. Left out when the install sets no `appName` of its own (the default "TooToo" is not shown), or when it only repeats the name before it, ignoring case, spaces and punctuation ("TooToo Next" after `tootoo-next`). It still names the tab and About.
5. **Subtitle:** `subtitle`.

Then the buttons, unchanged: ⌂ (when `homeUrl` is set), 🌓, A−, A+, ⚙️, ?.

- **Font:** owner, repo and app name use the heading font (`headingFont`, else `bodyFont`, else Windsor), like the headings in a file. The subtitle uses the text font. Added 2026-11-26.

- **The owner's own site repo** (`<owner>/<owner>.github.io`): the repo is left out; only the owner shows, linking to `https://<owner>.github.io`.
- **A local folder** that is a GitHub clone: owner / repo links as usual. Without a GitHub repo: the folder name in place of owner / repo, with no links. (Until 2026-11-26 a 📂 came first, to show the files come from disk; dropped, since most readers are online.)
- **No repo known:** owner and repo are left out, and the icon links nowhere.

### Page head and About: build date and description

Settled 2026-11-23; ships in the next release.

- **Build date:** the `tootoo-built` stamp (§4, the assembler). About shows it after the release number: "TooToo release r4 · built 2026-11-23". Since 2026-12-12 the time follows the date: "TooToo release dev · built 2026-12-12 20:15" (Pacific).
- **Description:** the page carries `<meta name="description">` with TooToo's own sentence. A new setting, `description`, lets an install describe its repo: at startup it replaces the tag's text. About shows whichever applies, under the subtitle. Search engines read the replaced text; link previews that don't run scripts see what is written in the file.
- **The file's own head** (2026-12-12): what the reader sees is the install's name in the tab from the first moment, and the install's name and description in a link preview. So whenever a copy moves to a new release, by the "rN available" download or by `update <install>`, the new file's `<title>` and description tag are written from the install's `appName` and `description`. A setting left out keeps TooToo's. The config block is still carried over untouched. Every install of Theo's sets both (§8).
- **Banner:** a comment under the doctype, for whoever opens the file: the release, the build date, the source repo, and "edit only the settings block".

### Start file, links, noindex

Settled 2026-11-23; ship in the next release. Three settings.

- **`startFile`:** the file the start opens, in place of the root README: at first load with no file in the address, and from the app name's "back to the start" link. It may name a file (`0-agenda.md`) or a folder, which opens that folder's README. A name that matches nothing falls back to the root README. A file named in the address still wins.
- **A folder's `index.html`** (added 2026-12-13): as on the web, a folder with its own `index.html` (or `index.htm`) opens that page, and its README only when there is none. One rule everywhere a folder is opened: the first click in the tree, a folder in the address, a link to a folder, the breadcrumbs, and a `startFile` folder. The root is the exception: its `index.html` is the app, so the root still opens its README. `autoOpenFolderReadme: false` turns the tree's auto-open off for both. The page runs like any HTML file (see HTML, sandboxed copies): where it is only a copy, a page that redirects or reads files beside it won't work.
- **`links`:** a list of `{ label, url }`, shown at the right of the footer and in About, in the order given. An entry missing either part is skipped, and so is a `javascript:` address.
- **License link** (added 2026-11-26): when the repo has a license file at the top level (`LICENSE`, `COPYING`, with or without an extension such as `.md` or `.txt`), the footer adds **License** after the rights line, opening that file in the app. No setting: a repo without one shows no link.
- **`noindex`:** `true` adds `<meta name="robots" content="noindex">` at startup, asking search engines not to list the site. It is a request, not access control: the files stay readable by address, and a crawler that doesn't run scripts never sees the tag.

### Dark mode and text font

Settled 2026-11-23; ship in the next release. Two settings.

- **`darkMode`:** how the page starts for a reader who has never used 🌓: `'auto'` (the default) follows the device, `'light'` and `'dark'` fix it. Once the reader toggles, their own choice is remembered and wins.
- **The built-in heading font is Windsor** (from `pushme-pullyou.github.io/assets/fonts/`), with serif as the fallback; the text stays system-ui. Added 2026-11-26.
- **`bodyFont`:** a CSS font-family for the text. Headings follow it unless `headingFont` is set. A web font is loaded the same way as a heading font: a stylesheet address in `headingFontUrl` can carry both families.

### Retired settings: view, sourceRepoUrl

Settled 2026-11-23; from the next release. Both are ignored like any unknown key, and About lists them for an install that still has one.

- **`view`:** dropped while there is one view.
- **`sourceRepoUrl`:** dropped. About's "source and updates" link always goes to TooToo's own repo. Fourteen installs had set it to their own repo, a meaning carried over from the 2026 build, so the link led to the wrong place. An install's own repo is the header's icon link.

### Pop-up panels: About and the GitHub token

Settled 2026-11-23; ships in the next release. About (?) and the GitHub token (⚙️) open as a pop-up centred over the page, with the page dimmed behind it. Before, they opened at the top of the open file and were out of sight on a page that had been scrolled.

- **Closing:** the ✕, the Escape key, a click outside the pop-up, or the same header button again. The other header button switches from one to the other.
- **Focus:** opening the token pop-up puts the cursor in its box; opening About puts focus on ✕.
- A tall pop-up scrolls inside itself, so it always fits the window.

### Markdown: shown only in TooToo

Settled 2026-11-26; ships in the next release. HTML in a Markdown file wrapped in `<!--@@@` … `@@@-->` is a comment to GitHub, which hides it. TooToo drops the two markers and renders what is inside, so a README can embed something, such as a live demo, that GitHub would strip or show badly. Every pair in the file is unwrapped; a plain `<!-- … -->` comment stays hidden. Raw view shows the file as written.

- **Iframes** are allowed in Markdown, inside the markers or not, when their `src` is a web page (`http:` or `https:`). Any other iframe is removed: a relative one would resolve against the TooToo page, not the repo. DOMPurify still sanitizes everything else.

### Back to top

Settled 2026-11-23; ships in the next release. The files panel and the open file each have a round ↑ button floating at their bottom right. It appears once that panel has scrolled about 200 px, and a click scrolls the panel back to its top. Carried from the 2026 build, which had the same two buttons.

### File header: the file on GitHub

Settled 2026-11-22; ships in the next release. In the content panel's header, a small GitHub mark sits before the breadcrumbs, linking to the open file's source on GitHub: `https://github.com/<owner>/<repo>/blob/<branch>/<path>`, with `HEAD` (the default branch) when no branch is set. Same tab, like the other GitHub links.

- The breadcrumbs no longer start with the repo name: the mark already leads to the repo, and the header names it. They read `folder / … / file`, and a folder still links to its own README. The way back to the repo's README is the tree (or, online, the header's repo link).
- **↗ New tab** opens the file itself (see New tab, below); this opens the GitHub page (history, blame, edit).
- **A local clone:** the mark links to the pushed file, titled "on GitHub (may differ from your local copy)". **No GitHub repo:** no mark.

### New tab

Settled 2026-12-12; ships in the next release. **The rule: ↗ New tab opens the file's real address, which is the app's address with the `#` dropped.** A file open at `https://pushme-pullyou.github.io/tootoo/#examples/images/heritage-front.jpg` opens in the new tab at `https://pushme-pullyou.github.io/tootoo/examples/images/heritage-front.jpg`. That is a permanent link: it can be bookmarked, shared and downloaded from. It applies to every file type.

| Where TooToo runs | Browsing | The new tab opens |
| --- | --- | --- |
| On the repo's own Pages site (every Pages install) | That repo | The file's published address |
| On `file://` | A picked folder with the file beside the page | The real local file |
| Anywhere else | Another repo (`?owner=&repo=`, the bookmarklet), or a folder elsewhere on disk | A copy, shown as the pane shows it |

**The real address** shows whatever GitHub Pages serves there:

- An HTML file runs as a page; an image, PDF, audio or video shows; Markdown, code and other text show as plain text. A type Pages has no label for (`.ps1`, `.gitignore`) downloads.
- Raw is ignored: the address is the same file either way.
- It is the published site, so it can trail a push by a minute or more.
- With `?branch=` in the address there is no real address (revised 2026-12-27; before, it still showed the published branch): Pages publishes one branch, so the pane and the new tab get a copy of the file from the branch asked for. A `?branch=` that only repeats the install's own `branch` setting changes nothing.
- A Pages site without a `.nojekyll` file is built by Jekyll, which doesn't serve `.md` files as written and skips names starting with `_` or `.`. An install should have `.nojekyll`.

**The copy** is the fallback when the file has no address on this site. It never 404s, but it is held by the TooToo page: it can't be bookmarked, and is gone once TooToo is closed.

- **An HTML file** fills the tab as a running page, behind the same sandbox as the pane's frame, so its scripts can't read the saved token. Files it refers to by relative path (its own CSS, images, scripts) don't load, as in the pane. With Raw on, its source. A TooToo page opens as its source, since a sandboxed TooToo can't run.
- **Other types:** an image shows as the image, a PDF in the browser's viewer, audio and video play, an SVG as a picture (its source with Raw on). Text types show as plain text. The SVG sits in an `<img>` on a small page of its own (2026-12-27): opened by itself, a copy would run any script inside it as this site, able to read the saved token.
- **A token changes nothing.** The copy is labelled with the file's type, because GitHub gives every file read with a token one label (`application/vnd.github.raw+json`), which a browser shows as source.

Guessing another repo's Pages address (`https://<owner>.github.io/<repo>/…`) stays **Later** (`has_pages`): it would be a 404 for a repo without Pages.

(Until 2026-12-12 this read "opens the raw file". That named a mechanism, not a result, and was built as GitHub's raw address, which serves every HTML file as plain text. A feature here says what the reader sees.)

### Reading a page: jumps, the tab, long words

Settled 2026-12-27, from a review of the app on koudacheff.github.io (agenda 2026-12-25, jobs 2, 4 and 5).

- **A jump to a heading** stops with the heading just below the file's bar (breadcrumbs and buttons), which stays at the top. Before, the bar covered it.
- **Back and Forward return to the place the reader left.** The page scrolls inside its own panel, which the browser doesn't restore, so once scrolling stops TooToo keeps the place with that address's history entry. Going back to it scrolls there; when it is the file already open, nothing is drawn again. A link or a click in the tree is a new entry, so it still opens at the top, or at its heading.
- **The tab names a Markdown page by its own first `#` heading:** "Prince Sergei Vladimirovich Kudashev · Koudacheff", not the file name. Other types, a page with no such heading, and Raw keep the file name.
- **A long word or web address wraps** in a Markdown page, so it can't make the page slide sideways on a phone.
- **On a narrow screen (700px or less) the file's buttons wait behind one ⋯ button** at the end of the bar, so the bar takes one line, not three. ⋯ drops Raw, Copy, New tab and Download down as a list. Choosing one shuts the list (Copy stays long enough to say "Copied"); so does ⋯ again, a tap elsewhere, or opening another file. Wider screens show the buttons as before.

### At GitHub's hourly limit: the last file list

Settled 2026-12-27 (agenda 2026-12-25, job 3).

- **The problem:** without a token GitHub allows one internet connection 60 requests an hour, and listing the files uses one or two of them. Past that, a reader got the token pop-up instead of the page.
- **The rule:** each good listing is kept in the browser (`<storagePrefix>:tree:<owner>/<repo>:<branch asked for>`, with the branch it was listed from). When GitHub answers that the hourly limit is used up, with or without a token, TooToo uses the kept list and opens the page that was asked for. Files still load, because without a token they come from the raw address, which has no limit.
- **Only for the limit.** A refused token, a private or missing repo, a missing branch and "too large" still say so. A reader who has never opened the repo in this browser has no kept list, and still gets the token pop-up.
- **The kept list can be out of date**, and nothing on the page says so: files added since the last good visit are missing until the limit lifts.
- **Branch:** one list is kept per branch asked for, and one for "no branch asked" (the default branch). A look at another branch with `?branch=` neither uses nor replaces the default branch's list.
- **Size:** a list over about 500,000 characters is not kept, so one large repo can't fill the storage that every install on the same site shares.
- **A setting that helps:** `branch` in the config block saves the request that asks for the default branch, so each visit uses one request, not two.

### Search inside the pages

Proposed and settled 2026-12-27 (agenda 2026-12-25, job 1); built the same day. Ships in the next release.

- **The problem:** the filter box looks only at file names. On koudacheff.github.io "Rasputin" finds nothing, though six pages mention him. And the filter wants the words side by side: "Sergei Kudashev" finds one file, because "Vladimirovich" sits between the words in the others.
- **Two steps, one box.** Typing filters file names, as today. Pressing Enter searches the text of the pages for the same words. The box says so: "Filter, or Enter to search".
- **Words match separately, in both steps.** Every word must be there, in any order and anywhere: in the name for the filter, in the page for the search. Capitals don't count, and neither do accents ("Helene" finds "Hélène"). Hyphens and spaces still count as the same in file names.
- **What is searched:** the Markdown files the tree shows. Hidden files and folders, and dated backups, are left out. The text searched is the Markdown as written, so a word inside a link's address also counts.
- **The first search reads every page once**, six at a time, and the sidebar says how far it is: "Reading 120 of 340 pages…". The pages are kept until the tab closes, so every later search is immediate. Without a token the pages come from the raw address, which has no hourly limit. With a token each page is one request of the token's 5,000 an hour. A local folder is read from disk.
- **No limit on the number of pages, for now.** Theo will try it on real repos first; a limit (1,000 Markdown files was proposed) comes back if a big repo makes the wait too long.
- **Results** take the tree's place in the sidebar, under a line such as "6 pages mention Rasputin". Each result is the page's own first heading (the file name when it has none), then one line of the text around the first match, with the words in bold. Pages with the most matches come first; at most 50 are listed, with a line saying how many more there are.
- **Opening a result** opens the page as usual, scrolled to the first place a searched word appears, clear of the bar, with the words marked on the page. The marks last until another page opens. The address is the page's ordinary address: the search is not part of it, so a shared link opens the page at the top.
- **Leaving:** Escape, or emptying the box, brings the tree back as it was. Typing again goes back to filtering names.
- **No match:** "No page mentions …", and the tree stays one Escape away.
- **Where the code is:** `src/ui/search.js`, 153 lines. It listens to the filter box itself; `tree.js` changed only to match words separately.
- **Tests:** on the mock source: words in any order; accents; the count line and the order; a result opens the page with the words marked; no match; Escape restores the tree.

Decided 2026-12-27:

- **Enter, not as you type,** so that nothing is downloaded until the reader asks.
- **Only Markdown.** Text and HTML files could follow if they turn out to matter.
- **The limit waits** for some trying out (above).

### Gallery: a folder's pictures

Proposed and built 2026-12-27 (agenda 2026-12-25, job 7). Ships in the next release. Theo tries it before it counts as settled.

- **The problem:** koudacheff.github.io has about 200 pictures, and the tree shows them only as file names.
- **Per folder.** A folder with two or more pictures right inside it gets a **🖼 Gallery** row, first in its list in the tree. Pictures in its subfolders belong to those folders' own galleries. The top level of the repo has no row.
- **What it opens:** a page of thumbnails in the place of the file, A to Z, each with its file name under it, and a count above ("38 pictures"). A click on a thumbnail opens that picture as the tree would. Back returns to the gallery, at the place left.
- **Which files:** the picture types the media loader shows (PNG, JPEG, GIF, WebP, AVIF, BMP, ICO, SVG), and only those the tree shows: a hidden folder has no gallery.
- **Its address** is the folder's path with a slash on the end, e.g. `#photos/`. It can be linked and bookmarked. The same address for a folder with no pictures says "Not found", as before.
- **Loading:** a thumbnail is the picture itself, scaled down by the browser; there are no smaller copies. Each is fetched only when its tile comes near the screen, so a folder of 200 pictures doesn't fetch 200 at once. The tiles are all one height, so the page keeps its length while they load. Each picture shows whole inside its tile, not cropped to fill it: the gallery is for checking the pictures (Theo compared the two, 2026-12-27).
- **The bar and the tab** say "🖼 Gallery" and "🖼 photos". Raw, Copy, New tab and Download are left out: a gallery is not a file.
- **Not the Gallery view of decisions 5 and 9.** That is a whole-page view an install would choose in place of the Browser view, and it stays "Later". This is a page inside the Browser view.
- **Code:** `src/ui/gallery.js` (49 lines); `tree.js` adds the row, `content.js` hands the page over.
- **Tests:** on the mock: the row for the folder with two pictures and none elsewhere; the row is not counted as a file; the tiles; the bar and the tab; a picture is fetched only once near; a folder without pictures has no gallery.

### Get TooToo for your repo

Proposed 2026-12-12; settled and built 2026-12-13 (About only, no off switch). Ships in the next release.

- **The problem:** a stranger who likes what they see has to find the README, follow the release link, and then type a name and description into a JavaScript block by hand. Most will skip that last step, and their copy will say "TooToo" in the tab with TooToo's description (what Theo found in his own installs on 2026-12-12).
- **What the reader sees:** About gains one line, **⬇ Get TooToo for your repo**. It opens a small pop-up (the same kind as About and the token) with:
  1. **Name:** a text box, filled in with the repo's name.
  2. **Description:** a text box, empty, with a hint: "One sentence about this repo".
  3. **Owner** and **repo:** filled in from the repo being browsed, and editable. Both may be left empty: on a Pages site the copy works them out from its address.
  4. **⬇ Download index.html**, and under it three plain steps: put the file in the top folder of your repo; commit and push; turn on GitHub Pages if it is off.
- **What the file is:** the **latest release** (`latest.json`, then that `rN/index.html`), never the page being looked at, which may be a `dev` build or an old release. Its config block holds only what was typed, written as plain settings, plus a `storagePrefix` made from the repo name (or the name, when no repo is given) and a link to the settings list. Its `<title>` and description tag are written the same way as in an update (Page head and About, above). The page still never writes files: it offers a download.
- **Where it shows:** in About only, everywhere TooToo runs, including other people's installs. That is how TooToo spreads. There is no setting to turn it off.
- **No utility, no separate page.** The page can build its own copy, with the code the update download already has (fetch a release, replace the block, write the head).
- **Not in this proposal:** choosing colours and fonts (the settings list covers them), writing to the user's repo through the GitHub API, and a first-run screen in the new copy.

- **The typed text becomes JavaScript**, so one function (`Get.quote`) writes every value: quotes and backslashes are escaped, and `<` is written as a code, so nothing typed can end the block's script early. Tested with awkward names.
- **Code:** `ui/get.js`, its own small file. `ui/shell.js` only opens the pop-up and passes the download click on.
- **When the release can't be fetched,** the pop-up says so and links to the latest release on GitHub.

## 7. Migration of existing installs

Settled 2026-11-21 (decisions 30–31).

- **The first rebuild release is r2.** r1, the old build, stays frozen and runnable at `releases/r1/`.
- **Per install** (done with the `update` command, §8):
  1. Take r2's `index.html`.
  2. Paste the install's `tootoo.config.js` contents between the markers, as-is (decision 12). Keys r2 no longer uses, such as `faviconLetters` and `faviconColor`, are ignored. r2's release notes list the retired keys.
  3. Rename the old `index.html` to `index.bak`. (Not since 2026-12-16: Git keeps it.)
  4. Put the merged file in place as `index.html`.
  5. Check it via `file://`.
  6. Delete `tootoo.config.js` in the same commit (decision 31).
- **Order:**
  1. **Pilot: `theo-armour-sandbox`.** Its config has typical branding, two retired keys and a duplicated `subtitle`, so it tests the as-is paste.
  2. Live with it a few days.
  3. Migrate the other 15 in one batch.
- **The tootoo repo itself:** at the r2 release its root `index.html` becomes r2 with tootoo's own block (its theme, subtitle and fonts) swapped in, and its `tootoo.config.js` is deleted.
- **Rollback:** revert the install's migration commit. That brings back both the old `index.html` and `tootoo.config.js`. Renaming `index.bak` alone is not enough once the config file is gone.
- **Afterwards:**
  1. Archive the old workshop (decision 28).
  2. `PIPELINE.md`, `assemble.ps1 -Prod` and the sync step retire with it.

## 8. Workshop changes

Settled 2026-11-21 (decisions 28–29).

- **Home** (decision 28, revised 2026-11-23): this repo becomes `pushme-pullyou/tootoo`, TooToo's workshop and release host in one.
  1. Copy `releases/` from today's `tootoo` (done 2026-11-23).
  2. Rename today's `pushme-pullyou/tootoo` to `tootoo-2026-11`. It stays active, with a README banner pointing here.
  3. Rename this repo, `pushme-pullyou/tootoo-next`, to `tootoo`. Its Pages site then serves `/tootoo/releases/latest.json` again.

  **Dolittle** (`pushme-pullyou/dolittle`) stays the family's core: the Menagerie hub, the shared rules (vanilla, `file://`, the config block, pull-based releases, the workshop commands) and the roadmap. Its r1 pipeline (`promote` / `sync` / `publish`, `PIPELINE.md`) is retired. Shared code moves into it when GubGub begins.
- **Commands.** Typed in chat; Claude runs the whole step and reports back.

  | Command | Does | Writes git? |
  | --- | --- | --- |
  | `build` | `assemble.ps1` → `build/index.html` (gitignored) | No |
  | `test` | Headless suite on `src/` and with `?release=1` on the build (§9) | No |
  | `release` | Checks the release gate (§9). Then, in the tootoo repo: writes `releases/rN/index.html`, updates `releases/latest.json`, and makes the root `index.html` the new release with tootoo's own block. Commits and pushes, creates the GitHub Release `rN — YYYY-MM-DD` with `index.html` attached, and tags `rN` in this repo | Yes, after confirmation |
  | `update <install>` | For one of Theo's installs: takes the latest release, moves the install's config block into it (or pastes `tootoo.config.js` the first time), writes the block's `appName` and `description` into the file's `<title>` and description tag, replaces the old file, and checks it via `file://`. Git keeps the old file, so there is no `index.bak`: first make sure the old `index.html` is committed. An install with no `appName` or no `description` of its own (always the case for a new one) stops the step: the agent drafts both from the repo's README and Theo approves them first. Then shows the diff and commits and pushes after confirmation. Updates the install's row in `INSTALL-LIST.md` | Yes, after confirmation |

- **Rules carried over from today's `release`:**
  - confirm before every git write;
  - never force-push;
  - never move or delete an `rN` tag, GitHub Release or `releases/rN/` folder.
- **`INSTALL-LIST.md`** moves here as Theo's own checklist: local path, `owner/repo`, branch, and **release** (e.g. `r2`). It's only for Theo's convenience. Strangers never need it, and nothing pushes to the installs it lists.
- **Retired:** `promote`, `sync`, `publish`, the dev/production config swap, and `PIPELINE.md` (replaced by this section).

## 9. Testing & verification

Settled 2026-11-21 (decisions 24–27).

### Files

```text
tests/
  index.html        the suite: loads src/ scripts + test.js + mock-source.js; ?release=1 runs it against the assembled file
  test.js           homemade test( name, fn ) / assert helpers (~40 lines); prints "PASS n / FAIL n"
  mock-source.js    the four-function source over an in-memory tree with a sample of every file type
  live.html         smoke page against the real GitHub API (a handful of calls); run by hand
  CHECKLIST.md      the manual release checklist
```

### What the suite covers

- **Pure logic:**
  - config merge: defaults; unknown keys ignored.
  - router: parse and build `?owner=&repo=` and `#path#heading`.
  - tree: README first; blog mode; hidden folders and files; dated backups and `index.bak` hidden.
  - filter: hyphens and spaces count as the same.
  - release comparison: `r9` < `r10`.
  - choosing a loader by extension.
- **The config-block swap:** the block comes through byte-for-byte, with comments and unknown keys kept. A missing or doubled marker gives a clear error, never a silent bad file.
- **With the mock source:** the Browser view mounts; the tree renders; each loader puts the right element on the page (headings, highlighted code, `<img>`, `<video>`, a PDF frame, a CSV table, an HTML frame); deep links open the file and scroll to the heading; events fire in order.
- **Release file** (`?release=1`):
  - no `<script src>` or stylesheet link points into `src/`;
  - exactly one `tootoo-release` stamp;
  - exactly one `tootoo-built` stamp holding a date and time, the banner under the doctype, and one description;
  - each config marker appears exactly once;
  - the suite passes against the assembled file.

### How an agent runs it

Headless Chrome, with no installs (checked 2026-11-21 on Chrome 158; the output must go to a file):

```powershell
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
Start-Process $chrome -NoNewWindow -Wait -RedirectStandardOutput "$env:TEMP\tootoo-tests.html" -ArgumentList `
  "--headless=new", "--disable-gpu", "--user-data-dir=`"$env:TEMP\tootoo-headless`"", `
  "--allow-file-access-from-files", "--virtual-time-budget=10000", "--dump-dom", "file:///<repo>/tests/index.html"
Select-String -Path "$env:TEMP\tootoo-tests.html" -Pattern 'PASS \d+ / FAIL \d+'
```

Each build stage in the prompt ends with this check, and a stage is done only at `FAIL 0`.

### Release gate (before cutting rN)

1. The suite passes on `src/` and with `?release=1` on the assembled file.
2. `tests/live.html` passes against the real GitHub API.
3. `tests/CHECKLIST.md` has been worked through by hand:
   - folder picker, reopen last folder, and upload-input fallback;
   - the `file://` start panel: first visit, a return visit (Reopen), and "Browse GitHub instead";
   - the update notice and the merged download;
   - dark mode;
   - phone width;
   - one install opened via `file://` and one on Pages.

## 10. Open questions

- ~~**Cloned repo opened via `file://`**~~ — settled 2026-11-21 as decision 32. Notes for the build:
  - Folder access needs a click, so even "Reopen" is one click per visit.
  - `showDirectoryPicker` can't start at a path, so the first visit means navigating to the folder.
  - All `file://` pages share one IndexedDB, so stored handles are keyed by `location.pathname`.
- **Hub and Gallery:** define both before work on them starts (after v1).
- ~~**Fetch from `file://`**~~ — **confirmed 2026-11-21** (Chrome 157, page opened via `file://`):
  - `isSecureContext` is true.
  - Fetching `releases/r1/index.html` from GitHub Pages returns 200 with the full text.
  - A missing `latest.json` gives a readable 404.
  - A Blob download of the merged file works.

  Decision 13 stands.
- **Folder picker on `file://`** — tested 2026-11-21:

  | Test | Chrome 157 (Theo's) | Edge (Chromium 158) |
  | --- | --- | --- |
  | `showDirectoryPicker` via `file://` | ❌ AbortError at once, no dialog, on both `C:` and `G:`. Also fails on an `https` site, so `file://` is not the cause | ✅ read `G:\…\theo-armour-sandbox` (603 files, 157 folders) in 0.6 s |
  | `showOpenFilePicker` (one file) | ✅ | — |
  | `<input type="file" webkitdirectory>` | ✅ read a `G:` repo; Chrome asks "Upload N files?" | — |

  - The picker design works, and `G:` is fine. The failure was specific to Theo's Chrome install (cause below).
  - The folder-upload input works everywhere, Firefox and Safari included, but can't remember the folder between visits.
  - Remembering works: after closing and reopening the page, Edge reused the stored folder with one prompt (`queryPermission: prompt → granted`).
  - **Decided:** picker with the upload input as fallback (decision 10).
  - **Cause of the Chrome failure:** a bug in Chrome 157.0.8103.79. The profile had no blocking settings, no flags, and no interfering extensions. After updating to Chrome 158 the picker works. The fallback still covers anyone stuck on an affected version.
