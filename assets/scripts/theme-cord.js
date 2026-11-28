/* The theme's pull cord: how it moves.
 *
 * theme-toggle.js owns the theme: what is chosen, what is stored, what the
 * button says. This file only makes the button behave like a cord, and asks
 * theme-toggle.js for the next step with a `cord:flip` event on
 * <theme-toggle>.
 *
 * Two ways to use it:
 *
 *   A press, or Tab and Enter, or `t`: the theme flips, and the cord drops
 *   until the knob meets the header's rule, then rises, slow and then a snap.
 *
 *   A pull: the cord follows the hand down, as far as the header's rule. Let
 *   go past a short way and the pull flips the theme; the click the browser
 *   sends after it is kept from flipping it back.
 *
 * What changed is said for a moment beside the knob, in a whisper that fades
 * in and out. A screen reader skips it; the button's own label already says
 * the same.
 *
 * It moves with the Web Animations API, which the reduced-motion rule in
 * base.scss does not reach. That is deliberate, the same call as on the site
 * the cord comes from: it moves only when a hand moves it.
 */
(function () {
  'use strict';

  var ENOUGH = 8; // px a pull must travel to count
  var STRAY = 6; // px a hand may wander and still be a press
  var RISE = 'cubic-bezier(0.75, 0, 0.9, 0.35)';

  var root = document.documentElement;
  var cord, button, knob, header, tip;

  var start = null; // where the hand went down, while it is down
  var startX = 0;
  var strayed = false;
  var limit = 0;
  var drop = 0;
  var swallow = false;
  var motion = null;
  var fading = null;

  // How far the knob can drop: down to the header's rule.
  function reach() {
    return Math.max(0, header.getBoundingClientRect().bottom - knob.getBoundingClientRect().bottom);
  }

  // The button is centered on the cord by its CSS `translate: -50% 0`, so a
  // pull moves it with that same property, keeping the -50%, rather than
  // stacking a `transform` on top of it.
  function play(frames, options) {
    if (motion) motion.cancel();
    motion = button.animate(frames, options);
  }

  /* ---- The whisper ---- */

  function whisper(text) {
    var fade = 450;
    var hold = 1400;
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

  /* ---- The hand ---- */

  function press(event) {
    quiet();
    if (motion) motion.cancel();
    start = event.clientY;
    startX = event.clientX;
    strayed = false;
    // Measured once, at rest. The knob moves with the pull, so measuring on
    // every move would shrink the limit under the hand and make it stutter.
    limit = reach();
    drop = 0;
    button.setPointerCapture(event.pointerId);
  }

  function move(event) {
    if (start === null) return;
    var dy = event.clientY - start;
    if (Math.max(Math.abs(dy), Math.abs(event.clientX - startX)) >= STRAY) strayed = true;
    drop = Math.max(0, Math.min(limit, dy));
    button.style.translate = '-50% ' + drop + 'px';
  }

  function release() {
    if (start === null) return;
    start = null;
    button.style.translate = '';

    // A hand that moved was a pull, or a drag that went nowhere. Either way
    // the click the browser sends next is not a press, so it is kept from
    // flipping the theme (again).
    if (strayed) {
      swallow = true;
      window.setTimeout(function () {
        swallow = false;
      }, 400);
    }
    if (drop === 0) return;

    var flips = drop >= ENOUGH;
    if (flips) {
      cord.dispatchEvent(new CustomEvent('cord:flip'));
      whisper(said());
    }
    play([{ translate: '-50% ' + drop + 'px' }, { translate: '-50% 0' }], {
      duration: flips ? 700 : 250,
      easing: flips ? RISE : 'ease-out',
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
    // theme-toggle.js flips the theme as the click lands; say it a beat later.
    window.setTimeout(function () {
      whisper(said());
    }, 0);
    play(
      [
        { translate: '-50% 0', easing: 'cubic-bezier(0.4, 0, 1, 1)' },
        { translate: '-50% ' + reach() + 'px', offset: 0.22, easing: RISE },
        { translate: '-50% 0' },
      ],
      { duration: 900 }
    );
  }

  function init() {
    cord = document.querySelector('theme-toggle.site-cord');
    button = cord && cord.querySelector('button');
    knob = button && button.querySelector('span');
    header = cord && cord.closest('header');
    if (!knob || !header || !cord.animate) return;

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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
