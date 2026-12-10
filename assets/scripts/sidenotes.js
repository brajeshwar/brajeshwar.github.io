/* Sidenotes, made from the footnotes kramdown already writes.
 * See _docs/sidenotes.md.
 *
 * Where the reading column has room to its right, each footnote becomes an
 * <aside> beside its reference, and the block at the foot hides. Hovering or
 * focusing a reference lights up its note and dims the rest, and the other
 * way round. Where there is no room, a tapped reference opens its note just
 * below the paragraph, and a second tap closes it. With JavaScript off, the
 * footnotes stay at the foot.
 */
(function () {
  'use strict';

  var MIN_GUTTER_REM = 17; // the room a note needs beside the column
  var FLASH_MS = 1500; // spotlight duration when a reference is clicked
  var items = [];

  function rootFontPx() {
    return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  }
  function rem(n) {
    return n * rootFontPx();
  }

  function escapeId(id) {
    if (window.CSS && CSS.escape) return CSS.escape(id);
    return id.replace(/([:.[\]])/g, '\\$1');
  }

  function collect() {
    items = [];
    /* Anything at the reading measure, not only a post's <article>, so a
       hand-written page gets sidenotes the same way. One without footnotes,
       like .post-nav, is skipped. */
    var articles = document.querySelectorAll('.container-ideal');
    Array.prototype.forEach.call(articles, function (article) {
      var fnBlock = article.querySelector('.footnotes');
      if (!fnBlock) return;
      var refs = article.querySelectorAll('sup[id^="fnref"]');
      if (!refs.length) return;
      items.push({
        el: article,
        fnBlock: fnBlock,
        refs: refs,
        notes: [],
        byId: {},
        inlines: {},
        activeId: null,
        flashTimer: null,
      });
    });
  }

  function clear(item) {
    deactivate(item);
    item.notes.forEach(function (n) {
      n.remove();
    });
    item.notes = [];
    item.byId = {};
    item.el.classList.remove('has-sidenotes');
  }

  /* Is there room for notes to the right of the column? Measured against the
     article's parent, the band the gutter lives in, not the viewport, which
     on a wide screen reports room the band does not have. */
  function gutterFits(article) {
    var rect = article.getBoundingClientRect();
    var band = (article.parentElement || document.body).getBoundingClientRect();
    var rightSpace = band.right - rect.right;
    return rightSpace >= rem(MIN_GUTTER_REM);
  }

  function noteIdForRef(ref) {
    var a = ref.querySelector('a[href^="#fn"]') || ref.querySelector('a');
    var href = a && a.getAttribute('href');
    return href && href.charAt(0) === '#' ? href.slice(1) : null;
  }

  function refsForId(item, id) {
    return Array.prototype.filter.call(item.refs, function (ref) {
      return noteIdForRef(ref) === id;
    });
  }

  function buildNote(li, number, className) {
    var aside = document.createElement('aside');
    aside.className = className;

    var ref = document.createElement('span');
    ref.className = 'sidenote-ref';
    ref.textContent = number;
    aside.appendChild(ref);

    var clone = li.cloneNode(true);
    var back = clone.querySelector('.reversefootnote');
    if (back) back.remove();
    while (clone.firstChild) aside.appendChild(clone.firstChild);
    return aside;
  }

  /* Wide media reaches past the column into the gutter, and a note must not
     sit on it. This returns the vertical ranges that media takes, relative to
     the article's top, so a note can be pushed below. */
  function collectObstacles(item, articleRect) {
    var edge = articleRect.right + rem(1); // past this line = in the gutter
    /* Keep this in step with the `.post figure` rule in post.scss: the CSS
       widens the media, and only this moves the notes out of its way. A
       figure that stays in the column is dropped by the edge test below. */
    var els = item.el.querySelectorAll(
      'figure, .full, .large, .gallery, aside.right, .aside.right'
    );
    var list = [];
    Array.prototype.forEach.call(els, function (el) {
      var r = el.getBoundingClientRect();
      if (r.height === 0 || r.right <= edge) return;
      list.push({ top: r.top - articleRect.top, bottom: r.bottom - articleRect.top });
    });
    list.sort(function (a, b) {
      return a.top - b.top;
    });
    return list;
  }

  /* The exact height, fractions and all. offsetHeight rounds, and a note
     that ends a fraction of a pixel past the band still overlaps it. */
  function heightOf(el) {
    return el.getBoundingClientRect().height;
  }

  function place(item) {
    clear(item);
    if (!gutterFits(item.el)) return; // fold back to footnotes
    closeAllInlines(item); // the margin takes over from inline reveals
    item.el.classList.add('has-sidenotes');

    var articleRect = item.el.getBoundingClientRect();
    var articleTop = articleRect.top;
    var obstacles = collectObstacles(item, articleRect);
    var gap = rem(1);
    var lastBottom = 0;
    var seen = {};

    Array.prototype.forEach.call(item.refs, function (ref) {
      var id = noteIdForRef(ref);
      if (!id || seen[id]) return; // skip repeated references
      seen[id] = true;

      var li = item.fnBlock.querySelector('#' + escapeId(id));
      if (!li) return;

      var number = (ref.textContent || '').trim();
      var aside = buildNote(li, number, 'sidenote');
      aside.setAttribute('data-note', id);
      item.el.appendChild(aside);

      var refTop = ref.getBoundingClientRect().top - articleTop;
      var top = Math.max(refTop, lastBottom + gap);
      var height = heightOf(aside);
      obstacles.forEach(function (ob) {
        // dodge wide media in the gutter
        if (top < ob.bottom && top + height > ob.top) top = ob.bottom + gap;
      });
      aside.style.top = top + 'px';
      lastBottom = top + height;
      item.notes.push(aside);
      item.byId[id] = aside;
    });

    if (!fitAbove(item, articleRect, obstacles, gap)) clear(item);
  }

  /* Long notes near the end of a short article run past the band and over
     the footer. Pull the stack up from the bottom, each note no lower than
     the one after it allows, so the last ends where the band does. A note may
     then sit above its reference; hovering still pairs them. If the stack is
     taller than the room, the notes go back to the foot of the article. */
  function fitAbove(item, articleRect, obstacles, gap) {
    var band = (item.el.parentElement || document.body).getBoundingClientRect();
    var floor = band.bottom - articleRect.top;
    for (var i = item.notes.length - 1; i >= 0; i--) {
      var note = item.notes[i];
      var top = parseFloat(note.style.top);
      var height = heightOf(note);
      if (top + height <= floor) break; // this note and those above it fit
      top = floor - height;
      for (var j = obstacles.length - 1; j >= 0; j--) {
        var ob = obstacles[j]; // climb over wide media rather than sit on it
        if (top < ob.bottom && top + height > ob.top) top = ob.top - gap - height;
      }
      if (top < 0) return false;
      note.style.top = top + 'px';
      floor = top - gap;
    }
    return true;
  }

  /* ---- Reference and note light up together ----
     Hover or focus either one; the others dim (.sidenote-focus and .is-active
     in base.scss). */

  function activate(item, id) {
    if (item.activeId === id) return;
    deactivate(item);
    var aside = item.byId[id];
    if (!aside) return;
    item.activeId = id;
    item.el.classList.add('sidenote-focus');
    aside.classList.add('is-active');
    refsForId(item, id).forEach(function (ref) {
      ref.classList.add('is-active');
    });
  }

  function deactivate(item) {
    if (!item.activeId) return;
    var aside = item.byId[item.activeId];
    if (aside) aside.classList.remove('is-active');
    refsForId(item, item.activeId).forEach(function (ref) {
      ref.classList.remove('is-active');
    });
    item.el.classList.remove('sidenote-focus');
    item.activeId = null;
  }

  function flash(item, id) {
    activate(item, id);
    clearTimeout(item.flashTimer);
    item.flashTimer = setTimeout(function () {
      deactivate(item);
    }, FLASH_MS);
  }

  function hoverTarget(e) {
    var el = e.target;
    if (!el || !el.closest) return null;
    return el.closest('sup[id^="fnref"], .sidenote');
  }

  function onHoverIn(item, e) {
    if (!item.el.classList.contains('has-sidenotes')) return;
    var t = hoverTarget(e);
    if (!t) return;
    var id = t.classList.contains('sidenote') ? t.getAttribute('data-note') : noteIdForRef(t);
    if (id) activate(item, id);
  }

  function onHoverOut(item, e) {
    var t = hoverTarget(e);
    if (!t) return;
    if (e.relatedTarget && t.contains(e.relatedTarget)) return;
    deactivate(item);
  }

  /* ---- The note in place, where there is no margin ----
     A tapped reference opens its note after the current block instead of
     jumping to the foot of the page. */

  function toggleInline(item, sup, id) {
    if (item.inlines[id]) {
      closeInline(item, id);
      return;
    }
    closeAllInlines(item); // one open note at a time

    var li = item.fnBlock.querySelector('#' + escapeId(id));
    if (!li) return;

    var panel = buildNote(li, (sup.textContent || '').trim(), 'sidenote-inline');
    panel.setAttribute('data-note', id);

    // After the nearest block, never inside a list or table, where <aside> is invalid.
    var block =
      sup.closest('p, ul, ol, blockquote, figure, table, h1, h2, h3, h4, h5, h6') || sup.parentNode;
    block.insertAdjacentElement('afterend', panel);

    item.inlines[id] = panel;
    setOpen(item, id, true);
  }

  function closeInline(item, id) {
    var panel = item.inlines[id];
    if (!panel) return;
    panel.remove();
    delete item.inlines[id];
    setOpen(item, id, false);
  }

  function closeAllInlines(item) {
    Object.keys(item.inlines).forEach(function (id) {
      closeInline(item, id);
    });
  }

  function setOpen(item, id, open) {
    refsForId(item, id).forEach(function (ref) {
      ref.classList.toggle('is-open', open);
      var a = ref.querySelector('a');
      if (a) a.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function onClick(item, e) {
    if (!e.target || !e.target.closest) return;

    var panel = e.target.closest('.sidenote-inline');
    if (panel && !e.target.closest('a')) {
      // tap the panel (not a link in it) to dismiss
      closeInline(item, panel.getAttribute('data-note'));
      return;
    }

    var sup = e.target.closest('sup[id^="fnref"]');
    if (!sup || !item.el.contains(sup)) return;
    var id = noteIdForRef(sup);
    if (!id) return;

    e.preventDefault();
    if (item.el.classList.contains('has-sidenotes')) {
      flash(item, id); // the note is already in the margin
    } else {
      toggleInline(item, sup, id);
    }
  }

  function wire(item) {
    item.el.addEventListener('mouseover', function (e) {
      onHoverIn(item, e);
    });
    item.el.addEventListener('mouseout', function (e) {
      onHoverOut(item, e);
    });
    item.el.addEventListener('focusin', function (e) {
      onHoverIn(item, e);
    });
    item.el.addEventListener('focusout', function (e) {
      onHoverOut(item, e);
    });
    item.el.addEventListener('click', function (e) {
      onClick(item, e);
    });
  }

  function render() {
    items.forEach(place);
  }

  var timer;
  function onResize() {
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  }

  function init() {
    collect();
    if (!items.length) return;
    items.forEach(wire);
    render();
    window.addEventListener('resize', onResize);
    window.addEventListener('load', render); // images settled
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(render); // fonts settled
    }

    /* Place again whenever an image changes size. The images here carry no
       width or height, so at first layout they are nearly flat, and `load`
       can fire before a cached one is laid out: a note placed then lands on
       the picture once it grows.

       Watch the images, not the article. Placing a note changes the
       article's size, so watching it would loop. */
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(onResize);
      items.forEach(function (item) {
        Array.prototype.forEach.call(item.el.querySelectorAll('img'), function (img) {
          ro.observe(img);
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
