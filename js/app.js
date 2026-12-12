/* AETERNA · Catálogo (mobile)
   Portada → Índice → Capítulos (Casio, Dama, Íconos, G-SHOCK) → Contratapa.
   Sin dependencias. Los productos vienen de js/data.js */
(() => {
  'use strict';

  /* ---------- Capítulos (el orden de esta lista es el orden del catálogo) ---------- */
  const COLLECTIONS = [
    {
      id: 'casio', name: 'Casio', line: 'Línea MTP · Caballero', ghost: 'CASIO',
      tagline: 'La elegancia que no pasa de moda',
      desc: 'Analógicos de cuarzo para caballero. Diseño sobrio en acero y cuero, para todos los días.',
    },
    {
      id: 'dama', name: 'Dama', line: 'Línea LTP', ghost: 'DAMA',
      tagline: 'Delicadeza en cada detalle',
      desc: 'Analógicos de tamaño compacto, pensados para la muñeca femenina. Del acero clásico al dorado.',
    },
    {
      id: 'iconos', name: 'Íconos', line: 'Vintage & Sport', ghost: 'ÍCONOS',
      tagline: 'Los clásicos que todos reconocen',
      desc: 'Digitales vintage, deportivos y modelos esenciales. El Casio de siempre, en su mejor versión.',
    },
    {
      id: 'gshock', name: 'G-SHOCK', line: 'Resistencia extrema', ghost: 'G-SHOCK',
      tagline: 'Hecho para resistir',
      desc: 'Resistencia a golpes y construcción robusta. El reloj más duro de Casio.',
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
      <a class="menu__link" href="#cap-${c.id}" data-col="${c.id}">
        <span class="menu__num">${pad(i + 1)}</span>
        <span class="menu__name">${c.name}</span>
        <span class="menu__count">${LISTS[c.id].length} piezas</span>
        <span class="menu__here">Estás aquí</span>
      </a>`).join('');
  }

  /* ---------- Capítulos ---------- */
  function renderCatalog() {
    $('#catalog').innerHTML = COLLECTIONS.map((c, i) => {
      const list = LISTS[c.id];
      return `
        <section class="chapter t-${c.id}" id="cap-${c.id}" data-col="${c.id}">
          <div class="chapter__text">
            <p class="chapter__kicker">Capítulo ${pad(i + 1)}</p>
            <h2 class="chapter__title">${c.name}</h2>
            <p class="chapter__tagline">${c.tagline}</p>
            <p class="chapter__count">${list.length} piezas</p>
          </div>
        </section>
        <section class="pages" data-col="${c.id}" aria-label="Piezas de ${c.name}">
          <p class="pages__intro">${c.desc}</p>
          <div class="grid">${list.map(p => card(p)).join('')}</div>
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
  // Capítulo que se está viendo (para marcarlo en el menú). null en portada, índice y contratapa.
  let currentCol = null;

  function bindTopbar() {
    const topbar = $('#topbar');
    new IntersectionObserver(([e]) => topbar.classList.toggle('is-on', !e.isIntersecting), { threshold: 0.15 })
      .observe($('#portada'));
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      currentCol = e.target.dataset.col || null;
    }), { rootMargin: '-8% 0px -88% 0px' });
    document.querySelectorAll('.toc, .chapter, .pages, .backcover').forEach(s => io.observe(s));
  }

  /* ---------- Menú índice + búsqueda ---------- */
  const haystack = p => norm(`${p.model} ${p.model.replace(/-/g, '')} ${p.sub} ${colById[p.collection].name} ${p.code}`);

  function openMenu(on) {
    const m = $('#menu');
    if (on) {
      markCurrent();
      m.hidden = false; lock(true);
      requestAnimationFrame(() => m.classList.add('is-open'));
    } else {
      m.classList.remove('is-open'); lock(!$('#detail').hidden);
      setTimeout(() => { m.hidden = true; $('#searchInput').value = ''; runSearch(''); }, 320);
    }
  }

  function markCurrent() {
    document.querySelectorAll('.menu__link').forEach(l => {
      const on = l.dataset.col === currentCol;
      l.classList.toggle('is-current', on);
      if (on) l.setAttribute('aria-current', 'location'); else l.removeAttribute('aria-current');
    });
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

  /* ---------- Ficha ----------
     La ficha solo se abre y se cierra (botón ×, Escape o "atrás" del celular).
     Al cerrarla, la página vuelve exactamente a donde estaba. */
  let savedScroll = 0;

  function fillDetail(p) {
    const c = colById[p.collection];
    $('#detail').dataset.col = p.collection;
    $('#detailStage').className = `detail__stage t-${p.collection}`;
    $('#detailGhost').textContent = c.ghost;
    $('#detailGhost').style.fontSize = ghostSize(c.ghost, 52, 22);
    $('#detailFolio').textContent = `${c.name} · N° ${pad(p.num)}`;
    const img = $('#detailImg');
    img.src = p.img; img.alt = `Casio ${p.model}`;
    $('#detailCollection').textContent = c.line;
    $('#detailModel').textContent = p.model;
    $('#detailSub').textContent = p.sub;
    $('#detailPrice').textContent = fmt(p.price);
    $('#specModel').textContent = p.model;
    $('#specLine').textContent = `${c.name} · ${c.line}`;
    $('#specStyle').textContent = p.sub;
    $('#specCode').textContent = p.code || 'A confirmar';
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
    const d = $('#detail');
    if (!p || !d.hidden) return;
    savedScroll = window.scrollY;
    fillDetail(p);
    if (push) history.pushState({ ficha: true }, '', `#/${id}`);
    d.hidden = false; lock(true);
    requestAnimationFrame(() => d.classList.add('is-open'));
  }

  function closeDetail(fromPop = false) {
    const d = $('#detail');
    if (d.hidden) return;
    if (!fromPop && history.state?.ficha) { history.back(); return; } // popstate termina de cerrar
    if (!fromPop) history.replaceState(null, '', location.pathname);
    d.classList.remove('is-open');
    lock(!$('#menu').hidden);
    window.scrollTo(0, savedScroll); // vuelve al mismo punto de la página
    setTimeout(() => { d.hidden = true; }, 420);
  }

  function bindDetail() {
    $('#detailClose').addEventListener('click', () => closeDetail());
    $('#moreBtn').addEventListener('click', () => {
      const open = $('#moreBtn').getAttribute('aria-expanded') !== 'true';
      setSpecs(open);
      // muestra los detalles desplazando solo la ficha (nunca la página de atrás)
      if (open) setTimeout(() => {
        const sc = $('#detailScroll');
        const extra = $('#specsWrap').getBoundingClientRect().bottom - sc.getBoundingClientRect().bottom + 16;
        if (extra > 0) sc.scrollBy({ top: extra, behavior: reduceMotion ? 'auto' : 'smooth' });
      }, 460);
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
    });

    $('#coverCount').textContent = PRODUCTS.length;
  }

  /* ---------- Inicio ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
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
