/* motion.js — preferensi gerak (OS + tombol header) dan reveal saat scroll */
(function () {
  'use strict';
  var KEY = 'alfari-motion';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var pref = U.store.get(KEY); // 'reduced' | 'full' | null
  var listeners = [];

  function reduced() {
    return pref === 'reduced' || (pref !== 'full' && !!(mq && mq.matches));
  }

  function apply() {
    var r = reduced();
    document.documentElement.setAttribute('data-motion', r ? 'reduced' : 'full');
    var btn = document.getElementById('motion-toggle');
    if (btn) btn.setAttribute('aria-pressed', r ? 'true' : 'false');
    if (r) revealAll();
    listeners.forEach(function (f) { f(r); });
  }

  function revealAll() {
    U.$$('[data-reveal]').forEach(function (n) { n.classList.add('is-in'); });
  }

  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }

  window.Motion = {
    reduced: reduced,
    onChange: function (f) { listeners.push(f); },
    observe: function (nodes) {
      nodes.forEach(function (n) {
        if (reduced() || !io) n.classList.add('is-in'); else io.observe(n);
      });
    }
  };

  var btn = document.getElementById('motion-toggle');
  if (btn) {
    btn.addEventListener('click', function () {
      pref = reduced() ? 'full' : 'reduced';
      U.store.set(KEY, pref);
      apply();
    });
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (!U.store.get(KEY)) apply(); });

  apply();
  window.Motion.observe(U.$$('[data-reveal]'));
})();
