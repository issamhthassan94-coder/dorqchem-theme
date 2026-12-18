/*!
 * Dorq Theme - theme-mode.js (v1.0.0)
 * Independent Dark / Light / System theme manager for DorqChem.
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  var STORAGE_KEY = 'dorq_theme_mode';
  var DARK_CLASS = 'drK';
  var root = document.documentElement;
  var mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }

  function safeSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (_) {}
  }

  function resolveMode(mode) {
    if (mode === 'dark' || mode === 'light') return mode;
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function applyMode(mode, persist) {
    var effective = resolveMode(mode);
    var isDark = effective === 'dark';

    root.classList.toggle(DARK_CLASS, isDark);
    if (document.body) document.body.classList.toggle(DARK_CLASS, isDark);
    root.style.colorScheme = effective;
    root.setAttribute('data-theme', effective);

    var toggleInput = document.getElementById('offMode');
    if (toggleInput && toggleInput.type === 'checkbox') {
      toggleInput.checked = isDark;
    }

    if (persist) {
      safeSet(STORAGE_KEY, mode);
    }

    try {
      window.dispatchEvent(new CustomEvent('dorq:themechange', { detail: { mode: mode, effective: effective } }));
    } catch (_) {}
  }

  function getSavedMode() {
    var saved = safeGet(STORAGE_KEY);
    return (saved === 'dark' || saved === 'light' || saved === 'system') ? saved : 'system';
  }

  function toggleMode() {
    var isCurrentlyDark = root.classList.contains(DARK_CLASS) ||
      (document.body && document.body.classList.contains(DARK_CLASS));
    var next = isCurrentlyDark ? 'light' : 'dark';
    applyMode(next, true);
    return next;
  }

  function init() {
    applyMode(getSavedMode(), false);

    // Sync with existing #offMode checkbox if clicked
    var toggleInput = document.getElementById('offMode');
    if (toggleInput && toggleInput.type === 'checkbox') {
      toggleInput.addEventListener('change', function () {
        applyMode(toggleInput.checked ? 'dark' : 'light', true);
      });
    }

    // Listen to buttons with data-dorq-theme-toggle attribute
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-dorq-theme-toggle]') : null;
      if (!btn) return;
      e.preventDefault();
      toggleMode();
    });

    // Follow OS preference when in 'system' mode
    if (mediaQuery) {
      var onChange = function () {
        if (getSavedMode() === 'system') applyMode('system', false);
      };
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', onChange);
      } else if (mediaQuery.addListener) {
        mediaQuery.addListener(onChange);
      }
    }
  }

  // Expose minimal clean API
  window.DorqTheme = window.DorqTheme || {};
  window.DorqTheme.mode = {
    get: getSavedMode,
    set: function (m) { applyMode(m, true); },
    toggle: toggleMode
  };

  if (document.readyState === 'loading') {
    applyMode(getSavedMode(), false);
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
