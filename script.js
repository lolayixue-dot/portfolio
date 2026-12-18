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
  let mode = 'boot', token = 0, idleTimer = null, rerender = null, lastCols = 0;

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
      ['star-orange', 88.8, 25.6, 3.2, 'spin', 'r', 'hide-t hide-m'], ['bead-l', 94.6, 47.3, 3.0, 'bob', 'r', 'hide-m'],
      ['eye-2', 89.4, 66.3, 3.1, 'drift', 'r', 'hide-t hide-m'], ['flower-blue', 93, 89.4, 3.0, 'sway', 'b', 'hide-m']
    ]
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
      im.className = 'f-' + motion;
      im.style.cssText = `--fd:${(4.6 + Math.random() * 3.6).toFixed(2)}s;--fl:${(1.2 + delay / 1000 + Math.random() * 1.2).toFixed(2)}s;--amp:${(.7 + Math.random() * .7).toFixed(2)}`;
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
  const colsNow = () => { const w = main.clientWidth || innerWidth; return innerWidth <= 760 ? 1 : (w >= 1500 ? 3 : 2); };

  function cardHTML(p, i) {
    const c = p.imgs[0];
    const imgs = p.imgs.map((m, k) => k === 0
      ? `<img class="on" src="${m.src}" width="${m.w}" height="${m.h}" alt="${esc(p.title)}" decoding="async">`
      : `<img data-src="${m.src}" alt="" decoding="async">`).join('');
    return `<a class="card" href="#/proyecto/${p.slug}" style="--i:${i}" aria-label="${esc(p.title)}"><div class="media" style="aspect-ratio:${c.w}/${c.h}">${imgs}</div><span class="cap">${esc(p.title)}</span></a>`;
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
  function listView(list, emptyMsg) {
    view.className = '';
    view.innerHTML = list.length ? '<div id="grid"></div>' : `<p class="empty">${emptyMsg}</p>`;
    if (!list.length) return null;
    const draw = () => {
      lastCols = colsNow();
      masonry($('#grid'), list.map((p, i) => ({ html: cardHTML(p, i), ratio: p.imgs[0].h / p.imgs[0].w })), lastCols, .16);
      bindCards();
    };
    draw(); return draw;
  }
  function figure(m, alt, i) {
    return `<figure style="flex:${(m.w / m.h).toFixed(4)} 1 0"><img class="reveal" src="${m.src}" width="${m.w}" height="${m.h}" alt="${esc(alt)}" loading="lazy" decoding="async"></figure>`;
  }
  function projectView(p) {
    view.className = 'has-title';
    const lead = p.desc ? `<p class="lead">${esc(p.desc)}</p>`
      : '<p class="lead pending" title="Texto pendiente de aprobación">Descripción pendiente.</p>';
    view.innerHTML = `<article class="project"><h1 class="page-title hand">${esc(p.title)}</h1>${lead}<div class="gallery" id="gallery"></div><a class="back" href="#/${p.cat}">Volver a ${CATS[p.cat]}</a></article>`;
    const draw = () => {
      const g = $('#gallery');
      if (p.gallery === 'masonry') {
        masonry(g, p.imgs.map(m => ({ html: `<figure>${figure(m, p.title).replace(/^<figure[^>]*>/, '')}`, ratio: m.h / m.w })), colsNow() === 1 ? 1 : 2, 0);
      } else {
        g.className = 'gallery'; g.innerHTML = '';
        const pat = p.gallery; let k = 0, r = 0;
        while (k < p.imgs.length) {
          const n = pat[r++ % pat.length], chunk = p.imgs.slice(k, k + n); k += n;
          g.insertAdjacentHTML('beforeend', `<div class="row">${chunk.map(m => figure(m, p.title)).join('')}</div>`);
        }
      }
      if (p.videos) g.insertAdjacentHTML('beforeend', `<div class="row">${p.videos.map(v => `<figure style="flex:.8 1 0"><video src="${v}" muted loop playsinline preload="metadata" aria-label="${esc(p.title)}"></video></figure>`).join('')}</div>`);
      revealImages(); autoplayVideos();
    };
    draw(); return draw;
  }
  function aboutView() {
    view.className = 'has-title';
    view.innerHTML = `<h1 class="page-title hand">Sobre mí</h1>
      <p class="lead">Ilustradora y diseñadora afincada en Madrid, enfocada en la creación de universos visuales originales con una fuerte influencia de cultura pop. Me gusta trabajar desde la idea, dar forma a conceptos potentes y convertirlos en piezas visuales con personalidad, sentido del humor y estilo propio.</p>
      <div class="about-stage">
        <img class="o-silla" src="assets/sobre-mi/silla.jpg" alt="">
        <img class="o-portatil" src="assets/sobre-mi/portatil.jpg" alt="">
        <img class="head" src="assets/sobre-mi/cabeza.png" alt="Retrato ilustrado de Lola Yixué">
        <img class="o-camara" src="assets/sobre-mi/camara.jpg" alt="">
        <img class="o-lapiz" src="assets/sobre-mi/lapiz.jpg" alt="">
      </div>`;
    return null;
  }
  function contactView() {
    view.className = 'has-title';
    const em = CONTACT.email, ig = CONTACT.instagram;
    view.innerHTML = `<h1 class="page-title hand">Contacto</h1>
      <p class="lead" title="Texto provisional pendiente de aprobación">¿Tienes un proyecto en mente o quieres saludar? Escríbeme.</p>
      <ul class="contact-list">
        <li>${em ? `<a href="mailto:${esc(em)}">${esc(em)}</a>` : '<span class="pending">[tu correo electrónico]</span>'}</li>
        <li>${ig ? `<a href="${esc(ig)}" target="_blank" rel="noopener">Instagram</a>` : '<span class="pending">[enlace a tu Instagram]</span>'}</li>
      </ul>`;
    return null;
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

  /* ---------- Hover (ratón) / auto-carrusel visible (táctil) ---------- */
  function startCycle(card, every) {
    const imgs = $$('img', card); if (imgs.length < 2 || card._t) return;
    imgs.forEach(im => { if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } });
    let i = 0;
    const step = () => { imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); };
    card._t = setTimeout(function loop() { step(); if (!reduce) card._t = setTimeout(loop, every); }, 650);
  }
  function stopCycle(card) {
    clearTimeout(card._t); card._t = null;
    $$('img', card).forEach((im, k) => im.classList.toggle('on', k === 0));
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
      case 'inicio': setNav(''); document.title = 'Lola Yixué · Trabajos destacados'; return listView(ids(HOME_ORDER), '');
      case 'fotografia': case 'diseno': case 'ilustracion':
        setNav(page); document.title = `Lola Yixué · ${CATS[page]}`;
        return listView(PROJECTS.filter(p => p.cat === page), 'Próximamente: aquí irán los proyectos de ilustración.');
      case 'proyecto': { const p = byslug(arg); if (!p) return build('inicio'); setNav(p.cat); document.title = `Lola Yixué · ${p.title}`; return projectView(p); }
      case 'sobre-mi': setNav('sobre-mi'); document.title = 'Lola Yixué · Sobre mí'; return aboutView();
      case 'contacto': setNav('contacto'); document.title = 'Lola Yixué · Contacto'; return contactView();
      default: return build('inicio');
    }
  }
  async function route() {
    const my = ++token;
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
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (rerender && mode === 'site' && colsNow() !== lastCols) rerender(); }, 180); });

  // Menú móvil
  $('.menu-toggle').addEventListener('click', e => {
    const open = body.classList.toggle('menu-open'); e.currentTarget.setAttribute('aria-expanded', open);
    e.currentTarget.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });

  // Arranque: esperar a la tipografía manuscrita para evitar saltos
  const ready = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('40px "Quiet Attempt"'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  ready.then(() => route());
})();
