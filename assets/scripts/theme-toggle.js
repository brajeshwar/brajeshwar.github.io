/* Theme toggle: the system's mode, its opposite, or the system's own pinned.
 *
 * The page arrives already in the right mode. The no-flash snippet in
 * default.html reads the saved choice and sets data-theme before first
 * paint; this file only wires the button and keeps it honest.
 *
 * Each press takes one step round three: from following the system to its
 * opposite, then to the system's own mode, pinned, then back to following
 * the system. So the first press always changes what the reader sees, and
 * the third, which looks the same, is the one that lets the system lead
 * again. Light and dark are saved; following the system saves nothing.
 *
 * The button is the knob of a pull cord. theme-cord.js makes it move, and
 * asks for the next step with a `cord:flip` event on <theme-toggle>.
 *
 * With JavaScript off the cord is hidden (chrome.scss) and the page simply
 * follows the system.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var button;

  function systemMode() {
    return system.matches ? 'dark' : 'light';
  }

  function currentMode() {
    var t = root.dataset.theme;
    return t === 'light' || t === 'dark' ? t : systemMode();
  }

  function opposite(mode) {
    return mode === 'dark' ? 'light' : 'dark';
  }

  // Where the next press goes: 'light', 'dark', or 'auto'.
  function next() {
    var t = root.dataset.theme;
    if (t !== 'light' && t !== 'dark') return opposite(systemMode());
    return t === systemMode() ? 'auto' : systemMode();
  }

  // aria-pressed says whether the page is dark; the title says where a press goes.
  function show() {
    button.setAttribute('aria-pressed', currentMode() === 'dark' ? 'true' : 'false');
    var to = next();
    button.title = to === 'auto' ? 'Follow the system' : 'Switch to ' + to;
  }

  function choose(theme) {
    var follow = theme === 'auto';
    root.dataset.theme = theme;
    document.querySelector('meta[name=color-scheme]').content = follow ? 'light dark' : theme;
    try {
      if (follow) localStorage.removeItem('theme');
      else localStorage.setItem('theme', theme);
    } catch (e) {}
    show();
  }

  function init() {
    button = document.querySelector('theme-toggle .theme-toggle');
    if (!button) return;

    function flip() {
      choose(next());
    }

    button.addEventListener('click', flip);
    button.parentElement.addEventListener('cord:flip', flip);
    system.addEventListener('change', show);
    show();

    // The old appearance panel kept four more settings. Nothing reads them now.
    try {
      ['palette', 'font', 'textsize', 'accent'].forEach(function (k) {
        localStorage.removeItem(k);
      });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
