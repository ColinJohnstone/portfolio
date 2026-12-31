/* ui.js — theme, header, reveals, counters, hero grid, scroll-spy and timeline filters.
   Vanilla, no dependencies.
   Without JS the page is fully readable (see the html:not(.js) rules in the CSS). */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = () => reduceMQ.matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- theme ---------- */
  const themeBtn = $('[data-theme-toggle]');
  const SUN = '#i-sun', MOON = '#i-moon';
  function paintTheme(t) {
    const meta = $('meta[name=theme-color]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim() || (t === 'dark' ? '#0a0b0a' : '#f5f5f2');
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      const use = $('use', themeBtn);
      if (use) use.setAttribute('href', t === 'dark' ? SUN : MOON);
    }
  }
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) { /* private mode */ }
    paintTheme(t);
  }
  paintTheme(root.getAttribute('data-theme') || 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (document.startViewTransition && !reduce()) document.startViewTransition(() => setTheme(next));
      else setTheme(next);
    });
  }

  /* ---------- style picker (assets/css/styles.css) ----------
     ?style=resume in a link opens the site in that style and is remembered. */
  const STYLES = [
    ['standard', 'Standard', 'Clean and modern'],
    ['resume', 'Résumé', 'A typeset document'],
    ['poster', 'Poster', 'Bold red and black print'],
    ['manual', 'Manual', 'Numbered technical reference'],
    ['highland', 'Highland', 'Bottle green and tartan'],
  ];
  const actions = $('.header-actions');
  if (actions) {
    const pick = document.createElement('div');
    pick.className = 'style-pick';
    pick.innerHTML = '<button class="style-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="style-menu">Style</button>'
      + '<div class="style-menu" id="style-menu" role="menu" aria-label="Site style" hidden>'
      + STYLES.map(([k, n, d]) => `<button type="button" role="menuitemradio" data-style-id="${k}"><i class="sw-${k}" aria-hidden="true">Aa</i><b>${n}</b><span>${d}</span></button>`).join('')
      + '</div>';
    actions.prepend(pick);
    const btn = $('.style-btn', pick), list = $('.style-menu', pick), items = $$('[data-style-id]', list);
    const current = () => root.getAttribute('data-style') || 'standard';
    const mark = () => items.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.styleId === current())));
    const open = (on) => {
      list.hidden = !on; btn.setAttribute('aria-expanded', String(on));
      if (on) (items.find((b) => b.dataset.styleId === current()) || items[0]).focus();
    };
    /* a browser can pair a cached older page with this script: load the styles if the page didn't */
    if (!$('link[href*="styles.css"]')) {
      const base = $('link[href*="site.css"]');
      const extra = document.createElement('link');
      extra.rel = 'stylesheet';
      extra.href = base.getAttribute('href').replace('site.css', 'styles.css');
      base.after(extra);
    }
    const known = (k) => STYLES.some(([id]) => id === k);
    const read = () => { try { return localStorage.getItem('style'); } catch (e) { return null; } };
    const save = (k) => {
      try { localStorage.setItem('style', k); return; } catch (e) { /* blocked: use the links below */ }
      /* storage blocked (private or in-app browsers): carry the choice in this site's own links */
      $$('a[href]').forEach((a) => {
        if (a.getAttribute('href').startsWith('#') || a.origin !== location.origin) return;
        const to = new URL(a.href);
        to.searchParams.set('style', k);
        a.href = to.href;
      });
    };
    const show = (k) => {
      if (k === 'standard') root.removeAttribute('data-style'); else root.setAttribute('data-style', k);
      mark(); paintTheme(root.getAttribute('data-theme'));
    };
    const apply = (k) => {
      show(k); save(k);
      const u = new URL(location.href);
      if (u.searchParams.has('style')) { u.searchParams.delete('style'); history.replaceState(null, '', u); }
    };
    const asked = new URLSearchParams(location.search).get('style');
    if (known(asked)) save(asked);
    const want = known(asked) ? asked : read();
    if (known(want) && want !== current()) show(want); else mark();
    /* the Back button can restore a page as it was before the style changed */
    addEventListener('pageshow', (e) => { if (e.persisted && known(read()) && read() !== current()) show(read()); });
    btn.addEventListener('click', () => open(list.hidden));
    items.forEach((b) => b.addEventListener('click', () => { apply(b.dataset.styleId); open(false); btn.focus({ preventScroll: true }); }));
    pick.addEventListener('keydown', (e) => {
      if (list.hidden) return;
      const i = items.indexOf(document.activeElement);
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); items[(to + items.length) % items.length].focus(); }
      if (e.key === 'Escape') { open(false); btn.focus(); }
    });
    document.addEventListener('pointerdown', (e) => { if (!list.hidden && !pick.contains(e.target)) open(false); });
    pick.addEventListener('focusout', (e) => { if (e.relatedTarget && !pick.contains(e.relatedTarget)) open(false); });
  }

  /* ---------- mobile menu ---------- */
  const menu = $('[data-mobile-menu]');
  const menuBtn = $('[data-menu]');
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && header) header.classList.remove('is-hidden');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
    matchMedia('(min-width: 901px)').addEventListener('change', (e) => e.matches && setMenu(false));
  }

  /* ---------- header + progress ---------- */
  const header = $('[data-header]');
  const progress = $('.progress');
  let lastY = window.scrollY, ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('is-solid', y > 16);
      const menuOpen = menu && menu.classList.contains('is-open');
      header.classList.toggle('is-hidden', !menuOpen && y > 480 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove('is-hidden');
    }
    if (progress) {
      const h = document.documentElement.scrollHeight - innerHeight;
      progress.style.setProperty('--p', h > 0 ? clamp(y / h, 0, 1).toFixed(4) : 0);
    }
    lastY = y;
    spy();
    timelineProgress();
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(onScroll), { passive: true });

  /* ---------- headline split: words slide up from a mask ---------- */
  function splitWords(el) {
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            const wi = document.createElement('span');
            wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
  }
  $$('[data-split]').forEach(splitWords);

  /* ---------- reveal on view ---------- */
  const targets = $$('.reveal,.reveal-clip,[data-split],.podium,.bars,.race,.stat,.tl-item,.timeline');
  const countIn = (el) => $$('[data-count]', el).forEach(count);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in'); io.unobserve(en.target); countIn(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((t) => io.observe(t));
    setTimeout(() => targets.forEach((t) => t.classList.add('in')), 6000); // safety net
  } else targets.forEach((t) => { t.classList.add('in'); countIn(t); });

  /* ---------- counters ---------- */
  const ease = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
  function fmt(v, el) {
    const dec = +el.dataset.decimals || 0;
    if (el.dataset.format === 'k') return Math.round(v / 1000) + 'k';
    return v.toLocaleString('en-CA', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function count(el) {
    const end = parseFloat(el.dataset.count);
    if (isNaN(end)) return;
    if (reduce()) { el.textContent = fmt(end, el); return; }
    const t0 = performance.now(), dur = 1800;
    const step = (now) => {
      const p = clamp((now - t0) / dur, 0, 1);
      el.textContent = fmt(end * ease(p), el);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(end, el);
    };
    requestAnimationFrame(step);
  }

  /* ---------- hero: a hairline grid that brightens where the pointer is ---------- */
  const hero = $('[data-hero]');
  const grid = hero && $('.hero-grid', hero);
  if (hero && grid && fine.matches && !reduce()) {
    let tx = null, ty = null, cx = null, cy = null, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      grid.style.setProperty('--gx', cx.toFixed(1) + 'px');
      grid.style.setProperty('--gy', cy.toFixed(1) + 'px');
      raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5) ? requestAnimationFrame(tick) : 0;
    };
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (cx === null) { cx = tx; cy = ty; }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* ---------- nav scroll-spy (home) ---------- */
  const links = $$('[data-nav] a');
  const spyMap = [['experience', '#experience'], ['skills', '#skills'], ['projects', '#projects']]
    .map(([k, s]) => [k, $(s)]).filter(([, el]) => el);
  function spy() {
    if (!spyMap.length) return;
    const mid = innerHeight * 0.4;
    let key = null;
    spyMap.forEach(([k, el]) => { if (el.getBoundingClientRect().top < mid) key = k; });
    const last = $('#projects');
    if (last && last.getBoundingClientRect().bottom < mid) key = null;
    links.forEach((l) => l.classList.toggle('is-active', !!key && l.dataset.spy === key));
  }

  /* ---------- timeline ---------- */
  const tl = $('.timeline');
  function timelineProgress() {
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    tl.style.setProperty('--tl', clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1).toFixed(4));
  }
  $$('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let n = 0;
      $$('.tl-item').forEach((it) => {
        const show = f === 'all' || it.dataset.cat === f;
        it.hidden = !show;
        if (show) { it.classList.remove('in'); setTimeout(() => it.classList.add('in'), 40 + n++ * 70); }
      });
      timelineProgress();
    });
  });

  $$('[data-top]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' }); }));
  onScroll();
})();
