// Browser checks — real Chrome against the built site. See _docs/testing.md.

import { test, expect } from '@playwright/test';

// A post with footnotes (sidenotes), a post without, and the pages that run a
// script of their own.
const POST_WITH_NOTES = '/2026/10x-is-easier-than-2x/';
const PAGES = [
  '/',
  POST_WITH_NOTES,
  '/about/',
  '/archives/',
  '/books/',
  '/cv/',
  '/search/',
  '/random/',
  '/404.html',
];

// Off-site requests are cut, so a slow host can't fail the build. The home
// page's album photos come from another server; once, it stalled the page's
// load event past the 30s timeout. Nothing tested here needs an outside host.
test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, (route) => route.abort());
});

// ---- The theme: no flash, whatever the OS says (2026-11-15) -------------

// [OS scheme, saved mode, expected color-scheme on <html>, expected dark page]
const MATRIX = [
  ['light', 'dark', 'dark', true],
  ['dark', 'light', 'light', false],
  ['light', null, 'light dark', false],
  ['dark', null, 'light dark', true],
];

for (const [os, saved, scheme, dark] of MATRIX) {
  test(`theme: OS ${os}, saved ${saved ?? 'auto'} → ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: os });
    if (saved) await page.addInitScript((m) => localStorage.setItem('theme', m), saved);
    await page.goto('/');
    // The browser canvas, which is what shows between pages, follows the
    // used color-scheme — so that and the meta are the flash, not the body.
    const got = await page.evaluate(() => ({
      scheme: getComputedStyle(document.documentElement).colorScheme,
      meta: document.querySelector('meta[name=color-scheme]').content,
    }));
    expect(got.scheme).toBe(scheme);
    expect(got.meta).toBe(saved ?? 'light dark');
    expect(await isDark(page)).toBe(dark);
  });
}

test('theme: the toggle flips the mode and pins color-scheme at once', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Dark mode' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
    'dark'
  );
  // body fades its background over 500ms (base.scss), so poll for the end.
  await expect.poll(() => isDark(page)).toBe(true);
  await page.goto(POST_WITH_NOTES);
  expect(await isDark(page)).toBe(true);
});

test('theme: three presses go dark, light, and back to the system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Dark mode' });
  const saved = () => page.evaluate(() => localStorage.getItem('theme'));
  await toggle.click();
  expect(await saved()).toBe('dark');
  await expect(toggle).toHaveAttribute('title', 'Switch to light');
  await toggle.click();
  expect(await saved()).toBe('light');
  await expect(toggle).toHaveAttribute('title', 'Follow the system');
  await toggle.click();
  expect(await saved()).toBe(null);
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('auto');
  // Following the system again: it goes dark when the system does.
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => isDark(page)).toBe(true);
});

test('theme: a pull down flips the mode, a drag sideways does not', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  const knob = await page.getByRole('button', { name: 'Dark mode' }).boundingBox();
  const x = knob.x + knob.width / 2;
  const y = knob.y + knob.height / 2;
  const drag = async (dx, dy) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 5 });
    await page.mouse.up();
  };

  await drag(0, 30);
  await expect(html).toHaveAttribute('data-theme', 'dark');
  // The click the browser sends after the pull must not flip it back.
  await page.waitForTimeout(100);
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await drag(40, 0);
  await page.waitForTimeout(100);
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('theme: settings from the old appearance panel are cleared', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      ['palette', 'font', 'textsize', 'accent'].forEach((k) => localStorage.setItem(k, 'x'));
    }
  });
  await page.goto('/');
  const left = await page.evaluate(() =>
    ['palette', 'font', 'textsize', 'accent'].filter((k) => localStorage.getItem(k) !== null)
  );
  expect(left).toEqual([]);
});

// ---- JavaScript on: nothing throws ---------------------------------------

for (const path of PAGES) {
  test(`no script errors on ${path}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(path, { waitUntil: 'load' });
    // /random/ navigates away on purpose; anything else should just sit there.
    if (path !== '/random/') await page.waitForTimeout(200);
    // Script errors only. A missing image is the browser reporting a failed
    // load, which belongs to the page's content, not to its scripts.
    expect(errors.filter((e) => !e.startsWith('Failed to load resource'))).toEqual([]);
  });
}

test('the logo keeps its size before the stylesheet arrives', async ({ page }) => {
  // Safari can paint before a slow stylesheet lands. The logo SVG once said
  // width="100%", and in that moment it filled the page (2026-11-15).
  await page.route('**/*.css', (route) => route.abort());
  await page.goto('/');
  const box = await page.locator('.logo__img').boundingBox();
  expect(box.width).toBeLessThanOrEqual(40);
});

for (const width of [390, 768, 1280]) {
  test(`a jump lands clear of the bar, which stays, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll to wait out
    for (const [path, id] of [
      ['/film/', 'm'],
      ['/film/', 'tv'],
      ['/books/', 'm'],
    ]) {
      await page.goto(path);
      await page.locator(`.jump-nav a[href="#${id}"]`).click();
      await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
      const bar = await page.locator('.jump-strip').boundingBox();
      const heading = await page.locator(`[id="${id}"]`).boundingBox();
      expect(Math.round(bar.y), path).toBe(-1); // its top line is past the edge
      expect(heading.y, `${path}#${id}`).toBeGreaterThanOrEqual(bar.y + bar.height);
    }
  });
}

test('a click on an anchor glides, lands, and sets the address', async ({ page }) => {
  await page.goto('/archives/');
  await page.locator('.jump-nav a[href="#2015"]').click();
  await expect(page).toHaveURL(/#2015$/); // set on landing
  const year = page.locator('[id="2015"]');
  await expect(year).toBeInViewport();
  expect(await year.evaluate((el) => el.matches(':target'))).toBe(true);
  const bar = await page.locator('.jump-strip').boundingBox();
  await expect.poll(async () => (await year.boundingBox()).y).toBeLessThan(bar.height + 40);
  expect((await year.boundingBox()).y).toBeGreaterThanOrEqual(bar.height);

  await page.goBack();
  await expect(page).toHaveURL(/\/archives\/$/);
});

test('reduced motion jumps at once, unless the address asks for the glide', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The address changes at once on a jump, and only on landing for a glide.
  const click = () =>
    page.locator('.jump-nav a[href="#2015"]').evaluate((a) => {
      a.click();
      return location.hash;
    });
  await page.goto('/archives/');
  expect(await click()).toBe('#2015');
  await page.goto('/archives/?motion=on');
  expect(await click()).toBe('');
  await expect(page).toHaveURL(/motion=on#2015$/);
  await expect(page.locator('[id="2015"]')).toBeInViewport();
});

test('a glide stops when the reader takes over', async ({ page }) => {
  await page.goto('/archives/');
  // The wheel turns on the glide's first step, wherever that is.
  await page.evaluate(() =>
    addEventListener('scroll', () => dispatchEvent(new WheelEvent('wheel')), { once: true })
  );
  await page.locator('.jump-nav a[href="#2001"]').click();
  await page.waitForTimeout(1200); // longer than the longest glide
  await expect(page.locator('[id="2001"]')).not.toBeInViewport();
  await expect(page).toHaveURL(/\/archives\/$/);
});

test('footnotes become sidenotes on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(POST_WITH_NOTES);
  await expect(page.locator('.sidenote').first()).toBeVisible();
});

// Two long notes near the end of a short post once ran over the footer.
test('sidenotes end above the footer on a short post', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/2025/ai-2027/');
  const last = page.locator('.sidenote').last();
  await expect(last).toBeVisible();
  const note = await last.boundingBox();
  const main = await page.locator('main').boundingBox();
  expect(note.y + note.height).toBeLessThanOrEqual(main.y + main.height);
});

// ---- Keyboard shortcuts (2026-11-15) -------------------------------------

test('keys: ? opens the list, fetched only then, and Escape closes it', async ({ page }) => {
  const fetched = [];
  page.on('request', (r) => r.url().includes('keys-help') && fetched.push(r.url()));
  await page.goto(POST_WITH_NOTES);
  expect(fetched).toEqual([]);

  await page.keyboard.press('?');
  const list = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(list).toBeVisible();
  expect(fetched.length).toBe(1);

  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();

  // A click outside closes it too; one on the panel itself does not.
  await page.keyboard.press('?');
  await list.click({ position: { x: 4, y: 4 } });
  await expect(list).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(list).toBeHidden();
});

test('keys: d and a walk the articles, and h goes home', async ({ page }) => {
  await page.goto(POST_WITH_NOTES);
  const next = await page.locator('.post-nav__next').getAttribute('href');
  // Each key waits for the page before it: the URL changes as soon as a
  // navigation commits, before keys.js has run on the new page, and a key
  // pressed then is lost.
  await page.keyboard.press('d');
  await expect(page).toHaveURL(new RegExp(next + '$'));
  await page.waitForLoadState('domcontentloaded');

  const prev = await page.locator('.post-nav__prev').getAttribute('href');
  await page.keyboard.press('a');
  await expect(page).toHaveURL(new RegExp(prev + '$'));
  await page.waitForLoadState('domcontentloaded');

  // Not /\/$/: every page here ends in a slash, so that matched the article
  // it was leaving.
  await page.keyboard.press('h');
  await expect.poll(() => new URL(page.url()).pathname).toBe('/');
});

test('keys: Shift+G goes to the end, g g to the top, and t turns the mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(POST_WITH_NOTES);
  const y = () => page.evaluate(() => window.scrollY);

  await page.keyboard.press('Shift+G');
  await expect.poll(y).toBeGreaterThan(500);

  await page.keyboard.press('g');
  await page.keyboard.press('g');
  await expect.poll(y).toBe(0);

  await page.keyboard.press('t');
  await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('keys: a letter typed into search stays a letter', async ({ page }) => {
  await page.goto(POST_WITH_NOTES);
  await page.keyboard.press('/');
  await page.keyboard.type('hard');
  expect(new URL(page.url()).pathname).toBe(POST_WITH_NOTES);
});

test('keys: switched off, the letters do nothing and ? still answers', async ({ page }) => {
  await page.goto(POST_WITH_NOTES);
  await page.keyboard.press('?');
  await page.getByRole('button', { name: 'Turn off' }).click();
  await page.keyboard.press('Escape');

  await page.reload();
  await page.keyboard.press('h');
  await page.waitForTimeout(300);
  expect(new URL(page.url()).pathname).toBe(POST_WITH_NOTES);

  await page.keyboard.press('?');
  await expect(page.getByRole('button', { name: 'Turn on' })).toBeVisible();
});

// ---- /misc/london-southbank/: the model, or the picture ------------------

const WALK = '/misc/london-southbank/';

test('the walk settles as the model or the picture, with no errors', async ({ page }) => {
  // Not every Chrome has WebGL2 (CI's may not). Either end is right; hanging
  // between them, or throwing on the way, is not.
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(WALK);
  const stage = page.locator('.stage');
  await expect(stage).toHaveClass(/is-live|is-still/, { timeout: 20000 });
  if (await stage.evaluate((el) => el.classList.contains('is-live'))) {
    await page.getByRole('button', { name: 'Next stop' }).click();
    await expect(page.locator('#waterloo')).toHaveClass(/is-active/);
    await expect(page.locator('.caption')).toContainText('Waterloo Station');
    // Flying in, the landmarks round the stop are named.
    await expect(page.locator('.place.is-near').first()).toBeVisible({ timeout: 10000 });
  }
  expect(errors.filter((e) => !e.startsWith('Failed to load resource'))).toEqual([]);
});

test('the walk is night by the clock, and its hours turn it over', async ({ page }) => {
  // Ten at night on a system that asks for light: the clock decides.
  await page.clock.setFixedTime(new Date(2026, 10, 15, 22, 0));
  await page.goto(WALK);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  const stage = page.locator('.stage');
  await expect(stage).toHaveClass(/is-live|is-still/, { timeout: 20000 });
  // The button comes with the model; a still picture has none.
  if (!(await stage.evaluate((el) => el.classList.contains('is-live')))) return;
  await page.getByRole('button', { name: 'Time of day' }).click();
  const hour = page.getByRole('slider', { name: 'Hour' });
  await expect(hour).toBeVisible();
  await hour.fill('780');
  await expect(html).toHaveAttribute('data-theme', 'light');
  // The hour holds for the visit, and Now goes back to the clock.
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(stage).toHaveClass(/is-live/, { timeout: 20000 });
  await page.getByRole('button', { name: 'Time of day' }).click();
  await page.getByRole('button', { name: 'Now' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('the walk is day at noon, even on a system that asks for dark', async ({ page }) => {
  // It stands on its own: neither the system's theme nor the site's decides.
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.clock.setFixedTime(new Date(2026, 10, 15, 12, 0));
  await page.goto(WALK);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

// ---- /misc/dubai-marina/: the same, on Dubai's clock ---------------------

const MARINA = '/misc/dubai-marina/';

test('the Marina settles as the model or the picture, with no errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(MARINA);
  const stage = page.locator('.stage');
  await expect(stage).toHaveClass(/is-live|is-still/, { timeout: 20000 });
  if (await stage.evaluate((el) => el.classList.contains('is-live'))) {
    await page.getByRole('button', { name: 'Next stop' }).click();
    await expect(page.locator('#the-beach')).toHaveClass(/is-active/);
  }
  expect(errors.filter((e) => !e.startsWith('Failed to load resource'))).toEqual([]);
});

test('a Marina walk chosen is the one the list shows and the model draws', async ({ page }) => {
  await page.goto(MARINA);
  const stage = page.locator('.stage');
  await expect(stage).toHaveClass(/is-live|is-still/, { timeout: 20000 });
  await page.locator('.walks a[data-walk="far-end"]').click();
  await expect(page.locator('#walk-far-end')).toBeVisible();
  await expect(page.locator('#walk-mine')).toBeHidden();
  await expect(page.locator('.walks a[data-walk="far-end"]')).toHaveAttribute(
    'aria-current',
    'true'
  );
  if (await stage.evaluate((el) => el.classList.contains('is-live'))) {
    await expect(page.locator('.pin[data-walk="mine"]').first()).toBeHidden();
    await page.getByRole('button', { name: 'Next stop' }).click();
    await expect(page.locator('#far-mall')).toHaveClass(/is-active/);
  }
});

test('a link to a stop on another Marina walk opens that walk', async ({ page }) => {
  await page.goto(MARINA + '#blue-wharf');
  await expect(page.locator('#walk-bluewaters')).toBeVisible();
  await expect(page.locator('#walk-mine')).toBeHidden();
});

test('the Marina keeps Dubai’s hours, wherever the reader is', async ({ page }) => {
  // Instants, not local times, so the runner's own zone cannot matter:
  // 18:00 UTC is ten at night in Dubai, and 08:00 UTC is noon there.
  await page.clock.setFixedTime(new Date('2026-11-15T18:00:00Z'));
  await page.goto(MARINA);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.clock.setFixedTime(new Date('2026-11-15T08:00:00Z'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('flying the walk brings out its speeds, and they go when it stops', async ({ page }) => {
  await page.goto(WALK);
  const stage = page.locator('.stage');
  await expect(stage).toHaveClass(/is-live|is-still/, { timeout: 20000 });
  if (!(await stage.evaluate((el) => el.classList.contains('is-live')))) return;
  const speeds = page.locator('.speeds');
  await expect(speeds).toBeHidden();
  await page.getByRole('button', { name: 'Fly the walk' }).click();
  await expect(speeds).toBeVisible();
  /* Mid-flight the clicks are dispatched, not performed. A real click
     first waits for the button to hold still over consecutive frames, and
     on CI, with no GPU, every frame of a flight is long enough that the
     wait ran out (2026-11-15, twice). What is tested is what the buttons
     do, not that a pointer can reach them. */
  // Choosing a speed changes the flight; it does not end it.
  const twice = page.getByRole('button', { name: '2×', exact: true });
  await twice.dispatchEvent('click');
  await expect(twice).toHaveAttribute('aria-pressed', 'true');
  const pause = page.getByRole('button', { name: 'Pause' });
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await pause.dispatchEvent('click');
  await expect(speeds).toBeHidden();
});

test('the walk is day at noon', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 15, 12, 0));
  await page.goto(WALK);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the walk without WebGL is the picture, its pins and no dead control', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(WALK);
  await expect(page.locator('.stage')).toHaveClass(/is-still/);
  await expectStill(page);
});

// The walk with no model: the picture has loaded, every pin shows and leads
// to a stop in the list, and no button is on show that could do nothing.
async function expectStill(page) {
  const picture = page.locator('.stage img');
  await expect(picture).toBeVisible();
  await expect
    .poll(() => picture.evaluate((img) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  const pins = await page.locator('.stage .pin').all();
  expect(pins.length).toBeGreaterThan(10);
  for (const pin of pins) {
    await expect(pin).toBeVisible();
    await expect(page.locator(await pin.getAttribute('href'))).toBeVisible();
  }
  const buttons = await page
    .locator('button')
    .evaluateAll((bs) => bs.filter((b) => b.checkVisibility()).length);
  expect(buttons).toBe(0);
}

// ---- /misc/jj/: the lesson, one step at a time --------------------------

const JJ = '/misc/jj/';

test('the jj lesson steps to its end and back, with no errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(JJ);
  await expect(page.locator('#title')).toHaveText('A repository, standing up');
  const count = page.locator('#count');
  const last = Number((await count.textContent()).split('/')[1]);
  for (let i = 1; i < last; i++) await page.keyboard.press('ArrowRight');
  await expect(count).toHaveText(`${last} / ${last}`);
  // The end is the end: Next stops there, and so do the keys.
  await expect(page.locator('#next')).toBeDisabled();
  await page.keyboard.press('ArrowRight');
  await expect(count).toHaveText(`${last} / ${last}`);
  for (let i = 1; i < last; i++) await page.keyboard.press('ArrowLeft');
  await expect(count).toHaveText(`1 / ${last}`);
  await expect(page.locator('#back')).toBeDisabled();
  // The step is in the address, so a link can open the lesson part way.
  await page.goto(JJ + '?k=1#13');
  await expect(count).toHaveText(`13 / ${last}`);
  // Beside it, Git's rebase has stopped, and the picture of it is drawn.
  const picture = page.locator('.panel .git-picture');
  await expect(picture).toBeVisible();
  expect(await picture.evaluate((canvas) => canvas.height)).toBeGreaterThan(100);
  expect(errors).toEqual([]);
});

test('jj goes by the clock, and remembers the button until it agrees again', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.clock.setFixedTime(new Date(2026, 10, 15, 22, 0));
  await page.goto(JJ);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Light' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  // A later visit, in a new tab, keeps the choice.
  const later = await page.context().newPage();
  await later.clock.setFixedTime(new Date(2026, 10, 16, 23, 0));
  await later.goto(JJ);
  await expect(later.locator('html')).toHaveAttribute('data-theme', 'light');
  // Choosing what the clock says forgets it, and noon is light again.
  await later.getByRole('button', { name: 'Dark' }).click();
  await later.clock.setFixedTime(new Date(2026, 10, 17, 12, 0));
  await later.reload();
  await expect(later.locator('html')).toHaveAttribute('data-theme', 'light');
  await later.clock.setFixedTime(new Date(2026, 10, 17, 22, 0));
  await later.reload();
  await expect(later.locator('html')).toHaveAttribute('data-theme', 'dark');
});

// ---- /misc/quantum-computing/: figures that answer their buttons --------

const QC = '/misc/quantum-computing/';

test('the quantum figures answer their buttons, with no errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(QC);
  // Every figure has its canvas in place of the picture.
  expect(await page.locator('[data-scene] canvas').count()).toBe(9);
  await expect(page.locator('[data-scene="hero"] .still')).toBeHidden();

  // H twice: the two paths into 1 cancel.
  const waves = page.locator('[data-scene="interference"]');
  const h = waves.getByRole('button', { name: 'H', exact: true });
  await h.click();
  await expect(waves.locator('.readout')).toContainText('(50%)');
  await h.click();
  await expect(waves.locator('.readout')).toContainText('The two paths into 1 cancelled.');

  // An entangled pair reads 00 or 11, never 01 or 10.
  const pair = page.locator('[data-scene="entangle"]');
  await pair.getByRole('button', { name: 'H on A' }).click();
  await pair.getByRole('button', { name: 'CNOT, A to B' }).click();
  await pair.getByRole('button', { name: 'Read 100 times' }).click();
  await expect(pair.locator('.readout')).toContainText('01 0, 10 0');

  // The search steps to its reading, and stops there.
  const search = page.locator('[data-scene="search"]');
  const next = search.getByRole('button', { name: 'Next step' });
  for (let i = 0; i < 6; i++) await next.click();
  await expect(next).toBeDisabled();
  await expect(search.locator('.readout')).toContainText('Read ');

  // Each hardware kind can be chosen.
  const kinds = page.locator('[data-scene="hardware"]');
  await kinds.getByRole('button', { name: 'Photons' }).click();
  await expect(kinds.getByRole('button', { name: 'Photons' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(errors).toEqual([]);
});

test('quantum computing goes by the clock, and remembers the button', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.clock.setFixedTime(new Date(2026, 11, 14, 22, 0));
  await page.goto(QC);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Light' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
  // Choosing what the clock says forgets the choice.
  await page.getByRole('button', { name: 'Dark' }).click();
  await page.clock.setFixedTime(new Date(2026, 11, 15, 12, 0));
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

// ---- JavaScript off: the site still works (guardrail 4) -----------------

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('/search/ says what to do instead', async ({ page }) => {
    // Pagefind cannot run without JS; the page's <noscript> routes to the content.
    await page.goto('/search/');
    await expect(page.getByRole('link', { name: 'every post by year' })).toBeVisible();
  });

  for (const path of PAGES.filter((p) => !['/random/', '/404.html', '/search/'].includes(p))) {
    test(`${path} renders its content`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('main')).toBeVisible();
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(200);
      await expect(page.locator('footer').first()).toBeVisible();
    });
  }

  test('no control shows that needs a script to work', async ({ page }) => {
    // Every <button> on the site is wired by JS; links are what work without it.
    // The theme toggle is hidden without JS for this reason (chrome.scss).
    for (const path of ['/', POST_WITH_NOTES, '/archives/', '/about/']) {
      await page.goto(path);
      const visible = await page
        .locator('button')
        .evaluateAll((bs) =>
          bs
            .filter((b) => b.checkVisibility())
            .map((b) => b.getAttribute('aria-label') || b.textContent.trim())
        );
      expect(visible, path).toEqual([]);
    }
  });

  test('the walk is a picture whose pins lead to the list', async ({ page }) => {
    await page.goto(WALK);
    await expectStill(page);
  });

  test('jj is the whole lesson as text, under a picture', async ({ page }) => {
    await page.goto(JJ);
    await expect(page.locator('#stage')).toBeHidden();
    const picture = page.locator('.still img');
    await expect(picture).toBeVisible();
    await expect
      .poll(() => picture.evaluate((img) => img.complete && img.naturalWidth > 0))
      .toBe(true);
    expect(await page.locator('.still .step').count()).toBeGreaterThan(20);
    await expect(page.locator('.still .step').first().locator('.terminal')).toContainText('jj log');
    await expect(page.locator('.foot')).toBeVisible();
    const buttons = await page
      .locator('button')
      .evaluateAll((bs) => bs.filter((b) => b.checkVisibility()).length);
    expect(buttons).toBe(0);
  });

  test('quantum computing is the whole explainer as text, with a picture per figure', async ({
    page,
  }) => {
    await page.goto(QC);
    const pictures = page.locator('.still img');
    expect(await pictures.count()).toBe(9);
    // Lazy pictures load as they scroll into view; the first loads at once.
    await expect
      .poll(() => pictures.first().evaluate((img) => img.complete && img.naturalWidth > 0))
      .toBe(true);
    expect(await page.locator('.chapter h2').count()).toBe(10);
    await expect(page.locator('.foot')).toBeVisible();
    const buttons = await page
      .locator('button, input')
      .evaluateAll((bs) => bs.filter((b) => b.checkVisibility()).length);
    expect(buttons).toBe(0);
  });

  test('footnotes stay real footnotes at the article foot', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(POST_WITH_NOTES);
    await expect(page.locator('.footnotes')).toBeVisible();
    await expect(page.locator('.sidenote')).toHaveCount(0);
  });

  test('auto still follows a dark OS with no script to set it', async ({ page }) => {
    // The no-flash snippet that writes data-theme="auto" is JS too, so with
    // JS off <html> has no data-theme at all (fixed 2026-11-15, themes.scss).
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    expect(await isDark(page)).toBe(true);
  });
});

// Is the page background dark? Reads the body's computed color, which may be
// oklch() — rendered to a pixel by the browser rather than parsed here.
async function isDark(page) {
  return page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d');
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
  });
}
