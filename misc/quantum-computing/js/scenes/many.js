// Three qubits as eight amplitudes, one for each pattern. H on each spreads
// them evenly; a reading picks one pattern, and the other seven are gone.

import { Register } from '../qubits.js';
import { drawCells, grid } from '../bars.js';

const SPOTS = grid(8, 4, 2.1, 4.6);

export default function many(element, kit) {
  let q = new Register(3);
  let read = null;
  const shown = q.amps.slice();

  function tell() {
    const live = q.amps.filter((a) => Math.abs(a) > 1e-9).length;
    const now =
      read === null
        ? `${live === 8 ? 'All 8' : `${live} of the 8`} amplitudes are in play, yet a reading gives back only 3 bits.`
        : `Read: ${q.label(read)}. Three bits came out, and the other amplitudes are gone.`;
    kit.say(now);
  }

  kit.on('h', (button) => {
    q.h(Number(button.dataset.qubit));
    read = null;
    tell();
  });
  kit.on('measure', () => {
    read = q.measure();
    tell();
  });
  kit.on('reset', () => {
    q = new Register(3);
    read = null;
    tell();
  });
  if (kit.poster) [0, 1, 2].forEach((i) => q.h(i));
  tell();

  return {
    aspect: 0.8,
    units: 9,
    middle: 0.55,
    draw(v, c, time, dt) {
      let moving = false;
      const cells = SPOTS.map(([x, y], i) => {
        shown[i] = kit.ease(shown[i], q.amps[i], dt, 9);
        if (shown[i] !== q.amps[i]) moving = true;
        return {
          x,
          y,
          amp: shown[i],
          label: q.label(i),
          glow: read === i,
        };
      });
      drawCells(v, c, cells, { height: 2 });
      return moving;
    },
  };
}
