/* Comportamento del sito (HTML statico, niente React/Babel nel browser).
 * Conferma chiamate per Google Ads/Meta, zone, dissolvenze, contatore 40,
 * filtro servizi, carosello prima/dopo e foto ingrandibili. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Conferma chiamata reale ─────────────────────────────────
  // Un tap sul numero apre il dialer, ma spesso la persona annulla subito.
  // Se la pagina resta nascosta almeno 15 secondi consideriamo la chiamata
  // avvenuta e mandiamo 'chiamata_confermata' a GTM (e Contact a Meta).
  // Il tocco vale come contatto per Google una volta per visita (window.lmContatto).
  // stopPropagation: Tag Manager ha un suo attivatore sui link tel: che conterebbe ogni
  // tocco, anche dieci di fila. La telefonata parte lo stesso.
  var MIN_CALL_MS = 15000, telClickAt = null;
  window.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('a[href^="tel:"]'))) return;
    telClickAt = Date.now();
    if (window.lmContatto) { e.stopPropagation(); window.lmContatto('telefono', 'click_telefono'); }
  }, true);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || telClickAt === null) return;
    var elapsed = Date.now() - telClickAt;
    telClickAt = null;
    if (elapsed >= MIN_CALL_MS) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'chiamata_confermata', durata_fuori_ms: elapsed });
      if (window.lmTrack) window.lmTrack('Contact', { method: 'phone' });
    }
  });

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    // Anno nel footer
    var y = document.querySelectorAll('[data-year]');
    for (var i = 0; i < y.length; i++) y[i].textContent = new Date().getFullYear();

    // ── Zone (hero) ───────────────────────────────────────────
    var zt = document.querySelector('[data-zone-toggle]'), zl = document.querySelector('[data-zone-list]');
    var zlab = document.querySelector('[data-zone-label]'), zch = document.querySelector('[data-zone-chevron]');
    if (zt && zl) {
      var zOpen = false;
      zt.setAttribute('aria-expanded', 'false');
      zt.addEventListener('click', function () {
        zOpen = !zOpen;
        zl.style.display = zOpen ? 'block' : 'none';
        zt.setAttribute('aria-expanded', String(zOpen));
        if (zch) zch.style.transform = zOpen ? 'rotate(180deg)' : 'rotate(0deg)';
        if (zlab) zlab.textContent = zOpen ? 'Nascondi zone' : 'Vedi zone coperte';
      });
    }

    // ── Dissolvenza delle sezioni mentre si scorre ────────────
    if ('IntersectionObserver' in window && !reduce) {
      var fadeObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.style.opacity = '1';
          en.target.style.transform = 'none';
          fadeObs.unobserve(en.target);
        });
      }, { threshold: 0.07, rootMargin: '0px 0px -40px 0px' });
      document.querySelectorAll('section[data-screen-label] > div').forEach(function (el) {
        var label = el.parentNode.getAttribute('data-screen-label');
        if (label === 'Hero' || label === 'Trust strip') return;
        if (el.getBoundingClientRect().top >= window.innerHeight * 0.88) {
          el.style.opacity = '0';
          el.style.transform = 'translateY(22px)';
          el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
          fadeObs.observe(el);
        }
      });
    }

    // ── Contatore 0 → 40 ──────────────────────────────────────
    var ctr = document.querySelector('[data-counter]');
    if (ctr && 'IntersectionObserver' in window && !reduce && ctr.getBoundingClientRect().top > window.innerHeight) {
      var tens = ctr.querySelector('[data-c-tens]'), units = ctr.querySelector('[data-c-units]');
      tens.textContent = '0'; units.textContent = '0';
      var cObs = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        cObs.disconnect();
        var v = 0, t = setInterval(function () {
          v++;
          tens.textContent = Math.floor(v / 10); units.textContent = v % 10;
          if (v >= 40) clearInterval(t);
        }, 30);
      }, { threshold: 0.5 });
      cObs.observe(ctr);
    }

    // ── Servizi: filtro Tutti / Riparazioni / Lavori completi ──
    var tabs = document.querySelectorAll('[data-srv-filter]'), items = document.querySelectorAll('.srv-item');
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener('click', function () {
        var f = this.getAttribute('data-srv-filter');
        for (var k = 0; k < tabs.length; k++) tabs[k].setAttribute('aria-pressed', tabs[k] === this ? 'true' : 'false');
        for (var j = 0; j < items.length; j++) {
          var cats = (items[j].getAttribute('data-cat') || '').split(' ');
          items[j].hidden = !(f === 'all' || cats.indexOf(f) !== -1);
        }
      });
    }

    // ── Logo: nella pagina iniziale riporta in cima senza ricaricare ──
    var logo = document.querySelector('.hd-logo');
    if (logo && location.pathname === '/') logo.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // ── Menu di navigazione (telefono e tablet) ───────────────
    var nav = document.querySelector('.nav'), navBtn = nav && nav.querySelector('.nav-btn');
    if (navBtn) {
      var setNav = function (open) { nav.classList.toggle('open', open); navBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
      navBtn.addEventListener('click', function (e) { e.stopPropagation(); setNav(!nav.classList.contains('open')); });
      document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) setNav(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); navBtn.focus(); } });
      Array.prototype.forEach.call(nav.querySelectorAll('.nav-list a'), function (a) { a.addEventListener('click', function () { setNav(false); }); });
    }

    // ── Prima / dopo: frecce sotto le foto, contatore, ciclico ─
    var wrap = document.getElementById('pd-carousel-wrapper');
    var pdCards = wrap ? wrap.querySelectorAll('.pd-card') : [];
    var count = document.querySelector('[data-pd-count]'), pdBar = document.querySelector('[data-pd-bar]');
    function step() { return pdCards.length > 1 ? pdCards[1].offsetLeft - pdCards[0].offsetLeft : (pdCards.length ? pdCards[0].offsetWidth : 0); }
    function maxLeft() { return wrap.scrollWidth - wrap.clientWidth; }
    function perView() {
      var cs = getComputedStyle(wrap), inner = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var gap = pdCards.length > 1 ? step() - pdCards[0].offsetWidth : 0;
      return Math.max(1, Math.floor((inner + gap + 2) / (step() || 1)));
    }
    function current() { return wrap.scrollLeft >= maxLeft() - 4 ? Math.max(0, pdCards.length - perView()) : Math.round(wrap.scrollLeft / (step() || 1)); }
    function updCount(idx) {
      if (!count || !pdCards.length) return;
      var pv = perView(), first = Math.min(pdCards.length, (typeof idx === 'number' ? idx : current()) + 1), last = Math.min(pdCards.length, first + pv - 1);
      count.textContent = (pv > 1 ? 'Foto ' + first + '–' + last : 'Foto ' + first) + ' di ' + pdCards.length;
      if (pdBar) pdBar.style.width = (last / pdCards.length * 100) + '%';
    }
    if (wrap && pdCards.length) {
      var prev = document.getElementById('pd-prev'), next = document.getElementById('pd-next');
      // Le frecce ragionano per "pagina" di foto, non sulla posizione del momento:
      // così anche con più clic veloci si arriva sempre alla pagina giusta.
      var target = null, st;
      var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var go = function (dir) {
        var pv = perView(), maxFirst = Math.max(0, pdCards.length - pv);
        var base = target === null ? current() : target;
        if (dir > 0) target = base >= maxFirst ? 0 : Math.min(maxFirst, base + pv);
        else target = base <= 0 ? maxFirst : Math.max(0, base - pv);
        wrap.scrollTo({ left: Math.min(maxLeft(), pdCards[target].offsetLeft - pdCards[0].offsetLeft), behavior: calm ? 'auto' : 'smooth' });
        updCount(target);
        clearTimeout(st); st = setTimeout(function () { target = null; updCount(); }, 1200);
      };
      if (prev) prev.addEventListener('click', function () { go(-1); });
      if (next) next.addEventListener('click', function () { go(1); });
      wrap.addEventListener('scroll', function () {
        clearTimeout(st);
        st = setTimeout(function () { target = null; updCount(); }, 140);
      }, { passive: true });
      window.addEventListener('resize', updCount);
      updCount();
    }

    // ── Foto ingrandibili (lightbox) ──────────────────────────
    var cards = document.querySelectorAll('[data-lb]');
    var lb, lbImg, lbCap, idx = 0, lastFocus;
    function buildLb() {
      lb = document.createElement('div');
      lb.className = 'lb';
      lb.hidden = true;
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Foto ingrandita');
      lb.innerHTML =
        '<button type="button" class="lb-btn lb-close" aria-label="Chiudi"><span>Chiudi</span><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>' +
        '<button type="button" class="lb-btn lb-prev" aria-label="Foto precedente"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>' +
        '<img alt="">' +
        '<p class="lb-cap"></p>' +
        '<button type="button" class="lb-btn lb-next" aria-label="Foto successiva"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>';
      document.body.appendChild(lb);
      lbImg = lb.querySelector('img'); lbCap = lb.querySelector('.lb-cap');
      lb.querySelector('.lb-close').addEventListener('click', closeLb);
      lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
      lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
      // scorrimento col dito
      var x0 = null;
      lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      });
      document.addEventListener('keydown', function (e) {
        if (lb.hidden) return;
        if (e.key === 'Escape') closeLb();
        else if (e.key === 'ArrowRight') show(idx + 1);
        else if (e.key === 'ArrowLeft') show(idx - 1);
      });
    }
    function show(i) {
      idx = (i + cards.length) % cards.length;
      var c = cards[idx], img = c.querySelector('img'), ps = c.querySelectorAll('p'), fig = c.closest ? c.closest('figure') : null, fc = fig ? fig.querySelector('figcaption') : null, t1, t2;
      if (fc) { var fb = fc.querySelector('b'); t1 = fb ? fb.textContent : fc.textContent; t2 = fb ? fc.textContent.replace(fb.textContent, '').trim() : ''; }
      else { t1 = ps[0] ? ps[0].textContent : ''; t2 = ps[1] ? ps[1].textContent : ''; }
      lbImg.src = img.getAttribute('data-full') || img.getAttribute('src');
      lbImg.alt = img.getAttribute('alt') || '';
      lbCap.innerHTML = '';
      lbCap.textContent = t1;
      var extra = [t2, cards.length > 1 ? (idx + 1) + ' di ' + cards.length : ''].filter(Boolean).join(' · ');
      if (extra) { var sm = document.createElement('small'); sm.textContent = extra; lbCap.appendChild(sm); }
      var one = cards.length < 2; lb.querySelector('.lb-prev').hidden = one; lb.querySelector('.lb-next').hidden = one;
    }
    function openLb(i) {
      if (!lb) buildLb();
      lastFocus = document.activeElement;
      show(i);
      lb.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    }
    function closeLb() {
      lb.hidden = true;
      document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    Array.prototype.forEach.call(cards, function (c, i) {
      c.addEventListener('click', function () { openLb(i); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
    });

    var hasIO = 'IntersectionObserver' in window;
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    function onVisible(els, opts, fn) {
      if (!hasIO || reduce) { Array.prototype.forEach.call(els, function (el, i) { fn(el, i, true); }); return; }
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target, 0, false); } });
      }, opts);
      Array.prototype.forEach.call(els, function (el) { io.observe(el); });
    }

    // ── Servizi: su computer tutti aperti, su telefono si aprono al tocco ──
    var srvItems = document.querySelectorAll('details.srv-item');
    var wide = window.matchMedia('(min-width: 900px)');
    function srvLayout() { Array.prototype.forEach.call(srvItems, function (d) { if (wide.matches) d.open = true; }); }
    srvLayout();
    if (wide.addEventListener) wide.addEventListener('change', srvLayout);
    Array.prototype.forEach.call(srvItems, function (d) {
      d.querySelector('summary').addEventListener('click', function (e) { if (wide.matches) e.preventDefault(); });
    });

    // ── Numeri che si riempiono (5,0 e 40) ───────────────────
    onVisible(document.querySelectorAll('[data-count-to]'), { threshold: 0.6 }, function (el, i, instant) {
      var to = parseFloat(el.getAttribute('data-count-to')), dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      function fmt(v) { return v.toFixed(dec).replace('.', ','); }
      if (instant) { el.textContent = fmt(to); return; }
      var t0 = null, dur = 1200;
      el.textContent = fmt(0);
      function tick(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(to * e);
        if (k < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });

    // ── Come lavoro: linea e passi in sequenza ────────────────
    onVisible(document.querySelectorAll('[data-steps]'), { threshold: 0.25 }, function (el) { el.classList.add('in'); });

    // ── Schede che entrano in prospettiva ─────────────────────
    if (hasIO && !reduce) {
      var cardsIn = document.querySelectorAll('.srv-item, .why-grid > div, .cert-grid > div');
      var below = Array.prototype.filter.call(cardsIn, function (c) { return c.getBoundingClientRect().top > window.innerHeight * 0.9; });
      below.forEach(function (c) {
        var sib = Array.prototype.indexOf.call(c.parentNode.children, c);
        c.classList.add('reveal3d');
        c.style.transitionDelay = (sib % 3) * 0.09 + 's';
      });
      onVisible(below, { threshold: 0.15 }, function (c) {
        c.classList.add('in');
        setTimeout(function () { c.style.transitionDelay = ''; }, 900);
      });
    }

    // ── Inclinazione 3D al passaggio del mouse (solo computer) ─
    if (finePointer && !reduce) {
      document.querySelectorAll('.srv-item, .why-grid > div, .cert-grid > div, .step, .trust-tile').forEach(function (el) {
        el.classList.add('tilt');
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          el.style.transform = 'perspective(900px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg) translateY(-4px)';
          el.style.boxShadow = (-x * 14).toFixed(1) + 'px ' + (14 - y * 10).toFixed(1) + 'px 34px rgba(3,45,110,0.18)';
        });
        el.addEventListener('pointerleave', function () { el.style.transform = ''; el.style.boxShadow = ''; });
      });
      // Foto di Luigi che segue il mouse
      var hero = document.querySelector('section[data-screen-label="Hero"]'), photo = document.querySelector('[data-tilt-photo]');
      if (hero && photo) {
        hero.addEventListener('pointermove', function (e) {
          var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          photo.style.transform = 'rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg) translateZ(0)';
        });
        hero.addEventListener('pointerleave', function () { photo.style.transform = ''; });
      }
    }

    // ── Protezione foto (niente menu "salva immagine") ────────
    document.addEventListener('contextmenu', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); }, true);
    document.addEventListener('dragstart', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); }, true);
  });
})();
