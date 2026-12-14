// One qubit: lean its arrow, then read it. A reading gives a plain 0 or 1,
// and the arrow is left pointing at what was read. To read again, the qubit
// is set up afresh at the same lean, and over many readings the tally comes
// to match the chances.

import { tilted } from '../qubits.js';
import { drawSphere, ACROSS } from '../sphere.js';
import { percent } from '../bars.js';

export default function qubit(element, kit) {
  let lean = kit.slide('lean', (degrees) => {
    lean = degrees;
    held = 0;
    tell();
  });
  let shown = rad(lean);
  let held = 0; // seconds left to show a reading before setting up again
  let landed = null;
  const tally = [0, 0];
  const bars = [0, 0];

  function tell(read) {
    const [p0, p1] = tilted(lean).chances();
    const chances = `Lean ${lean}°: ${percent(p0)} chance of 0, ${percent(p1)} chance of 1.`;
    const total = tally[0] + tally[1];
    const counted = total ? ` Read ${total} times: ${tally[0]} zeros, ${tally[1]} ones.` : '';
    const now = read === undefined ? '' : ` This time it read ${read}.`;
    kit.say(chances + now + counted);
  }

  kit.on('measure', () => {
    landed = tilted(lean).measure();
    tally[landed]++;
    held = 1.1;
    tell(landed);
  });
  kit.on('many', () => {
    const q = tilted(lean);
    for (let i = 0; i < 100; i++) tally[q.copy().measure()]++;
    landed = null;
    held = 0;
    tell();
  });
  kit.on('clear', () => {
    tally[0] = tally[1] = 0;
    held = 0;
    tell();
  });
  tell();

  return {
    aspect: 0.66,
    units: 10.5,
    draw(v, c, time, dt) {
      held = Math.max(0, held - dt);
      const target = held > 0 ? (landed ? Math.PI : 0) : rad(lean);
      shown = kit.ease(shown, target, dt, 9);
      drawSphere(v, c, [-1.25, 1.25, 0.2], 1.6, shown, ACROSS);

      // The tally: a column for 0 and a column for 1.
      const total = tally[0] + tally[1];
      const [p0, p1] = tilted(lean).chances();
      [
        [0, p0, c.zero],
        [1, p1, c.one],
      ].forEach(([which, p, color]) => {
        const share = total ? tally[which] / total : 0;
        bars[which] = kit.ease(bars[which], share, dt, 7);
        const x = 1.2 + which * 0.7;
        const y = -1.2 - which * 0.7;
        v.tile(x - 0.4, y - 0.4, 0.8, 0.8, c.floor, c.edge, -1.6);
        // The chance promised, as a faint box; the share read, as a solid one.
        if (p > 0.004) v.box(x - 0.3, y - 0.3, -1.6, 0.6, 0.6, p * 3, color, 0.18);
        if (bars[which] > 0.004) v.box(x - 0.3, y - 0.3, -1.6, 0.6, 0.6, bars[which] * 3, color);
        v.text(x + 0.75, y + 0.75, -1.6, String(which), color, 14, 'center', 800);
        v.text(x, y, -1.6 + Math.max(p, bars[which]) * 3 + 0.4, String(tally[which]), c.dim, 11);
      });
      return held > 0 || shown !== target || bars.some((b, i) => b !== share(i));
    },
  };

  function share(i) {
    const total = tally[0] + tally[1];
    return total ? tally[i] / total : 0;
  }
}

function rad(degrees) {
  return (degrees * Math.PI) / 180;
}
