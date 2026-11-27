
/* ==========================================================
   hero.js — Hero Social Icons & Typewriter Animation
   VANIA MARISA PORTFOLIO
   ========================================================== */

(function () {
  'use strict';

  if (!window.SITE) return;

  // ========================================================
  // SOCIAL MEDIA ICONS — FIND ME
  // ========================================================

  var list = U.$('[data-socials="icons"]');

  if (list) {
    var socials = Array.isArray(SITE.socials)
      ? SITE.socials
      : [];

    socials.forEach(function (social) {
      if (!social || !U.isSafeUrl(social.url)) return;

      var label = social.label || 'Social Media';

      var link = U.el(
        'a',
        {
          'class': 'social-icon',
          href: social.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          'aria-label': label + ' (opens in a new tab)',
          title: label
        },
        [
          U.icon(social.icon),
          U.srOnly('(opens in a new tab)')
        ]
      );

      list.appendChild(
        U.el('li', {}, [link])
      );
    });

    // Hide the social media section if no valid links exist.
    if (!list.children.length && list.parentElement) {
      list.parentElement.hidden = true;
    }
  }

  // ========================================================
  // TYPEWRITER ANIMATION
  // ========================================================

  var box = U.$('[data-role]');
  var out = U.$('[data-typed]');
  var sr = U.$('[data-role-sr]');

  var roles = (
    (SITE.hero && SITE.hero.roles) ||
    SITE.roles ||
    []
  ).filter(function (role) {
    return typeof role === 'string' && role.trim().length > 0;
  });

  if (!box || !out) return;

  // Hide the role element if no content is available.
  if (!roles.length) {
    box.hidden = true;
    return;
  }

  // Screen reader accessibility.
  if (sr) {
    sr.textContent = roles.join(', ');
  }

  // ========================================================
  // ANIMATION STATE
  // ========================================================

  var ri = 0;
  var ci = 0;
  var deleting = false;
  var timer = 0;

  // ========================================================
  // STATIC TEXT
  // Used when reduced motion is enabled.
  // ========================================================

  function showStatic() {
    clearTimeout(timer);

    ri = 0;
    ci = roles[0].length;
    deleting = false;

    out.textContent = roles[0];
    box.hidden = false;
  }

  // ========================================================
  // TYPEWRITER LOOP
  // ========================================================

  function loop() {
    var word = roles[ri];

    if (!deleting) {
      // Typing effect
      ci++;

      out.textContent = word.slice(0, ci);

      if (ci >= word.length) {
        deleting = true;

        timer = setTimeout(loop, 2200);
        return;
      }

      timer = setTimeout(
        loop,
        85 + Math.random() * 50
      );

    } else {
      // Deleting effect
      ci--;

      out.textContent = word.slice(0, ci);

      if (ci <= 0) {
        deleting = false;

        ri = (ri + 1) % roles.length;

        timer = setTimeout(loop, 450);
        return;
      }

      timer = setTimeout(loop, 45);
    }
  }

  // ========================================================
  // START ANIMATION
  // ========================================================

  function begin() {
    clearTimeout(timer);

    ri = 0;
    ci = 0;
    deleting = false;

    box.hidden = false;
    out.textContent = '';

    timer = setTimeout(loop, 500);
  }

  // ========================================================
  // INITIALIZATION
  // ========================================================

  if (Motion.reduced()) {
    showStatic();
  } else {
    begin();
  }

  // ========================================================
  // MOTION PREFERENCE CHANGES
  // ========================================================

  Motion.onChange(function (reduced) {
    if (reduced) {
      showStatic();
    } else {
      begin();
    }
  });

})();
