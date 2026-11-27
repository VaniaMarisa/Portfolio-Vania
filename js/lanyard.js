
/* ==========================================================
   lanyard.js — Dusty Rose Lanyard & Interactive ID Card
   VANIA MARISA PORTFOLIO
   Verlet physics animation — No external library
   ========================================================== */

(function () {
  'use strict';

  var root = document.getElementById('lanyard');
  var card = document.getElementById('id-card');

  if (!root || !card) return;

  var canvas = root.querySelector('.lanyard__rope');
  var nudge = root.querySelector('.lanyard__nudge');
  var ctx = canvas && canvas.getContext
    ? canvas.getContext('2d')
    : null;

  if (!ctx) return;

  root.classList.add('is-live');

  // ========================================================
  // COLOR PALETTE — SOFT FEMININE
  // ========================================================

  var COLORS = {
    strapOutline: '#825565',
    strapMain: '#A96F83',
    strapHighlight: 'rgba(255, 238, 242, 0.24)',
    strapText: '#FFF9F7',

    clipMain: '#D9A6B3',
    clipDark: '#A96F83',
    clipHighlight: 'rgba(255, 255, 255, 0.65)',
    clipRing: '#F3D9DE'
  };

  // ========================================================
  // PHYSICS SETTINGS
  // ========================================================

  var N = 10;
  var STEP = 1 / 60;

  var FONT =
    'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

  var pts = [];

  var W = 0;
  var H = 0;
  var dpr = 1;

  var restLen = 0;
  var segLen = 0;

  var cardW = 0;
  var cardH = 0;

  var strapW = 34;

  var anchor = {
    x: 0,
    y: -24
  };

  var drag = null;

  var rot = 0;
  var tilt = 0;
  var tiltV = 0;

  var running = false;
  var visible = true;

  var raf = 0;
  var prevT = 0;
  var acc = 0;
  var calm = 0;

  var nudgeDir = 1;
  var clock = 0;

  // ========================================================
  // SITE DATA
  // ========================================================

  var strapLabel =
    (window.SITE && SITE.owner && SITE.owner.strapText) || '';

  var fallbackName = root.querySelector(
    '[data-site-owner-name]'
  );

  var fallbackRole = root.querySelector('.idf__role');

  if (fallbackName && window.SITE && SITE.owner) {
    fallbackName.textContent =
      SITE.owner.name || 'Nama Lengkap Anda';
  }

  if (
    fallbackRole &&
    window.SITE &&
    SITE.hero &&
    SITE.hero.roles &&
    SITE.hero.roles.length
  ) {
    fallbackRole.textContent =
      SITE.hero.roles[0].toUpperCase();
  }

  // ========================================================
  // CANVAS SIZE
  // ========================================================

  function size() {
    var r = root.getBoundingClientRect();

    W = r.width;
    H = r.height;

    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cardW = card.offsetWidth;
    cardH = card.offsetHeight;

    strapW = W < 420 ? 24 : 34;

    restLen = U.clamp(
      H - cardH - 170,
      130,
      420
    );

    segLen = restLen / (N - 1);

    anchor.x = W / 2;

    reset();
  }

  // ========================================================
  // RESET PHYSICS
  // ========================================================

  function reset() {
    pts = [];

    for (var i = 0; i < N; i++) {
      var y = anchor.y + i * segLen;

      pts.push({
        x: anchor.x,
        y: y,
        px: anchor.x,
        py: y
      });
    }

    rot = 0;
    tilt = 0;
    tiltV = 0;

    render();
  }

  // ========================================================
  // PHYSICS SIMULATION
  // ========================================================

  function step() {
    var i;
    var p;
    var vx;
    var vy;

    // Verlet integration
    for (i = 1; i < N; i++) {
      p = pts[i];

      vx = (p.x - p.px) * 0.992;
      vy = (p.y - p.py) * 0.992;

      p.px = p.x;
      p.py = p.y;

      p.x += vx;
      p.y += vy + (i === N - 1 ? 1.1 : 0.5);
    }

    // Fixed anchor
    pts[0].x = pts[0].px = anchor.x;
    pts[0].y = pts[0].py = anchor.y;

    var tip = pts[N - 1];

    // Drag interaction
    if (drag) {
      tip.px = tip.x;
      tip.py = tip.y;

      tip.x = drag.x;
      tip.y = drag.y;
    }

    // Distance constraints
    for (var it = 0; it < 14; it++) {
      for (i = 0; i < N - 1; i++) {
        var a = pts[i];
        var b = pts[i + 1];

        var dx = b.x - a.x;
        var dy = b.y - a.y;

        var d =
          Math.sqrt(dx * dx + dy * dy) || 0.0001;

        var k = (d - segLen) / d;

        var pinA = i === 0;
        var pinB = drag && i + 1 === N - 1;

        if (pinA) {
          b.x -= dx * k;
          b.y -= dy * k;
        } else if (pinB) {
          a.x += dx * k;
          a.y += dy * k;
        } else {
          a.x += dx * k * 0.5;
          a.y += dy * k * 0.5;

          b.x -= dx * k * 0.5;
          b.y -= dy * k * 0.5;
        }
      }
    }

    // Stage boundaries
    if (!drag) {
      var minX = cardW * 0.5;
      var maxX = W - cardW * 0.5;

      if (maxX > minX) {
        if (tip.x < minX) {
          tip.x = minX;
          tip.px = tip.x + (tip.x - tip.px) * 0.4;

          Sound.play('thud', 160);
        }

        if (tip.x > maxX) {
          tip.x = maxX;
          tip.px = tip.x + (tip.x - tip.px) * 0.4;

          Sound.play('thud', 160);
        }
      }
    }

    // 3D tilt effect
    var target =
      U.clamp((tip.x - tip.px) * 7, -55, 55) +
      Math.sin(clock * 1.1) * (drag ? 0 : 5);

    tiltV += (target - tilt) * 0.08;
    tiltV *= 0.86;
    tilt += tiltV;

    clock += STEP;
  }

  // ========================================================
  // STRAP PATH
  // ========================================================

  function strapPath() {
    ctx.beginPath();

    ctx.moveTo(
      pts[0].x,
      pts[0].y
    );

    for (var i = 1; i < N - 1; i++) {
      var mx =
        (pts[i].x + pts[i + 1].x) / 2;

      var my =
        (pts[i].y + pts[i + 1].y) / 2;

      ctx.quadraticCurveTo(
        pts[i].x,
        pts[i].y,
        mx,
        my
      );
    }

    ctx.lineTo(
      pts[N - 1].x,
      pts[N - 1].y
    );
  }

  // ========================================================
  // STRAP LABEL
  // ========================================================

  function strapText() {
    if (!strapLabel || restLen < 150) return;

    var a = pts[1];
    var b = pts[2];

    var ang = Math.atan2(
      b.y - a.y,
      b.x - a.x
    );

    ctx.save();

    ctx.translate(a.x, a.y);
    ctx.rotate(ang);

    ctx.fillStyle = COLORS.strapText;
    ctx.strokeStyle = COLORS.strapText;

    // Circular logo
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(8, 0, 7, 0, 6.2832);
    ctx.stroke();

    ctx.font = '800 9px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText('F', 8, 0.5);

    // Strap branding
    ctx.font =
      '700 ' + Math.round(strapW * 0.4) + 'px ' + FONT;

    ctx.textAlign = 'left';

    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = '1.5px';
    }

    ctx.fillText(strapLabel, 24, 0.5);

    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = '0px';
    }

    ctx.restore();
  }

  // ========================================================
  // RENDER
  // ========================================================

  function render() {
    ctx.clearRect(0, 0, W, H);

    // ------------------------------------------------------
    // DUSTY ROSE STRAP
    // ------------------------------------------------------

    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);

    // Outer strap border
    strapPath();

    ctx.strokeStyle = COLORS.strapOutline;
    ctx.lineWidth = strapW + 4;
    ctx.stroke();

    // Main dusty rose strap
    strapPath();

    ctx.strokeStyle = COLORS.strapMain;
    ctx.lineWidth = strapW;
    ctx.stroke();

    // Soft highlight
    strapPath();

    ctx.strokeStyle = COLORS.strapHighlight;
    ctx.lineWidth = strapW * 0.28;
    ctx.stroke();

    // Branding
    strapText();

    // ------------------------------------------------------
    // ROSE GOLD METAL CLIP
    // ------------------------------------------------------

    var tip = pts[N - 1];
    var prev = pts[N - 2];

    var ang = Math.atan2(
      tip.x - prev.x,
      tip.y - prev.y
    );

    ctx.save();

    ctx.translate(tip.x, tip.y);
    ctx.rotate(-ang);

    // Main clip
    ctx.fillStyle = COLORS.clipMain;
    ctx.fillRect(-15, -28, 30, 24);

    // Darker lower edge
    ctx.fillStyle = COLORS.clipDark;
    ctx.fillRect(-15, -8, 30, 4);

    // Metallic highlight
    ctx.fillStyle = COLORS.clipHighlight;
    ctx.fillRect(-15, -28, 30, 3);

    // Connecting ring
    ctx.strokeStyle = COLORS.clipRing;
    ctx.lineWidth = 2.5;

    ctx.beginPath();

    ctx.ellipse(
      0,
      7,
      5.5,
      11,
      0,
      0,
      6.2832
    );

    ctx.stroke();

    ctx.restore();

    // ------------------------------------------------------
    // ID CARD POSITION & ROTATION
    // ------------------------------------------------------

    rot += (
      U.clamp(-ang, -0.6, 0.6) - rot
    ) * 0.4;

    card.style.transform =
      'translate3d(' +
      (tip.x - cardW / 2).toFixed(2) +
      'px,' +
      (tip.y + 2).toFixed(2) +
      'px,0) perspective(900px) rotate(' +
      rot.toFixed(4) +
      'rad) rotateY(' +
      tilt.toFixed(2) +
      'deg)';

    card.style.setProperty(
      '--sheen',
      (50 + tilt * 1.6).toFixed(1) + '%'
    );
  }

  // ========================================================
  // ENERGY DETECTION
  // ========================================================

  function energy() {
    var m = 0;

    for (var i = 1; i < N; i++) {
      var v =
        Math.abs(pts[i].x - pts[i].px) +
        Math.abs(pts[i].y - pts[i].py);

      if (v > m) m = v;
    }

    return m + Math.abs(tiltV);
  }

  // ========================================================
  // ANIMATION LOOP
  // ========================================================

  function loop(t) {
    if (!running) return;

    acc += Math.min(
      (t - prevT) / 1000,
      0.05
    );

    prevT = t;

    var n = 0;

    while (acc >= STEP && n < 3) {
      step();
      acc -= STEP;
      n++;
    }

    render();

    if (
      !drag &&
      energy() < 0.04 &&
      Math.abs(tilt) < 6
    ) {
      calm++;
    } else {
      calm = 0;
    }

    // Save CPU when animation becomes still
    if (calm > 90) {
      running = false;
      return;
    }

    raf = requestAnimationFrame(loop);
  }

  function wake() {
    if (
      running ||
      !visible ||
      document.hidden ||
      Motion.reduced()
    ) {
      return;
    }

    running = true;
    calm = 0;
    acc = 0;
    prevT = performance.now();

    raf = requestAnimationFrame(loop);
  }

  function sleep() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function impulse(dx) {
    var tip = pts[N - 1];

    tip.x += dx;
    tip.y -= Math.abs(dx) * 0.15;

    wake();
  }

  // ========================================================
  // POINTER INTERACTION
  // ========================================================

  function local(e) {
    var r = root.getBoundingClientRect();

    return {
      x: e.clientX - r.left,
      y: e.clientY - r.top
    };
  }

  var grab = {
    x: 0,
    y: 0
  };

  card.addEventListener('pointerdown', function (e) {
    if (Motion.reduced()) return;

    var p = local(e);
    var tip = pts[N - 1];

    grab.x = p.x - tip.x;
    grab.y = p.y - tip.y;

    drag = {
      x: tip.x,
      y: tip.y,
      id: e.pointerId
    };

    try {
      card.setPointerCapture(e.pointerId);
    } catch (err) {
      // Ignore unsupported pointer capture
    }

    root.classList.add(
      'is-dragging',
      'is-touched'
    );

    Sound.play('tick');

    wake();
  });

  card.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;

    var p = local(e);

    var x = p.x - grab.x;
    var y = p.y - grab.y;

    var dx = x - anchor.x;
    var dy = y - anchor.y;

    var d = Math.sqrt(dx * dx + dy * dy);
    var max = restLen;

    // Maximum rope length
    if (d > max) {
      x = anchor.x + dx / d * max;
      y = anchor.y + dy / d * max;
    }

    // Keep card inside the stage
    x = U.clamp(
      x,
      cardW * 0.55,
      Math.max(cardW * 0.55, W - cardW * 0.55)
    );

    y = U.clamp(
      y,
      anchor.y + 20,
      Math.max(anchor.y + 20, H - cardH - 8)
    );

    drag.x = x;
    drag.y = y;
  });

  function release(e) {
    if (
      !drag ||
      (e && e.pointerId !== drag.id)
    ) {
      return;
    }

    var tip = pts[N - 1];

    var speed =
      Math.abs(tip.x - tip.px) +
      Math.abs(tip.y - tip.py);

    drag = null;

    root.classList.remove('is-dragging');

    if (speed > 6) {
      Sound.play('swing', 200);
    }

    wake();
  }

  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);

  // ========================================================
  // NUDGE BUTTON
  // ========================================================

  if (nudge) {
    nudge.addEventListener('click', function () {
      nudgeDir *= -1;

      root.classList.add('is-touched');

      impulse(
        nudgeDir * U.clamp(W * 0.1, 22, 46)
      );

      Sound.play('swing', 200);
    });
  }

  // ========================================================
  // OPTIONAL PROFILE IMAGE
  // SITE.card.image
  // ========================================================


  // ========================================================
  // OPTIONAL PROFILE IMAGE
  // SITE.card.image
  // ========================================================

  var imgSrc =
    (window.SITE && SITE.card && SITE.card.image) || '';

  var imgEl = card.querySelector('.id-card__img');

  if (imgSrc && imgEl) {
    var probe = new Image();

    probe.onload = function () {
      imgEl.src = imgSrc;
      card.classList.add('has-image');
      size();
    };

    probe.onerror = function () {
      console.warn('Foto profil gagal dimuat:', imgSrc);
    };

    probe.src = imgSrc;
  }


  // ========================================================
  // LIFECYCLE & VISIBILITY
  // ========================================================

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;

      if (visible) {
        wake();
      } else {
        sleep();
      }

    }, {
      threshold: 0.05
    }).observe(root);
  }

  document.addEventListener(
    'visibilitychange',
    function () {
      if (document.hidden) {
        sleep();
      } else {
        wake();
      }
    }
  );

  // ========================================================
  // RESIZE HANDLING
  // ========================================================

  var rt = 0;

  function onResize() {
    clearTimeout(rt);

    rt = setTimeout(function () {
      size();

      if (!Motion.reduced()) {
        impulse(20);
      }

    }, 120);
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(onResize).observe(root);
  } else {
    window.addEventListener('resize', onResize);
  }

  // ========================================================
  // REDUCED MOTION SUPPORT
  // ========================================================

  Motion.onChange(function (r) {
    if (r) {
      sleep();
      reset();
    } else {
      impulse(36);
    }
  });

  // ========================================================
  // INITIALIZATION
  // ========================================================

  size();

  if (!Motion.reduced()) {
    setTimeout(function () {
      impulse(
        U.clamp(W * 0.1, 22, 48)
      );
    }, 350);
  }

})();
