/*
 * Har’s Wellness: site behaviour.
 * Navigation, header state, quick-action bar, click-to-load map and privacy-safe measurement.
 * Everything here is optional: links and forms work without it, and no failure here can block them.
 */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var mqDesktop = window.matchMedia('(min-width: 1000px)');

  /* ------------------------------------------------------------------ */
  /* Measurement: aggregate events only. Never names, numbers or notes. */
  /* ------------------------------------------------------------------ */

  var EVENTS_URL = body.getAttribute('data-events');
  var GROUP = body.getAttribute('data-page-group') || 'other';
  var GA_ID = body.getAttribute('data-ga4');

  function analyticsOff() {
    try {
      if (localStorage.getItem('hw_analytics_off') === '1') return true;
    } catch (e) { /* storage blocked */ }
    return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  }

  function referralCategory() {
    try {
      var stored = sessionStorage.getItem('hw_ref');
      if (stored) return stored;
      var cat = 'direct';
      var q = new URLSearchParams(location.search);
      var src = (q.get('utm_source') || '').toLowerCase();
      // Google Business Profile links may be tagged in the source (utm_source=gbp) or, conventionally,
      // as utm_source=google&utm_medium=organic&utm_campaign=gbp.
      var tags = (src + ' ' + (q.get('utm_medium') || '') + ' ' + (q.get('utm_campaign') || '')).toLowerCase();
      var host = '';
      try { host = doc.referrer ? new URL(doc.referrer).hostname : ''; } catch (e) { host = ''; }
      if (src) {
        if (/gbp|gmb|business.?profile|maps/.test(tags)) cat = 'google_business_profile';
        else if (/insta/.test(src)) cat = 'instagram';
        else if (/whatsapp/.test(src)) cat = 'whatsapp';
        else if (/facebook|^fb/.test(src)) cat = 'facebook';
        else if (/youtube/.test(src)) cat = 'youtube';
        else if (/google/.test(src)) cat = 'google';
        else cat = 'campaign';
      } else if (host && host !== location.hostname) {
        if (/chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google|copilot\.microsoft/.test(host)) cat = 'ai_assistant';
        else if (/(^|\.)google\./.test(host)) cat = 'google';
        else if (/bing\.|duckduckgo\.|yahoo\.|ecosia\./.test(host)) cat = 'other_search';
        else if (/instagram\./.test(host)) cat = 'instagram';
        else if (/facebook\.|(^|\.)fb\./.test(host)) cat = 'facebook';
        else if (/youtube\./.test(host)) cat = 'youtube';
        else if (/whatsapp\./.test(host)) cat = 'whatsapp';
        else cat = 'referral';
      }
      sessionStorage.setItem('hw_ref', cat);
      return cat;
    } catch (e) {
      return 'unknown';
    }
  }

  var REF = referralCategory();
  var OFF = analyticsOff();

  function track(name, detail) {
    if (OFF) return;
    try {
      if (EVENTS_URL && navigator.sendBeacon) {
        var payload = { e: name, g: GROUP, r: REF };
        if (detail && detail.reason) payload.x = String(detail.reason).slice(0, 24);
        navigator.sendBeacon(EVENTS_URL, new Blob([JSON.stringify(payload)], { type: 'text/plain' }));
      }
    } catch (e) { /* ignore */ }
    try {
      if (typeof window.gtag === 'function') {
        var params = { page_group: GROUP, referral_category: REF };
        if (detail && detail.reason) params.reason = String(detail.reason).slice(0, 24);
        window.gtag('event', name, params);
      }
    } catch (e) { /* ignore */ }
  }
  window.hwTrack = track;

  doc.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-event]') : null;
    if (el) track(el.getAttribute('data-event'));
  });

  /* Google Analytics 4: queued now, script loaded only after the visitor interacts (or after idle). */
  if (GA_ID && !OFF) {
    // Analytics must never break the page: if anything here throws (a blocker extension stubbing gtag or
    // dataLayer, an old browser), the rest of the site (menu, map, opt-out control, enquiry form) still works.
    try {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      // GA's automatic tracking reads the real address bar (its site search picks up ?q=, ?s=, ?search=…), not the
      // cleaned page_location below. The site has no search, so before GA loads, every query parameter the site does
      // not use is removed: only campaign tags and the enquiry topic stay.
      try {
        var params = new URLSearchParams(location.search);
        var kept = new URLSearchParams();
        params.forEach(function (v, k) { if (/^(utm_(source|medium|campaign|id)|topic)$/.test(k)) kept.append(k, v); });
        if (kept.toString() !== params.toString()) {
          history.replaceState(history.state, '', location.pathname + (kept.toString() ? '?' + kept.toString() : '') + location.hash);
        }
      } catch (e) { /* ignore */ }
      var path = body.getAttribute('data-analytics-path') || location.pathname;
      var utm = [];
      try {
        // Campaign tags only. utm_term / utm_content can carry search keywords (often a health concern), so they are dropped.
        new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_(source|medium|campaign|id)$/.test(k)) utm.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); });
      } catch (e) { /* ignore */ }
      var prev = null;
      try {
        prev = sessionStorage.getItem('hw_prev_path');
        sessionStorage.setItem('hw_prev_path', path);
      } catch (e) { /* ignore */ }
      var sameSiteReferrer = doc.referrer && doc.referrer.indexOf(location.origin) === 0;
      // External referrers are reduced to their origin: no paths or query strings from other sites.
      var externalOrigin;
      try { externalOrigin = doc.referrer && !sameSiteReferrer ? new URL(doc.referrer).origin + '/' : undefined; } catch (e) { externalOrigin = undefined; }
      // Advertising storage and signals stay denied; only aggregate analytics is allowed.
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'granted',
      });
      window.gtag('set', 'ads_data_redaction', true);
      window.gtag('js', new Date());
      window.gtag('config', GA_ID, {
        page_location: location.origin + path + (utm.length ? '?' + utm.join('&') : ''),
        page_title: body.getAttribute('data-analytics-title') || doc.title,
        page_referrer: sameSiteReferrer ? location.origin + (prev || '/') : externalOrigin,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });

      var gaLoaded = false;
      var loadGA = function () {
        if (gaLoaded) return;
        gaLoaded = true;
        ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (t) { window.removeEventListener(t, loadGA, true); });
        var s = doc.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
        doc.head.appendChild(s);
      };
      ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (t) { window.addEventListener(t, loadGA, { capture: true, passive: true, once: true }); });
      window.addEventListener('load', function () {
        setTimeout(function () {
          if ('requestIdleCallback' in window) window.requestIdleCallback(loadGA, { timeout: 2000 });
          else loadGA();
        }, 6000);
      });
    } catch (e) { /* ignore */ }
  }

  /* Analytics opt-out control (privacy page). */
  doc.querySelectorAll('[data-analytics-toggle]').forEach(function (btn) {
    var out = doc.querySelector('[data-analytics-state]');
    var render = function () {
      var off = analyticsOff();
      btn.textContent = off ? 'Turn analytics back on for this browser' : 'Turn off analytics for this browser';
      if (out) out.textContent = off ? 'Analytics is off for this browser.' : 'Analytics is on for this browser.';
    };
    btn.addEventListener('click', function () {
      try {
        if (localStorage.getItem('hw_analytics_off') === '1') localStorage.removeItem('hw_analytics_off');
        else localStorage.setItem('hw_analytics_off', '1');
      } catch (e) { /* ignore */ }
      render();
    });
    render();
  });

  /* ------------------------------------------------------------------ */
  /* Navigation                                                          */
  /* ------------------------------------------------------------------ */

  var toggle = doc.querySelector('.menu-toggle');
  var nav = doc.getElementById('site-nav');
  var outside = [doc.getElementById('main'), doc.querySelector('.site-footer'), doc.querySelector('[data-action-bar]')];

  function setMenu(open, returnFocus) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    var label = toggle.querySelector('span');
    if (label) label.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    body.classList.toggle('nav-open', open);
    outside.forEach(function (el) { if (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); } });
    if (open) {
      var first = nav.querySelector('a, button');
      if (first) first.focus();
    } else if (returnFocus) {
      toggle.focus();
    }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true', false);
    });
    nav.addEventListener('click', function (e) {
      if (!mqDesktop.matches && e.target.closest && e.target.closest('a')) setMenu(false, false);
    });
    var onChange = function () { if (mqDesktop.matches) setMenu(false, false); };
    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', onChange);
    else if (mqDesktop.addListener) mqDesktop.addListener(onChange);
  }

  var subToggles = doc.querySelectorAll('.site-nav__sub-toggle');
  function closeSubs(except) {
    subToggles.forEach(function (btn) {
      if (btn === except) return;
      btn.setAttribute('aria-expanded', 'false');
      var panel = doc.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.classList.remove('is-open');
    });
  }
  subToggles.forEach(function (btn) {
    var panel = doc.getElementById(btn.getAttribute('aria-controls'));
    var item = btn.closest('.site-nav__item');
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      closeSubs(btn);
      btn.setAttribute('aria-expanded', String(open));
      if (panel) panel.classList.toggle('is-open', open);
    });
    if (item) {
      item.addEventListener('focusout', function (e) {
        if (mqDesktop.matches && e.relatedTarget && !item.contains(e.relatedTarget)) {
          btn.setAttribute('aria-expanded', 'false');
          if (panel) panel.classList.remove('is-open');
        }
      });
    }
  });

  doc.addEventListener('click', function (e) {
    if (mqDesktop.matches && !(e.target.closest && e.target.closest('.site-nav__item--has-sub'))) closeSubs(null);
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openSub = doc.querySelector('.site-nav__sub-toggle[aria-expanded="true"]');
    if (openSub && mqDesktop.matches) {
      closeSubs(null);
      openSub.focus();
      return;
    }
    if (toggle && toggle.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });

  /* Header shadow once the page scrolls. */
  var header = doc.querySelector('[data-header]');
  var ticking = false;
  function onScroll() {
    if (ticking || !header) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hide the quick-action bar while a form field has focus (keeps it clear of the on-screen keyboard). */
  var bar = doc.querySelector('[data-action-bar]');
  if (bar) {
    var isField = function (el) { return el && el.matches && el.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select'); };
    doc.addEventListener('focusin', function (e) { if (isField(e.target)) bar.classList.add('is-hidden'); });
    doc.addEventListener('focusout', function (e) { if (isField(e.target)) bar.classList.remove('is-hidden'); });
  }

  /* ------------------------------------------------------------------ */
  /* Map: nothing loads from Google until the visitor asks.              */
  /* ------------------------------------------------------------------ */

  doc.querySelectorAll('[data-map]').forEach(function (box) {
    var btn = box.querySelector('[data-map-load]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var frame = doc.createElement('iframe');
      frame.src = box.getAttribute('data-map-src');
      frame.title = 'Google map of the area around Har’s Wellness, Pallikaranai';
      frame.setAttribute('loading', 'lazy');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.setAttribute('allowfullscreen', '');
      var placeholder = box.querySelector('.map-embed__placeholder');
      box.appendChild(frame);
      if (placeholder) placeholder.remove();
      frame.focus();
      track('map_open');
    });
  });

  /* Move focus to the enquiry form when arriving at /contact#enquiry (screen-reader friendly). */
  function focusHash() {
    if (location.hash === '#enquiry') {
      var h = doc.getElementById('enquiry-title');
      if (h) h.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', focusHash);
  focusHash();
})();
