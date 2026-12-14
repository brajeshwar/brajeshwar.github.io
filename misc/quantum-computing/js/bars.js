// Amplitudes as bars on floor tiles, one tile for each pattern of bits. A
// plus amplitude stands up from its tile, a minus one hangs below the floor,
// and the height is the size. The chance of reading that pattern is the
// size squared, written under the tile.

export const HEIGHT = 2.4;
const TILE = 1.1;
const BAR = 0.62;

// Places n tiles in rows of `across`, centred on the origin. A row runs
// level across the screen, and each next row sits nearer the reader.
export function grid(n, across, gap = 2.1, depth = 3.6) {
  const rows = Math.ceil(n / across);
  return Array.from({ length: n }, (_, i) => {
    const col = (i % across) - (across - 1) / 2;
    const row = Math.floor(i / across) - (rows - 1) / 2;
    const a = col * gap * 0.5;
    const b = row * depth * 0.5;
    return [a + b, -a + b];
  });
}

// cells: [{ x, y, amp, label, extra, glow, ghosts }]
// `ghosts` are the separate paths into a tile, drawn thin beside its bar
// while they are still adding up. Words go on last, over everything, so a
// near bar never hides a far label.
export function drawCells(v, c, cells, options = {}) {
  const height = options.height ?? HEIGHT;
  const order = cells.slice().sort((p, q) => v.depth(p.x, p.y, 0) - v.depth(q.x, q.y, 0));
  const half = BAR / 2;
  for (const cell of order) {
    const { x, y, amp } = cell;
    const h = amp * height;
    const color = amp < 0 ? c.minus : c.plus;
    if (h < -0.01) v.box(x - half, y - half, 0, BAR, BAR, h, color);
    v.tile(x - TILE / 2, y - TILE / 2, TILE, TILE, cell.glow ? c.glowFloor : c.floor, c.edge);
    if (cell.ghosts) drawGhosts(v, c, x, y, cell.ghosts, height);
    else if (h > 0.01) v.box(x - half, y - half, 0, BAR, BAR, h, color);
  }
  for (const cell of order) {
    const { x, y, amp } = cell;
    const h = amp * height;
    const color = amp < 0 ? c.minus : c.plus;
    // The pattern sits on the tile's near tip, in front of its bar.
    v.text(x + 0.42, y + 0.42, 0, cell.label, c.ink, 12, 'center', 700);
    // The amplitude over the bar, or over the tile when the bar hangs below
    // it, and the chance above that.
    const top = Math.max(h, 0);
    const shown = Math.abs(amp) > 0.005;
    if (shown) v.text(x, y, top + 0.5, signed(amp), color, 12);
    if (cell.extra) v.text(x, y, top + (shown ? 0.85 : 0.5), cell.extra, c.dim, 11, 'center', 500);
  }
}

function drawGhosts(v, c, x, y, ghosts, height) {
  const w = BAR / ghosts.length;
  ghosts.forEach((g, i) => {
    const h = g * height;
    if (Math.abs(h) < 0.01) return;
    const color = g < 0 ? c.minus : c.plus;
    v.box(x - BAR / 2 + i * w, y - BAR / 2, 0, w * 0.86, BAR, h, color, 0.85);
  });
}

export function signed(a) {
  const text = Math.abs(a).toFixed(2);
  return a < 0 ? `−${text}` : `+${text}`;
}

export function percent(p) {
  return `${Math.round(p * 100)}%`;
}
