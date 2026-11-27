/* audio.js — efek suara sintetis (WebAudio, tanpa file). DEFAULT MATI; tidak pernah autoplay. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, on = false, lastAt = {};

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    var c = ensure();
    if (!c) return;
    var t = c.currentTime;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  var sounds = {
    tick:  function () { tone(900, 0.06, 'square', 0.04, 520); },
    swing: function () { tone(260, 0.28, 'sine', 0.07, 120); },
    thud:  function () { tone(140, 0.12, 'triangle', 0.09, 70); },
    on:    function () { tone(520, 0.12, 'sine', 0.07); setTimeout(function () { tone(780, 0.16, 'sine', 0.07); }, 90); }
  };

  var btn = document.getElementById('sound-toggle');
  var status = document.getElementById('sound-status');

  function render() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Suara: hidup. Tekan untuk mematikan' : 'Suara: mati. Tekan untuk menghidupkan');
    btn.setAttribute('data-tip', on ? 'Suara: Hidup' : 'Suara: Mati');
    var u = btn.querySelector('use');
    if (u) u.setAttribute('href', on ? '#i-sound-on' : '#i-sound-off');
    if (status) status.textContent = on ? 'Efek suara dihidupkan.' : 'Efek suara dimatikan.';
  }

  window.Sound = {
    supported: !!AC,
    isOn: function () { return on; },
    toggle: function () { on = !on; if (on) { ensure(); sounds.on(); } render(); },
    play: function (name, minGap) {
      if (!on || !sounds[name]) return;
      var now = Date.now();
      if (now - (lastAt[name] || 0) < (minGap || 90)) return;
      lastAt[name] = now;
      sounds[name]();
    }
  };

  if (btn) {
    if (!AC) {
      btn.disabled = true;
      btn.setAttribute('aria-label', 'Suara tidak didukung di browser ini');
      btn.setAttribute('data-tip', 'Suara tidak didukung');
    } else {
      btn.addEventListener('click', function () { window.Sound.toggle(); });
    }
  }

  // klik halus pada tombol & navigasi (hanya jika suara hidup)
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.btn, .dock__link, .social-icon, .contact-card, .tab, .pcard__btn')) window.Sound.play('tick', 60);
  });
})();
