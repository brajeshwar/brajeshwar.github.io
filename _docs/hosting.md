# Hosting — brajeshwar.com

How the site is built and served: GitHub, Cloudflare, and the versions behind both.
Decisions are dated where they were taken.

## Where it runs

**GitHub holds the code. Cloudflare Pages builds it and serves it (2026-12-31).** Every push to
`main` builds; there is no other step.

- **Build command:** `JEKYLL_ENV=production make build`, output `_site`, set in the Pages
  project's dashboard. The steps are in the `Makefile`, so a local build is the same build.
- **`_headers`** gives the hashed files under `/assets/` their one-year cache. Pages, feeds,
  and the `.md` copies are checked on each request, so a deploy shows at once.
- [WARNING] **Images, PDFs, and Pagefind's scripts still get a year in the reader's browser**
  (measured 2027-01-01). Pages sends `max-age=0`, and the zone's Browser Cache TTL raises it. A
  returning reader can hold an old CV PDF, or an image replaced under the same name. Now that
  `_headers` covers `/assets/`, setting that TTL to *Respect Existing Headers* would end it.
- **`functions/`** serves video and audio only, because Safari needs partial responses and Pages
  sends whole files.

**Why.** On 2026-12-31 the certificate GitHub Pages holds for the domain expired without being
renewed, and Cloudflare, on Full (strict), answered `526` for whatever it had not cached. A site
that Cloudflare serves itself has no second certificate to expire.

**What went with it**, knowingly:

- **No daily build.** [WARNING] A future-dated post appears with the first push on or after its
  date, not by itself. The Albums strip is as new as the last push.
- **No tests before a deploy.** Run `make test` before pushing. A build that fails outright still
  leaves the last good one live.

**The way back.** The GitHub Actions workflow is paused, not deleted: restore its two triggers.
GitHub Pages also needs a valid certificate before it can sit behind Full (strict). If Jekyll ever
stops building on Pages, Workers static assets are the next choice.

The sections below on GitHub's build, the cache headers, the backup, and the 2026-11-20 decision
describe the earlier setup, and are kept for that way back. Where they differ from this section,
this section is right. Two differences matter most: `.ruby-version` now moves the live build, and
brajeshwar.com does point at the Pages project.

## GitHub: build and deploy

`.github/workflows/jekyll-build-deploy.yml` is the modern actions/deploy-pages flow, not the
legacy branch-publish. It triggers on push to main, a daily cron at 00:01 UTC, and manual
dispatch.

The cron is not decoration. Jekyll defaults to future: false, so a post dated ahead of today
is simply not built. Without a daily rebuild, post-dated articles would never appear on their
own; the cron is what publishes them. It is also why the local build count runs lower than
the number of files in _posts/.

Steps: checkout → Ruby → Node → configure-pages → jekyll build → agent Markdown twins →
Pagefind index → upload artifact → deploy.

The build passes `--baseurl "${{ steps.pages.outputs.base_path }}"`. With a custom domain
set, base_path is empty, so links resolve at the domain root.

### Versions

Moved here from README.md on 2026-07-26.

We build with GitHub Actions, not with GitHub Pages' own Jekyll. The Pages
[dependency versions](https://pages.github.com/versions/) list pins Jekyll 3.10.x through the
github-pages gem and no longer applies to us. Gemfile.lock is the source of truth, which is
how we run Jekyll 4.

- Ruby 3.3.5 — pinned in TWO places: `.ruby-version` at the repo root and the workflow's
  hardcoded `ruby-version: '3.3.5'`. They agree by hand, not by construction, and nothing
  would report it if they drifted.

  [WARNING] **GitHub Pages imposes no Ruby version on this site, and never did.** There is no
  github-pages gem in the Gemfile, and the workflow hands deploy-pages a finished static
  artifact — Pages never runs Ruby on our behalf. The Pages
  [dependency versions](https://pages.github.com/versions/) list applies to "Deploy from a
  branch" sites only. Any claim that it constrains us is wrong, including the one that put
  this pin here in the first place.

  **Why 3.3.5, then** — traced from the git history 2026-08-09, because the question keeps
  coming back and the answer was not written down:

  - `a49019b7` (2025-06-28) set **3.3.4** to match the Pages builder: *"Ruby version updated
    Github Pages version of 3.3.4"*. That is the misreading above, and it was never a real
    constraint.
  - `4eaedc06` moved to **3.4.4**, and `f96455cc` reverted it hours later:
    *"Cloudflare is not happy with the latest Ruby version"*. **That is the real reason we
    are on this branch** — and it is almost certainly an image limitation, not a gem
    incompatibility. Cloudflare was on the v2 build image, which ships Ruby 3.2.2; asking it
    for 3.4.4 fails because the image has not got it.

  Nothing in the dependency tree holds us here: sass-embedded is the strictest at `>= 3.1`,
  Jekyll 4.4.1 asks only `>= 2.7.0`, and `logger` is already in the Gemfile — the
  forward-compat fix for the stdlib gems that stopped shipping as defaults after 3.3.
  [WARNING] An unbounded `>= 2.7.0` is the absence of a block, not evidence of coverage; it says
  nothing about a Ruby released after the gem.

  3.3.5 is also **seven patches behind its own branch** — 3.3.12 is current, and 3.4.10 and
  4.0.6 are the other stable lines ruby-build offers. Revisiting the bump was **deferred on
  2026-08-09, not rejected**. When it happens, move the WORKFLOW's value first and leave
  `.ruby-version` alone: that is what makes it a canary rather than a simultaneous move on
  every builder — see the Cloudflare section for why the two files are not interchangeable.
- Jekyll 4.4.1, kramdown 2.5.1, Liquid 4.0.4, Rouge 4.5.2. kramdown-parser-gfm 1.1.0 is still
  installed, because Jekyll itself depends on it, but the site does not use it: the Markdown
  is plain kramdown.
- Dart Sass: jekyll-sass-converter 3.1.0, sass-embedded 1.89.2. The old Sass 3.7.4 line
  meant Ruby Sass.
- Four plugins: jekyll-feed 0.17.0, jekyll-sitemap 1.4.0, jekyll-optional-front-matter 0.3.2, jekyll-titles-from-headings 0.5.3.
- Actions: checkout@v7, setup-ruby@v1, setup-node@v7, configure-pages@v6,
  upload-pages-artifact@v5, deploy-pages@v5.
  [WARNING] Corrected 2026-08-09 — this line had gone stale at v4/v4/v5/v3/v4 and was five
  majors wrong in one bullet. Don't trust it; read it off the workflow, which takes one
  command: `grep -oE "uses: [^ ]+" .github/workflows/jekyll-build-deploy.yml`.
- Node 22 LTS, to run Pagefind, scripts/build-agent-markdown.mjs, and the esbuild minify
  step. build-agent-markdown.mjs imports nothing beyond node:fs and node:path, so there is
  still no package.json and no npm dependency tree to carry. Bumped from 18 on 2026-07-27;
  18 had passed end of life on 30 Apr 2025. 22 is also what the site is developed against
  locally, so the two now match.
- Pagefind is not pinned. The workflow runs npm install pagefind, so every build takes
  whatever npm calls latest, 1.5.2 today.
- esbuild is not pinned either: npx --yes esbuild, added 2026-07-27. It minifies
  _site/assets/scripts/*.js in place, so no HTML reference depends on it and a failure
  degrades to unminified rather than to a broken page. See _docs/javascript.md.

### Limits

GitHub warns above 50 MiB per file and blocks above 100 MiB. A published Pages site may be
no larger than 1 GB. The 10-builds-per-hour cap does not apply to us, since we build through
our own Actions workflow.

## Repo and domain

The repo is brajeshwar/brajeshwar.github.io, a user site. Git URL is
git@github.com:brajeshwar/brajeshwar.github.io.git.

The custom domain comes from the committed CNAME file, which lands in the published output.
That file, not the repo name, is what makes Pages serve at brajeshwar.com. _config.yml is
already domain-based: url: https://brajeshwar.com, baseurl: ''.

### Decision: do not rename the repo to brajeshwar.com (2026-07-05)

It would keep working, since the CNAME overrides the repo name and base_path stays empty,
but renaming turns a user site into a project site. That makes root-serving depend on the
custom domain, where a user-site repo serves at root unconditionally; it can reset the Pages
custom-domain setting on rename (self-heals on the next deploy via CNAME, but check
Settings → Pages); and it needs a local git remote set-url. A cosmetic gain for a slightly
less sturdy setup. Keep brajeshwar.github.io.

## Cloudflare: DNS and CDN

Gray cloud (DNS-only) is name resolution alone; traffic goes straight to GitHub Pages,
which has its own Fastly CDN. Orange cloud (proxied) puts Cloudflare's edge in front, giving
CDN, caching, WAF, analytics, and Workers.

The proxy earns its place mainly through Workers, since the roadmap has edge-redirect work
(see [`todo.md`](todo.md)): docs.brajeshwar.com → archive.oinam.com, migrating the Jekyll
redirects, the cdn.oinam.com migration, the 404 next-steps. The CDN speed gain alone is
marginal; the site is tiny and already CDN-backed.

Setup gotcha: SSL mode must be Full, not Flexible, or you get redirect loops. GitHub Pages
must issue its Let's Encrypt cert first. The reliable order is gray-cloud DNS, wait for
Pages to show the cert and enable "Enforce HTTPS", then flip to orange-cloud with SSL =
Full.

### Decision: stay on Full (strict), do not go back to Flexible (2026-10-03)

Brajeshwar asked whether to revert to Flexible "and be done with it". No — Full (strict) is
already the simple setting, and Flexible is the one that compromises the site. Measured that
day:

- **Flexible would break the site outright.** It makes Cloudflare fetch the origin over plain
  HTTP, and GitHub Pages answers HTTP with a `301` to HTTPS ("Enforce HTTPS" is on —
  `curl -sSI --resolve brajeshwar.com:80:185.199.108.153 http://brajeshwar.com/`). Cloudflare
  follows that back to itself: a redirect loop.
- **Even without the loop, Flexible is the insecure mode.** The Cloudflare-to-GitHub leg
  travels unencrypted while the reader's padlock says otherwise.
- **Full (strict) costs nothing here.** The origin holds a real, publicly trusted
  certificate — `CN=brajeshwar.com`, Let's Encrypt, valid to 2026-12-31, renewed by GitHub on
  2026-10-02 *while proxied* — so strict validation has something genuine to check.

The one thing strict mode adds is a failure mode: if GitHub ever fails to renew, Cloudflare
returns a `526` instead of quietly serving over a stale certificate. That is the correct
behaviour, and the check is one line:
`echo | openssl s_client -connect 185.199.108.153:443 -servername brajeshwar.com 2>/dev/null | openssl x509 -noout -dates`.
If it ever lapses, fix the renewal (gray-cloud briefly, let Pages re-issue) rather than
dropping to Full or Flexible.

[WARNING] **Any future Worker or redirect rule must let `/.well-known/acme-challenge/*` through
untouched.** That path is how Let's Encrypt validates GitHub's renewal through the proxy; so
must Bot Fight Mode and any WAF rule. Expect the next renewal around early December 2026.

### Email: the domain sends and receives none (2026-10-03)

`brajeshwar.com` has no mailbox, so DNS says so on every channel. Verified against
`ed.ns.cloudflare.com` and `1.1.1.1`:

| Record | Value | Effect |
|---|---|---|
| `@` TXT | `v=spf1 -all` | no server may send as the domain (added 2026-10-03) |
| `*._domainkey` TXT | `v=DKIM1; p=` | every DKIM key revoked |
| `_dmarc` TXT | `p=reject; sp=reject; adkim=s; aspf=s` | reject failures, subdomains too |
| MX | none | receives nothing |

The DMARC reports go to a `cloudflare.net` address — Cloudflare's own lockdown for a
non-sending domain. **If the domain ever sends mail, all three TXT records change first**,
or every message is rejected. The `openai-domain-verification` TXT was removed the same day;
`google-site-verification` remains.

### cv.brajeshwar.com → /cv/ is a Redirect Rule, not a DNS record (2026-11-06)

**Decision, same day: not doing it.** He will remove the links himself and let the subdomain
die out — *"This is not that important and I have to send it manually anyways."* No
redirect is planned. The steps below stay only in case that changes.

DNS only resolves a name to an address; it cannot send a browser to a URL. The redirect
has to be an HTTP `301` from Cloudflare's edge, and the edge only sees requests for a
**proxied** (orange-cloud) record. So it takes two things: a proxied record with nothing
behind it, and a rule.

On 2026-11-06 `cv.brajeshwar.com` was proxied and still answering `200` with its own copy of
the CV. The headers (`access-control-allow-origin: *`,
`cache-control: public, max-age=0, must-revalidate`, no GitHub headers) look like a
**Cloudflare Pages** custom domain. If so, remove it from the Pages project first
(Workers & Pages → project → Custom domains), or Pages keeps answering.

1. **DNS → Records:** `cv` as `AAAA` → `100::`, **Proxied**. `100::` is the
   discard-only address Cloudflare documents for exactly this — a hostname that exists only
   for edge rules. It replaces whatever `cv` pointed at before.
2. **Rules → Redirect Rules → Create rule:** custom filter, *Hostname equals
   `cv.brajeshwar.com`*. Then *URL redirect*, type **Static**, URL
   `https://brajeshwar.com/cv/`, status **301**, *Preserve query string* off. Static sends
   every old path to the one page, which is right for a site that was a single CV.
3. **SSL:** nothing to do. Universal SSL already covers first-level subdomains.
4. **Check:** `curl -sI https://cv.brajeshwar.com/` should give `301` and
   `location: https://brajeshwar.com/cv/`.

A `301` is cached by browsers for a long time. To test without that, create the rule as
`302`, confirm it with curl, then switch it to `301`.

## Analytics: Cloudflare's, and nothing in the templates

Measurement is Cloudflare's, in two parts, and neither is in this repository.

- **Edge analytics** count requests at Cloudflare's edge. There is no markup and nothing a
  reader can block, so trust these for counts.
- **Web Analytics** is switched on for the brajeshwar.com domain, so Cloudflare inserts one
  beacon (`static.cloudflareinsights.com`) into every page on the way out. It does so for real
  browsers only: a curl never sees it, a browser always does (checked 2026-11-28, one beacon per
  page, this domain's own). [WARNING] Add no analytics snippet to the templates; a second copy
  would count every visit twice.

The beacon has limits. It is a separate host, so it costs a reader a DNS lookup and a TLS
handshake, and that host is on the common tracker blocklists, so it misses exactly the readers
most likely to visit.

A self-hosted Umami beacon ran here until 2026-07-31 and was removed for good that day: *"Remove
oinam.net analytics. We will stick to Cloudflare."* If per-visit data is ever wanted, proxy a
self-hosted beacon through this domain (a path such as `/js/script.js` passed through by
Cloudflare) rather than add an origin; it is in [`todo.md`](todo.md).

## Cache headers we actually get (measured 2026-07-27)

There is no `_headers` file in the repo. GitHub Pages sends `max-age=600`; the year on
assets is Cloudflare's zone-wide Browser Cache TTL (Caching → Configuration), which rewrites
the header on anything Cloudflare caches. This is what the edge returns, and it drove the
decision to externalise the CSS:

| Path | `Cache-Control` | Effect |
|---|---|---|
| `/assets/*` (css, js, fonts) | `max-age=31536000` | **one year**, gzipped |
| HTML pages | `max-age=600` | 10 minutes |

    $ curl -sSI https://brajeshwar.com/assets/print.css
    cache-control: max-age=31536000
    content-encoding: gzip

[WARNING] **A year means no re-request and no revalidation.** The browser does not ask; it uses
its copy. Any asset we ship under a stable filename is therefore unreachable to a returning
reader for up to a year, and that was quietly true of every JavaScript fix since the move to
this host.

`scripts/hash-assets.mjs` is the answer. It renames assets to `<name>.<hash>.ext` after the
build and rewrites every reference, so changed bytes always arrive at a new URL, which is
the one thing a cache cannot satisfy. It runs in the Actions deploy, after the esbuild
minify step (hashing before minifying would describe bytes we do not ship). A build that
skips it stays on the unhashed paths and is internally consistent; see the backup note
below.

It covers fonts too, in two passes (2026-07-27). CSS references fonts and HTML references
CSS, so the leaves are hashed first: fonts, then the font URLs inside the built stylesheets
are rewritten, and only then is the CSS hashed, so that a stylesheet's hash covers its own
font URLs. Hashing them in one pass would have produced a CSS hash describing content about
to change. Fonts nothing references are left alone rather than renamed to a URL nobody
links to.

### Why a hash and not `?v=<published-date>`

Brajeshwar asked, 2026-07-27. Same goal, and the query string is the older technique, but it
loses twice over.

First, a date busts when nothing changed. This site rebuilds on a daily cron, so
`?v=2026-07-28` would hand every returning reader a new URL every day and re-download
byte-identical CSS ~365 times a year — worse than no busting at all, which at least serves
from cache. A content hash changes only when the bytes change: a handful of times a year.
The date answers *"when did we build"*; the question is *"did this file change"*.

Second, some caches ignore query strings. A hashed filename is a genuinely different
resource to every cache, proxy, and browser there is. A query string is a hint
intermediaries may disregard, and Cloudflare ships a cache level, *Ignore Query String*,
that does exactly that. The bust would silently stop working and nothing would look wrong.

So: leave the browser TTL at a year. A shorter TTL (a month, say) is what you choose when
filenames are stable and you are hedging against staleness. Hashing removes the staleness,
so shortening it only makes returning readers re-fetch identical files more often for no
benefit. `max-age=31536000` on an immutable URL is the standard pairing. The knob, if it is
ever wanted, is Cloudflare → Caching → Configuration → Browser Cache TTL.

### Pages are cached at the edge (2026-11-21)

Until this date Cloudflare cached only static files, so every page view and every crawl
went through to GitHub Pages (`cf-cache-status: DYNAMIC`, 11% of requests cached). One
Cache Rule, *Cache pages at the edge*, now makes pages eligible:

    (http.host eq "brajeshwar.com"
     and not starts_with(http.request.uri.path, "/.well-known/")
     and (ends_with(http.request.uri.path, "/") or ends_with(http.request.uri.path, ".html")
          or ends_with(http.request.uri.path, ".xml") or ends_with(http.request.uri.path, ".md")))

with **Browser TTL: Respect origin TTL**. The edge keeps each page for GitHub's 10 minutes,
so a deploy is live everywhere within 10 minutes, as before.

[WARNING] **The Browser TTL setting is not optional.** Without it, the zone's one-year
Browser Cache TTL applies to anything the rule makes cacheable, and pages went out as
`max-age=31536000` for the few minutes it took to notice. A reader's browser would then
never ask for a newer page. The rule matches page-like paths only, so `/assets/` keeps its
year.

`/.well-known/` stays out, so GitHub's certificate renewal reaches the origin untouched
(see Full (strict) above). Check after any change to the rule:

    curl -sI https://brajeshwar.com/ | grep -iE 'cache-control|cf-cache-status'
    # cache-control: max-age=600, cf-cache-status: HIT on the second request

### AI crawlers: search yes, training no (2026-11-21)

A custom security rule, *Block AI Scrapers and Crawlers rule*, blocks
`cf.verified_bot_category eq "AI Crawler"`: the bots that gather training data, such as
GPTBot and ClaudeBot. Search and answer bots (OAI-SearchBot, PerplexityBot,
Claude-SearchBot, Googlebot, Bingbot) are in other categories and get through, so the site
can still be found and cited in AI answers. The rule is the decision; the "AI Crawler and
Agent access policies" page, which shows everything allowed, does not override it.

`robots.txt` says the same in words, with a `Content-Signal` line
([contentsignals.org](https://contentsignals.org)): `search=yes, ai-input=yes, ai-train=no`.
Crawler Hints (Caching → Configuration) is on, which pings IndexNow (Bing, Yandex) when a
cached page changes. Bing's index feeds ChatGPT search and Copilot.

Left as they are: Bot Fight Mode is on, and Markdown for Agents needs the Pro plan; the
site already serves its own `.md` copy of every page ([`agents.md`](agents.md)).

Conditional requests still work when they are reached: an `If-None-Match` against the weak
ETag returns `304` with zero bytes. That is the fallback, not the mechanism.

## Cloudflare Pages: the backup build (2026-07-26)

This reverses the 2026-07-05 decision, which was to keep Cloudflare Pages dormant on the
grounds that a second host is redundant. The point now is insurance rather than speed: if
the Actions pipeline or Pages itself breaks, a second builder that already produces a
working _site is worth the small setup cost.

The settings are all dashboard-side:

- Build command: `bundle exec jekyll build && node scripts/build-agent-markdown.mjs && npx
  pagefind --site _site` — three of the four steps `make build` and CI run.
  [WARNING] It does **not** include the esbuild minify step (added to CI 2026-07-27), and that is
  deliberate: the step rewrites files in place and changes no HTML reference, so the backup
  simply serves unminified JavaScript and works identically. Add
  `&& npx --yes esbuild _site/assets/scripts/*.js --minify --outdir=_site/assets/scripts --allow-overwrite`
  before the pagefind step if you ever want parity. Leave off the --baseurl flag; baseurl
  is already '' in _config.yml.
- Output directory: _site
- Environment: JEKYLL_ENV = production, for parity with the Actions build.

The build command needs no `bundle install` in front of it. Pages reads the Gemfile and
runs it automatically before the command, which is why the Gemfile and Gemfile.lock must
stay committed. (SKIP_DEPENDENCY_INSTALL=1 turns that off, which we do not want.)

Decided 2026-07-26: let Cloudflare use its own defaults, and pin nothing at our end. The v3
build image ships Ruby 3.4.4 and Node 22.16.0, and the backup runs on those. We
deliberately do not add a .ruby-version or .nvmrc to the repo root, and do not set
RUBY_VERSION or NODE_VERSION in the dashboard. If a default moves and the build breaks, we
fix it then; a standby is not worth the maintenance of a second set of version pins that
would also leak into local dev and into the Actions build. (Override files exist if we ever
change our mind; the v2 image, Ruby 3.2.2 / Node 18.17.1, is deprecated on 23 Feb 2027, so
stay on v3.)

### [WARNING] Correction, 2026-08-09 — the paragraph above describes a repo that does not exist

The decision stands. **Two of the facts it rests on are wrong**, and they are kept above
rather than edited away because the reasoning is worth reading — but do not act on them.

**1. `.ruby-version` is in the repo, and always was.** The line *"we deliberately do not add
a .ruby-version or .nvmrc to the repo root"* was false the day it was written (2026-07-28):
`.ruby-version` has been tracked, containing `3.3.5`, since 2025-06-28, and it is not
gitignored. Verify in one command — `git ls-files .ruby-version`.

[WARNING] **So Cloudflare very probably reads it.** Pages honours `.ruby-version` from the repo it
clones, which means the backup is building on **3.3.5**, not on v3's 3.4.4. The paragraph's
own caveat — *"override files exist if we ever change our mind"* — is exactly what is
happening; nobody noticed one was already there. `.nvmrc` genuinely is absent, so the Node
half of the claim holds.

[WARNING] **And that kills the "feature".** The replaced text argued that Actions and Cloudflare
running different Rubies gave early warning that an upgrade would be safe. **There is no
staggering and no early warning** — both builders are on 3.3.5, and the backup being green
says nothing about a newer Ruby. Anyone reaching for it as evidence for a version bump is
reaching for something that does not exist.

**The one line that settles it** is in the Cloudflare Pages build log, which prints the Ruby
it installs. That has not been checked; until it is, treat "the backup runs on 3.4.4" as
unverified and probably false.

**2. The repo does record why 3.3.5 was picked.** The replaced text said *"nothing in the
repo records why it was really picked."* It does: commit `f96455cc`, *"Cloudflare is not
happy with the latest Ruby version"*, reverting 3.4.4 the same day it was tried. The full
trace is under **GitHub → Versions** above.

The conclusion there survives intact, though: it is **not a standing Cloudflare
requirement**. The v2 image of the time shipped Ruby 3.2.2 and could not supply 3.4.4 — an
image limitation that v3 does not have.

[WARNING] **Consequence for any future bump: `.ruby-version` and the workflow pin are NOT
interchangeable.** Editing `.ruby-version` moves local dev *and* the Cloudflare backup at
once; editing the workflow moves production alone. Move the workflow first, so the standby
stays on the old Ruby and is worth something if the new one breaks. And check
`git diff Gemfile.lock` afterwards — the lock has no `RUBY VERSION` block today, and a
newer bundler writing one would pin Cloudflare too, which is the very thing the 2026-07-26
decision set out to avoid.

Things to keep straight:

- Do not point brajeshwar.com at the Cloudflare Pages project. It serves at its
  project.pages.dev address, and the custom domain stays on GitHub Pages. Promoting the
  backup should be a deliberate DNS move, never the default.
- The CNAME file is a GitHub Pages mechanism. Cloudflare Pages ignores it, which is
  harmless.
- On the standby, the feed, the sitemap, and the absolute-URL head tags still say
  brajeshwar.com, because _config.yml sets url to production. That is correct, and correct
  again the moment the backup is promoted — but it means the pages.dev build verifies that
  the site still *builds*, not that it serves as an independent site. Don't read those
  links as a bug.
- Cloudflare now steers new projects to Workers static assets rather than Pages. Pages is
  not being retired and existing projects stay supported, but it is in maintenance and new
  features land on Workers first. Fine for a backup; revisit if it ever becomes primary.

## Decision: GitHub Pages stays the host, for now (2026-11-20)

Weighed: letting Cloudflare serve the site itself, with GitHub kept only for the code. Since
Cloudflare already runs the DNS and the CDN, and already builds the site as a standby, the
move would mean Cloudflare serving the files instead of fetching them from GitHub Pages.

What the move would gain:

- **Real redirects and headers.** A `_redirects` file gives true 301s in place of the
  meta-refresh stubs in `_redirect/`, and a `_headers` file puts caching and security headers
  under our control. Today GitHub decides the headers (see the cache table above).
- **One hop fewer.** The edge serves the files instead of fetching them from the origin, and
  each deploy replaces the cache at once.
- **A preview URL** for every branch or pull request.
- **Room.** The build is about 5,850 files and 447 MB, the Pagefind index 1,585 of them
  (measured 2026-11-20). That is far under Cloudflare's 20,000-file limit and well within GitHub
  Pages' 1 GB guideline, but Cloudflare sets no bandwidth guideline to watch.

What it would cost:

- **Cloudflare's own build is the weak link.** Its image is why Ruby is pinned to 3.3.5 (see
  Versions above), it has no schedule, and the daily rebuild is what publishes future-dated
  posts. It would also deploy without the test suite in front of it.
- **One vendor for everything.** DNS, CDN, and hosting would all be Cloudflare's. GitHub Pages
  is the independent fallback today.
- **Pages is in maintenance.** Cloudflare steers new projects to Workers static assets, so a
  move to Pages now could mean another move later.
- **The gain is modest.** The site is small, works, and already caches well.

The call: stay. The setup works, and none of the gains is needed yet.

**If it is revisited, the way to move** is to keep the build in GitHub Actions, with its test
gate, its daily cron, and its Ruby version, and change only the last step: upload `_site` to
Workers static assets with `wrangler` in place of `deploy-pages`. Cloudflare's own build
would then retire, and GitHub Pages could stay switched on as the fallback, a DNS change away.

**A larger change may come first.** He may move off Jekyll altogether, to something Cloudflare
builds and serves end to end, with the content kept as it is (Markdown, data files, and
images) and the HTML made by the platform. Nothing is chosen. When that day comes, it carries
the same rules as now: every URL kept (guardrail 2), and the site whole without JavaScript.

## Guardrail: don't publish dev files (fixed 2026-07-05)

_config.yml `exclude:` replaces Jekyll's default excludes, so it must re-list the important
ones. Publishing was leaking /CLAUDE/, /Makefile, /scripts/…, which are now excluded
(CLAUDE.md, Makefile, scripts, plus node_modules, vendor). Do not exclude
agents-manifest.json: Jekyll must render it for build-agent-markdown.mjs, which deletes it
before deploy. Re-check _site/ for stray dev files after touching exclude or adding
root-level tooling.
