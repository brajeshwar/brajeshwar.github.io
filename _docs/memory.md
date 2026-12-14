# Memory — brajeshwar.com

Where things stand, in a page. Read it first each session and keep it current: when something
here stops being true, change it here, and let the old version go to git or to
[`archive.md`](archive.md), where the session records live.

## Where we are (2026-11-29)

The site keeps evolving on `main`; every push deploys (guardrail 7: commit freely, push only when
asked). Start a session with `gh run list`: a failed cron is the only sign that the site has
stopped updating.

**The look, now.**

- One reading column, `--measure` (66rch), left in the band. From 1024px a faint column line
  (`--column-line`) runs just past it, from the top of the window to the footer's rule, on every
  page but Archives, Film, Books, Own, and Devices. Everything read keeps left of it; sidenotes,
  the home sidebar, and wide pictures go past it.
- The header: the logo and nav before the line, and past it one tool, the search icon, which
  opens the ⌘K palette and loads Pagefind only then. RSS and Twitter are in the footer. The logo
  rests a tone lighter than the text and deepens to the full ink on hover, as on oinam.com; the
  menu marks hover and the current page (`aria-current`) with a 1px underline 0.45em below.
- Light and dark is a pull cord hanging on the line (`theme-cord.js` moves it,
  `theme-toggle.js` owns the theme): a press or a pull flips it, and a whisper says what changed.
  It steps round three: the system's opposite, the system's own mode pinned, and following
  the system, the default.
- Reading text is DM Sans and headings DM Serif Display (2026-12-11); header, footer, and code
  are in the system's own faces. Alumni Sans and Playfair Display are parked files, not loaded.
- Icons are Phosphor, regular (`_includes/icons/`).

**How to work on it.** `make test` builds into `_test/site/` and runs Playwright, with JavaScript
on and off; `make lint` runs ESLint, Stylelint, and Prettier. CI runs the tests before deploying, so a
red test keeps the last good build live; lint runs locally only, before a commit. See [`testing.md`](testing.md).

[WARNING] `_site/` is not a production build while he previews with
`jekyll serve --future`: it holds the 2099 drafts. That is why the tests build their own copy.

**Pages outside the site's look** are in `misc/`: the London South Bank and Dubai Marina models,
"jj in 3D", and "Quantum computing, simply", with an index at `/misc/`, linked from the footer.
All live; how they were made is in [`misc.md`](misc.md).

**Open.** See [`todo.md`](todo.md). Proposed and waiting for his word: move the `anchors.js`
script out of `/about/`'s Markdown into `page.html`, which would leave `about.md` and `cv.md`
as plain Markdown.

## The docs

| File | What it holds |
|---|---|
| [`design.md`](design.md) | The design philosophy |
| [`styles.md`](styles.md) | The visual system and the CSS architecture |
| [`javascript.md`](javascript.md) | Every script, what it does, and what happens without it |
| [`search.md`](search.md) | Pagefind and the ⌘K palette |
| [`hosting.md`](hosting.md) | GitHub Pages, Cloudflare, caching, and analytics |
| [`testing.md`](testing.md) | The test suite and the linter |
| [`agents.md`](agents.md) | The Markdown twins and `llms.txt` for AI agents |
| [`sidenotes.md`](sidenotes.md) | Sidenotes from footnotes |
| [`timeline.md`](timeline.md) | The `/about/`, `/cv/`, and `/now/` timelines |
| [`images-covers.md`](images-covers.md), [`images-ai-generated.md`](images-ai-generated.md) | How book covers and generated pictures are made |
| [`external-assets.md`](external-assets.md) | What posts load from other sites |
| [`inspirations.md`](inspirations.md) | Sites the design learned from |
| [`misc.md`](misc.md) | The one-off pages in `misc/` |
| [`todo.md`](todo.md) | What is open |
| [`archive.md`](archive.md) | Past session records and settled notes |
