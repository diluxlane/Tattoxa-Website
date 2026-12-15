(function () {
  'use strict';

  var doc = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = /[?&]static/.test(window.location.search);
  if (isStatic) {
    doc.documentElement.classList.add('no-motion');
    window.addEventListener('load', function () {
      doc.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });
    });
  }
  var hasGsap = typeof window.gsap !== 'undefined';
  var hasST = hasGsap && typeof window.ScrollTrigger !== 'undefined';

  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined' && !reduce && !isStatic) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1, lerp: 0.09 });
    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  function scrollToTarget(target) {
    var el = typeof target === 'string' ? doc.querySelector(target) : target;
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset;
    if (lenis) lenis.scrollTo(top, { duration: 1.2 });
    else window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }

  doc.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var el = doc.querySelector(id);
      if (!el) return;
      e.preventDefault();
      if (doc.body.classList.contains('menu-open')) closeMenu();
      scrollToTarget(el);
    });
  });

  /* ---------- header state ---------- */
  var header = doc.querySelector('.site-header');
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle('is-solid', window.pageYOffset > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- menu ---------- */
  var menu = doc.getElementById('menu');
  var toggle = doc.querySelector('.menu-toggle');
  var menuLinks = doc.querySelectorAll('[data-menu-link]');

  function openMenu() {
    if (!menu) return;
    doc.body.classList.add('menu-open', 'is-locked');
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    if (lenis) lenis.stop();
    if (hasGsap && !reduce) {
      gsap.fromTo(menuLinks, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out', delay: 0.15 });
    }
  }
  function closeMenu() {
    if (!menu) return;
    doc.body.classList.remove('menu-open', 'is-locked');
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    if (lenis) lenis.start();
  }
  if (toggle) toggle.addEventListener('click', function () {
    doc.body.classList.contains('menu-open') ? closeMenu() : openMenu();
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && doc.body.classList.contains('menu-open')) closeMenu();
  });

  /* ---------- dead links open the concept-project card ---------- */
  doc.querySelectorAll('[data-credits-open]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var card = doc.getElementById('credits');
      if (!card) return;
      card.hidden = false;
      var toggleBtn = doc.querySelector('.credits-toggle');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
      card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      if (hasGsap && !reduce) gsap.fromTo(card, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    });
  });

  /* ---------- credits ---------- */
  var creditsBtn = doc.querySelector('.credits-toggle');
  var credits = doc.getElementById('credits');
  if (creditsBtn && credits) {
    creditsBtn.addEventListener('click', function () {
      var open = creditsBtn.getAttribute('aria-expanded') === 'true';
      creditsBtn.setAttribute('aria-expanded', String(!open));
      if (open) { credits.hidden = true; return; }
      credits.hidden = false;
      if (hasGsap && !reduce) gsap.fromTo(credits, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
    });
  }

  /* ---------- motion (measured from the live original: y 100px -> 0, opacity 0 -> 1, ~1.5s expo-out) ---------- */
  if (hasST && !reduce && !isStatic) {
    function reveal(els, opts) {
      els = Array.prototype.slice.call(els).filter(Boolean);
      if (!els.length) return;
      gsap.fromTo(els, { y: 100, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.5, ease: 'expo.out',
        stagger: (opts && opts.stagger) || 0,
        scrollTrigger: { trigger: els[0], start: (opts && opts.start) || 'top 85%' }
      });
    }

    /* hero intro, same reveal language */
    gsap.fromTo(doc.querySelectorAll('.hero__frame, .hero__plus, .hero__note, .hero__title'), { y: 100, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: 0.12, delay: 0.1
    });

    /* section head + headings */
    doc.querySelectorAll('.section__head').forEach(function (head) { reveal(head.children); });
    doc.querySelectorAll('.display').forEach(function (h) {
      if (h.closest('.hero')) return;
      reveal([h], { start: 'top 88%' });
    });

    /* body copy, labels and links */
    reveal(doc.querySelectorAll('[data-fade]'), { stagger: 0.06 });
    doc.querySelectorAll('.section').forEach(function (sec) {
      var copy = sec.querySelectorAll('.body, .small, .story__mission, .link-arrow, .hours');
      if (copy.length) reveal(copy, { stagger: 0.05 });
    });

    /* images and media */
    doc.querySelectorAll('[data-img-reveal], .card__media, .artist__media, .booking__media, .quote__img').forEach(function (el) {
      reveal([el], { start: 'top 88%' });
    });

    /* groups */
    doc.querySelectorAll('.cards, .artists__grid, .hours__list, .faq, .logos, .footer__top, .footer__mid, .form').forEach(function (group) {
      reveal(group.children, { stagger: 0.08, start: 'top 88%' });
    });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  } else {
    doc.querySelectorAll('[data-fade]').forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
    doc.querySelectorAll('[data-img-reveal]').forEach(function (el) { el.style.clipPath = 'none'; });
  }

  /* ---------- testimonials ---------- */
  var quotes = Array.prototype.slice.call(doc.querySelectorAll('[data-quote]'));
  var qIndex = 0;
  function showQuote(next) {
    if (!quotes.length) return;
    qIndex = (next + quotes.length) % quotes.length;
    quotes.forEach(function (q, i) {
      var active = i === qIndex;
      q.classList.toggle('is-active', active);
      q.setAttribute('aria-hidden', String(!active));
    });
    if (hasGsap && !reduce) {
      var parts = quotes[qIndex].querySelectorAll('.quote__img, blockquote, .quote__name, .quote__role');
      gsap.fromTo(parts, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, stagger: .07, ease: 'power3.out' });
    }
  }
  var prev = doc.querySelector('[data-quote-prev]');
  var next = doc.querySelector('[data-quote-next]');
  if (prev) prev.addEventListener('click', function () { showQuote(qIndex - 1); });
  if (next) next.addEventListener('click', function () { showQuote(qIndex + 1); });

  /* ---------- faq ---------- */
  var faqItems = Array.prototype.slice.call(doc.querySelectorAll('[data-faq]'));
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq__q');
    var panel = item.querySelector('.faq__a');
    var inner = item.querySelector('.faq__a-inner');
    if (item.classList.contains('is-open')) panel.style.height = 'auto';
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');
      faqItems.forEach(function (other) {
        if (other === item) return;
        if (!other.classList.contains('is-open')) return;
        other.classList.remove('is-open');
        other.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        collapse(other.querySelector('.faq__a'));
      });
      if (isOpen) {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        collapse(panel);
      } else {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        expand(panel, inner);
      }
    });
  });
  function expand(panel, inner) {
    var h = inner.offsetHeight;
    if (hasGsap && !reduce) gsap.fromTo(panel, { height: 0 }, { height: h, duration: 0.5, ease: 'power2.out', onComplete: function () { panel.style.height = 'auto'; } });
    else panel.style.height = 'auto';
  }
  function collapse(panel) {
    if (hasGsap && !reduce) {
      var h = panel.offsetHeight;
      gsap.fromTo(panel, { height: h }, { height: 0, duration: 0.45, ease: 'power2.inOut' });
    } else panel.style.height = '0px';
  }

  /* ---------- booking form ---------- */
  var form = doc.getElementById('booking-form');
  if (form) {
    var status = form.querySelector('.form__status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var missing = [];
      form.querySelectorAll('[required]').forEach(function (field) {
        if (field.type === 'checkbox') {
          if (!field.checked) missing.push(field);
        } else if (!field.value.trim()) missing.push(field);
      });
      if (missing.length) {
        status.textContent = 'Please fill in the highlighted fields so we can confirm your appointment.';
        status.classList.add('is-error');
        missing[0].focus();
        return;
      }
      status.classList.remove('is-error');
      status.textContent = 'Request received. Our team will confirm your appointment by email within one working day.';
      form.reset();
      form.querySelectorAll('input[type="date"],input[type="time"]').forEach(function (i) { i.type = 'text'; });
    });
  }
})();
