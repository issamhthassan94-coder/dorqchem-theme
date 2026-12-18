/*!
 * Dorq Theme - toc.js (v1.1.0)
 * Independent Table of Contents generator with IntersectionObserver active state.
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  function slugify(text, index) {
    var base = String(text || '')
      .trim()
      .toLowerCase()
      .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60);
    return (base || 'sec') + '-' + (index + 1);
  }

  function buildToc() {
    var postBody = document.getElementById('postBody');
    var tocHost = document.querySelector('[data-dorq-toc], #table-of-contents, .toc-auto');
    if (!postBody || !tocHost) return;
    if (tocHost.getAttribute('data-dorq-toc-ready') === '1') return;

    var headings = Array.prototype.slice.call(postBody.querySelectorAll('h2, h3')).filter(function (h) {
      return h.textContent.trim().length > 0 && !h.closest('.dorq-card');
    });

    if (headings.length < 2) {
      tocHost.hidden = true;
      return;
    }

    var usedIds = {};
    var list = document.createElement('ol');
    list.className = 'dq-toc-list';
    var linkById = {};

    headings.forEach(function (h, i) {
      if (!h.id) {
        var candidate = slugify(h.textContent, i);
        while (usedIds[candidate] || document.getElementById(candidate)) {
          candidate += '-' + (i + 1);
        }
        h.id = candidate;
      }
      usedIds[h.id] = true;

      var li = document.createElement('li');
      li.className = h.tagName === 'H3' ? 'dq-toc-sub' : 'dq-toc-item';

      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      a.addEventListener('click', function (e) {
        e.preventDefault();
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', '#' + h.id);
        }
      });

      li.appendChild(a);
      list.appendChild(li);
      linkById[h.id] = a;
    });

    tocHost.textContent = '';
    tocHost.appendChild(list);
    tocHost.setAttribute('data-dorq-toc-ready', '1');
    tocHost.hidden = false;

    // Active heading highlight on scroll
    if ('IntersectionObserver' in window) {
      var activeId = null;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            if (activeId && linkById[activeId]) {
              linkById[activeId].classList.remove('is-active');
            }
            if (linkById[id]) {
              linkById[id].classList.add('is-active');
              activeId = id;
            }
          }
        });
      }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });

      headings.forEach(function (h) { observer.observe(h); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildToc);
  } else {
    buildToc();
  }
})(window, document);
