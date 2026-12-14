// Two qubits, A and B. H on A, then CNOT, leaves amplitudes on 00 and 11
// only. Readings agree every time, and each one alone is a coin toss.

import { Register } from '../qubits.js';
import { drawCells, grid, percent } from '../bars.js';

const SPOTS = grid(4, 4);

export default function entangle(element, kit) {
  let q = new Register(2);
  let made = []; // the gates so far, to set the pair up again after a reading
  let held = 0;
  let read = null;
  let tally = [0, 0, 0, 0];
  const shown = q.amps.slice();

  function setUp() {
    q = new Register(2);
    for (const gate of made) gate === 'H' ? q.h(0) : q.cnot(0, 1);
  }

  function tell(now = '') {
    const total = tally.reduce((s, n) => s + n, 0);
    const counts = total
      ? ` Read ${total} times: ${tally.map((n, i) => `${q.label(i)} ${n}`).join(', ')}.`
      : '';
    const live = q.amps.map((a, i) => (Math.abs(a) > 1e-9 ? i : -1)).filter((i) => i >= 0);
    const tied = live.length === 2 && (live.join() === '0,3' || live.join() === '1,2');
    const gates = made.length ? `After ${made.join(', ')}.` : 'Both qubits start at 0.';
    const state = tied ? ' The pair is entangled: neither qubit has a state of its own.' : '';
    kit.say(`${gates}${state}${now}${counts}`);
  }

  kit.on('h', () => {
    made.push('H');
    setUp();
    tell();
  });
  kit.on('cnot', () => {
    made.push('CNOT');
    setUp();
    tell();
  });
  kit.on('measure', () => {
    setUp();
    read = q.copy().measure();
    tally[read]++;
    held = 1.2;
    tell(` This time: A read ${read >> 1}, B read ${read & 1}.`);
  });
  kit.on('many', () => {
    setUp();
    for (let i = 0; i < 100; i++) tally[q.copy().measure()]++;
    read = null;
    held = 0;
    tell();
  });
  kit.on('reset', () => {
    made = [];
    tally = [0, 0, 0, 0];
    read = null;
    held = 0;
    setUp();
    tell();
  });
  if (kit.poster) {
    made = ['H', 'CNOT'];
    setUp();
  }
  tell();

  return {
    aspect: 0.7,
    units: 8.5,
    middle: 0.62,
    draw(v, c, time, dt) {
      held = Math.max(0, held - dt);
      const target = held > 0 ? q.amps.map((_, i) => (i === read ? 1 : 0)) : q.amps;
      let moving = held > 0;
      const chances = q.chances();
      const cells = SPOTS.map(([x, y], i) => {
        shown[i] = kit.ease(shown[i], target[i], dt, 9);
        if (shown[i] !== target[i]) moving = true;
        const count = tally[i] ? `read ${tally[i]}` : percent(chances[i]);
        return {
          x,
          y,
          amp: shown[i],
          label: q.label(i),
          extra: count,
          glow: held > 0 && read === i,
        };
      });
      drawCells(v, c, cells);
      return moving;
    },
  };
}
