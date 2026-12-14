// Four ways to build a qubit, each drawn as a small machine. None is to
// scale: the refrigerator is as tall as a person, and the ions and the
// atoms are far too small to see.

import { shade } from '../iso.js';

const KINDS = [
  'Superconducting: the refrigerator, plates growing colder toward the chip at the bottom. Microwave pulses run down the cables to it.',
  'Trapped ions: a row of charged atoms held in place by the electric field of the rods. A laser works on one ion at a time.',
  'Neutral atoms: a grid of atoms, each held in a beam of light. A beam can carry its atom over to sit beside another.',
  'Photons: light runs through channels on a chip. Where two channels pass close, the light splits between them, and where they meet again, it interferes.',
];

export default function hardware(element, kit) {
  let kind = 0;

  function tell() {
    kit.say(KINDS[kind]);
    element.querySelectorAll('[data-do="kind"]').forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.kind) === kind));
    });
  }

  kit.on('kind', (button) => {
    kind = Number(button.dataset.kind);
    tell();
  });
  tell();

  return {
    aspect: 0.7,
    units: 10,
    middle: 0.55,
    moving: !kit.still,
    draw(v, c, time) {
      const t = kit.still ? 1.2 : time;
      [fridge, ions, atoms, photons][kind](v, c, t);
    },
  };
}

// A flat cylinder: its side, then its top, standing on z.
function disc(v, cx, cy, z, r, h, color, top) {
  const front = [];
  for (let i = 0; i <= 36; i++) {
    const a = -Math.PI / 4 + (i / 36) * Math.PI;
    front.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  const side = [
    ...front.map(([x, y]) => [x, y, z]),
    ...front
      .slice()
      .reverse()
      .map(([x, y]) => [x, y, z + h]),
  ];
  v.poly(side, color);
  const rim = v.ring(cx, cy, z + h, r, 'xy', 48);
  v.ctx.globalAlpha = 0.3;
  v.poly(rim, top);
  v.ctx.globalAlpha = 1;
  v.line(rim, top, 1.5);
}

function fridge(v, c, t) {
  // Plates from the top, room temperature, down to the coldest, which holds
  // the chip. Each is drawn as a see-through ring, so the rods and the
  // cables inside stay in view.
  const plates = [
    [2.6, 1.5],
    [1.6, 1.3],
    [0.7, 1.1],
    [-0.1, 0.9],
    [-0.8, 0.7],
  ];
  const dark = shade(c.gold, 0.38);
  for (let i = plates.length - 1; i >= 0; i--) {
    const [z, r] = plates[i];
    disc(v, 0, 0, z, r, 0.1, dark, c.gold);
  }
  for (let i = 0; i < plates.length - 1; i++) {
    const [z, r] = plates[i];
    const [z2, r2] = plates[i + 1];
    const k = Math.min(r, r2) * 0.75;
    for (const a of [0.25, 0.75, 1.25, 1.75]) {
      const x = Math.cos(a * Math.PI) * k;
      const y = Math.sin(a * Math.PI) * k;
      v.line(
        [
          [x, y, z],
          [x, y, z2 + 0.1],
        ],
        c.gold,
        2
      );
    }
  }
  // The cables, with microwave pulses running down them to the chip.
  for (const off of [-0.3, 0, 0.3]) {
    const from = [off, -off, 3.2];
    const to = [off * 0.3, -off * 0.3, -1.25];
    v.line([from, to], c.dim, 1.2);
    const f = (t * 0.4 + off + 1) % 1;
    const [sx, sy] = v.p(...from.map((n, i) => n + (to[i] - n) * f));
    v.ctx.beginPath();
    v.ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
    v.ctx.fillStyle = c.accent;
    v.ctx.fill();
  }
  v.box(-0.3, -0.3, -1.45, 0.6, 0.6, 0.2, c.accent);
  v.text(0, 0, 3.55, 'warm', c.dim, 11);
  v.text(0, 0, -2.0, 'the chip, coldest', c.dim, 11);
}

function ions(v, c, t) {
  // Four rods round the row, turned 22.5 degrees. In this view two rods
  // that differ by equal steps in y and z land on one line, which a square
  // or a plain cross would do.
  const rods = [0, 1, 2, 3].map((k) => {
    const a = Math.PI / 8 + (k * Math.PI) / 2;
    return [Math.cos(a) * 0.8, Math.sin(a) * 0.8];
  });
  const rod = (y, z) =>
    v.line(
      [
        [-3.4, y, z],
        [3.4, y, z],
      ],
      c.edge,
      5
    );
  // Back rods, then the ions and the laser, then the front rods.
  rods.filter(([y, z]) => y + z < 0).forEach(([y, z]) => rod(y, z));
  const count = 6;
  const lit = Math.floor(t * 0.7) % count;
  for (let i = 0; i < count; i++) {
    const x = -2.25 + i * 0.9;
    const jiggle = Math.sin(t * 5 + i * 1.7) * 0.04;
    if (i === lit) {
      v.ctx.globalAlpha = 0.6;
      v.line(
        [
          [x, -4, 0],
          [x, 0, jiggle],
        ],
        c.minus,
        3
      );
      v.ctx.globalAlpha = 1;
    }
    v.ball(x, 0, jiggle, 0.2, i === lit ? c.glow : c.zero);
  }
  rods.filter(([y, z]) => y + z > 0).forEach(([y, z]) => rod(y, z));
  v.text(0, 0, 1.7, 'ions, held by the field between the rods', c.dim, 11);
  v.text(lit * 0.9 - 2.25, -4.3, 0, 'laser', c.minus, 11);
}

function atoms(v, c, t) {
  const n = 5;
  const gap = 0.95;
  const spots = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) spots.push([(i - 2) * gap, (j - 2) * gap]);
  }
  v.tile(-2.6, -2.6, 5.2, 5.2, c.floor, c.edge, -0.2);
  // One atom travels between two sites and back.
  const f = (Math.sin(t * 0.8) + 1) / 2;
  const moving = [-0.95 + f * 0.85, 0.95];
  const all = spots
    .filter(([x, y]) => !(Math.abs(x + 0.95) < 0.01 && Math.abs(y - 0.95) < 0.01))
    .concat([moving]);
  all.sort((p, q) => p[0] + p[1] - (q[0] + q[1]));
  for (const [x, y] of all) {
    v.ctx.globalAlpha = 0.2;
    v.line(
      [
        [x, y, 0.25],
        [x, y, 2.2],
      ],
      c.accent,
      4
    );
    v.ctx.globalAlpha = 1;
    v.ball(x, y, 0.25, 0.15, x === moving[0] && y === moving[1] ? c.glow : c.plus);
  }
  v.text(2.9, -2.9, 0, 'atoms, each in a beam of light', c.dim, 11, 'left');
}

function photons(v, c, t) {
  v.box(-3.4, -1.3, -0.3, 6.8, 2.6, 0.3, c.floor);
  // Two channels, close at two couplers, so a pulse splits and rejoins.
  const path = (side) => {
    const points = [];
    for (let i = 0; i <= 60; i++) {
      const x = -3.2 + (i / 60) * 6.4;
      const near = Math.exp(-((x + 1.4) ** 2) * 3) + Math.exp(-((x - 1.4) ** 2) * 3);
      points.push([x, side * (0.6 - 0.48 * near), 0.02]);
    }
    return points;
  };
  const top = path(-1);
  const bottom = path(1);
  v.line(top, c.edge, 3);
  v.line(bottom, c.edge, 3);
  const f = (t * 0.25) % 1;
  const at = Math.floor(f * 60);
  const pulse = (points, alpha) => {
    const [x, y, z] = points[at];
    const [sx, sy] = v.p(x, y, z);
    v.ctx.globalAlpha = alpha;
    v.ctx.beginPath();
    v.ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    v.ctx.fillStyle = c.glow;
    v.ctx.fill();
    v.ctx.globalAlpha = 1;
  };
  // Before the first coupler the light is in one channel; between them it
  // is split; after the second, it has interfered back into one.
  const x = top[at][0];
  if (x < -1.4) pulse(top, 1);
  else if (x < 1.4) {
    pulse(top, 0.6);
    pulse(bottom, 0.6);
  } else pulse(bottom, 1);
  v.box(3.4, -0.85, -0.3, 0.4, 0.5, 0.5, c.accent);
  v.box(3.4, 0.35, -0.3, 0.4, 0.5, 0.5, c.accent);
  v.text(-3.6, 1.0, 0.3, 'light in', c.dim, 11);
  v.text(3.9, -0.9, 1.0, 'detectors', c.dim, 11, 'right');
}
