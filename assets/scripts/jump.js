/* Glide to an anchor: quick off the mark, then a long, soft landing.
 *
 * CSS can say `scroll-behavior: smooth` but not how, and the browser's own
 * curve is slow to start on a long page. This moves the page for a click on
 * any link to a place on the same page, then hands over to the browser by
 * setting the address, so :target, the Back button, and keyboard focus work
 * as they always do.
 *
 * It stays out of the way for a modified click, a link another script has
 * answered, and a reader who asks for less motion. A wheel, a touch, or a key
 * stops the glide where it is.
 *
 * To see it on a computer set to reduce motion, add ?motion=on to the address.
 *
 * With JavaScript off, base.scss's smooth scrolling does the job.
 */
(function () {
  'use strict';

  var SHORTEST = 450; // milliseconds, for a hop to the next heading
  var LONGEST = 900; // ...and for the length of a long page
  var INTERRUPTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var asked = new URLSearchParams(window.location.search).get('motion') || '';
  var insisted = asked.toLowerCase() === 'on';
  var stop = null;

  /* Starts from rest, is nearly a third of the way there in a sixth of the time,
     and spends the second half settling. */
  function ease(t) {
    return 1 - Math.pow(1 - Math.pow(t, 1.5), 5);
  }

  function topOf(target) {
    if (!target) return 0;
    var margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    var end = document.documentElement.scrollHeight - window.innerHeight;
    var top = target.getBoundingClientRect().top + window.scrollY - margin;
    return Math.max(0, Math.min(top, end));
  }

  function glide(target, hash) {
    if (stop) stop();

    var from = window.scrollY;
    var distance = Math.abs(topOf(target) - from);
    var duration = Math.min(LONGEST, SHORTEST + distance / 20);
    var began = performance.now();
    var frame = requestAnimationFrame(step);

    function step(now) {
      var t = Math.min(1, Math.max(0, (now - began) / duration));
      // Measured every frame: pictures loading on the way can move the target.
      var top = from + (topOf(target) - from) * ease(t);
      window.scrollTo({ top: top, behavior: 'instant' });
      if (t < 1) {
        frame = requestAnimationFrame(step);
        return;
      }
      stop();
      window.location.hash = hash;
    }

    stop = function () {
      cancelAnimationFrame(frame);
      INTERRUPTS.forEach(function (type) {
        window.removeEventListener(type, stop);
      });
      stop = null;
    };
    INTERRUPTS.forEach(function (type) {
      window.addEventListener(type, stop, { passive: true });
    });
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (reduced.matches && !insisted) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    var link = event.target.closest('a[href^="#"]');
    if (!link || link.target === '_blank') return;

    var hash = link.getAttribute('href');
    var target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target && hash !== '#top') return; // nowhere to go; leave it to the browser

    event.preventDefault();
    glide(target, hash);
  });
})();
