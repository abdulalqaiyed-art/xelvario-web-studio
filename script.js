/* =========================================================
   XELVARIO WEB STUDIO — script.js (vanilla JavaScript)
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     STUDIO SETTINGS: the only place you need to edit.
     Phone, location and social links were removed from the
     Contact section for now and can be added back later.

       email    -> 'name@yourdomain.com'
                   Shown on the page and turns on the "Open in Gmail" and
                   "Copy email address" buttons.
       web3formsKey -> your Web3Forms access key (a public key, safe
                   to keep here). It turns on the contact form: enquiries
                   go to the email address registered with that key.
                   Leave '' and the form says it is not connected.
     --------------------------------------------------------- */
  var SETTINGS = {
    email: 'xelvariowebstudio@gmail.com',
    web3formsKey: '149df1b0-9822-4e8d-be3a-34aa8338595c'
  };

  window.XELVARIO_JS = true; // marker: lets the page detect that the right script loaded
  document.documentElement.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var yr = $('#year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Sticky header + mobile menu ---------- */
  var header = $('.site-header');
  var toggle = $('.nav-toggle');
  var menu = $('#nav-menu');

  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open, focusFirst) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && focusFirst) {
      /* wait a moment: the menu must be visible before it can take focus */
      var first = $('a', menu);
      if (first) window.setTimeout(function () { if (menu.classList.contains('open')) first.focus(); }, 60);
    }
  }
  toggle.addEventListener('click', function () {
    var opening = toggle.getAttribute('aria-expanded') !== 'true';
    setMenu(opening, opening);
  });
  /* Clicking a menu link closes the menu; the browser still does the normal anchor scroll.
     Focus moves to the section that was chosen (without scrolling) so keyboard users continue from there. */
  $$('a', menu).forEach(function (a) {
    a.addEventListener('click', function () {
      var wasOpen = menu.classList.contains('open');
      setMenu(false);
      var href = a.getAttribute('href') || '';
      if (wasOpen && href.charAt(0) === '#' && href.length > 1) {
        var target = $(href);
        if (target) {
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (!menu.classList.contains('open')) return;
    if (e.key === 'Escape') { setMenu(false); toggle.focus(); return; }
    if (e.key === 'Tab') {
      /* keep Tab inside the open menu: logo, menu button, then the menu items */
      var items = [$('.brand', header), toggle].concat($$('a', menu)).filter(Boolean);
      var firstItem = items[0], lastItem = items[items.length - 1];
      if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
      else if (e.shiftKey && document.activeElement === firstItem) { e.preventDefault(); lastItem.focus(); }
    }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 860 && menu.classList.contains('open')) setMenu(false);
  });

  /* ---------- Highlight the current section in the nav ---------- */
  var navLinks = $$('.nav-links a');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  function markActive(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  markActive('home');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) markActive(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Gentle 3D tilt on the hero mockup (mouse devices only) ---------- */
  var tilt = $('#tilt');
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tilt && canHover && !reduce) {
    var wrap = tilt.parentElement;
    wrap.addEventListener('mousemove', function (e) {
      var r = wrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
    });
    wrap.addEventListener('mouseleave', function () { tilt.style.transform = ''; });
  }

  /* ---------- Contact details from SETTINGS ---------- */
  /* The studio address is stricter than the visitor check: only plain, mailto-safe characters. */
  var SAFE_EMAIL_RE = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/;
  var email = SAFE_EMAIL_RE.test((SETTINGS.email || '').trim()) ? SETTINGS.email.trim() : '';
  var MAIL_SUBJECT = 'Website Enquiry - Xelvario Web Studio';

  function makeLink(href, text, external) {
    var a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  function fillField(id, nodes) {
    var el = $(id);
    if (!el) return;
    var span = document.createElement('span');
    span.className = 'real-field';
    nodes.forEach(function (n, i) {
      if (i) span.appendChild(document.createTextNode(' · '));
      span.appendChild(n);
    });
    el.parentNode.replaceChild(span, el);
  }
  if (email) fillField('#ph-email', [makeLink('mailto:' + email, email)]);

  /* "Prefer to write directly?" box: Gmail link and copy button, only when an address exists */
  var altBox = $('#alt-contact');
  if (email) {
    $('#mail-note').textContent = 'Opens Gmail in your browser with a message to ' + email + '. Or copy the address and write from any email app.';
    $('#gmail-link').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) +
      '&su=' + encodeURIComponent(MAIL_SUBJECT);
    $('#alt-more').hidden = false;
    $('#copy-email').addEventListener('click', function () {
      var st = $('#alt-status');
      copyText(email).then(function () { st.textContent = 'Email address copied: ' + email; },
        function () { st.textContent = 'Could not copy automatically. Our email is ' + email + '.'; });
    });
  } else if (altBox) {
    altBox.hidden = true;
  }

  /* ---------- Contact form ---------- */
  var form = $('#contact-form');
  var result = $('#form-result');
  var foot = $('#form-foot');
  var copyBtn = $('#copy-msg');
  var copyStatus = $('#copy-status');
  var composed = '';

  var KEY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var accessKey = KEY_RE.test((SETTINGS.web3formsKey || '').trim()) ? SETTINGS.web3formsKey.trim() : '';
  var ENDPOINT = 'https://api.web3forms.com/submit';
  var submitBtn = $('button[type="submit"]', form);
  var submitLabel = submitBtn.textContent;
  var sending = false;
  var lastOk = false;

  if (accessKey) foot.textContent = 'Your message is sent securely from this page. We reply by email.';

  function setError(id, msg) {
    var input = $('#' + id);
    var err = $('#' + id + '-err');
    var field = input.closest('.field');
    err.textContent = msg || '';
    field.classList.toggle('invalid', !!msg);
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    return !msg;
  }
  var rules = {
    'c-name': function (v) { return v.trim().length < 2 ? 'Please enter your name.' : ''; },
    'c-email': function (v) {
      if (!v.trim()) return 'Please enter your email address.';
      return EMAIL_RE.test(v.trim()) ? '' : 'Please enter a valid email address.';
    },
    'c-msg': function (v) { return v.trim().length < 10 ? 'Please tell us a little about your business (at least 10 characters).' : ''; }
  };
  Object.keys(rules).forEach(function (id) {
    var el = $('#' + id);
    el.addEventListener('blur', function () { setError(id, rules[id](el.value)); });
    el.addEventListener('input', function () {
      if (el.closest('.field').classList.contains('invalid')) setError(id, rules[id](el.value));
    });
  });

  var msgWrap = $('#result-msg-wrap');
  var msgBox = $('#result-msg');
  var checkPath = $('.check path', result);
  var CHECK_D = checkPath.getAttribute('d');
  var WARN_D = 'M12 6.5v7M12 17.5v.01';

  function showResult(title, text, canCopy, isError) {
    $('#result-title').textContent = title;
    $('#result-text').textContent = text;
    result.classList.toggle('is-error', !!isError);
    checkPath.setAttribute('d', isError ? WARN_D : CHECK_D);
    copyBtn.hidden = !canCopy;
    msgWrap.hidden = !canCopy;
    if (canCopy) msgBox.value = composed;
    copyStatus.textContent = '';
    form.hidden = true;
    result.hidden = false;
    result.focus();
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (err) { reject(err); }
      document.body.removeChild(ta);
    });
  }
  copyBtn.addEventListener('click', function () {
    copyText(composed).then(function () {
      copyStatus.textContent = 'Message copied.' + (email ? ' Paste it into an email to ' + email + '.' : '');
    }, function () {
      copyStatus.textContent = 'Could not copy automatically. Please select the text above and copy it.';
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (id) {
      var ok = setError(id, rules[id]($('#' + id).value));
      if (!ok && !firstBad) firstBad = $('#' + id);
    });
    if (firstBad) { firstBad.focus(); return; }

    if (!accessKey) {
      showResult('Form not connected yet',
        'Thank you, ' + $('#c-name').value.trim().split(/\s+/)[0] + '. Your entries look good, but this contact form is not connected to an inbox yet, so nothing was sent. The studio\'s contact details will be added soon.', false, false);
      lastOk = false;
      return;
    }
    if (sending) return; // stops double submissions while one is in progress

    var name = $('#c-name').value.trim();
    var visitorEmail = $('#c-email').value.trim();
    var service = $('#c-type').value;
    var message = $('#c-msg').value.trim();
    composed = 'Name: ' + name + '\nEmail: ' + visitorEmail + '\nService: ' + service + '\n\n' + message;

    sending = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    foot.textContent = 'Sending your message. Please wait.';

    function finish() {
      sending = false;
      submitBtn.disabled = false;
      submitBtn.textContent = submitLabel;
      form.removeAttribute('aria-busy');
      foot.textContent = 'Your message is sent securely from this page. We reply by email.';
    }
    function fail(reason) {
      finish();
      lastOk = false;
      showResult('We could not send your message',
        reason + ' Your message has NOT been sent. It is saved below, so you can try again with "Back to form"' +
        (email ? ', or copy it and email it to ' + email + '.' : ', or copy it and send it by email.'), true, true);
    }

    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = window.setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: accessKey,
        subject: 'Website enquiry: ' + service,
        from_name: 'Xelvario Web Studio website',
        name: name,
        email: visitorEmail,
        service: service,
        message: message,
        botcheck: $('#c-botcheck').checked
      }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      return res.json().then(function (data) { return { ok: res.ok, data: data }; }, function () { return { ok: false, data: null }; });
    }).then(function (out) {
      window.clearTimeout(timer);
      if (out.ok && out.data && out.data.success === true) {
        finish();
        lastOk = true;
        showResult('Message sent',
          'Thank you, ' + name.split(/\s+/)[0] + '. Your message was delivered to Xelvario Web Studio. We will reply to ' + visitorEmail + '.', false, false);
      } else {
        fail('The message service did not accept it.');
      }
    }, function () {
      window.clearTimeout(timer);
      fail('We could not reach the message service. Please check your internet connection.');
    });
  });

  $('#result-back').addEventListener('click', function () {
    if (lastOk || !accessKey) form.reset();
    result.hidden = true;
    form.hidden = false;
    $('#c-name').focus();
  });
})();
