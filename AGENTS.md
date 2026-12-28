# TooToo: rules for AI agents

This repo is TooToo, the single-file GitHub repository viewer: its workshop (source, tests, build) and its release host (`releases/`). It became `pushme-pullyou/tootoo` on 2026-11-23 (SPEC.md decision 28, revised; formerly `tootoo-next`); Dolittle stays the family's core. **[SPEC.md](SPEC.md) is the authority.** Read it before changing anything, then [0-tootoo-journal.md](0-tootoo-journal.md) for what was decided and learned since.

## Hard rules

- **Vanilla only.** HTML, CSS and ES2020+ JavaScript as classic `<script src>` files: no `import` / `export`, frameworks, build tools, Node, npm or Python. The only tools are PowerShell (`assemble.ps1`, `run-tests.ps1`) and headless Chrome.
- **Functional style.** `const` (`let` only when reassigned) and arrow functions. No `var`, classes or `this`. Each file defines one namespace object, and keeps its helpers inside it: every classic script shares one global scope.
- **Beginner-readable.** Plain names, short functions, and a one-line comment for any rule that isn't obvious. CSS custom properties go in `:root`; dark mode is `body.dark-mode`.
- **Size budget:** about 300 lines per file and about 2,750 lines of JS + CSS in `src/` (decision 23; raised from 2,500 on 2026-12-27 for search and the gallery). `run-tests.ps1` prints the counts. If a change would break the budget, stop and say so.
- **Pinned versions only.** marked and DOMPurify are kept in `src/lib/` as published, never edited, and are inlined into the build (since 2026-12-27; r12 on). Anything else loads on demand from a pinned CDN address through `loaders/index.js`.
- **No literal config markers in `src/` code.** Build them from parts (`'TOOTOO-CONFIG-' + 'START'`). `assemble.ps1` refuses a file that has one.
- **Touch only this repo,** except where a workshop command says otherwise.
- **No git commits or pushes** unless a command below says so and Theo confirms. `git add` is fine.
- **No features** beyond SPEC.md §6.

## Every change ends the same way

1. `pwsh -File run-tests.ps1` prints `FAIL 0` twice (the `src/` run and `?release=1`), with the line counts in budget.
2. A dated entry in the journal: `*` bullets with bold labels, saying what changed and anything learned.
3. A short report: the files changed, the `PASS / FAIL` lines, and anything in SPEC.md that turned out wrong.

## Workshop commands (SPEC.md §8)

Theo types them in chat; the agent runs the whole step and reports back.

| Command | Does | Writes git? |
| --- | --- | --- |
| `build` | `pwsh -File assemble.ps1` → `build/index.html` (gitignored) | No |
| `test` | `pwsh -File run-tests.ps1`: the suite on `src/`, then inside the build | No |
| `release` | Checks the release gate (SPEC.md §9: both test runs, [tests/live.html](tests/live.html), [tests/CHECKLIST.md](tests/CHECKLIST.md)). Then, in this repo (the release host since 2026-11-23): writes `releases/rN/index.html` (`assemble.ps1 -Release rN`, checking the build is stamped `rN`) and updates `releases/latest.json`. Rebuilds `dev` afterwards, so the root stays the latest build. Commits and pushes, tags `rN`, and creates the GitHub Release `rN — YYYY-MM-DD` with `releases/rN/index.html` attached as `index.html` | Yes, after confirmation |
| `update <install>` | For one install in [INSTALL-LIST.md](INSTALL-LIST.md): takes the latest release, moves the install's config block into it (or pastes `tootoo.config.js` the first time), writes the block's `appName` and `description` into the file's `<title>` and description tag, replaces the old file, and checks it via `file://`. Git keeps the old file, so there is no `index.bak`: first make sure the old `index.html` is committed. An install with no `appName` or no `description` of its own (always the case for a new one) stops the step: draft both from the repo's README and have Theo approve them first. Then shows the diff, and commits and pushes after confirmation. Updates the install's row | Yes, after confirmation |

Rules carried over from today's `release`: confirm before every git write; never force-push; never move or delete an `rN` tag, a GitHub Release or a `releases/rN/` folder.

## Where things are

- `index.html` (root): the latest build, browsing this repo. Every `dev` build (`assemble.ps1`, so every `run-tests.ps1`) rewrites it, keeping its config block. Never hand-edit it outside that block, and commit it with the `src/` change that produced it.
- `releases/`: `rN/index.html` for each release, frozen once cut, and `latest.json`, the marker every install's update check reads. Never edit, move or delete a release folder.
- `src/`: the app. `src/index.html` is the dev page and runs straight from `file://`; `?source=mock` browses the test mock.
- `tests/`: [index.html](tests/index.html) (the suite; `?release=1` runs it inside the build), [live.html](tests/live.html) (the real GitHub API, by hand), [CHECKLIST.md](tests/CHECKLIST.md) (by hand), `mock-source.js`.
- `assemble.ps1` inlines `src/` into `build/index.html`. `run-tests.ps1` assembles, then runs both headless suites.
