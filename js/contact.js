
/* ==========================================================
   contact.js — Find Me Cards & Contact Form
   VANIA MARISA PORTFOLIO
   Features:
   - Social media contact cards
   - Email contact card
   - Form validation
   - Loading indicator
   - Success / error feedback
   - Endpoint / mailto integration
   ========================================================== */

(function () {
  'use strict';

  if (!window.SITE) return;

  var cfg = SITE.contact || {};
  var email = (SITE.email || '').trim();

  var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  var endpoint = (cfg.endpoint || '').trim();

  // ========================================================
  // FIND ME — SOCIAL MEDIA & EMAIL CARDS
  // ========================================================

  var list = U.$('[data-socials="cards"]');

  if (list) {
    var socials = Array.isArray(SITE.socials)
      ? SITE.socials
      : [];

    socials.forEach(function (social, index) {
      if (!social || !U.isSafeUrl(social.url)) return;

      var label = social.label || 'Social Media';

      var link = U.el(
        'a',
        {
          'class': 'contact-card',
          href: social.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          'aria-label': label + ' (opens in a new tab)'
        },
        [
          U.el(
            'span',
            { 'class': 'contact-card__icon' },
            [U.icon(social.icon)]
          ),

          U.el(
            'span',
            { 'class': 'contact-card__text' },
            [
              U.el(
                'span',
                {
                  'class': 'contact-card__label',
                  text: label
                }
              ),

              U.el(
                'span',
                {
                  'class': 'contact-card__handle',
                  text: social.handle || social.url
                }
              )
            ]
          ),

          U.el(
            'span',
            { 'class': 'contact-card__go' },
            [U.icon('i-external')]
          ),

          U.srOnly('(opens in a new tab)')
        ]
      );

      list.appendChild(
        U.el(
          'li',
          {
            'data-reveal': '',
            style: '--d:' + (index * 80) + 'ms'
          },
          [link]
        )
      );
    });

    // Email contact card
    if (emailOk) {
      var emailLink = U.el(
        'a',
        {
          'class': 'contact-card',
          href: 'mailto:' + email
        },
        [
          U.el(
            'span',
            { 'class': 'contact-card__icon' },
            [U.icon('i-mail')]
          ),

          U.el(
            'span',
            { 'class': 'contact-card__text' },
            [
              U.el(
                'span',
                {
                  'class': 'contact-card__label',
                  text: 'Email'
                }
              ),

              U.el(
                'span',
                {
                  'class': 'contact-card__handle',
                  text: email
                }
              )
            ]
          ),

          U.el(
            'span',
            { 'class': 'contact-card__go' },
            [U.icon('i-arrow')]
          )
        ]
      );

      list.appendChild(
        U.el('li', {}, [emailLink])
      );
    }

    // Reveal animation
    Motion.observe(U.$$('[data-reveal]', list));

    // Hide the panel if no valid contact is available
    if (!list.children.length) {
      var socialPanel = list.closest('.panel');

      if (socialPanel) {
        socialPanel.hidden = true;
      }
    }
  }

  // ========================================================
  // CONTACT FORM
  // ========================================================

  var form = U.$('[data-contact-form]');

  if (!form) return;

  var status = U.$('[data-form-status]');
  var notice = U.$('[data-form-notice]');
  var submit = U.$('button[type="submit"]', form);

  var submitHTML = submit ? submit.innerHTML : '';

  // Determine submission method
  var mode = U.isSafeUrl(endpoint)
    ? 'endpoint'
    : (emailOk ? 'mailto' : 'none');

  // Show notice if no delivery method is configured
  if (notice) {
    notice.hidden = mode !== 'none';
  }

  // ========================================================
  // FORM FIELDS
  // ========================================================

  var fields = {
    name: {
      el: form.elements['name'],
      err: U.$('[data-err="name"]')
    },

    email: {
      el: form.elements['email'],
      err: U.$('[data-err="email"]')
    },

    message: {
      el: form.elements['message'],
      err: U.$('[data-err="message"]')
    }
  };

  // Ensure required form fields exist
  var fieldsReady = Object.keys(fields).every(function (key) {
    return !!fields[key].el;
  });

  if (!fieldsReady) {
    console.error(
      '[Contact Form] Required form fields are missing. Check the name attributes in index.html.'
    );

    return;
  }

  // ========================================================
  // ERROR HANDLING
  // ========================================================

  function setErr(key, message) {
    var field = fields[key];

    if (!field) return;

    if (field.err) {
      field.err.textContent = message || '';
    }

    if (message) {
      field.el.setAttribute('aria-invalid', 'true');
    } else {
      field.el.removeAttribute('aria-invalid');
    }
  }

  // ========================================================
  // FORM VALIDATION
  // ========================================================

  function validate() {
    var invalid = null;
    var value;

    // Name
    value = fields.name.el.value.trim();

    if (!value) {
      setErr('name', 'Nama wajib diisi.');
      invalid = invalid || 'name';
    } else {
      setErr('name', '');
    }

    // Email
    value = fields.email.el.value.trim();

    if (!value) {
      setErr('email', 'Email wajib diisi.');
      invalid = invalid || 'email';

    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setErr('email', 'Format email tidak valid.');
      invalid = invalid || 'email';

    } else {
      setErr('email', '');
    }

    // Message
    value = fields.message.el.value.trim();

    if (!value) {
      setErr('message', 'Pesan wajib diisi.');
      invalid = invalid || 'message';

    } else if (value.length < 10) {
      setErr('message', 'Pesan minimal 10 karakter.');
      invalid = invalid || 'message';

    } else {
      setErr('message', '');
    }

    return invalid;
  }

  // ========================================================
  // STATUS MESSAGE
  // ========================================================

  function say(message, kind) {
    if (!status) return;

    status.textContent = message;

    status.className =
      'cform__status' +
      (kind ? ' is-' + kind : '');
  }

  // ========================================================
  // SUBMIT BUTTON LOADING STATE
  // ========================================================

  function busy(loading) {
    if (!submit) return;

    submit.disabled = loading;

    if (loading) {
      submit.textContent = '';

      submit.appendChild(
        U.el(
          'span',
          {
            'class': 'spinner',
            'aria-hidden': 'true'
          }
        )
      );

      submit.appendChild(
        document.createTextNode(' Mengirim...')
      );

    } else {
      submit.innerHTML = submitHTML;
    }
  }

  // ========================================================
  // CLEAR ERRORS WHILE TYPING
  // ========================================================

  Object.keys(fields).forEach(function (key) {
    fields[key].el.addEventListener('input', function () {
      if (
        fields[key].el.getAttribute('aria-invalid') === 'true'
      ) {
        setErr(key, '');
      }
    });
  });

  // ========================================================
  // FORM SUBMISSION
  // ========================================================

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (submit && submit.disabled) return;

    say('', '');

    // Validate all fields
    var invalid = validate();

    if (invalid) {
      fields[invalid].el.focus();

      say(
        'Periksa kembali isian yang ditandai.',
        'err'
      );

      return;
    }

    // Honeypot anti-spam
    var honeypot = form.elements['_gotcha'];

    if (honeypot && honeypot.value) {
      return;
    }

    // Collect form data
    var data = {
      name: fields.name.el.value.trim(),
      email: fields.email.el.value.trim(),
      message: fields.message.el.value.trim()
    };

    // ------------------------------------------------------
    // MODE 1 — NO DELIVERY METHOD
    // ------------------------------------------------------

    if (mode === 'none') {
      say(
        'Formulir belum terhubung ke layanan pengiriman, jadi pesan belum bisa dikirim. Silakan hubungi melalui kanal Find Me.',
        'err'
      );

      return;
    }

    // ------------------------------------------------------
    // MODE 2 — MAILTO
    // ------------------------------------------------------

    if (mode === 'mailto') {
      var subject =
        cfg.subject || 'Pesan dari portfolio';

      var body =
        'Nama: ' + data.name +
        '\nEmail: ' + data.email +
        '\n\n' + data.message;

      var mailto =
        'mailto:' + email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      say(
        'Membuka aplikasi email Anda...',
        'ok'
      );

      window.location.href = mailto;

      return;
    }

    // ------------------------------------------------------
    // MODE 3 — API ENDPOINT
    // ------------------------------------------------------

    busy(true);

    var formData = new FormData(form);

    formData.append(
      '_subject',
      cfg.subject || 'Pesan dari portfolio'
    );

    fetch(endpoint, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json'
      }
    })

      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }

        form.reset();

        Object.keys(fields).forEach(function (key) {
          setErr(key, '');
        });

        say(
          'Pesan berhasil dikirim. Terima kasih, saya akan segera membalas!',
          'ok'
        );
      })

      .catch(function (error) {
        console.error(
          '[Contact Form] Submission failed:',
          error
        );

        say(
          'Pesan gagal dikirim. Periksa koneksi internet lalu coba lagi, atau hubungi melalui kanal Find Me.',
          'err'
        );
      })

      .then(function () {
        busy(false);
      });

  });

})();
