/* header.js — penanda seksi aktif pada navbar pill */
(function () {
  'use strict';
  var links = U.$$('.dock__link');
  if (!links.length) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('data-section')] = a; });
  var alias = { journey: 'about' }; // section tanpa menu mengikuti menu terdekat

  function mark(id) {
    id = alias[id] || id;
    links.forEach(function (a) {
      if (a === map[id]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).concat(Object.keys(alias)).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  mark('home');
})();
