/**
 * DorqChem Theme — Numbered Pagination (v1.2.0)
 * Independent ES6 module preserving the PU.numP interface
 * Fixes unclosed SVG tag present in legacy Plus UI markup
 */
(function (PU, window, document) {
  'use strict';
  if (!PU || !PU.exp) return;

  const PREV_ICON = "<svg class='line' viewBox='0 0 24 24'><path d='M9.57 5.92993L3.5 11.9999L9.57 18.0699' stroke-miterlimit='10'></path><path d='M20.5 12H3.67004' stroke-miterlimit='10'></path></svg>";
  const NEXT_ICON = "<svg class='line' viewBox='0 0 24 24'><path d='M14.4301 5.92993L20.5001 11.9999L14.4301 18.0699' stroke-miterlimit='10'></path><path d='M3.5 12H20.33' stroke-miterlimit='10'></path></svg>";

  let parser = null;

  function parseIntParam(searchParams, key) {
    const raw = searchParams.get(key);
    if (!raw) return null;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : null;
  }

  function countJsonPosts(doc) {
    const el = doc.getElementById('json:blogposts');
    const data = PU.pEJ ? PU.pEJ(el) : null;
    return data ? Object.keys(data).length : null;
  }

  function getMaxResultsFromPager(doc) {
    const el = doc.getElementById('json:blogpager');
    const pager = PU.pEJ ? PU.pEJ(el) : null;
    if (!pager) return null;
    for (const key of ['old', 'new']) {
      if (pager[key]) {
        try {
          const val = parseIntParam(new URL(pager[key]).searchParams, 'max-results');
          if (val) return val;
        } catch (e) {}
      }
    }
    return null;
  }

  function detectPerPage(doc, allowPager) {
    return countJsonPosts(doc) || (allowPager ? getMaxResultsFromPager(doc) : null);
  }

  async function fetchWithRetry(url, retries = 4, delayMs = 800) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.text();
      } catch (err) {
        if (attempt === retries) throw err;
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
    return '';
  }

  function renderButtons(container, className, totalPages, currentPage, getPageUrl) {
    const mc = PU.mc || {};
    const esc = PU.eHTML || ((s) => String(s || ''));
    container.classList.add(className);

    let html = '';
    if (currentPage - 1 === 0) {
      html += `<div class='nwLnk nPst'>${PREV_ICON}</div>`;
    }

    for (let p = 1; p <= totalPages; p++) {
      if (p === currentPage) {
        html += `<div class='nPst' data-text='${p}'></div>`;
      } else if (p === currentPage - 1) {
        html += `<button type='button' class='nwLnk' aria-label='${esc(mc.previous || 'Previous')}' data-text='${p}' data-page='${p}'>${PREV_ICON}</button>`;
      } else if (p === currentPage + 1) {
        html += `<button type='button' class='olLnk' aria-label='${esc(mc.next || 'Next')}' data-text='${p}' data-page='${p}'>${NEXT_ICON}</button>`;
      } else if ((p >= currentPage - 3 && p <= currentPage + 3) || p === 1 || p === totalPages) {
        html += `<button type='button' aria-label='Page ${p}' data-text='${p}' data-page='${p}'></button>`;
      } else if (p === currentPage - 4 || p === currentPage + 4) {
        html += `<div class='nPst' data-text='...'></div>`;
      }
    }

    if (currentPage + 1 > totalPages) {
      html += `<div class='olLnk nPst'>${NEXT_ICON}</div>`;
    }

    container.innerHTML = html;

    const buttons = container.querySelectorAll('[data-page]');
    const setDisabled = (state) => {
      for (let i = 0; i < buttons.length; i++) buttons[i].disabled = state;
    };

    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      const targetPage = Number(btn.getAttribute('data-page'));
      btn.addEventListener('click', () => {
        const cachedUrl = btn.getAttribute('data-url');
        if (cachedUrl) {
          window.location.href = cachedUrl;
          return;
        }
        if (cachedUrl === null) {
          setDisabled(true);
          getPageUrl(targetPage)
            .then((url) => {
              setDisabled(false);
              if (url) {
                btn.setAttribute('data-url', url);
                window.location.href = url;
              } else {
                btn.setAttribute('data-url', '');
              }
            })
            .catch((err) => {
              console.warn('Failed to paginate:', err);
              setDisabled(false);
            });
        }
      });
    }
  }

  PU.exp({
    numP: async (options) => {
      const cfg = Object.assign({ perPage: 7, pager: '.blogN', class: 'numP' }, options);
      const pagerEl = document.querySelector(cfg.pager);
      if (!pagerEl) throw new Error('Numbered pagination not available.');

      await PU.df;

      const vw = PU.vw || {};
      const bg = PU.bg || {};
      const pg = PU.pg || {};
      const lb = PU.lb || {};

      const isSupportedView = vw.iHm || (vw.iSr && !vw.sr) || (vw.sr && vw.sr.l);
      if (!isSupportedView) throw new Error('Numbered pagination not available.');

      const params = new URL(window.location.href).searchParams;
      const maxRes = vw.iHm ? null : parseIntParam(params, 'max-results');
      const start = vw.iHm ? null : parseIntParam(params, 'start');

      let currentPage = 0;
      if (vw.iHm) {
        currentPage = 1;
      } else if (!pg.new || pg.new === bg.hmU) {
        currentPage = start || (!params.has('updated-max') && !params.has('updated-min')) ? 1 : 2;
      }

      if (!currentPage && !(start !== null && start >= 0)) {
        throw new Error('Numbered pagination not available.');
      }

      let perPage = maxRes || detectPerPage(document, vw.iHm || Boolean(currentPage));
      if (!perPage) {
        const html = await fetchWithRetry(`${bg.cnHmU}?m=0&view=x-content-blog`);
        if (!parser) parser = new DOMParser();
        perPage = detectPerPage(parser.parseFromString(html, 'text/html'), true) || cfg.perPage || 7;
      }

      if (!(Number.isFinite(perPage) && perPage > 0)) {
        throw new Error('Numbered pagination not available.');
      }

      currentPage = (start ? Math.floor(start / perPage) + 1 : 0) || currentPage;
      if (currentPage <= 0) throw new Error('Numbered pagination not available.');

      const FeedClass = await PU.iBF();
      const feed = new FeedClass(new URL(bg.cnHmU));
      const labelName = vw.sr && vw.sr.l ? vw.sr.l : null;

      const totalResults = labelName
        ? lb[labelName]
        : (await feed.posts.list({ summary: true, maxResults: 0 })).totalResults;

      if (!totalResults || totalResults <= 0) {
        throw new Error('Numbered pagination not available.');
      }

      const totalPages = Math.ceil(totalResults / perPage);
      if (currentPage > totalPages) {
        throw new Error('Numbered pagination not available.');
      }

      const buildUrl = (startIdx, updatedMax) => {
        if (startIdx === 0 && (vw.iHm || (pg.new === bg.hmU && !labelName))) {
          return bg.cnHmU;
        }
        const labelPart = labelName ? `/label/${encodeURI(labelName)}` : '';
        const datePart = updatedMax ? `updated-max=${updatedMax}&` : '';
        return `${bg.cnHmU}search${labelPart}?${datePart}max-results=${perPage}&start=${startIdx}&by-date=false`;
      };

      const getPageUrl = async (pageNum) => {
        if (pageNum <= 0 || pageNum > totalPages) return null;
        const startIdx = (pageNum - 1) * perPage;
        if (startIdx === 0) return buildUrl(0);

        const req = { summary: true, maxResults: 1, startIndex: startIdx };
        if (labelName) req.label = labelName;
        const list = await feed.posts.list(req);
        if (list && list[0] && list[0].published) {
          const pub = list[0].published;
          const updatedMax = (pub.substring(0, 19) + pub.substring(23, 29)).replace(/\+/g, '%2B');
          return buildUrl(startIdx, updatedMax);
        }
        return null;
      };

      renderButtons(pagerEl, cfg.class, totalPages, currentPage, getPageUrl);
      return { totalResults, totalPages, itemsPerPage: perPage, currentPage, getPageUrl };
    }
  });
})(window.PU, window, document);
