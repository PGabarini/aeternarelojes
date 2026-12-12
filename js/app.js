/* AETERNA · Catálogo (mobile)
   Portada → Índice → Capítulos (Dama, Íconos, Casio, G-SHOCK) → Contratapa.
   Sin dependencias. Los productos vienen de js/data.js */
(() => {
  'use strict';

  /* ---------- Capítulos (el orden de esta lista es el orden del catálogo) ---------- */
  const COLLECTIONS = [
    {
      id: 'dama', name: 'Dama', line: 'Línea LTP', ghost: 'DAMA',
      tagline: 'Delicadeza en cada detalle',
      desc: 'Analógicos de tamaño compacto, pensados para la muñeca femenina. Del acero clásico al dorado.',
      featured: 'ltp-1128n-9a',
    },
    {
      id: 'iconos', name: 'Íconos', line: 'Vintage & Sport', ghost: 'ÍCONOS',
      tagline: 'Los clásicos que todos reconocen',
      desc: 'Digitales vintage, deportivos y modelos esenciales. El Casio de siempre, en su mejor versión.',
      featured: 'b-640wd-1av',
    },
    {
      id: 'casio', name: 'Casio', line: 'Línea MTP · Caballero', ghost: 'CASIO',
      tagline: 'La elegancia que no pasa de moda',
      desc: 'Analógicos de cuarzo para caballero. Diseño sobrio en acero y cuero, para todos los días.',
      featured: 'mtp-b145d-3av',
    },
    {
      id: 'gshock', name: 'G-SHOCK', line: 'Resistencia extrema', ghost: 'G-SHOCK',
      tagline: 'Hecho para resistir',
      desc: 'Resistencia a golpes y construcción robusta. El reloj más duro de Casio.',
      featured: 'ga100-1a2dr',
    },
  ];

  const colById = Object.fromEntries(COLLECTIONS.map((c, i) => [c.id, { ...c, n: i + 1 }]));

  // Cada pieza conoce su colección, su número dentro de ella y su lista (para pasar de página)
  const LISTS = {};
  COLLECTIONS.forEach(c => {
    LISTS[c.id] = (window.PRODUCTS || []).filter(p => p.collection === c.id)
      .map((p, i) => ({ ...p, num: i + 1 }));
  });
  const PRODUCTS = COLLECTIONS.flatMap(c => LISTS[c.id]);
  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

  /* ---------- Utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const fmt = n => '$ ' + n.toLocaleString('es-AR');
  const pad = n => String(n).padStart(2, '0');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lock = on => document.documentElement.classList.toggle('is-locked', on);
  const ghostSize = (word, room, cap) => `min(${cap}svh, ${(room / (word.length * 0.7)).toFixed(1)}svh)`;

  /* ---------- Tarjeta ---------- */
  const card = (p, cls = '') => `
    <button class="card ${cls}" data-id="${p.id}" data-col="${p.collection}" aria-label="Casio ${p.model}, ${fmt(p.price)}. Ver ficha">
      <span class="card__top">
        <span class="card__brand">Casio</span>
        <span class="card__model">${p.model}</span>
      </span>
      <img class="card__img" src="${p.img}" alt="" loading="lazy" decoding="async">
      <span class="card__bottom">
        <span class="card__price">${fmt(p.price)}</span>
        <span class="card__cta" aria-hidden="true">Ver</span>
      </span>
    </button>`;

  /* ---------- Índice ---------- */
  function renderToc() {
    $('#tocList').innerHTML = COLLECTIONS.map((c, i) => `
      <li><a class="toc__row" href="#cap-${c.id}">
        <span class="toc__num">${pad(i + 1)}</span>
        <span class="toc__name">${c.name}<small>${c.line}</small></span>
        <span class="toc__dots" aria-hidden="true"></span>
        <span class="toc__count">${LISTS[c.id].length}</span>
      </a></li>`).join('');
    $('#menuNav').innerHTML = COLLECTIONS.map((c, i) => `
      <a class="menu__link" href="#cap-${c.id}">
        <span class="menu__num">${pad(i + 1)}</span>
        <span class="menu__name">${c.name}</span>
        <span class="menu__count">${LISTS[c.id].length} piezas</span>
      </a>`).join('');
  }

  /* ---------- Capítulos ---------- */
  function renderCatalog() {
    $('#catalog').innerHTML = COLLECTIONS.map((c, i) => {
      const list = LISTS[c.id];
      const hero = byId[c.featured];
      const pager = COLLECTIONS.map((x, k) =>
        `<a href="#cap-${x.id}" class="${k === i ? 'is-active' : k < i ? 'is-past' : ''}" aria-label="${x.name}"></a>`).join('');
      return `
        <section class="chapter t-${c.id}" id="cap-${c.id}" data-col="${c.id}">
          <span class="chapter__ghost" style="font-size:${ghostSize(c.ghost, 62, 24)}" aria-hidden="true">${c.ghost}</span>
          <img class="chapter__watch" src="${hero.img}" alt="Casio ${hero.model}" loading="lazy">
          <nav class="chapter__pager" aria-label="Capítulos">${pager}</nav>
          <div class="chapter__text">
            <p class="chapter__kicker">Capítulo ${pad(i + 1)}</p>
            <h2 class="chapter__title">${c.name}</h2>
            <p class="chapter__tagline">${c.tagline}</p>
            <p class="chapter__count">${list.length} piezas</p>
          </div>
        </section>
        <section class="pages" data-col="${c.id}" aria-label="Piezas de ${c.name}">
          <p class="pages__intro">${c.desc}</p>
          <div class="grid">${list.map((p, k) => card(p, k === 0 ? 'card--hero' : '')).join('')}</div>
        </section>`;
    }).join('');
  }

  /* ---------- Animaciones de aparición ---------- */
  function observeReveal(root) {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    root.querySelectorAll('.card, .chapter, .toc__row').forEach((el, k) => {
      el.classList.add('reveal');
      if (el.classList.contains('card')) el.style.setProperty('--d', `${(k % 2) * 80}ms`);
      io.observe(el);
    });
  }

  /* ---------- Cabecera: se muestra fuera de la portada y nombra el capítulo ---------- */
  function bindTopbar() {
    const topbar = $('#topbar'), head = $('#runningHead');
    new IntersectionObserver(([e]) => topbar.classList.toggle('is-on', !e.isIntersecting), { threshold: 0.15 })
      .observe($('#portada'));
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      const col = e.target.dataset.col;
      head.textContent = col ? colById[col].name : 'Índice';
    }), { rootMargin: '-8% 0px -88% 0px' });
    document.querySelectorAll('.toc, .chapter, .pages, .backcover').forEach(s => io.observe(s));
  }

  /* ---------- Menú índice + búsqueda ---------- */
  const haystack = p => norm(`${p.model} ${p.model.replace(/-/g, '')} ${p.sub} ${colById[p.collection].name} ${p.code}`);

  function openMenu(on) {
    const m = $('#menu');
    if (on) {
      m.hidden = false; lock(true);
      requestAnimationFrame(() => m.classList.add('is-open'));
    } else {
      m.classList.remove('is-open'); lock(!$('#detail').hidden);
      setTimeout(() => { m.hidden = true; $('#searchInput').value = ''; runSearch(''); }, 320);
    }
  }

  function runSearch(q) {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    const list = terms.length ? PRODUCTS.filter(p => terms.every(t => haystack(p).includes(t))) : [];
    $('#menuNav').hidden = terms.length > 0;
    $('#menuResults').hidden = !terms.length;
    $('#searchMeta').textContent = list.length
      ? `${list.length} pieza${list.length > 1 ? 's' : ''}` : 'Sin resultados para esa búsqueda.';
    $('#searchResults').innerHTML = list.map(p => card(p)).join('');
  }

  function bindMenu() {
    $('#openIndex').addEventListener('click', () => openMenu(true));
    $('#closeIndex').addEventListener('click', () => openMenu(false));
    $('#searchInput').addEventListener('input', e => runSearch(e.target.value));
  }

  /* ---------- Ficha ---------- */
  let current = null;

  function fillDetail(p, dir = 0) {
    current = p;
    const c = colById[p.collection];
    const list = LISTS[p.collection];
    $('#detail').dataset.col = p.collection;
    $('#detailStage').className = `detail__stage t-${p.collection}`;
    $('#detailGhost').textContent = c.ghost;
    $('#detailGhost').style.fontSize = ghostSize(c.ghost, 52, 22);
    $('#detailFolio').textContent = `${c.name} · N° ${pad(p.num)}`;

    const img = $('#detailImg');
    img.classList.remove('turn-next', 'turn-prev');
    img.src = p.img; img.alt = `Casio ${p.model}`;
    if (dir) { void img.offsetWidth; img.classList.add(dir > 0 ? 'turn-next' : 'turn-prev'); }

    $('#detailCollection').textContent = c.line;
    $('#detailModel').textContent = p.model;
    $('#detailSub').textContent = p.sub;
    $('#detailPrice').textContent = fmt(p.price);
    $('#specModel').textContent = p.model;
    $('#specLine').textContent = `${c.name} · ${c.line}`;
    $('#specStyle').textContent = p.sub;
    $('#specCode').textContent = p.code || 'A confirmar';
    $('#turnCount').innerHTML = `<b>${pad(p.num)}</b> / ${pad(list.length)}`;
    $('#prevBtn').disabled = p.num === 1;
    $('#nextBtn').disabled = p.num === list.length;
    setSpecs(false);
    $('#detailScroll').scrollTop = 0;
  }

  function setSpecs(open) {
    $('#moreBtn').setAttribute('aria-expanded', open);
    $('#moreBtn span').textContent = open ? 'Ocultar detalles' : 'Ver detalles';
    $('#specsWrap').classList.toggle('is-open', open);
  }

  function openDetail(id, push = true) {
    const p = byId[id];
    if (!p) return;
    const d = $('#detail');
    fillDetail(p);
    if (push) history.pushState({ ficha: true }, '', `#/${id}`);
    if (d.hidden) {
      d.hidden = false; lock(true);
      requestAnimationFrame(() => d.classList.add('is-open'));
    }
  }

  // Pasar de página dentro del capítulo (no suma entradas al historial)
  function turn(dir) {
    if (!current) return;
    const next = LISTS[current.collection][current.num - 1 + dir];
    if (!next) return;
    fillDetail(next, dir);
    history.replaceState(history.state, '', `#/${next.id}`);
  }

  function closeDetail(fromPop = false) {
    const d = $('#detail');
    if (d.hidden) return;
    if (!fromPop && history.state?.ficha) { history.back(); return; } // popstate termina de cerrar
    if (!fromPop) history.replaceState(null, '', location.pathname);
    d.classList.remove('is-open'); d.style.transform = '';
    lock(!$('#menu').hidden);
    setTimeout(() => { d.hidden = true; }, 420);
  }

  function bindDetail() {
    const d = $('#detail'), sc = $('#detailScroll');
    $('#detailClose').addEventListener('click', () => closeDetail());
    $('#prevBtn').addEventListener('click', () => turn(-1));
    $('#nextBtn').addEventListener('click', () => turn(1));
    $('#moreBtn').addEventListener('click', () => {
      const open = $('#moreBtn').getAttribute('aria-expanded') !== 'true';
      setSpecs(open);
      if (open) setTimeout(() => $('#specsWrap').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 160);
    });

    // Gestos: deslizar a los lados = pasar de página; hacia abajo desde arriba = cerrar
    let x0, y0, axis, dy;
    sc.addEventListener('touchstart', e => {
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; axis = null; dy = 0;
    }, { passive: true });
    sc.addEventListener('touchmove', e => {
      const dx = e.touches[0].clientX - x0, ddy = e.touches[0].clientY - y0;
      if (!axis && Math.hypot(dx, ddy) > 10) {
        axis = Math.abs(dx) > Math.abs(ddy) ? 'x' : (sc.scrollTop <= 0 && ddy > 0 ? 'y' : 'scroll');
      }
      if (axis === 'y') { dy = Math.max(0, ddy); d.style.transition = 'none'; d.style.transform = `translateY(${dy * 0.6}px)`; }
    }, { passive: true });
    sc.addEventListener('touchend', e => {
      if (axis === 'x') {
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1);
      }
      if (axis === 'y') {
        d.style.transition = '';
        if (dy > 110) closeDetail(); else d.style.transform = '';
      }
    });
  }

  /* ---------- Eventos globales ---------- */
  function bindGlobal() {
    document.addEventListener('click', e => {
      const c = e.target.closest('.card');
      if (c) {
        e.preventDefault();
        if (!$('#menu').hidden) openMenu(false);
        openDetail(c.dataset.id);
        return;
      }
      // Anclas internas: scroll suave, sin ensuciar el historial
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      const go = () => target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      if (!$('#menu').hidden) { openMenu(false); setTimeout(go, 60); } else go();
    });

    window.addEventListener('popstate', () => {
      const m = location.hash.match(/^#\/(.+)$/);
      if (m && byId[m[1]]) openDetail(m[1], false);
      else closeDetail(true);
    });

    document.addEventListener('keydown', e => {
      const inDetail = !$('#detail').hidden;
      if (e.key === 'Escape') { if (inDetail) closeDetail(); else if (!$('#menu').hidden) openMenu(false); }
      if (inDetail && e.key === 'ArrowRight') turn(1);
      if (inDetail && e.key === 'ArrowLeft') turn(-1);
    });

    $('#coverCount').textContent = PRODUCTS.length;
  }

  /* ---------- Inicio ---------- */
  renderToc();
  renderCatalog();
  observeReveal(document);
  bindTopbar();
  bindMenu();
  bindDetail();
  bindGlobal();

  const deep = location.hash.match(/^#\/(.+)$/);
  if (deep && byId[deep[1]]) {
    history.replaceState(null, '', location.pathname);
    openDetail(deep[1]);
  }
})();
