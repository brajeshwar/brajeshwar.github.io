// Error correction at its plainest: one logical 0 kept as three physical
// qubits. Noise flips one; a majority vote puts it back. Two flips outvote
// the truth, which is why real codes use many more. The arrows tremble the
// whole time, because the noise never stops.

import { drawSphere, ACROSS } from '../sphere.js';

const SPOTS = [
  [-2.3, 2.3],
  [0, 0],
  [2.3, -2.3],
];

export default function noise(element, kit) {
  let held = [0, 0, 0]; // what each physical qubit holds: 0 or 1
  const shown = [0, 0, 0];
  let lost = false;

  function vote() {
    return held.reduce((s, b) => s + b, 0) >= 2 ? 1 : 0;
  }

  function tell(now) {
    const flips = held.filter((b) => b).length;
    const state = `Holding ${held.join(' ')}: the vote says logical ${vote()}.`;
    kit.say(now ? `${now} ${state}` : state);
    kit.button('flip').disabled = flips === 3;
  }

  kit.on('flip', () => {
    const calm = held.map((b, i) => (b ? -1 : i)).filter((i) => i >= 0);
    const i = calm[Math.floor(Math.random() * calm.length)];
    held[i] = 1;
    tell(`Noise flipped qubit ${i + 1}.`);
  });
  kit.on('fix', () => {
    const winner = vote();
    const fixed = held.filter((b) => b !== winner).length;
    held = [winner, winner, winner];
    lost = winner === 1;
    tell(
      lost
        ? 'Two flips outvoted the truth: the vote set all three to 1, and the 0 is lost.'
        : fixed
          ? `The vote put ${fixed === 1 ? 'the odd one' : 'them'} back.`
          : 'Nothing to fix.'
    );
  });
  kit.on('reset', () => {
    held = [0, 0, 0];
    lost = false;
    tell();
  });
  if (kit.poster) held = [0, 1, 0];
  tell();

  return {
    aspect: 0.6,
    units: 11.5,
    middle: 0.5,
    moving: !kit.still,
    draw(v, c, time, dt) {
      SPOTS.forEach(([x, y], i) => {
        shown[i] = kit.ease(shown[i], held[i], dt, 8);
        const tremble = kit.still ? 0 : 0.07 * Math.sin(time * (3.1 + i * 0.7) + i * 2);
        const tilt = shown[i] * Math.PI + tremble;
        const color = held[i] ? c.one : c.zero;
        drawSphere(v, c, [x, y, 0.6], 0.85, tilt, ACROSS, { labels: false, color, width: 3 });
        v.text(x, y, -1.0, `qubit ${i + 1}`, c.dim, 11, 'center', 500);
        v.text(x, y, -1.6, String(held[i]), color, 14, 'center', 800);
      });
      const logical = vote();
      const words = lost ? 'logical 1 (wrong)' : `logical ${logical}`;
      v.text(0, 0, 2.6, words, lost ? c.minus : logical ? c.one : c.zero, 16, 'center', 800);
    },
  };
}
