/* Site search: the Cmd K palette and the /search/ page, in one script.
 * See _docs/search.md.
 *
 * Both mount the same Pagefind Modular UI: the palette in a popup over the
 * page, /search/ inline. The trigger is a real link to /search/, which is
 * the whole of search with JavaScript off. The palette loads the UI when it
 * first opens, and Pagefind loads its index on the first keystroke. /search/
 * loads at once, since the reader came for it. If Pagefind cannot load, a
 * message says so instead of navigating away.
 *
 * [WARNING] The ready-guard at the foot of this file is load-bearing.
 * Cloudflare Rocket Loader runs scripts after DOMContentLoaded has fired, so
 * a bare DOMContentLoaded listener never runs in production, though it works
 * on localhost. The guard calls init() at once when the event has passed;
 * theme-toggle.js and sidenotes.js keep the same one. See _docs/javascript.md.
 */
(function () {
  'use strict';

  var BUNDLE = '/pagefind/'; // baseurl is '' — Pagefind lives at the site root
  var loading = null,
    instance = null;
  var trigger, panel, backdrop, pageRoot;

  function loadModular() {
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = BUNDLE + 'pagefind-modular-ui.css';
      document.head.appendChild(link);

      var s = document.createElement('script');
      s.src = BUNDLE + 'pagefind-modular-ui.js';
      s.onload = resolve;
      s.onerror = function () {
        loading = null;
        reject();
      }; // allow a retry
      document.head.appendChild(s);
    });
    return loading;
  }

  /* One Instance for each mount. An Instance owns its query, so a shared one
     would echo the palette's query into the page behind it. They share the
     loaded bundle, which is the part with a cost. */
  function mount(sel) {
    var M = window.PagefindModularUI;
    if (!M) return null;
    var inst = new M.Instance({ bundlePath: BUNDLE, showImages: false });
    inst.add(new M.Input({ containerElement: sel.input }));
    inst.add(new M.Summary({ containerElement: sel.summary }));
    inst.add(new M.ResultList({ containerElement: sel.results, showImages: false }));
    return inst;
  }

  function ensureUI() {
    return loadModular().then(function () {
      if (!instance) {
        instance = mount({
          input: '#header-search-input',
          summary: '#header-search-summary',
          results: '#header-search-results',
        });
      }
    });
  }

  function focusIn(root) {
    var input = root && root.querySelector('.pagefind-modular-input');
    if (input) input.focus();
    return !!input;
  }

  function focusInput() {
    focusIn(panel);
  }

  function showError() {
    var results = panel.querySelector('#header-search-results');
    if (results) {
      results.innerHTML =
        '<p class="site-search__error">Search isn’t available right now. ' +
        '<a href="' +
        trigger.getAttribute('href') +
        '">Open the search page →</a></p>';
    }
  }

  // The page is itself the fallback, so this points at the archives.
  function showPageError() {
    var results = document.getElementById('page-search-results');
    if (results) {
      results.innerHTML =
        '<p class="site-search__error">Search isn’t available right now. ' +
        '<a href="/archives/">Browse the archives →</a></p>';
    }
  }

  // /search/ mounts at once: waiting would only add a blank frame.
  function initPage() {
    pageRoot = document.getElementById('page-search');
    if (!pageRoot) return false;
    loadModular().then(function () {
      mount({
        input: '#page-search-input',
        summary: '#page-search-summary',
        results: '#page-search-results',
      });
      focusIn(pageRoot);
    }, showPageError);
    return true;
  }

  function isOpen() {
    return !panel.hidden;
  }

  function open() {
    if (isOpen()) {
      focusInput();
      return;
    }
    panel.hidden = false;
    backdrop.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    ensureUI().then(focusInput, showError);
  }

  function close() {
    panel.hidden = true;
    backdrop.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  }

  /* A bare key typed into a field is a character, not a shortcut, or "/"
     could never be typed into a search box. Only fields that take text
     count; on a focused button the shortcut still works. */
  var TEXT_INPUTS =
    /^(text|search|email|url|tel|password|number|date|month|week|time|datetime-local)$/;

  function isTyping(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    var tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return tag === 'INPUT' && TEXT_INPUTS.test((el.type || 'text').toLowerCase());
  }

  function onKeydown(e) {
    // ⌘K / Ctrl+K toggles search from anywhere.
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      /* On /search/ the page has its own field, so the shortcut moves the
         cursor there rather than open a second box over it. */
      if (pageRoot && !isOpen() && focusIn(pageRoot)) return;
      isOpen() ? close() : open();
      return;
    }

    /* "/" only opens; a second "/" types a slash into the box. With Cmd,
       Ctrl, or Alt held it belongs to the browser. Shift is allowed, since on
       many layouts "/" is a shifted key, and e.key reports the character. */
    if (
      e.key === '/' &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !isOpen() &&
      !isTyping(e.target)
    ) {
      e.preventDefault();
      if (pageRoot && focusIn(pageRoot)) return; // same reason as ⌘K above
      open();
      return;
    }

    if (e.key === 'Escape' && isOpen()) {
      e.preventDefault();
      close();
    }
  }

  function init() {
    // Before the header checks, so /search/ works even without the header.
    initPage();

    var root = document.querySelector('site-search');
    if (!root) return;
    trigger = root.querySelector('.site-search__trigger');
    panel = root.querySelector('.site-search__panel');
    backdrop = root.querySelector('.site-search__backdrop');
    if (!trigger || !panel) return;

    /* The markup says ⌘K. Once the keys are known to work, name both, with
       this machine's modifier. */
    var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || '');
    trigger.title = 'Search (' + (isMac ? '\u2318K' : 'Ctrl K') + ' or /)';

    var hint = root.querySelector('.site-search__hint');
    if (hint && !isMac) hint.textContent = 'Ctrl K';

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      open();
    });
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', onKeydown);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
