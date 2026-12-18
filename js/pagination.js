/*!
 * Dorq Theme - pagination.js (v1.0.0)
 * Independent Blogger pagination (AJAX Load More + graceful fallback).
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  function initLoadMore() {
    var pager = document.querySelector('[data-dorq-pager]');
    var container = document.querySelector('[data-dorq-posts], .blogPts');
    if (!pager || !container) return;

    var btn = pager.querySelector('[data-dorq-load-more], a.o');
    if (!btn) return;

    var nextUrl = btn.getAttribute('data-next-url') || btn.getAttribute('href');
    if (!nextUrl || nextUrl === '#') return;

    var loading = false;

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (loading || !nextUrl) return;
      loading = true;
      btn.setAttribute('aria-busy', 'true');
      var originalLabel = btn.textContent;
      btn.textContent = btn.getAttribute('data-loading-text') || 'جاري التحميل...';

      fetch(nextUrl, { credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (html) {
          var parser = new DOMParser();
          var doc = parser.parseFromString(html, 'text/html');
          var newPosts = doc.querySelectorAll('[data-dorq-posts] > *, .blogPts > article, .blogPts > .ntry');

          newPosts.forEach(function (node) {
            container.appendChild(document.importNode(node, true));
          });

          var newBtn = doc.querySelector('[data-dorq-load-more], [data-dorq-pager] a.o');
          var newUrl = newBtn ? (newBtn.getAttribute('data-next-url') || newBtn.getAttribute('href')) : '';

          if (newUrl && newUrl !== '#') {
            nextUrl = newUrl;
            btn.setAttribute('href', newUrl);
            btn.textContent = originalLabel;
          } else {
            nextUrl = '';
            btn.disabled = true;
            btn.textContent = btn.getAttribute('data-end-text') || 'لا توجد مقالات أخرى';
            btn.classList.add('is-end');
          }
        })
        .catch(function () {
          // Graceful fallback: navigate normally to next page URL
          window.location.href = nextUrl;
        })
        .finally(function () {
          loading = false;
          btn.removeAttribute('aria-busy');
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoadMore);
  } else {
    initLoadMore();
  }
})(window, document);
