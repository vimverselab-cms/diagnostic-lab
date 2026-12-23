/* ============================================================
   NIRIKSHA DIAGNOSTICS — shared module
   window.Site  : helpers, theme, overlays, toasts, header/footer chrome
   window.Tests : the selected-tests basket (shared by every page)
   Storage is versioned and every read/write is wrapped in try/catch.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || { tests: [], panels: [], categories: [], sampleTypes: {}, areas: [], slotWindows: [] };
  var KEYS = CFG.storageKeys || {};
  var COL = CFG.collection || {};
  var CUR = CFG.currency || '৳';
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------------- helpers ---------------- */
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Bangladeshi digit grouping: 125000 -> 1,25,000 */
  function group(n) {
    var neg = n < 0;
    var s = String(Math.round(Math.abs(Number(n) || 0)));
    if (s.length > 3) {
      var last = s.slice(-3);
      var rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      s = rest + ',' + last;
    }
    return (neg ? '-' : '') + s;
  }

  function money(n) { return CUR + group(n); }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw === null || raw === undefined || raw === '') return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function remove(key) {
    try { localStorage.removeItem(key); } catch (err) { /* storage blocked */ }
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function uid() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    var d = new Date();
    return (CFG.refPrefix || 'LB') + '-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + s;
  }

  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function isoDay(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function parseDay(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function formatDay(iso, long) {
    var d = typeof iso === 'string' ? parseDay(iso) : iso;
    if (!d || isNaN(d.getTime())) return '';
    return (long ? DAYS_LONG[d.getDay()] : DAYS[d.getDay()]) + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (long ? ' ' + d.getFullYear() : '');
  }

  function waUrl(message) {
    var number = String(CFG.whatsappNumber || '').replace(/\D/g, '');
    return 'https://wa.me/' + number + (message ? '?text=' + encodeURIComponent(message) : '');
  }

  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (err) { /* icon library missing */ }
    }
  }

  var testMap = {};
  var panelMap = {};
  (DATA.tests || []).forEach(function (t) { testMap[t.id] = t; });
  (DATA.panels || []).forEach(function (p) { panelMap[p.id] = p; });

  function test(id) { return testMap[id] || null; }
  function panel(id) { return panelMap[id] || null; }
  function category(id) {
    var list = DATA.categories || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function sample(id) { return (DATA.sampleTypes || {})[id] || { label: id, group: 'blood', icon: 'droplet', container: '' }; }
  function area(id) {
    var list = DATA.areas || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function fastingText(hours, short) {
    if (!hours) return short ? 'No fasting' : 'No fasting needed';
    if (hours >= 10) return short ? '10–12 h fasting' : 'Fast 10–12 hours';
    return short ? hours + ' h fasting' : 'Fast at least ' + hours + ' hours';
  }

  function areaFee(areaId, testsTotal) {
    var a = area(areaId);
    if (!a) return null;
    if (COL.freeAbove && testsTotal >= COL.freeAbove) return 0;
    return a.zone === 'outer' ? Number(COL.feeOuterZone || 0) : Number(COL.feeInsideCity || 0);
  }

  function fillTokens(text) {
    return String(text || '')
      .replace(/\{feeInner\}/g, money(COL.feeInsideCity || 0))
      .replace(/\{feeOuter\}/g, money(COL.feeOuterZone || 0))
      .replace(/\{freeAbove\}/g, money(COL.freeAbove || 0))
      .replace(/\{brand\}/g, (CFG.brand && CFG.brand.name) || '');
  }

  /* Animated number change ("tick"). Uses textContent only. */
  function tick(el, value, format) {
    if (!el) return;
    var fmt = format || money;
    var from = Number(el.getAttribute('data-value'));
    var to = Number(value) || 0;
    el.setAttribute('data-value', String(to));
    if (reduceMotion || isNaN(from) || from === to || typeof window.requestAnimationFrame !== 'function') {
      el.textContent = fmt(to);
      return;
    }
    el.classList.remove('is-ticking');
    void el.offsetWidth;
    el.classList.add('is-ticking');
    var start = null;
    var dur = 420;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(from + (to - from) * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  /* Reveal-on-scroll for [data-reveal]; children of [data-stagger] get a delay. */
  var revealObserver = null;
  function reveal(root) {
    var scope = root || document;
    var items = scope.querySelectorAll('[data-reveal]:not(.is-in)');
    scope.querySelectorAll('[data-stagger]').forEach(function (wrap) {
      Array.prototype.forEach.call(wrap.children, function (child, i) {
        child.style.setProperty('--d', Math.min(i, 10) * 60 + 'ms');
      });
    });
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    items.forEach(function (el) { revealObserver.observe(el); });
  }

  /* Image fade-in once loaded */
  function fadeImages(root) {
    (root || document).querySelectorAll('img[data-fade]:not(.is-loaded)').forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) { img.classList.add('is-loaded'); return; }
      img.addEventListener('load', function () { img.classList.add('is-loaded'); }, { once: true });
      img.addEventListener('error', function () { img.classList.add('is-loaded'); }, { once: true });
    });
  }

  /* ---------------- theme ---------------- */
  var THEME_KEY = KEYS.theme || 'lb.theme.v1';

  function currentTheme() { return document.documentElement.classList.contains('dark') ? 'dark' : 'light'; }

  function syncThemeUi() {
    var dark = currentTheme() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#081A1E' : '#FCFCFA');
  }

  function setTheme(mode, persist) {
    var root = document.documentElement;
    if (!reduceMotion) root.classList.add('theme-fading');
    root.classList.toggle('dark', mode === 'dark');
    if (persist) {
      try { localStorage.setItem(THEME_KEY, mode); } catch (err) { /* ignore */ }
    }
    syncThemeUi();
    window.clearTimeout(setTheme._t);
    setTheme._t = window.setTimeout(function () { root.classList.remove('theme-fading'); }, 320);
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ }
    var mode = saved === 'dark' || saved === 'light' ? saved
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }

  /* ---------------- toasts ---------------- */
  function toast(message, kind) {
    var host = document.getElementById('toasts');
    if (!host) return;
    var icon = kind === 'error' ? 'triangle-alert' : kind === 'info' ? 'info' : 'circle-check';
    var el = document.createElement('div');
    el.className = 'toast' + (kind ? ' toast-' + kind : '');
    el.innerHTML = '<i data-lucide="' + icon + '" class="toast-icon" aria-hidden="true"></i><span>' + esc(message) + '</span>';
    host.appendChild(el);
    while (host.children.length > 3) host.removeChild(host.firstChild);
    icons();
    window.requestAnimationFrame(function () { el.classList.add('is-on'); });
    window.setTimeout(function () {
      el.classList.remove('is-on');
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }, 3200);
  }

  /* ---------------- overlays (menu, basket drawer, sheets) ---------------- */
  var stack = [];

  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return !el.closest('[hidden]'); });
  }

  function syncScrim() {
    var scrim = document.getElementById('scrim');
    if (scrim) scrim.classList.toggle('is-on', stack.length > 0);
    document.body.classList.toggle('is-locked', stack.length > 0);
  }

  function openOverlay(id, trigger) {
    var panelEl = document.getElementById(id);
    if (!panelEl) return;
    for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return;
    stack.push({ id: id, el: panelEl, trigger: trigger || document.activeElement });
    panelEl.hidden = false;
    panelEl.setAttribute('aria-hidden', 'false');
    document.querySelectorAll('[aria-controls="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    syncScrim();
    window.requestAnimationFrame(function () {
      panelEl.classList.add('is-open');
      var target = panelEl.querySelector('[data-autofocus]') || focusables(panelEl)[0] || panelEl;
      try { target.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    });
  }

  function closeOverlay(id) {
    var index = stack.length - 1;
    if (id) {
      index = -1;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].id === id) { index = i; break; }
    }
    if (index < 0) return;
    var entry = stack.splice(index, 1)[0];
    entry.el.classList.remove('is-open');
    entry.el.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[aria-controls="' + entry.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    window.setTimeout(function () { if (!entry.el.classList.contains('is-open')) entry.el.hidden = true; }, reduceMotion ? 0 : 380);
    syncScrim();
    if (entry.trigger && typeof entry.trigger.focus === 'function' && document.contains(entry.trigger)) {
      try { entry.trigger.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  document.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') {
      e.preventDefault();
      closeOverlay();
      return;
    }
    if (e.key !== 'Tab') return;
    var list = focusables(top.el);
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ============================================================
     BASKET — window.Tests
     Holds test ids and panel ids. A package covers its tests, so a
     covered test is never charged twice.
     ============================================================ */
  var BASKET_KEY = KEYS.tests || 'lb.tests.v1';
  var listeners = [];
  var items = loadItems();

  function known(id) { return !!(testMap[id] || panelMap[id]); }

  function loadItems() {
    var raw = read(BASKET_KEY, []);
    if (!Array.isArray(raw)) return [];
    var seen = {};
    return raw.filter(function (id) {
      if (typeof id !== 'string' || seen[id] || !known(id)) return false;
      seen[id] = true;
      return true;
    }).slice(0, 80);
  }

  function save() { write(BASKET_KEY, items); }

  function emit(detail) {
    listeners.slice().forEach(function (fn) {
      try { fn(detail || {}); } catch (err) { if (window.console) console.warn(err); }
    });
  }

  function coveredBy(testId) {
    for (var i = 0; i < items.length; i++) {
      var p = panelMap[items[i]];
      if (p && p.tests.indexOf(testId) > -1) return p.id;
    }
    return null;
  }

  function has(id) { return items.indexOf(id) > -1; }

  function add(id) {
    if (!known(id)) return { ok: false, reason: 'unknown' };
    if (has(id)) return { ok: false, reason: 'exists' };
    if (testMap[id]) {
      var by = coveredBy(id);
      if (by) return { ok: false, reason: 'covered', by: by };
      items.push(id);
      save();
      emit({ type: 'add', id: id });
      return { ok: true };
    }
    var p = panelMap[id];
    var moved = 0;
    items = items.filter(function (x) {
      if (testMap[x] && p.tests.indexOf(x) > -1) { moved++; return false; }
      return true;
    });
    var overlap = [];
    items.forEach(function (x) {
      var other = panelMap[x];
      if (!other) return;
      other.tests.forEach(function (t) { if (p.tests.indexOf(t) > -1 && overlap.indexOf(t) < 0) overlap.push(t); });
    });
    items.push(id);
    save();
    emit({ type: 'add', id: id, moved: moved, overlap: overlap.length });
    return { ok: true, moved: moved, overlap: overlap.length };
  }

  function removeItem(id) {
    if (!has(id)) return false;
    items = items.filter(function (x) { return x !== id; });
    save();
    emit({ type: 'remove', id: id });
    return true;
  }

  function toggle(id) {
    if (has(id)) { removeItem(id); return { ok: true, removed: true }; }
    return add(id);
  }

  function entries() {
    return items.map(function (id) {
      var t = testMap[id];
      var p = panelMap[id];
      return {
        id: id,
        kind: p ? 'panel' : 'test',
        item: p || t,
        name: (p || t).name,
        price: (p || t).price
      };
    });
  }

  function testIds() {
    var out = [];
    items.forEach(function (id) {
      var list = panelMap[id] ? panelMap[id].tests : [id];
      list.forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); });
    });
    return out;
  }

  function count() { return testIds().length; }
  function total() { return entries().reduce(function (acc, e) { return acc + e.price; }, 0); }
  function clear() { items = []; save(); emit({ type: 'clear' }); }
  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }

  function maxFasting() { return testIds().reduce(function (m, id) { return Math.max(m, testMap[id].fasting || 0); }, 0); }
  function labOnly() { return testIds().filter(function (id) { return !testMap[id].homeCollection; }).map(function (id) { return testMap[id]; }); }
  function duplicateCount() {
    var seen = {};
    var dup = 0;
    items.forEach(function (id) {
      var list = panelMap[id] ? panelMap[id].tests : [id];
      list.forEach(function (t) { if (seen[t]) dup++; seen[t] = true; });
    });
    return dup;
  }

  window.addEventListener('storage', function (e) {
    if (e.key === BASKET_KEY) { items = loadItems(); emit({ type: 'sync' }); }
  });

  /* Shared add/remove feedback, used by every page */
  function toggleWithToast(id) {
    var wasIn = has(id);
    var res = toggle(id);
    var it = testMap[id] || panelMap[id];
    if (!it) return res;
    if (wasIn) toast(it.name + ' removed', 'info');
    else if (res.ok) {
      var msg = it.name + ' added';
      if (res.moved) msg += ' · ' + res.moved + ' single test' + (res.moved > 1 ? 's' : '') + ' merged into it';
      toast(msg);
      if (res.overlap) window.setTimeout(function () { toast(res.overlap + ' test' + (res.overlap > 1 ? 's are' : ' is') + ' also in another selected package', 'info'); }, 400);
    } else if (res.reason === 'covered') {
      toast('Already included in ' + panelMap[res.by].name, 'info');
    }
    return res;
  }

  /* ============================================================
     CHROME — header, menu, basket drawer, footer, bubbles
     ============================================================ */
  var NAV = [
    { key: 'tests', label: 'Tests', href: '/#tests' },
    { key: 'packages', label: 'Packages', href: '/#packages' },
    { key: 'collection', label: 'Home Collection', href: '/#collection' },
    { key: 'reports', label: 'Reports', href: '/#reports' },
    { key: 'about', label: 'About', href: '/#about' },
    { key: 'contact', label: 'Contact', href: '/#contact' }
  ];

  var brand = CFG.brand || {};
  var contact = CFG.contact || {};

  function logoMark() {
    return '<span class="logo-mark" aria-hidden="true">' +
      '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="0.5" y="0.5" width="35" height="35" rx="11" class="lm-bg"/>' +
        '<path d="M14.5 8.5h7M15.5 8.5v16.2a2.5 2.5 0 0 0 5 0V8.5" class="lm-stroke" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M15.5 18h5v6.7a2.5 2.5 0 0 1-5 0V18Z" class="lm-fill"/>' +
        '<circle cx="26" cy="11" r="2.2" class="lm-dot"/>' +
      '</svg></span>';
  }

  function wordmark(sub) {
    return '<span class="wordmark-wrap"><span class="wordmark">' + esc(brand.short || brand.name || 'Lab') + '</span>' +
      '<span class="wordmark-sub">' + esc(sub || 'Diagnostics · ' + (brand.city || 'Dhaka')) + '</span></span>';
  }

  function themeButton(extra) {
    return '<button type="button" class="icon-btn theme-btn ' + (extra || '') + '" data-theme-toggle aria-pressed="false" aria-label="Switch theme">' +
      '<span class="theme-icon theme-icon-sun"><i data-lucide="sun"></i></span>' +
      '<span class="theme-icon theme-icon-moon"><i data-lucide="moon"></i></span>' +
    '</button>';
  }

  function basketButton() {
    return '<button type="button" class="icon-btn basket-btn" data-open-basket aria-controls="basket-drawer" aria-expanded="false" aria-label="Selected tests">' +
      '<i data-lucide="clipboard-list"></i>' +
      '<span class="basket-badge" data-basket-count aria-hidden="true">0</span>' +
    '</button>';
  }

  function renderHeader(page) {
    var host = document.getElementById('site-header');
    if (!host) return;
    host.innerHTML =
      '<a href="#main" class="skip-link">Skip to content</a>' +
      '<header class="site-header" data-site-header>' +
        '<div class="wrap header-row">' +
          '<a href="/" class="brand" aria-label="' + esc(brand.name) + ' — home">' + logoMark() + wordmark() + '</a>' +
          '<nav class="main-nav" aria-label="Main">' +
            NAV.map(function (n) { return '<a class="nav-link" href="' + n.href + '">' + esc(n.label) + '</a>'; }).join('') +
          '</nav>' +
          '<div class="header-actions">' +
            themeButton('hide-sm') +
            basketButton() +
            '<a class="btn btn-primary btn-sm hide-sm' + (page === 'booking' ? ' is-current' : '') + '" href="/booking"' + (page === 'booking' ? ' aria-current="page"' : '') + '>' +
              '<i data-lucide="house"></i><span>Book collection</span></a>' +
            '<button type="button" class="icon-btn menu-btn" data-open="mobile-menu" aria-controls="mobile-menu" aria-expanded="false" aria-label="Open menu">' +
              '<i data-lucide="menu"></i></button>' +
          '</div>' +
        '</div>' +
      '</header>';
  }

  function renderOverlays() {
    var host = document.getElementById('site-overlays');
    if (!host) {
      host = document.createElement('div');
      host.id = 'site-overlays';
      document.body.appendChild(host);
    }
    host.innerHTML =
      '<div class="scrim" id="scrim" data-scrim></div>' +
      /* full-screen mobile menu */
      '<div class="menu-full" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden aria-hidden="true">' +
        '<div class="menu-top wrap">' +
          '<a href="/" class="brand" aria-label="' + esc(brand.name) + ' — home">' + logoMark() + wordmark() + '</a>' +
          '<button type="button" class="icon-btn" data-close="mobile-menu" data-autofocus aria-label="Close menu"><i data-lucide="x"></i></button>' +
        '</div>' +
        '<nav class="menu-links wrap" aria-label="Mobile">' +
          NAV.map(function (n, i) {
            return '<a href="' + n.href + '" class="menu-link" data-menu-link style="--i:' + i + '"><span class="menu-num">' + pad(i + 1) + '</span><span>' + esc(n.label) + '</span><i data-lucide="arrow-up-right"></i></a>';
          }).join('') +
          '<a href="/policy" class="menu-link" data-menu-link style="--i:6"><span class="menu-num">07</span><span>Policies</span><i data-lucide="arrow-up-right"></i></a>' +
        '</nav>' +
        '<div class="menu-foot wrap">' +
          '<div class="menu-theme"><div><p class="menu-theme-title">Appearance</p><p class="menu-theme-sub">Light or dark, saved on this device</p></div>' + themeButton('') + '</div>' +
          '<a href="/booking" class="btn btn-primary btn-block"><i data-lucide="house"></i><span>Book home collection</span></a>' +
          '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-ghost btn-block"><i data-lucide="message-circle"></i><span>Ask on WhatsApp</span></a>' +
          '<p class="menu-hours">' + esc(contact.collectionHours) + '</p>' +
        '</div>' +
      '</div>' +
      /* basket drawer */
      '<aside class="drawer" id="basket-drawer" role="dialog" aria-modal="true" aria-labelledby="basket-title" hidden aria-hidden="true">' +
        '<div class="drawer-head">' +
          '<div><p class="eyebrow">Your selection</p><h2 id="basket-title" class="drawer-title">Selected tests</h2></div>' +
          '<button type="button" class="icon-btn" data-close="basket-drawer" data-autofocus aria-label="Close selected tests"><i data-lucide="x"></i></button>' +
        '</div>' +
        '<div class="drawer-body" id="basket-body"></div>' +
        '<div class="drawer-foot" id="basket-foot"></div>' +
      '</aside>';
  }

  function renderBasketDrawer() {
    var body = document.getElementById('basket-body');
    var foot = document.getElementById('basket-foot');
    if (!body || !foot) return;
    var list = entries();
    if (!list.length) {
      body.innerHTML =
        '<div class="empty-state">' +
          '<span class="empty-icon"><i data-lucide="test-tube-diagonal"></i></span>' +
          '<p class="empty-title">No tests selected yet</p>' +
          '<p class="empty-text">Search for a test or choose a health-check package. Your selection is kept on this device only.</p>' +
          '<a href="/#tests" class="btn btn-ghost btn-sm" data-close-basket-link>Browse tests</a>' +
        '</div>';
      foot.innerHTML = '';
      icons();
      return;
    }
    var fast = maxFasting();
    var lab = labOnly();
    var dup = duplicateCount();
    body.innerHTML =
      '<ul class="basket-list">' + list.map(function (e) {
        var meta = e.kind === 'panel'
          ? '<span class="tag tag-panel">Package</span> ' + e.item.tests.length + ' tests'
          : '<span class="tag tag-sample">' + esc(e.item.code) + '</span> ' + esc(sample(e.item.sample).label);
        return '<li class="basket-row">' +
          '<div class="basket-row-main">' +
            (e.kind === 'test' ? '<a class="basket-name" href="/test?id=' + encodeURIComponent(e.id) + '">' + esc(e.name) + '</a>' : '<p class="basket-name">' + esc(e.name) + '</p>') +
            '<p class="basket-meta">' + meta + '</p>' +
          '</div>' +
          '<span class="basket-price num">' + money(e.price) + '</span>' +
          '<button type="button" class="icon-btn icon-btn-sm" data-remove="' + esc(e.id) + '" aria-label="Remove ' + esc(e.name) + '"><i data-lucide="x"></i></button>' +
        '</li>';
      }).join('') + '</ul>' +
      (fast ? '<div class="callout callout-coral mt-4"><i data-lucide="utensils-crossed"></i><p><strong>' + esc(fastingText(fast)) + '.</strong> Plain water is fine. Choose an early-morning slot.</p></div>' : '') +
      (lab.length ? '<div class="callout callout-sand mt-3"><i data-lucide="building-2"></i><p>' + esc(lab.map(function (t) { return t.code; }).join(', ')) + ' ' + (lab.length > 1 ? 'are' : 'is') + ' done at the lab, not at home. We will arrange it on WhatsApp.</p></div>' : '') +
      (dup ? '<div class="callout callout-sand mt-3"><i data-lucide="copy"></i><p>' + dup + ' test' + (dup > 1 ? 's appear' : ' appears') + ' in more than one selected package. Remove one package to avoid paying twice.</p></div>' : '');
    var t = total();
    var free = COL.freeAbove && t >= COL.freeAbove;
    foot.innerHTML =
      '<div class="drawer-total">' +
        '<div><p class="drawer-total-label">Tests total <span class="muted">(' + count() + ' test' + (count() === 1 ? '' : 's') + ')</span></p>' +
        '<p class="drawer-total-note">' + (free ? 'Home collection is free for this order.' : 'Collection fee from ' + money(COL.feeInsideCity || 0) + ' · free from ' + money(COL.freeAbove || 0)) + '</p></div>' +
        '<p class="drawer-total-value num" data-basket-total aria-live="polite">' + money(t) + '</p>' +
      '</div>' +
      '<a href="/booking" class="btn btn-primary btn-block"><i data-lucide="calendar-clock"></i><span>Choose a collection slot</span></a>' +
      '<button type="button" class="btn btn-quiet btn-block btn-sm" data-clear-basket>Clear selection</button>';
    icons();
  }

  function syncBadges(detail) {
    var n = count();
    document.querySelectorAll('[data-basket-count]').forEach(function (el) {
      el.textContent = String(n);
      el.classList.toggle('is-on', n > 0);
      if (detail && detail.type === 'add' && !reduceMotion) {
        el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump');
      }
    });
    document.querySelectorAll('[data-open-basket]').forEach(function (b) {
      b.setAttribute('aria-label', 'Selected tests: ' + n);
    });
    document.querySelectorAll('[data-basket-total-live]').forEach(function (el) { tick(el, total()); });
    document.querySelectorAll('[data-basket-count-live]').forEach(function (el) {
      el.textContent = n === 0 ? 'No tests selected' : n + ' test' + (n === 1 ? '' : 's') + ' selected';
    });
  }

  /* Sticky bottom bar (mobile). Pages may replace its content with Site.setSticky(html). */
  var stickyCustom = false;
  function renderSticky(page) {
    var host = document.getElementById('site-sticky');
    if (!host) return;
    document.body.classList.add('has-sticky');
    if (stickyCustom) return;
    host.innerHTML =
      '<div class="sticky-bar" role="region" aria-label="Selected tests total">' +
        '<button type="button" class="sticky-sum" data-open-basket aria-controls="basket-drawer" aria-expanded="false">' +
          '<span class="sticky-count" data-basket-count-live>No tests selected</span>' +
          '<span class="sticky-total num" data-basket-total-live data-value="' + total() + '">' + money(total()) + '</span>' +
        '</button>' +
        '<a href="/booking" class="btn btn-primary btn-sm"><span>Book</span><i data-lucide="arrow-right"></i></a>' +
      '</div>';
  }

  function setSticky(html) {
    var host = document.getElementById('site-sticky');
    if (!host) return;
    stickyCustom = true;
    document.body.classList.add('has-sticky');
    host.innerHTML = '<div class="sticky-bar" role="region" aria-label="Quick actions">' + html + '</div>';
    icons();
    syncBadges();
  }

  var FOOTER_TESTS = ['cbc', 'fbs', 'hba1c', 'lipid', 'tsh', 'vitd', 'dengue-ns1', 'urine-re'];

  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var year = new Date().getFullYear();
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="wrap">' +
          '<div class="footer-cta">' +
            '<div class="footer-cta-copy">' +
              '<p class="eyebrow eyebrow-light">Home sample collection</p>' +
              '<p class="footer-cta-title">A technician at your door, <em>before breakfast.</em></p>' +
            '</div>' +
            '<div class="footer-cta-actions">' +
              '<a href="/booking" class="btn btn-light"><i data-lucide="calendar-clock"></i><span>Pick a slot</span></a>' +
              '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-outline-light"><i data-lucide="message-circle"></i><span>WhatsApp us</span></a>' +
            '</div>' +
          '</div>' +
          '<div class="footer-grid">' +
            '<div class="footer-brand">' +
              '<a href="/" class="brand brand-footer" aria-label="' + esc(brand.name) + ' — home">' + logoMark() + wordmark() + '</a>' +
              '<p class="footer-about">' + esc(brand.name) + ' (<span lang="bn" class="bn">' + esc(brand.bangla || '') + '</span>) is a diagnostic laboratory in ' + esc(brand.city || 'Dhaka') + ' with home sample collection, barcode-tracked samples and reports on WhatsApp.</p>' +
              '<div class="footer-social">' +
                social('facebook', 'Facebook') + social('instagram', 'Instagram') + social('youtube', 'YouTube') + social('linkedin', 'LinkedIn') +
              '</div>' +
            '</div>' +
            '<div><h2 class="footer-head">Popular tests</h2><ul class="footer-list">' +
              FOOTER_TESTS.filter(function (id) { return testMap[id]; }).map(function (id) {
                return '<li><a href="/test?id=' + encodeURIComponent(id) + '">' + esc(testMap[id].name.replace(/\s*\(.*\)$/, '')) + '</a></li>';
              }).join('') +
            '</ul></div>' +
            '<div><h2 class="footer-head">Packages</h2><ul class="footer-list">' +
              (DATA.panels || []).filter(function (p) { return p.kind === 'package'; }).map(function (p) {
                return '<li><a href="/booking?package=' + encodeURIComponent(p.id) + '">' + esc(p.name) + '</a></li>';
              }).join('') +
              '<li><a href="/#packages">Compare packages</a></li>' +
            '</ul></div>' +
            '<div><h2 class="footer-head">Help</h2><ul class="footer-list">' +
              '<li><a href="/#collection">How collection works</a></li>' +
              '<li><a href="/#prepare">Preparing for a test</a></li>' +
              '<li><a href="/#reports">Getting your report</a></li>' +
              '<li><a href="/#faq">FAQ</a></li>' +
              '<li><a href="/policy#privacy">Privacy</a></li>' +
              '<li><a href="/policy#terms">Terms</a></li>' +
              '<li><a href="/policy#refund">Refund &amp; reschedule</a></li>' +
              '<li><a href="/policy#disclaimer">Medical disclaimer</a></li>' +
            '</ul></div>' +
            '<div><h2 class="footer-head">Contact</h2><ul class="footer-contact">' +
              '<li><i data-lucide="map-pin"></i><span>' + esc(contact.address) + '</span></li>' +
              '<li><i data-lucide="phone"></i><a href="tel:' + esc(contact.phoneIntl) + '">' + esc(contact.phone) + '</a></li>' +
              '<li><i data-lucide="message-circle"></i><a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener">WhatsApp ' + esc(contact.phone) + '</a></li>' +
              '<li><i data-lucide="mail"></i><a href="mailto:' + esc(contact.email) + '">' + esc(contact.email) + '</a></li>' +
              '<li><i data-lucide="clock"></i><span>' + esc(contact.labHours) + '</span></li>' +
            '</ul></div>' +
          '</div>' +
          '<div class="footer-disclaimer"><i data-lucide="info"></i><p>Information on this website is general and educational. It is not medical advice and is not a diagnosis. Please discuss any test or result with your doctor. In an emergency, call 999 or go to the nearest hospital.</p></div>' +
          '<div class="footer-bottom">' +
            '<p>© <span>' + year + '</span> ' + esc(brand.name) + '. Sample prices shown are indicative. A demo theme — not a real laboratory.</p>' +
            '<div class="footer-bottom-links"><a href="/policy#privacy">Privacy</a><a href="/policy#terms">Terms</a><a href="/policy#disclaimer">Disclaimer</a></div>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  function social(key, label) {
    var href = (CFG.social || {})[key] || '#';
    return '<a href="' + esc(href) + '" class="social-btn" target="_blank" rel="noopener" aria-label="' + esc(label) + '"><i data-lucide="' + key + '"></i></a>';
  }

  function renderBubbles() {
    var host = document.getElementById('site-bubbles');
    if (!host) {
      host = document.createElement('div');
      host.id = 'site-bubbles';
      document.body.appendChild(host);
    }
    host.innerHTML =
      '<div class="toasts" id="toasts" role="status" aria-live="polite"></div>' +
      '<div class="float-stack">' +
        '<button type="button" class="back-top" data-back-top aria-label="Back to top"><i data-lucide="arrow-up"></i></button>' +
        '<a class="wa-bubble" href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp" data-wa-bubble>' +
          '<span class="wa-ring" aria-hidden="true"></span>' +
          '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.19-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.03 1-1.03 2.45s1.06 2.85 1.2 3.05c.15.2 2.08 3.18 5.04 4.46.7.3 1.25.48 1.68.62.71.22 1.35.19 1.86.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/><path d="M12.04 2C6.6 2 2.17 6.43 2.17 11.87c0 1.74.46 3.44 1.32 4.94L2 22l5.35-1.4a9.83 9.83 0 0 0 4.69 1.2h.01c5.43 0 9.86-4.43 9.86-9.87A9.8 9.8 0 0 0 12.04 2zm0 18.03h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.16 8.16 0 0 1-1.25-4.3c0-4.52 3.68-8.2 8.21-8.2 2.2 0 4.25.85 5.8 2.4a8.15 8.15 0 0 1 2.4 5.81c0 4.52-3.68 8.2-8.2 8.2z"/></svg>' +
          '<span class="wa-tip" aria-hidden="true">Questions? Ask on WhatsApp</span>' +
        '</a>' +
      '</div>';
  }

  function bindGlobal() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var el;
      if ((el = t.closest('[data-theme-toggle]'))) { e.preventDefault(); setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
      if ((el = t.closest('[data-open-basket]'))) { e.preventDefault(); renderBasketDrawer(); openOverlay('basket-drawer', el); return; }
      if ((el = t.closest('[data-open]'))) { e.preventDefault(); openOverlay(el.getAttribute('data-open'), el); return; }
      if ((el = t.closest('[data-close]'))) { e.preventDefault(); closeOverlay(el.getAttribute('data-close')); return; }
      if (t.closest('[data-scrim]')) { e.preventDefault(); closeOverlay(); return; }
      if ((el = t.closest('[data-menu-link]'))) { closeOverlay('mobile-menu'); return; }
      if ((el = t.closest('[data-close-basket-link]'))) { closeOverlay('basket-drawer'); return; }
      if ((el = t.closest('[data-remove]'))) {
        e.preventDefault();
        var id = el.getAttribute('data-remove');
        var it = testMap[id] || panelMap[id];
        if (removeItem(id) && it) toast(it.name + ' removed', 'info');
        return;
      }
      if ((el = t.closest('[data-add]'))) {
        e.preventDefault();
        toggleWithToast(el.getAttribute('data-add'));
        return;
      }
      if ((el = t.closest('[data-clear-basket]'))) {
        e.preventDefault();
        clear();
        toast('Selection cleared', 'info');
        return;
      }
      if (t.closest('[data-back-top]')) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        var main = document.getElementById('main');
        if (main) { try { main.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
      }
    });

    var header = null;
    var backTop = null;
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        header = header || document.querySelector('[data-site-header]');
        backTop = backTop || document.querySelector('[data-back-top]');
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        if (header) header.classList.toggle('is-scrolled', y > 8);
        if (backTop) backTop.classList.toggle('is-on', y > 900);
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Sync add/added buttons anywhere on the page */
  function syncAddButtons() {
    document.querySelectorAll('[data-add]').forEach(function (btn) {
      var id = btn.getAttribute('data-add');
      var on = has(id);
      var by = !on && testMap[id] ? coveredBy(id) : null;
      btn.classList.toggle('is-added', on || !!by);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = btn.querySelector('[data-add-label]');
      var name = (testMap[id] || panelMap[id] || {}).name || '';
      if (label) label.textContent = on ? 'Added' : by ? 'In package' : (btn.getAttribute('data-add-text') || 'Add');
      btn.setAttribute('aria-label', (on ? 'Remove ' : by ? 'Included in a package: ' : 'Add ') + name);
      var icon = btn.querySelector('[data-add-icon]');
      if (icon) {
        var want = on || by ? 'check' : 'plus';
        if (icon.getAttribute('data-lucide') !== want) {
          var fresh = document.createElement('i');
          fresh.setAttribute('data-lucide', want);
          fresh.setAttribute('data-add-icon', '');
          icon.parentNode.replaceChild(fresh, icon);
        }
      }
    });
    icons();
  }

  function initChrome() {
    var page = document.body ? document.body.getAttribute('data-page') || '' : '';
    renderHeader(page);
    renderOverlays();
    renderFooter();
    renderBubbles();
    if (document.getElementById('site-sticky')) renderSticky(page);
    syncThemeUi();
    bindGlobal();
    syncBadges();
    icons();
    reveal();
    fadeImages();

    var bubble = document.querySelector('[data-wa-bubble]');
    if (bubble && !read(KEYS.tip || 'lb.tip.v1', false)) {
      window.setTimeout(function () {
        bubble.classList.add('show-tip');
        write(KEYS.tip || 'lb.tip.v1', true);
        window.setTimeout(function () { bubble.classList.remove('show-tip'); }, 5000);
      }, 5000);
    }
  }

  onChange(function (detail) {
    syncBadges(detail);
    syncAddButtons();
    var drawer = document.getElementById('basket-drawer');
    if (drawer && !drawer.hidden) renderBasketDrawer();
  });

  /* ---------------- boot ---------------- */
  initTheme();

  window.Site = {
    esc: esc,
    money: money,
    group: group,
    read: read,
    write: write,
    remove: remove,
    uid: uid,
    pad: pad,
    isoDay: isoDay,
    parseDay: parseDay,
    formatDay: formatDay,
    waUrl: waUrl,
    icons: icons,
    test: test,
    panel: panel,
    category: category,
    sample: sample,
    area: area,
    fastingText: fastingText,
    areaFee: areaFee,
    fillTokens: fillTokens,
    tick: tick,
    reveal: reveal,
    fadeImages: fadeImages,
    toast: toast,
    openOverlay: openOverlay,
    closeOverlay: closeOverlay,
    setSticky: setSticky,
    syncAddButtons: syncAddButtons,
    toggleWithToast: toggleWithToast,
    reduceMotion: reduceMotion,
    theme: { get: currentTheme, set: setTheme }
  };

  window.Tests = {
    add: add,
    remove: removeItem,
    toggle: toggle,
    has: has,
    coveredBy: coveredBy,
    entries: entries,
    testIds: testIds,
    count: count,
    total: total,
    clear: clear,
    onChange: onChange,
    maxFasting: maxFasting,
    labOnly: labOnly,
    duplicateCount: duplicateCount
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initChrome(); syncAddButtons(); });
  } else {
    initChrome();
    syncAddButtons();
  }
})();
