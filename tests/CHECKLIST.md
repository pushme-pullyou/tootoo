# TooToo release checklist

The by-hand part of the release gate (SPEC.md §9). Work through it in your own Chrome, after:

1. `pwsh -File run-tests.ps1` prints two `FAIL 0` lines;
2. [live.html](live.html) ends with `FAIL 0`.

These are the things the headless runs can't check: a real click on the folder picker, IndexedDB on `file://`, how it looks, and a real install.

Start from a fresh build: `pwsh -File assemble.ps1` writes `build/index.html`.

## Local folders (`file://`)

Open [`build/index.html`](../build/index.html) by double-clicking it.

- [x] **First visit:** the start panel shows **📂 Open folder** and **Browse GitHub instead**. Nothing loads from GitHub yet.
- [x] **Open folder:** pick a cloned repo (e.g. `theo-armour-sandbox`). Its tree shows, `.git` doesn't, and the README opens. The header shows owner / repo (or, with no GitHub repo, the folder name).
- [x] An edited, not-yet-pushed file shows its new text.
- [x] **Reopen:** reload the page. The panel offers **📂 Reopen \<folder\>** first. One click and a permission prompt reopen it.
- [x] **Browse \<owner/repo\> on GitHub instead:** the panel names the folder's repo. It browses that repo on GitHub, and on the next visit that button comes first.
- [x] **Per page:** a second copy of the build in another folder remembers its own choice. It also has its own dark mode, text size and sidebar width, so it starts with the defaults (by design, as in r1).
- [X] **Upload fallback:** the backup way to open a folder, for browsers without the folder picker (Firefox, Safari) or when it fails. Nothing leaves your computer, but the folder isn't remembered: no Reopen next time. To test it in Chrome:
  1. Click **📂 Open folder**, then **Cancel** in the folder dialog.
  2. The panel says "No folder opened…" and shows **📤 Choose folder (upload)**. Click it.
  3. Pick the folder and accept Chrome's "Upload N files to this site?" prompt.
  4. The tree and README load, as with the picker.

## GitHub

Open `build/index.html?owner=theo-armour&repo=pages`, choose Browse GitHub, and check:

- [x] Tree, README, a deep link (`#path#heading`) and the back button.
- [x] **⚙️ Token:** save a token, and the page reloads using it. **Remove** it again.
- [x] A private repo without a token opens the token panel with a clear reason.

## Files

- [x] Markdown: headings, tables, images, relative links, and a link to a heading.
- [x] Code is highlighted; **Raw** ↔ **Rendered** on Markdown, HTML, CSV and SVG is remembered per type.
- [x] An image, a video that plays, a PDF in the browser's viewer, and a CSV table.
- [x] A video inside Markdown plays: [examples/video/video-in-markdown.md](../examples/video/video-in-markdown.md).
- [x] An HTML page runs in its frame. A TooToo `index.html` shows the "not previewed" note instead.
- [x] **Copy** puts the file's text on the clipboard, and **Download** saves the file under its own name.
- **↗ New tab** (SPEC.md §6 New tab). Use [examples/](../examples/README.md) for the files; tick each cell that gives the expected result.

  **On the repo's own site** (the live workshop page, or a Pages install), and on `file://` with the page's own folder picked. The new tab's address must be the app's address with the `#` dropped.

  | File | Expected in the new tab | Pages site, no token | Pages site, with a token | `file://`, own folder |
  | --- | --- | --- | --- | --- |
  | An HTML page | The page at its own address, running, with its CSS and images | [ ] | [ ] | [ ] |
  | An image | The image, at its own address | [ ] | [ ] | [ ] |
  | A PDF | The PDF in the browser's viewer, at its own address | [ ] | [ ] | [ ] |
  | A Markdown file | Its text, at its own address | [ ] | [ ] | [ ] |

  **Browsing another repo** (`?owner=&repo=`, or the bookmarklet): the new tab holds a copy, at a `blob:` address.

  | File | Expected in the new tab | Public repo, no token | With a token |
  | --- | --- | --- | --- |
  | An HTML page | The page, running. Never its source | [ ] | [ ] |
  | The same, with **Raw** on | Its source | [ ] | [ ] |
  | An image | The image | [ ] | [ ] |
  | A PDF | The PDF in the browser's viewer | [ ] | [ ] |
  | A Markdown file | Its text | [ ] | [ ] |

## Look and feel

- [x] **Dark mode** (🌓): text, code colors, tables and panels are all readable. It's remembered after a reload.
- [x] **A− / A+** change the text size, remembered after a reload.
- [x] Drag the divider, and collapse with ☰ or **Ctrl+B**: both are remembered.
- [x] Keys: `/` filter, `\` tree, arrows, Home / End, Enter / Space.
- [x] **Phone width** (DevTools device mode, 390 px): the sidebar starts closed and slides over the content, and the buttons wrap.

## Added in r4

Open the live workshop page, or the build pointed at this repo, and use [examples/](../examples/README.md) for the files.

- [x] **Back to top:** scroll a long file (`examples/docs/markdown-help.md`): a ↑ appears at the bottom right and returns to the top. The same in the file list, when it is long enough to scroll.
- [x] **Pop-ups:** scroll down, then press **?** and **⚙️**: each opens centred over a dimmed page. Escape, the ✕ and a click outside all close it.
- [x] **About** shows a description and "built YYYY-MM-DD" after the release number, and "source and updates" goes to the TooToo repo.
- [x] **The header** shows no "TooToo" on an install that sets no `appName`.
- [x] **A folder's `index.html`:** in `examples/html/`, click the `index-html` folder: its page opens, not its README, and the time shows. Click `redirect-html`: on the repo's own site, or with this folder picked on `file://`, NewwwTab appears with its links. `samples`, which has no `index.html`, still opens its README.
- [x] **Get TooToo for your repo:** press **?**, then **⬇ Get TooToo for your repo**. The form opens in the same pop-up with the repo's name filled in. Type a name with a quote in it and a description, and download. The file opens from disk with that name in the tab and in About, stamped with the latest release.
- [x] **Settings:** in a copy of the build, set `startFile`, `links`, `darkMode: 'dark'` and `bodyFont`. It opens that file, starts dark, shows the links at the right of the footer and in About, and uses the font.
- [x] Dark mode and phone width again, with a pop-up open and the footer links showing.

## The update notice and the swap

The notice needs a numbered release and a newer one to point at. To fake that:

1. `pwsh -File assemble.ps1 -Release r1`, then copy `build/index.html` into a scratch folder as `install/index.html`.
2. `pwsh -File assemble.ps1 -Release r2`, then copy it to `releases/r2/index.html` in the same scratch folder.
3. Next to them, write a `latest.json`: `{ "release": "r2", "url": "file:///…/releases/r2/index.html", "notes": "https://example.com" }`.
4. In `install/index.html`'s config block, set a theme color, a subtitle with a non-ASCII character, and `updateUrl: 'file:///…/latest.json'`.

- [x] Opened via `file://`, the install shows **TooToo r2 available**.
- [x] **⬇ Download updated index.html** saves an `index.html` stamped r2, with the install's block byte for byte (compare the two files).
- [x] The notice shows again the same day without a new request, and not at all on an `https://` page without a token.
- [x] Run `pwsh -File assemble.ps1` afterwards, to put `build/` back to `dev`.

## Real installs

- [x] **One install via `file://`:** copy the settings block from a real install (e.g. `theo-armour-sandbox/index.html`) into a copy of the build, open it, and check its branding (theme color, heading font, subtitle). If the block holds a retired setting (`view`, `sourceRepoUrl`), About lists it as ignored.
- [x] **One install on Pages:** the same copy served from a Pages site (or the pilot, Stage 7) browses its repo with no URL parameters, and its HTML files open as the published pages. (2026-11-23: the sandbox on r3 browses its 509 files, and `sample-page.html` opens at its published URL; 14 installs serve r3.)

## Added in r10

Open `build/index.html?owner=pushme-pullyou&repo=tootoo` and choose Browse GitHub.

- [x] **An SVG in a new tab:** open `examples/svg/logo.svg` and press **↗ New tab**. The picture shows at a `blob:` address, and the tab's source (Ctrl+U) is a short page with one `<img>`, not the SVG itself. With **Raw** on, the tab shows the SVG's source as text.
- [x] **The filter keeps the open file in sight:** type part of a name in a closed folder, click the match, then press Escape in the filter box. The file's folder stays open with the file highlighted.
- [x] **An empty Save keeps the token:** save a token, open **⚙️** again, and press **Save** with the box empty. Nothing happens. **Remove** still removes it.
- [x] **The token pop-up points to GitHub:** open `build/index.html?owner=pushme-pullyou&repo=no-such-repo`. The pop-up opens with the reason and "You can always read the files on GitHub itself", with a link.
- [ ] **`?branch=`, after the release is live:** on the workshop page, add `?branch=main` and open `examples/html/sample-page.html`. It runs as a copy; without `?branch=` it is the published page.

## Added in r11

Open `build/index.html?owner=koudacheff&repo=koudacheff.github.io` and choose Browse GitHub. For the phone checks, use a phone once the release is live, or narrow the Chrome window to under 700px (or DevTools' phone view).

- [x] **Search inside the pages:** the filter box reads "Filter, or Enter to search". Type `Rasputin` and press Enter. "Reading … pages…" counts up, then the tree gives way to a list of pages, each with its heading and a line of text with the word marked. A second search is immediate.
- [x] **A result opens at the match:** click a result. The page opens scrolled to the first match, just below the bar, with the word marked. Escape in the filter box brings the tree back with its folders as they were.
- [x] **Words in any order, no accents:** type `Sergei Kudashev` (no Enter): the names with "Vladimirovich" between show. A name with an accent is found without typing the accent.
- [x] **A jump to a heading:** on a long page, click a link to a heading in the same page. The heading stops just below the bar, not under it.
- [x] **Back returns to the place:** scroll well down a page, click a link to another page, then press the browser's Back. The first page comes back at the place you left, not at the top.
- [x] **The tab names the page:** open a person's README. The browser tab shows the page's own heading and the site's name, not the file name. An image or CSV file still shows its file name.
- [x] **Long addresses wrap:** on a narrow screen, open a page with a long web address in its text (Olga Paley's). The page doesn't slide sideways.
- [x] **One button on a phone:** on a narrow screen, the file's bar shows **⋯** in place of Raw, Copy, New tab and Download. ⋯ drops them down as a list, readable in light and dark mode and not hidden behind the page. Choosing one, or tapping elsewhere, shuts the list. On a wide window the four buttons show as before.
- [x] **Gallery:** a folder with two or more pictures has a **🖼 Gallery** row first in its list. It opens a page of thumbnails, each picture whole with its file name. Scroll down: the lower pictures appear as they come into view. Click one: the picture opens. Back returns to the gallery where you left it.
- [x] **Gallery, the bar and the tab:** the bar reads "folder / 🖼 Gallery" with no file buttons, and the tab reads "🖼 folder". A folder with one picture or none has no Gallery row.
- [ ] **The kept file list (optional, hard to stage):** it shows only when GitHub's 60 requests an hour are used up: the tree and the page still load, with no token pop-up. Tested with canned answers only.

## Added in r12

- [ ] **Markdown without the CDN:** open `build/index.html?owner=koudacheff&repo=koudacheff.github.io`, choose Browse GitHub, and open a Markdown page. It shows as before. In DevTools' Network tab, reloading shows no request to `cdn.jsdelivr.net` until a code file is opened (highlight.js still comes from there).
