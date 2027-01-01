# Todo — brajeshwar.com

Running list of site tasks. Session-by-session history is in [`archive.md`](archive.md).
Originally absorbed from the 2027 planning braindump.

## Content & pages
- [ ] **Posts with no notes read lopsided to the left** *(raised 2026-11-05, OPEN)* — the
      sidenote gutter sits inside the band, so a post with no notes has empty space on the right.
      A centered, Asterisk Magazine-style column was built and **reverted the same day** at his
      word (*"This is not working, go back to our default width"*). Ask what did not work before
      the next attempt. Details in [`archive.md`](archive.md).
- [ ] **[WARNING] `/styleguide/` teaches an album protocol that no longer exists** *(found 2026-09-01)*
      — § *Adding a book or an album item*, the album rows in the size tables, and the masonry
      paragraphs all describe cutting a `.webp` into `/static/album/`, three hand-written
      fields, and a `/album/` page to show them on. **None of that is true**: the album is
      albums.oinam.com, `_data/album.yaml` is deleted, `/album/` is a redirect stub, and
      `_data/albums.yaml` is generated. It is a `_pages/` prose body, which guardrail 1 puts
      off-limits to an agent — **his edit, or his say-so to make it.** This is the largest
      known-false thing on the site.
- [ ] **`/music/` to follow `/film/`** — artists into `_data/music.yaml`, `layout: album`, a
      card-grid include. The file is HTML now so the restyle is markup only.

- [ ] **`/cv/` and `/about/` disagree — but on ONE fact, not four.** Re-checked against both
      sources 2026-08-10. Still open because they are his claims to settle, not an agent's, but
      the audit this entry carried was written before `/about/` became a story and **two of its
      four items no longer exist**:
      - ~~Mobisy "Head of Product" vs "Chief Product Officer (consulting)"~~ — **gone.**
        `/about/` has no Mobisy entry at all. Its twelve headings run Bombay → Work → Internet
        → brajeshwar.com → Freelance → Oinam Software → the acquisition → Marriage → Laaija →
        Bangalore → Amara → What happened. Only `/cv/` states a Mobisy title.
      - ~~Razorfish "50+ proficient designers" vs "50+ product designers"~~ — **gone**, same
        reason. Razorfish is a `/cv/` heading only.
      - **STILL LIVE — Oinam Software's founding.** `/cv/` says `2003 Mar — 2006 Mar · 3 years
        · Co-Founder, CEO` and *"I gave up my lucrative career at Peerless Software to start my
        own Software Service Company"*, with Peerless ending 2003 Feb, so the two run back to
        back with nothing between. `/about/` says `2005 · Founder` and *"In 2005, I decided to
        take the plunge, go official"*, preceded by a Freelance entry dated 2003: *"In early
        2003, I resigned from a very lucrative job and started freelancing full-time."* Same
        resignation, two different next steps, and the title differs too (Co-Founder, CEO vs
        Founder). [WARNING] It is not the two-year gap this entry described ("2003–2004") — `/about/`
        dates the freelance period 2003 flat.
      - **The client list differs, but not as described.** `/about/` does not say Adobe *instead
        of* Macromedia — it lists **both**. The real difference: `/about/` names Adobe, which
        `/cv/` does not; `/cv/` names Ultrashock and Edition Interactive, which `/about/` does
        not. Eight names against nine, seven shared.
      - **Found while checking, and unrelated to either page:** `_data/album.yaml` titled the
        2006 photograph *"Oinam Software acquired by **Nanocast**"* — and its filename says
        nanocast too — while `/about/`'s caption for the same image and `/cv/`'s closing line
        both say **Mixercast**. [WARNING] **Half of this went away on 2026-09-01**: `_data/album.yaml`
        was deleted when `/album/` moved onto albums.oinam.com's feed, so no page carries the
        Nanocast *title* any more. What survives is the FILENAME —
        `/static/album/2006-04-08-oinam-software-acquired-by-nanocast.webp` — still referenced
        by `/about/`, where the visible caption says Mixercast. So the disagreement is now
        between a caption and a URL rather than between two pages. His call; renaming the file
        would change a URL that `/about/` points at.
- [ ] **Photos component** — a style that highlights key photos. Likely after <https://pictures.oinam.com> is up.

## Infrastructure & migrations
- [ ] **Redirect** `docs.brajeshwar.com` → <https://archive.oinam.com> via Cloudflare Workers.
- [ ] **Move Jekyll redirects** to Cloudflare / plain HTML — or drop them and give a good explanation and next step in the 404 page.
- [ ] **Migrate `cdn.oinam.com`** remnants to `brajeshwar.com`.
- [ ] **Leaving Jekyll**, perhaps, for a platform Cloudflare builds end to end, is for another
      day. Cloudflare Pages builds and serves the site since 2026-12-31; see
      [`hosting.md`](hosting.md).
- [ ] **YouTube videos** — move to `brajeshwar.com`, or embed and ignore, or self-host (PeerTube for Oinam or similar).
- [ ] **Everything the site borrows from someone else** *(raised 2026-11-28, not started)*. A
      page that embeds another site's content breaks when that site changes its mind, and the
      reader blames this one. Counted on 2026-11-28 in the built site:
      - **YouTube, 90 iframes on 75 pages; Vimeo, 6.** Eight no longer play (removed, private,
        or embedding turned off), all in 2011-2012 posts: carrier-ethernet,
        liveshare-from-cooliris, patent-violation-angry-birds-creator-defamed,
        review-of-the-blackberry-playbook (two), android-opens-arms-for-google-chrome,
        misstravel-the-next-frontier-of-digital-pimpery, and
        tussle-between-goi-and-social-networking-sites.
      - **One script from another host**: the newsletter sign-up on `/newsletter/`.
      - **`cdn.oinam.com` and `media.oinam.com`**: images on 16 pages and two audio files. Ours,
        but off this repository (see "Migrate `cdn.oinam.com`" above).
      - A report that every YouTube embed said "This video is private" did not reproduce: in a
        clean Chrome, on the live site and locally, the third-party embeds tried all loaded. A
        browser's own extensions, sign-in, or privacy settings can do this; check a private
        window first.
      Options to weigh: a still image linking out (a click-to-load facade), self-hosting what we
      have rights to, and replacing the dead eight with a line saying what the video was.

## CSS architecture (decided 2026-07-19 — see [`styles.md`](styles.md) §5)

> [WARNING] **The delivery half of this was superseded 2026-07-27.** CSS is no longer inlined and no
> longer split per layout: one external `assets/styles/site.css`, content-hashed, cached a
> year. The `styles:` key is gone. Items below that talk about *what ships to which page* are
> historical; items about *how the files are organized* still stand. [`styles.md`](styles.md)
> §5 → *The principle, restated*.
Three tiers: base embedded on every page → one bundle per layout → per-page opt-in for
one-offs only. Keep embedding; no external stylesheet. Ordered roughly by value/effort.

### From the 2026-07-19 CSS audit — not yet done
Full findings and evidence in [`styles.md`](styles.md) §5 → *Audit backlog*.
- [ ] **base.css duplication, the rest** — `.sidenote` is still declared in two blocks (563 and
      609) and `.sidenote`/`.sidenote-inline` still repeat 6 declarations. Left alone
      deliberately on 2026-07-27: the second block is the focus/transition layer added later and
      merging them is a real refactor of live sidenote behavior, not a tidy. Worth doing with
      the sidenote work, not alongside unrelated cleanup.
- [ ] **Two spacing systems** — ratio-derived `--space`/`--space-smaller` vs fluid Utopia
      `--space-*`. [WARNING] **Not the 3 rules this entry claimed** — re-counted 2026-07-27: **10 call
      sites** across `base`, `home`, `post`, `archives` and `search`. Each is a visible spacing
      value, so this is a migration with a look to re-check, not a cheap tidy. Left for its own
      pass.
- [ ] **base.css section order** — media rules and `hr`/`kbd` are stranded in the reset zone, ~240 lines
      from where they belong; `.highlight` sits 50 lines from `pre`/`code`. A proposed order is in the docs.

- [ ] **`/devices/` images are missing** — every entry in `_data/devices.yaml` has the placeholder
      `img: img.jpg` and `static/devices/` is empty, so the page has always rendered broken images.
      Pre-existing and unrelated to the CSS work; it needs real images and a data edit.
- [ ] **`photos.md` → `layout: album`** when there's something to show (currently a prose stub).

## Standardize the site width — [DONE] DONE 2026-07-27
**`--body-width-max` is 64rem / 1024px, and it is the only content width on the site.**
Brajeshwar's call: *"Archives, and everything on the website should now run on the same
width"*, then *"standardize at the size that encompasses the sidenotes too."* Header, footer,
`main`, galleries and archives all measure the same 1024px band; verified aligned on `/`,
`/about/`, `/archives/`, `/film/` and an article.

**The number is derived, not chosen.** It is the width that holds an article *and* one
sidenote gutter:

    --measure                            665px
    + --sidenote-gap 56 + --sidenote-width 256   312px
    = 977px  → 64rem (1024px), with 47px of breathing room

[WARNING] **It was 81rem/1296px for part of 2026-07-27**, from the same sum with the gutter counted
**twice** — correct while the reading column was centered, because then the margin is mirrored
and you pay for the gutter on both sides. Going asymmetric (below) deleted that doubling and
took 272px off the site. Both numbers are kept here because the arithmetic is the point: the
width is a consequence of the sidenote decision, not an independent choice. `.sidenote`'s width is now
computed against the band (`min(96vw, --body-width-max)`) rather than `100vw`, so notes clamp
to the band exactly instead of drifting into the margin outside it — verified touching the
edge with 0px slack at bands of 1200/1100/1000px, and 3px inside at full width.

The reading column is untouched and is **not** an exception to this — articles cap at
`--body-width-ideal` (the 66rch measure) *inside* that band, which is a reading constraint,
not a second site width. Centers align, so nothing looks off-axis.

**`--body-width-wide` and `.container-wide` are gone.** They existed for about a day, while
this was undecided, so `/archives/` could be wide without dragging the header and footer with
it. Once the header and footer gained rules (same day), that gap became visible: archives
content overhung its own header rule by 32px a side. One width fixed it and deleted the
duplication.

Original research and the reasoning that produced 1280px is below, kept for the record.

**The goal.** One maintained width instead of the current split. The split exists because it
was easier to maintain by hand, not because it was designed.

**What's actually there today — four width tokens, not two** (`config.css`):

    --body-width-ideal   66rch (665px)   .container-ideal, the reading column
    --body-width-max     76rem (1216px)  main, the full-width container
    --body-width-medium  60rem (960px)   "large but not max" objects
    --body-width-full    1600px          figure.full / img.full breakout

Literal unification is not available: prose at 1216px is unreadable and a gallery at 665px is
pointless. "One width" should mean one maintained number — a single container with one
max-width, and the reading measure expressed as a grid track inside it. Prose keeps its
measure, galleries get the container, `figure.full` still breaks out via the existing
`calc(50% - 50vw)`. One value to change when the site should get wider or narrower.

**The blocking constraint, measured (see [`sidenotes.md`](sidenotes.md) → *The viewport
floor*).** Sidenotes need a 1210px viewport, because `.container-ideal` is centered and so
spends as much on the dead left margin as on the working right gutter. An asymmetric grid
drops that floor to roughly 970–1010px — the difference between sidenotes working on a
1024-class laptop and not. Fix this as part of the same change or the width choice inherits a
limitation it doesn't need.

**Target, from the research.** Design for 1280px, hold a 1024px floor, don't design
past 1536px. Reasoning: screen-resolution stats report CSS pixels, so the common
1536×864 and 1280×720 rows are 1080p panels at 125% and 150% OS scaling. The CSS width most
desktop readers have is 1280–1536, not 1920 — and the window is narrower still after
browser chrome, the scrollbar, and readers who don't maximize. (`$breakpoint-large: 1024px`
is a *breakpoint*, a separate question from the design target; it looks fine as is.)

**Superseded, kept as the trail:** for about a day on 2026-07-27, `/archives/` used an opt-in
`.container-wide` (`--body-width-wide`) at 1280px while `--body-width-max` stayed at 76rem —
a deliberate stopgap while the site-wide call was still open. It is gone; see the resolution
at the top of this section.

**Still open, and unaffected by the width decision:**
- [ ] **If per-visit depth is ever wanted, proxy — do not add an origin.** The one approach
      that keeps a real analytics product without the handshake: put the beacon behind this
      domain, e.g. a Cloudflare Worker or origin rule mapping `/js/script.js` through to a
      self-hosted host. It then rides the connection the browser already opened and reads as
      first-party, so blocklists do not apply. Only worth building if the edge numbers turn
      out to be too coarse to answer a real question.
- [ ] **Full-bleed is back, for two components only** *(2026-07-31)*. The homepage Books and
      Photos strips run to the viewport edge — Brajeshwar: *"thumbnails that spans the width of
      the browser viewport. The title is within our body width."* This **reverses** the entry
      below for those two, and nothing else: every other breakout still stops at the band. The
      mechanism is not a resurrected `--body-width-full` but `width: 100vw` +
      `margin-inline: calc(50% - 50vw)`, with `padding-inline-start: calc(50vw - 50%)` putting
      the first thumbnail back on the band's left edge so it lines up with the heading, the
      header rule and the logo.
      [WARNING] `100vw` includes the scrollbar and the band does not, so the strip is a scrollbar
      wider than the page can show. `body:has(home-container) { overflow-x: clip }` absorbs it
      — `clip`, not `hidden`, because `hidden` would make the body a scroll container and
      unstick the sticky header. Scoped with `:has()` so no other page is touched. The test is
      `document.documentElement.scrollWidth > window.innerWidth`, which is invisible by eye.

## Breakpoints — consolidate (raised 2026-08-01)

Brajeshwar asked what the base mobile breakpoint is. The honest answer is that there isn't
one number: `_sass/breakpoints.scss` declares four tokens and calls them *"the four widths
the layout actually turns on"*, and that sentence is false. Audited 2026-08-01:

| | |
|---|---|
| declared tokens | `$small: 480`, `$medium: 800`, `$large: 1024`, `$extralarge: 1600` |
| actually in the CSS | **360, 480, 600, 768, 800, 1024, 1250** |
| rules using a token | **5** — album, base, home ×2, post |
| rules hardcoding px | **9** — archives ×4, base, chrome ×2, search, timeline |

Two of the nine hardcode a value that already *is* a token (`base.scss:294` = 480 = `$small`,
`archives.scss:250` = 1024 = `$large`), so those are free to convert. The genuinely
unaccounted-for values are **360, 600, 768, 1250**.

- [ ] **Convert the two accidental hardcodes to tokens** — zero visual change, pure tidy.
- [ ] **Decide whether 600 and 768 should both exist.** `chrome.scss` and `timeline.scss` turn
      at 600; `search.scss` and `archives.scss` turn at 768. Nothing needs them to differ.
- [ ] **`$large` (1024) is never used as a max-width breakpoint** — it is the band width. Worth
      asking whether it belongs in a file of *breakpoints* at all.
- [ ] **`$extralarge` (1600) has no media query at all** — it duplicates `--body-width-full`.
      One of the two should go.

[WARNING] **Do not "simplify" this by collapsing tablet and desktop into one breakpoint** without
reading the note in [`styles.md`](styles.md) → *The home page*: the site has no
tablet-specific layout to begin with. What it has is per-component collapse points, which is
the better pattern and is why there is no single tablet number to delete.

## Thumbnails — re-cut to the template (raised 2026-08-01)

`/styleguide/` now carries a thumbnail template: **long edge 800px**, cropped to 3:4, 4:3 or
1:1. It came from measuring the built site rather than picking a round number — the widest a
thumbnail ever renders is **245px** (`/album/` masonry, whose columns grow to fill the band),
against 193px for the `/books/` `/film/` `/devices/` grids and 192px for the home strips. A
retina screen wants 2×, so 490px is the floor and 600px-wide gives ~20% headroom.

- [ ] **Re-cut `/static/films/`** — **97 of its 119 files** are `225 × 300`, i.e. **1.2×**
      where they render at 193px. The visibly soft one, and the largest job left. (`/film/`
      renders 112 `<li>`; 97 is the count that actually needs re-cutting.)
- [ ] **Re-cut `/static/books/`** — 9 files at `360 × 480`, 1.5× on `/album/`. Less urgent; they
      are fine in the home strip, which renders at 192.
- [ ] 129 of 136 existing files are already 3:4, so this is a resolution pass, not a re-crop.

[WARNING] **Keep the masters.** They are what a re-cut re-cuts from. **Two conventions since
2026-08-01** (full rules in [`/styleguide/`](../_pages/styleguide.md) § *Keep the master*):

- **Collections** — masters live in **`_src/{books,film,album,devices,wear}/`** at the repo
  root, on **Git LFS**, under the same slug as the published file. 12 files: 7 books, 1 film,
  4 album; `devices` and `wear` are still empty placeholders. Because `_src` starts with an underscore
  Jekyll never copies it, so masters stopped shipping with no `_config.yml` change — which
  retired the `exclude: static/*/src` question raised earlier the same day.
- **Year folders** — `static/2019/`…`static/2026/` — still `<name>-original.<ext>`, in place,
  **not migrated**. 41 files, 96 MB, of which **3 are linked directly from posts**, so their
  URLs are pinned. Migrating those three would break links for no gain.

- [ ] **The 86.3 MB decision — raised twice on 2026-08-01, decided neither time.** 38 of the 41 year-folder masters are referenced by nothing and
      ship on every deploy. Moving them to `_src/` would take `/static/` from 371 MB to about
      285 MB. [WARNING] Weigh it against the **GitHub LFS free tier: 1 GB storage and 1 GB bandwidth
      per month** — 86 MB is 8.6% of storage, and every CI checkout that pulls LFS spends
      bandwidth against the same quota. (`actions/checkout` does not pull LFS unless asked, and
      must not be asked: the build never reads `_src/`.) Raised, not done — Brajeshwar's call.

## Raised 2026-08-01, second half

[WARNING] **Three of these four were raised by me and CLOSED by Brajeshwar on 2026-08-02.** They are
kept, per the log-history rule, because each one still looks like a bug to anyone who finds it
cold. They are not. Do not re-raise them.

- [ ] **`/devices/` has one `<a href="">`** — its own hand-written markup in `_pages/devices.html`
      with an entry that has no `url`. `card-grid.html` and `home-strip.html` both guard on the
      field now; devices does not. Six more `href=""` sit in old post bodies and are content.
      **The only one of the four still open.**

## Raised 2026-08-02 (sixth session)

What shipped is in [`archive.md`](archive.md) → *Where we are*: the in-post `.gallery`
(1600px bleed + /album/'s masonry), Serif → Source Serif 4 (Baskerville dormant), the
hover system (hairline token, full-row strip titles, link text darkens), six researched
sidenotes for the kids-smartwatch post. These are what it left open:

- [ ] **Decide Libre Baskerville's fate.** The swap to Source Serif 4 is an experiment —
      *"keep Baskerville. I want to see how things are."* Its three woff2 faces (86 KB) and
      `@font-face` blocks are dormant: nothing references the family, so they cost zero on
      the wire, and the revert is one line in `config.scss`. Once he has lived with Source
      Serif 4: either flip back, or delete the `libre-baskerville/` directory and its three
      `@font-face` blocks. **His call, after reading in it for a while.**
- [ ] [WARNING] **Source Serif's `wght` axis is clamped to 200:700.** The subset covers the weights
      the site uses (200/400/600, and 700 for `<strong>`). A future `--font-weight-*` token
      past 700 will silently flatten to 700 — the browser gives no warning. The re-subset
      recipe (instancer + pyftsubset) is in the `themes.scss` comment. Same class of trap as
      the Geist "naive subset flattens the axis" warning, from the other direction.
- [ ] **The two masonries share values by copy, not by rule.** `.gallery > ul` (base.scss)
      and `.item__cards.card-grid--masonry` (page.scss) both say `columns: 14rem`,
      `column-gap: --space-xs`, `break-inside: avoid` — deliberately not shared selectors
      (the album block is welded to card-grid.html's fallback-hint machinery). Raised with
      Brajeshwar 2026-08-02; agreed to leave until one of them actually changes. If they
      should ever be locked together, a three-line Sass mixin costs zero shipped bytes.
- [ ] **`_pages/styleguide.md` under-describes `.gallery`** — it shows the markup but says
      nothing of the 1600px bleed or the masonry. It is a `_pages/**` prose body (guardrail
      1), so **Brajeshwar's edit to make**, not an agent's.
- [ ] **The gallery's 1600px cap has never been seen.** The iframe harness clamps to the
      outer window (1512 on this machine), and the cap engages only beyond it. The formula
      is the same `min(100vw, --body-width-full)` photo-cover has shipped with since
      2026-07-27, so the risk is low — but "verified above 1600" remains unclaimable, for
      this and for photo-cover alike.

## Design system & performance
- [ ] **Move to Oinam UI, eventually** *(decided 2026-11-22, not yet started)*. The site will
      take [Oinam UI](https://oinam.dev/ui/) as its design base and build on it. It is parked
      for now, while Oinam UI is still at 0.x and changing quickly. What an assessment against
      v0.4.1 found:
      - **It fits.** Both are grayscale and frameworkless, and both work with scripts off. Only
        the four `--font-*` tokens share a name. The site's own CSS is unlayered, so it outranks
        all of Oinam's cascade layers, and the move can go one partial at a time.
      - **The pipeline holds.** Dart Sass folds Oinam's files into `site.css` with
        `meta.load-css` inside `@layer`. One hashed, year-cached stylesheet stays; Oinam's
        `ui.css` and its `@import` chain never ship.
      - **The lint gap is small.** Over 400 built pages, nearly every finding comes from the
        header and footer: the logo SVG's `style` attributes and the inline no-flash theme
        script.
      - **Most of the site has no counterpart there.** Sidenotes, the timeline, the strips,
        the archive year bar, the anchors, keyboard help, and search stay in this site's
        files, or go upstream as design needs.
      - **To settle before starting:** where the installed copy lives (an underscore folder, so
        its Markdown does not publish as pages), and whether to keep the auto theme state, the
        uppercase page titles, the raised text contrast, and the inline theme script.
      - **The plan:** first fold in Oinam's tokens, base, text, and layout beneath the existing
        partials. Then retire partials one at a time, each in its own commit, checked in light
        and dark.

## Found 2026-07-27 (second session)

- [ ] **Fonts inside the CSS are hashed, but nothing verifies the pair stays in step.** The
      two-pass order in `hash-assets.mjs` (fonts → rewrite CSS → hash CSS) is correct and
      commented, but a future edit that reorders it would silently produce a CSS hash that does
      not cover its own font URLs. Worth an assertion in the script rather than a comment.
- [ ] **`/now/` has no agent-markdown twin.** `now.md` lives at the repo root rather than in
      `_pages/`, so `page.collection` is empty and `_layouts/default.html` skips the
      `<link rel="alternate" type="text/markdown">`. Moving it into `_pages/` would fix it and
      change nothing else, but it is a file Brajeshwar edits often — his call.

## Found 2026-07-27
- [ ] **Images carry no `width`/`height` attributes.** Two consequences, one already patched:
      (a) layout shift on every image as it loads; (b) sidenotes were being positioned
      against a figure that had almost no height yet — measured 79px at placement, 675px once
      decoded, so the note landed on the photograph. (b) is patched with a `ResizeObserver` in
      `sidenotes.js`, which is a patch and not a cure. Adding the attributes fixes both properly,
      but it means touching markup around content — Brajeshwar's call. See
      [`sidenotes.md`](sidenotes.md) → *Images without dimensions*.
- [ ] **Set the zone's Browser Cache TTL to *Respect Existing Headers*.** Until then a returning
      reader can keep an old CV PDF or a replaced image for a year; see [`hosting.md`](hosting.md)
      → *Where it runs*. A Cloudflare dashboard setting, so it is his call.
- [ ] **Ruby is on 3.3.5, seven patches behind its own branch** *(deferred 2026-08-09 — "we
      will revisit this later")*. 3.3.12 is the current patch; 3.4.10 and 4.0.6 are the other
      stable lines. **Target 3.4.10, not 4.0.6.** Nothing blocks it: sass-embedded is strictest
      at `>= 3.1`, Jekyll 4.4.1 asks `>= 2.7.0`, and `logger` is already in the Gemfile for the
      stdlib gems that stopped being defaults after 3.3.
      [WARNING] **GitHub Pages is not the constraint and never was** — no github-pages gem, and Pages
      only receives a static artifact. The pin came from a 2025-06-28 Cloudflare failure
      (`f96455cc`) against a v2 build image that shipped Ruby 3.2.2 and could not supply 3.4.4.
      [WARNING] **`.ruby-version` is now the live build's pin**, since Cloudflare Pages builds the
      site. Try a bump on a branch first, and check its preview build. Then `git diff Gemfile.lock`:
      a `RUBY VERSION` block appearing there would pin Cloudflare as well. Full trace in [`hosting.md`](hosting.md) → *Versions*.
- [ ] **Back to Top's height gate reads `scrollHeight` once, before images load.** The control is
      only built on a page taller than 2.5 viewports, measured at `DOMContentLoaded` — so a long
      gallery whose images have no intrinsic height yet can fail the test and never get one.
      `sidenotes.js` already solves this in the same repo by re-running on `window.load` and
      `document.fonts.ready`. Pre-existing; not worth fixing until a real page is affected.
