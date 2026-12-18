/*!
 * Dorq Theme - dorq-articles.js (v1.0.0)
 * Scientific article tools: MathJax-safe table copy + 60fps reading progress bar.
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  function initTableCopy() {
    var tables = document.querySelectorAll('.post-body table:not(.copy-ready):not(.tr-caption-container):not(.no-copy)');
    tables.forEach(function (table) {
      if (table.closest('.dorq-card')) return;
      table.classList.add('copy-ready');

      var wrapper = document.createElement('div');
      wrapper.className = 'table-copy-wrapper';
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);

      var copyBtn = document.createElement('button');
      copyBtn.className = 'btn-copy-table';
      copyBtn.type = 'button';
      copyBtn.setAttribute('aria-label', 'نسخ الجدول');
      copyBtn.textContent = 'نسخ الجدول';
      wrapper.appendChild(copyBtn);

      copyBtn.addEventListener('click', function () {
        var tempDiv = document.createElement('div');
        var tempTable = table.cloneNode(true);
        tempTable.querySelectorAll('mjx-assistive-mml, script, .mjx-copy-text').forEach(function (el) { el.remove(); });
        tempTable.setAttribute('border', '1');
        tempTable.style.borderCollapse = 'collapse';
        tempDiv.appendChild(tempTable);
        tempDiv.setAttribute('style', 'position:fixed; left:-9999px; top:0;');
        document.body.appendChild(tempDiv);

        var range = document.createRange();
        range.selectNodeContents(tempDiv);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);

        try {
          var ok = document.execCommand('copy');
          copyBtn.textContent = ok ? 'تم نسخ الجدول ✅' : 'تعذّر النسخ';
          if (ok) copyBtn.style.background = '#0f766e';
        } catch (_) {
          copyBtn.textContent = 'خطأ! ❌';
        }

        selection.removeAllRanges();
        document.body.removeChild(tempDiv);

        setTimeout(function () {
          copyBtn.textContent = 'نسخ الجدول';
          copyBtn.style.background = '';
        }, 2000);
      });
    });
  }

  function initReadingProgress() {
    var postBody = document.getElementById('postBody');
    if (!postBody || document.querySelector('.dq-read-progress')) return;

    var wrap = document.createElement('div');
    wrap.className = 'dq-read-progress';
    wrap.setAttribute('aria-hidden', 'true');
    var bar = document.createElement('div');
    bar.className = 'dq-read-progress-bar';
    wrap.appendChild(bar);
    document.body.appendChild(wrap);

    var ticking = false;
    function updateBar() {
      var rect = postBody.getBoundingClientRect();
      var winH = window.innerHeight || document.documentElement.clientHeight;
      var total = postBody.offsetHeight - winH;
      var pct = total > 0 ? Math.min(100, Math.max(0, (-rect.top / total) * 100)) : 100;
      bar.style.width = pct.toFixed(1) + '%';
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateBar);
        ticking = true;
      }
    }, { passive: true });
    updateBar();
  }

  var timer = null;
  function scheduleTableCopy() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(initTableCopy, 150);
  }

  function boot() {
    initTableCopy();
    initReadingProgress();
    var target = document.getElementById('postBody');
    if (target && window.MutationObserver) {
      new MutationObserver(scheduleTableCopy).observe(target, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('load', initTableCopy);
})(window, document);
