# TooToo install list

Theo's own installs of TooToo, as a checklist: where each one lives and which release it runs. It is for convenience only. Strangers never need it, and nothing pushes to the installs it lists (SPEC.md §8). The `update <install>` command moves one install to the latest release and updates its row.

Copied 2026-11-22 from `pushme-pullyou-dolittle/INSTALL-LIST.md`, leaving out `Julia-Morgan-Building.github.io`: its `index.html` is a hand-customized Hub build, and its `index-tootoo.html` waits for the Hub view. All 16 ran r1 then; since 2026-11-27 they ran r6, and on 2026-12-12 r7, then r8 the same day; since 2026-12-13 they ran r9; since 2026-12-27 they ran r10, then r11 and r12 the same day. The `pushme-pullyou/tootoo` row, added 2026-11-22, is this workshop's own root `index.html`: it runs the latest build (`dev`), which `assemble.ps1` refreshes, so it never needs `update`.

| Local index.html path | Owner/repo | Branch | Release |
| --- | --- | --- | --- |
| `g:\My Drive\2026-theo-github\Julia-Morgan-Building-2022-EIR-COA\index.html` | Julia-Morgan-Building/2022-EIR-COA | main | r12 |
| `G:\My Drive\2026-theo-github\heritage-happenings-documents\index.html` | heritage-happenings/documents | main | r12 |
| `g:\My Drive\2026-theo-github\heritage-happenings.github.io\index.html` | heritage-happenings/heritage-happenings.github.io | master | r12 |
| `g:\My Drive\2026-theo-github\koudacheff-github-io\index.html` | koudacheff/koudacheff.github.io | main | r12 |
| `g:\My Drive\2026-theo-github\koudacheff-private\index.html` | theo-armour/koudacheff-private | main | r12 |
| `g:\My Drive\2026-theo-github\pushme-pullyou-assets\index.html` | pushme-pullyou/assets | main | r12 |
| `g:\My Drive\2026-theo-github\pushme-pullyou-dolittle\index.html` | pushme-pullyou/dolittle | main | r12 |
| `g:\My Drive\2026-theo-github\pushme-pullyou-github-2019\index.html` | pushme-pullyou/2019 | main | r12 |
| `g:\My Drive\2026-theo-github\pushme-pullyou-gubgub\index.html` | pushme-pullyou/gubgub | main | r12 |
| `g:\My Drive\2026-theo-github\pushme-pullyou-tootoo\index.html` | pushme-pullyou/tootoo | main | dev (every build) |
| `g:\My Drive\2026-theo-github\sflprs\board-of-directors-2000-2020\index.html` | SFLPRS/board-of-directors-2000-2020 | main | r12 |
| `g:\My Drive\2026-theo-github\sflprs\board-of-managers-1941-1968\index.html` | SFLPRS/board-of-managers-1941-1968 | main | r12 |
| `g:\My Drive\2026-theo-github\sflprs\board-of-managers-1972-1984\index.html` | SFLPRS/board-of-managers-1972-1984 | main | r12 |
| `g:\My Drive\2026-theo-github\sflprs\board-of-managers-1989-2000\index.html` | SFLPRS/board-of-managers-1989-2000 | main | r12 |
| `g:\My Drive\2026-theo-github\sflprs\board-of-trustees-1906-1999\index.html` | SFLPRS/board-of-trustees-1906-1999 | main | r12 |
| `g:\My Drive\2026-theo-github\sflprs\crocker-old-peoples-home-1925-1957\index.html` | SFLPRS/crocker-old-peoples-home-1925-1957 | main | r12 |
| `g:\My Drive\2026-theo-github\sflprs\special-items\index.html` | SFLPRS/special-items | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-2025\index.html` | theo-armour/2025 | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-2026\index.html` | theo-armour/2026 | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-2026-ta-gh-io-refactor\index.html` | theo-armour/2026-ta-gh-io-refactor | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-aa\index.html` | theo-armour/aa | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-agenda\index.html` | theo-armour/agenda | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-collection\index.html` | theo-armour/collection | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-gedcom-viewer\index.html` | theo-armour/gedcom-viewer | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-genealogy\index.html` | theo-armour/genealogy | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-pages\index.html` | theo-armour/pages | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-qdata\index.html` | theo-armour/qdata | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-sandbox\index.html` | theo-armour/sandbox | main | r12 |
| `g:\My Drive\2026-theo-github\theo-armour-wikitheo\index.html` | theo-armour/wikitheo | main | r12 |
| `j:\My Drive\tech\index.html` | heritage-happenings/tech | main | r12 |

## Notes

- **Private repos:** don't publish Pages for a private repo (`theo-armour/agenda`, `theo-armour/aa`, `theo-armour/qdata`): a Pages site is public, so its files are readable by URL without a token. Browse them with TooToo locally, or from another install with a token and `?owner=theo-armour&repo=<name>`.
- **`tech`:** its Google Drive letter can change between machines (it has been `i:` and `j:`). A "missing" install usually means a new drive letter, not a deleted one.
- **Adding an install:** add a row with its path, `owner/repo`, branch and release.
- **Added 2026-12-27, on r10:** the seven `SFLPRS` record repos (not `sflprs.github.io`, which keeps its own page), `koudacheff-private` and `2026-ta-gh-io-refactor`.
- **`koudacheff-private`:** a private repo with no Pages site. Its block sets `owner` and `repo`; it opens from disk, or with a token.
- **`theo-armour.github.io` and `pushme-pullyou.github.io`:** run GubGub since 2026-12-16, so they aren't listed here. Don't run `update` on them.
