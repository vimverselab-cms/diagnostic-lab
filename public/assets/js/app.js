/* ============================================================
   NIRIKSHA DIAGNOSTICS — landing and test-detail UI
   Instant search with keyboard suggestions, categories, test
   filters with "show more", packages + compare sheet, reviews,
   areas and FAQ on the home page; the test page below.
   Totals and selection come from window.Tests (basket.js).
   ============================================================ */
(function () {
  'use strict';
  var Site = window.Site, Tests = window.Tests, D = window.DATA, C = window.CONFIG;
  if (!Site || !Tests || !D || !C) return;
  var esc = Site.esc, money = Site.money;
  var $ = function (id) { return document.getElementById(id); };
  var page = document.body.getAttribute('data-page');

  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function stars(n) {
    var out = '<span class="sr-only">' + n + ' out of 5</span>';
    for (var i = 1; i <= 5; i++) out += '<i data-lucide="star" aria-hidden="true"' + (i <= Math.round(n) ? ' fill="currentColor"' : '') + '></i>';
    return out;
  }
  function addBtn(id, small, text) {
    return '<button type="button" class="btn add-btn' + (small ? ' btn-sm' : '') + '" data-add="' + esc(id) + '"' + (text ? ' data-add-text="' + esc(text) + '"' : '') + ' aria-pressed="false">' +
      '<i data-lucide="plus" data-add-icon aria-hidden="true"></i><span data-add-label>' + esc(text || 'Add') + '</span></button>';
  }
  function testCard(t) {
    var s = Site.sample(t.sample);
    return '<article class="test-card">' +
      '<div class="flex items-start justify-between gap-3"><span class="test-code">' + esc(t.code) + '</span>' +
        (t.homeCollection ? '' : '<span class="tag tag-lab"><i data-lucide="building-2" aria-hidden="true"></i>At the lab</span>') + '</div>' +
      '<h3 class="test-name"><a href="/test?id=' + encodeURIComponent(t.id) + '">' + esc(t.name) + '</a></h3>' +
      '<div class="test-facts">' +
        '<span><i data-lucide="' + esc(s.icon) + '" aria-hidden="true"></i>' + esc(s.label) + '</span>' +
        '<span' + (t.fasting ? ' class="is-fast"' : '') + '><i data-lucide="' + (t.fasting ? 'utensils-crossed' : 'utensils') + '" aria-hidden="true"></i>' + esc(Site.fastingText(t.fasting, true)) + '</span>' +
        '<span><i data-lucide="clock-3" aria-hidden="true"></i>' + esc(t.turnaround) + '</span>' +
        '<span><i data-lucide="tag" aria-hidden="true"></i>' + esc((Site.category(t.category) || {}).name || '') + '</span>' +
      '</div>' +
      '<div class="test-foot"><span class="price">' + money(t.price) + '</span>' + addBtn(t.id, true) + '</div>' +
    '</article>';
  }

  /* ---------- instant search (home) ---------- */
  function searchAll(q) {
    var n = norm(q);
    if (!n) return [];
    var words = n.split(' ');
    var scored = [];
    function score(item, isPanel) {
      var name = norm(item.name), code = norm(item.code || item.short || ''), aka = norm((item.aka || []).join(' '));
      var hay = name + ' ' + code + ' ' + aka + (isPanel ? ' package profile ' + norm(item.blurb) : '');
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) === -1) return 0;
      var s = 1;
      if (code === n) s += 6;
      if (name.indexOf(n) === 0) s += 4;
      else if (name.indexOf(n) > -1) s += 2;
      if (aka.indexOf(n) > -1) s += 1;
      if (item.popular) s += 0.5;
      return s;
    }
    D.tests.forEach(function (t) { var s = score(t, false); if (s) scored.push({ s: s, item: t, panel: false }); });
    D.panels.forEach(function (p) { var s = score(p, true); if (s) scored.push({ s: s - 0.25, item: p, panel: true }); });
    scored.sort(function (a, b) { return b.s - a.s || a.item.name.localeCompare(b.item.name); });
    return scored.slice(0, 8);
  }
  function highlight(text, q) {
    var safe = esc(text);
    var n = String(q || '').trim();
    if (n.length < 2) return safe;
    var idx = text.toLowerCase().indexOf(n.toLowerCase());
    if (idx < 0) return safe;
    return esc(text.slice(0, idx)) + '<mark>' + esc(text.slice(idx, idx + n.length)) + '</mark>' + esc(text.slice(idx + n.length));
  }
  function initSearch() {
    var input = $('hero-q'), list = $('suggest'), status = $('suggest-status');
    if (!input) return;
    var results = [], active = -1;
    function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); active = -1; }
    function paint() {
      var q = input.value;
      if (!q.trim()) { close(); status.textContent = ''; return; }
      results = searchAll(q);
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      if (!results.length) {
        list.innerHTML = '<li class="sg-empty" role="option" aria-disabled="true">No test called “' + esc(q) + '”. Try another name, or send your prescription on WhatsApp.</li>';
        status.textContent = 'No suggestions';
        return;
      }
      list.innerHTML = results.map(function (r, i) {
        var it = r.item;
        var meta = r.panel ? it.tests.length + ' tests · ' + (it.kind === 'package' ? 'Package' : 'Profile') : esc(it.code) + ' · ' + esc(Site.sample(it.sample).label) + ' · ' + esc(Site.fastingText(it.fasting, true));
        return '<li class="sg-opt' + (r.panel ? ' is-panel' : '') + (i === active ? ' is-active' : '') + '" role="option" id="sg-' + i + '" aria-selected="' + (i === active) + '" data-i="' + i + '">' +
          '<span class="sg-ico"><i data-lucide="' + (r.panel ? 'layers' : 'test-tube-diagonal') + '" aria-hidden="true"></i></span>' +
          '<span class="min-w-0"><span class="sg-name">' + highlight(it.name, q) + '</span><span class="sg-meta">' + meta + '</span></span>' +
          '<span class="sg-price">' + money(it.price) + '</span></li>';
      }).join('');
      status.textContent = results.length + ' suggestion' + (results.length > 1 ? 's' : '') + '. Use the arrow keys to choose.';
      Site.icons();
    }
    function choose(i) {
      var r = results[i];
      if (!r) return;
      if (r.panel) {
        var res = Site.toggleWithToast(r.item.id);
        if (res && res.removed) Site.toggleWithToast(r.item.id);
        close(); input.value = '';
      } else {
        window.location.href = '/test?id=' + encodeURIComponent(r.item.id);
      }
    }
    var t;
    input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { active = -1; paint(); }, 80); });
    input.addEventListener('focus', function () { if (input.value.trim()) paint(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (list.hidden) paint();
        if (!results.length) return;
        e.preventDefault();
        active = e.key === 'ArrowDown' ? (active + 1) % results.length : (active - 1 + results.length) % results.length;
        list.querySelectorAll('.sg-opt').forEach(function (li, i) { li.classList.toggle('is-active', i === active); li.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
        input.setAttribute('aria-activedescendant', 'sg-' + active);
        var el = $('sg-' + active); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        if (!list.hidden && results.length) { e.preventDefault(); choose(active < 0 ? 0 : active); }
      } else if (e.key === 'Escape') { close(); }
    });
    list.addEventListener('mousedown', function (e) { var li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); choose(Number(li.getAttribute('data-i'))); } });
    document.addEventListener('click', function (e) { if (!e.target.closest('.search-box')) close(); });
    var pop = $('hero-popular');
    if (pop) {
      pop.innerHTML = '<span class="text-xs text-muted">Popular:</span>' + ['cbc', 'fbs', 'tsh', 'vitd', 'hba1c', 'dengue-ns1'].map(function (id) {
        var tt = Site.test(id); return tt ? '<a class="chip !min-h-[34px] !py-1 !text-xs" href="/test?id=' + id + '">' + esc(tt.code) + '</a>' : '';
      }).join('');
    }
  }

  /* ---------- home ---------- */
  function initHome() {
    initSearch();
    document.querySelectorAll('[data-stat]').forEach(function (el) {
      var k = el.getAttribute('data-stat');
      el.textContent = String(k === 'tests' ? D.tests.length : k === 'panels' ? D.panels.length : D.areas.length);
    });
    document.querySelectorAll('[data-wa-text]').forEach(function (a) { a.setAttribute('href', Site.waUrl(a.getAttribute('data-wa-text'))); });

    /* filters */
    var F = { cat: '', fast: '', sample: '', price: '' };
    var LIMIT = 9, showAll = false;
    var PRICE = [{ id: 'lt500', label: 'Under ' + money(500), test: function (p) { return p < 500; } }, { id: '500-1500', label: money(500) + '–' + money(1500), test: function (p) { return p >= 500 && p <= 1500; } }, { id: 'gt1500', label: 'Over ' + money(1500), test: function (p) { return p > 1500; } }];
    function chipSet(host, key, opts) {
      host.innerHTML = [{ id: '', label: 'All' }].concat(opts).map(function (o) {
        return '<button type="button" class="chip" data-f="' + key + '" data-v="' + esc(o.id) + '" aria-pressed="' + (F[key] === o.id) + '">' + esc(o.label) + '</button>';
      }).join('');
    }
    function list() {
      return D.tests.filter(function (t) {
        if (F.cat && t.category !== F.cat) return false;
        if (F.fast === 'no' && t.fasting) return false;
        if (F.fast === 'yes' && !t.fasting) return false;
        if (F.sample && Site.sample(t.sample).group !== F.sample) return false;
        if (F.price) { var pr = PRICE.filter(function (x) { return x.id === F.price; })[0]; if (pr && !pr.test(t.price)) return false; }
        return true;
      }).sort(function (a, b) { return (b.popular - a.popular) || a.name.localeCompare(b.name); });
    }
    function renderTests() {
      chipSet($('f-fast'), 'fast', [{ id: 'no', label: 'No fasting' }, { id: 'yes', label: 'Fasting needed' }]);
      chipSet($('f-sample'), 'sample', D.sampleGroups.map(function (g) { return { id: g.id, label: g.name }; }));
      chipSet($('f-price'), 'price', PRICE);
      var items = list();
      var shown = showAll ? items : items.slice(0, LIMIT);
      $('test-grid').innerHTML = shown.map(testCard).join('');
      $('test-empty').hidden = !!items.length;
      $('test-grid').hidden = !items.length;
      $('show-more').hidden = items.length <= LIMIT;
      $('show-more-label').textContent = showAll ? 'Show fewer tests' : 'Show all ' + items.length + ' tests';
      $('tests-count').textContent = 'Showing ' + shown.length + ' of ' + items.length + ' matching tests' + (F.cat ? ' in ' + Site.category(F.cat).name : '');
      var act = [];
      if (F.cat) act.push('<button type="button" class="chip" data-clear-cat><i data-lucide="x" aria-hidden="true"></i>' + esc(Site.category(F.cat).name) + '</button>');
      $('f-active').innerHTML = act.join('');
      document.querySelectorAll('#cat-grid [data-cat]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === F.cat ? 'true' : 'false'); });
      Site.syncAddButtons();
    }
    $('cat-grid').innerHTML = D.categories.map(function (c) {
      var n = D.tests.filter(function (t) { return t.category === c.id; }).length;
      return '<button type="button" class="cat-tile" data-cat="' + esc(c.id) + '" aria-pressed="false"><span class="cat-count">' + n + '</span>' +
        '<span class="cat-ico"><i data-lucide="' + esc(c.icon) + '" aria-hidden="true"></i></span><span class="cat-name">' + esc(c.name) + '</span><span class="cat-blurb">' + esc(c.blurb) + '</span></button>';
    }).join('');
    document.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-cat]'))) {
        var id = b.getAttribute('data-cat');
        F.cat = F.cat === id ? '' : id; showAll = false; renderTests();
        var target = $('tests'); if (target && target.scrollIntoView) target.scrollIntoView({ behavior: Site.reduceMotion ? 'auto' : 'smooth' });
        return;
      }
      if ((b = e.target.closest('[data-f]'))) { F[b.getAttribute('data-f')] = b.getAttribute('data-v'); showAll = false; renderTests(); return; }
      if (e.target.closest('[data-clear-cat]')) { F.cat = ''; renderTests(); return; }
      if (e.target.closest('[data-reset-filters]')) { F = { cat: '', fast: '', sample: '', price: '' }; renderTests(); }
    });
    $('show-more').addEventListener('click', function () { showAll = !showAll; renderTests(); });
    renderTests();

    /* packages */
    var pkgs = D.panels.filter(function (p) { return p.kind === 'package'; });
    var profiles = D.panels.filter(function (p) { return p.kind === 'profile'; });
    $('pkg-grid').innerHTML = pkgs.map(function (p) {
      return '<article class="panel-card' + (p.featured ? ' is-featured' : '') + '">' +
        '<div class="flex items-center justify-between gap-2"><span class="tag tag-panel">' + esc(p.short) + '</span>' + (p.fasting ? '<span class="tag tag-fast"><i data-lucide="utensils-crossed" aria-hidden="true"></i>' + esc(Site.fastingText(p.fasting, true)) + '</span>' : '') + '</div>' +
        '<h3 class="h-card">' + esc(p.name) + '</h3>' +
        '<p class="text-sm muted">' + esc(p.blurb) + '</p>' +
        '<p class="panel-count">' + p.tests.length + '<small>tests included</small></p>' +
        '<ul class="panel-include">' + p.tests.slice(0, 6).map(function (id) { return '<li><i data-lucide="check" aria-hidden="true"></i>' + esc(Site.test(id).name) + '</li>'; }).join('') +
          (p.tests.length > 6 ? '<li class="muted">+ ' + (p.tests.length - 6) + ' more</li>' : '') + '</ul>' +
        '<p class="text-xs muted">Ideal for: ' + esc(p.idealFor) + '</p>' +
        '<div class="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">' +
          '<div><span class="strike">' + money(p.individual) + '</span><p class="price">' + money(p.price) + '</p>' + (p.saving ? '<span class="saving mt-2">Save ' + money(p.saving) + '</span>' : '') + '</div>' +
          '<div class="flex flex-wrap gap-2">' + addBtn(p.id, true, 'Add package') + '</div>' +
        '</div></article>';
    }).join('');
    $('cmp-head').innerHTML = '<tr><th scope="col">Test</th>' + pkgs.map(function (p) { return '<th scope="col">' + esc(p.short) + '</th>'; }).join('') + '</tr>';
    var allIds = [];
    pkgs.forEach(function (p) { p.tests.forEach(function (id) { if (allIds.indexOf(id) < 0) allIds.push(id); }); });
    allIds.sort(function (a, b) {
      var ca = pkgs.filter(function (p) { return p.tests.indexOf(a) > -1; }).length, cb = pkgs.filter(function (p) { return p.tests.indexOf(b) > -1; }).length;
      return cb - ca || Site.test(a).name.localeCompare(Site.test(b).name);
    });
    $('cmp-body').innerHTML = allIds.map(function (id) {
      var t = Site.test(id);
      return '<tr><th scope="row"><a href="/test?id=' + encodeURIComponent(id) + '" class="hover:text-primary">' + esc(t.name) + '</a></th>' + pkgs.map(function (p) {
        return p.tests.indexOf(id) > -1 ? '<td class="yes"><i data-lucide="check" aria-hidden="true"></i><span class="sr-only">Included</span></td>' : '<td class="no" aria-label="Not included">—</td>';
      }).join('') + '</tr>';
    }).join('');
    $('cmp-foot').innerHTML = '<tr><td>Package price</td>' + pkgs.map(function (p) { return '<td>' + money(p.price) + '</td>'; }).join('') + '</tr>' +
      '<tr><td>Tests one by one</td>' + pkgs.map(function (p) { return '<td><span class="strike">' + money(p.individual) + '</span></td>'; }).join('') + '</tr>';
    $('profile-grid').innerHTML = profiles.map(function (p) {
      return '<article class="test-card"><span class="tag tag-panel w-fit">Profile · ' + p.tests.length + ' tests</span><h3 class="test-name">' + esc(p.name) + '</h3><p class="text-sm muted">' + esc(p.blurb) + '</p>' +
        '<div class="test-foot"><div><span class="strike">' + money(p.individual) + '</span><p class="price">' + money(p.price) + '</p></div>' + addBtn(p.id, true) + '</div></article>';
    }).join('');

    /* collection fee note */
    var COL = C.collection || {};
    $('fee-note').textContent = 'Collection fee ' + money(COL.feeInsideCity) + ' inside the city and ' + money(COL.feeOuterZone) + ' for outer areas; free when tests total ' + money(COL.freeAbove) + ' or more. ' + (C.contact.collectionHours || '');

    /* reviews */
    var R = D.ratings;
    $('rv-avg').textContent = R.average.toFixed(1);
    $('rv-stars').innerHTML = stars(R.average);
    $('rv-total').textContent = Site.group(R.total) + ' verified reviews';
    var sum = R.distribution.reduce(function (a, b) { return a + b; }, 0) || 1;
    $('rv-dist').innerHTML = R.distribution.map(function (n, i) {
      var pct = Math.round(n / sum * 100);
      return '<div class="dist-row"><span>' + (5 - i) + '★</span><span class="dist-bar"><span data-w="' + pct + '"></span></span><span class="text-right">' + pct + '%</span></div>';
    }).join('');
    var fill = function () { document.querySelectorAll('#rv-dist [data-w]').forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; }); };
    if ('IntersectionObserver' in window && !Site.reduceMotion) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fill(); io.disconnect(); } }); io.observe($('rv-dist')); } else fill();
    $('rv-grid').innerHTML = D.reviews.slice(0, 6).map(function (r) {
      return '<figure class="review-card m-0"><span class="stars">' + stars(r.rating) + '</span><blockquote>“' + esc(r.text) + '”</blockquote>' +
        '<figcaption class="mt-auto flex items-center gap-3 border-t border-line pt-4"><img class="avatar" src="' + esc(r.avatar) + '" alt="Portrait of ' + esc(r.name) + '" width="42" height="42" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
        '<div class="min-w-0"><p class="truncate font-semibold">' + esc(r.name) + '</p><p class="truncate text-xs text-muted">' + esc(r.area) + ' · ' + esc(r.tests) + '</p></div></figcaption></figure>';
    }).join('');

    /* areas */
    $('areas-note').textContent = 'Inner areas ' + money(COL.feeInsideCity) + ', outer areas ' + money(COL.feeOuterZone) + ' per visit. Some outer areas have morning windows only.';
    $('area-list').innerHTML = D.areas.map(function (a) {
      return '<span class="area-pill"><i data-lucide="map-pin" class="h-3.5 w-3.5 text-primary" aria-hidden="true"></i>' + esc(a.name) + '<small>' + (a.zone === 'outer' ? 'outer' : 'inner') + ' · ' + a.slots.length + ' window' + (a.slots.length > 1 ? 's' : '') + '</small></span>';
    }).join('');

    /* faq */
    $('faq-list').innerHTML = D.faqs.map(function (f, i) {
      return '<div class="acc' + (i === 0 ? ' is-open' : '') + '"><h3 class="m-0"><button type="button" class="acc-btn" id="fq-b' + i + '" aria-expanded="' + (i === 0) + '" aria-controls="fq-p' + i + '"><span>' + esc(Site.fillTokens(f.q)) + '</span><span class="acc-icon"><i data-lucide="plus" aria-hidden="true"></i></span></button></h3>' +
        '<div class="acc-panel" id="fq-p' + i + '" role="region" aria-labelledby="fq-b' + i + '"><div><p>' + esc(Site.fillTokens(f.a)) + '</p></div></div></div>';
    }).join('');
    $('faq-list').addEventListener('click', function (e) {
      var b = e.target.closest('.acc-btn'); if (!b) return;
      var it = b.closest('.acc'); var open = !it.classList.contains('is-open');
      it.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    /* contact */
    var ct = C.contact;
    $('contact-list').innerHTML = [
      ['map-pin', esc(ct.address)], ['phone', '<a href="tel:' + esc(ct.phoneIntl) + '">' + esc(ct.phone) + '</a> · Hotline ' + esc(ct.hotline)],
      ['mail', '<a href="mailto:' + esc(ct.email) + '">' + esc(ct.email) + '</a>'], ['clock', esc(ct.labHours)], ['house', esc(ct.collectionHours)]
    ].map(function (r) { return '<li class="flex gap-3"><i data-lucide="' + r[0] + '" class="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true"></i><span>' + r[1] + '</span></li>'; }).join('');

    Site.reveal();
    Site.fadeImages();
    Site.syncAddButtons();
  }

  /* ---------- test detail ---------- */
  function initTest() {
    var id = new URLSearchParams(window.location.search).get('id') || '';
    var t = Site.test(id);
    if (!t) {
      $('test-page').hidden = true;
      $('test-notfound').hidden = false;
      $('nf-list').innerHTML = D.tests.filter(function (x) { return x.popular; }).slice(0, 8).map(function (x) { return '<a class="chip" href="/test?id=' + encodeURIComponent(x.id) + '">' + esc(x.name) + '</a>'; }).join('');
      document.title = 'Test not found — ' + C.brand.name;
      Site.icons();
      return;
    }
    document.title = t.name + ' — price, preparation & sample | ' + C.brand.name;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t.name + ': ' + t.about.slice(0, 140));
    var cat = Site.category(t.category) || {}, s = Site.sample(t.sample);
    $('crumb').textContent = t.name;
    $('t-name').textContent = t.name;
    $('t-aka').textContent = t.aka.length ? 'Also called: ' + t.aka.slice(0, 5).join(', ') : '';
    $('t-tags').innerHTML = '<span class="tag tag-sample">' + esc(t.code) + '</span><span class="tag tag-ok"><i data-lucide="' + esc(cat.icon || 'tag') + '" aria-hidden="true"></i>' + esc(cat.name || '') + '</span>' +
      (t.fasting ? '<span class="tag tag-fast"><i data-lucide="utensils-crossed" aria-hidden="true"></i>' + esc(Site.fastingText(t.fasting, true)) + '</span>' : '') +
      (t.homeCollection ? '<span class="tag tag-ok"><i data-lucide="house" aria-hidden="true"></i>Home collection</span>' : '<span class="tag tag-lab"><i data-lucide="building-2" aria-hidden="true"></i>At the lab only</span>');
    $('t-price').textContent = money(t.price);
    var COL = C.collection;
    $('t-fee').textContent = 'Plus home collection from ' + money(COL.feeInsideCity) + ', free from ' + money(COL.freeAbove) + ' total.';
    $('t-add').setAttribute('data-add', t.id);
    $('t-facts').innerHTML = [
      ['Sample', s.label], ['Container', t.container], ['Fasting', Site.fastingText(t.fasting), t.fasting], ['Turnaround', t.turnaround]
    ].map(function (f) { return '<div class="fact' + (f[2] ? ' is-fast' : '') + '"><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
    $('t-alert').innerHTML = t.note ? '<div class="callout ' + (/emergency|999/i.test(t.note) ? 'callout-coral' : 'callout-sand') + '"><i data-lucide="' + (/emergency|999/i.test(t.note) ? 'siren' : 'info') + '" aria-hidden="true"></i><p>' + esc(t.note) + '</p></div>' : '';
    $('t-about').textContent = t.about;
    $('t-measures').innerHTML = (t.measures.length ? t.measures : ['Reported against the laboratory reference range']).map(function (m) { return '<li><i data-lucide="check" aria-hidden="true"></i><span>' + esc(m) + '</span></li>'; }).join('');
    var prep = [];
    if (t.fasting) prep.push({ coral: true, icon: 'utensils-crossed', text: Site.fastingText(t.fasting) + ' before the sample. Plain water is fine; avoid tea, coffee, juice and gum.' });
    else prep.push({ icon: 'utensils', text: 'No fasting is needed for this test. You can eat and drink as usual.' });
    t.preparation.forEach(function (p) { prep.push({ icon: 'clipboard-check', text: p }); });
    if (s.group === 'urine') prep.push({ icon: 'beaker', text: 'Use the container we bring and collect a mid-stream sample, ideally the first urine of the morning unless your doctor says otherwise.' });
    if (s.group === 'stool') prep.push({ icon: 'test-tube', text: 'Collect a small amount in the clean container we bring, keeping it free of urine and water.' });
    $('t-prep').innerHTML = prep.map(function (p) { return '<div class="callout ' + (p.coral ? 'callout-coral' : 'callout-sand') + '"><i data-lucide="' + p.icon + '" aria-hidden="true"></i><p>' + esc(p.text) + '</p></div>'; }).join('');
    $('t-sample').innerHTML = [
      ['droplet', 'Sample type', s.label], ['flask-conical', 'Container', t.container], ['pipette', 'Typical volume', s.volume || 'As needed'],
      ['clock-3', 'Turnaround', t.turnaround + ' after the sample reaches the lab'],
      [t.homeCollection ? 'house' : 'building-2', 'Where', t.homeCollection ? 'Collected at home or at the lab' : 'Collected at the lab only'],
      ['send', 'Report', C.reportDelivery]
    ].map(function (r) { return '<div class="prep-card"><div class="flex items-center gap-3"><span class="prep-ico"><i data-lucide="' + r[0] + '" aria-hidden="true"></i></span><div><p class="text-xs font-semibold uppercase tracking-[0.12em] text-muted">' + r[1] + '</p><p class="font-semibold">' + esc(r[2]) + '</p></div></div></div>'; }).join('');
    var faqs = [
      { q: 'Do I need to fast for ' + t.code + '?', a: t.fasting ? 'Yes. ' + Site.fastingText(t.fasting) + '. Plain water is allowed. Book the early-morning window if you can.' : 'No. This test does not need fasting, so any collection window works.' },
      { q: 'How long does the report take?', a: 'Usually ' + t.turnaround.toLowerCase() + ' after the sample reaches the lab. We send the signed report as a PDF on WhatsApp and email.' },
      { q: 'Can it be collected at home?', a: t.homeCollection ? 'Yes. A trained technician collects the sample at your home in the slot you choose and carries it to the lab in a cold box.' : 'No. ' + (t.note || 'This test is done at the lab.') },
      { q: 'Who explains my result?', a: 'Your doctor. The report shows each value with the lab\'s reference range, but we do not interpret results or give medical advice.' }
    ];
    $('t-faq').innerHTML = faqs.map(function (f, i) {
      return '<div class="acc' + (i === 0 ? ' is-open' : '') + '"><h3 class="m-0"><button type="button" class="acc-btn" aria-expanded="' + (i === 0) + '" aria-controls="tf-' + i + '" id="tfb-' + i + '"><span>' + esc(f.q) + '</span><span class="acc-icon"><i data-lucide="plus" aria-hidden="true"></i></span></button></h3>' +
        '<div class="acc-panel" id="tf-' + i + '" role="region" aria-labelledby="tfb-' + i + '"><div><p>' + esc(f.a) + '</p></div></div></div>';
    }).join('');
    $('t-faq').addEventListener('click', function (e) {
      var b = e.target.closest('.acc-btn'); if (!b) return;
      var it = b.closest('.acc'); var open = !it.classList.contains('is-open');
      it.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var inPanels = t.panels.map(Site.panel).filter(Boolean);
    $('t-panels').innerHTML = inPanels.length ? inPanels.map(function (p) {
      return '<div class="rounded-xl border border-line bg-bg p-3"><p class="text-sm font-semibold">' + esc(p.name) + '</p><p class="text-xs text-muted">' + p.tests.length + ' tests · ' + money(p.price) + (p.saving ? ' · save ' + money(p.saving) : '') + '</p><div class="mt-2">' + addBtn(p.id, true, 'Add package') + '</div></div>';
    }).join('') : '<p class="text-sm text-muted">Booked on its own. Ask us if your doctor wrote it as part of a profile.</p>';
    $('t-wa').setAttribute('href', Site.waUrl('Assalamu alaikum, I have a question about the ' + t.name + ' (' + t.code + ') test.'));
    var related = D.tests.filter(function (x) { return x.category === t.category && x.id !== t.id; }).slice(0, 4);
    if (related.length < 4) D.tests.forEach(function (x) { if (related.length < 4 && x.popular && x.id !== t.id && related.indexOf(x) < 0) related.push(x); });
    $('t-related').innerHTML = related.map(testCard).join('');

    /* tabs (linkable with #preparation etc.) */
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
    function select(tab, focus, hash) {
      tabs.forEach(function (x) { var on = x === tab; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.setAttribute('tabindex', on ? '0' : '-1'); $(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) tab.focus();
      if (hash && window.history.replaceState) { try { window.history.replaceState(null, '', window.location.search + '#' + tab.getAttribute('data-hash')); } catch (err) { /* ignore */ } }
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false, true); });
      tab.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true, true); }
      });
    });
    var h = (window.location.hash || '').slice(1);
    var start = tabs.filter(function (x) { return x.getAttribute('data-hash') === h; })[0];
    if (start) select(start, false, false);

    /* sticky mobile bar */
    Site.setSticky('<div class="min-w-0 flex-1"><p class="truncate text-sm font-semibold">' + esc(t.code) + ' · ' + money(t.price) + '</p><p class="text-xs text-muted" data-basket-count-live>No tests selected</p></div>' +
      addBtn(t.id, true) + '<a href="/booking" class="btn btn-primary btn-sm"><span>Book</span><i data-lucide="arrow-right" aria-hidden="true"></i></a>');
    Site.syncAddButtons();
    Site.reveal();
    Site.icons();
  }

  if (page === 'index') initHome();
  if (page === 'test') initTest();
})();
