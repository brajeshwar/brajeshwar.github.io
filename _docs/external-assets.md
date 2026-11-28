# External assets in posts

> Generated 2026-08-05. Regenerate rather than hand-edit; the method is at the foot.

**29 posts** fetch at least one cross-origin resource, YouTube excluded.

**An asset is something the browser FETCHES to render the page** — `<img>`, `<script>`,
`<iframe>`, `<source>`, `<link>`, `srcset`, `poster`, `url()`. A plain `<a href>` to another
site is a link, not an asset, and is not counted; nearly every post has those.

| Host | Assets | Posts |
|---|---:|---:|
| `cdn.oinam.com` | 50 | 23 |
| `player.vimeo.com` | 6 | 6 |
| **total** | **56** | **29** |

[WARNING] **YouTube is excluded by request.** For scale, it is the biggest single source: 89
embeds, on top of everything below.

## `cdn.oinam.com` — your own CDN

Cross-origin in the browser's eyes, but yours. Listed separately because the risk profile
is entirely different from a third party's embed.

| Date | Post | Assets |
|---|---|---:|
| 2005-06-28 | [`/2005/melissa-theuriau/`](https://brajeshwar.com/2005/melissa-theuriau/) | 1 |
| 2007-02-18 | [`/2007/are-you-a-programmer-or-a-coder/`](https://brajeshwar.com/2007/are-you-a-programmer-or-a-coder/) | 1 |
| 2007-09-01 | [`/2007/enter-the-era-of-iptv/`](https://brajeshwar.com/2007/enter-the-era-of-iptv/) | 1 |
| 2007-09-04 | [`/2007/podcast-interview-with-marissa-mayer-of-google/`](https://brajeshwar.com/2007/podcast-interview-with-marissa-mayer-of-google/) | 1 |
| 2007-12-17 | [`/2007/steve-jobs-at-home-in-1982/`](https://brajeshwar.com/2007/steve-jobs-at-home-in-1982/) | 1 |
| 2009-01-15 | [`/2009/angry-iphone-ringtone/`](https://brajeshwar.com/2009/angry-iphone-ringtone/) | 1 |
| 2009-08-02 | [`/2009/bombay/`](https://brajeshwar.com/2009/bombay/) | 1 |
| 2018-01-31 | [`/2018/books/`](https://brajeshwar.com/2018/books/) | 1 |
| 2020-01-31 | [`/2020/books/`](https://brajeshwar.com/2020/books/) | 2 |
| 2021-01-31 | [`/2021/books/`](https://brajeshwar.com/2021/books/) | 2 |
| 2021-03-31 | [`/2021/backup/`](https://brajeshwar.com/2021/backup/) | 2 |
| 2021-06-24 | [`/2021/windows-wallpapers/`](https://brajeshwar.com/2021/windows-wallpapers/) | 1 |
| 2021-08-12 | [`/2021/ibm-first-pc/`](https://brajeshwar.com/2021/ibm-first-pc/) | 1 |
| 2021-09-05 | [`/2021/tape-cassette/`](https://brajeshwar.com/2021/tape-cassette/) | 12 |
| 2021-12-25 | [`/2021/webb-james-webb-space-telescope/`](https://brajeshwar.com/2021/webb-james-webb-space-telescope/) | 8 |
| 2022-01-31 | [`/2022/books/`](https://brajeshwar.com/2022/books/) | 3 |
| 2022-06-15 | [`/2022/internet-explorer/`](https://brajeshwar.com/2022/internet-explorer/) | 2 |
| 2023-01-31 | [`/2023/books/`](https://brajeshwar.com/2023/books/) | 3 |
| 2024-02-02 | [`/2024/leonardo-da-vinci/`](https://brajeshwar.com/2024/leonardo-da-vinci/) | 1 |
| 2024-10-15 | [`/2024/email/`](https://brajeshwar.com/2024/email/) | 2 |
| 2024-12-26 | [`/2024/wordpress/`](https://brajeshwar.com/2024/wordpress/) | 1 |
| 2025-06-03 | [`/2025/fixing-a-dos-computer-for-the-army-1993/`](https://brajeshwar.com/2025/fixing-a-dos-computer-for-the-army-1993/) | 1 |
| 2025-12-11 | [`/2025/digital-minimalism-annual-reset-ritual/`](https://brajeshwar.com/2025/digital-minimalism-annual-reset-ritual/) | 1 |

Two carry most of it: `/2021/tape-cassette/` (12) and
`/2021/webb-james-webb-space-telescope/` (8).

## Third-party embeds

Every URL, because these are the ones that can rot without warning.

| Date | Post | Host | Asset |
|---|---|---|---|
| 2011-07-23 | [`/2011/video-mastering-gamification-by-gabe-zichermann/`](https://brajeshwar.com/2011/video-mastering-gamification-by-gabe-zichermann/) | `player.vimeo.com` | `https://player.vimeo.com/video/15673973?h=4aa4de9938` |
| 2011-07-24 | [`/2011/the-village-time-lapse-tilt-shift-photography-video/`](https://brajeshwar.com/2011/the-village-time-lapse-tilt-shift-photography-video/) | `player.vimeo.com` | `https://player.vimeo.com/video/25945509?h=4aa4de9938` |
| 2011-08-13 | [`/2011/were-not-good-at-everything-were-not-good-by-ourselves/`](https://brajeshwar.com/2011/were-not-good-at-everything-were-not-good-by-ourselves/) | `player.vimeo.com` | `https://player.vimeo.com/video/26774102?h=4aa4de9938` |
| 2012-02-07 | [`/2012/smart-earphones-invented-finally-a-cool-audio-product-without-the-apple-logo/`](https://brajeshwar.com/2012/smart-earphones-invented-finally-a-cool-audio-product-without-the-apple-logo/) | `player.vimeo.com` | `https://player.vimeo.com/video/36062219?h=4aa4de9938` |
| 2012-02-10 | [`/2012/effects-of-sopa-pipa/`](https://brajeshwar.com/2012/effects-of-sopa-pipa/) | `player.vimeo.com` | `https://player.vimeo.com/video/31100268?h=4aa4de9938` |
| 2012-02-13 | [`/2012/how-bombay-mumbai-plays-golf/`](https://brajeshwar.com/2012/how-bombay-mumbai-plays-golf/) | `player.vimeo.com` | `https://player.vimeo.com/video/22329918?h=4aa4de9938` |

## [DONE] No `http://` assets remain — resolved 2026-08-05

There were **four**, and they were the most fragile thing in this list: the built HTML
carried `http://` while the HTML *served* by brajeshwar.com carried `https://`, because
Cloudflare's Automatic HTTPS Rewrites was silently fixing them at the edge. Nothing in
this repo did. The day that feature is switched off, or the site moves host, all four
would have become blocked mixed content and vanished — a browser refuses an `http`
script or iframe before it makes the request, so there is no error a reader could see,
just a gap where the embed was.

All four were removed at source rather than patched to `https:`:

- **Two gist embeds** in `/2009/finding-love-in-sass-and-susy-with-a-compass/` became
  fenced code blocks (*"can we copy and just do a `<code>` inside the post"*).
- **Two SlideShare iframes**, in `/2012/introduction-to-gamification-for-uiux-designs/`
  and `/2014/smarter-wordpress-theme-design-development-workflow.../`, became a cover
  image linking to a self-hosted PDF under `/static/pdf/` (*"Of course, the PDF should
  be in /static/pdf/"*). Both decks were his own uploads, so re-hosting was his to do.

[WARNING] **Two `http://` strings survive in `_posts/**` and BOTH should.** One is a YouTube
iframe in `/2011/android-honeycombs-going-gets-tough/` — excluded from this list because
YouTube is out of scope by request, but it is the same fragility and the same one-line
fix. The other is in `/2008/malware-site-attack-wordpress-install/` and is **inert**: an
`<iframe src="http://xxxxxyyyyyzzzz.com/…">` quoted inside a `<code>` element, because
it is the malware he found on his own site and the subject of the post. Verified: zero
live script tags on that page. Do not "fix" it.

## [WARNING] Every page also loads a Cloudflare beacon, and it is not in this repo

`static.cloudflareinsights.com/beacon.min.js` — a third origin, on **every** page, injected
at the edge by Cloudflare Web Analytics' automatic injection.

It is **not** in `_site`, not in the templates, and does not appear in a plain `curl`: the
edge adds it only for browser-shaped requests. `curl` with a real User-Agent and
`Accept: text/html` reproduces it; so does reading `document.querySelectorAll('script[src]')`
on the live page. That is why it never showed up in any audit run against the build.

[WARNING] **This contradicts a decision already on the record.** [`archive.md`](archive.md), session
2026-07-27: *"Cloudflare **Web** Analytics is a different product and is not the answer — its
beacon is a third origin and is blocked by Brajeshwar's own DNS (measured)."* Analytics was
removed from the templates for exactly this reason, with edge analytics chosen instead.

So *"the templates make zero cross-origin requests"* is still literally true, and the
delivered site still makes one on every page. Turning it off is a Cloudflare dashboard
toggle — Web Analytics → automatic injection — not a repo change.

## Method

1. Every post file mapped to its built page (`_site/YYYY/slug/index.html`): 1,449 of 1,468.
   The other 19 are future-dated in `_posts/todo/` — **checked separately, none of them
   reference an external asset**, so nothing is hidden behind `future: false`.
2. Scanned the BUILT HTML, not the Markdown, so anything a layout or include emits is caught
   too. (Nothing does; the templates are clean.)
3. Kept only URLs whose host is not the site itself. [WARNING] In a local build `site.url` is
   `localhost:4000`, which appears 4,347 times and is self, not external — filtering that
   out is the whole difference between this list and a meaningless one.
4. Excluded `youtube.com`, `youtu.be`, `youtube-nocookie.com`, `ytimg.com`.

[WARNING] **The `http://` finding cannot be reproduced against the live site** — the edge has
already rewritten it by then. It is only visible in `_site` or in the post source. The
beacon finding is the exact opposite: invisible in `_site`, only visible live, and only to
a browser-shaped request. Neither audit alone would have found both.
