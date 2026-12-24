/**
 * DorqChem Theme — Single Item Enhancements (v1.3.0)
 * Independent ES6 module replacing legacy single-item.js
 * Handles: post/comment metadata, lazy Blogger comments, reply box,
 * MediaPlus comment helper, lazy YouTube embeds, greeting, and <!--nextpage--> split.
 */
(function (PU, window, document) {
  'use strict';
  if (!PU) return;

  const BLANK_GIF = 'data:image/png;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
  const PREV_ICON = "<svg class='line' viewBox='0 0 24 24'><path d='M9.57 5.92993L3.5 11.9999L9.57 18.0699' stroke-miterlimit='10'></path><path d='M20.5 12H3.67004' stroke-miterlimit='10'></path></svg>";
  const NEXT_ICON = "<svg class='line' viewBox='0 0 24 24'><path d='M14.4301 5.92993L20.5001 11.9999L14.4301 18.0699' stroke-miterlimit='10'></path><path d='M3.5 12H20.33' stroke-miterlimit='10'></path></svg>";

  const esc = PU.eHTML || ((s) => String(s || ''));
  const mc = PU.mc || {};
  const pl = PU.pl || {};
  const vw = PU.vw || {};
  const ps = PU.ps || {};

  function hideEl(el) {
    if (!el) return;
    el.setAttribute('hidden', '');
    el.classList.add('hidden');
    if (el.hasAttribute('aria-hidden')) el.setAttribute('aria-hidden', 'true');
  }

  function showEl(el) {
    if (!el) return;
    el.removeAttribute('hidden');
    el.classList.remove('hidden');
    if (el.hasAttribute('aria-hidden')) el.setAttribute('aria-hidden', 'false');
  }

  function isValidHttpUrl(value) {
    return /^https?:\/\/(.+)$/.test(value);
  }

  function parseComments(children, extra) {
    const list = [];
    if (!children || !children.length) return list;

    for (let i = 0; i < children.length; i++) {
      const node = children[i];
      const id = node.getAttribute('data-id');
      const ts = node.getAttribute('data-timestamp');
      const unix = node.getAttribute('data-unix-time');
      const authorName = node.getAttribute('data-author-name');
      const authorImage = node.getAttribute('data-author-image');
      const authorUrl = node.getAttribute('data-author-url');
      const isAuthor = node.getAttribute('data-is-author') === 'true';
      const isAnon = node.getAttribute('data-is-anonymous') === 'true';
      const isDel = node.getAttribute('data-is-deleted') === 'true';

      if (id && ts && unix && authorName !== null) {
        const bodyEl = node.querySelector(`[data-comment-body-id="${id}"]`);
        if (bodyEl) {
          const item = {
            id,
            html: bodyEl.innerHTML,
            text: bodyEl.innerText,
            con: bodyEl.textContent || bodyEl.innerText,
            ts,
            pub: new Date(Number(unix)),
            iAut: isAuthor,
            iAno: isAnon,
            iDel: isDel,
            aut: { nm: authorName, url: authorUrl, im: authorImage }
          };
          const nestedOl = node.querySelector('ol');
          if (nestedOl) item.rep = parseComments(nestedOl.children, { repTo: id });
          if (extra) Object.assign(item, extra);
          list.push(item);
        }
      }
    }
    return list;
  }

  function initLazyYouTube(container) {
    const videoId = container.getAttribute('data-embed');
    if (!videoId) return;

    container.innerHTML =
      "<div class='play' title='Play'><svg viewBox='0 0 213.7 213.7'>" +
      "<polygon class='a' points='73.5,62.5 148.5,105.8 73.5,149.1'/>" +
      "<circle class='b' cx='106.8' cy='106.8' r='103.3'/></svg></div>";

    const thumb = document.createElement('img');
    thumb.className = 'lazyload';
    thumb.alt = 'YouTube video thumbnail';
    thumb.src = PU.lz && PU.lz._lazied
      ? `https://img.youtube.com/vi/${videoId}/default.jpg`
      : BLANK_GIF;
    thumb.setAttribute('data-src', `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
    container.appendChild(thumb);

    const onActivate = () => {
      container.removeEventListener('click', onActivate);
      const iframe = document.createElement('iframe');
      iframe.className = 'loading';
      iframe.src = `https://www.youtube.com/embed/${videoId}?rel=0&showinfo=0&autoplay=1`;
      iframe.title = 'YouTube video player';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      iframe.setAttribute('frameborder', '0');

      const onDone = () => {
        iframe.removeEventListener('load', onDone);
        iframe.removeEventListener('error', onDone);
        iframe.classList.remove('loading');
        iframe.classList.add('loaded');
      };
      iframe.addEventListener('load', onDone);
      iframe.addEventListener('error', onDone);

      container.innerHTML = '';
      container.appendChild(iframe);
    };

    container.addEventListener('click', onActivate);
  }

  function initPostMetadata() {
    const postBody = document.getElementById('postBody');
    if (postBody && ps.c) {
      Object.assign(ps.c, {
        con: postBody.textContent,
        html: postBody.innerHTML,
        text: postBody.innerText
      });
      const holder = document.getElementById('cmHolder');
      if (ps.c.com) {
        Object.assign(ps.c.com, { ent: holder ? parseComments(holder.children) : [] });
      }
    }
  }

  function initExternalCommentLinks() {
    const links = document.querySelectorAll('.cmCo a');
    for (let i = 0; i < links.length; i++) {
      const a = links[i];
      if (a.host && a.host !== window.location.host) {
        a.rel = 'nofollow noreferrer noopener';
        a.target = '_blank';
      }
    }
  }

  function initComments() {
    if (vw.iBt) return;

    const frameHeight = '96';
    const editorId = 'comment-editor';
    const threadAttr = 'data-thread';
    const cmCfg = pl.cm || {};

    const placeholder = document.getElementById('iCmn');
    const toggle = document.getElementById('forComments');
    const addBtn = document.getElementById('addCm');
    const formBox = document.getElementById('commentForm');

    let iframeLoaded = false;

    const mountEditor = () => {
      if (iframeLoaded || !placeholder || document.getElementById(editorId)) return;
      const src = placeholder.getAttribute(threadAttr);
      if (!src) return;

      const iframe = document.createElement('iframe');
      iframe.id = editorId;
      iframe.className = 'lazyload';
      iframe.setAttribute('name', 'comment-editor');
      iframe.setAttribute('title', 'Blogger comment');
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute('allowtransparency', '');
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-top-navigation');
      iframe.setAttribute('height', frameHeight);
      iframe.setAttribute('data-src', src);
      iframe.setAttribute(threadAttr, src);

      placeholder.insertAdjacentElement('beforebegin', iframe);
      placeholder.remove();
      iframeLoaded = true;
    };

    const activateComments = () => {
      if (placeholder) placeholder.removeEventListener('click', activateComments);
      if (toggle) toggle.removeEventListener('click', activateComments);
      mountEditor();
    };

    const hasCommentHash = () =>
      /^#comment$/.test(window.location.hash) ||
      /[?&](showComment|sc)=(\d+)/i.test(window.location.search) ||
      /^#c(\d{6,})$/.test(window.location.hash);

    if (toggle) {
      toggle.addEventListener('click', activateComments);
      if (placeholder) placeholder.addEventListener('click', activateComments);

      const checkHash = () => {
        if (hasCommentHash()) {
          activateComments();
          toggle.checked = true;
        }
      };
      window.addEventListener('hashchange', checkHash);
      checkHash();

      const jumpLinks = document.querySelectorAll("a[href='#comment']");
      for (let i = 0; i < jumpLinks.length; i++) {
        jumpLinks[i].addEventListener('click', checkHash);
      }
    } else {
      activateComments();
    }

    if (!formBox) return;

    const replyBtns = document.getElementsByClassName('rpTo');
    for (let i = 0; i < replyBtns.length; i++) {
      const btn = replyBtns[i];
      if (!btn.hasAttribute('data-reply-to')) continue;
      btn.addEventListener('click', () => {
        activateComments();
        const editor = document.getElementById(editorId);
        if (!editor) return;
        const parentId = btn.getAttribute('data-reply-to');
        const target = document.getElementById(`c${parentId}`);
        const newSrc = `${editor.getAttribute(threadAttr)}&parentID=${parentId}`;
        formBox.classList.add('cmRbox');
        showEl(addBtn);
        if (target && formBox.parentNode !== target) {
          target.appendChild(formBox);
        } else {
          formBox.scrollIntoView({ behavior: 'smooth' });
        }
        if (editor.getAttribute('data-src') !== newSrc) {
          editor.removeAttribute('src');
          editor.setAttribute('height', frameHeight);
          editor.setAttribute('data-src', newSrc);
          editor.classList.remove('lazyloading', 'lazyloaded');
          editor.classList.add('lazyload');
        }
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        activateComments();
        const editor = document.getElementById(editorId);
        if (!editor) return;
        const baseSrc = editor.getAttribute(threadAttr);
        formBox.classList.remove('cmRbox');
        hideEl(addBtn);
        if (addBtn.nextElementSibling !== formBox) {
          addBtn.insertAdjacentElement('afterend', formBox);
        } else {
          formBox.scrollIntoView({ behavior: 'smooth' });
        }
        if (editor.getAttribute('data-src') !== baseSrc) {
          editor.removeAttribute('src');
          editor.setAttribute('height', frameHeight);
          editor.setAttribute('data-src', baseSrc);
          editor.classList.remove('lazyloading', 'lazyloaded');
          editor.classList.add('lazyload');
        }
      });
    }

    if (cmCfg.par) {
      formBox.insertAdjacentHTML(
        'afterbegin',
        `<div class='tabs'>` +
          `<input id='cmnT-1' type='radio' name='cmnTabs' checked=''/>` +
          `<input id='cmnT-2' type='radio' name='cmnTabs'/>` +
          `<div><label for='cmnT-1'>${mc.commentMessage || ''}</label><label for='cmnT-2'>${mc.mediaPlus || ''}</label></div>` +
          `<div class='cmnC-1'></div>` +
          `<div class='cmnC-2'>` +
          `${mc.commentMediaParserMessage ? `<p class='note'>${mc.commentMediaParserMessage}</p>` : ''}` +
          `<div class='cmPar'><div>` +
          `<textarea id='cmParTx' class='tx' placeholder='${esc(mc.commentMediaInputPlaceholder)}'></textarea>` +
          `<div class='nc'></div>` +
          `<button type='button' class='btn pr' data-action='pre' aria-label='${esc(mc.codeBlock)}'></button>` +
          `<button type='button' class='btn pr' data-action='code' aria-label='${esc(mc.inlineCode)}'></button>` +
          `<button type='button' class='btn pr' data-action='quote' aria-label='${esc(mc.quote)}'></button>` +
          `${cmCfg.im ? `<button type='button' class='btn pr' data-action='image' aria-label='${esc(mc.imageUrl)}'></button>` : ''}` +
          `<button type='button' class='btn pr' data-action='tag' aria-label='${esc(mc.tag)}'></button>` +
          `${cmCfg.lnk ? `<button type='button' class='btn pr' data-action='link' aria-label='${esc(mc.link)}'></button>` : ''}` +
          `<br/><button type='button' class='btn cp hidden' data-action='copy' aria-label='${esc(mc.copyCode)}'></button>` +
          `<button type='button' class='btn cl' data-action='clear' aria-label='${esc(mc.clear)}'></button>` +
          `</div></div></div></div>`
      );

      const par = formBox.querySelector('.cmPar');
      const btns = par.querySelectorAll('button[data-action]');
      const input = par.querySelector('textarea');
      const notice = par.querySelector('.nc');
      let noticeTimer = null;

      const showNotice = (msg, ms = 3000) => {
        clearTimeout(noticeTimer);
        notice.setAttribute('data-message', msg);
        noticeTimer = setTimeout(() => notice.removeAttribute('data-message'), ms);
      };

      const resetParser = () => {
        input.disabled = false;
        input.value = '';
        for (let i = 0; i < btns.length; i++) {
          btns[i].disabled = false;
          if (btns[i].getAttribute('data-action') === 'copy') hideEl(btns[i]);
        }
      };

      const lockParser = () => {
        input.disabled = true;
        for (let i = 0; i < btns.length; i++) {
          const action = btns[i].getAttribute('data-action');
          if (action !== 'clear' && action !== 'copy') btns[i].disabled = true;
          if (action === 'copy') showEl(btns[i]);
        }
      };

      for (let i = 0; i < btns.length; i++) {
        const btn = btns[i];
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-action');
          if (!input.value) {
            input.focus();
            return;
          }
          const raw = input.value.trim();
          switch (action) {
            case 'pre':
            case 'code':
            case 'quote':
            case 'tag':
              input.value = `<i rel='${action}'>${esc(input.value, true, true, false)}</i>`;
              lockParser();
              break;
            case 'link':
              if (isValidHttpUrl(raw)) {
                input.value = `<a href='${encodeURI(raw)}'>edit_this_after_pasting</a>`;
                lockParser();
              } else {
                showNotice(mc.notAValidURL || 'Invalid URL');
                input.focus();
              }
              break;
            case 'image':
              if (isValidHttpUrl(raw)) {
                input.value = `<i rel='${action}'>${encodeURI(raw)}</i>`;
                lockParser();
              } else {
                showNotice(mc.notAValidURL || 'Invalid URL');
                input.focus();
              }
              break;
            case 'clear':
              resetParser();
              input.focus();
              break;
            case 'copy':
              btn.disabled = true;
              if (PU.cpT) PU.cpT(input.value);
              else if (navigator.clipboard) navigator.clipboard.writeText(input.value).catch(() => {});
              showNotice(mc.copiedCode || 'Copied', 2000);
              setTimeout(resetParser, 2000);
              break;
          }
        });
      }
    }

    if (cmCfg.im && PU.lz) {
      PU.lz.then(() => {
        const imgs = document.querySelectorAll(".cmCo i[rel='image']");
        for (let i = 0; i < imgs.length; i++) {
          const node = imgs[i];
          const url = (node.textContent || node.innerText || '').trim();
          if (url) {
            const img = document.createElement('img');
            img.src = BLANK_GIF;
            img.alt = 'Comment image';
            img.className = 'lazyload';
            img.setAttribute('data-src', url);
            node.insertAdjacentElement('beforebegin', img);
          }
          node.remove();
        }
      }).catch(() => {});
    }
  }

  function initGreeting() {
    const el = document.getElementById('postGreeting');
    if (!el) return;
    const hour = new Date().getHours();
    let text = mc.timeToSleep || mc.welcome || '';
    if (hour < 4) text = mc.haveSweetDreams || text;
    else if (hour < 12) text = mc.goodMorning || text;
    else if (hour < 17) text = mc.goodAfternoon || text;
    else if (hour < 19) text = mc.goodEvening || text;
    else if (hour < 22) text = mc.goodNight || text;
    el.setAttribute('data-text', text);
  }

  function initPostSplit() {
    if (vw.iBt) return;
    const splitEl = document.getElementById('postSplit');
    if (!splitEl) return;

    const parts = splitEl.innerHTML.split('<!--nextpage-->');
    const total = parts.length;
    if (total <= 1) return;

    const match = window.location.search.match(/[?&]page=(\d+)/);
    let current = match && match[1] ? Number(match[1]) : 1;
    if (current > total || current < 1) current = 1;

    let html = parts[current - 1];
    html += "<div class='blogN numP'>";
    html += `<div class='nPst' data-text='Page ${current} of ${total}:'></div>`;
    if (current === 1) html += `<div class='nwLnk nPst'>${PREV_ICON}</div>`;

    for (let i = 1; i <= total; i++) {
      if (i === current) {
        html += `<div class='nPst' data-text='${i}'></div>`;
      } else if (i === current - 1) {
        html += `<a class='nwLnk' href='?page=${i}' rel='nofollow noreferrer noopener' aria-label='${esc(mc.previous)}' data-text='${i}'>${PREV_ICON}</a>`;
      } else if (i === current + 1) {
        html += `<a class='olLnk' href='?page=${i}' rel='nofollow noreferrer noopener' aria-label='${esc(mc.next)}' data-text='${i}'>${NEXT_ICON}</a>`;
      } else if ((i >= current - 3 && i <= current + 3) || i === 1 || i === total) {
        html += `<a href='?page=${i}' rel='nofollow noreferrer noopener' aria-label='Page ${i}' data-text='${i}'></a>`;
      } else if (i === current - 4 || i === current + 4) {
        html += "<div class='nPst' data-text='...'></div>";
      }
    }

    if (current === total) html += `<div class='olLnk nPst'>${NEXT_ICON}</div>`;
    html += '</div>';

    splitEl.innerHTML = html;
    splitEl.classList.add('splitted');
  }

  function run() {
    initPostMetadata();
    initExternalCommentLinks();
    initComments();
    const ytNodes = document.getElementsByClassName('lazyYt');
    for (let i = 0; i < ytNodes.length; i++) initLazyYouTube(ytNodes[i]);
    initGreeting();
  }

  const start = () => {
    initPostSplit();
    setTimeout(run, 20);
  };

  if (PU.df && typeof PU.df.then === 'function') {
    PU.df.then(start);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})(window.PU, window, document);
