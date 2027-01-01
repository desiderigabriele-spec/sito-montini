/* Banner cookie + Google Consent Mode v2.
 * Vanilla JS, fuori dal runtime DC. Lo stato di default (tutto negato) è impostato
 * nello <script> inline in <head>, prima di GTM; qui si gestisce solo la scelta.
 * Chiave localStorage: lm_consent = { v, ts, analytics, marketing } */
(function () {
  'use strict';
  var KEY = 'lm_consent';
  var MAX_AGE = 180 * 24 * 3600 * 1000; // 6 mesi, poi si richiede di nuovo
  var POLICY = '/privacy.html';
  var PIXEL_ID = '1625986432269243';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.v === 1 && Date.now() - c.ts < MAX_AGE) return c;
    } catch (e) {}
    return null;
  }
  function write(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }
  // Meta Pixel: si carica SOLO con il consenso Marketing (niente <noscript>,
  // che partirebbe senza consenso). Eventi: PageView, Contact (chiamata/WhatsApp).
  var pixelOn = false;
  function loadPixel() {
    if (pixelOn) { if (window.fbq) window.fbq('consent', 'grant'); return; }
    pixelOn = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  function revokePixel() { if (window.fbq) window.fbq('consent', 'revoke'); pixelOn = false; }
  // userData (opzionale): nome, telefono, email dal modulo. Con il consenso Marketing
  // il Pixel li cifra nel browser prima dell'invio (associazione avanzata manuale).
  window.lmTrack = function (name, params, userData) {
    var c = read();
    if (!(c && c.marketing && window.fbq)) return;
    if (userData) window.fbq('init', PIXEL_ID, userData);
    window.fbq('track', name, params || {});
  };

  // Contatti per Google. Google Ads importa da GA4 l'evento 'conversion_event_contact' e
  // ne conta ogni invio (impostazione non modificabile via API): qui parte una sola volta
  // per visita, anche se la persona tocca più volte o usa più canali.
  // 'dettaglio' (click_telefono, click_whatsapp, modulo_inviato) parte una volta per canale
  // e serve solo a distinguere i contatti nei rapporti di GA4.
  // Rispetta il Consent Mode: senza consenso Google riceve solo segnali senza cookie.
  var GA4_ID = 'G-J8X141BT2D';
  function primaVolta(k) {
    try {
      if (sessionStorage.getItem(k)) return false;
      sessionStorage.setItem(k, '1');
    } catch (e) {}
    return true;
  }
  window.lmContatto = function (metodo, dettaglio) {
    if (primaVolta('lm_contatto_' + metodo)) gtag('event', dettaglio, { send_to: GA4_ID });
    if (primaVolta('lm_contatto')) gtag('event', 'conversion_event_contact', { send_to: GA4_ID, metodo: metodo });
  };

  function apply(c) {
    if (c.marketing) loadPixel(); else revokePixel();
    var a = c.analytics ? 'granted' : 'denied';
    var m = c.marketing ? 'granted' : 'denied';
    gtag('consent', 'update', {
      analytics_storage: a,
      ad_storage: m,
      ad_user_data: m,
      ad_personalization: m
    });
    window.dataLayer.push({ event: 'cookie_consent_update', consent_analytics: a, consent_marketing: m });
  }
  function save(analytics, marketing) {
    var c = { v: 1, ts: Date.now(), analytics: !!analytics, marketing: !!marketing };
    write(c);
    apply(c);
    close();
  }

  // Il banner si aggancia SOTTO l'header, in alto: in basso ci sono i pulsanti
  // Chiama/WhatsApp (barra mobile, CTA dell'hero, WhatsApp flottante) e non vanno mai coperti.
  // top e max-height li calcola place() in base all'header e alla barra mobile.
  var css = '' +
    '#lm-cc{position:fixed;right:20px;top:96px;z-index:9000;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 112px);overflow:auto;overscroll-behavior:contain;animation:lm-cc-in .3s ease-out both;background:#fff;color:#1e293b;border-radius:16px;box-shadow:0 12px 48px rgba(1,24,72,.35),0 0 0 1px rgba(3,45,110,.08);font:14px/1.5 "Open Sans",system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:20px}' +
    '#lm-cc *{box-sizing:border-box}' +
    '#lm-cc h2{font:700 18px/1.2 Oswald,"Open Sans",sans-serif;color:#032D6E;margin:0 0 8px}' +
    '#lm-cc p{margin:0 0 14px;color:#475569}' +
    '#lm-cc a{color:#032D6E;font-weight:600;text-decoration:underline}' +
    '#lm-cc .lm-row{display:flex;gap:10px}' +
    '#lm-cc button{font:700 14px/1 "Open Sans",system-ui,sans-serif;cursor:pointer;border-radius:10px;min-height:44px;padding:0 14px;border:2px solid #032D6E;background:#fff;color:#032D6E}' +
    '#lm-cc .lm-row button{flex:1}' +
    '#lm-cc .lm-row button.lm-yes{background:#0F7A3D;border-color:#0F7A3D;color:#fff;box-shadow:0 6px 18px rgba(15,122,61,.35);font-size:15px}' +
    '#lm-cc .lm-row button.lm-yes:hover{background:#15803d;border-color:#15803d}' +
    '#lm-cc .lm-row button.lm-no{background:#fff;border-color:#cbd5e1;color:#334155}' +
    '#lm-cc .lm-row button.lm-no:hover{border-color:#94a3b8;background:#f8fafc}' +
    '#lm-cc .lm-luigi{display:flex;align-items:center;gap:12px;margin-bottom:10px}' +
    '#lm-cc .lm-luigi img{width:46px;height:46px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 2px #032D6E;object-fit:cover;flex-shrink:0}' +
    '#lm-cc .lm-luigi h2{margin:0}' +
    '#lm-cc button:focus-visible{outline:3px solid #D13206;outline-offset:2px}' +
    '#lm-cc .lm-link{display:block;width:100%;margin-top:8px;border:0;background:none;color:#475569;text-decoration:underline;font-weight:600;min-height:44px}' +
    '#lm-cc .lm-opt{display:flex;align-items:flex-start;gap:12px;padding:12px 0;border-top:1px solid #e2e8f0}' +
    '#lm-cc .lm-opt input{width:20px;height:20px;margin-top:2px;accent-color:#032D6E;flex-shrink:0}' +
    '#lm-cc .lm-opt b{display:block;color:#032D6E}' +
    '#lm-cc .lm-opt span{color:#64748b;font-size:13px}' +
    '#lm-cc [hidden]{display:none!important}' +
    '@keyframes lm-cc-in{from{opacity:0;transform:translateY(10px)}}' +
    '#lm-cc .lm-short{display:none}' +
    '@media(min-width:1100px){#lm-cc{top:auto;bottom:108px;right:24px;width:400px;padding:18px}#lm-cc .lm-row button{white-space:nowrap}}' +
    '@media(max-width:600px){#lm-cc{left:8px;right:8px;width:auto;padding:12px 14px;font-size:13px;line-height:1.45}' +
      '#lm-cc .lm-full{display:none}#lm-cc .lm-short{display:inline}' +
      '#lm-cc .lm-luigi{gap:10px;margin-bottom:6px}#lm-cc .lm-luigi img{width:36px;height:36px}' +
      '#lm-cc h2{font-size:16px}#lm-cc p{margin-bottom:10px}' +
      '#lm-cc .lm-row button,#lm-cc .lm-row button.lm-yes{font-size:14px;padding:0 8px;white-space:nowrap}' +
      '#lm-cc .lm-link{margin-top:2px;min-height:44px;font-size:13px}}' +
    '#lm-cc .lm-ac{display:none}@media(max-width:359px){#lm-cc .lm-vb{display:none}#lm-cc .lm-ac{display:inline}}';

  var root;
  function build() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    root = document.createElement('div');
    root.id = 'lm-cc';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Preferenze cookie');
    root.hidden = true;
    root.innerHTML =
      '<div data-v="main">' +
        '<div class="lm-luigi"><img src="/luigi-avatar.webp" alt="Luigi" width="46" height="46"><h2>Ciao, sono Luigi 👋</h2></div>' +
        '<p><span class="lm-full">Uso i cookie di Google e di Facebook per capire quante persone visitano il sito e se le mie pubblicità servono davvero. Così non butto soldi in annunci inutili. Non li uso per altro e non vendo i tuoi dati a nessuno. Se accetti mi dai una bella mano; se non vuoi, il sito funziona uguale.</span><span class="lm-short">Uso i cookie di Google e Facebook solo per contare le visite e vedere se le mie pubblicità servono. Non vendo i tuoi dati; se dici no, il sito funziona uguale.</span> <a href="' + POLICY + '">Maggiori informazioni</a></p>' +
        '<div class="lm-row"><button type="button" class="lm-no" data-a="reject">No, grazie</button><button type="button" class="lm-yes" data-a="accept">✓ <span class="lm-vb">Va bene, accetto</span><span class="lm-ac">Accetto</span></button></div>' +
        '<button type="button" class="lm-link" data-a="custom">Scegli cosa accettare</button>' +
      '</div>' +
      '<div data-v="custom" hidden>' +
        '<h2>Scegli cosa accettare</h2>' +
        '<div class="lm-opt"><input type="checkbox" checked disabled id="lm-n"><label for="lm-n"><b>Necessari</b><span>Servono al sito per funzionare e a ricordare la tua scelta. Sono sempre attivi.</span></label></div>' +
        '<div class="lm-opt"><input type="checkbox" id="lm-an"><label for="lm-an"><b>Statistiche</b><span>Mi dicono quante persone visitano il sito e quali pagine guardano (Google Analytics).</span></label></div>' +
        '<div class="lm-opt"><input type="checkbox" id="lm-mk"><label for="lm-mk"><b>Marketing</b><span>Mi dicono se una mia pubblicità su Google o Facebook/Instagram ti ha portato a contattarmi.</span></label></div>' +
        '<div class="lm-row" style="margin-top:6px"><button type="button" class="lm-no" data-a="save">Salva scelte</button><button type="button" class="lm-yes" data-a="accept">✓ Accetto tutto</button></div>' +
      '</div>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-a]');
      var a = b && b.getAttribute('data-a');
      if (!a) return;
      if (a === 'accept') save(true, true);
      else if (a === 'reject') save(false, false);
      else if (a === 'save') save(root.querySelector('#lm-an').checked, root.querySelector('#lm-mk').checked);
      else if (a === 'custom') view('custom');
    });
  }
  function view(v) {
    var els = root.querySelectorAll('[data-v]');
    for (var i = 0; i < els.length; i++) els[i].hidden = els[i].getAttribute('data-v') !== v;
  }
  function open() {
    if (!root) build();
    var c = read();
    root.querySelector('#lm-an').checked = !!(c && c.analytics);
    root.querySelector('#lm-mk').checked = !!(c && c.marketing);
    view(c ? 'custom' : 'main');
    root.hidden = false;
    place();
  }
  // Telefono: sopra la barra Chiama/WhatsApp; tablet: sotto l'header. Se lo spazio
  // non basta il banner scorre al suo interno invece di coprire i pulsanti.
  function place() {
    if (!root || root.hidden) return;
    if (window.innerWidth >= 1100) { // computer: in basso a destra, sopra il WhatsApp flottante
      root.style.top = '';
      root.style.maxHeight = (window.innerHeight - 124) + 'px';
      return;
    }
    var h = document.querySelector('header');
    var bar = document.querySelector('.mob-bar');
    var top = Math.max(8, (h ? h.getBoundingClientRect().bottom : 0) + 8);
    if (bar && getComputedStyle(bar).display !== 'none') {
      // telefono: appoggiato subito SOPRA la barra Chiama/WhatsApp, che resta sempre libera
      var barTop = bar.getBoundingClientRect().top;
      root.style.top = 'auto';
      root.style.bottom = (window.innerHeight - barTop + 8) + 'px';
      root.style.maxHeight = Math.max(160, barTop - 8 - top) + 'px';
      return;
    }
    root.style.bottom = '';
    root.style.top = top + 'px';
    root.style.maxHeight = Math.max(160, window.innerHeight - 8 - top) + 'px';
  }
  var raf = 0;
  function placeSoon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; place(); }); }
  window.addEventListener('resize', placeSoon);
  window.addEventListener('scroll', placeSoon, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', placeSoon);
  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    document.dispatchEvent(new Event('lm:cookie-closed'));
  }

  window.lmCookie = {
    open: open,
    // true se il banner è visibile o sta per comparire (primo accesso, nessuna scelta)
    pending: function () { return root ? !root.hidden : (!read() && !window.__lmNoAutoBanner); }
  };

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-cookie-settings]');
    if (t) { e.preventDefault(); open(); }
  });

  // Click su WhatsApp -> Google (conversione) e Meta (Contact). La chiamata è in site.js
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (!a) return;
    window.lmContatto('whatsapp', 'click_whatsapp');
    window.lmTrack('Contact', { method: 'whatsapp' });
  }, true);

  function init() {
    var c0 = read();
    if (c0 && c0.marketing) loadPixel();
    if (window.__lmNoAutoBanner) return;
    if (!read()) setTimeout(open, 1200); // dopo la splash (circa 1s)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
