// Wires the page: the theme button, a canvas for every figure, and one frame
// loop that draws only the figures on screen. Each scene lives in its own
// file under scenes/ and is handed a small kit (see `kit` below).

import { View } from './iso.js';
import hero from './scenes/hero.js';
import bits from './scenes/bits.js';
import qubit from './scenes/qubit.js';
import interference from './scenes/interference.js';
import many from './scenes/many.js';
import entangle from './scenes/entangle.js';
import search from './scenes/search.js';
import noise from './scenes/noise.js';
import hardware from './scenes/hardware.js';

const SCENES = { hero, bits, qubit, interference, many, entangle, search, noise, hardware };
const COLORS = [
  'bg',
  'ink',
  'dim',
  'floor',
  'glowFloor',
  'edge',
  'plus',
  'minus',
  'zero',
  'one',
  'accent',
  'glow',
  'gold',
  'sphere',
];

const root = document.documentElement;
// ?poster sets each figure to the moment its picture without a script shows,
// and holds it still; scripts/quantum-posters.mjs photographs it.
const poster = /[?&]poster\b/.test(location.search);
const still =
  poster ||
  /[?&]still\b/.test(location.search) ||
  matchMedia('(prefers-reduced-motion: reduce)').matches;
let colors = readColors();

// ---- The theme: the reader's clock, unless they chose -------------------

const themeButton = document.getElementById('theme');

function showTheme() {
  themeButton.textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark';
  colors = readColors();
  document.querySelector('meta[name=color-scheme]').content = root.dataset.theme;
  for (const figure of figures) figure.dirty = true;
}

themeButton.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    if (theme === root.dataset.clock) localStorage.removeItem('qc-theme');
    else localStorage.setItem('qc-theme', theme);
  } catch (e) {}
  root.dataset.theme = theme;
  showTheme();
});

function readColors() {
  const style = getComputedStyle(root);
  const name = (key) => `--${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;
  return Object.fromEntries(COLORS.map((key) => [key, style.getPropertyValue(name(key)).trim()]));
}

// ---- The figures ---------------------------------------------------------

const figures = [...document.querySelectorAll('[data-scene]')].map((element) => {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  // The label names the figure; the readout under it says what it shows now.
  const title = element.closest('.chapter').querySelector('h1, h2').textContent;
  canvas.setAttribute('aria-label', `${title}: a figure, described below it`);
  element.querySelector('.stage').append(canvas);
  element.classList.add('live');
  const figure = { element, canvas, ctx: canvas.getContext('2d'), seen: false, dirty: true };
  figure.scene = SCENES[element.dataset.scene](element, kit(figure));
  return figure;
});

function kit(figure) {
  const readout = figure.element.querySelector('.readout');
  return {
    still,
    poster,
    // Moves `now` toward `target`; a still page arrives at once.
    ease(now, target, dt, rate = 8) {
      if (still) return target;
      const step = now + (target - now) * (1 - Math.exp(-dt * rate));
      return Math.abs(step - target) < 1e-4 ? target : step;
    },
    say(words) {
      if (readout) readout.textContent = words;
    },
    on(action, handler) {
      for (const button of figure.element.querySelectorAll(`[data-do="${action}"]`)) {
        button.addEventListener('click', (event) => {
          handler(event.currentTarget);
          figure.dirty = true;
        });
      }
    },
    slide(action, handler) {
      const input = figure.element.querySelector(`[data-do="${action}"]`);
      input.addEventListener('input', () => {
        handler(Number(input.value));
        figure.dirty = true;
        if (!running) requestAnimationFrame(frame);
      });
      return Number(input.value);
    },
    button(action) {
      return figure.element.querySelector(`[data-do="${action}"]`);
    },
    wake() {
      figure.dirty = true;
    },
  };
}

function fit(figure) {
  const { canvas, scene } = figure;
  const width = canvas.parentElement.clientWidth;
  const height = Math.round(width * scene.aspect);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.height = `${height}px`;
    figure.dirty = true;
  }
  figure.width = width;
  figure.height = height;
  figure.ratio = ratio;
}

function paint(figure, time, dt) {
  const { ctx, scene, width, height, ratio } = figure;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const view = new View(ctx, width, height, width / scene.units, 0.5, scene.middle ?? 0.5);
  // A scene answers true while it is still moving, and is drawn again.
  figure.dirty = scene.draw(view, colors, time, dt) === true;
}

const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const figure = figures.find((f) => f.element === entry.target);
    figure.seen = entry.isIntersecting;
    if (figure.seen) figure.dirty = true;
  }
  if (!running) requestAnimationFrame(frame);
});
for (const figure of figures) watcher.observe(figure.element);

let running = false;
let last = 0;
function frame(now) {
  const time = now / 1000;
  const dt = last ? Math.min(time - last, 0.05) : 0;
  last = time;
  running = false;
  for (const figure of figures) {
    if (!figure.seen) continue;
    fit(figure);
    if (figure.dirty || figure.scene.moving) paint(figure, time, dt);
    if (figure.dirty || figure.scene.moving) running = true;
  }
  if (running) requestAnimationFrame(frame);
  else last = 0;
}

addEventListener('resize', () => {
  for (const figure of figures) figure.dirty = true;
  if (!running) requestAnimationFrame(frame);
});

// A click anywhere may have started a motion; make sure the loop is awake.
document.addEventListener('click', () => {
  if (!running) requestAnimationFrame(frame);
});

showTheme();
