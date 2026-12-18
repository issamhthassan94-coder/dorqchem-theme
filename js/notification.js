/*!
 * Dorq Theme - notification.js (v1.0.0)
 * Independent dismissible notification bar state manager.
 * License: DorqChem Internal / MIT-compatible
 */
(function (window, document) {
  'use strict';

  var STORAGE_KEY = 'dorq_notification_dismiss_until';

  function getDismissUntil() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? parseInt(raw, 10) : 0;
    } catch (_) {
      return 0;
    }
  }

  function setDismissFor(seconds) {
    try {
      var until = Date.now() + Math.max(0, seconds) * 1000;
      window.localStorage.setItem(STORAGE_KEY, String(until));
    } catch (_) {}
  }

  function init() {
    var checkbox = document.getElementById('forNotification');
    if (!checkbox) return;

    var maxAgeAttr = checkbox.getAttribute('data-max-age-sec');
    var maxAgeSec = maxAgeAttr ? parseInt(maxAgeAttr, 10) : 86400;
    if (!Number.isFinite(maxAgeSec) || maxAgeSec <= 0) maxAgeSec = 86400;

    if (Date.now() < getDismissUntil()) {
      checkbox.checked = true;
      return;
    }

    var onChange = function () {
      if (checkbox.checked) {
        setDismissFor(maxAgeSec);
        checkbox.removeEventListener('change', onChange);
      }
    };
    checkbox.addEventListener('change', onChange);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
