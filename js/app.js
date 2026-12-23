/* =====================================================================
   VERTEX GROUP OF EDUCATION — site behaviour (all pages)
   Libraries (optional, loaded from jsDelivr): GSAP 3.15 + ScrollTrigger, Lenis 1.3.
   If they fail to load, every page still works: content is visible, forms work,
   and the signature scroll effects fall back to static layouts.
   ===================================================================== */
(() => {
  'use strict';

  /* ------------------------------ CONFIG ------------------------------ */
  const CONFIG = {
    // Confirm this is the real business WhatsApp number (carried over from the old site).
    whatsappNumber: '919876543210',
    // Set to a JSON-accepting endpoint (Formspree, Apps Script, your API) to actually receive leads.
    formEndpoint: '',
    storageKey: 'vertex_student_details_v2'
  };

  const V = window.VERTEX;
  const html = document.documentElement;
  const PAGE = document.body.dataset.page;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (!hasGSAP) html.classList.add('no-gsap');
  if (reduceMotion) html.classList.add('reduced');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const fld = (form, k) => form.elements.namedItem(k);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const uniByCode = Object.fromEntries(V.UNIVERSITIES.map((u) => [u.code, u]));
  const CAT_SHORT = Object.fromEntries(V.DISCIPLINES.map((d) => [d.key, d.short]));

  const store = {
    get() { try { return JSON.parse(sessionStorage.getItem(CONFIG.storageKey)) || null; } catch { return null; } },
    set(v) { try { sessionStorage.setItem(CONFIG.storageKey, JSON.stringify({ ...(this.get() || {}), ...v })); } catch { /* unavailable */ } }
  };
  const whatsappLink = (text) => `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
  const DEFAULT_WA = 'Hello Vertex Group of Education, I would like free admission counselling for Jaipur universities.';

  /* ------------------------- Smooth scroll ------------------------- */
  let lenis = null;
  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis && !reduceMotion) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, anchors: { offset: -80 } });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }
  const lockScroll = (on) => {
    document.body.classList.toggle('is-locked', on);
    if (lenis) (on ? lenis.stop() : lenis.start());
  };

  /* ------------------------------ Toast ------------------------------ */
  let toastTimer;
  function showToast(title, msg) {
    const t = $('#toast');
    $('#toast-title').textContent = title;
    $('#toast-msg').textContent = msg;
    t.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-visible'), 5500);
  }

  /* ------------------------------ Forms ------------------------------ */
  const RULES = {
    name: [(v) => v.length >= 2, 'Please enter your full name (at least 2 characters).'],
    phone: [(v) => /^[6-9]\d{9}$/.test(v.replace(/\s+/g, '')), 'Enter a valid 10-digit Indian mobile number starting with 6–9.'],
    email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), 'Please enter a valid email address, e.g. name@gmail.com.'],
    city: [(v) => v.length >= 2, 'Please enter your city and state.'],
    course: [(v) => v.length >= 2, 'Please enter your desired course.'],
    university: [(v) => v !== '', 'Please select your preferred university.']
  };
  const FIELDS = ['name', 'phone', 'city', 'course', 'university'];
  const GATE_FIELDS = ['name', 'phone', 'email', 'city', 'course', 'university'];

  function validateInput(input) {
    const rule = RULES[input.name];
    if (!rule) return true;
    const ok = rule[0](input.value.trim());
    const field = input.closest('.field');
    const err = document.getElementById(input.getAttribute('aria-describedby'));
    field.classList.remove('is-invalid');
    if (!ok) { void field.offsetWidth; field.classList.add('is-invalid'); }
    field.classList.toggle('is-valid', ok && input.value.trim() !== '');
    input.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : rule[1];
    return ok;
  }
  function wireValidation(form) {
    const phone = fld(form, 'phone');
    phone.addEventListener('input', () => { phone.value = phone.value.replace(/\D/g, '').slice(0, 10); });
    $$('input, select', form).forEach((el) => {
      el.addEventListener('blur', () => { if (el.value.trim()) validateInput(el); });
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (el.closest('.field').classList.contains('is-invalid')) validateInput(el);
      });
    });
  }
  function readForm(form, keys = FIELDS) {
    const inputs = keys.map((k) => fld(form, k));
    const results = inputs.map(validateInput);
    if (results.includes(false)) { inputs[results.indexOf(false)].focus(); return null; }
    const out = {};
    keys.forEach((k) => {
      const v = fld(form, k).value.trim();
      out[k] = k === 'phone' ? v.replace(/\s+/g, '') : k === 'email' ? v.toLowerCase() : v;
    });
    return out;
  }
  function prefill(form, data) {
    if (!data) return;
    FIELDS.forEach((k) => { const el = fld(form, k); if (data[k] && el && !el.value) el.value = data[k]; });
  }
  function clearErrors(form) {
    $$('.field', form).forEach((f) => f.classList.remove('is-invalid', 'is-valid'));
    $$('.field__error', form).forEach((e) => { e.textContent = ''; });
  }
  async function sendLead(data, source) {
    if (!CONFIG.formEndpoint) return false;
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, source, page: location.pathname, submittedAt: new Date().toISOString() })
      });
      return res.ok;
    } catch { return false; }
  }
  const leadMessage = (d, source) => [
    'Hello Vertex Group of Education, I would like free admission counselling.', '',
    `Name: ${d.name}`, `Mobile / WhatsApp: +91 ${d.phone}`, ...(d.email ? [`Email: ${d.email}`] : []), `City / State: ${d.city}`,
    `Desired course: ${d.course}`, `Preferred university: ${d.university}`, '', `(Sent from the website — ${source})`
  ].join('\n');

  function resetCard(card) {
    $('[data-state="form"]', card).hidden = false;
    const s = $('[data-state="success"]', card);
    s.hidden = true; s.innerHTML = '';
  }
  function showSuccess(card, data, sent, source) {
    const first = data.name.split(/\s+/)[0];
    const s = $('[data-state="success"]', card);
    const mark = `<svg class="form-success__mark" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="40"/><path d="M27 43l10 10 20-22"/></svg>`;
    const summary = `<dl class="form-success__summary"><dt>Course</dt><dd>${esc(data.course)}</dd><dt>Preferred university</dt><dd>${esc(data.university)}</dd><dt>Contact</dt><dd>+91 ${esc(data.phone)} · ${esc(data.city)}</dd></dl>`;
    s.innerHTML = sent
      ? `${mark}<h3 tabindex="-1">Thank you, ${esc(first)}.</h3><p>Your counselling request has been received. A Vertex counsellor will contact you on +91 ${esc(data.phone)}.</p>${summary}<div class="form-success__actions"><button type="button" class="text-btn" data-edit>Submit another request</button></div>`
      : `${mark}<h3 tabindex="-1">Almost there, ${esc(first)}.</h3><p>We've prepared your request in WhatsApp. <strong>Press send in WhatsApp</strong> to share it with a Vertex counsellor.</p>${summary}
         <div class="form-success__actions"><a class="btn btn--gold" href="${whatsappLink(leadMessage(data, source))}" target="_blank" rel="noopener noreferrer">${icon('whatsapp')}<span>Open WhatsApp</span></a><a class="btn btn--outline" href="tel:+${CONFIG.whatsappNumber}">${icon('phone')}<span>Call instead</span></a></div>
         <p style="margin-top:1rem"><button type="button" class="text-btn" data-edit>Edit my details</button></p>`;
    $('[data-state="form"]', card).hidden = true;
    s.hidden = false;
    $('h3', s).focus({ preventScroll: true });
    $('[data-edit]', s).addEventListener('click', () => { resetCard(card); $('input', card).focus(); });
  }
  function setupInquiryForms() {
    $$('.inquiry-form').forEach((form) => {
      const card = form.closest('[data-form-card]');
      const source = form.dataset.source || 'Website';
      wireValidation(form);
      prefill(form, store.get());
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = readForm(form);
        if (!data) return;
        store.set(data);
        const known = store.get();
        if (known && known.email) data.email = known.email;
        $$('.inquiry-form').forEach((f) => { if (f !== form) prefill(f, data); });
        if (window.VERTEX_FIREBASE && window.VERTEX_FIREBASE.apiKey) {
          import('./firebase-auth.js').then((fbm) => { fbm.init(window.VERTEX_FIREBASE); fbm.onUser((u) => { if (u) fbm.saveLead(data, { source, page: location.pathname }).catch(() => {}); }); }).catch(() => {});
        }
        if (CONFIG.formEndpoint) {
          const btn = $('button[type="submit"]', form);
          btn.classList.add('is-loading');
          const ok = await sendLead(data, source);
          btn.classList.remove('is-loading');
          showSuccess(card, data, ok, source);
          if (!ok) showToast('Could not send online', 'Please send your request through WhatsApp or call us.');
          return;
        }
        window.open(whatsappLink(leadMessage(data, source)), '_blank', 'noopener');
        showSuccess(card, data, false, source);
      });
    });
  }

  /* ------------------------------ Modal ------------------------------ */
  const modal = $('#booking-modal');
  const modalPanel = modal && $('.modal__panel', modal);
  let lastFocus = null;
  function openModal({ university = '', course = '', title = 'Book Free Counselling' } = {}) {
    lastFocus = document.activeElement;
    resetCard(modalPanel);
    const form = $('#modal-inquiry-form');
    form.reset(); clearErrors(form); prefill(form, store.get());
    if (university) fld(form, 'university').value = university;
    if (course) fld(form, 'course').value = course;
    $('#modal-title').textContent = title;
    modal.hidden = false;
    lockScroll(true);
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('is-open')));
    setTimeout(() => ($$('input, select', form).find((el) => !el.value) || fld(form, 'name')).focus({ preventScroll: true }), 260);
  }
  function closeModal() {
    modal.classList.remove('is-open');
    lockScroll(false);
    setTimeout(() => { modal.hidden = true; if (lastFocus) lastFocus.focus({ preventScroll: true }); }, reduceMotion ? 0 : 420);
  }

  /* ------------------------- Global clicks/keys ------------------------- */
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open-modal]');
    if (opener) {
      e.preventDefault();
      if (mobileMenu.classList.contains('is-open')) setMenu(false);
      openModal({ university: opener.dataset.openModal || '', course: opener.dataset.course || '', title: opener.dataset.modalTitle || 'Book Free Counselling' });
      return;
    }
    if (e.target.closest('[data-close-modal]')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && !modal.hidden) closeModal();
      else if (mobileMenu.classList.contains('is-open')) { setMenu(false); burger.focus(); }
    }
    if (e.key === 'Tab' && modal && !modal.hidden) {
      const f = $$('button, [href], input, select', modalPanel).filter((el) => !el.disabled && el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* --------------------------- Nav & menu --------------------------- */
  const nav = $('#nav');
  const burger = $('#burger');
  const mobileMenu = $('#mobile-menu');
  function setMenu(open) {
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    lockScroll(open);
    $$('a, button', mobileMenu).forEach((el) => { el.tabIndex = open ? 0 : -1; });
    if (open) setTimeout(() => $('a', mobileMenu).focus({ preventScroll: true }), 350);
  }
  burger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('is-open')));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  $$('a, button', mobileMenu).forEach((el) => { el.tabIndex = -1; });
  window.addEventListener('resize', () => { if (innerWidth >= 1100 && mobileMenu.classList.contains('is-open')) setMenu(false); });

  const progressBar = $('#scroll-progress-bar');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('is-scrolled', y > 24);
    progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------------------- Reveals, splits, counters ---------------------- */
  function splitWords() {
    $$('.split-reveal').forEach((h) => {
      let wi = 0;
      const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      const texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach((node) => {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const inner = document.createElement('span'); inner.style.setProperty('--wi', wi++); inner.textContent = part;
          w.appendChild(inner); frag.appendChild(w);
        });
        node.parentNode.replaceChild(frag, node);
      });
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    });
  }
  function splitChars() {
    $$('.chars').forEach((h) => {
      const label = h.textContent.replace(/\s+/g, ' ').trim();
      let ci = 0;
      const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      const texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach((node) => {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((word) => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(' ')); return; }
          const wrap = document.createElement('span'); wrap.style.whiteSpace = 'nowrap'; wrap.setAttribute('aria-hidden', 'true');
          [...word].forEach((c) => {
            const ch = document.createElement('span'); ch.className = 'ch';
            const inner = document.createElement('span'); inner.style.setProperty('--ci', ci++); inner.textContent = c;
            ch.appendChild(inner); wrap.appendChild(ch);
          });
          frag.appendChild(wrap);
        });
        node.parentNode.replaceChild(frag, node);
      });
      h.setAttribute('aria-label', label);
    });
  }
  function countUp(el) {
    const to = parseFloat(el.dataset.count);
    const from = to === 0 ? 12 : 0;
    const fmt = (n) => (el.dataset.format === 'comma' ? Math.round(n).toLocaleString('en-IN') : String(Math.round(n)));
    if (reduceMotion) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1900);
      el.textContent = fmt(from + (to - from) * (k === 1 ? 1 : 1 - Math.pow(2, -10 * k)));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(from); requestAnimationFrame(step);
  }
  function setupReveals() {
    const targets = $$('.reveal, .reveal-up, .split-reveal, .wordmark');
    if (!('IntersectionObserver' in window)) { targets.forEach((t) => t.classList.add('is-visible')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t) => io.observe(t));
    const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
    }), { threshold: 0.6 });
    $$('[data-count]').forEach((c) => cio.observe(c));
  }

  /* --------------------------- Hero entrance --------------------------- */
  let entranceDone = false;
  function startEntrance() {
    if (entranceDone) return;
    entranceDone = true;
    $$('[data-hero-media]').forEach((m) => m.classList.add('is-in'));
    $$('.chars').forEach((c) => c.classList.add('is-in'));
  }

  /* --------------------------- Cursor & magnetic --------------------------- */
  function setupCursor() {
    if (!finePointer || reduceMotion) return;
    const ring = $('.c-ring'), dot = $('.c-dot');
    if (!ring || !dot) return;
    html.classList.add('has-cursor');
    const label = $('.c-ring__label', ring);
    const LENS = 'h1, .section-title, .hero__title, .page-hero__title, .uhero__title, .ix__name-in, .kinetic__track, .wordmark__text, .stepper__count, .next-uni__name, .expand__title, .founder__quote, .lg-title';
    const SNAP = 'a, button, select, label, summary, [role="button"]';
    const SIZE = { free: 38, label: 96, lens: 124 };
    let mx = -100, my = -100, rx = -100, ry = -100, lastX = 0, lastY = 0;
    let state = 'free', snapEl = null, angle = 0, stretch = 0, press = 1, curW = 38, curH = 38, curR = 999;
    const all = [ring, dot];
    const setCls = (name, on) => all.forEach((el) => el.classList.toggle(name, on));
    const hide = (on) => setCls('is-hidden', on);
    hide(true);

    const size = (w, h, r) => {
      if (Math.abs(w - curW) > .5 || Math.abs(h - curH) > .5) { ring.style.width = w + 'px'; ring.style.height = h + 'px'; curW = w; curH = h; }
      if (r !== curR) { ring.style.borderRadius = r + 'px'; curR = r; }
    };
    const setState = (next, el = null, text = '') => {
      if (next === state && el === snapEl && text === label.textContent) return;
      ['is-snap', 'is-label', 'is-lens', 'is-text'].forEach((c) => setCls(c, false));
      if (next !== 'free') setCls('is-' + next, true);
      state = next; snapEl = el;
      label.textContent = text;
      if (next === 'free' || next === 'text') size(SIZE.free, SIZE.free, 999);
      if (next === 'label') size(SIZE.label, SIZE.label, 999);
      if (next === 'lens') size(SIZE.lens, SIZE.lens, 999);
    };

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      hide(false);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => hide(true));
    window.addEventListener('blur', () => hide(true));
    window.addEventListener('pointerdown', () => { press = 0.82; ring.classList.add('is-down'); });
    window.addEventListener('pointerup', () => { press = 1; ring.classList.remove('is-down'); });

    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest('input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]), textarea')) return setState('text');
      const lab = t.closest('[data-cursor]');
      if (lab) return setState('label', null, lab.dataset.cursor);
      const ctl = t.closest(SNAP);
      if (ctl) {
        const r = ctl.getBoundingClientRect();
        if (r.width <= 440 && r.height <= 120) return setState('snap', ctl);
      }
      if (t.closest(LENS)) return setState('lens');
      setState('free');
    });

    const loop = () => {
      let tx = mx, ty = my, rot = 0, sx = 1, sy = 1;
      if (state === 'snap' && snapEl && snapEl.isConnected) {
        const r = snapEl.getBoundingClientRect();
        const pad = 7;
        const cs = getComputedStyle(snapEl);
        const br = parseFloat(cs.borderTopLeftRadius) || 0;
        const h = r.height + pad * 2;
        size(r.width + pad * 2, h, Math.min(br + pad, h / 2));
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        tx = cx + (mx - cx) * 0.12; ty = cy + (my - cy) * 0.12;
        if (mx < r.left - 30 || mx > r.right + 30 || my < r.top - 30 || my > r.bottom + 30) setState('free');
      } else if (state === 'snap') {
        setState('free');
      }
      const k = state === 'snap' ? 0.3 : 0.2;
      rx += (tx - rx) * k; ry += (ty - ry) * k;
      if (state === 'free') {
        const vx = mx - lastX, vy = my - lastY;
        const v = Math.min(Math.hypot(vx, vy), 60);
        stretch += (v / 140 - stretch) * 0.25;
        if (v > 1) angle = Math.atan2(vy, vx) * 180 / Math.PI;
        rot = angle; sx = 1 + stretch; sy = 1 - stretch * 0.55;
      } else {
        stretch *= 0.8;
      }
      lastX = mx; lastY = my;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%) rotate(${rot}deg) scale(${sx * press}, ${sy * press})`;
      requestAnimationFrame(loop);
    };
    ring.style.width = ring.style.height = SIZE.free + 'px';
    loop();
  }
  function setupMagnetic() {
    if (!finePointer || reduceMotion) return;
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* --------------------------- Shared widgets --------------------------- */
  function setupMarquee() {
    $$('.marquee__track').forEach((track) => {
      if (reduceMotion) return;
      track.innerHTML += track.innerHTML.replace(/<span>/g, '<span aria-hidden="true">');
    });
  }
  function setupTestimonials() {
    const root = $('#t-slider'); if (!root) return;
    const slides = $$('.t-slide', root), dots = $$('.t-dot', root);
    let idx = 0, timer = null;
    const go = (n) => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => { s.classList.toggle('is-active', i === idx); s.setAttribute('aria-hidden', String(i !== idx)); });
      dots.forEach((d, i) => { d.classList.toggle('is-active', i === idx); if (i === idx) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    };
    const stop = () => clearInterval(timer);
    const play = () => { if (reduceMotion) return; stop(); timer = setInterval(() => go(idx + 1), 7000); };
    $('[data-t-prev]', root).addEventListener('click', () => { go(idx - 1); play(); });
    $('[data-t-next]', root).addEventListener('click', () => { go(idx + 1); play(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i); play(); }));
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', play);
    root.addEventListener('focusin', stop); root.addEventListener('focusout', play);
    go(0); play();
  }
  function setupFaq() {
    const items = $$('.acc-item');
    items.forEach((item) => $('.acc-trigger', item).addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      items.forEach((o) => { o.classList.remove('is-open'); $('.acc-trigger', o).setAttribute('aria-expanded', 'false'); });
      if (!open) { item.classList.add('is-open'); $('.acc-trigger', item).setAttribute('aria-expanded', 'true'); }
      if (hasGSAP) setTimeout(() => ScrollTrigger.refresh(), 600);
    }));
  }
  function setupFloatCta() {
    const cta = $('#float-cta'); const first = $('main > section');
    if (!cta || !first) return;
    let firstVisible = true, formVisible = false;
    const update = () => cta.classList.toggle('is-visible', !firstVisible && !formVisible);
    new IntersectionObserver(([e]) => { firstVisible = e.isIntersecting; update(); }, { threshold: 0.05 }).observe(first);
    const form = $('#counselling');
    if (form) new IntersectionObserver(([e]) => { formVisible = e.isIntersecting; update(); }, { threshold: 0.15 }).observe(form);
  }
  function setupBgSlider(root, slides, interval = 6000, captionEl = null) {
    if (!root) return () => {};
    root.innerHTML = slides.map((p, i) => `<img class="bg-slider__img${i === 0 ? ' is-active' : ''}" src="${p.src}" alt="" decoding="async" ${i > 1 ? 'loading="lazy"' : ''} />`).join('');
    if (reduceMotion) return () => {};
    let i = 0;
    const id = setInterval(() => {
      if (document.hidden) return;
      const imgs = $$('.bg-slider__img', root); if (imgs.length < 2) return;
      imgs[i].classList.remove('is-active'); i = (i + 1) % imgs.length;
      void imgs[i].offsetWidth; imgs[i].classList.add('is-active');
      if (captionEl) captionEl.textContent = slides[i].caption;
    }, interval);
    return () => clearInterval(id);
  }
  function setupArch() {
    const slides = $$('.arch__slide'); if (slides.length < 2 || reduceMotion) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      slides[i].classList.remove('is-active'); i = (i + 1) % slides.length;
      void slides[i].offsetWidth; slides[i].classList.add('is-active');
    }, 5200);
  }
  function setupParticles() {
    const canvas = $('#hero-particles'); if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, parts = [], running = false, raf = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: w < 700 ? 20 : 46 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .5, vx: (Math.random() - .5) * .12, vy: -(Math.random() * .22 + .05), a: Math.random() * .5 + .2, t: Math.random() * 6.28 }));
    };
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.t += .015;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = `rgba(198,161,91,${p.a * (.6 + .4 * Math.sin(p.t))})`; ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    resize(); addEventListener('resize', resize);
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !running) { running = true; frame(); } else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); } }).observe(canvas);
  }

  /* --------------------------- Compare + programs --------------------------- */
  function setupCompare() {
    const a = $('#cmp-a'), b = $('#cmp-b'); if (!a) return;
    const opts = V.UNIVERSITIES.map((u) => `<option value="${u.code}">${esc(u.name)} (${u.short})</option>`).join('');
    a.innerHTML = opts; b.innerHTML = opts; a.value = 'VGU'; b.value = 'JECRC';
    const next = (c) => V.UNIVERSITIES[(V.UNIVERSITIES.findIndex((u) => u.code === c) + 1) % V.UNIVERSITIES.length].code;
    const render = () => {
      const A = uniByCode[a.value], B = uniByCode[b.value];
      const row = (label, f) => `<div class="cmp-row"><p class="cmp-row__label">${label}</p><div class="cmp-cell">${f(A)}</div><div class="cmp-cell" style="animation-delay:.08s">${f(B)}</div></div>`;
      const disc = (u) => `<div class="chips">${V.DISCIPLINES.map((d) => { const on = V.COURSES.some((c) => c.category === d.key && c.unis.includes(u.code)); return `<span class="chip ${on ? 'chip--on' : 'chip--off'}">${esc(d.short)}</span>`; }).join('')}</div>`;
      $('#compare-table').innerHTML =
        row('University', (u) => `<a class="cmp-cell__media" href="university-${u.slug}.html"><img src="${u.hero.src}" alt="" loading="lazy" style="${u.hero.position ? 'object-position:' + u.hero.position : ''}" /></a><p class="cmp-cell--head">${esc(u.name)}</p>`) +
        row('Location', (u) => esc(u.area)) +
        row('Established', (u) => esc(u.est)) +
        row('Recognition*', (u) => esc(u.highlights[0][1])) +
        row('Known for', (u) => esc(u.tagline)) +
        row('Popular programs', (u) => `<div class="chips">${u.programs.map((p) => `<span class="chip">${esc(p)}</span>`).join('')}</div>`) +
        row('Disciplines we counsel for', disc) +
        row('Next step', (u) => `<button type="button" class="btn btn--gold btn--sm" data-open-modal="${esc(u.value)}" data-modal-title="Get Fee Structure &amp; Apply"><span>${esc(u.short)} fee structure</span>${icon('arrow-up-right')}</button>`) +
        `<p class="cmp-row" style="font-size:.76rem;display:block">* As published by each university (checked Dec 2026). NIMS does not publish a NAAC grade we could verify.</p>`;
    };
    a.addEventListener('change', () => { if (a.value === b.value) b.value = next(a.value); render(); });
    b.addEventListener('change', () => { if (a.value === b.value) a.value = next(b.value); render(); });
    render();
  }
  function setupPrograms() {
    const grid = $('#program-grid'); if (!grid) return;
    const wrap = $('#program-filters'), ind = $('.filters__indicator', wrap);
    const render = (cat) => {
      const list = cat === 'All' ? V.COURSES : V.COURSES.filter((c) => c.category === cat);
      $('#program-count').textContent = `Showing ${list.length} program${list.length === 1 ? '' : 's'}${cat === 'All' ? '' : ` in ${CAT_SHORT[cat]}`}`;
      grid.innerHTML = list.map((c, i) => `
        <article class="program" style="--i:${i}">
          <div class="program__top"><span class="program__icon">${icon(c.icon)}</span><span class="program__dur">${esc(c.duration)}</span></div>
          <div><p class="program__cat">${esc(CAT_SHORT[c.category])}</p><h3>${esc(c.title)}</h3></div>
          <p class="program__desc">${esc(c.description)}</p>
          <div class="program__at"><p>Offered at partner campuses</p><div class="chips">${c.unis.map((u) => `<a class="chip" href="university-${u.toLowerCase()}.html" title="${esc(uniByCode[u].name)}">${u}</a>`).join('')}</div></div>
          <button type="button" class="btn btn--outline btn--sm btn--block" data-open-modal="" data-course="${esc(c.title)}" data-modal-title="Check Fees &amp; Scholarship"><span>Check Fees &amp; Scholarship</span>${icon('arrow-right')}</button>
        </article>`).join('');
      if (hasGSAP) ScrollTrigger.refresh();
    };
    const move = () => { const a = $('.filter.is-active', wrap); if (!a) return; ind.style.width = a.offsetWidth + 'px'; ind.style.height = a.offsetHeight + 'px'; ind.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`; };
    $$('.filter', wrap).forEach((btn) => btn.addEventListener('click', () => {
      $$('.filter', wrap).forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('is-active'); btn.setAttribute('aria-pressed', 'true'); move(); render(btn.dataset.category);
    }));
    render('All'); requestAnimationFrame(move); addEventListener('resize', move);
    if (document.fonts) document.fonts.ready.then(move);
  }

  /* ===================== Signature scroll scenes (GSAP) ===================== */
  function setupScenes() {
    if (!hasGSAP || reduceMotion) return;
    const mm = gsap.matchMedia();

    // Generic parallax: [data-parallax="0.1"]
    $$('[data-parallax]').forEach((el) => {
      const s = parseFloat(el.dataset.parallax) || 0.1;
      gsap.fromTo(el, { yPercent: -s * 100 }, { yPercent: s * 100, ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // Hero ribbons drift with scroll
    $$('[data-speed]').forEach((el) => {
      gsap.to(el, { y: () => innerHeight * parseFloat(el.dataset.speed) * -1, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: true } });
    });

    // HOME — arch expands into a full-bleed campus
    if (PAGE === 'home' && $('#expand')) {
      const frame = $('#expand-frame');
      const tl = gsap.timeline({ scrollTrigger: { trigger: '#expand', start: 'top top', end: '+=140%', pin: '.expand__pin', scrub: 1, anticipatePin: 1 } });
      tl.to(frame, { width: () => innerWidth, height: () => innerHeight, borderRadius: '0px 0px 0px 0px', ease: 'power2.inOut', duration: 1 })
        .to($('img', frame), { scale: 1, ease: 'power2.out', duration: 1 }, 0)
        .to('.expand__shade', { opacity: 1, duration: .45 }, .55)
        .to('#expand-copy', { opacity: 1, y: 0, marginTop: 0, duration: .45 }, .6);
    }

    // UNIVERSITIES — pinned horizontal walk-through (desktop)
    if ($('#hscroll')) {
      mm.add('(min-width: 900px)', () => {
        const track = $('#hscroll-track');
        const dist = () => track.scrollWidth - innerWidth;
        const tween = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '#hscroll', pin: '.hscroll__pin', scrub: 1, end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: (self) => { $('#hscroll-bar').style.transform = `scaleX(${self.progress})`; } }
        });
        $$('.hpanel__media img').forEach((img) => {
          gsap.fromTo(img, { xPercent: 8 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: img.closest('.hpanel'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
        });
        $$('.hpanel__body').forEach((b) => {
          gsap.from(b.children, { y: 40, opacity: 0, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: b.closest('.hpanel'), containerAnimation: tween, start: 'left 75%', toggleActions: 'play none none reverse' } });
        });
      });
    }

    // PROGRAMS — stacking cards scale back as the next arrives
    const cards = $$('.stack-card');
    cards.forEach((card, i) => {
      if (i === cards.length - 1) return;
      gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, { scale: 0.9 + i * 0.01, filter: 'brightness(0.97)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 25%', scrub: true } });
    });
    $$('.stack-card__media img').forEach((img) => gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'top 30%', scrub: true } }));

    // ABOUT — gold path draws itself
    const path = $('#promise-path');
    if (path) {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '#promise', start: 'top 70%', end: 'bottom 70%', scrub: true } });
      $$('.promise__dot').forEach((d) => gsap.from(d, { scale: 0, ease: 'back.out(2)', duration: .7, scrollTrigger: { trigger: d, start: 'top 75%' } }));
    }

    // ADMISSIONS — pinned stepper (desktop)
    if ($('#stepper')) {
      mm.add('(min-width: 960px)', () => {
        const panels = $$('.step-panel'), items = $$('.stepper__list li');
        let cur = -1;
        const set = (i) => {
          if (i === cur) return; cur = i;
          panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
          items.forEach((p, k) => p.classList.toggle('is-active', k === i));
          $('#stepper-num').textContent = String(i + 1).padStart(2, '0');
          $('#stepper-bar').style.transform = `scaleX(${(i + 1) / panels.length})`;
        };
        ScrollTrigger.create({
          trigger: '#stepper', pin: '.stepper__pin', start: 'top top', end: '+=' + panels.length * 70 + '%', anticipatePin: 1,
          snap: { snapTo: 1 / (panels.length - 1), duration: { min: .2, max: .6 }, ease: 'power2.inOut' },
          onUpdate: (self) => set(Math.min(panels.length - 1, Math.round(self.progress * (panels.length - 1))))
        });
        set(0);
        return () => panels.forEach((p) => p.classList.add('is-active'));
      });
    }

    // Universal: images inside section media gently zoom out on entry
    $$('.tile__media img, .jaipur__item img, .gallery-strip__item img').forEach((img) => {
      gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'center center', scrub: true } });
    });

    addEventListener('load', () => ScrollTrigger.refresh());
  }

  // University detail: image column follows the active text block (works without GSAP)
  function setupSplit() {
    const imgs = $$('.split__img'); if (!imgs.length) return;
    const n = $('#split-n');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = parseInt(e.target.dataset.media, 10) || 0;
      imgs.forEach((im, k) => im.classList.toggle('is-active', k === i));
      if (n) n.textContent = String(i + 1).padStart(2, '0');
    }), { rootMargin: '-45% 0px -45% 0px' });
    $$('.split__block').forEach((b) => io.observe(b));
    // drag-to-scroll gallery
    const track = $('.gallery-strip__track');
    if (track && finePointer) {
      let down = false, sx = 0, sl = 0;
      track.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sl = track.scrollLeft; track.setPointerCapture(e.pointerId); });
      track.addEventListener('pointermove', (e) => { if (down) track.scrollLeft = sl - (e.clientX - sx); });
      track.addEventListener('pointerup', () => { down = false; });
    }
  }

  /* ======================= Admission gate + intro ======================= */
  const gateField = (k, label, type, ac, extra = '') => `
            <div class="field lg-field" style="--f:${['name', 'phone', 'email', 'city', 'course', 'university'].indexOf(k)}">
              ${k === 'university'
                ? `<div class="select-wrap"><select id="gate-university" name="university" required aria-describedby="gate-university-err"><option value=""></option>${V.UNIVERSITY_OPTIONS.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select></div>`
                : `${k === 'phone' ? '<span class="lg-prefix" aria-hidden="true">+91</span>' : ''}<input type="${type}" id="gate-${k}" name="${k}" autocomplete="${ac}" placeholder=" " required aria-describedby="gate-${k}-err" ${extra} />`}
              <label for="gate-${k}">${label} <span aria-hidden="true">*</span></label>
              <span class="lg-line" aria-hidden="true"></span>
              <span class="lg-tick" aria-hidden="true">${icon('check')}</span>
              <p class="field__error" id="gate-${k}-err" role="alert"></p>
            </div>`;

  const gateHTML = () => `
  <div class="gate gate--v2" id="admission-gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
    <div class="lg-bg" aria-hidden="true">
      <div class="lg-orb lg-orb--a"></div><div class="lg-orb lg-orb--b"></div>
      <svg class="lg-ribbon" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <path d="M-50 760C260 690 430 520 720 470S1180 330 1500 120" stroke="#C6A15B" stroke-width="1.5" fill="none" class="gold-line"/>
        <path d="M-50 820C300 760 480 610 780 560S1220 420 1500 230" stroke="rgba(16,43,48,.12)" stroke-width="1" fill="none" class="gold-line gold-line--slow"/>
        <path d="M-60 900C260 820 520 700 820 660S1260 560 1500 420V900Z" fill="rgba(220,229,223,.45)"/>
      </svg>
    </div>
    <div class="lg-scroll">
      <div class="lg-layout">
        <aside class="lg-visual" aria-hidden="true">
          <div class="lg-arch">
            <div class="bg-slider" id="gate-slider"></div>
            <div class="lg-arch__shade"></div>
            <p class="lg-caption"><span class="pulse-dot"></span><span id="gate-caption">${V.SLIDES[0].caption}</span></p>
          </div>
          <div class="lg-arch-outline"></div>
          <div class="lg-seal">
            <svg viewBox="0 0 200 200"><defs><path id="lg-circle" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs><text><textPath href="#lg-circle">ADMISSIONS 2026–27 · STUDENT PORTAL · JAIPUR ·</textPath></text></svg>
            <span class="logo-crop logo-crop--emblem"><img src="assets/vertex-logo-original.jpeg" alt="" width="1254" height="1254" /></span>
          </div>
          <ul class="lg-chips">
            <li style="--c:0">${icon('award')}Scholarships up to 100%*</li>
            <li style="--c:1">${icon('landmark')}5 premier Jaipur campuses</li>
            <li style="--c:2">${icon('wallet')}Zero consultancy fees</li>
          </ul>
        </aside>

        <div class="lg-card">
          <div class="lg-head">
            <span class="logo-crop logo-crop--full lg-logo"><img src="assets/vertex-logo-original.jpeg" alt="Vertex Group of Education" width="1254" height="1254" /></span>
            <p class="eyebrow-pill"><span class="pulse-dot" aria-hidden="true"></span>Student Login <span class="eyebrow-pill__sep">·</span> 2026–27</p>
            <h1 class="lg-title" id="gate-title"><span class="lg-word">Unlock</span> <span class="lg-word">your</span> <span class="lg-word"><em>future</em></span> <span class="lg-word">portal.</span></h1>
            <p class="lg-lead">30 seconds to see fee structures, eligible scholarships and priority counselling across our 11+ partner campuses.</p>
          </div>
          <div class="lg-progress" aria-live="polite">
            <div class="lg-progress__bar"><span id="lg-bar"></span></div>
            <p><b id="lg-count">0</b> of 6 details complete</p>
          </div>
          <div class="lg-google" id="lg-google" hidden>
            <button type="button" class="lg-gbtn" id="gate-google">
              <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
              <span>Continue with Google</span>
            </button>
            <p class="lg-gnote">Step 1 · Verify your email instantly — free and secure. We only read your name and email.</p>
            <div class="lg-gdone" id="lg-gdone" hidden>
              <span class="lg-gdone__tick" aria-hidden="true">${icon('check')}</span>
              <span>Email verified · <b id="lg-gemail"></b></span>
              <button type="button" class="text-btn" id="gate-gswitch">Use another account</button>
            </div>
            <p class="field__error" id="gate-google-err" role="alert"></p>
          </div>
          <form class="gate-form" id="gate-form" novalidate>
            <div class="form-grid lg-grid">
              ${gateField('name', 'Full name', 'text', 'name')}
              ${gateField('phone', 'Mobile / WhatsApp', 'tel', 'tel-national', 'inputmode="numeric" maxlength="10"')}
              ${gateField('email', 'Email address', 'email', 'email', 'inputmode="email" spellcheck="false" autocapitalize="off"')}
              ${gateField('city', 'City / State', 'text', 'address-level2')}
              ${gateField('course', 'Desired course', 'text', 'off', 'list="course-suggestions"')}
              ${gateField('university', 'Target university', '', '')}
            </div>
            <button type="submit" class="btn btn--teal btn--block btn--lg lg-submit"><span>Unlock Full Portal</span>${icon('arrow-right')}</button>
            <ul class="gate__trust"><li>${icon('shield')}100% Free Counselling</li><li>${icon('check')}Private &amp; secure</li><li>${icon('award')}Direct University Tie-Ups</li></ul>
            <p class="lg-note">*Scholarship eligibility depends on each university's criteria. Your details are only used to contact you about admissions.</p>
            <p class="field__error lg-save-err" id="gate-save-err" role="alert"></p>
          </form>

        </div>
      </div>
    </div>
  </div>`;

  function lockSite(except) {
    $$('body > *').forEach((el) => {
      if (except.includes(el) || el.matches('script, .toast, svg[aria-hidden="true"], .c-ring, .c-dot')) return;
      el.setAttribute('inert', ''); el.dataset.gateInert = '';
    });
    lockScroll(true);
  }
  function unlockSite() {
    $$('[data-gate-inert]').forEach((el) => { el.removeAttribute('inert'); delete el.dataset.gateInert; });
    lockScroll(false);
    html.classList.remove('gate-locked'); html.classList.add('gate-open');
  }

  function setupGate() {
    const saved = store.get();
    if (saved && saved.unlocked) return false;
    document.body.insertAdjacentHTML('afterbegin', gateHTML());
    const gate = $('#admission-gate');
    lockSite([gate]);
    const stopSlider = setupBgSlider($('#gate-slider'), V.SLIDES, 5000, $('#gate-caption'));
    const form = $('#gate-form');
    wireValidation(form);
    const bar = $('#lg-bar'), count = $('#lg-count');
    const sel = fld(form, 'university');
    const refresh = () => {
      const done = GATE_FIELDS.filter((k) => RULES[k][0](fld(form, k).value.trim())).length;
      count.textContent = done;
      bar.style.transform = `scaleX(${done / GATE_FIELDS.length})`;
      GATE_FIELDS.forEach((k) => fld(form, k).closest('.field').classList.toggle('is-done', RULES[k][0](fld(form, k).value.trim())));
      sel.closest('.field').classList.toggle('is-filled', !!sel.value);
      form.classList.toggle('is-complete', done === GATE_FIELDS.length);
    };
    form.addEventListener('input', refresh);
    form.addEventListener('change', refresh);
    sel.addEventListener('focus', () => sel.closest('.field').classList.add('is-focus'));
    sel.addEventListener('blur', () => sel.closest('.field').classList.remove('is-focus'));
    refresh();
    setTimeout(() => form.classList.add('lg-ready'), 2400);
    setTimeout(() => fld(form, 'name').focus({ preventScroll: true }), 1100);
    /* ---------- Firebase (free: Google email verification + Firestore leads) ---------- */
    const FB = window.VERTEX_FIREBASE || {};
    const fbOn = !!(FB.apiKey && FB.projectId);
    let fb = null, gUser = null;
    const emailInput = fld(form, 'email');
    const gErr = $('#gate-google-err');
    const setGoogleUser = (u) => {
      gUser = u && u.emailVerified ? u : null;
      $('#gate-google').hidden = !!gUser;
      $('.lg-gnote').hidden = !!gUser;
      $('#lg-gdone').hidden = !gUser;
      if (gUser) {
        $('#lg-gemail').textContent = gUser.email;
        emailInput.value = gUser.email;
        emailInput.readOnly = true;
        const nm = fld(form, 'name');
        if (!nm.value && gUser.displayName) nm.value = gUser.displayName;
        gErr.textContent = '';
      } else if (fbOn) {
        emailInput.value = ''; emailInput.readOnly = true;
      }
      validateInput(emailInput);
      clearErrorIfEmpty(emailInput);
      refresh();
    };
    const clearErrorIfEmpty = (el) => { if (!el.value) { el.closest('.field').classList.remove('is-invalid'); const er = document.getElementById(el.getAttribute('aria-describedby')); if (er) er.textContent = ''; } };
    if (fbOn) {
      $('#lg-google').hidden = false;
      emailInput.readOnly = true;
      emailInput.closest('.field').classList.add('is-locked');
      emailInput.closest('.field').querySelector('label').innerHTML = 'Verified email <span aria-hidden="true">*</span>';
      import('./firebase-auth.js').then(async (mod) => {
        fb = mod; fb.init(FB);
        fb.onUser(setGoogleUser);
        await fb.completeRedirect();
      }).catch(() => { gErr.textContent = 'Could not load secure sign-in. Please check your connection and reload.'; });
      $('#gate-google').addEventListener('click', async () => {
        if (!fb) return;
        gErr.textContent = '';
        try { const u = await fb.signInGoogle(); if (u) setGoogleUser(u); } catch (err) { gErr.textContent = fb.explain(err); }
      });
      $('#gate-gswitch').addEventListener('click', async () => { if (fb) { await fb.logout(); setGoogleUser(null); } });
    } else {
      console.info('[Vertex] Firebase not configured (js/firebase-config.js) — login runs without verification.');
    }

    const finish = async (data, verified) => {
      let sent = false;
      if (fb && gUser) {
        try { sent = await fb.saveLead(data, { source: 'Admission gate', page: location.pathname }); }
        catch (err) {
          const se = $('#gate-save-err');
          se.innerHTML = esc(fb.explain(err)) + ' <button type="button" class="text-btn" id="gate-continue">Continue anyway</button>';
          $('#gate-continue').addEventListener('click', () => go(data, false), { once: true });
          return;
        }
      } else {
        sent = await sendLead(data, 'Admission gate');
      }
      go(data, sent, verified);
    };
    const go = (data, sent, verified = {}) => {
      store.set({ ...data, unlocked: true, unlockedAt: new Date().toISOString(), sentToBackend: sent, ...verified });
      $$('.inquiry-form').forEach((f) => prefill(f, data));
      stopSlider();
      window.scrollTo(0, 0);
      playIntro(data, () => { gate.remove(); });
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      $('#gate-save-err').textContent = '';
      if (fbOn && !gUser) {
        gErr.textContent = 'Please verify your email with “Continue with Google” first.';
        $('#gate-google').focus();
        $('#gate-google').classList.remove('is-nudge'); void $('#gate-google').offsetWidth; $('#gate-google').classList.add('is-nudge');
        return;
      }
      const data = readForm(form, GATE_FIELDS); if (!data) return;
      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      try {
        await finish(data, fbOn ? { emailVerified: true } : {});
      } catch (err) {
        $('#gate-save-err').textContent = fb ? fb.explain(err) : 'Something went wrong. Please try again.';
      } finally {
        btn.classList.remove('is-loading');
      }
    });
    return true;
  }

  // Brand reveal reel → logo lands in the nav (top-left)
  function playIntro(data, onCovered) {
    const first = esc(data.name.split(/\s+/)[0]);
    const crop = (cls) => `<span class="logo-crop ${cls}"><img src="assets/vertex-logo-original.jpeg" alt="" width="1254" height="1254" /></span>`;
    const labels = (l, t, s, r) => `<div class="intro__labels"><p>${l}</p><p class="intro__title"><small>${s}</small>${t}</p><p>${r}</p></div>`;
    document.body.insertAdjacentHTML('beforeend', `
    <div class="intro" id="intro" role="status" aria-live="polite" aria-label="Welcome to Vertex Group of Education">
      <section class="intro__panel intro__panel--1">
        ${labels('The mark embeds the symbols<br/>of knowledge and growth.', 'The Mark', 'Vertex', 'Every line points upward —<br/>towards a student\'s summit.')}
        <div class="intro__construct">
          <div class="intro__grid"></div>
          ${crop('logo-crop--emblem')}
          <span class="intro__node" style="left:58%;top:6%"></span><span class="intro__tag" style="left:64%;top:2%">Achievement</span>
          <span class="intro__node" style="left:12%;top:16%"></span><span class="intro__tag" style="left:-6%;top:5%">Ambition</span>
          <span class="intro__node" style="left:88%;top:18%"></span><span class="intro__tag" style="left:86%;top:28%">Guidance</span>
          <span class="intro__node" style="left:16%;top:86%"></span><span class="intro__tag" style="left:-8%;top:96%">Knowledge</span>
        </div>
      </section>
      <section class="intro__panel intro__panel--2">
        ${labels('A logotype rooted in<br/>Jaipur\'s academic tradition.', 'Logotype', 'Vertex', 'Balanced proportions convey<br/>clarity and trust.')}
        <div class="intro__word"><span class="intro__year">20</span>${crop('logo-crop--full')}<span class="intro__year">26</span></div>
      </section>
      <section class="intro__panel intro__panel--3">
        ${labels('A seal for every promise<br/>we make to families.', 'The Seal', 'Vertex', 'The circle unites tradition,<br/>ambition and identity.')}
        <div class="intro__badge">
          <svg viewBox="0 0 440 440" aria-hidden="true"><defs><path id="intro-circle" d="M220,220 m-178,0 a178,178 0 1,1 356,0 a178,178 0 1,1 -356,0"/></defs><text><textPath href="#intro-circle">VERTEX GROUP OF EDUCATION · JAIPUR · ADMISSIONS 2026–27 ·</textPath></text></svg>
          <div class="intro__badge-core">${crop('logo-crop--emblem')}</div>
        </div>
      </section>
      <section class="intro__panel intro__panel--4">
        <img class="intro__photo" src="assets/campus/sgvu-main.jpg" alt="" />
        ${labels('On real campuses,<br/>across Jaipur.', 'In Place', 'Vertex', 'Five partner universities.<br/>One trusted guide.')}
        <div class="intro__plaque">${crop('logo-crop--full')}</div>
      </section>
      <section class="intro__panel intro__panel--5">
        <div class="intro__final">
          ${crop('logo-crop--emblem intro__emblem')}
          <p class="intro__welcome">Welcome, <em>${first}</em>.</p>
        </div>
      </section>
      <p class="intro__counter" aria-hidden="true"><span id="intro-count">0</span>%</p>
      <button type="button" class="intro__skip">Skip intro</button>
    </div>`);
    const intro = $('#intro');
    html.classList.add('intro-playing');
    const brand = $('#brand-mark');
    const finish = () => {
      intro.remove();
      html.classList.remove('intro-playing');
      unlockSite();
      startEntrance();
      if (hasGSAP) ScrollTrigger.refresh();
      $('#main').focus({ preventScroll: true });
      showToast(`Welcome, ${data.name.split(/\s+/)[0]}!`, 'You now have full access to universities, fee guidance and scholarships.');
    };

    if (!hasGSAP || reduceMotion) {
      // Simple, calm version
      $$('.intro__panel', intro).forEach((p) => { p.style.clipPath = 'none'; p.style.display = 'none'; });
      const last = $('.intro__panel--5', intro); last.style.display = 'grid';
      onCovered && onCovered();
      setTimeout(() => { intro.style.transition = 'opacity .5s'; intro.style.opacity = '0'; setTimeout(finish, 500); }, reduceMotion ? 900 : 1400);
      $('.intro__skip', intro).addEventListener('click', finish, { once: true });
      return;
    }

    const P = (n) => $(`.intro__panel--${n}`, intro);
    const counter = { v: 0 };
    const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
    tl.to(counter, { v: 100, duration: 6.2, ease: 'none', onUpdate: () => { $('#intro-count').textContent = Math.round(counter.v); } }, 0);
    // 1 — construction
    tl.to(P(1), { clipPath: 'inset(0 0 0 0%)', duration: .9 }, 0)
      .call(() => onCovered && onCovered(), null, .9)
      .from($('.intro__construct .logo-crop', intro), { opacity: 0, scale: .92, duration: 1, ease: 'power3.out' }, .5)
      .to($$('.intro__node', intro), { scale: 1, duration: .5, stagger: .12, ease: 'back.out(2)' }, .9)
      .to($$('.intro__tag', intro), { opacity: 1, duration: .5, stagger: .12, ease: 'power2.out' }, 1.05)
    // 2 — logotype
      .to(P(2), { clipPath: 'inset(0 0 0 0%)', duration: .9 }, 2.0)
      .from($('.intro__word .logo-crop', intro), { scale: 1.12, duration: 1.4, ease: 'power3.out' }, 2.2)
      .from($$('.intro__year', intro), { opacity: 0, x: (i) => (i ? -24 : 24), duration: .7, ease: 'power3.out' }, 2.6)
    // 3 — seal
      .to(P(3), { clipPath: 'inset(0 0 0 0%)', duration: .9 }, 3.25)
      .from($('.intro__badge', intro), { scale: .8, rotate: -40, duration: 1.2, ease: 'power3.out' }, 3.4)
    // 4 — on campus
      .to(P(4), { clipPath: 'inset(0 0 0 0%)', duration: .9 }, 4.45)
      .from($('.intro__photo', intro), { scale: 1.2, duration: 1.6, ease: 'power3.out' }, 4.5)
      .from($('.intro__plaque', intro), { y: 60, opacity: 0, duration: .9, ease: 'power3.out' }, 4.9)
    // 5 — final emblem
      .to(P(5), { clipPath: 'inset(0 0 0 0%)', duration: .9 }, 5.6)
      .from($('.intro__emblem', intro), { scale: .7, opacity: 0, duration: .9, ease: 'power3.out' }, 5.9)
      .from($('.intro__welcome', intro), { y: 20, opacity: 0, duration: .6, ease: 'power3.out' }, 6.2)
      .addLabel('fly', 7.1);

    // Fly the emblem into the nav's top-left mark, while the curtain lifts
    tl.add(() => {
      const em = $('.intro__emblem', intro);
      const a = em.getBoundingClientRect(), b = brand.getBoundingClientRect();
      gsap.set(intro, { pointerEvents: 'none' });
      $$('.intro__panel:not(.intro__panel--5)', intro).forEach((p) => (p.style.display = 'none'));
      gsap.to($('.intro__welcome', intro), { opacity: 0, y: -10, duration: .3 });
      gsap.to(['.intro__counter', '.intro__skip'].map((s) => $(s, intro)), { opacity: 0, duration: .3 });
      gsap.to(P(5), { backgroundColor: 'rgba(251,248,241,0)', duration: .9, ease: 'power2.inOut', delay: .25 });
      gsap.to(em, {
        x: b.left + b.width / 2 - (a.left + a.width / 2),
        y: b.top + b.height / 2 - (a.top + a.height / 2),
        scale: b.width / a.width,
        borderRadius: 12 * (a.width / b.width),
        boxShadow: '0 2px 10px -4px rgba(16,43,48,.12)',
        duration: 1.1, ease: 'expo.inOut',
        onComplete: finish
      });
    }, 'fly');

    $('.intro__skip', intro).addEventListener('click', () => {
      if (tl.time() < tl.labels.fly) { onCovered && onCovered(); tl.seek('fly'); }
    }, { once: true });
  }


  /* ===================== Signature layer ===================== */

  // The Index — a real campus photo floats with the cursor while you scan the list
  function setupIndex() {
    const float = $('#ix-float'); if (!float || !finePointer) return;
    const imgs = $$('img', float);
    let x = innerWidth / 2, y = innerHeight / 2, fx = x, fy = y, raf = 0, on = false, vx = 0;
    const loop = () => {
      const nx = fx + (x - fx) * 0.14, ny = fy + (y - fy) * 0.14;
      vx = nx - fx; fx = nx; fy = ny;
      float.style.transform = `translate(${fx}px, ${fy}px) translate(-50%, -50%) rotate(${Math.max(-8, Math.min(8, vx * 0.6))}deg) scale(${on ? 1 : 0.6})`;
      raf = requestAnimationFrame(loop);
    };
    $$('.ix__link').forEach((a) => {
      a.addEventListener('pointerenter', (e) => {
        const i = +a.dataset.ix;
        imgs.forEach((im, k) => im.classList.toggle('is-active', k === i));
        x = e.clientX; y = e.clientY;
        if (!on) { fx = x; fy = y; on = true; float.classList.add('is-on'); cancelAnimationFrame(raf); loop(); }
      });
    });
    $('#ix').addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    $('#ix').addEventListener('pointerleave', () => { on = false; float.classList.remove('is-on'); setTimeout(() => { if (!on) cancelAnimationFrame(raf); }, 500); });
  }

  // Find your fit — transparent scoring from the verified data in js/data.js
  function setupQuiz() {
    const card = $('#quiz'); if (!card) return;
    const qs = $$('.quiz__q', card), steps = $$('.quiz__steps li'), bar = $('#quiz-bar'), result = $('#quiz-result'), back = $('#quiz-back');
    const picks = [];
    let step = 0;
    const PRIORITY = {
      clinical: { NIMS: 3, JNU: 3 },
      tech: { JECRC: 3, VGU: 1, SGVU: 1 },
      research: { SGVU: 3, VGU: 1 },
      creative: { VGU: 3 },
      law: { VGU: 2, JNU: 2 },
      multi: { JNU: 3, VGU: 2, NIMS: 1 }
    };
    const WHY = {
      clinical: { NIMS: 'Medical college with its own teaching hospital', JNU: 'JNU Institute for Medical Sciences & JNU Hospital on campus' },
      tech: { JECRC: 'Engineering & IT focus · 1,300+ offers in 2026-27 (university-reported)', VGU: 'B.Tech alongside an innovation hub', SGVU: 'Engineering with a startup incubator' },
      research: { SGVU: 'NAAC A+ (2024) with research centres and an incubator', VGU: 'Entrepreneurship and innovation programmes' },
      creative: { VGU: 'Known for design (B.Des) and architecture' },
      law: { VGU: 'Integrated BA/BBA LL.B programmes', JNU: 'Law school with moot courts' },
      multi: { JNU: 'Multidisciplinary — medical, law, media, engineering, management', VGU: 'Design, law, agriculture, engineering, management', NIMS: 'Health sciences plus engineering and management' }
    };
    const AREA = { VGU: 'jagatpura', SGVU: 'jagatpura', JNU: 'jagatpura', JECRC: 'sitapura', NIMS: 'highway' };
    const go = (n) => {
      qs.forEach((q, k) => { q.classList.toggle('is-active', k === n); q.classList.toggle('is-left', k < n); });
      steps.forEach((s, k) => { s.classList.toggle('is-active', k === n); s.classList.toggle('is-done', k < n); });
      bar.style.transform = `scaleX(${n / 3})`;
      back.hidden = n === 0 || n > 2;
      step = n;
    };
    const score = () => {
      const [disc, prio, area] = picks;
      return V.UNIVERSITIES.map((u) => {
        const courses = V.COURSES.filter((c) => c.unis.includes(u.code) && (disc === 'any' || c.category === disc));
        const why = [];
        let s = disc === 'any' ? 2 : courses.length * 2.5;
        if (disc !== 'any' && courses.length) why.push(`${courses.length} ${CAT_SHORT[disc]} programme${courses.length > 1 ? 's' : ''} we counsel for`);
        const p = (PRIORITY[prio] || {})[u.code] || 0;
        s += p * 2;
        if (p && WHY[prio][u.code]) why.push(WHY[prio][u.code]);
        if (area !== 'any' && AREA[u.code] === area) { s += 2; why.push(u.area); }
        return { u, s, why, ok: disc === 'any' || courses.length > 0 };
      }).filter((r) => r.ok).sort((a, b) => b.s - a.s).slice(0, 3);
    };
    const show = () => {
      const res = score();
      const max = Math.max(...res.map((r) => r.s), 1);
      qs.forEach((q) => { q.classList.remove('is-active'); q.classList.add('is-left'); });
      steps.forEach((s) => { s.classList.remove('is-active'); s.classList.add('is-done'); });
      bar.style.transform = 'scaleX(1)';
      back.hidden = true;
      const top = res[0];
      result.innerHTML = res.length ? `
        <h3>Your best matches</h3>
        <p>Based on the programmes and strengths listed on this site. A counsellor will confirm fees and scholarships.</p>
        ${res.map((r, i) => `
          <a class="match${i === 0 ? ' match--top' : ''}" style="--m:${i}" href="university-${r.u.slug}.html">
            <img src="${r.u.hero.src}" alt=""${r.u.hero.position ? ` style="object-position:${r.u.hero.position}"` : ''} />
            <span><span class="match__name">${esc(r.u.name)}<span class="match__score">${Math.round((r.s / max) * 100)}% fit</span></span>
            <span class="match__why">${esc(r.why.join(' · ') || r.u.tagline)}</span></span>
          </a>`).join('')}
        <div class="quiz__actions">
          <button type="button" class="btn btn--gold magnetic" data-open-modal="${esc(top.u.value)}" data-modal-title="Get Fee Structure &amp; Apply">${icon('file')}<span>Fee structure for ${esc(top.u.short)}</span></button>
          <a class="btn btn--outline" href="universities.html#compare"><span>Compare</span>${icon('arrow-right')}</a>
          <button type="button" class="text-btn" id="quiz-restart">Start over</button>
        </div>`
        : `<h3>Let's talk it through</h3><p>None of our five Jaipur partners list that combination — we also counsel for 11+ campuses across India.</p><div class="quiz__actions"><button type="button" class="btn btn--gold" data-open-modal="Need Help Deciding">${icon('calendar')}<span>Free counselling</span></button><button type="button" class="text-btn" id="quiz-restart">Start over</button></div>`;
      result.hidden = false;
      $('#quiz-restart', result).addEventListener('click', () => {
        picks.length = 0; result.hidden = true;
        $$('.quiz__opt', card).forEach((o) => o.classList.remove('is-picked'));
        go(0);
      });
    };
    qs.forEach((q, k) => $$('.quiz__opt', q).forEach((opt) => opt.addEventListener('click', () => {
      $$('.quiz__opt', q).forEach((o) => o.classList.remove('is-picked'));
      opt.classList.add('is-picked');
      picks[k] = opt.dataset.v;
      setTimeout(() => (k < 2 ? go(k + 1) : show()), reduceMotion ? 0 : 280);
    })));
    back.addEventListener('click', () => go(Math.max(0, step - 1)));
    go(0);
  }

  // Kinetic type — drifts on its own, speeds up and leans with scroll velocity
  function setupKinetic() {
    const rows = $$('.kinetic__row'); if (!rows.length || reduceMotion) return;
    const tracks = rows.map((r) => ({ el: $('.kinetic__track', r), dir: +r.dataset.dir, x: 0 }));
    tracks.forEach((t) => { t.el.innerHTML += t.el.innerHTML; });
    let lastY = scrollY, vel = 0;
    const loop = () => {
      const dy = scrollY - lastY; lastY = scrollY;
      vel += (dy - vel) * 0.12;
      tracks.forEach((t) => {
        const w = t.el.scrollWidth / 2;
        t.x += (0.6 + Math.abs(vel) * 0.35) * t.dir;
        if (t.x <= -w) t.x += w; if (t.x > 0) t.x -= w;
        t.el.style.transform = `translate3d(${t.x}px,0,0) skewX(${Math.max(-12, Math.min(12, -vel * 0.5))}deg)`;
      });
      requestAnimationFrame(loop);
    };
    tracks.forEach((t) => { if (t.dir > 0) t.x = -t.el.scrollWidth / 2; });
    loop();
  }

  // Nav links — letters shuffle into place on hover
  function setupScramble() {
    if (reduceMotion || !finePointer) return;
    const glyphs = 'VERTXJAIPUR·✦';
    $$('.nav__links a').forEach((a) => {
      const text = a.textContent; let raf = 0;
      a.setAttribute('aria-label', text);
      a.addEventListener('pointerenter', () => {
        let f = 0; cancelAnimationFrame(raf);
        const run = () => {
          a.textContent = text.split('').map((c, i) => (c === ' ' || i < f / 2 ? c : glyphs[(Math.random() * glyphs.length) | 0])).join('');
          f++;
          if (f / 2 <= text.length) raf = requestAnimationFrame(run); else a.textContent = text;
        };
        run();
      });
    });
  }

  /* ------------------------------- Init ------------------------------- */
  splitWords();
  splitChars();
  setupReveals();
  setupMarquee();
  setupTestimonials();
  setupFaq();
  setupFloatCta();
  setupCompare();
  setupPrograms();
  setupSplit();
  setupArch();
  setupParticles();
  setupBgSlider($('#hero-slider'), V.SLIDES, 6500);
  setupInquiryForms();
  setupCursor();
  setupMagnetic();
  setupIndex();
  setupQuiz();
  setupKinetic();
  setupScramble();
  $$('[data-whatsapp]').forEach((a) => { a.href = whatsappLink(DEFAULT_WA); a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  const gated = setupGate();
  setupScenes();
  onScroll();
  if (!gated) requestAnimationFrame(() => requestAnimationFrame(startEntrance));
})();
