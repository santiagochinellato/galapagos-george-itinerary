// Progressive enhancement. Days render open and FAQ answers use hidden="until-found",
// so every word is in the HTML for search engines and find-in-page even before this runs.
(function () {
  var triggers = document.querySelectorAll('.acc-trigger');
  var panelOf = function (btn) { return document.getElementById(btn.getAttribute('aria-controls')); };
  var setOpen = function (btn, open) {
    var panel = panelOf(btn);
    if (!panel) return;
    if (open) panel.hidden = false; else panel.setAttribute('hidden', 'until-found');
    btn.setAttribute('aria-expanded', String(open));
  };
  triggers.forEach(function (btn) {
    btn.addEventListener('click', function () { setOpen(btn, btn.getAttribute('aria-expanded') !== 'true'); syncToggleAll(); });
  });
  // Find-in-page reveals a panel directly; mirror that into its trigger.
  document.addEventListener('beforematch', function (e) {
    var btn = document.querySelector('[aria-controls="' + e.target.id + '"]');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  });
  // Expand / collapse every day with one button, state derived from the items.
  var all = document.querySelector('[data-toggle-all]');
  var dayTriggers = document.querySelectorAll('#days .acc-trigger');
  function syncToggleAll() {
    if (!all) return;
    var every = Array.prototype.every.call(dayTriggers, function (b) { return b.getAttribute('aria-expanded') === 'true'; });
    all.setAttribute('aria-expanded', String(every));
  }
  if (all) {
    all.addEventListener('click', function () {
      var expand = all.getAttribute('aria-expanded') !== 'true';
      dayTriggers.forEach(function (b) { setOpen(b, expand); });
      syncToggleAll();
    });
    syncToggleAll();
  }
  // Deep links (#day-3, #faq-2) open the matching panel.
  var openHash = function () {
    if (!location.hash) return;
    var el = document.querySelector(location.hash);
    var btn = el && el.querySelector('.acc-trigger');
    if (btn) { setOpen(btn, true); syncToggleAll(); }
  };
  window.addEventListener('hashchange', openHash);
  openHash();
})();
