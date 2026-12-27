/*!
 * Dorq Features v2.0.0-draft
 * Clean ES6+ replacement for the active features of legacy Plus UI
 * (dorq-onload.js + dorq-lazy.js).
 *
 * Included features:
 *   1. Comment iframe auto-height + offline/online status toasts
 *   2. Reading time calculation (#postReadTime)
 *   3. Lightweight image lightbox (.zmimg) with Escape key close
 *   4. Scroll-to-top / progress button (.ttb)
 *   5. Bookmarks (bm-button + #dbmps drawer, migrates plus_ui_bookmarks)
 *   6. Related posts (.arps / .arel) via native Blogger JSON feed
 *   7. Admin-only Quick Edit floating shortcuts (.qef) via Dorq.iAdm()
 *   8. Safe push for uninitialized .adsbygoogle slots
 *
 * Excluded legacy bloat:
 *   - Custom Base64 obfuscation keys
 *   - Access blocker / Cloudflare trace / Anti-AdBlock bait
 *   - pace.js, Firebase view counter, highlight.js CDN loaders
 */

(() => {
  'use strict';

  const doc = document;
  const win = window;
  const root = doc.documentElement;
  const D = win.Dorq || win.PU;
  if (!D) return;

  const esc = D.eHTML || ((s) => String(s ?? ''));
  const notify = D.tNtf || (() => {});

  /* --------------------------------------------------------------------------
   * 1. Comment Iframe Auto-Resize & Connectivity Toasts
   * -------------------------------------------------------------------------- */
  function initSystemListeners() {
    win.addEventListener('message', (event) => {
      const data = event.data;
      if (typeof data !== 'string') return;
      const match = data.match(/^set-comment-editor-height (\d+)px$/i);
      if (!match) return;
      const frames = doc.getElementsByTagName('iframe');
      for (const frame of frames) {
        try {
          const fw = frame.contentWindow || frame.contentDocument?.defaultView;
          if (event.source === fw) {
            frame.setAttribute('scrolling', 'no');
            frame.setAttribute('height', match[1]);
            break;
          }
        } catch (_) {
          // Cross-origin frame
        }
      }
    });

    if (!D.vw?.iBt) {
      win.addEventListener('offline', () => notify('انقطع الاتصال بالإنترنت'));
      win.addEventListener('online', () => notify('عاد الاتصال بالإنترنت'));
    }
  }

  /* --------------------------------------------------------------------------
   * 2. Reading Time (#postReadTime)
   * -------------------------------------------------------------------------- */
  function initReadingTime() {
    const body = doc.getElementById('postBody');
    const badge = doc.getElementById('postReadTime');
    if (!body || !badge) return;
    const text = (body.innerText || body.textContent || '').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.round(words / 200));
    badge.setAttribute('data-minutes', String(minutes));
  }

  /* --------------------------------------------------------------------------
   * 3. Lightweight Lightbox (.zmImg)
   * -------------------------------------------------------------------------- */
  function initLightbox() {
    const selector = [
      '.ps .separator > a > img',
      '.ps .separator > img',
      '.ps .tr-caption-container td > img',
      '.ps .psImg img',
      '.ps .glImg img',
      '.ps .lbx img',
      '.ps figure img',
    ].join(', ');

    const imgs = doc.querySelectorAll(selector);
    imgs.forEach((img) => {
      if (img.closest('.zmImg') || img.dataset.lightbox === 'false') return;
      const target = img.parentElement?.tagName === 'A' ? img.parentElement : img;
      const wrapper = doc.createElement('div');
      wrapper.className = 'zmImg';
      if (img.alt && img.dataset.caption !== 'false') {
        wrapper.setAttribute('data-text', img.alt);
      }
      target.parentNode?.insertBefore(wrapper, target);
      wrapper.appendChild(target);

      wrapper.addEventListener('click', () => wrapper.classList.toggle('s'));
      img.addEventListener('click', (e) => {
        if (!wrapper.classList.contains('s') && target.tagName === 'A') {
          e.preventDefault();
        }
      });
    });

    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        doc.querySelectorAll('.zmImg.s').forEach((el) => el.classList.remove('s'));
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 4. Scroll-to-Top / Progress Button (.ttb)
   * -------------------------------------------------------------------------- */
  function initBackToTop() {
    if (doc.querySelector('.tTb') || doc.getElementById('backTop')) return;
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'tTb b';
    btn.setAttribute('aria-label', 'التمرير إلى الأسفل');
    btn.innerHTML =
      '<svg viewBox="0 0 34 34" aria-hidden="true">' +
      '<g transform="translate(0, 34) rotate(-90)" stroke-width="2.2" stroke="currentColor" stroke-linecap="round">' +
      '<circle cx="17" cy="17" r="15.92"></circle>' +
      '<circle cx="17" cy="17" r="15.92" fill="none" stroke-dasharray="100, 100"></circle>' +
      '<path transform="translate(34, 34) rotate(180)" d="M15.07,21.06,19.16,17l-4.09-4.06" fill="none" stroke-width="1.25"></path>' +
      '</g></svg>';
    doc.body.appendChild(btn);

    const maxScroll = () =>
      Math.max(1, (root.scrollHeight || doc.body.scrollHeight) - win.innerHeight);
    const currentScroll = () => root.scrollTop || doc.body.scrollTop || 0;

    let ticking = false;
    const update = () => {
      const top = currentScroll();
      const progress = Math.min(100, Math.max(0, (top / maxScroll()) * 100));
      btn.style.setProperty('--progress', progress.toFixed(1));
      if (top <= 40) {
        btn.classList.add('b');
        btn.setAttribute('aria-label', 'التمرير إلى الأسفل');
      } else {
        btn.classList.remove('b');
        btn.setAttribute('aria-label', 'العودة إلى الأعلى');
      }
      ticking = false;
    };

    win.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          win.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    btn.addEventListener('click', () => {
      const top = currentScroll();
      win.scrollTo({ top: top <= 40 ? maxScroll() : 0, behavior: 'smooth' });
    });

    update();
  }

  /* --------------------------------------------------------------------------
   * 5. Bookmarks (migrates legacy plus_ui_bookmarks → dorq_bookmarks)
   * -------------------------------------------------------------------------- */
  const BM_KEY = 'dorq_bookmarks';
  const LEGACY_BM_KEY = 'plus_ui_bookmarks';

  function loadBookmarks() {
    try {
      const raw = localStorage.getItem(BM_KEY) || localStorage.getItem(LEGACY_BM_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveBookmarks(map) {
    try {
      localStorage.setItem(BM_KEY, JSON.stringify(map));
    } catch (_) {
      // Ignore quota errors
    }
  }

  function initBookmarks() {
    const store = loadBookmarks();
    const drawer = doc.getElementById('dbmps');
    const emptyMarkup = drawer ? drawer.innerHTML : '';
    const counter = doc.querySelector('.tBkm');
    const widget = doc.querySelector('.wBkm');
    if (widget) {
      widget.removeAttribute('hidden');
      widget.classList.remove('hidden');
    }

    const render = () => {
      const ids = Object.keys(store);
      if (counter) {
        if (ids.length) counter.setAttribute('data-text', String(ids.length));
        else counter.removeAttribute('data-text');
      }
      if (drawer) {
        if (!ids.length) {
          drawer.innerHTML = emptyMarkup;
        } else {
          drawer.innerHTML = '';
          ids.forEach((id) => {
            const item = store[id];
            const card = doc.createElement('div');
            card.className = 'item';
            card.innerHTML =
              `<div class="pThmb${item.image ? '' : ' nul'}">` +
              `<a class="thmb" href="${esc(item.url)}">` +
              (item.image
                ? `<img alt="${esc(item.title)}" class="imgThm" loading="lazy" src="${esc(item.image)}" width="240" height="240">`
                : `<span class="imgThm" data-text="بلا صورة"></span>`) +
              '</a></div>' +
              `<div class="itmC"><div class="itmTtl"><a href="${esc(item.url)}">${esc(item.title)}</a></div></div>` +
              '<button type="button" class="del" aria-label="حذف من المحفوظات">×</button>';
            card.querySelector('.del')?.addEventListener('click', () => {
              delete store[id];
              saveBookmarks(store);
              render();
            });
            drawer.appendChild(card);
          });
        }
      }

      doc.querySelectorAll('.bm-button').forEach((btn) => {
        const id = btn.dataset.bmId;
        if (id && store[id]) btn.classList.add('added');
        else btn.classList.remove('added');
      });
    };

    doc.querySelectorAll('.bm-button').forEach((btn) => {
      if (btn.dataset.dorqBound) return;
      btn.dataset.dorqBound = '1';
      btn.addEventListener('click', () => {
        const id = btn.dataset.bmId;
        if (!id) return;
        if (store[id]) {
          delete store[id];
          notify('تمت الإزالة من المحفوظات');
        } else {
          let labels = [];
          if (btn.dataset.bmLabels) {
            try {
              labels = JSON.parse(btn.dataset.bmLabels);
            } catch (_) {
              labels = [];
            }
          }
          store[id] = {
            id,
            url: btn.dataset.bmUrl || '',
            title: btn.dataset.bmTitle || '',
            image: btn.dataset.bmImage || '',
            labels,
            timestamp: new Date().toISOString(),
          };
          notify('تم الحفظ في المرجعية');
        }
        saveBookmarks(store);
        render();
      });
    });

    render();
    D.bkm = { list: () => ({ ...store }), render };
  }

  /* --------------------------------------------------------------------------
   * 6. Related Posts via Native Blogger JSON Feed (.aRel)
   * -------------------------------------------------------------------------- */
  async function fetchByLabel(label, maxResults = 6) {
    const encoded = encodeURIComponent(label);
    const url = `/feeds/posts/default/-/${encoded}?alt=json&max-results=${maxResults}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Feed HTTP ${res.status}`);
    const json = await res.json();
    const entries = json?.feed?.entry || [];
    return entries
      .map((entry) => {
        const alt = (entry.link || []).find((l) => l.rel === 'alternate');
        return {
          title: entry.title?.$t || '',
          url: alt?.href || '',
        };
      })
      .filter((p) => p.url && p.title);
  }

  function initAutoRelated() {
    if (D.vw?.iPv) return;
    const nodes = doc.querySelectorAll('.aRel');
    if (!nodes.length) return;
    const currentIdUrl = (D.vw?.url || win.location.href).split('#')[0].split('?')[0];

    nodes.forEach(async (el) => {
      const label = el.dataset.label || D.ps?.c?.lab?.[0];
      const max = Number(el.dataset.maxResults || 6);
      if (!label) return;
      el.classList.add('loading');
      try {
        const posts = (await fetchByLabel(label, max + 1))
          .filter((p) => p.url.split('#')[0].split('?')[0] !== currentIdUrl)
          .slice(0, max);
        el.classList.remove('loading');
        if (!posts.length) {
          el.classList.add('no-posts');
          return;
        }
        el.classList.add('loaded');
        el.innerHTML =
          `<ol data-label="${esc(label)}">` +
          posts
            .map(
              (p) =>
                `<li><a href="${esc(p.url)}" aria-label="${esc(p.title)}"><span>${esc(p.title)}</span></a></li>`
            )
            .join('') +
          '</ol>';
      } catch (err) {
        el.classList.remove('loading');
        el.classList.add('error');
        console.warn('[Dorq] Related posts error:', err);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 7. Admin-Only Quick Edit Shortcuts (.qEf)
   * -------------------------------------------------------------------------- */
  function initAdminShortcuts() {
    if (D.vw?.iPv || D.vw?.iBt || doc.querySelector('.qeF')) return;
    if (typeof D.iAdm !== 'function') return;
    D.iAdm().then((isAdmin) => {
      if (!isAdmin || !D.bg?.bgId) return;
      const base = D.bg.bgRu || 'https://www.blogger.com';
      const id = D.bg.bgId;
      const link = (title, href, text) =>
        `<a href="${esc(href)}" rel="noreferrer noopener nofollow" target="_blank" title="${esc(title)}">${esc(text)}</a>`;

      const panel = doc.createElement('div');
      panel.className = 'qeF';
      panel.innerHTML =
        '<input class="qeI" id="offQEdit" type="checkbox" hidden="">' +
        '<label class="fCls" for="offQEdit"></label>' +
        '<label class="qeT" for="offQEdit" aria-label="اختصارات المدير"><svg class="line" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg></label>' +
        '<div class="qeL">' +
        link('الإعدادات', `${base}/blog/settings/${id}`, '⚙') +
        link('التعليقات', `${base}/blog/comments/${id}`, '💬') +
        link('الإحصاءات', `${base}/blog/stats/week/${id}`, '📊') +
        link('التنسيق', `${base}/blog/layout/${id}`, '⊞') +
        link('تعديل HTML', `${base}/blog/themes/edit/${id}`, '</>') +
        link('المشاركات', `${base}/blog/posts/${id}`, '☰') +
        (D.vw?.iPs && D.vw?.psId
          ? link('تعديل المقال', `${base}/blog/post/edit/${id}/${D.vw.psId}`, '✎')
          : '') +
        '</div>';
      doc.body.appendChild(panel);
    });
  }

  /* --------------------------------------------------------------------------
   * 8. Safe AdSense Slot Push (never touches active or unfilled slots)
   * -------------------------------------------------------------------------- */
  function pushUninitializedAds() {
    const slots = doc.querySelectorAll(
      '.adsbygoogle:not(.adsbygoogle-noablate):not([data-adsbygoogle-status]):not([data-ad-status])'
    );
    slots.forEach((slot) => {
      if (slot.dataset.dorqAdPushed) return;
      const next = slot.nextElementSibling;
      if (next && next.tagName === 'SCRIPT' && (next.textContent || '').includes('adsbygoogle')) {
        return;
      }
      try {
        (win.adsbygoogle = win.adsbygoogle || []).push({});
        slot.dataset.dorqAdPushed = '1';
      } catch (err) {
        console.warn('[Dorq] AdSense push skipped:', err);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * Bootstrap
   * -------------------------------------------------------------------------- */
  D.df.then(() => {
    initSystemListeners();
    initReadingTime();
    initLightbox();
    initBackToTop();
    pushUninitializedAds();
  });

  D.lz.then(() => {
    if (D.vw?.iBt) return;
    initBookmarks();
    initAutoRelated();
    initAdminShortcuts();
  });
})();