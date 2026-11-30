/* portfolio.js — tab kategori, kartu, modal Details, dan slider foto.
   Data dari js/data.js → portfolio.
   Mendukung:
   - image: 'assets/images/foto-1.jpg' (satu foto)
   - images: ['foto-1.jpg', 'foto-2.jpg'] (beberapa foto → slider di kartu & galeri di modal)
   Field opsional untuk modal Details:
   - category, summary, stats: [{value,label}], highlights: [{title,text}]
   Jika foto belum tersedia, tampilkan PLACEHOLDER.
*/
(function () {
  'use strict';

  var tabsEl = U.$('[data-tabs]');
  var panelsEl = U.$('[data-panels]');

  if (!tabsEl || !panelsEl || !window.SITE || !SITE.portfolio) return;

  var cats = SITE.portfolio;

  /* ---------- Placeholder ---------- */
  function placeholder(text, path) {
    return U.el('div', { 'class': 'ph' }, [
      U.el('span', { 'class': 'ph__badge', text: 'PLACEHOLDER' }),
      U.el('span', { 'class': 'ph__text', text: text }),
      path ? U.el('code', { text: path }) : null
    ]);
  }

  /* ---------- Ambil daftar foto ---------- */
  function getImages(item) {
    var images = Array.isArray(item.images)
      ? item.images.filter(function (src) {
          return typeof src === 'string' && src.trim();
        })
      : [];

    if (!images.length && item.image) {
      images = [item.image];
    }

    return images;
  }

  /* ---------- Media / slider foto (dipakai di kartu) ---------- */
  function mediaFor(item, cls) {
    var images = getImages(item);
    var media = U.el('div', {
      'class': (cls || 'pcard__media') + (images.length > 1 ? ' has-slider' : '')
    });

    if (!images.length) {
      media.appendChild(placeholder('Gambar belum ditambahkan'));
      return media;
    }

    var current = 0;

    var img = U.el('img', {
      src: images[0],
      alt: item.imageAlt || ('Tampilan ' + item.title),
      loading: 'lazy',
      decoding: 'async'
    });

    var counter = U.el('span', {
      'class': 'photo-slider__counter',
      'aria-live': 'polite'
    });

    var prev = U.el('button', {
      'class': 'photo-slider__arrow photo-slider__arrow--prev',
      type: 'button',
      'aria-label': 'Foto sebelumnya'
    }, ['‹']);

    var next = U.el('button', {
      'class': 'photo-slider__arrow photo-slider__arrow--next',
      type: 'button',
      'aria-label': 'Foto berikutnya'
    }, ['›']);

    var dots = U.el('div', {
      'class': 'photo-slider__dots',
      'aria-label': 'Pilih foto'
    });

    function showPlaceholder() {
      media.textContent = '';
      media.appendChild(
        placeholder('Gambar tidak dapat dimuat:', images[current])
      );
    }

    function updateSlider() {
      img.src = images[current];
      img.alt = (item.imageAlt || ('Tampilan ' + item.title)) +
        ' — foto ' + (current + 1);

      counter.textContent = (current + 1) + ' / ' + images.length;

      Array.prototype.forEach.call(dots.children, function (dot, index) {
        dot.classList.toggle('is-active', index === current);
        dot.setAttribute('aria-current', index === current ? 'true' : 'false');
      });
    }

    function goTo(index) {
      current = (index + images.length) % images.length;
      img.onerror = showPlaceholder;
      updateSlider();
    }

    if (images.length > 1) {
      images.forEach(function (_, index) {
        var dot = U.el('button', {
          'class': 'photo-slider__dot' + (index === 0 ? ' is-active' : ''),
          type: 'button',
          'aria-label': 'Tampilkan foto ' + (index + 1),
          'aria-current': index === 0 ? 'true' : 'false'
        });

        dot.addEventListener('click', function () {
          goTo(index);
        });

        dots.appendChild(dot);
      });

      prev.addEventListener('click', function () {
        goTo(current - 1);
      });

      next.addEventListener('click', function () {
        goTo(current + 1);
      });
    }

    img.addEventListener('error', showPlaceholder);

    media.appendChild(img);

    if (images.length > 1) {
      media.appendChild(prev);
      media.appendChild(next);
      media.appendChild(counter);
      media.appendChild(dots);

      /* Dukungan geser pada layar sentuh */
      var touchStartX = 0;
      var touchStartY = 0;

      media.addEventListener('touchstart', function (event) {
        if (!event.touches || !event.touches.length) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      }, { passive: true });

      media.addEventListener('touchend', function (event) {
        if (!event.changedTouches || !event.changedTouches.length) return;

        var deltaX = event.changedTouches[0].clientX - touchStartX;
        var deltaY = event.changedTouches[0].clientY - touchStartY;

        /* Hanya menganggap gerakan horizontal sebagai swipe */
        if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
          goTo(deltaX < 0 ? current + 1 : current - 1);
        }
      }, { passive: true });
    }

    return media;
  }

  /* ---------- Tombol tautan ---------- */
  function linkBtn(href, label, primary) {
    if (!U.isSafeUrl(href)) return null;

    return U.el('a', {
      'class': 'btn btn--sm ' + (primary ? 'btn--primary' : 'btn--ghost'),
      href: href,
      target: '_blank',
      rel: 'noopener noreferrer'
    }, [
      label,
      U.icon('i-external'),
      U.srOnly('(buka di tab baru)')
    ]);
  }

  /* ---------- Modal Details (galeri + info dua kolom) ---------- */
  var dlg = null;
  var dlgParts = {};
  var gallery = null; // state galeri yang sedang terbuka

  function buildModal() {
    dlg = U.el('dialog', { 'class': 'modal modal--pd', 'aria-labelledby': 'modal-title' });

    var close = U.el('button', {
      'class': 'modal__close', type: 'button', 'aria-label': 'Tutup detail'
    }, [U.icon('i-close')]);

    dlgParts.gallery = U.el('div', { 'class': 'pd__gallery' });
    dlgParts.eyebrow = U.el('p', { 'class': 'pd__eyebrow' });
    dlgParts.title = U.el('h3', { 'class': 'modal__title', id: 'modal-title' });
    dlgParts.links = U.el('div', { 'class': 'modal__links' });
    dlgParts.stats = U.el('ul', { 'class': 'pd__stats', 'aria-label': 'Ringkasan angka' });
    dlgParts.desc = U.el('p', { 'class': 'pd__summary' });
    dlgParts.steps = U.el('ol', { 'class': 'pd__steps' });
    dlgParts.tagsLabel = U.el('h4', { 'class': 'pd__label', text: 'Teknologi & Metode' });
    dlgParts.tags = U.el('ul', { 'class': 'pcard__tags', 'aria-label': 'Teknologi' });

    var info = U.el('div', { 'class': 'pd__info' }, [
      dlgParts.eyebrow, dlgParts.title, dlgParts.links, dlgParts.stats,
      dlgParts.desc, dlgParts.steps, dlgParts.tagsLabel, dlgParts.tags
    ]);

    dlgParts.box = U.el('div', { 'class': 'modal__box pd' }, [close, dlgParts.gallery, info]);
    dlg.appendChild(dlgParts.box);
    document.body.appendChild(dlg);

    close.addEventListener('click', closeModal);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeModal(); });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('modal-open');
      gallery = null;
    });
    dlg.addEventListener('cancel', function () {
      document.documentElement.classList.remove('modal-open');
    });

    // panah keyboard ← → untuk berpindah foto
    dlg.addEventListener('keydown', function (e) {
      if (!gallery) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); gallery.go(gallery.index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); gallery.go(gallery.index - 1); }
    });
  }

  function closeModal() {
    if (dlg && dlg.open) dlg.close();
  }

  /* Galeri: foto utama + penghitung + thumbnail + layar penuh */
  function buildGallery(item) {
    var images = getImages(item);
    var wrap = U.el('div', { 'class': 'pd__gallery' });
    gallery = null;

    if (!images.length) {
      wrap.classList.add('pd__gallery--empty');
      wrap.appendChild(U.el('div', { 'class': 'pd__stage' }, [placeholder('Gambar belum ditambahkan')]));
      return wrap;
    }

    var alt = item.imageAlt || ('Tampilan ' + item.title);
    var stage = U.el('div', { 'class': 'pd__stage' });
    var img = U.el('img', { 'class': 'pd__img', alt: alt, decoding: 'async', draggable: 'false' });
    stage.appendChild(img);

    var state = { index: 0, go: go };
    var thumbs = [];
    var counter = U.el('span', { 'class': 'pd__counter', 'aria-live': 'polite' });

    function go(n) {
      state.index = (n + images.length) % images.length;
      img.src = images[state.index];
      img.alt = alt + (images.length > 1 ? ' — foto ' + (state.index + 1) : '');
      counter.textContent = (state.index + 1) + ' / ' + images.length;
      thumbs.forEach(function (t, i) {
        t.classList.toggle('is-active', i === state.index);
        t.setAttribute('aria-current', i === state.index ? 'true' : 'false');
      });
      if (thumbs[state.index] && thumbs[state.index].scrollIntoView && images.length > 1) {
        thumbs[state.index].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }
    }

    img.addEventListener('error', function () {
      stage.textContent = '';
      stage.appendChild(placeholder('Gambar tidak dapat dimuat:', images[state.index]));
    });


    // Tombol layar penuh
    var full = U.el('button', {
      'class': 'pd__full',
      type: 'button',
      'aria-label': 'Lihat ukuran penuh'
    }, ['Ukuran Penuh']);

    full.addEventListener('click', function () {
      if (document.fullscreenElement) {
        document.exitFullscreen();
        return;
      }

      if (stage.requestFullscreen) {
        stage.requestFullscreen().catch(function () {
          window.open(images[state.index], '_blank', 'noopener');
        });
      } else {
        window.open(images[state.index], '_blank', 'noopener');
      }
    });


    stage.appendChild(counter);
    stage.appendChild(full);

    if (images.length > 1) {
      var prev = U.el('button', { 'class': 'pd__arrow pd__arrow--prev', type: 'button', 'aria-label': 'Foto sebelumnya' }, ['‹']);
      var next = U.el('button', { 'class': 'pd__arrow pd__arrow--next', type: 'button', 'aria-label': 'Foto berikutnya' }, ['›']);
      prev.addEventListener('click', function () { go(state.index - 1); });
      next.addEventListener('click', function () { go(state.index + 1); });
      stage.appendChild(prev);
      stage.appendChild(next);

      // geser pada layar sentuh
      var x0 = 0, y0 = 0;
      stage.addEventListener('touchstart', function (e) {
        if (!e.touches.length) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        if (!e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? state.index + 1 : state.index - 1);
      }, { passive: true });
    }

    wrap.appendChild(stage);

    if (images.length > 1) {
      var strip = U.el('div', { 'class': 'pd__thumbs', role: 'group', 'aria-label': 'Pilih foto' });
      images.forEach(function (src, i) {
        var t = U.el('button', { 'class': 'pd__thumb', type: 'button', 'aria-label': 'Tampilkan foto ' + (i + 1) }, [
          U.el('img', { src: src, alt: '', loading: 'lazy', decoding: 'async', draggable: 'false' })
        ]);
        t.addEventListener('click', function () { go(i); });
        thumbs.push(t); strip.appendChild(t);
      });
      wrap.appendChild(strip);
    }

    go(0);
    gallery = state;
    return wrap;
  }

  function openModal(item) {
    if (!dlg) buildModal();

    var g = buildGallery(item);
    dlgParts.gallery.replaceWith(g);
    dlgParts.gallery = g;
    // tanpa gambar → tata letak satu kolom yang ringkas
    var solo = !getImages(item).length;
    dlgParts.box.classList.toggle('pd--solo', solo);
    dlg.classList.toggle('is-solo', solo);

    dlgParts.eyebrow.textContent = item.category || '';
    dlgParts.eyebrow.hidden = !item.category;
    dlgParts.title.textContent = item.title;

    // tombol demo / kode — disembunyikan jika belum ada tautan
    dlgParts.links.textContent = '';
    [linkBtn(item.demo, 'Demo', true), linkBtn(item.repo, 'Kode', false)].forEach(function (l) {
      if (l) dlgParts.links.appendChild(l);
    });
    dlgParts.links.hidden = !dlgParts.links.children.length;

    // statistik singkat: stats: [{ value: '30+', label: 'Wireframe' }, ...]
    dlgParts.stats.textContent = '';
    (item.stats || []).forEach(function (s) {
      if (!s || !s.value) return;
      dlgParts.stats.appendChild(U.el('li', { 'class': 'pd__stat' }, [
        U.el('strong', { text: String(s.value) }),
        U.el('span', { text: s.label || '' })
      ]));
    });
    dlgParts.stats.hidden = !dlgParts.stats.children.length;

    // ringkasan: pakai "summary" bila ada, jika tidak pakai "description"
    var hasSteps = Array.isArray(item.highlights) && item.highlights.length;
    var summary = item.summary || (hasSteps ? '' : item.description) || '';
    dlgParts.desc.textContent = summary;
    dlgParts.desc.hidden = !summary;

    // tahapan / poin utama: highlights: [{ title: 'Analisis', text: '...' }, ...]
    dlgParts.steps.textContent = '';
    (hasSteps ? item.highlights : []).forEach(function (h, i) {
      if (!h) return;
      dlgParts.steps.appendChild(U.el('li', { 'class': 'pd__step' }, [
        U.el('span', { 'class': 'pd__stepnum', text: String(i + 1) }),
        U.el('div', { 'class': 'pd__stepbody' }, [
          h.title ? U.el('h4', { text: h.title }) : null,
          h.text ? U.el('p', { text: h.text }) : null
        ])
      ]));
    });
    dlgParts.steps.hidden = !dlgParts.steps.children.length;

    dlgParts.tags.textContent = '';
    (item.tags || []).forEach(function (tag) {
      dlgParts.tags.appendChild(U.el('li', { 'class': 'tag', text: tag }));
    });
    var hasTags = !!(item.tags && item.tags.length);
    dlgParts.tags.hidden = !hasTags;
    dlgParts.tagsLabel.hidden = !hasTags;

    document.documentElement.classList.add('modal-open');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }

  /* ---------- Kartu & panel ---------- */
  var MAX_TAGS = 4;

  function cardTags(tags) {
    var shown = tags.slice(0, MAX_TAGS).map(function (tag) {
      return U.el('li', { 'class': 'tag', text: tag });
    });

    if (tags.length > MAX_TAGS) {
      shown.push(
        U.el('li', {
          'class': 'tag tag--more',
          text: '+' + (tags.length - MAX_TAGS)
        })
      );
    }

    return shown;
  }

  function card(item, index) {
    var title = U.el('h3', {
      'class': 'pcard__title',
      text: item.title
    });

    var btn = U.el('button', {
      'class': 'pcard__btn',
      type: 'button',
      'aria-haspopup': 'dialog'
    }, [
      'Details',
      U.icon('i-arrow'),
      U.srOnly(': ' + item.title)
    ]);

    btn.addEventListener('click', function () {
      openModal(item);
    });

    return U.el('article', {
      'class': 'pcard',
      style: '--i:' + index
    }, [
      mediaFor(item),
      title,
      item.description
        ? U.el('p', { 'class': 'pcard__desc', text: item.description })
        : null,
      (item.tags && item.tags.length)
        ? U.el('ul', {
            'class': 'pcard__tags',
            'aria-label': 'Teknologi'
          }, cardTags(item.tags))
        : null,
      U.el('span', { 'class': 'pcard__spacer' }),
      btn
    ]);
  }

   function tile(item, index) {
    var kids = [];
    var images = getImages(item);
    var hasImage = images.length > 0;

    if (hasImage) {
      var img = U.el('img', {
        'class': 'tile__img',
        src: images[0],
        alt: '',
        loading: 'lazy',
        decoding: 'async'
      });

      /* Jika gambar gagal dimuat, hapus agar tile tetap rapi (teks saja) */
      img.addEventListener('error', function () {
        var li = img.closest('.tile');
        if (li) li.classList.remove('tile--has-img');
        img.remove();
      });

      kids.push(img);
    }

    kids.push(U.el('span', { 'class': 'tile__text' }, [
      U.el('strong', {
        'class': 'tile__title',
        text: item.title
      })
    ]));

    var li = U.el('li', {
      'class': 'tile' + (hasImage ? ' tile--has-img' : ''),
      style: '--i:' + index
    }, kids);

    /* Deskripsi jadi tooltip, supaya tile tetap ringkas seperti contoh */
    if (item.description) li.title = item.description;

    return li;
  }

  function empty(cat) {
    return U.el('div', {
      'class': 'empty',
      style: '--i:0'
    }, [
      U.el('span', {
        'class': 'ph__badge',
        text: 'PLACEHOLDER'
      }),
      U.el('p', {
        'class': 'empty__title',
        text: 'Belum ada data untuk ' + cat.label
      }),
      U.el('p', { 'class': 'empty__text' }, [
        'Isi daftar ini di ',
        U.el('code', {
          text: 'js/data.js → portfolio → ' + cat.id + ' → items'
        }),
        '. Bagian ini sengaja dibiarkan kosong agar tidak menampilkan data palsu.'
      ])
    ]);
  }

  function panelBody(cat) {
    var items = (cat.items || []).filter(function (item) {
      return item && item.title;
    });

    if (!items.length) return empty(cat);

    if (cat.display === 'tiles') {
      return U.el('ul', { 'class': 'tiles' }, items.map(tile));
    }

    return U.el('div', { 'class': 'pgrid' }, items.map(card));
  }

  /* ---------- Tab kategori (WAI-ARIA) ---------- */
  var tabs = [];
  var panels = [];

  function select(index, focus) {
    tabs.forEach(function (tab, i) {
      var active = i === index;

      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });

    var panel = panels[index];
    panel.classList.remove('is-anim');
    void panel.offsetWidth;
    panel.classList.add('is-anim');

    if (focus) tabs[index].focus();
  }

  cats.forEach(function (cat, index) {
    var tab = U.el('button', {
      'class': 'tab',
      type: 'button',
      role: 'tab',
      id: 'tab-' + cat.id,
      'aria-controls': 'panel-' + cat.id,
      'aria-selected': index === 0 ? 'true' : 'false',
      tabindex: index === 0 ? '0' : '-1'
    }, [
      U.icon(cat.icon),
      cat.label
    ]);

    var panel = U.el('div', {
      'class': 'tabpanel' + (index === 0 ? ' is-anim' : ''),
      role: 'tabpanel',
      id: 'panel-' + cat.id,
      'aria-labelledby': 'tab-' + cat.id,
      hidden: index !== 0
    }, [panelBody(cat)]);

    tab.addEventListener('click', function () {
      select(index, false);
    });

    tab.addEventListener('keydown', function (event) {
      var nextIndex = null;
      var length = cats.length;

      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + length) % length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        select(nextIndex, true);
      }
    });

    tabs.push(tab);
    panels.push(panel);

    tabsEl.appendChild(tab);
    panelsEl.appendChild(panel);
    
  });
  
})();

