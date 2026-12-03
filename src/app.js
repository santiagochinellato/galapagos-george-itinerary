// Progressive enhancement. Everything below works without JS: markers and day links are
// plain anchors, the itinerary is fully rendered, FAQ answers use hidden="until-found".
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- FAQ accordion (button inside the heading, panel hidden until found) ---
  document.querySelectorAll('.acc-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') !== 'true';
      if (open) panel.hidden = false; else panel.setAttribute('hidden', 'until-found');
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('beforematch', function (e) {
    var btn = document.querySelector('[aria-controls="' + e.target.id + '"]');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  });

  // --- Map <-> itinerary sync ---
  var days = document.querySelectorAll('.entry[data-day]');
  var markers = document.querySelectorAll('.map__marker');
  var segs = document.querySelectorAll('.map__seg');
  var navItems = document.querySelectorAll('.daynav__item');
  if (!days.length || !markers.length) return;

  var current = 0;
  var plotLine = document.getElementById('plot-current');
  function setActive(n) {
    if (n === current) return;
    current = n;
    days.forEach(function (d) { if (+d.dataset.day === n) { d.classList.add('is-in'); if (plotLine) { var dl = d.querySelector('.entry__head .dataline'); if (dl) plotLine.innerHTML = dl.innerHTML; } } });
    markers.forEach(function (m) { m.classList.toggle('is-active', +m.dataset.day === n); });
    segs.forEach(function (s) { s.classList.toggle('is-done', +s.dataset.day <= n); s.classList.toggle('is-active', +s.dataset.day === n); });
    navItems.forEach(function (a) {
      var on = +a.dataset.day === n;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function setHover(n, on) {
    markers.forEach(function (m) { if (+m.dataset.day === n) m.classList.toggle('is-hover', on); });
    segs.forEach(function (s) { if (+s.dataset.day === n) s.classList.toggle('is-hover', on); });
    navItems.forEach(function (a) { if (+a.dataset.day === n) a.classList.toggle('is-hover', on); });
  }
  // Hover / focus on a marker or a nav item highlights its counterpart.
  [].concat(Array.from(markers), Array.from(navItems)).forEach(function (el) {
    var n = +el.dataset.day;
    el.addEventListener('mouseenter', function () { setHover(n, true); });
    el.addEventListener('mouseleave', function () { setHover(n, false); });
    el.addEventListener('focus', function () { setHover(n, true); });
    el.addEventListener('blur', function () { setHover(n, false); });
  });
  // The day nearest the middle of the viewport drives the active state while scrolling.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(+e.target.dataset.day); });
    }, { rootMargin: '-40% 0px -45% 0px', threshold: 0 });
    days.forEach(function (d) { io.observe(d); });
  }
  // Clicking a marker or nav item: smooth scroll (unless reduced motion) and immediate highlight.
  [].concat(Array.from(markers), Array.from(navItems)).forEach(function (el) {
    el.addEventListener('click', function (e) {
      var target = document.getElementById('day-' + el.dataset.day);
      if (!target) return;
      e.preventDefault();
      history.pushState(null, '', '#day-' + el.dataset.day);
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setActive(+el.dataset.day);
    });
  });
  setActive(1);
})();
