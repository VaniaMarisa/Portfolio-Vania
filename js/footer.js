
/* ==========================================================
   footer.js — Footer Social Links & Back to Top
   VANIA MARISA PORTFOLIO
   ========================================================== */

(function () {
  'use strict';

  // ========================================================
  // FOOTER SOCIAL LINKS
  // ========================================================

  var list = U.$('[data-socials="footer"]');

  if (list && window.SITE) {
    var socials = Array.isArray(SITE.socials)
      ? SITE.socials
      : [];

    socials.forEach(function (social) {
      if (!social || !U.isSafeUrl(social.url)) return;

      var link = U.el(
        'a',
        {
          href: social.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          'aria-label': social.label || 'Social media'
        },
        [
          U.icon(social.icon),
          social.label || 'Visit Profile',
          U.srOnly('(opens in a new tab)')
        ]
      );

      var item = U.el('li', {}, [link]);

      list.appendChild(item);
    });

    // Hide the social media list when no valid links exist.
    if (!list.children.length) {
      list.hidden = true;
    }
  }

  // ========================================================
  // BACK TO TOP BUTTON
  // ========================================================

  var btn = document.getElementById('back-to-top');

  if (btn) {
    btn.addEventListener('click', function () {
      var reducedMotion =
        typeof Motion !== 'undefined' && Motion.reduced();

      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });

      var home = document.getElementById('home');

      if (home) {
        window.setTimeout(function () {
          home.focus({ preventScroll: true });
        }, reducedMotion ? 0 : 500);
      }
    });
  }

})();
