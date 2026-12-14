// The opening picture: one qubit, its arrow leaning and slowly turning, over
// a row of bits that are each simply on or off.

import { drawSphere, ACROSS } from '../sphere.js';

const LEAN = (55 * Math.PI) / 180;
const ROW = [1, 0, 1, 1, 0, 1];

export default function hero(element, kit) {
  return {
    aspect: 0.72,
    units: 10,
    middle: 0.44,
    moving: !kit.still,
    draw(v, c, time) {
      ROW.forEach((on, i) => {
        const k = (-2.5 + i) * 0.85;
        v.box(k + 1.3, -k + 1.3, -1.9, 0.6, 0.6, on ? 0.45 : 0.12, on ? c.gold : c.floor);
      });
      drawSphere(v, c, [0, 0, 0.5], 1.7, LEAN, kit.still ? ACROSS : ACROSS + time * 0.6);
    },
  };
}
