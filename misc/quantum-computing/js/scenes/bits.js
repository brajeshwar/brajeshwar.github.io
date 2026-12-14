// Five switches, each worth twice the one to its right. A bit is a switch:
// it is on or off, and reading it changes nothing.

const WORTH = [16, 8, 4, 2, 1];

export default function bits(element, kit) {
  const on = [1, 1, 0, 1, 0];
  const lift = on.slice();

  function tell() {
    const value = on.reduce((sum, b, i) => sum + b * WORTH[i], 0);
    const parts = WORTH.filter((_, i) => on[i]);
    const sum = parts.length > 1 ? ` = ${parts.join(' + ')}` : '';
    kit.say(`${on.join('')} in binary is ${value}${sum}.`);
    element.querySelectorAll('[data-do="flip"]').forEach((button, i) => {
      button.setAttribute('aria-pressed', on[i] ? 'true' : 'false');
    });
  }

  kit.on('flip', (button) => {
    const i = Number(button.dataset.bit);
    on[i] = 1 - on[i];
    tell();
  });
  tell();

  return {
    aspect: 0.52,
    units: 11,
    middle: 0.55,
    draw(v, c, time, dt) {
      let moving = false;
      WORTH.forEach((worth, i) => {
        lift[i] = kit.ease(lift[i], on[i], dt, 10);
        if (lift[i] !== on[i]) moving = true;
        // A row level across the screen: each switch a step right along x
        // and a step back along y.
        const x = -2.4 + i * 1.2;
        const y = 2.4 - i * 1.2;
        v.box(x - 0.5, y - 0.5, 0, 1, 1, 0.22, c.floor);
        const glow = lift[i];
        v.box(x - 0.3, y - 0.3, 0.22, 0.6, 0.6, 0.12 + glow * 0.9, glow > 0.5 ? c.gold : c.edge);
        v.text(x, y, 1.75, String(on[i]), on[i] ? c.gold : c.dim, 18, 'center', 800);
        v.text(x + 0.85, y + 0.85, 0, `worth ${worth}`, c.dim, 11, 'center', 500);
      });
      return moving;
    },
  };
}
