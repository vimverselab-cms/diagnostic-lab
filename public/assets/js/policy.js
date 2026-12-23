/* ============================================================
   NIRIKSHA DIAGNOSTICS — policy tabs (linkable: /policy#disclaimer)
   ============================================================ */
(function () {
  'use strict';
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  if (!tabs.length) return;
  function select(tab, focus, hash) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) tab.focus();
    if (hash && window.history && window.history.replaceState) {
      try { window.history.replaceState(null, '', '#' + tab.getAttribute('data-hash')); } catch (err) { /* ignore */ }
    }
  }
  function fromHash() {
    var h = (window.location.hash || '').replace('#', '');
    var t = tabs.filter(function (x) { return x.getAttribute('data-hash') === h; })[0];
    if (t) select(t, false, false);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t, false, true); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true, true); }
    });
  });
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
