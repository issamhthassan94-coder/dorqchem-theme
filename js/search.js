/*!
 * Dorq Theme - search.js (v1.1.0)
 * Independent live search using Blogger JSON feed with safe DOM rendering.
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  var DEBOUNCE_MS = 280;
  var MAX_RESULTS = 8;

  function renderResults(container, entries, query) {
    container.textContent = '';

    if (!entries || !entries.length) {
      var empty = document.createElement('div');
      empty.className = 'dq-search-empty';
      empty.textContent = 'لا توجد نتائج لـ «' + query + '»';
      container.appendChild(empty);
      return;
    }

    var ul = document.createElement('ul');
    ul.className = 'dq-search-list';

    entries.forEach(function (entry) {
      var title = entry.title && entry.title.$t ? entry.title.$t : 'بدون عنوان';
      var links = entry.link || [];
      var altLink = links.find(function (l) { return l.rel === 'alternate'; });
      var href = altLink ? altLink.href : '#';

      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = href;
      a.textContent = title;
      li.appendChild(a);
      ul.appendChild(li);
    });

    container.appendChild(ul);
  }

  function initLiveSearch() {
    var input = document.querySelector('[data-dorq-search-input], #search-input');
    var resultsBox = document.querySelector('[data-dorq-search-results]');
    if (!input) return;

    if (!resultsBox) {
      resultsBox = document.createElement('div');
      resultsBox.className = 'dq-search-results';
      resultsBox.setAttribute('data-dorq-search-results', '1');
      resultsBox.setAttribute('role', 'listbox');
      resultsBox.hidden = true;
      if (input.parentNode) input.parentNode.appendChild(resultsBox);
    }

    var timer = null;
    var controller = null;

    function runSearch(query) {
      if (controller && controller.abort) controller.abort();
      controller = 'AbortController' in window ? new AbortController() : null;

      var url = '/feeds/posts/summary?alt=json&max-results=' + MAX_RESULTS + '&q=' + encodeURIComponent(query);
      var opts = controller ? { signal: controller.signal, credentials: 'same-origin' } : { credentials: 'same-origin' };

      fetch(url, opts)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          var entries = data && data.feed && data.feed.entry ? data.feed.entry : [];
          renderResults(resultsBox, entries, query);
          resultsBox.hidden = false;
        })
        .catch(function (err) {
          if (err && err.name === 'AbortError') return;
          resultsBox.hidden = true;
        });
    }

    input.addEventListener('input', function () {
      var q = input.value.trim();
      if (timer) clearTimeout(timer);
      if (q.length < 2) {
        resultsBox.hidden = true;
        resultsBox.textContent = '';
        return;
      }
      timer = setTimeout(function () { runSearch(q); }, DEBOUNCE_MS);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        resultsBox.hidden = true;
        input.blur();
      }
    });

    document.addEventListener('click', function (e) {
      if (!resultsBox.hidden && e.target !== input && !resultsBox.contains(e.target)) {
        resultsBox.hidden = true;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLiveSearch);
  } else {
    initLiveSearch();
  }
})(window, document);
