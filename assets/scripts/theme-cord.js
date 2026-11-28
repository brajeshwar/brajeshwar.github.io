/* The theme's pull cord: how it moves.
 *
 * theme-toggle.js owns the theme: what is chosen, what is stored, what the
 * button says. This file only makes the button behave like a cord, and asks
 * theme-toggle.js to change the theme through two events on <theme-toggle>:
 * `cord:flip` for the other mode, and `cord:system` to follow the system.
 *
 * Four ways to use it:
 *
 *   A press, or Tab and Enter, or `t`: the theme flips, and the cord drops
 *   until the knob meets the header's rule, then rises, slow and then a snap.
 *
 *   A pull: the cord follows the hand down, as far as the header's rule. Let
 *   go past a short way and the pull flips the theme; the click the browser
 *   sends after it is kept from flipping it back.
 *
 *   A swing, the hidden one: move the knob sideways instead and let go. The
 *   cord bends from the top of the window and springs back like a rubber
 *   band, and the page forgets the reader's choice and follows the system.
 *   The hand's first few pixels decide which it is: mostly down, a pull;
 *   mostly sideways, a swing.
 *
 *   Nothing at all: once a visit, after a long still moment with the knob in
 *   view, a few words beside it say it can be pulled. That once is noted in
 *   the tab's sessionStorage, which the browser forgets when the tab closes.
 *
 * What a pull or a swing did is said for a moment beside the knob, in a
 * whisper that fades in and out. A screen reader skips it; the button's own
 * label already says the same.
 *
 * It moves with the Web Animations API, which the reduced-motion rule in
 * base.scss does not reach. That is deliberate, the same call as on the site
 * the cord comes from: it moves only when a hand moves it.
 */
(function () {
  'use strict';

  var ENOUGH = 8; // px a pull must travel to count
  var SWING = 16; // px a swing must travel to count
  var DECIDE = 6; // px before a gesture is called a pull or a swing
  var STILL = 15000; // ms of stillness before the hint
  var HINT_KEY = 'theme-cord-hint';
  var RISE = 'cubic-bezier(0.75, 0, 0.9, 0.35)';
  var SVG = 'http://www.w3.org/2000/svg';

  var root = document.documentElement;
  var cord, button, knob, header, bend, path, tip;

  // The gesture.
  var start = null;
  var startX = 0;
  var mode = null;
  var limit = 0;
  var drop = 0;
  var sway = 0;
  var swallow = false;
  var motion = null;

  // The swing's springs: the knob (kx, kv) and the cord's middle (cx, cv).
  var length = 1;
  var kx = 0;
  var kv = 0;
  var cx = 0;
  var cv = 0;
  var last = 0;
  var ticking = 0;

  // The whisper and the hint.
  var fading = null;
  var waiting = null;
  var hinted = false;
  var stirs = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel'];

  function ask(name) {
    cord.dispatchEvent(new CustomEvent(name));
  }

  /* ---- Measuring ---- */

  // How far the knob can drop: down to the header's rule.
  function reach() {
    return Math.max(0, header.getBoundingClientRect().bottom - knob.getBoundingClientRect().bottom);
  }

  // The hinge is the cord's top, at the top of the page, which never moves.
  // Lays the bend's drawing from there down, and returns how far below it the
  // knob hangs.
  function hinge() {
    var top = cord.getBoundingClientRect().top + window.scrollY;
    var knobAt = knob.getBoundingClientRect().top + window.scrollY;
    bend.style.top = -top + 'px';
    bend.style.height = Math.max(1, knobAt) + 'px';
    return Math.max(1, knobAt);
  }

  function play(frames, options) {
    if (motion) motion.cancel();
    motion = cord.animate(frames, options);
  }

  /* ---- The swing ---- */

  // How far the knob follows the hand sideways: all the way at first, then
  // less and less, like a rubber band near its stretch, never past 24px.
  function give(dx) {
    return 24 * Math.tanh(dx / 24);
  }

  function draw() {
    var mid = length / 2;
    var lift = (kx * kx) / (2 * length);
    path.setAttribute(
      'd',
      'M 0.5 0 Q ' + (cx + 0.5) + ' ' + mid + ' ' + (kx + 0.5) + ' ' + (length - lift)
    );
    button.style.translate = 'calc(-50% + ' + kx + 'px) ' + -lift + 'px';
    // The knob turns half as far as the cord's end, so it sways, not tips.
    button.style.rotate = (-Math.atan2(kx - cx, mid) * 90) / Math.PI + 'deg';
  }

  function rest() {
    cord.classList.remove('is-bending');
    button.style.translate = '';
    button.style.rotate = '';
    kx = kv = cx = cv = 0;
    ticking = 0;
  }

  // The knob on a soft spring and the cord's middle on a stiffer one that
  // chases it, so the cord bows as the knob moves and straightens as it
  // settles. Frame by frame until all is still.
  function step(now) {
    var dt = Math.min(0.032, (now - (last || now)) / 1000) || 0.016;
    last = now;
    if (start === null) {
      kv += (-90 * kx - 4.5 * kv) * dt;
      kx += kv * dt;
    }
    cv += (320 * (kx / 2 - cx) - 14 * cv) * dt;
    cx += cv * dt;
    draw();
    var settled = Math.abs(kx) + Math.abs(kv) / 20 + Math.abs(cx - kx / 2) < 0.05;
    if (start === null && settled) return rest();
    ticking = window.requestAnimationFrame(step);
  }

  function stretch() {
    cord.classList.add('is-bending');
    if (!ticking) {
      last = 0;
      ticking = window.requestAnimationFrame(step);
    }
  }

  // Keep the click that follows a pull or a swing from flipping the theme.
  function hush() {
    swallow = true;
    window.setTimeout(function () {
      swallow = false;
    }, 400);
  }

  /* ---- The whisper ---- */

  function whisper(text, hold) {
    var fade = 450;
    var out = 900;
    var total = fade + hold + out;
    tip.textContent = text;
    if (fading) fading.cancel();
    fading = tip.animate(
      [
        { opacity: 0 },
        { opacity: 1, offset: fade / total },
        { opacity: 1, offset: (fade + hold) / total },
        { opacity: 0 },
      ],
      { duration: total, easing: 'ease-in-out' }
    );
  }

  // A hand on the knob: whatever the whisper is saying goes quickly.
  function quiet() {
    if (!fading) return;
    var now = Number(getComputedStyle(tip).opacity) || 0;
    fading.cancel();
    fading = now > 0 ? tip.animate([{ opacity: now }, { opacity: 0 }], { duration: 200 }) : null;
  }

  // Where the theme stands, in the whisper's words.
  function said() {
    var theme = root.dataset.theme;
    if (theme !== 'light' && theme !== 'dark') return 'Following the system theme';
    return theme === 'dark' ? 'Dark theme' : 'Light theme';
  }

  /* ---- The hint, once a visit ---- */

  function done() {
    hinted = true;
    stop();
    try {
      sessionStorage.setItem(HINT_KEY, 'shown');
    } catch (e) {}
  }

  function hint() {
    if (document.hidden || header.getBoundingClientRect().bottom <= 0) return wait();
    var dark = button.getAttribute('aria-pressed') === 'true';
    whisper(dark ? 'Pull for light' : 'Pull for dark', 2600);
    done();
  }

  function wait() {
    window.clearTimeout(waiting);
    if (!hinted) waiting = window.setTimeout(hint, STILL);
  }

  function stop() {
    window.clearTimeout(waiting);
    stirs.forEach(function (type) {
      window.removeEventListener(type, wait, { passive: true });
    });
  }

  /* ---- The hand ---- */

  function press(event) {
    quiet();
    if (motion) motion.cancel();
    window.cancelAnimationFrame(ticking);
    rest();
    start = event.clientY;
    startX = event.clientX;
    // Measured once, at rest. The knob moves with the pull, so measuring on
    // every move would shrink the limit under the hand and make it stutter.
    limit = reach();
    length = Math.max(1, hinge());
    drop = 0;
    sway = 0;
    mode = null;
    button.setPointerCapture(event.pointerId);
  }

  function move(event) {
    if (start === null) return;
    var dx = event.clientX - startX;
    var dy = event.clientY - start;
    if (!mode) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < DECIDE) return;
      mode = Math.abs(dx) > Math.abs(dy) ? 'swing' : 'pull';
    }
    if (mode === 'pull') {
      drop = Math.max(0, Math.min(limit, dy));
      cord.style.translate = '0 ' + drop + 'px';
    } else {
      sway = dx;
      kx = give(dx);
      stretch();
    }
  }

  function release() {
    if (start === null) return;
    start = null;
    cord.style.translate = '';

    if (mode === 'swing') {
      // The frames already running carry the knob home from where it was let go.
      hush();
      kv = 0;
      if (Math.abs(sway) < SWING) return;
      ask('cord:system');
      done();
      whisper('Reset to the system theme', 1800);
      return;
    }

    if (drop < ENOUGH) {
      if (drop > 0) {
        play([{ translate: '0 ' + drop + 'px' }, { translate: '0 0' }], {
          duration: 250,
          easing: 'ease-out',
        });
      }
      return;
    }

    ask('cord:flip');
    hush();
    done();
    whisper(said(), 1400);
    play([{ translate: '0 ' + drop + 'px' }, { translate: '0 0' }], {
      duration: 700,
      easing: RISE,
    });
  }

  // Caught on the way down, before theme-toggle.js's own listener on the
  // button, so a swallowed click never reaches it.
  function click(event) {
    if (!event.target.closest('button')) return;
    if (swallow) {
      swallow = false;
      event.stopPropagation();
      return;
    }
    done();
    // theme-toggle.js flips the theme as the click lands; say it a beat later.
    window.setTimeout(function () {
      whisper(said(), 1400);
    }, 0);
    play(
      [
        { translate: '0 0', easing: 'cubic-bezier(0.4, 0, 1, 1)' },
        { translate: '0 ' + reach() + 'px', offset: 0.22, easing: RISE },
        { translate: '0 0' },
      ],
      { duration: 900 }
    );
  }

  /* ---- Setting up ---- */

  function init() {
    cord = document.querySelector('theme-toggle.site-cord');
    button = cord && cord.querySelector('button');
    knob = button && button.querySelector('span');
    header = cord && cord.closest('header');
    if (!knob || !header || !cord.animate) return;

    bend = document.createElementNS(SVG, 'svg');
    path = document.createElementNS(SVG, 'path');
    bend.setAttribute('class', 'site-cord__bend');
    bend.setAttribute('aria-hidden', 'true');
    bend.appendChild(path);
    cord.insertBefore(bend, cord.firstChild);

    tip = document.createElement('span');
    tip.className = 'site-cord__tip';
    tip.setAttribute('aria-hidden', 'true');
    cord.appendChild(tip);

    button.addEventListener('pointerdown', press);
    button.addEventListener('pointermove', move);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    cord.addEventListener('click', click, true);

    try {
      hinted = sessionStorage.getItem(HINT_KEY) === 'shown';
    } catch (e) {}
    if (!hinted) {
      stirs.forEach(function (type) {
        window.addEventListener(type, wait, { passive: true });
      });
      wait();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
