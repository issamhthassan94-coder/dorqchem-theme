/**
 * DorqChem Theme — Infinite Scroll Pagination (v1.2.0)
 * Independent ES6 module preserving the PU.IS interface
 */
(function (PU, window, document) {
  'use strict';
  if (!PU || !PU.EE || !PU.exp) return;

  const BASE = 'infinite-scroll';
  const STATE = `${BASE}-state`;

  const DEFAULTS = {
    tp: 0, // 0: button, 1: auto scroll, 2: button then auto
    el: { pg: '.anchors', ps: '.posts', an: '.anchors .anchor' },
    tg: { ar: '.posts .post', an: '.anchors .anchor' },
    bt: { ld: '%s', ldg: '%s', ldd: '%s', err: '%s' },
    cl: {
      pg: BASE,
      ld: `${STATE}-load`,
      ldg: `${STATE}-loading`,
      ldd: `${STATE}-loaded`,
      err: `${STATE}-error`
    }
  };

  let parser = null;

  function mergeConfig(base, ext) {
    const out = Object.assign({}, base, ext || {});
    ['el', 'tg', 'bt', 'cl'].forEach((k) => {
      out[k] = Object.assign({}, base[k], (ext && ext[k]) || {});
    });
    return out;
  }

  function resolveEl(ref, ctx) {
    return typeof ref === 'string' ? (ctx || document).querySelector(ref) : ref;
  }

  function parseHtmlFragment(html) {
    const box = document.createElement('div');
    box.innerHTML = html;
    return box.firstElementChild;
  }

  async function fetchDocument(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch (status: ${res.status}).`);
    const text = await res.text();
    if (!parser) parser = new DOMParser();
    return parser.parseFromString(text, 'text/html');
  }

  function deactivateScripts(scripts) {
    for (let i = 0; i < scripts.length; i++) {
      const s = scripts[i];
      if (!s.type || s.type === 'text/javascript') {
        s.type = 'x-script-classic';
      } else if (s.type === 'module') {
        s.type = 'x-script-module';
      }
    }
  }

  function reactivateScripts(scripts) {
    const attrs = ['innerHTML', 'defer', 'async', 'crossOrigin', 'src'];
    for (let i = 0; i < scripts.length; i++) {
      const old = scripts[i];
      if (old.type !== 'x-script-classic' && old.type !== 'x-script-module') continue;
      const fresh = document.createElement('script');
      if (old.type === 'x-script-module') fresh.type = 'module';
      for (let j = 0; j < attrs.length; j++) {
        const key = attrs[j];
        if (old[key]) fresh[key] = old[key];
      }
      old.insertAdjacentElement('afterend', fresh);
      old.remove();
    }
  }

  class DorqInfiniteScroll extends PU.EE {
    constructor(options) {
      super();
      this.supported = false;

      const cfg = mergeConfig(DEFAULTS, options);
      const postsEl = resolveEl(cfg.el.ps, document);
      const pagerEl = resolveEl(cfg.el.pg, document);
      if (!postsEl || !pagerEl) return;

      this.supported = true;
      pagerEl.classList.add(cfg.cl.pg);

      let autoScroll = cfg.tp === 1;
      let queue = Promise.resolve();
      const docEl = document.documentElement;

      const setState = (stateKey) => {
        Object.keys(cfg.cl).forEach((k) => {
          if (k !== 'pg') pagerEl.classList.remove(cfg.cl[k]);
        });
        if (cfg.cl[stateKey]) pagerEl.classList.add(cfg.cl[stateKey]);
      };

      const bindTrigger = (btn, nextUrl, allowAuto = true) => {
        const onScroll = () => {
          const bottom = postsEl.offsetTop + postsEl.offsetHeight;
          const scrollPos = (document.body.scrollTop || docEl.scrollTop) + window.innerHeight;
          if (bottom < scrollPos) trigger();
        };

        const trigger = () => {
          btn.removeEventListener('click', trigger);
          window.removeEventListener('scroll', onScroll);
          if (cfg.tp === 2) autoScroll = true;

          pagerEl.innerHTML = cfg.bt.ldg;
          setState('ldg');
          this.emit('loading');

          queue = queue
            .then(() => fetchDocument(nextUrl))
            .then((doc) => {
              setState('ldd');
              processDocument(doc);
            })
            .catch((err) => {
              console.warn('Failed to paginate:', err, nextUrl);
              const retryBtn = parseHtmlFragment(cfg.bt.err);
              if (retryBtn) {
                bindTrigger(retryBtn, nextUrl, false);
                pagerEl.innerHTML = '';
                pagerEl.appendChild(retryBtn);
              } else {
                pagerEl.innerHTML = cfg.bt.err;
              }
              setState('err');
              this.emit('error', err);
            });
        };

        btn.addEventListener('click', trigger);
        if (autoScroll && allowAuto) {
          window.addEventListener('scroll', onScroll, { passive: true });
          onScroll();
        }
      };

      const processDocument = (doc) => {
        const isInitial = doc === document;
        const nextAnchor = isInitial
          ? resolveEl(cfg.el.an, doc)
          : doc.querySelector(cfg.tg.an);

        if (!isInitial) {
          const items = doc.querySelectorAll(cfg.tg.ar);
          const appended = [];
          for (let i = 0; i < items.length; i++) {
            const node = items[i];
            const scripts = Array.from(node.getElementsByTagName('script'));
            deactivateScripts(scripts);
            postsEl.appendChild(node);
            reactivateScripts(scripts);
            appended.push(node);
          }
          this.emit('load', appended);
        }

        if (nextAnchor && nextAnchor.href) {
          const btn = parseHtmlFragment(cfg.bt.ld);
          if (btn) {
            bindTrigger(btn, nextAnchor.href);
            pagerEl.innerHTML = '';
            pagerEl.appendChild(btn);
            setState('ld');
          } else {
            pagerEl.innerHTML = cfg.bt.ld;
            setState('err');
          }
        } else {
          pagerEl.innerHTML = cfg.bt.ldd;
          setState('ldd');
          this.emit('loaded');
        }
      };

      processDocument(document);
    }
  }

  PU.exp({ IS: DorqInfiniteScroll });
})(window.PU, window, document);
