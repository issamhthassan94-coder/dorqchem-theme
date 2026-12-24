/**
 * DorqChem Theme — Maintenance Countdown (v1.2.0)
 * Independent ES6 module for dorqchem.com
 */
(function (PU, window, document) {
  'use strict';

  function getParts(targetMs) {
    let remaining = Math.max(0, targetMs - Date.now());
    const sec = 1000;
    const min = 60 * sec;
    const hour = 60 * min;
    const day = 24 * hour;
    const year = 365 * day;

    const years = Math.floor(remaining / year); remaining %= year;
    const days = Math.floor(remaining / day); remaining %= day;
    const hours = Math.floor(remaining / hour); remaining %= hour;
    const minutes = Math.floor(remaining / min); remaining %= min;
    const seconds = Math.floor(remaining / sec);

    return { years, days, hours, minutes, seconds, remaining: Math.max(0, targetMs - Date.now()) };
  }

  function renderTimer(el, parts) {
    let html = '';
    if (parts.years > 0) {
      html += `<div data-time='${parts.years}' data-text='${parts.years > 1 ? 'years' : 'year'}'></div>`;
    }
    if (parts.days > 0) {
      html += `<div data-time='${parts.days}' data-text='${parts.days > 1 ? 'days' : 'day'}'></div>`;
    }
    html += `<div data-time='${parts.hours}' data-text='${parts.hours > 1 ? 'hours' : 'hour'}'></div>`;
    html += `<div data-time='${parts.minutes}' data-text='${parts.minutes > 1 ? 'minutes' : 'minute'}'></div>`;
    html += `<div data-time='${parts.seconds}' data-text='${parts.seconds > 1 ? 'seconds' : 'second'}'></div>`;
    el.innerHTML = html;
  }

  function initMaintenance() {
    if (!PU || (PU.vw && PU.vw.iBt)) return;
    const wrap = document.querySelector('.mtmW');
    if (!wrap) return;

    if (PU.vw && PU.vw.iAd) {
      wrap.remove();
      return;
    }

    const rawDate = wrap.getAttribute('data-ending-date') || '';
    const targetMs = new Date(rawDate).getTime();
    if (Number.isNaN(targetMs) || targetMs <= Date.now()) return;

    const timerEl = document.createElement('div');
    timerEl.className = 'mtmT';
    wrap.appendChild(timerEl);

    let timerId = null;
    const tick = () => {
      const parts = getParts(targetMs);
      if (parts.remaining <= 0) {
        if (timerId) clearInterval(timerId);
        timerEl.remove();
        return;
      }
      renderTimer(timerEl, parts);
    };

    tick();
    timerId = setInterval(tick, 1000);

    if (PU.lz && typeof PU.iAdm === 'function') {
      PU.lz.then(() => PU.iAdm()).then((isAdmin) => {
        if (isAdmin) {
          if (timerId) clearInterval(timerId);
          wrap.remove();
        }
      }).catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMaintenance, { once: true });
  } else {
    initMaintenance();
  }
})(window.PU, window, document);
