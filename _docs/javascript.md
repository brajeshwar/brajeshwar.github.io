# JavaScript — the policy

Brajeshwar, 2026-07-27:

> For JavaScript, absolutely no frameworks. But we are OK with raw JavaScript for each
> function and concatenate+minified on publish. We will use it sparingly only where it is
> needed. Of course, pages should still work without JavaScript. JS is the beauty on top of
> the content that already works on its own.

## The rules

1. No frameworks, ever. No React, no Alpine, no jQuery, no build-time framework. Raw browser
   JavaScript only.
2. One file per function. Each behavior is its own small script, readable on its own; don't
   grow a `main.js`.
3. Sparingly. Reach for CSS first. The `/about/` filter is the worked example: three states,
   zero JavaScript, because `:has()` and `:checked` already do it.
4. The page works without it. This is not aspiration, it is the acceptance test. JS is *"the
   beauty on top of the content that already works on its own"*, an enhancement layer and
   never a dependency. Same as CLAUDE.md guardrail 4.
5. Minify on publish. Ship minified, keep the sources readable. Built 2026-07-27; see below.
   Concatenation was considered and deliberately not done.

## What exists today

Re-measured 2026-11-15 from a `make test-site` build, which runs the same minify step as CI.
Gzip is per file at `-9`. "Pages" is out of the 1,485 built pages that carry the layout.

| Script | Source | Shipped (min) | Gzipped | Loaded on |
|---|---:|---:|---:|---|
| `theme-toggle.js` | 2.9 KB | 1.1 KB | 0.5 KB | every page (the system, its opposite, or the system's own mode pinned) |
| `theme-cord.js` | 6.0 KB | 2.2 KB | 1.0 KB | every page (the pull cord's press, pull, and whisper, 2026-11-28; measured by `esbuild --minify` alone) |
| `search.js` | 9.1 KB | 3.0 KB | 1.3 KB | every page (⌘K palette, `/`, **and the `/search/` page**) |
| `keys.js` | 4.8 KB | 1.8 KB | 0.9 KB | every page (single-key shortcuts: `h` `r` `a` `d` `w` `s` `g g` `Shift+G` `t` `?`, 2026-11-15) |
| `keys-help.js` | 3.3 KB | 1.6 KB | 0.8 KB | **on demand**, the first time `?` is pressed; its URL rides on `keys.js`'s `data-help` so the hash step rewrites it |
| `back-to-top.js` | 4.3 KB | 1.0 KB | 0.6 KB | every page, but **self-limiting**: returns at once unless the page is >2.5 viewports tall. Its only job is a show/hide threshold; the float-then-settle is CSS `position: sticky` ([`styles.md`](styles.md) §6) |
| `jump.js` | 3.1 KB | 1.2 KB | 0.7 KB | every page (the glide to an anchor: quick start, soft landing, 2026-12-26; with reduced motion it jumps, and `?motion=on` shows the glide anyway; measured by `esbuild --minify` alone) |
| `sidenotes.js` | 13.6 KB | 4.9 KB | 1.9 KB | **93 pages**, only where footnotes exist |
| `anchors.js` | 2.1 KB | 0.5 KB | 0.3 KB | **457 pages**, only where an `h2`+ exists |
| `strip-nav.js` | 6.7 KB | 1.3 KB | 0.7 KB | **2 pages** with a Books/Album strip |
| `random.js` | 2.2 KB | 0.3 KB | 0.3 KB | `/random/` only |

**All seven** are 40.1 KB of source and **11.8 KB shipped, 4.3 KB gzipped** (15.2 and 5.2 before the toggle replaced the panel). Those totals are from 2026-11-15; `theme-cord.js` adds 2.2 KB shipped, 1.0 KB gzipped, to every page. Most of the source
is comment prose, which minifies to nothing. No page loads them all: the home page loads four
(`theme-toggle`, `search`, `strip-nav`, `back-to-top`), a typical post three to five. Beyond those
files, every page carries one inline script, the no-flash snippet in `default.html` (about
400 bytes).

### Without any of it (checked 2026-11-15)

Everything is readable and navigable with JavaScript off, and the test suite now holds the site
to that ([`testing.md`](testing.md), "JavaScript off"). What each script's absence costs:

| Script | With JS off |
|---|---|
| `theme-toggle.js`, `theme-cord.js` | No cord: `@media (scripting: none)` hides it and keeps its gap (chrome.scss), and the page follows the system's mode |
| `search.js` | The header icon is a real link to `/search/`, whose `<noscript>` routes to the archives and shelves |
| `keys.js`, `keys-help.js` | No shortcuts, and nothing on the page mentions them. Search's `/` and the post nav are ordinary links either way |
| `sidenotes.js` | Footnotes stay at the article foot, numbered and linked both ways |
| `anchors.js` | No `#` links beside headings. The headings keep their ids, so a pasted `#fragment` still lands |
| `strip-nav.js` | The strips are native horizontal scrollers, and the arrows ship `hidden` |
| `back-to-top.js` | The link is never inserted, so there is no dead control; scrolling up still works |
| `jump.js` | Anchors still scroll smoothly, on the browser's own curve (`scroll-behavior`, base.scss) |
| `random.js` | `/random/` shows its link to the build's chosen post instead of following it |
| no-flash snippet | The saved mode is not applied; the OS mode is. Only a saved choice is lost |

Since 2026-07-27, scripts load only where there is work to do. `sidenotes.js` is the largest
script on the site, and only 85 of 1,456 posts have footnotes; on every other page it loaded,
ran, found nothing, and returned. Both it and `anchors.js` are now gated on the rendered
content:

    {% if content contains 'class="footnotes"' %}…{% endif %}

[WARNING] **The test must be inline in the `if`.** Liquid's `assign` does not evaluate `contains`;
it fails silently *and truthily*, so hoisting it to a variable ships the script everywhere
while reading as correct. Same trap as `page.html` and the old conditional `code.css`.

A typical post now fetches three scripts instead of five, a saving of 2,189 bytes gzipped,
and the template makes no cross-origin request at all: every script it names is the site's
own. Cloudflare adds one of its own on the way out, the Web Analytics beacon; see
[`hosting.md`](hosting.md), "Analytics".

[WARNING] That is a claim about the *template*, not every page. 101 of 1,484 pages reach off-origin
for embedded media the posts themselves contain — YouTube (89 references), `cdn.oinam.com`
images (38), Vimeo, gists (measured 2026-07-31). Those are content and stay untouched.

### `strip-nav.js` (2026-07-31) — home page only

Arrow controls for the Books and Photos strips. Gated inline on
`content contains 'class="strip__viewport"'`, so it ships on 1 page of 1,484.

Progressive enhancement in the strict sense: the strips are native `overflow-x: auto`
scrollers, so trackpad, touch, keyboard and scrollbar all work without this file. The
buttons ship carrying `hidden` and are revealed only after the script measures a real
overflow — so with JS off they never appear at all, rather than appearing and doing nothing.

Two things it works around, both found by measurement, both documented at the call site:

- **`behavior: 'smooth'` is a no-op under `prefers-reduced-motion: reduce`** — not degraded,
  ignored. The script reads the media query and passes `'auto'` instead.
- **A programmatic scroll does not reliably fire `scroll`.** Verified: `scrollLeft` moved
  0 → 300 with a listener attached and a 400 ms wait, and the listener never ran. So the
  click handler calls `sync()` itself (twice — once for the instant case, once after the
  smooth animation) instead of trusting the event. The `scroll` listener stays for the
  inputs that bypass the buttons.

`ResizeObserver` watches the viewport, **not** lazy images: items are fixed-width and the
`<img>` carries an `aspect-ratio`, so the geometry is settled at first layout and the arrows
are correct before a thumbnail decodes.

[WARNING] **Scripts are content-hashed on publish** (`scripts/hash-assets.mjs`). `/assets/*` is
served `max-age=31536000`, so before this every JS fix could take a year to reach a returning
reader. See [`hosting.md`](hosting.md) → *Cache headers we actually get*.

## Random post (built 2026-07-27)

A circle in the middle of the prev/next bar goes to `/random/`, which sends the reader to a
random post. It is self-contained by request — Brajeshwar: *"A standalone independent module
that I can carry with my website and not worry about CloudFlare or others."* One page, one
small script, nothing outside the repo. A Cloudflare Worker was the alternative and was
rejected on exactly that ground.

The index is inlined into `/random/`, not fetched from `/assets/`, and that is the whole
design decision. An index under `/assets/` would inherit `max-age=31536000` and freeze for a
year: posts written afterwards would silently never appear in the pool, and nothing would
look broken. Hashing the filename fixes it, but then the script needs the hashed name, which
has to come from the HTML anyway. Since `/random/` is the only page that wants the index, it
carries it. The HTML is `max-age=600`, so a new post is in the pool within ten minutes of a
deploy, with no extra request and no second cache to reason about.

The index costs ~62 KB raw / ~23 KB gzipped of URLs, paid only by someone who clicked Random.
Measured: packing them more cleverly (dropping slashes, grouping by year) saves ~1.5 KB
gzipped, because gzip already eats the repetition — not worth JS that reassembles URLs. The
URLs are pipe-separated rather than newline-separated, so the Liquid loop needs no
whitespace-control gymnastics.

The script uses `location.replace`, not `.href`, so Back from the post you land on returns to
where you clicked Random instead of bouncing you forward through `/random/` again. It never
returns you to the post you came from, checked via `document.referrer`; the odds are 1 in
1,456, but that once reads as a broken button rather than a coincidence. Verified: 0
self-hits in 20,000 draws, 1,455 distinct landings out of 1,455 possible. With JS off, the
page shows a real link to a post picked at *build* time (Liquid has no random filter, so the
seed is `site.time | date: '%s' | modulo: site.posts.size`), and the daily cron rotates it on
its own. This is deliberately not a `<meta http-equiv="refresh">`: an auto-redirect with no
JS to replace the history entry traps the Back button. The page is `noindex, follow` with
`sitemap: false` and `data-pagefind-ignore` — it is a doorway, not a destination, and its
content changes every build.

Every one degrades cleanly. With JS off you get real footnotes instead of sidenotes, the
default theme instead of a remembered one, `/search/` instead of the ⌘K palette, no `§`
anchors, the timeline unfiltered (which is its default view anyway), and no Back to Top
control, which costs nothing since scrolling up is always possible.

## Minify on publish — BUILT 2026-07-27

`npx esbuild _site/assets/scripts/*.js --minify --outdir=_site/assets/scripts --allow-overwrite`,
run in the Actions workflow after `jekyll build`, and in `make build` so local
production-parity matches CI. The result: 36.7 KB → 15.2 KB raw, and 13.9 KB → 6.6 KB
gzipped. A 59% cut raw, 52% gzipped.

### In place, and that is the whole design

The step rewrites the files in `_site`; it changes no HTML. Every page still loads
`/assets/scripts/<name>.js`, exactly as before. That matters because two other environments
never run this step: local `jekyll serve`, where you get the readable originals — which is
what you want while working — and the Cloudflare Pages backup, whose build command is set
dashboard-side and is deliberately left alone (see [`hosting.md`](hosting.md)), so it keeps
serving the unminified files. Both work, unchanged. Pointing the layout at bundle files that
only CI produces would have left both of them with no JavaScript at all: a silent, total
failure of the enhancement layer on the standby host, discovered only when it was needed.

### Concatenation: considered, not done

The earlier plan was per-page-type bundles, rejected for now. It requires the layout to
reference bundle names, which is exactly the coupling the in-place design avoids, and which
breaks both environments above. The gain was always in minification, not in merging: under
HTTP/2 the request count is not what costs, the bytes are, and those are now down 52% gzipped
without touching a reference. And one bundle for everything is a regression regardless, since
`sidenotes.js` (4.7 KB minified) is posts-only, so a single bundle would put well over twice
what a homepage needs onto it. *(This sentence used to cite `pagefind-custom.js` as the second
example; that script was deleted on 2026-08-09 — see below — but the argument was never
resting on it.)*

If concatenation is ever wanted, the shape is bundle-per-layout mirroring the CSS
([`styles.md`](styles.md) §5), and it needs a plan for the two non-CI environments first.

### Sources stay readable

These files carry a lot of explanatory comment and it all survives; minification touches only
the shipped copy. Verified after the change: `back-to-top.js` in `_site` starts
`(function(){"use strict";var l=2.5…` while the source is untouched.

The build was verified on a real minified copy, not by trusting the byte count: sidenotes
placed (4), anchors built (10), Back to Top inserted, the appearance panel built with its
pills, the search palette present, and zero console errors.

### It adds a build dependency

esbuild in the workflow. That is a build tool, not a runtime framework, so it does not break
"no frameworks" — and CLAUDE.md guardrail 6 was amended on 2026-07-27 to permit exactly this
and nothing more.

## Related

- CLAUDE.md guardrail 4 (progressive enhancement) and 6 (vanilla only).
- [`design.md`](design.md) → *Performance budget* — "only the JS a page needs".
- [`timeline.md`](timeline.md) — the CSS-only filter, as the example of rule 3.


## Two scripts deleted, 2026-08-09 — and the bug that took them

`pagefind-custom.js` (4.4 KB) and `pagefind-autofocus.js` (0.4 KB) are gone. `/search/` now
mounts the same Pagefind **Modular UI** the ⌘K palette uses, from `search.js`, which grew to
8.8 KB raw / 3.0 KB minified to do both jobs — still less than the three files it replaces, and
it drops the Default UI's ~32 KB bundle plus ~11 KB of dead CSS from `_sass/search.scss`.

[WARNING] **THE REASON MATTERS MORE THAN THE SAVING.** `/search/` had been shipping an empty `<div>` in
production while working perfectly under `jekyll serve`. Cloudflare Rocket Loader rewrites every
`<script type>` on the live site and re-executes them **after `DOMContentLoaded` has already
fired**. `pagefind-custom.js` wrapped its whole init in a naked
`window.addEventListener('DOMContentLoaded', …)` — a listener registered for an event that was
already in the past. Nothing threw. Nothing 404'd. The console was silent.

**So every script here must use the ready-guard:**

```js
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();                       // ← the branch Rocket Loader needs
}
```

`appearance.js`, `sidenotes.js` and `search.js` all do. Audited on 2026-08-09: no other script
in `assets/scripts/` uses a bare listener. **A bare `DOMContentLoaded` listener will pass every
local test and ship broken**, so this is not a style preference — it is the only pattern that
works in production.

[WARNING] **A script that must run before first paint opts out with `data-cfasync="false"`.**
Rocket Loader holds back inline scripts too, so the no-flash theme snippet in
`_layouts/default.html` ran after the page had painted: in Dark on a light system every page
showed white and faded to dark (fixed 2026-11-16). The South Bank page's day-or-night snippet
carries the same attribute, and the build tests check both.
