// A qubit drawn as an arrow in a glass ball. Straight up is a sure 0, straight
// down a sure 1, and anywhere between is a mix; how far the arrow leans
// decides the chances. Turning around the vertical axis is the phase, which
// changes no chance on its own but changes how amplitudes later add up.

import { SPHERE } from './iso.js';

// A turn of -45 degrees leans the arrow across the screen, so the lean
// reads at its true angle.
export const ACROSS = -Math.PI / 4;

export function drawSphere(v, c, at, r, tilt, turn = 0, options = {}) {
  const [cx, cy, cz] = at;
  const { ctx } = v;
  const labels = options.labels ?? true;
  const color = options.color ?? c.accent;

  v.shadow(cx, cy, r * 0.55, c.edge, cz - r * 1.3);

  // The glass: a faint disc, and the rings that give it a shape.
  const [sx, sy] = v.p(cx, cy, cz);
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.arc(sx, sy, r * v.s * SPHERE, 0, Math.PI * 2);
  ctx.fillStyle = c.sphere;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(sx, sy, r * v.s * SPHERE, 0, Math.PI * 2);
  ctx.strokeStyle = c.edge;
  ctx.lineWidth = 1;
  ctx.stroke();
  v.line(v.ring(cx, cy, cz, r, 'xy'), c.edge, 1);
  // The meridian the arrow leans along.
  const meridian = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const k = Math.sin(a) * r;
    meridian.push([cx + k * Math.cos(turn), cy + k * Math.sin(turn), cz + Math.cos(a) * r]);
  }
  v.line(meridian, c.edge, 1, [3, 4]);
  v.line(
    [
      [cx, cy, cz - r * 1.12],
      [cx, cy, cz + r * 1.12],
    ],
    c.dim,
    1,
    [2, 4]
  );

  // The arrow, and a dot where it meets the glass.
  const x = Math.sin(tilt) * Math.cos(turn) * r;
  const y = Math.sin(tilt) * Math.sin(turn) * r;
  const z = Math.cos(tilt) * r;
  v.line(
    [
      [cx + x, cy + y, cz],
      [cx + x, cy + y, cz + z],
    ],
    c.dim,
    1,
    [2, 3]
  );
  v.arrow([cx, cy, cz], [cx + x, cy + y, cz + z], color, options.width ?? 3.5);
  const [tx, ty] = v.p(cx + x, cy + y, cz + z);
  ctx.beginPath();
  ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  if (labels) {
    v.text(cx, cy, cz + r * 1.35, '0', c.zero, 15, 'center', 800);
    v.text(cx, cy, cz - r * 1.35, '1', c.one, 15, 'center', 800);
  }
}
