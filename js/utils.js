/* utils.js — helper kecil (DOM, penyimpanan aman, ikon SVG) */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var U = {};

  U.$ = function (s, r) { return (r || document).querySelector(s); };
  U.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  U.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  U.store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }
  };

  U.icon = function (id, cls) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'icon' + (cls ? ' ' + cls : ''));
    s.setAttribute('aria-hidden', 'true');
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#' + id);
    s.appendChild(u);
    return s;
  };

  U.el = function (tag, props, kids) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  };

  U.srOnly = function (t) { return U.el('span', { 'class': 'sr-only', text: t }); };
  U.isSafeUrl = function (u) { return typeof u === 'string' && /^https?:\/\//i.test(u); };

  window.U = U;
})();
