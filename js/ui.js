/*!
 * Dorq Theme - ui.js (v1.1.0)
 * Independent UI helpers: expandable dropdowns, Escape close, scroll-to-top, safe external links.
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  function initAccordions() {
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest ? e.target.closest('[data-dorq-toggle]') : null;
      if (!trigger) return;

      var targetId = trigger.getAttribute('data-dorq-toggle');
      var target = targetId ? document.getElementById(targetId) : trigger.nextElementSibling;
      if (!target) return;

      var expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      target.hidden = expanded;
    });
  }

  function initEscapeClose() {
    var modalCheckboxes = ['offNav', 'forAppearance', 'forSearch', 'forBookmark', 'forTranslate', 'forComments'];
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      modalCheckboxes.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.type === 'checkbox' && el.checked) {
          el.checked = false;
        }
      });
    });
  }

  function initScrollTop() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-dorq-top]') : null;
      if (!btn) return;
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function hardenExternalLinks() {
    var origin = window.location.origin;
    var links = document.querySelectorAll('a[target="_blank"]');
    links.forEach(function (a) {
      try {
        if (a.href && a.href.indexOf(origin) !== 0) {
          var rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
          if (rel.indexOf('noopener') === -1) rel.push('noopener');
          if (rel.indexOf('noreferrer') === -1) rel.push('noreferrer');
          a.setAttribute('rel', rel.join(' '));
        }
      } catch (_) {}
    });
  }

  function boot() {
    initAccordions();
    initEscapeClose();
    initScrollTop();
    hardenExternalLinks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window, document);
