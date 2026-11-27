/* main.js — pindahkan fokus ke seksi tujuan setelah klik tautan anchor (aksesibilitas) */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    setTimeout(function () { target.focus({ preventScroll: true }); }, Motion.reduced() ? 0 : 450);
  });
})();
