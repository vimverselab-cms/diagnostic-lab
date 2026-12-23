/* ============================================================
   NIRIKSHA DIAGNOSTICS — home collection booking (/booking)
   Selected tests from window.Tests, quick-add packages, area fee,
   7-day × 3-window slot picker, patient details with inline
   errors, WhatsApp hand-off and a local-only saved patient.
   ============================================================ */
(function () {
  'use strict';
  var Site = window.Site, Tests = window.Tests, D = window.DATA, C = window.CONFIG;
  if (!Site || !Tests || !D || !C) return;
  var esc = Site.esc, money = Site.money;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('book-form');
  if (!form) return;
  var COL = C.collection || {};
  var KEYS = C.storageKeys || {};
  var PHONE = /^01[3-9]\d{8}$/;
  var st = { area: '', slot: '' };
  var lastSent = null;

  /* ---------- URL pre-selection ---------- */
  var params = new URLSearchParams(window.location.search);
  ['package', 'test'].forEach(function (k) {
    var v = params.get(k);
    if (v && (Site.panel(v) || Site.test(v)) && !Tests.has(v)) Tests.add(v);
  });

  /* ---------- selected tests ---------- */
  function renderSelection() {
    var list = Tests.entries();
    var host = $('sel-list');
    if (!list.length) {
      host.innerHTML = '<div class="empty-state"><span class="empty-icon"><i data-lucide="test-tube-diagonal" aria-hidden="true"></i></span>' +
        '<p class="empty-title">No tests selected yet</p><p class="empty-text">Add a package below, browse tests, or send your prescription on WhatsApp and we will choose for you.</p>' +
        '<a href="/#tests" class="btn btn-ghost btn-sm">Browse tests</a></div>';
    } else {
      host.innerHTML = list.map(function (e) {
        var meta = e.kind === 'panel' ? '<span class="tag tag-panel">Package</span> ' + e.item.tests.length + ' tests'
          : '<span class="tag tag-sample">' + esc(e.item.code) + '</span> ' + esc(Site.sample(e.item.sample).label) + (e.item.fasting ? ' · <span class="text-coral-text">' + esc(Site.fastingText(e.item.fasting, true)) + '</span>' : '');
        return '<div class="sel-row"><div class="min-w-0"><p class="font-semibold leading-snug">' + esc(e.name) + '</p><p class="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">' + meta + '</p></div>' +
          '<span class="font-semibold num">' + money(e.price) + '</span>' +
          '<button type="button" class="icon-btn icon-btn-sm" data-remove="' + esc(e.id) + '" aria-label="Remove ' + esc(e.name) + '"><i data-lucide="x" aria-hidden="true"></i></button></div>';
      }).join('');
    }
    $('quick-pkgs').innerHTML = D.panels.filter(function (p) { return p.kind === 'package'; }).map(function (p) {
      var on = Tests.has(p.id);
      return '<button type="button" class="chip" data-add="' + esc(p.id) + '" aria-pressed="' + on + '"><i data-lucide="' + (on ? 'check' : 'plus') + '" aria-hidden="true"></i>' + esc(p.short) + ' · ' + money(p.price) + '</button>';
    }).join('');
    var alerts = [];
    var fast = Tests.maxFasting();
    if (fast) alerts.push('<div class="callout callout-coral"><i data-lucide="utensils-crossed" aria-hidden="true"></i><p><strong>' + esc(Site.fastingText(fast)) + '.</strong> Water is fine. Pick an early-morning window.</p></div>');
    var lab = Tests.labOnly();
    if (lab.length) alerts.push('<div class="callout callout-sand"><i data-lucide="building-2" aria-hidden="true"></i><p>' + esc(lab.map(function (t) { return t.name; }).join(', ')) + (lab.length > 1 ? ' are' : ' is') + ' done at the lab, not at home. We will arrange it with you on WhatsApp.</p></div>');
    var dup = Tests.duplicateCount();
    if (dup) alerts.push('<div class="callout callout-sand"><i data-lucide="copy" aria-hidden="true"></i><p>' + dup + ' test' + (dup > 1 ? 's are' : ' is') + ' in more than one selected package. Remove one package to avoid paying twice.</p></div>');
    $('sel-alerts').innerHTML = alerts.join('');
    var fr = $('fasting-row');
    fr.hidden = !fast;
    $('fasting-text').textContent = fast ? 'I will ' + Site.fastingText(fast).toLowerCase() + ' before the collection (water is fine).' : '';
    Site.icons();
  }

  /* ---------- areas + slots ---------- */
  $('f-area').innerHTML = '<option value="">Choose your area</option>' + D.areas.map(function (a) {
    return '<option value="' + esc(a.id) + '">' + esc(a.name) + ' · ' + (a.zone === 'outer' ? money(COL.feeOuterZone) : money(COL.feeInsideCity)) + '</option>';
  }).join('');
  $('f-sex').innerHTML = '<option value="">Choose</option><option>Female</option><option>Male</option><option>Other</option>';
  $('hours-chip').textContent = C.contact.collectionHours;

  function days() {
    var out = [], now = new Date();
    for (var i = 0; i < (COL.maxAdvanceDays || 7); i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      out.push({ iso: Site.isoDay(d), offset: i, date: d });
    }
    return out;
  }
  function slotOpen(day, w, area) {
    if (!area || area.slots.indexOf(w.id) === -1) return false;
    if (day.offset === 0) {
      var now = new Date();
      var hours = now.getHours() + now.getMinutes() / 60;
      if (w.startHour - hours < (COL.sameDayLeadHours || 2)) return false;
    }
    return true;
  }
  function slotLabel(key) {
    if (!key) return '';
    var p = key.split('|'), w = D.slotWindows.filter(function (x) { return x.id === p[1]; })[0];
    var d = Site.parseDay(p[0]);
    if (!w || !d) return '';
    var off = Math.round((d - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5);
    return (off === 0 ? 'Today, ' : off === 1 ? 'Tomorrow, ' : '') + Site.formatDay(p[0], true) + ' · ' + w.label + ' (' + w.time + ')';
  }
  function renderSlots() {
    var area = Site.area(st.area);
    var html = days().map(function (day) {
      var name = day.offset === 0 ? 'Today' : day.offset === 1 ? 'Tomorrow' : Site.formatDay(day.iso).split(',')[0];
      return '<div class="slot-day"><span class="slot-day-label">' + esc(name) + '<small>' + esc(Site.formatDay(day.iso)) + '</small></span>' +
        D.slotWindows.map(function (w) {
          var key = day.iso + '|' + w.id;
          var open = slotOpen(day, w, area);
          if (!open && st.slot === key) st.slot = '';
          return '<label class="slot"><input type="radio" name="slot" value="' + key + '"' + (st.slot === key ? ' checked' : '') + (open ? '' : ' disabled') + ' aria-label="' + esc(name + ' ' + w.label + ' ' + w.time + (open ? '' : ', not available')) + '">' +
            '<span><b>' + esc(w.label) + '</b>' + esc(w.time) + (w.fastingFriendly ? '<em class="fast-tag not-italic">Fasting-friendly</em>' : '') + (open ? '' : '<em class="not-italic">' + (area ? 'Not available' : 'Choose area') + '</em>') + '</span></label>';
        }).join('') + '</div>';
    }).join('');
    $('slot-grid').innerHTML = html;
    var fee = Site.areaFee(st.area, Tests.total());
    $('area-fee').textContent = area ? (fee === 0 ? 'Collection is free for this order.' : 'Collection fee for ' + area.name + ': ' + money(fee) + ' (free from ' + money(COL.freeAbove) + ').') : 'Fee depends on the area: ' + money(COL.feeInsideCity) + ' inner, ' + money(COL.feeOuterZone) + ' outer.';
  }

  /* ---------- summary ---------- */
  function totals() {
    var tests = Tests.total();
    var fee = st.area && tests > 0 ? Site.areaFee(st.area, tests) : null;
    return { tests: tests, fee: fee, total: tests + (fee || 0) };
  }
  function renderSummary() {
    var t = totals();
    var list = Tests.entries();
    $('sum-slot').textContent = st.slot ? slotLabel(st.slot) : 'Choose an area and a slot';
    $('sum-body').innerHTML = (list.length ? list.map(function (e) { return '<div class="sum-row"><span>' + esc(e.name) + '</span><b>' + money(e.price) + '</b></div>'; }).join('') : '<p class="text-sm text-[#9DB5B4]">No tests selected yet.</p>') +
      '<div class="sum-row border-t border-dashed border-[#24505A] pt-3"><span>Tests total (' + Tests.count() + ')</span><b>' + money(t.tests) + '</b></div>' +
      '<div class="sum-row"><span>Collection fee</span><b>' + (t.fee === null ? (st.area ? '—' : 'Choose area') : t.fee === 0 ? 'Free' : money(t.fee)) + '</b></div>' +
      (t.fee !== 0 && COL.freeAbove > t.tests && t.tests > 0 ? '<p class="text-xs text-[#9DB5B4]">Add ' + money(COL.freeAbove - t.tests) + ' more in tests for free collection.</p>' : '');
    Site.tick($('sum-total'), t.total);
  }

  /* ---------- form state ---------- */
  function who() { var r = form.querySelector('input[name="who"]:checked'); return r ? r.value : 'self'; }
  function read() {
    return {
      who: who(), name: $('f-name').value.trim(), age: $('f-age').value.trim(), sex: $('f-sex').value, phone: $('f-phone').value.trim(),
      area: $('f-area').value, address: $('f-address').value.trim(), landmark: $('f-landmark').value.trim(),
      conditions: $('f-conditions').value.trim(), note: $('f-note').value.trim()
    };
  }
  function phoneNorm(v) { var d = String(v || '').replace(/\D/g, ''); if (d.indexOf('880') === 0) d = d.slice(2); return d; }
  function setErr(name, msg) {
    var f = form.querySelector('[data-field="' + name + '"]');
    if (!f) return;
    f.classList.toggle('has-error', !!msg);
    var p = f.querySelector('.field-error');
    if (p) p.textContent = msg || '';
    f.querySelectorAll('input, select, textarea').forEach(function (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); });
  }
  var LABELS = { tests: 'Tests', area: 'Area', slot: 'Slot', name: 'Name', age: 'Age', sex: 'Sex', phone: 'Mobile', address: 'Address', fasting: 'Fasting', consent: 'Consent' };
  function validate(v) {
    var e = {};
    if (!Tests.count()) e.tests = 'Add at least one test or package.';
    if (!v.area) e.area = 'Choose the collection area.';
    if (!st.slot) e.slot = 'Choose a day and window.';
    if (v.name.length < 2) e.name = 'Enter the patient\'s full name.';
    var age = Number(v.age);
    if (v.age === '' || !isFinite(age) || Math.round(age) !== age) e.age = 'Enter the age in years.';
    else if (age < 0 || age > 110) e.age = 'Age must be between 0 and 110.';
    if (!v.sex) e.sex = 'Choose one.';
    if (!PHONE.test(phoneNorm(v.phone))) e.phone = 'Enter an 11-digit Bangladeshi mobile number starting with 01.';
    if (v.address.length < 8) e.address = 'Add house, road and block so the technician can find you.';
    var fast = Tests.maxFasting();
    if (fast && !$('f-fasting').checked) e.fasting = 'Please confirm the fasting instructions.';
    if (!$('f-consent').checked) e.consent = 'Please agree to share the details on WhatsApp.';
    ['area', 'slot', 'name', 'age', 'sex', 'phone', 'address'].forEach(function (k) { setErr(k, e[k]); });
    $('check-error').textContent = e.fasting || e.consent || '';
    var keys = Object.keys(e);
    var box = $('err-box');
    if (keys.length) {
      $('err-list').innerHTML = keys.map(function (k) { return '<li><a href="#" data-jump="' + k + '">' + esc(LABELS[k]) + ': ' + esc(e[k]) + '</a></li>'; }).join('');
      box.hidden = false;
      try { box.scrollIntoView({ behavior: Site.reduceMotion ? 'auto' : 'smooth', block: 'center' }); } catch (err) { /* ignore */ }
      box.focus({ preventScroll: true });
    } else box.hidden = true;
    return !keys.length;
  }

  /* ---------- message ---------- */
  function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function buildMessage(ref, v, t) {
    var area = Site.area(v.area);
    var lines = [
      '🧪 HOME SAMPLE COLLECTION — Ref: ' + ref,
      '👤 Patient: ' + clip(v.name, 50) + (v.who === 'other' ? ' (booked by family member)' : '') + ' · 🎂 Age/Sex: ' + v.age + ' / ' + v.sex,
      '📞 ' + phoneNorm(v.phone) + ' · 📍 Area: ' + area.name + ' · 🏠 Address: ' + clip(v.address, 120) + (v.landmark ? ' (near ' + clip(v.landmark, 50) + ')' : ''),
      '🗓️ Slot: ' + slotLabel(st.slot) + ' · 🍽️ Fasting confirmed: ' + (Tests.maxFasting() ? ($('f-fasting').checked ? 'Yes' : 'No') : 'Not needed'),
      '🧾 Tests:'
    ];
    var entries = Tests.entries();
    entries.forEach(function (e, i) { lines.push((i + 1) + '. ' + clip(e.name, 60) + ' — ' + money(e.price)); });
    lines.push('➕ Collection fee: ' + (t.fee === 0 ? 'Free' : money(t.fee)) + ' · Total: ' + money(t.total));
    if (v.conditions) lines.push('🩺 Conditions/medication: ' + clip(v.conditions, 160));
    if (v.note) lines.push('📝 Note: ' + clip(v.note, 160));
    var msg = lines.join('\n');
    var cut = entries.length;
    while (encodeURIComponent(msg).length > 1800 && cut > 3) {
      cut--;
      var head = lines.slice(0, 5), items = entries.slice(0, cut).map(function (e, i) { return (i + 1) + '. ' + clip(e.name, 40) + ' — ' + money(e.price); });
      items.push('…and ' + (entries.length - cut) + ' more (full list on request)');
      msg = head.concat(items, lines.slice(5 + entries.length)).join('\n');
    }
    return msg;
  }

  /* ---------- saved patient ---------- */
  var PKEY = KEYS.patient || 'lb.patient.v1';
  function savedPatient() {
    var p = Site.read(PKEY, null);
    if (!p || typeof p !== 'object') return null;
    var s = function (x, n) { return typeof x === 'string' ? x.slice(0, n) : ''; };
    return { name: s(p.name, 60), age: s(String(p.age || ''), 3), sex: s(p.sex, 10), phone: s(p.phone, 14), area: s(p.area, 30), address: s(p.address, 160), landmark: s(p.landmark, 60) };
  }
  function applyPatient(p) {
    if (!p) return;
    $('f-name').value = p.name; $('f-age').value = p.age; $('f-sex').value = p.sex; $('f-phone').value = p.phone;
    $('f-address').value = p.address; $('f-landmark').value = p.landmark;
    if (Site.area(p.area)) { $('f-area').value = p.area; st.area = p.area; }
  }

  /* ---------- events ---------- */
  function refresh() { renderSelection(); renderSlots(); renderSummary(); }
  Tests.onChange(function () { refresh(); });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'f-area') { st.area = t.value; setErr('area', ''); renderSlots(); renderSummary(); }
    if (t.name === 'slot') { st.slot = t.value; setErr('slot', ''); renderSummary(); }
    if (t.name === 'who') { $('name-label').textContent = who() === 'self' ? 'Your full name' : 'Patient\'s full name'; }
    if (t.type === 'checkbox') $('check-error').textContent = '';
  });
  form.addEventListener('input', function (e) {
    var f = e.target.closest('[data-field]');
    if (f && f.classList.contains('has-error')) setErr(f.getAttribute('data-field'), '');
  });
  $('err-box').addEventListener('click', function (e) {
    var a = e.target.closest('[data-jump]'); if (!a) return;
    e.preventDefault();
    var k = a.getAttribute('data-jump');
    var el = k === 'tests' ? $('quick-pkgs').querySelector('button') : k === 'fasting' ? $('f-fasting') : k === 'consent' ? $('f-consent') : form.querySelector('[data-field="' + k + '"] input:not([disabled]), [data-field="' + k + '"] select');
    if (el) el.focus();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = read();
    st.area = v.area;
    if (!validate(v)) return;
    var t = totals();
    var ref = Site.uid();
    var msg = buildMessage(ref, v, t);
    var url = Site.waUrl(msg);
    lastSent = { ref: ref, url: url, patient: v };
    Site.write(KEYS.lastBooking || 'lb.booking.v1', { ref: ref, at: new Date().toISOString(), slot: slotLabel(st.slot), total: t.total, tests: Tests.entries().map(function (x) { return x.id; }) });
    window.open(url, '_blank', 'noopener');
    $('booking-layout').hidden = true;
    $('success').hidden = false;
    $('s-ref').textContent = ref;
    $('s-slot').textContent = slotLabel(st.slot);
    $('s-total').textContent = money(t.total) + (t.fee === 0 ? ' · free collection' : ' incl. ' + money(t.fee) + ' collection');
    var fast = Tests.maxFasting();
    $('s-fasting').innerHTML = fast ? '<div class="callout callout-coral"><i data-lucide="utensils-crossed" aria-hidden="true"></i><p><strong>Fasting reminder:</strong> ' + esc(Site.fastingText(fast)) + ' before the visit. Plain water is fine. Keep taking prescribed medicines unless your doctor says otherwise.</p></div>'
      : '<div class="callout callout-teal"><i data-lucide="info" aria-hidden="true"></i><p>No fasting is needed for these tests. Keep taking prescribed medicines as usual.</p></div>';
    $('s-wa').setAttribute('href', url);
    window.scrollTo({ top: 0, behavior: Site.reduceMotion ? 'auto' : 'smooth' });
    $('success-title').focus({ preventScroll: true });
    Site.icons();
  });
  $('s-copy').addEventListener('click', function () {
    if (!lastSent) return;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastSent.ref).then(function () { Site.toast('Reference copied'); }, function () { Site.toast('Copy failed', 'error'); });
    else Site.toast('Copy is not available here', 'error');
  });
  $('s-save').addEventListener('click', function () {
    if (!lastSent) return;
    var p = lastSent.patient;
    Site.write(PKEY, { name: p.name, age: p.age, sex: p.sex, phone: phoneNorm(p.phone), area: p.area, address: p.address, landmark: p.landmark });
    $('s-save-note').textContent = 'Saved on this device. You can clear it from your browser settings.';
    Site.toast('Patient details saved on this device');
  });
  $('use-saved').addEventListener('click', function () { applyPatient(savedPatient()); renderSlots(); renderSummary(); Site.toast('Saved details filled in', 'info'); });

  /* ---------- boot ---------- */
  if (savedPatient()) $('use-saved').hidden = false;
  refresh();
})();
