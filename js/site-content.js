/* site-content.js — menghubungkan seluruh teks statis HTML ke js/data.js.
   Hanya mengubah konten; class, struktur, dan aturan desain tetap dipertahankan. */
(function () {
  'use strict';
  var site = window.SITE;
  if (!site) return;

  var owner = site.owner || {};
  var hero = site.hero || {};
  var about = site.about || {};
  var footer = site.footer || {};
  var meta = site.meta || {};
  var labels = site.labels || {};

  function setText(selector, value) {
    var el = document.querySelector(selector);
    if (el && value !== undefined && value !== null) el.textContent = String(value);
  }
  function setButtonLabel(selector, value) {
    var el = document.querySelector(selector);
    if (!el || !value) return;
    var node = Array.prototype.find.call(el.childNodes, function (n) { return n.nodeType === 3; });
    if (node) node.nodeValue = String(value) + ' ';
  }
  function safeColor(value) {
    return typeof value === 'string' && value.trim() && !/[;{}]/.test(value) ? value.trim() : '';
  }

  // Metadata browser dan preview ketika tautan dibagikan.
  if (meta.title) document.title = meta.title;
  [['meta[name="description"]', meta.description], ['meta[property="og:description"]', meta.description],
   ['meta[property="og:title"]', meta.title], ['meta[name="theme-color"]', meta.themeColor]].forEach(function (pair) {
    var el = document.querySelector(pair[0]);
    if (el && pair[1]) el.setAttribute('content', pair[1]);
  });

  // Warna bersifat opsional. Jika tidak diisi, palet bawaan template tidak berubah.
  var colors = meta.colors || {};
  var colorVars = { bg: '--bg', bg2: '--bg-2', surface: '--surface', surface2: '--surface-2', text: '--text', muted: '--muted', accent: '--violet', accent2: '--violet-2', cyan: '--cyan' };
  Object.keys(colorVars).forEach(function (key) {
    var value = safeColor(colors[key]);
    if (value) document.documentElement.style.setProperty(colorVars[key], value);
  });
  var accent = safeColor(colors.accent), accent2 = safeColor(colors.accent2);
  if (accent && accent2) {
    document.documentElement.style.setProperty('--grad', 'linear-gradient(90deg, ' + accent + ' 0%, ' + accent2 + ' 100%)');
    document.documentElement.style.setProperty('--btn-grad', 'linear-gradient(180deg, ' + accent2 + ' 0%, ' + accent + ' 100%)');
  }

  setText('[data-site-hero-welcome]', hero.welcome);
  setText('[data-site-hero-headline]', hero.headline);
  setText('[data-site-hero-description]', hero.description);
  setButtonLabel('[data-site-primary-button]', hero.primaryButton);
  setButtonLabel('[data-site-secondary-button]', hero.secondaryButton);
  document.querySelectorAll('[data-site-owner-name]').forEach(function (el) { el.textContent = owner.name || 'Nama Lengkap Anda'; });
  setText('[data-site-brand]', owner.brand);
  setText('[data-site-about-lead]', about.lead);
  setText('[data-site-footer-description]', footer.description);

  // Label navigasi, judul seksi, dan teks pendukung.
  var nav = labels.nav || {};
  [['nav-home', nav.home], ['nav-about', nav.about], ['nav-portfolio', nav.portfolio], ['nav-contact', nav.contact]].forEach(function (pair) {
    var el = document.querySelector('[data-label="' + pair[0] + '"]');
    if (el && pair[1]) el.textContent = pair[1];
  });
  document.querySelectorAll('[data-placeholder]').forEach(function (el) {
    var key = el.getAttribute('data-placeholder');
    if (labels[key]) el.setAttribute('placeholder', labels[key]);
  });
  document.querySelectorAll('[data-label]').forEach(function (el) {
    var key = el.getAttribute('data-label');
    if (key.indexOf('nav-') === 0) return;
    if (labels[key] !== undefined && labels[key] !== '') el.textContent = labels[key];
  });
  var footerNav = Array.isArray(labels.footerNav) ? labels.footerNav : [];
  document.querySelectorAll('[data-footer-nav]').forEach(function (el) {
    var i = Number(el.getAttribute('data-footer-nav'));
    if (footerNav[i]) el.textContent = footerNav[i];
  });

  // Brand footer: mempertahankan titik sebagai elemen dekoratif CSS.
  var brand = document.querySelector('[data-site-footer-brand]');
  if (brand && owner.brand) {
    var parts = String(owner.brand).split('.');
    brand.textContent = '';
    brand.appendChild(document.createTextNode(parts.shift() || owner.brand));
    if (parts.length) {
      var dot = document.createElement('span');
      dot.className = 'logo__dot'; dot.textContent = '.';
      brand.appendChild(dot);
      brand.appendChild(document.createTextNode(parts.join('.')));
    }
  }
  var year = footer.year === 'auto' || footer.year === undefined ? new Date().getFullYear() : footer.year;
  setText('[data-site-copyright]', '© ' + (footer.copyright || owner.name || 'Nama Lengkap Anda') + ' ' + year + '. All rights reserved.');

  // Tautan GitHub/repository opsional. Disembunyikan jika belum diisi.
  var more = document.querySelector('[data-portfolio-more]');
  if (more) {
    var url = labels.portfolioMoreUrl || '';
    if (url && /^(https?:\/\/)/i.test(url)) more.href = url;
    else if (more.parentElement) more.parentElement.hidden = true;
    if (labels.portfolioMore) {
      var textNode = Array.prototype.find.call(more.childNodes, function (n) { return n.nodeType === 3; });
      if (textNode) textNode.nodeValue = labels.portfolioMore + ' ';
    }
  }

  // Poin About dibuat dengan class desain asli.
  var pillars = document.querySelector('[data-about-pillars]');
  if (pillars) {
    pillars.textContent = '';
    (about.pillars || []).filter(function (item) { return item && item.title && item.description; }).forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'pillar'; li.setAttribute('data-reveal', '');
      li.style.setProperty('--d', (60 + index * 80) + 'ms');
      var num = document.createElement('span'); num.className = 'pillar__num'; num.textContent = String(index + 1).padStart(2, '0');
      var title = document.createElement('h3'); title.className = 'pillar__title'; title.textContent = item.title;
      var desc = document.createElement('p'); desc.textContent = item.description;
      li.append(num, title, desc); pillars.appendChild(li);
    });
    if (!pillars.children.length) pillars.hidden = true;
  }
})();
