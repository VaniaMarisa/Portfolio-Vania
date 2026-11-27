/* background.js — langit berbintang berkelap-kelip + bintang jatuh (canvas ringan). */
(function () {
  'use strict';
  var c = U.$('.bg-fx__stars');
  var ctx = c && c.getContext ? c.getContext('2d') : null;
  if (!ctx) return;

  var W = 0, H = 0, stars = [], shooters = [], raf = 0, running = false, last = 0, nextShoot = 0;

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = U.clamp(Math.round(W * H / 14000), 40, 130);
    stars = [];
    for (var i = 0; i < n; i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.15 + 0.3, a: Math.random() * 0.55 + 0.3, s: Math.random() * 1.4 + 0.4, p: Math.random() * 6.28 });
    }
    draw(performance.now());
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#c98fa4';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      ctx.globalAlpha = s.a * (0.65 + 0.35 * Math.sin(t / 1000 * s.s + s.p));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (var k = 0; k < shooters.length; k++) {
      var sh = shooters[k];
      var g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * sh.len, sh.y - sh.vy * sh.len);
      g.addColorStop(0, 'rgba(201,143,164,' + (0.85 * sh.life) + ')');
      g.addColorStop(1, 'rgba(201,143,164,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - sh.vx * sh.len, sh.y - sh.vy * sh.len); ctx.stroke();
    }
  }

  function tick(t) {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    if (t - last < 33) return; // ±30 fps cukup untuk latar
    var dt = Math.min((t - last) / 16.7, 3); last = t;
    if (t > nextShoot) {
      nextShoot = t + 5000 + Math.random() * 7000;
      var ang = 0.9 + Math.random() * 0.3; // arah turun ke kanan
      shooters.push({ x: Math.random() * W * 0.8, y: Math.random() * H * 0.35, vx: Math.cos(ang), vy: Math.sin(ang), len: 110 + Math.random() * 60, life: 1 });
    }
    for (var i = shooters.length - 1; i >= 0; i--) {
      var s = shooters[i];
      s.x += s.vx * 11 * dt; s.y += s.vy * 11 * dt; s.life -= 0.022 * dt;
      if (s.life <= 0) shooters.splice(i, 1);
    }
    draw(t);
  }

  function start() {
    if (running || document.hidden || Motion.reduced()) return;
    running = true; last = performance.now(); nextShoot = last + 2500;
    raf = requestAnimationFrame(tick);
  }
  function stop() { running = false; cancelAnimationFrame(raf); shooters = []; draw(performance.now()); }

  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else start(); });
  Motion.onChange(function (r) { if (r) stop(); else start(); });

  size();
  start();
})();
