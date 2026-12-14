// Draws the pictures /misc/quantum-computing/ shows readers without
// JavaScript: every figure's canvas in its poster state (?poster), in light
// and in dark, saved as WebP beside the page. Run it after a scene changes:
//
//   node scripts/quantum-posters.mjs
//
// It serves the repository itself, so no build is needed, and it needs
// cwebp on the PATH. The canvases come out 960 pixels wide, which is what
// the page's <img> tags say.

import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { tmpdir } from 'node:os';

const ROOT = new URL('..', import.meta.url).pathname;
const PAGE = '/misc/quantum-computing/';
const OUT = join(ROOT, PAGE, 'posters');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp' };

// One column, 480 CSS pixels wide once the page's padding is taken off, drawn
// at twice the pixels: 960 across.
const VIEWPORT = { width: 525, height: 900 };
const RATIO = 2;

const server = createServer((request, response) => {
  let path = decodeURIComponent(request.url.split('?')[0]);
  if (path.endsWith('/')) path += 'index.html';
  const file = join(ROOT, path);
  if (!file.startsWith(ROOT) || !existsSync(file)) {
    response.writeHead(404);
    return response.end();
  }
  response.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(0);

const browser = await chromium.launch();
mkdirSync(OUT, { recursive: true });
const scratch = join(tmpdir(), 'quantum-posters');
mkdirSync(scratch, { recursive: true });

for (const theme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: RATIO });
  const url = `http://localhost:${server.address().port}${PAGE}?poster&theme=${theme}`;
  await page.goto(url);
  const figures = await page.locator('[data-scene]').all();
  for (const figure of figures) {
    // A canvas is drawn only once it is on screen.
    await figure.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const name = await figure.getAttribute('data-scene');
    const png = await figure.locator('canvas').evaluate((canvas) => canvas.toDataURL());
    const source = join(scratch, `${name}.png`);
    writeFileSync(source, Buffer.from(png.split(',')[1], 'base64'));
    const target = join(OUT, theme === 'dark' ? `${name}-dark.webp` : `${name}.webp`);
    execFileSync('cwebp', ['-quiet', '-q', '80', '-metadata', 'none', source, '-o', target]);
    const size = await figure.locator('canvas').evaluate((c) => `${c.width} x ${c.height}`);
    console.log(`${target.slice(ROOT.length)}  ${size}`);
  }
  await page.close();
}

rmSync(scratch, { recursive: true, force: true });
await browser.close();
server.close();
