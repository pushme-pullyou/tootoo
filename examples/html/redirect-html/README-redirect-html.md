# A redirecting index.html

[index.html](index.html) has no content of its own. A `<meta http-equiv="refresh">` tag sends the browser straight on to [newww-tab.html](newww-tab.html).

[newww-tab.html](newww-tab.html) is NewwwTab, a start page of links in columns. It reads its links from [newwwtab-data-default.md](newwwtab-data-default.md), which sits beside it: each `##` heading is a column, each `###` heading a group (`+` starts it open, `-` closed), and each list item a link.

What to check in TooToo:

- Opening `index.html` in TooToo's frame: the redirect happens inside the frame, so the frame shows NewwwTab
- Opening `newww-tab.html` directly: its links load when the page can read `newwwtab-data-default.md` beside it, as on the repo's own Pages site or from a folder opened beside TooToo. A copied, sandboxed page shows an error instead
- Opening `newwwtab-data-default.md`: the link list as a Markdown page
