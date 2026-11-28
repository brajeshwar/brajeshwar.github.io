/* Back to top, on long pages only.
 *
 * A page shorter than LONG_ENOUGH viewports gets no element at all. On a
 * longer one, this decides whether the arrow shows, never where it sits: the
 * row is `position: sticky`, so it floats near the bottom of the viewport and
 * comes to rest in its own place near the end (chrome.scss).
 *
 * The link is a plain <a href="#top">, which HTML defines as the top of the
 * document, so it needs no click handler. The smooth scroll comes from
 * base.scss, and with it the reduced-motion rule.
 *
 * With JavaScript off nothing is inserted, and scrolling up still works.
 */
(function () {
  'use strict';

  var LONG_ENOUGH = 2.5; // page must be this many viewports tall to bother
  var SHOW_AFTER = 1; // ...and the reader this many viewports down

  if (document.documentElement.scrollHeight <= window.innerHeight * LONG_ENOUGH) return;

  /* On a post, just above the previous and next bar, so the bar can sit tight
     to the footer. Elsewhere, just above the footer.

     `body > footer`, not `footer`: a bare selector takes the first one in the
     document, so a post with a <footer> of its own would pull this row into
     the middle of the article. */
  var anchor = document.querySelector('.post-nav') || document.querySelector('body > footer');
  if (!anchor) return;

  var row = document.createElement('div');
  row.className = 'back-to-top-row';

  var link = document.createElement('a');
  link.className = 'back-to-top';
  link.href = '#top';
  /* The arrow is the whole control. aria-label names it for anyone not
     looking; `title` gives the same words as a tooltip. */
  link.setAttribute('aria-label', 'Back to top');
  link.title = 'Back to top';
  /* An inline SVG, not an arrow character, which renders at a different
     weight in every font. Phosphor's arrow-up, like every icon on the site. */
  link.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" ' +
    'viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31' +
    'L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"/></svg>';

  row.appendChild(link);
  /* On a post this lands inside <main>, where .post-nav lives, so sticky is
     bounded by main rather than body. Main spans the whole article, which is
     travel enough. */
  anchor.parentNode.insertBefore(row, anchor);

  /* Shown once the reader is SHOW_AFTER viewports down. Scroll fires more
     often than the page paints, so the work waits for an animation frame. */
  var shown = false;
  var queued = false;

  function apply() {
    queued = false;
    var want = window.scrollY > window.innerHeight * SHOW_AFTER;
    if (want === shown) return;
    shown = want;
    row.classList.toggle('is-visible', want);
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(apply);
  }

  apply(); // deep-linked partway down
  window.addEventListener('scroll', onScroll, { passive: true });
})();
