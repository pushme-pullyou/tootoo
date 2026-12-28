# TooToo Agenda


## 2026-12-27

r11 and r12 are out. r11 does six of the seven jobs of 2026-12-25, and r12 the small half of job 6; each is marked below.

Still to do:

* Update the 29 installs to r12: they are on r11
* Job 6, the large half: tested 2026-12-27. Search engines see one page per site, the start page; see the journal. To decide: write a plain HTML page per Markdown file plus a sitemap, turn Jekyll back on, or leave it. The small half (marked and DOMPurify copied into the file) is done in r12
* Search: decide on a page limit after trying it on bigger repos (1,000 Markdown files was proposed)
* Search: only Markdown for now; text and HTML files could follow
* The kept file list is a fallback only. Showing it first and refreshing after would make return visits faster, but needs room in `tree.js`
* Check whether GitHub throttles heavy use of its raw address (SPEC says it has no hourly limit; not verified)
* Hand check left from r10: `?branch=main` on the live workshop page


## 2026-12-25

Seven separate jobs. The first six come from a review of the app on koudacheff.github.io; the seventh is Theo's idea.

### 1. Search inside the pages

* The filter box looks only at file names: "Rasputin" finds nothing, though 6 pages mention him
* Search the text of the Markdown pages, show the matching pages with a line of text around each match, and open the page at the match
* Match words separately: "Sergei Kudashev" finds only 1 file, because "Vladimirovich" sits between the words
* Needs an addition to SPEC.md section 6 first
* **Done in r11:** Enter in the filter box searches the Markdown pages; the name filter matches words separately

### 2. Jumping within a page

* A link to a heading leaves that heading hidden under the bar at the top of the page
* The browser's Back button then goes to the top of the page, not to where the reader was
* **Done in r11**

### 3. Don't lock readers out at GitHub's limit

* Each visit uses 2 of the 60 requests an hour GitHub allows one internet connection, so about 30 page loads
* After that, the reader gets a box asking for a GitHub token instead of the page
* Remember the last file list, and still open the page that was asked for
* **Done in r11:** the last file list is kept and used at the limit; all installs name their branch, so a visit uses one request, not two

### 4. Give phones more room

* On Serge's page the bars and buttons fill over a quarter of the screen: put Raw, Copy, New tab, and Download behind one button
* Long web addresses make Olga Paley's page slide sideways: let them wrap
* **Done in r11**

### 5. Show people's names, not file names

* The browser tab says "README-Sergei-Vladimirovich-Kudashev-1863-1933.md"
* Use the page's own heading: "Prince Sergei Vladimirovich Kudashev"
* **Done in r11**

### 6. Make it last and easy to find

* Small: copy the two code libraries (marked and DOMPurify) into the file, so pages still show if the site they come from is gone
* Large: help search engines see each page, because they probably see the whole site as one page (not tested)
* **Small: done in r12. Large: tested 2026-12-27: they see only the start page. What to do about it is not decided**

### 7. Gallery view for images

* A way to look through the images as pictures instead of file names: koudacheff.github.io has about 200
* Still to decide: where it goes (per folder, or the whole site) and how a reader opens it
* SPEC.md already lists a Gallery view as "Later", to be defined before work starts
* **Done in r11:** per folder, opened from a 🖼 Gallery row in the tree, each picture shown whole. The whole-page Gallery view in SPEC.md stays "Later"


## 2026-11-26

<!--@@@
<iframe src="https://theo-armour.github.io/2026-ta-gh-io-refactor/sphere.html" width="100%" height="600" style="border:none;"></iframe>
@@@-->


## 2026-11-23

* Iframes that load anything from a URL. This could be a biggie. 
* Bookmarklet <> good
* Link to the source in the app and index.html
* Build for new repo utility
* Private repo support notes
* Select fonts
* Select colors

### Settings Button

* Explanation about Tootoo.
* links to pushme pullyou

### Updates 1

Regarding next bigger steps for TooToo, I need to consider how it fits within the broader ecosystem of Dolittle and its related projects.

Dolittle should, somehow, stay as the core effort. It spawns TooToo, GubGub, DabDab and more.

I think we should just rename the current tootoo to tootoo-2026 and Rename tootoo-next to simply tootoo.

and update Dolittle as appropriate.

Your thoughts on this?

## Updates 2

I'm thinking about what to do about other repositories that don't yet have a Tootoo. Should we build a utility that looks at a given folder or repository and creates a Tootoo based on a form that is filled in?

Also, it would be nice to be able to update any and all parameters of any Tootoo using a form.

Also, Currently, there are some tootoos that think there are r3, but aren't the latest r3, so it might be useful to have something that checks a repository for current release integrity.