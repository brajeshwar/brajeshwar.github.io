// One qubit as two amplitudes, for 0 and 1. After an H, each tile is fed by
// two paths, one from each tile before it; for a moment the two are drawn
// side by side, and then they add up, or cancel.

import { Register } from '../qubits.js';
import { drawCells, signed, percent } from '../bars.js';

const R = Math.SQRT1_2;
const SPOTS = [
  [-1.1, 1.1],
  [1.1, -1.1],
];

export default function interference(element, kit) {
  let q = new Register(1);
  let gates = [];
  let shown = q.amps.slice();
  let paths = null; // [[from 0, from 1] into 0, [from 0, from 1] into 1]
  let pathTime = 0;

  function tell(extra = '') {
    const [a0, a1] = q.amps;
    const [p0, p1] = q.chances();
    const done = gates.length ? `After ${gates.join(', ')}: ` : 'A sure 0. ';
    kit.say(
      `${done}amplitude ${signed(a0)} for 0 (${percent(p0)}), ${signed(a1)} for 1 (${percent(p1)}).${extra}`
    );
  }

  kit.on('h', () => {
    const [a0, a1] = q.amps;
    paths = [
      [a0 * R, a1 * R],
      [a0 * R, -a1 * R],
    ];
    pathTime = kit.still ? 0 : 1.3;
    q.h(0);
    gates.push('H');
    const cancelled = paths
      .map((p, i) => (Math.abs(p[0]) > 0.01 && Math.abs(p[0] + p[1]) < 0.01 ? i : -1))
      .filter((i) => i >= 0);
    tell(cancelled.length ? ` The two paths into ${cancelled[0]} cancelled.` : '');
  });
  kit.on('z', () => {
    q.z(0);
    gates.push('Z');
    paths = null;
    tell();
  });
  kit.on('x', () => {
    q.x(0);
    gates.push('X');
    paths = null;
    tell();
  });
  kit.on('reset', () => {
    q = new Register(1);
    gates = [];
    paths = null;
    tell();
  });
  if (kit.poster) {
    q.h(0).z(0);
    gates = ['H', 'Z'];
    shown = q.amps.slice();
  }
  tell();

  return {
    aspect: 0.9,
    units: 7.5,
    middle: 0.5,
    draw(v, c, time, dt) {
      pathTime = Math.max(0, pathTime - dt);
      let moving = pathTime > 0;
      const cells = SPOTS.map(([x, y], i) => {
        // While the two paths show, they stand in for the bar; then the bar
        // stands at their sum.
        if (pathTime === 0) shown[i] = kit.ease(shown[i], q.amps[i], dt, 9);
        else shown[i] = q.amps[i];
        if (shown[i] !== q.amps[i]) moving = true;
        const ghosts = pathTime > 0.35 && paths ? paths[i] : null;
        return {
          x,
          y,
          amp: shown[i],
          label: String(i),
          extra: percent(q.chances()[i]),
          ghosts,
        };
      });
      drawCells(v, c, cells);
      return moving;
    },
  };
}
