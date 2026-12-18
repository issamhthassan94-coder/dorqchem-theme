/*!
 * Dorq Theme - middle-ads.js (v1.0.0)
 * Safe in-article ad placement that avoids chemistry cards, tables, and MathJax equations.
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  function isUnsafeTarget(el) {
    if (!el) return true;
    if (el.closest('.dorq-card, table, .table-copy-wrapper, details.chem-details, mjx-container, pre, blockquote')) {
      return true;
    }
    return false;
  }

  function placeMiddleAds() {
    var postBody = document.getElementById('postBody');
    if (!postBody) return;

    var adSlots = document.querySelectorAll('[data-dorq-mid-ad], .midAd');
    if (!adSlots.length) return;

    var paragraphs = Array.prototype.slice.call(postBody.querySelectorAll(':scope > p')).filter(function (p) {
      return !isUnsafeTarget(p) && p.textContent.trim().length > 40;
    });

    if (paragraphs.length < 4) return;

    adSlots.forEach(function (adEl, idx) {
      if (adEl.getAttribute('data-dorq-placed') === '1') return;

      var ratio = (idx + 1) / (adSlots.length + 1);
      var targetIndex = Math.min(paragraphs.length - 2, Math.max(1, Math.floor(paragraphs.length * ratio)));
      var targetP = paragraphs[targetIndex];

      if (targetP && targetP.parentNode) {
        targetP.parentNode.insertBefore(adEl, targetP.nextSibling);
        adEl.setAttribute('data-dorq-placed', '1');
        adEl.hidden = false;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', placeMiddleAds);
  } else {
    placeMiddleAds();
  }
})(window, document);
