// Progressive enhancement only. The itinerary and FAQ are native <details> elements,
// so they work (and are indexable) without JavaScript.
(function () {
  var btn = document.querySelector('[data-toggle-all]');
  var days = document.querySelectorAll('#days details');
  if (!btn || !days.length) return;
  var allOpen = function () { return Array.prototype.every.call(days, function (d) { return d.open; }); };
  var render = function () {
    var open = allOpen();
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Collapse all days' : 'Expand all days';
  };
  btn.addEventListener('click', function () {
    var open = !allOpen();
    days.forEach(function (d) { d.open = open; });
    render();
  });
  days.forEach(function (d) { d.addEventListener('toggle', render); });
  // Deep links (#day-3, #faq-2) open the matching panel.
  var openHash = function () {
    var el = location.hash && document.querySelector(location.hash);
    if (el && el.tagName === 'DETAILS') el.open = true;
  };
  window.addEventListener('hashchange', openHash);
  openHash();
})();
