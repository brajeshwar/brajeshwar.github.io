/* Random post: the whole of /random/.
 *
 * The page carries every post URL inline, pipe-separated, in
 * <script type="text/plain" id="random-index">. This picks one and goes
 * there, with nothing fetched. Why the list lives in the HTML and not in a
 * file under /assets/ is in _pages/random.html.
 *
 * `location.replace`, not `location.href`: it takes /random/ out of the
 * history, so Back returns to wherever Random was clicked instead of landing
 * here and being sent forward again.
 *
 * With JavaScript off, the page's build-time pick is already a real link.
 */
(function () {
  'use strict';

  var el = document.getElementById('random-index');
  if (!el) return;

  var urls = el.textContent.split('|');
  if (!urls.length) return;

  /* Never the post the reader just came from: rare, but when it happens it
     looks like a broken button. Compared on pathname alone, and wrapped,
     because `new URL` throws on an empty or opaque referrer. */
  var from = '';
  try {
    from = new URL(document.referrer).pathname;
  } catch (e) {
    /* no usable referrer — nothing to exclude */
  }

  if (from) {
    var others = urls.filter(function (u) {
      return u !== from;
    });
    // A list of one would filter down to nothing.
    if (others.length) urls = others;
  }

  location.replace(urls[Math.floor(Math.random() * urls.length)]);
})();
