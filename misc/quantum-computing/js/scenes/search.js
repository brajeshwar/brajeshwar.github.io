// Grover's search on three qubits, one step at a time. The oracle turns the
// answer's sign; reflecting about the average lifts it. Two rounds are best
// for eight patterns. The dashed squares mark the average.

import { Register } from '../qubits.js';
import { drawCells, grid, percent } from '../bars.js';

const SPOTS = grid(8, 4, 2.1, 4.6);
const STEPS = [
  ['Start', 'All three qubits at 0. Press Next step.'],
  ['Spread', 'H on each qubit: all eight patterns even, each a 13% chance.'],
  ['Oracle', 'The oracle turns the answer’s sign. The chances have not changed.'],
  ['Reflect', 'Every amplitude reflected about the average: the answer rises.'],
  ['Oracle', 'The oracle turns the answer’s sign again.'],
  ['Reflect', 'Reflected again. Two rounds are the best for eight patterns.'],
  ['Read', 'Read the qubits.'],
];

export default function search(element, kit) {
  // The answer is chosen at random; the poster always hides it at 010, in
  // the back row, where its tall bar covers no other label.
  const answer = kit.poster ? 2 : Math.floor(Math.random() * 8);
  let step = 0;
  let q = new Register(3);
  let read = null;
  const shown = q.amps.slice();
  let mean = 0;
  const next = kit.button('next');

  function apply() {
    const name = STEPS[step][0];
    if (name === 'Spread') [0, 1, 2].forEach((i) => q.h(i));
    if (name === 'Oracle') q.mark(answer);
    if (name === 'Reflect') q.diffuse();
    if (name === 'Read') read = q.copy().measure();
  }

  function tell() {
    const p = percent(q.chances()[answer]);
    let words = STEPS[step][1];
    if (step > 1 && step < 6) words += ` Chance of the answer: ${p}.`;
    if (step > 0 && step < 6) words += ' The dashed squares mark the average.';
    if (read !== null) {
      words =
        read === answer
          ? `Read ${q.label(read)}: the answer, found with a ${p} chance.`
          : `Read ${q.label(read)}: not the answer. It had a ${p} chance, and this time chance lost.`;
    }
    kit.say(words);
    next.disabled = step === STEPS.length - 1;
  }

  kit.on('next', () => {
    if (step >= STEPS.length - 1) return;
    step++;
    apply();
    tell();
  });
  kit.on('reset', () => {
    step = 0;
    q = new Register(3);
    read = null;
    tell();
  });
  tell();

  // The poster is the moment after two rounds.
  if (kit.poster) {
    for (let i = 0; i < 5; i++) {
      step++;
      apply();
    }
    tell();
  }

  return {
    aspect: 0.85,
    units: 9,
    middle: 0.52,
    draw(v, c, time, dt) {
      let moving = false;
      const target = q.mean();
      mean = kit.ease(mean, target, dt, 9);
      if (mean !== target) moving = true;
      const chances = q.chances();
      const cells = SPOTS.map(([x, y], i) => {
        shown[i] = kit.ease(shown[i], q.amps[i], dt, 7);
        if (shown[i] !== q.amps[i]) moving = true;
        return {
          x,
          y,
          amp: shown[i],
          label: q.label(i) + (i === answer && step > 1 ? ' *' : ''),
          extra: step && i === answer ? percent(chances[i]) : '',
          glow: read === i,
        };
      });
      drawCells(v, c, cells, { height: 2 });
      if (step > 0 && step < 6) {
        // The average, as a dashed square at its height on every tile.
        const z = mean * 2;
        for (const [x, y] of SPOTS) {
          const k = 0.42;
          v.line(
            [
              [x - k, y - k, z],
              [x + k, y - k, z],
              [x + k, y + k, z],
              [x - k, y + k, z],
              [x - k, y - k, z],
            ],
            c.glow,
            1.2,
            [3, 3]
          );
        }
      }
      return moving;
    },
  };
}
