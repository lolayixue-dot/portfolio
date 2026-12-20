/* ============================================================
   Lola Yixué — portfolio
   Router por hash (#/inicio, #/fotografia, #/proyecto/<slug>…),
   transiciones, decoraciones flotantes, cuadrícula y hover.
   Los proyectos y textos se editan en data.js
   ============================================================ */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const body = document.body, landing = $('#landing'), view = $('#view'), main = $('#main');
  let mode = 'boot', token = 0, idleTimer = null, rerender = null, lastCols = 0, listCount = 0, viewKind = 'list', lastCat = null, current = null;

  /* ---------- Decoraciones: [imagen, x%, y%, ancho(vw), movimiento, entra desde, clase] ---------- */
  const DECOS = {
    landing: [
      ['eye-1', 9.2, 15.7, 3.1, 'drift', 'l', 'hide-m'], ['gem-pink', 22.2, 10.5, 2.8, 'bob', 't', 'hide-m'],
      ['button-pink', 86.8, 16.8, 3.6, 'sway', 'r'], ['star-silver', 11.3, 33.5, 3.9, 'spin', 'l'],
      ['bead-l', 78.1, 33.1, 3.0, 'bob', 'r'], ['flower-green', 7.7, 55.2, 3.4, 'sway', 'l'],
      ['eye-2', 89, 49.8, 3.1, 'drift', 'r'], ['bead-8', 13.6, 77.2, 3.0, 'bob', 'b'],
      ['star-orange', 75.6, 59.5, 3.2, 'spin', 'r'], ['flower-blue', 84.4, 79.5, 3.0, 'sway', 'b']
    ],
    site: [
      ['eye-1', 18.2, 41.2, 3.1, 'drift', 'l', 'hide-t hide-m'], ['star-silver', 8, 50.7, 3.9, 'spin', 'l', 'hide-t hide-m'],
      ['flower-green', 16.7, 64.8, 3.4, 'sway', 'l', 'hide-t hide-m'], ['bead-8', 7.7, 76, 3.0, 'bob', 'l', 'hide-t hide-m'],
      ['star-orange', 91.6, 25.6, 3.2, 'spin', 'r', 'hide-t hide-m'], ['bead-l', 94.6, 47.3, 3.0, 'bob', 'r', 'hide-m'],
      ['eye-2', 91.8, 66.3, 3.1, 'drift', 'r', 'hide-t hide-m'], ['flower-blue', 94, 89.4, 3.0, 'sway', 'b', 'hide-m']
    ]
  };
  // Amplitudes (px / grados) de cada tipo de pegatina: [mín, máx]
  const MOTION = {
    sway:  { ax: [3, 6],  ay: [3, 6],  ar: [8, 14],  o: '50% 85%' },   // flores
    bob:   { ax: [3, 6],  ay: [7, 12], ar: [5, 10],  o: '50% 50%' },   // botones y cuentas
    spin:  { ax: [2, 5],  ay: [3, 7],  ar: [14, 24], o: '50% 50%' },   // estrellas
    drift: { ax: [7, 12], ay: [5, 9],  ar: [3, 7],   o: '50% 50%' }    // ojos
  };
  const FROM = { l: ['-70vw', '0vh'], r: ['70vw', '0vh'], t: ['0vw', '-70vh'], b: ['0vw', '70vh'] };
  function mountDecos(host, list, delay) {
    host.innerHTML = '';
    list.forEach(([name, x, y, w, motion, from, cls], i) => {
      const s = document.createElement('span');
      s.className = 'deco ' + (cls || '');
      const f = FROM[from];
      s.style.cssText = `--x:${x}%;--y:${y}%;--w:max(${w}vw,30px);--fx:${f[0]};--fy:${f[1]};--fr:${Math.round(Math.random() * 360 - 180)}deg;--ed:${delay + i * 90}ms`;
      const im = new Image();
      im.src = `assets/deco/${name}.png`; im.alt = ''; im.decoding = 'async';
      const m = MOTION[motion], r = (a, b) => a + Math.random() * (b - a), fmt = n => n.toFixed(2);
      im.style.cssText = `--ax:${fmt(r(...m.ax))};--ay:${fmt(r(...m.ay))};--ar:${fmt(r(...m.ar))};--origin:${m.o};` +
        `--d1:${fmt(r(6, 11))}s;--d2:${fmt(r(4.5, 8.5))}s;--dir1:${Math.random() < .5 ? 'normal' : 'reverse'};--dir2:${Math.random() < .5 ? 'alternate' : 'alternate-reverse'};` +
        `--fl:${fmt(1.2 + delay / 1000 + Math.random() * 1.6)}s`;
      s.append(im); host.append(s);
    });
  }

  /* ---------- Landing ---------- */
  function cancelIdle() {
    clearTimeout(idleTimer); idleTimer = null;
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => removeEventListener(e, cancelIdle));
  }
  function armIdle() {
    cancelIdle();
    idleTimer = setTimeout(() => { if (mode === 'landing') location.hash = '#/inicio'; }, 12000);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, cancelIdle, { passive: true }));
  }
  // Pasar el ratón por un enlace cuenta como interacción (se ignoran los eventos sintéticos sin movimiento real)
  $$('#landing a').forEach(a => a.addEventListener('pointermove', e => { if (e.movementX || e.movementY || e.pointerType !== 'mouse') cancelIdle(); }));

  async function showLanding() {
    const was = mode; mode = 'landing';
    body.className = 'is-landing'; landing.classList.remove('is-leaving');
    document.title = 'Lola Yixué';
    // reinicia las animaciones de entrada
    $$('.l-logo,.l-photo,.l-links a,.l-corner', landing).forEach(el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
    mountDecos($('#decos-landing'), DECOS.landing, 350);
    if (was !== 'boot' || true) armIdle();
  }
  async function leaveLanding() {
    cancelIdle(); landing.classList.add('is-leaving');
    await wait(750);
  }

  /* ---------- Piezas de vista ---------- */
  const byslug = s => PROJECTS.find(p => p.slug === s);
  // Categoría "activa" de un proyecto: la lista desde la que se entró si el proyecto pertenece también a ella
  const catOf = p => (lastCat && (p.cat === lastCat || (p.also || []).includes(lastCat))) ? lastCat : p.cat;
  const inCat = (p, c) => p.cat === c || (p.also || []).includes(c);
  // Columnas de una lista de proyectos: 1 en móvil; 3 si hay espacio y suficientes proyectos; si no, 2
  const colsFor = n => innerWidth <= 760 ? 1 : ((main.clientWidth || innerWidth) >= 700 && n >= 3 ? 3 : 2);
  // Galerías: 2 columnas (1 en móvil); las de tres proyectos (gallery: 'masonry3') van en 3 columnas, 2 en tablet/móvil ancho y 1 en móvil estrecho
  const galCols = () => current && current.gallery === 'masonry3'
    ? (innerWidth <= 560 ? 1 : (innerWidth <= 760 || main.clientWidth < 700) ? 2 : 3)
    : (innerWidth <= 760 ? 1 : 2);
  const coverOf = p => p.imgs[(p.cover || 1) - 1];

  function cardHTML(p, i) {
    const c = coverOf(p);
    const list = p.noHover ? [c] : [c, ...p.imgs.filter(m => m !== c)];   // noHover: la miniatura nunca cambia
    const imgs = list.map((m, k) => k === 0
      ? `<img class="on" src="${m.src}" width="${m.w}" height="${m.h}" alt="${esc(p.title)}" decoding="async">`
      : `<img data-src="${m.src}" alt="" decoding="async">`).join('');
    return `<a class="card" href="#/proyecto/${p.slug}" style="--i:${i}" aria-label="${esc(p.title)}"><div class="media" style="aspect-ratio:${c.w}/${c.h}">${imgs}<span class="tag" aria-hidden="true">${esc(p.title)}</span></div><span class="cap">${esc(p.title)}</span></a>`;
  }
  function masonry(host, items, cols, extra) {
    host.innerHTML = ''; host.className = 'masonry';
    const columns = Array.from({ length: cols }, () => { const d = document.createElement('div'); d.className = 'mcol'; host.append(d); return d; });
    const h = Array(cols).fill(0);
    items.forEach(it => {
      const min = Math.min(...h), k = h.findIndex(v => v <= min + .02);
      columns[k].insertAdjacentHTML('beforeend', it.html); h[k] += it.ratio + extra;
    });
  }
  /* Altura de arranque de las miniaturas = línea de «Fotografía» del menú (se mide, para que valga con cualquier tamaño de ventana) */
  function syncGridTop() {
    const a = $('.nav a'); if (!a || !a.offsetParent) return;
    document.documentElement.style.setProperty('--grid-top', (a.offsetTop + parseFloat(getComputedStyle(a).fontSize) * .5) + 'px');
  }
  /* Títulos de las páginas interiores (trabajos, Sobre mí, Contacto): el título queda a media altura entre la línea base y la parte alta de «Fotografía» */
  function baselineOf(el) {
    const pr = document.createElement('span'); pr.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.prepend(pr); const y = pr.getBoundingClientRect().bottom;   // al principio: en títulos de dos líneas cuenta la primera
    pr.remove(); return y;
  }
  function alignTitle() {
    const t = $('#view.has-title .page-title'), a = $('.nav a');
    if (!t) return;
    view.style.paddingTop = '';
    if (!matchMedia('(min-width: 761px)').matches || !a || !a.offsetParent) return;
    const cur = parseFloat(getComputedStyle(view).paddingTop);
    const rel = baselineOf(t) - view.getBoundingClientRect().top;   // relativo a la vista: no depende del scroll ni de la animación de entrada
    // la parte alta de las letras del título (≈ .87 em sobre su línea base) queda a la altura de la parte alta de «Fotografía» (≈ .72 em sobre la suya)
    const target = baselineOf(a) + (.87 * parseFloat(getComputedStyle(t).fontSize) - .72 * parseFloat(getComputedStyle(a).fontSize)) / 2;   // punto medio entre «parte alta con parte alta» y «línea base con línea base»
    view.style.paddingTop = Math.max(0, cur + target - rel) + 'px';
  }
  const syncAll = () => { syncGridTop(); alignTitle(); };
  addEventListener('resize', syncAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncAll);
  function listView(list, emptyMsg) {
    view.className = 'is-list'; view.style.paddingTop = ''; syncGridTop();
    view.innerHTML = list.length ? '<div id="grid"></div>' : `<p class="empty">${emptyMsg}</p>`;
    if (!list.length) return null;
    const draw = () => {
      lastCols = colsFor(list.length); listCount = list.length;
      masonry($('#grid'), list.map((p, i) => ({ html: cardHTML(p, i), ratio: coverOf(p).h / coverOf(p).w })), lastCols, .09);
      bindCards();
    };
    viewKind = 'list'; draw(); return draw;
  }
  function figure(m, alt, i) {
    return `<figure style="flex:${(m.w / m.h).toFixed(4)} 1 0"><img class="reveal" data-i="${i}" src="${m.src}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" loading="lazy" decoding="async"></figure>`;
  }
  /* Anterior / siguiente dentro de la misma categoría (en el mismo orden que la cuadrícula) */
  function pnHTML(p) {
    const c = catOf(p), order = (CAT_ORDER[c] ? CAT_ORDER[c].map(byslug) : PROJECTS.filter(q => inCat(q, c))).filter(Boolean);
    const k = order.indexOf(p); if (k < 0) return '';
    const pv = order[k - 1], nx = order[k + 1]; if (!pv && !nx) return '';
    return `<nav class="pn" aria-label="Más proyectos de ${esc(CATS[c])}">` +
      (pv ? `<a class="back pn-prev" href="#/proyecto/${pv.slug}" rel="prev">← Anterior: ${esc(pv.title)}</a>` : '<span></span>') +
      (nx ? `<a class="back pn-next" href="#/proyecto/${nx.slug}" rel="next">Siguiente: ${esc(nx.title)} →</a>` : '<span></span>') + '</nav>';
  }
  function projectView(p) {
    view.className = 'has-title is-work'; view.style.paddingTop = '';
    const lead = p.desc ? `<div class="lead">${String(p.desc).split(/\n\n/).map(t => `<p>${esc(t)}</p>`).join('')}</div>`
      : '<p class="lead pending" title="Texto pendiente de aprobación">Descripción pendiente.</p>';
    view.innerHTML = `<article class="project${p.cat === 'fotografia' && p.gallery !== 'masonry3' ? ' is-foto' : ''}"><h1 class="page-title hand">${esc(p.title)}</h1>${lead}<div class="gallery" id="gallery"></div>${p.meta ? `<p class="work-meta">${esc(p.meta)}</p>` : ''}${pnHTML(p)}<a class="back" href="#/${catOf(p)}">Volver a ${CATS[catOf(p)]}</a></article>`;
    const draw = () => {
      lastCols = galCols();
      const g = $('#gallery');
      if (p.gallery === 'masonry3') {
        const items = p.imgs.map((m, i) => ({ html: `<figure>${figure(m, p.title, i).replace(/^<figure[^>]*>/, '')}`, ratio: m.h / m.w }));
        (p.videos || []).forEach(v => items.push({ html: `<figure><video src="${v}" muted loop playsinline preload="metadata" aria-label="${esc(p.title)}"></video></figure>`, ratio: 1.25 }));
        masonry(g, items, lastCols, 0);
      } else if (p.gallery === 'masonry') {
        masonry(g, p.imgs.map((m, i) => ({ html: `<figure>${figure(m, p.title, i).replace(/^<figure[^>]*>/, '')}`, ratio: m.h / m.w })), lastCols, 0);
      } else {
        g.className = 'gallery'; g.innerHTML = '';
        const pat = p.gallery; let k = 0, r = 0;
        while (k < p.imgs.length) {
          const n = pat[r++ % pat.length], chunk = p.imgs.slice(k, k + n); k += n;
          g.insertAdjacentHTML('beforeend', `<div class="row">${chunk.map((m, j) => figure(m, p.title, k - n + j)).join('')}</div>`);
        }
      }
      if (p.videos && p.gallery !== 'masonry3') g.insertAdjacentHTML('beforeend', `<div class="row">${p.videos.map(v => `<figure style="flex:.8 1 0"><video src="${v}" muted loop playsinline preload="metadata" aria-label="${esc(p.title)}"></video></figure>`).join('')}</div>`);
      revealImages(); autoplayVideos();
    };
    viewKind = 'project'; current = p; draw(); alignTitle(); return draw;
  }
  function aboutView() {
    view.className = 'has-title'; view.style.paddingTop = '';
    view.innerHTML = `<h1 class="page-title hand">Sobre mí</h1>
      <p class="lead">Ilustradora y diseñadora afincada en Madrid, enfocada en la creación de universos visuales originales con una fuerte influencia de cultura pop. Me gusta trabajar desde la idea, dar forma a conceptos potentes y convertirlos en piezas visuales con personalidad, sentido del humor y estilo propio.</p>
      <div class="about-stage">
        <img class="o-silla" src="assets/sobre-mi/silla.jpg" alt="">
        <img class="o-portatil" src="assets/sobre-mi/portatil.jpg" alt="">
        <img class="head" src="assets/sobre-mi/cabeza.png" alt="Retrato ilustrado de Lola Yixué">
        <img class="o-camara" src="assets/sobre-mi/camara.jpg" alt="">
        <img class="o-lapiz" src="assets/sobre-mi/lapiz.jpg" alt="">
      </div>`;
    alignTitle(); return null;
  }
  // Footer común a todas las páginas interiores
  (function () {
    const f = document.getElementById('site-footer'); if (!f) return;
    const em = CONTACT.email, ig = CONTACT.instagram;
    f.innerHTML = `<span>© 2026 Lola Yixué</span>
      ${ig ? `<a href="${esc(ig)}" target="_blank" rel="noopener noreferrer">Instagram</a>` : ''}
      ${em ? `<a href="mailto:${esc(em)}">${esc(em)}</a>` : ''}`;
  })();

  function contactView() {
    view.className = 'has-title'; view.style.paddingTop = '';
    const em = CONTACT.email, ig = CONTACT.instagram;
    view.innerHTML = `<h1 class="page-title hand">Contacto</h1>
      <p class="lead">No dudes en ponerte en contacto conmigo! Valgo tanto para un roto como para un descosido.</p>
      <ul class="contact-list">
        <li>${em ? `<a href="mailto:${esc(em)}" data-copy="${esc(em)}" title="Clic para copiar">${esc(em)}</a><span class="copied" role="status" aria-live="polite"></span>` : '<span class="pending">[tu correo electrónico]</span>'}</li>
        <li>${ig ? `<a href="${esc(ig)}" target="_blank" rel="noopener noreferrer">Instagram</a>` : '<span class="pending">[enlace a tu Instagram]</span>'}</li>
        <li><button type="button" class="btn-fill" data-open-contact>Enviar un mensaje</button></li>
      </ul>`;
    alignTitle(); return null;
  }

  /* ---------- Imágenes: aparición progresiva ---------- */
  function revealImages() {
    $$('img.reveal', view).forEach(im => {
      const on = () => im.classList.add('in');
      im.complete && im.naturalWidth ? requestAnimationFrame(on) : im.addEventListener('load', on, { once: true });
      im.addEventListener('error', on, { once: true });
    });
  }
  function autoplayVideos() {
    const vids = $$('video', view); if (!vids.length) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !reduce) e.target.play().catch(() => {}); else e.target.pause();
    }), { root: null, threshold: .35 });
    vids.forEach(v => io.observe(v));
  }

  /* ---------- Pop-up de contacto ---------- */
  const cm = $('#contact-modal'), cmForm = $('#cm-form'), cmDone = $('#cm-done'), cmStatus = $('#cm-status'), cmSend = $('.cm-send', cm);
  let cmFrom = null, cmBusy = false;
  const cmOpen = () => !cm.hidden;
  function openContact(from) {
    if (cmOpen()) return;
    cmFrom = from || document.activeElement;
    cmForm.hidden = false; cmDone.hidden = true; cmStatus.textContent = '';
    cm.hidden = false; document.documentElement.classList.add('modal-open');
    requestAnimationFrame(() => { cm.classList.add('open'); setTimeout(() => $('#cm-email').focus({ preventScroll: true }), 60); });
  }
  function closeContact() {
    if (!cmOpen()) return;
    cm.classList.remove('open'); document.documentElement.classList.remove('modal-open');
    const done = () => { cm.hidden = true; if (cmDone.hidden === false) { cmForm.reset(); cmForm.hidden = false; cmDone.hidden = true; } };
    reduce ? done() : setTimeout(done, 320);
    if (cmFrom && document.contains(cmFrom)) cmFrom.focus({ preventScroll: true });
  }
  const cmErr = (id, msg) => { $('#cm-err-' + id).textContent = msg; const f = $('#cm-err-' + id).previousElementSibling; f.setAttribute('aria-invalid', msg ? 'true' : 'false'); return !msg; };
  function cmValidate() {
    const em = cmForm.email.value.trim(), su = cmForm._subject.value.trim(), ms = cmForm.message.value.trim();
    const a = cmErr('email', !em ? 'Escribe tu correo electrónico.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? '' : 'Este correo no parece válido.');
    const b = cmErr('subject', su ? '' : 'Escribe un asunto.');
    const c = cmErr('msg', ms ? '' : 'Escribe tu mensaje.');
    if (!a) cmForm.email.focus(); else if (!b) cmForm._subject.focus(); else if (!c) cmForm.message.focus();
    return a && b && c;
  }
  cmForm.addEventListener('input', e => { const id = e.target.id.replace('cm-', ''); if (id && $('#cm-err-' + id)) cmErr(id, ''); cmStatus.textContent = ''; });
  cmForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (cmBusy || !cmValidate()) return;
    if (!FORM_ENDPOINT) { cmStatus.textContent = 'El envío todavía no está configurado. Puedes escribirme directamente a ' + CONTACT.email + '.'; return; }
    cmBusy = true; cmSend.disabled = true; cmSend.textContent = 'Enviando…'; cmStatus.textContent = '';
    try {
      const r = await fetch(FORM_ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: cmForm.email.value.trim(), _replyto: cmForm.email.value.trim(), _subject: 'Portfolio · ' + cmForm._subject.value.trim(),
                               message: cmForm.message.value.trim(), _honey: cmForm._honey.value, _captcha: 'false', _template: 'table' })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === 'false' || j.success === false) throw new Error('send');
      cmForm.hidden = true; cmDone.hidden = false; cmDone.classList.remove('play'); void cmDone.offsetWidth; cmDone.classList.add('play');
    } catch (_) {
      cmStatus.textContent = 'Ha ocurrido un error y el mensaje no se ha enviado. Inténtalo de nuevo en unos minutos.';
    } finally { cmBusy = false; cmSend.disabled = false; cmSend.textContent = 'Enviar mensaje'; }
  });
  $('.modal-x', cm).addEventListener('click', closeContact);
  cm.addEventListener('mousedown', e => { if (e.target === cm) closeContact(); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-contact]');
    if (t) openContact(t);
  });
  addEventListener('keydown', e => {
    if (!cmOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); closeContact(); }
    else if (e.key === 'Tab') {   // el foco se queda dentro del pop-up
      const b = $$('button:not([hidden]), input:not(.cm-honey), textarea', cm).filter(x => x.offsetParent !== null && !x.disabled), k = b.indexOf(document.activeElement);
      if (!b.length) return; e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  });

  /* ---------- Copiar el correo ---------- */
  let copiedT;
  view.addEventListener('click', async e => {
    const a = e.target.closest('a[data-copy]'); if (!a) return;
    const txt = a.dataset.copy, note = a.nextElementSibling;
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) {
      try { const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove(); } catch (__) {}
    }
    if (!ok) return;               // sin permiso del navegador: se abre el cliente de correo como antes
    e.preventDefault();
    if (note) { note.textContent = '¡Copiado!'; note.classList.add('show'); clearTimeout(copiedT); copiedT = setTimeout(() => { note.classList.remove('show'); setTimeout(() => { note.textContent = ''; }, 300); }, 1700); }
  });

  /* ---------- Stickers arrastrables (landing y Sobre mí) ---------- */
  (function () {
    const SEL = '.deco, .about-stage img', THRESH = 6;
    let d = null, justDragged = false;
    addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const el = e.target.closest && e.target.closest(SEL); if (!el || lb.hidden === false || !cm.hidden) return;
      const isDeco = el.classList.contains('deco'), host = el.parentElement.getBoundingClientRect();
      const cs = getComputedStyle(el);
      d = { el, isDeco, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, host,
            px: isDeco ? parseFloat(cs.getPropertyValue('--x')) : 0, py: isDeco ? parseFloat(cs.getPropertyValue('--y')) : 0,
            tx: 0, ty: 0 };
      if (!isDeco) { const t = (el.style.translate || '0px 0px').split(' '); d.tx = parseFloat(t[0]) || 0; d.ty = parseFloat(t[1]) || 0; }
    });
    addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.moved) {
        if (Math.hypot(dx, dy) < THRESH) return;
        d.moved = true; d.el.classList.add('dragging'); try { d.el.setPointerCapture(d.id); } catch (_) {}
      }
      e.preventDefault();
      if (d.isDeco) {
        const x = Math.min(100, Math.max(0, d.px + dx / d.host.width * 100)), y = Math.min(100, Math.max(0, d.py + dy / d.host.height * 100));
        d.el.style.setProperty('--x', x.toFixed(2) + '%', 'important'); d.el.style.setProperty('--y', y.toFixed(2) + '%', 'important');
      } else d.el.style.translate = `${(d.tx + dx).toFixed(1)}px ${(d.ty + dy).toFixed(1)}px`;
    }, { passive: false });
    const end = e => {
      if (!d || e.pointerId !== d.id) return;
      const { el, moved } = d; d = null; el.classList.remove('dragging');
      if (moved) { justDragged = true; setTimeout(() => { justDragged = false; }, 0); return; }
      if (e.type !== 'pointerup') return;
      // un simple toque no se queda con el clic: se lo pasamos al enlace o botón que haya debajo
      const under = document.elementsFromPoint(e.clientX, e.clientY).find(n => !n.closest(SEL) && n.closest('a, button'));
      if (under) under.closest('a, button').click();
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    addEventListener('click', e => { if (justDragged) { e.stopPropagation(); e.preventDefault(); } }, true);
    addEventListener('dragstart', e => { if (e.target.closest && e.target.closest(SEL)) e.preventDefault(); });
  })();

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('.lb-img', lb), lbClose = $('.lb-close', lb);
  const lbCount = document.createElement('span'); lbCount.className = 'lb-count'; lbCount.setAttribute('aria-live', 'polite'); lb.append(lbCount);
  let lbList = [], lbIdx = 0, lbFrom = null;
  const lbOpen = () => !lb.hidden;
  function lbShow(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    lbImg.src = lbList[lbIdx].src; lbImg.alt = lbList[lbIdx].alt || '';
    lbCount.textContent = lbList.length > 1 ? `${lbIdx + 1} / ${lbList.length}` : '';
    [lbIdx - 1, lbIdx + 1].forEach(k => { const n = lbList[(k + lbList.length) % lbList.length]; if (n) new Image().src = n.src; });   // precarga vecinas
  }
  function openLightbox(list, i, from) {
    lbList = list; lbFrom = from; lb.classList.toggle('single', list.length < 2);
    lb.hidden = false; document.documentElement.classList.add('lb-open'); lbShow(i);
    requestAnimationFrame(() => { lb.classList.add('open'); lbClose.focus({ preventScroll: true }); });
  }
  function closeLightbox(now) {
    if (lb.hidden) return;
    lb.classList.remove('open'); document.documentElement.classList.remove('lb-open');
    const done = () => { lb.hidden = true; lbImg.removeAttribute('src'); };
    now || reduce ? done() : setTimeout(done, 320);
    if (lbFrom && document.contains(lbFrom)) lbFrom.focus({ preventScroll: true });   // vuelve al mismo punto del proyecto
  }
  view.addEventListener('click', e => {
    const im = e.target.closest('#gallery img[data-i]');
    if (im && current) openLightbox(current.imgs.map(m => ({ src: m.src, alt: current.title })), +im.dataset.i, im);
  });
  $('.lb-prev', lb).addEventListener('click', e => { e.stopPropagation(); lbShow(lbIdx - 1); });
  $('.lb-next', lb).addEventListener('click', e => { e.stopPropagation(); lbShow(lbIdx + 1); });
  lbClose.addEventListener('click', e => { e.stopPropagation(); closeLightbox(); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-stage')) closeLightbox(); });
  addEventListener('keydown', e => {
    if (!lbOpen()) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft' && lbList.length > 1) lbShow(lbIdx - 1);
    else if (e.key === 'ArrowRight' && lbList.length > 1) lbShow(lbIdx + 1);
    else if (e.key === 'Tab') {   // el foco se queda dentro del lightbox
      const b = $$('button:not([hidden])', lb).filter(x => x.offsetParent !== null), k = b.indexOf(document.activeElement);
      e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  });
  let tx = null;   // gesto de deslizar en táctil
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (tx === null || lbList.length < 2) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1)); }, { passive: true });

  /* ---------- Hover (ratón) / auto-carrusel visible (táctil) ---------- */
  function startCycle(card, every) {
    const imgs = $$('img', card); if (imgs.length < 2 || card._t) return;
    imgs.forEach(im => { if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } });
    let i = 0;
    const step = () => {
      const n = (i + 1) % imgs.length, next = imgs[n];
      if (!(next.complete && next.naturalWidth)) { card._t = setTimeout(step, 120); return; }   // espera a que cargue: sin parpadeos
      imgs.forEach(im => im.classList.remove('prev')); imgs[i].classList.remove('on'); imgs[i].classList.add('prev'); next.classList.add('on'); i = n;   // la anterior queda debajo hasta que la nueva la cubre
      if (!reduce) card._t = setTimeout(step, every);
    };
    card._t = setTimeout(step, 650);
  }
  function stopCycle(card) {
    clearTimeout(card._t); card._t = null;
    $$('img', card).forEach((im, k) => { im.classList.remove('prev'); im.classList.toggle('on', k === 0); });
  }
  function bindCards() {
    const cards = $$('.card', view);
    if (!touch) {
      cards.forEach(c => {
        c.addEventListener('pointerenter', e => e.pointerType === 'mouse' && startCycle(c, 1000));
        c.addEventListener('pointerleave', () => stopCycle(c));
        c.addEventListener('focus', () => startCycle(c, 1000)); c.addEventListener('blur', () => stopCycle(c));
      });
    } else {
      // En táctil no hay hover: el carrusel se activa solo cuando la tarjeta está bien visible; el toque abre el proyecto
      const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? startCycle(e.target, 1800) : stopCycle(e.target)), { threshold: .75 });
      cards.forEach(c => io.observe(c));
    }
  }

  /* ---------- Router ---------- */
  function setNav(key) { $$('[data-nav]').forEach(a => { const on = a.dataset.nav === key; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); }
  function build(page, arg) {
    const ids = s => s.map(byslug).filter(Boolean);
    switch (page) {
      case 'inicio': setNav(''); lastCat = null; document.title = 'Lola Yixué · Trabajos destacados'; return listView(ids(HOME_ORDER), '');
      case 'fotografia': case 'diseno': case 'ilustracion':
        setNav(page); document.title = `Lola Yixué · ${CATS[page]}`; lastCat = page;
        return listView((CAT_ORDER[page] ? CAT_ORDER[page].map(byslug).filter(Boolean) : PROJECTS.filter(p => inCat(p, page))), 'Próximamente.');
      case 'proyecto': { const p = byslug(arg); if (!p) return build('inicio'); setNav(catOf(p)); document.title = `Lola Yixué · ${p.title}`; return projectView(p); }
      case 'sobre-mi': setNav('sobre-mi'); lastCat = null; document.title = 'Lola Yixué · Sobre mí'; return aboutView();
      case 'contacto': setNav('contacto'); lastCat = null; document.title = 'Lola Yixué · Contacto'; return contactView();
      default: return build('inicio');
    }
  }
  async function route() {
    const my = ++token; closeLightbox(true);
    const [page, arg] = location.hash.replace(/^#\/?/, '').split('/');
    body.classList.remove('menu-open'); $('.menu-toggle').setAttribute('aria-expanded', 'false');
    if (!page) { if (mode === 'site') { body.classList.add('is-leaving-site'); await wait(300); body.classList.remove('is-leaving-site'); } return showLanding(); }

    const fromLanding = mode === 'landing', fromBoot = mode === 'boot';
    if (fromLanding) await leaveLanding();
    else if (mode === 'site') { view.classList.add('is-leaving'); await wait(260); }
    if (my !== token) return;

    const first = mode !== 'site';
    mode = 'site'; body.className = 'is-site' + (first ? ' site-in' : '');
    if (first) { mountDecos($('#decos-site'), DECOS.site, 500); if (!fromBoot || true) setTimeout(() => body.classList.remove('site-in'), 1800); }
    rerender = build(page, arg);
    view.classList.remove('is-leaving');
    main.scrollTop = 0; scrollTo(0, 0);
  }
  addEventListener('hashchange', route);

  // Re-maquetar la cuadrícula si cambia el número de columnas
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (rerender && mode === 'site' && (viewKind === 'list' ? colsFor(listCount) : galCols()) !== lastCols) rerender(); }, 180); });

  // Menú móvil
  $('.menu-toggle').addEventListener('click', e => {
    const open = body.classList.toggle('menu-open'); e.currentTarget.setAttribute('aria-expanded', open);
    e.currentTarget.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });

  // Arranque: esperar a la tipografía manuscrita para evitar saltos
  const ready = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('40px "Quiet Attempt"'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  ready.then(() => route());
})();
