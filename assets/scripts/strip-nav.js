/* Arrows for the thumbnail strips on the home page.
 *
 * The strip is a plain `overflow-x: auto` scroller, so a trackpad, a touch,
 * a keyboard, or a scrollbar moves it already. The arrows are for a mouse
 * with no sideways wheel. They ship `hidden` and are shown only here, so with
 * JavaScript off they never appear.
 */
(function () {
  'use strict';

  var strips = document.querySelectorAll('.strip__viewport');
  if (!strips.length) return;

  Array.prototype.forEach.call(strips, function (viewport) {
    var strip = viewport.querySelector('.strip');
    var prev = viewport.querySelector('.strip__nav--prev');
    var next = viewport.querySelector('.strip__nav--next');
    if (!strip || !prev || !next) return;

    /* Most of a width, not all of it: a sliver of what went before tells the
       eye the row goes on. */
    function step() {
      return Math.max(160, strip.clientWidth * 0.8);
    }

    /* [WARNING] Choose the behavior here, not through the CSS override. Under
       a reduced-motion preference, `behavior: 'smooth'` was seen not to scroll
       at all, while 'auto' moved at once. */
    var noMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    function behavior() {
      return noMotion && noMotion.matches ? 'auto' : 'smooth';
    }

    function overflows() {
      /* 2px of slack for sub-pixel layout, or the arrows flicker onto a row
         that fits. */
      return strip.scrollWidth - strip.clientWidth > 2;
    }

    /* The arrows stand as tall as the thumbnail. CSS cannot know that height:
       it follows the column width, and the strips have different aspect
       ratios. So the frame is measured and handed to CSS as custom
       properties. Arrows exist only when this runs, so nothing is lost. */
    function measureThumb() {
      var frame = strip.querySelector('.strip__frame');
      if (!frame) return null;
      var f = frame.getBoundingClientRect();
      var v = viewport.getBoundingClientRect();
      /* The offset too: the list has a top padding, so the picture starts
         below the viewport's edge. Measuring it keeps this free of that
         padding's value. */
      return { top: f.top - v.top, height: f.height };
    }

    function sync() {
      var can = overflows();
      prev.hidden = !can;
      next.hidden = !can;
      if (!can) return;

      var thumb = measureThumb();
      if (thumb && thumb.height) {
        viewport.style.setProperty('--strip-thumb-top', thumb.top + 'px');
        viewport.style.setProperty('--strip-thumb-h', thumb.height + 'px');
      }

      var max = strip.scrollWidth - strip.clientWidth;
      prev.disabled = strip.scrollLeft <= 1;
      next.disabled = strip.scrollLeft >= max - 1;
    }

    /* [WARNING] Sync here as well as on scroll. A scroll made by script does
       not always fire `scroll`, and without this an arrow can stay disabled
       at the end of a scrolled row. Once now, for an instant scroll, and
       once after a smooth one has finished. */
    function nudge(direction) {
      strip.scrollBy({ left: direction * step(), behavior: behavior() });
      sync();
      setTimeout(sync, 420);
    }

    prev.addEventListener('click', function () {
      nudge(-1);
    });
    next.addEventListener('click', function () {
      nudge(1);
    });

    // For everything that moves the row without an arrow.
    strip.addEventListener('scroll', sync, { passive: true });

    /* A change of width changes whether the row overflows. Lazy images need
       no watching: each item has a fixed width and an aspect-ratio, so the
       row is settled at first layout. If items ever size to their images,
       listen for load again. */
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(sync).observe(strip);
    } else {
      window.addEventListener('resize', sync);
      window.addEventListener('load', sync);
    }

    sync();
  });
})();
