// Isometric drawing on a 2D canvas, by hand. The three axes land on the
// screen 120 degrees apart and equally long: x runs down to the right, y
// down to the left, and z straight up. That is a true orthographic view, so
// a sphere's outline is a circle and parallel lines stay parallel.

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

// A sphere's outline, in screen units per unit of radius. The axes above are
// drawn a factor of sqrt(3/2) longer than a strict isometric view would draw
// them, and a silhouette grows by the same factor.
export const SPHERE = Math.sqrt(1.5);

export class View {
  constructor(ctx, width, height, scale, x = 0.5, y = 0.5) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.s = scale;
    this.ox = width * x;
    this.oy = height * y;
  }

  p(x, y, z) {
    return [this.ox + (x - y) * COS * this.s, this.oy + (x + y) * SIN * this.s - z * this.s];
  }

  // Depth for painting far to near: a larger number is nearer the reader.
  depth(x, y, z) {
    return x + y + z * 0.01;
  }

  poly(points, fill, stroke, width = 1) {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach(([x, y, z], i) => {
      const [sx, sy] = this.p(x, y, z);
      if (i) ctx.lineTo(sx, sy);
      else ctx.moveTo(sx, sy);
    });
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  line(points, stroke, width = 1, dash = []) {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach(([x, y, z], i) => {
      const [sx, sy] = this.p(x, y, z);
      if (i) ctx.lineTo(sx, sy);
      else ctx.moveTo(sx, sy);
    });
    ctx.setLineDash(dash);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // A box from (x, y, z) to (x + w, y + d, z + h). Only the three faces that
  // face the reader are painted: the top, and the two fronts. A box with a
  // negative height hangs down from z.
  box(x, y, z, w, d, h, color, alpha = 1) {
    if (h < 0) {
      z += h;
      h = -h;
    }
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    const top = z + h;
    this.poly(
      [
        [x + w, y, z],
        [x + w, y + d, z],
        [x + w, y + d, top],
        [x + w, y, top],
      ],
      shade(color, 0.22)
    );
    this.poly(
      [
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y + d, top],
        [x, y + d, top],
      ],
      shade(color, 0.38)
    );
    this.poly(
      [
        [x, y, top],
        [x + w, y, top],
        [x + w, y + d, top],
        [x, y + d, top],
      ],
      color
    );
    ctx.globalAlpha = 1;
  }

  // A flat square on the floor, z = 0 unless said.
  tile(x, y, w, d, fill, stroke, z = 0) {
    this.poly(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      fill,
      stroke
    );
  }

  // A circle in 3D, as a list of points: centre, radius, and which plane.
  ring(cx, cy, cz, r, plane = 'xy', steps = 72) {
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r;
      if (plane === 'xy') points.push([cx + u, cy + v, cz]);
      else if (plane === 'xz') points.push([cx + u, cy, cz + v]);
      else points.push([cx, cy + u, cz + v]);
    }
    return points;
  }

  // A glassy ball: a lit circle and a soft shadow on the floor below it.
  ball(cx, cy, cz, r, color, alpha = 1) {
    const { ctx } = this;
    const [sx, sy] = this.p(cx, cy, cz);
    const R = r * this.s * SPHERE;
    ctx.globalAlpha = alpha;
    const light = ctx.createRadialGradient(sx - R * 0.35, sy - R * 0.4, R * 0.05, sx, sy, R);
    light.addColorStop(0, mix(color, '#ffffff', 0.55));
    light.addColorStop(0.55, color);
    light.addColorStop(1, shade(color, 0.45));
    ctx.beginPath();
    ctx.arc(sx, sy, R, 0, Math.PI * 2);
    ctx.fillStyle = light;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  shadow(cx, cy, r, color, z = 0) {
    const { ctx } = this;
    ctx.globalAlpha = 0.35;
    this.poly(this.ring(cx, cy, z, r, 'xy', 40), color);
    ctx.globalAlpha = 1;
  }

  // An arrow drawn in 3D, with a head flat to the screen.
  arrow(from, to, color, width = 3) {
    const { ctx } = this;
    const [ax, ay] = this.p(...from);
    const [bx, by] = this.p(...to);
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 1) return;
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    const head = Math.min(width * 4.5, len * 0.45);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx - ux * head * 0.8, by - uy * head * 0.8);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - ux * head - uy * head * 0.5, by - uy * head + ux * head * 0.5);
    ctx.lineTo(bx - ux * head + uy * head * 0.5, by - uy * head - ux * head * 0.5);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineCap = 'butt';
  }

  text(x, y, z, words, color, size = 13, align = 'center', weight = 600) {
    const { ctx } = this;
    const [sx, sy] = this.p(x, y, z);
    ctx.font = `${weight} ${size}px ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(words, sx, sy);
  }
}

// Colors are six-digit hex throughout, so they can be mixed by hand.
export function mix(a, b, t) {
  const pa = rgb(a);
  const pb = rgb(b);
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function shade(color, t) {
  return mix(color, '#000000', t);
}

function rgb(hex) {
  const h = hex.trim().replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
