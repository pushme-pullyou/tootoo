# TooToo

TooToo, the single-file GitHub repository viewer: drop one `index.html` into a repo, and the repo becomes a browsable site. This repo is its workshop and its release host. Each install keeps its own self-contained `index.html`, with its settings in a marked config block, and pulls numbered releases when it chooses; nothing is pushed out to installs. TooToo is one animal in the [pushme-pullyou Menagerie](https://pushme-pullyou.github.io/#README.md), born in the [Dolittle](https://github.com/pushme-pullyou/dolittle) workshop.

## Get TooToo

The quick way: open TooToo at this repo's Pages address (it runs the **latest build**), press **?**, then **⬇ Get TooToo for your repo**. Type a name and a description, download `index.html`, and put it in the top folder of your repo.

Or by hand, from a **release**:

1. Download `index.html` from the [latest release](https://github.com/pushme-pullyou/tootoo/releases/latest) (or from `releases/rN/index.html`).
2. Put it in your repo. Opened from disk, it offers 📂 Open folder; on your Pages site, it browses that repo with no settings.
3. To brand it, edit the config block near the top (between `TOOTOO-CONFIG-START` and `TOOTOO-CONFIG-END`); the settings are listed below.
4. To update later: open it from disk, and when it says **rN available**, click **⬇ Download updated index.html**. Your config block carries over.

## Bookmarklet

[Open repo](javascript:(()=>{const[o,r,k,b,...p]=location.pathname.split('/').filter(Boolean);if(location.hostname!=='github.com'||!r){alert('Open a GitHub repository first.');return}const u=new URL('https://pushme-pullyou.github.io/tootoo/');u.searchParams.set('owner',o);u.searchParams.set('repo',r);if((k==='blob'||k==='tree')&&b){u.searchParams.set('branch',decodeURIComponent(b));u.hash=p.map(s=>encodeURIComponent(decodeURIComponent(s))).join('/')}window.open(u.href,'_blank')})();)

## Settings

Settings go in the config block, one line each, as `key: value,`. A fresh release's block is empty apart from a pointer here; a key left out uses its default. The full rules are in [SPEC.md](SPEC.md) §6.

| For | Settings |
| --- | --- |
| Which repo, and where it starts | `owner`, `repo`, `branch`, `startFile` |
| Name and look | `appName`, `subtitle`, `description`, `themeColor`, `headingFont`, `headingFontUrl`, `bodyFont`, `darkMode`, `faviconFile`, `homeUrl` |
| What the tree hides | `hiddenFolders`, `hiddenFiles`, `hideDatedBackups`, `autoOpenFolderReadme` |
| Footer | `rightsText`, `rightsOwners`, `links` |
| Search engines and updates | `noindex`, `checkForUpdates`, `updateUrl` |
| Saved choices | `storagePrefix`: give each install its own |

Two examples:

```js
startFile: '0-agenda.md',       // open this file first, not the README
links: [ { label: 'Pages', url: 'https://theo-armour.github.io/pages/' } ],   // shown in the footer and in About
```

`noindex: true` asks search engines not to list a site. It does not make anything private: a Pages site is readable by anyone who has the address.

## Private repos

TooToo can show a private repo without publishing anything. Don't turn on GitHub Pages for a private repo: a Pages site is public, so every file in it can be read by anyone with the address.

**1. Make a token.** On GitHub: Settings → Developer settings → [Fine-grained tokens](https://github.com/settings/personal-access-tokens/new). Limit it to the private repos you want to read, give it one permission, **Contents: Read-only**, and set an expiry date.

**2. Open the repo one of three ways.**

* **From its folder on your computer.** Double-click the repo's `index.html` and choose **📂 Open folder**. No token and no network: it reads the files on disk, including edits you haven't committed.
* **From GitHub, on your computer.** The same file, **Browse GitHub instead**, then ⚙️ to save the token.
* **From anywhere, a phone included.** Use any public TooToo as the viewer and name the repo in the address:

  `https://<owner>.github.io/?owner=<owner>&repo=<private-repo>`

  Press ⚙️ and save the token once in that browser. The public page holds none of your files; they travel only between GitHub and your browser. Bookmark the address.

**What to know.**

* The token is kept in that browser only, under the install's `storagePrefix`. Keep it read-only: other pages at the same site address could read a saved token.
* With a token, files come through GitHub's API, and pictures, PDFs, audio and video are shown from memory, so nothing needs a public address.
* An HTML page inside a private repo displays, but the pictures and scripts it links to don't load.
* Without the token, the address shows "Repository not found" and the token box. It gives away the repo's name and nothing else.

## Bookmarklet

A bookmark that opens whatever GitHub repo you're looking at in TooToo, in a new tab. On a file or folder page it opens that file, or the folder's README, on that branch.

**To add it:** make a new bookmark (in Chrome, right-click the bookmarks bar → Add page), name it "TooToo", and paste this whole line as its URL:

```text
javascript:(()=>{const[o,r,k,b,...p]=location.pathname.split('/').filter(Boolean);if(location.hostname!=='github.com'||!r){alert('Open a GitHub repository first.');return}const u=new URL('https://pushme-pullyou.github.io/tootoo/');u.searchParams.set('owner',o);u.searchParams.set('repo',r);if((k==='blob'||k==='tree')&&b){u.searchParams.set('branch',decodeURIComponent(b));u.hash=p.map(s=>encodeURIComponent(decodeURIComponent(s))).join('/')}window.open(u.href,'_blank')})();
```

**To use it:** on any github.com repo page, click the bookmark. It sends `?owner=…&repo=…` (and `branch` and the file, when you're on one) to TooToo's own page at pushme-pullyou.github.io/tootoo.

* **Private repos** open too, once your token is saved there: press ⚙️ on that page once. The address carries no token.
* A branch name with a `/` in it (e.g. `feature/x`) is read as the branch's first part, so open those from the repo's front page.

## Examples

[examples/](examples/) holds one or two small files of every type TooToo shows (Markdown, code, CSV, images, SVG, audio, video, PDF, HTML), a blog folder, and folders five levels deep. Its [README](examples/README.md) is a short tour: what to try in each folder.

## In this repo

* [SPEC.md](SPEC.md): the specification.
* [AGENTS.md](AGENTS.md): the rules for agents, and the workshop commands.
* [INSTALL-LIST.md](INSTALL-LIST.md): Theo's installs and the release each runs.
* [0-tootoo-journal.md](0-tootoo-journal.md): the development journal.

## Open it

* **This repo, browsed by the latest build:** [index.html](index.html), live at [pushme-pullyou.github.io/tootoo](https://pushme-pullyou.github.io/tootoo/). Every `pwsh -File assemble.ps1` (and so every test run) refreshes it, keeping its own settings block.
* **Live on Pages:** the current source as the app at [/src/](https://pushme-pullyou.github.io/tootoo/src/), and the test suite at [/tests/](https://pushme-pullyou.github.io/tootoo/tests/).
* **The app from source:** double-click [src/index.html](src/index.html). On `file://` it offers to open a folder, or to browse GitHub. Add `?source=mock` to browse the test mock instead.
* **The release file:** `pwsh -File assemble.ps1` writes `build/index.html` (`-Release r2` stamps a release number).

## Test it

* `pwsh -File run-tests.ps1` builds, then runs the suite in headless Chrome twice: on `src/`, and inside `build/index.html`. Each run prints `PASS n / FAIL n`, followed by line counts against the 2,750-line budget. The CDN libraries need the network.
* Or open [tests/index.html](tests/index.html) (`?release=1` for the build) in Chrome.
* Before a release: [tests/live.html](tests/live.html) against the real GitHub API, and [tests/CHECKLIST.md](tests/CHECKLIST.md) by hand.

## Changelog

### 2026-12-27

* **r12:** marked and DOMPurify, the two libraries every Markdown page needs, are now inside the file. Pages show even if the CDN they came from is gone or blocked. The file grows from about 135 KB to 195 KB. Other libraries (such as highlight.js) still load from the CDN the first time a file needs them.

* **r11:** search inside the pages, a gallery for picture folders, and reader fixes from a review of the app on koudacheff.github.io.
* **Search inside the pages:** type words in the filter box and press Enter. TooToo reads the Markdown pages once and lists those that hold all the words, each with a line of text around the match. A result opens its page at the match, with the words marked. Escape brings the file list back.
* **The filter matches words one by one,** in any order, whatever the capitals or accents: "Sergei Kudashev" finds "Sergei-Vladimirovich-Kudashev".
* **Gallery:** a folder with two or more pictures gets a 🖼 Gallery row, which opens a page of thumbnails. Pictures load as they scroll into view.
* **A jump to a heading** stops just below the bar, and the browser's Back returns to the place you left.
* **The tab names a Markdown page by its own heading,** not its file name.
* **Phones:** Raw, Copy, New tab and Download wait behind one ⋯ button, and long web addresses wrap.
* **At GitHub's hourly limit** a returning reader gets the last file list and the page asked for, not a request for a token.
* With a saved token, each page read by search and each gallery thumbnail is one request of the token's 5,000 an hour.

* **r10:** six fixes from a review of the source.
* **An SVG in a new tab is only a picture:** a copy of an SVG no longer opens on its own, where a script inside it could run as the site and read the saved GitHub token. The tab holds it in an `<img>`.
* **Clearer GitHub errors:** with a token saved, a 403 is no longer reported as "60 requests an hour used up". The token pop-up also links to the repo on GitHub, where the files can always be read.
* **The filter keeps the open file in sight** when it is cleared.
* **Save with an empty box** no longer removes the saved token.
* **A failed update check** is tried again on the next page load, not a day later.
* **`?branch=`** shows that branch's HTML files as copies, not the published page.
* Images read with a token are freed from memory when the next file opens.

### 2026-12-13

* **r9:** the two changes below.
* **A folder opens its `index.html`:** as on the web, a folder with its own `index.html` opens that page; other folders open their README as before. The root still opens its README.
* **Get TooToo for your repo:** a line in About opens a small form (name, description, repo) and downloads the latest release with those settings written in.

### 2026-12-12

* **r8:** a downloaded update keeps the install's own name and description in the file's title and description tag.
* **r7:** ↗ New tab opens the file's real address (the page address without the `#`), a permanent link. About shows the build time.

### 2026-11-30

* **Bookmarklet:** opens the GitHub repo, file or folder you're looking at in TooToo.
* A folder named in the address (`#docs`) opens its README, instead of "Not found".

### 2026-11-23

* **r4 released.** Back to top in both panels; About and the GitHub token as pop-ups; a description and the build date in the page and in About; six new settings (`description`, `startFile`, `links`, `noindex`, `darkMode`, `bodyFont`); `view` and `sourceRepoUrl` retired; the header no longer shows the default name "TooToo".
* `examples/` added: sample files of every type, with credits.
* This README gains Settings, Private repos and Examples sections.
* The repo prepares to become `pushme-pullyou/tootoo` (SPEC decision 28, revised): `releases/` (r1–r3, `latest.json`) copied in byte for byte; README "Get TooToo" for strangers; AGENTS and SPEC updated.
* All 16 installs on r3; `.nojekyll` added to the public installs.

### 2026-11-22

* The header title follows the new SPEC §6 Header: icon → GitHub, owner → home page, repo → Pages site, app name → start. For r3.
* The file header has a GitHub mark linking to the open file on GitHub (SPEC §6 File header). For r3.
* The root `index.html` now runs the latest build: `assemble.ps1` refreshes it on every dev build, carrying its settings block over.
* A root `index.html`: r2, browsing this repo. INSTALL-LIST has it as the 17th install.
* v1 built in seven stages (0–6) from the build prompt: the scaffold and tests; config, state and router; the GitHub and local sources; shell, tree, content and the Browser view; the loaders; the update check and the swap; release mode and docs.
* The suite has 75 tests on `src/`, and the same tests plus 4 release checks inside the build. `live.html` has 5.
* Released as r2 in `pushme-pullyou-tootoo`, after the live page and the checklist passed.

### 2026-11-21

* Folder created. Spec skeleton drafted with the first eight decisions.
* Spec settled (32 decisions). Browser tests run for the folder picker and the `file://` fetch. Build prompt drafted.
