
/* journey.js — Education, Experience, dan kartu statistik
   Statistik dihitung otomatis dari data portfolio.
*/
(function () {
  'use strict';
  if (!window.SITE) return;

  function initials(t) {
    var w = String(t).replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
    return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)).toUpperCase();
  }

  function logo(item) {
    var box = U.el('div', { 'class': 'jcard__logo' });

    function missing() {
      box.textContent = '';
      box.classList.add('is-missing');
      box.setAttribute('title', 'Logo belum ditambahkan');
      box.appendChild(U.el('span', { text: initials(item.title) }));
    }

    if (!item.logo) {
      missing();
      return box;
    }

    var img = U.el('img', {
      src: item.logo,
      alt: '',
      loading: 'lazy',
      decoding: 'async'
    });

    img.addEventListener('error', missing);
    box.appendChild(img);

    return box;
  }

  function fill(selector, items) {
    var ul = U.$(selector);
    if (!ul) return false;

    var list = (items || []).filter(function (x) {
      return x && x.title;
    });

    list.forEach(function (it, i) {
      /* subtitle dipisah dengan " | ":
         bagian pertama = peran/program,
         sisanya = rincian
      */
      var parts = it.subtitle
        ? String(it.subtitle).split(/\s*\|\s*/).filter(Boolean)
        : [];

      var long = parts.length === 2 && parts[1].length > 40;

      var body = U.el('div', { 'class': 'jcard__body' }, [
        U.el('h3', { 'class': 'jcard__title', text: it.title }),

        parts.length
          ? U.el('p', { 'class': 'jcard__sub', text: parts[0] })
          : null,

        parts.length > 1
          ? U.el(
              'p',
              {
                'class': 'jcard__extra' + (long ? ' jcard__extra--list' : '')
              },
              parts.slice(1).map(function (p) {
                return U.el('span', { text: p });
              })
            )
          : null,

        it.period
          ? U.el('p', { 'class': 'jcard__period', text: it.period })
          : null
      ]);

      var li = U.el(
        'li',
        {
          'class': 'jcard',
          'data-reveal': '',
          style: '--d:' + (i * 80) + 'ms'
        },
        [logo(it), body]
      );

      ul.appendChild(li);
      Motion.observe([li]);
    });

    var group = ul.closest('.journey__group') || ul.closest('.journey__col');

    if (group) group.hidden = !list.length;

    return list.length > 0;
  }

  // ---------- Education & Experience ----------

  var hasEdu = fill('[data-education]', SITE.education);
  var hasOrg = fill('[data-organizational]', SITE.organizational);
  var hasExp = fill('[data-experience]', SITE.experience);

  // Kolom disembunyikan hanya jika semua isinya kosong
  U.$$('.journey__col').forEach(function (col) {
    var groups = U.$$('.journey__group', col);

    if (groups.length) {
      col.hidden = groups.every(function (g) {
        return g.hidden;
      });
    }
  });

  var cols = U.$('.journey__cols');

  if (cols && !hasEdu && !hasOrg && !hasExp) {
    cols.hidden = true;
  }

  // ---------- Kartu Statistik ----------

  function count(id) {
    var category = (SITE.portfolio || []).filter(function (x) {
      return x.id === id;
    })[0];

    return category
      ? (category.items || []).filter(function (item) {
          return item && item.title;
        }).length
      : 0;
  }

  // Sertifikat dihitung dari dua kategori:
  // 1. certificates = Sertifikasi Keahlian
  // 2. activity-certificates = Sertifikat Kegiatan
  function countAllCertificates() {
    return count('certificates') + count('activity-certificates');
  }

  var defs = [
    {
      id: 'projects',
      icon: 'i-code',
      label: 'Projects',
      cap: 'Karya yang dibuat',
      total: function () {
        return count('projects');
      }
    },
    {
      id: 'certificates',
      icon: 'i-award',
      label: 'Certificates',
      cap: 'Keahlian dan partisipasi yang tervalidasi',
      total: function () {
        return countAllCertificates();
      }
    },
    {
      id: 'achievements',
      icon: 'i-trophy',
      label: 'Awards',
      cap: 'Pencapaian diraih',
      total: function () {
        return count('achievements');
      }
    }
  ];

  var ul = U.$('[data-jstats]');
  if (!ul) return;

  defs.forEach(function (d, i) {
    var total = d.total();

    var num = U.el('strong', {
      'class': 'jstat__num',
      'aria-hidden': 'true',
      text: '0'
    });

    var li = U.el(
      'li',
      {
        'class': 'jstat',
        'data-reveal': '',
        style: '--d:' + (i * 90) + 'ms'
      },
      [
        U.el('div', { 'class': 'jstat__top' }, [
          U.el('span', { 'class': 'jstat__icon' }, [
            U.icon(d.icon)
          ]),
          num
        ]),

        U.srOnly(String(total)),

        U.el('p', {
          'class': 'jstat__label',
          text: d.label
        }),

        U.el('p', {
          'class': 'jstat__cap',
          text: d.cap
        })
      ]
    );

    ul.appendChild(li);
    Motion.observe([li]);

    // Tampilkan angka langsung jika animasi dikurangi
    // atau IntersectionObserver tidak tersedia
    if (
      Motion.reduced() ||
      !('IntersectionObserver' in window) ||
      total === 0
    ) {
      num.textContent = String(total);
      return;
    }

    // Animasi angka ketika kartu terlihat
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;

      io.disconnect();

      var t0 = performance.now();
      var dur = 1100;

      (function tick(t) {
        var k = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - k, 3);

        num.textContent = String(Math.round(total * e));

        if (k < 1) {
          requestAnimationFrame(tick);
        }
      })(t0);

    }, { threshold: 0.6 });

    io.observe(num);
  });

})();
