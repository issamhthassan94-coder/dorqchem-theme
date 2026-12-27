/*!
 * Dorq Runtime v2.0.0-draft
 * Clean, readable ES6+ replacement for legacy Plus UI dorq-core.js (bundle.js)
 * Zero eval() | Zero obfuscation | Zero third-party tracking
 *
 * Compatible with existing Dorq modules during staged migration:
 *   - dorq-infinite-scroll.js
 *   - dorq-maintenance.js
 *   - dorq-numbered-pagination.js
 *   - dorq-single-item.js
 *   - Inline XML theme buttons (lM / dM / sM / sT / cpT / ps.push)
 */

(() => {
  'use strict';

  const doc = document;
  const win = window;
  const root = doc.documentElement;

  /* --------------------------------------------------------------------------
   * 1. Event Emitter (replaces PU.EE)
   * -------------------------------------------------------------------------- */
  class DorqEmitter {
    constructor() {
      this._listeners = new Map();
    }

    on(event, fn) {
      if (typeof fn !== 'function') return this;
      if (!this._listeners.has(event)) this._listeners.set(event, new Set());
      this._listeners.get(event).add(fn);
      return this;
    }

    off(event, fn) {
      const set = this._listeners.get(event);
      if (!set) return this;
      if (fn) set.delete(fn);
      else this._listeners.delete(event);
      return this;
    }

    emit(event, ...args) {
      const set = this._listeners.get(event);
      if (!set) return this;
      for (const fn of set) {
        try {
          fn(...args);
        } catch (err) {
          console.warn(`[Dorq] listener error for "${event}":`, err);
        }
      }
      return this;
    }
  }

  /* --------------------------------------------------------------------------
   * 2. Core Utilities
   * -------------------------------------------------------------------------- */
  const HTML_ESC = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  /** Escape untrusted text for safe HTML injection (replaces PU.eHTML). */
  function eHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESC[ch]);
  }

  /** Safely parse JSON embedded in a <script type="application/json"> element (replaces PU.pEJ). */
  function pEJ(elOrId) {
    const el = typeof elOrId === 'string' ? doc.getElementById(elOrId) : elOrId;
    if (!el) return null;
    try {
      const raw = (el.textContent || '').trim();
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.warn('[Dorq] Invalid JSON in element:', el.id || el, err);
      return null;
    }
  }

  /** Copy text to clipboard with legacy textarea fallback (replaces PU.cpT). */
  async function cpT(text) {
    const str = String(text ?? '');
    if (!str) return '';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(str);
        return str;
      }
    } catch (_) {
      // Fallback below
    }
    const ta = doc.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    doc.body.appendChild(ta);
    ta.select();
    try {
      doc.execCommand('copy');
    } finally {
      ta.remove();
    }
    return str;
  }

  /** Lightweight toast notification (replaces PU.tNtf). */
  let toastTimer = null;
  function tNtf(message, duration = 2600) {
    if (!message) return;
    let el = doc.getElementById('dorqToast') || doc.querySelector('.tNtf');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'dorqToast';
      el.className = 'tNtf';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      doc.body.appendChild(el);
    }
    el.textContent = String(message);
    el.classList.add('v');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('v'), duration);
  }

  /** Detect whether current visitor is the blog admin via Blogger auth CSS (replaces PU.iAdm). */
  let adminPromise = null;
  function iAdm() {
    if (adminPromise) return adminPromise;
    const blogId = Dorq.bg && Dorq.bg.bgId;
    if (!blogId) {
      adminPromise = Promise.resolve(false);
      return adminPromise;
    }
    const authUrl = `https://www.blogger.com/dyn-css/authorization.css?targetBlogID=${encodeURIComponent(blogId)}`;
    adminPromise = new Promise((resolve) => {
      const link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = authUrl;
      link.onload = () => {
        const probe = doc.createElement('span');
        probe.className = 'blog-admin';
        probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;';
        doc.body.appendChild(probe);
        const isAdmin = getComputedStyle(probe).display !== 'none';
        probe.remove();
        resolve(isAdmin);
      };
      link.onerror = () => resolve(false);
      doc.head.appendChild(link);
    });
    return adminPromise;
  }

  /** Lazy loader for @deox/blogger-feed used by numbered pagination (replaces PU.iBF). */
  let feedPromise = null;
  function iBF() {
    if (win.BloggerFeed) return Promise.resolve(win.BloggerFeed);
    if (feedPromise) return feedPromise;
    feedPromise = new Promise((resolve, reject) => {
      const script = doc.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@deox/blogger-feed@0.0.8/dist/blogger-feed.min.js';
      script.crossOrigin = 'anonymous';
      script.referrerPolicy = 'no-referrer';
      script.onload = () => {
        if (win.BloggerFeed) resolve(win.BloggerFeed);
        else reject(new Error('BloggerFeed did not expose global constructor'));
      };
      script.onerror = () => reject(new Error('Failed to load BloggerFeed'));
      doc.head.appendChild(script);
    });
    return feedPromise;
  }

  /* --------------------------------------------------------------------------
   * 3. Lifecycle Promises (replaces PU.df and PU.lz)
   * -------------------------------------------------------------------------- */
  const df =
    doc.readyState === 'loading'
      ? new Promise((resolve) => doc.addEventListener('DOMContentLoaded', resolve, { once: true }))
      : Promise.resolve();

  const lz = new Promise((resolve) => {
    const start = () => {
      if ('requestIdleCallback' in win) {
        win.requestIdleCallback(() => resolve(), { timeout: 1500 });
      } else {
        setTimeout(resolve, 60);
      }
    };
    if (doc.readyState === 'complete') start();
    else win.addEventListener('load', start, { once: true });
  });
  lz._lazied = false;
  lz.then(() => {
    lz._lazied = true;
  });

  /* --------------------------------------------------------------------------
   * 4. Appearance / Theme Mode Controller (replaces PU.ui)
   * -------------------------------------------------------------------------- */
  const APPEARANCE_KEY = 'dorq_appearance';
  const LEGACY_APPEARANCE_KEY = 'plus_ui_appearance';
  const MODE_CLASS = { light: 'lgT', dark: 'drK', system: 'syS' };

  function readAppearance() {
    try {
      const raw = localStorage.getItem(APPEARANCE_KEY) || localStorage.getItem(LEGACY_APPEARANCE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeAppearance(patch) {
    try {
      const next = Object.assign(readAppearance(), patch);
      localStorage.setItem(APPEARANCE_KEY, JSON.stringify(next));
    } catch (_) {
      // Ignore storage quota / privacy mode errors
    }
  }

  function applyMode(mode) {
    const target = mode in MODE_CLASS ? mode : 'system';
    const prefersDark = win.matchMedia && win.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.remove('lgT', 'drK', 'syS', 'lgt', 'drk', 'sys');
    root.classList.add('lzD', MODE_CLASS[target]);
    if (target === 'system') root.classList.add(prefersDark ? 'drK' : 'lgT');
    root.style.colorScheme = (target === 'system' ? (prefersDark ? 'dark' : 'light') : target);
    root.setAttribute('data-theme', target === 'system' ? (prefersDark ? 'dark' : 'light') : target);
    writeAppearance({ mode: target });

    const themeColor = getComputedStyle(root).getPropertyValue('--statusC').trim();
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(themeColor)) {
      doc
        .querySelectorAll('meta[name="theme-color"], meta[name="msapplication-navbutton-color"]')
        .forEach((meta) => {
          meta.content = themeColor;
        });
    }
  }

  function applyThemeIndex(index) {
    const n = Number(index);
    if (!Number.isInteger(n) || n < 0) return;
    const prev = [...root.classList].filter((c) => /^th\d+$/.test(c));
    if (prev.length) root.classList.remove(...prev);
    root.classList.add(`th${n}`, 'ths');
    writeAppearance({ theme: n });
  }

  const ui = {
    lM: () => (win.DorqTheme?.mode?.set ? win.DorqTheme.mode.set('light') : applyMode('light')),
    dM: () => (win.DorqTheme?.mode?.set ? win.DorqTheme.mode.set('dark') : applyMode('dark')),
    sM: () => (win.DorqTheme?.mode?.set ? win.DorqTheme.mode.set('system') : applyMode('system')),
    tM: () => {
      if (win.DorqTheme?.mode?.toggle) {
        win.DorqTheme.mode.toggle();
        const isDark = root.classList.contains('drK');
        root.classList.add('lzD');
        root.classList.toggle('lgT', !isDark);
        root.classList.remove('syS');
      } else {
        applyMode(root.classList.contains('drK') ? 'light' : 'dark');
      }
    },
    sT: (idx) => applyThemeIndex(idx),
  };

  /* --------------------------------------------------------------------------
   * 5. Global Dorq State & Legacy PU Compatibility Bridge
   * -------------------------------------------------------------------------- */
  const postsStore = {
    c: null,
    push(entry) {
      if (!entry || typeof entry !== 'object') return;
      if (Array.isArray(entry)) {
        entry.forEach((item) => postsStore.push(item));
        return;
      }
      if (entry.id) postsStore[entry.id] = entry;
      else Object.assign(postsStore, entry);
      if (Dorq.vw && Dorq.vw.psId && postsStore[Dorq.vw.psId]) {
        postsStore.c = postsStore[Dorq.vw.psId];
      }
    },
  };

  const Dorq = {
    version: '2.0.0-draft',
    EE: DorqEmitter,
    eHTML,
    pEJ,
    cpT,
    tNtf,
    iAdm,
    iBF,
    df,
    lz,
    ui,
    bg: {},
    vw: {},
    pg: {},
    lb: {},
    mc: {},
    ms: {},
    pl: {},
    ps: postsStore,
    exp(extensions) {
      if (extensions && typeof extensions === 'object') {
        Object.assign(Dorq, extensions);
      }
      return Dorq;
    },
  };

    /* Activate <style id="css:lazy" type="text/plain"> cleanly without eval() */
  function activateLazyStyles() {
    const src = doc.getElementById('css:lazy');
    if (!src || src.dataset.dorqActivated) return;
    src.dataset.dorqActivated = '1';
    const cssText = src.textContent || '';
    if (!cssText.trim()) return;
    const styleEl = doc.createElement('style');
    styleEl.id = 'dorq-lazy-styles';
    styleEl.textContent = cssText;
    doc.head.appendChild(styleEl);
  }

  // Hydrate initial Blogger JSON payloads once DOM is ready
  df.then(() => {
    activateLazyStyles();
    const data = pEJ('json:data');
    if (data && typeof data === 'object') {
      if (data.bg) Object.assign(Dorq.bg, data.bg);
      if (data.vw) Object.assign(Dorq.vw, data.vw);
      if (data.pg) Object.assign(Dorq.pg, data.pg);
      if (data.lb) Object.assign(Dorq.lb, data.lb);
      if (data.mc) Object.assign(Dorq.mc, data.mc);
      if (data.ms) Object.assign(Dorq.ms, data.ms);
      if (data.pl) Object.assign(Dorq.pl, data.pl);
    }

    const labels = pEJ('json:blogLabels');
    if (labels && typeof labels === 'object') Object.assign(Dorq.lb, labels);

    const pager = pEJ('json:blogPager');
    if (pager && typeof pager === 'object') Object.assign(Dorq.pg, pager);

    const posts = pEJ('json:blogPosts');
    if (posts) Dorq.ps.push(posts);

    // Ensure lzD class and sync saved mode immediately
    root.classList.add('lzD');
    const saved = readAppearance();
    if (!win.DorqTheme && saved.mode) applyMode(saved.mode);
    else {
      const isDark = root.classList.contains('drK');
      root.classList.toggle('lgT', !isDark);
    }
    if (typeof saved.theme === 'number') applyThemeIndex(saved.theme);
  });

  // Expose native Dorq namespace + temporary PU alias for backwards compatibility
  win.Dorq = Dorq;
  win.PU = Dorq;
})();