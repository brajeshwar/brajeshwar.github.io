// A small quantum computer, done the slow way: a list of amplitudes, one for
// every pattern of bits, and gates that rearrange them. Every picture on the
// page is drawn from one of these, so the pictures cannot claim more than the
// arithmetic does.
//
// Amplitudes here are real numbers. In general they are complex, but every
// gate this page uses (H, X, Z, CNOT, the oracle, and the diffusion step)
// keeps real numbers real, and a sign is all a reader needs to see
// interference.

export class Register {
  constructor(count) {
    this.count = count;
    this.amps = new Array(2 ** count).fill(0);
    this.amps[0] = 1;
  }

  copy() {
    const twin = new Register(this.count);
    twin.amps = this.amps.slice();
    return twin;
  }

  // The chance of reading each pattern is its amplitude squared.
  chances() {
    return this.amps.map((a) => a * a);
  }

  // Qubit 0 is the leftmost digit of the pattern, as it is read aloud.
  bit(index, qubit) {
    return (index >> (this.count - 1 - qubit)) & 1;
  }

  // Hadamard: a 0 becomes an even mix with a plus sign, a 1 an even mix with
  // a minus sign. Done twice, the two signs cancel and it undoes itself.
  h(qubit) {
    const mask = 1 << (this.count - 1 - qubit);
    const r = Math.SQRT1_2;
    const out = new Array(this.amps.length).fill(0);
    this.amps.forEach((a, i) => {
      out[i & ~mask] += a * r;
      out[i | mask] += i & mask ? -a * r : a * r;
    });
    this.amps = out.map(tidy);
    return this;
  }

  // NOT: swaps the amplitudes of 0 and 1.
  x(qubit) {
    const mask = 1 << (this.count - 1 - qubit);
    const out = this.amps.slice();
    this.amps.forEach((a, i) => (out[i ^ mask] = a));
    this.amps = out;
    return this;
  }

  // Z: leaves the chances alone and turns the sign of every 1.
  z(qubit) {
    this.amps = this.amps.map((a, i) => (this.bit(i, qubit) ? -a : a));
    return this;
  }

  // Controlled NOT: flips the target only where the control reads 1.
  cnot(control, target) {
    const mask = 1 << (this.count - 1 - target);
    const out = this.amps.slice();
    this.amps.forEach((a, i) => {
      if (this.bit(i, control)) out[i ^ mask] = a;
    });
    this.amps = out;
    return this;
  }

  // The oracle of a search: it knows the answer only well enough to turn
  // that one amplitude's sign. It does not say which one it turned.
  mark(index) {
    this.amps = this.amps.map((a, i) => (i === index ? -a : a));
    return this;
  }

  // Diffusion: every amplitude is reflected about their average. A negative
  // one sits far below the average, so it lands far above it.
  diffuse() {
    const mean = this.mean();
    this.amps = this.amps.map((a) => tidy(2 * mean - a));
    return this;
  }

  mean() {
    return this.amps.reduce((s, a) => s + a, 0) / this.amps.length;
  }

  // Reading the register: one pattern comes out, by chance, and the rest of
  // the amplitudes are gone. `roll` is a number in [0, 1).
  measure(roll = Math.random()) {
    const chances = this.chances();
    let index = chances.length - 1;
    for (let i = 0, sum = 0; i < chances.length; i++) {
      sum += chances[i];
      if (roll < sum) {
        index = i;
        break;
      }
    }
    this.amps = this.amps.map((_, i) => (i === index ? 1 : 0));
    return index;
  }

  label(index) {
    return index.toString(2).padStart(this.count, '0');
  }
}

// One qubit tilted by an angle from straight up, as the sphere draws it:
// 0 degrees is a sure 0, 180 a sure 1, and 90 an even chance.
export function tilted(degrees) {
  const half = (degrees * Math.PI) / 360;
  const q = new Register(1);
  q.amps = [Math.cos(half), Math.sin(half)].map(tidy);
  return q;
}

// Rounding noise, such as 1e-17 where a zero belongs, would draw as a bar.
function tidy(a) {
  return Math.abs(a) < 1e-12 ? 0 : a;
}
