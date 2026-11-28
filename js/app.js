/* =====================================================================
   app.js · Pinta la portada a partir de js/catalogo.js
   (carrusel, temas desplegables, buscador, marcas de «visto» y descargas)
   No hace falta tocar este archivo para añadir temas: edita catalogo.js.
   ===================================================================== */
(function () {
  'use strict';
  const C = window.CATALOGO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

  const ICON = {
    dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg>',
    open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  };

  /* ---------- Marcas de «visto» (se guardan en este navegador) ---------- */
  const VKEY = 'simsSI.vistos.v1';
  let vistos = new Set();
  try { vistos = new Set(JSON.parse(localStorage.getItem(VKEY) || '[]')); } catch (e) {}
  const guardarVistos = () => { try { localStorage.setItem(VKEY, JSON.stringify([...vistos])); } catch (e) {} };

  /* ---------- Modelo: se calcula una vez a partir del catálogo ---------- */
  const TEMAS = (C.temas || []).map((t, ti) => {
    const bloques = (t.bloques || []).map(b => {
      const id = `${t.id}-b${b.numero}-${b.tipo}`;
      const archivos = (b.archivos || []).map((a, i, arr) => ({
        titulo: a.titulo || (arr.length === 1 ? b.titulo : a.archivo),
        ruta: `${t.carpeta}/${a.archivo}`,
        palabras: a.palabras || '',
        n: i + 1,
      }));
      return { ...b, id, tema: t, archivos, teoria: b.tipo === 'teoria' };
    });
    // Agrupar por número; dentro de cada número, la teoría primero
    const grupos = [];
    bloques.forEach(b => { let g = grupos.find(x => x.numero === b.numero); if (!g) grupos.push(g = { numero: b.numero, bloques: [] }); g.bloques.push(b); });
    grupos.sort((a, b) => a.numero.localeCompare(b.numero, 'es', { numeric: true }));
    grupos.forEach(g => g.bloques.sort((a, b) => (a.teoria ? 0 : 1) - (b.teoria ? 0 : 1)));
    const m = /(\d+)/.exec(t.nombre);
    return { ...t, idx: ti, bloques, grupos, badge: m ? m[1] : (t.nombre || '?').trim()[0].toUpperCase() };
  });
  const BLOQUES = TEMAS.flatMap(t => t.bloques);
  const ARCHIVOS = BLOQUES.flatMap(b => b.archivos.map(a => ({ ...a, bloque: b })));

  /* ---------- Cabecera ---------- */
  if (C.titulo) { $('#tTitulo').textContent = $('#hTitulo').textContent = C.titulo; }
  if (C.autor) { $('#tAutor').textContent = 'de ' + C.autor; $('#hAutor').textContent = C.autor; }
  document.title = `${C.titulo || document.title}${C.autor ? ' · ' + C.autor : ''}`;
  const nSims = ARCHIVOS.filter(a => !a.bloque.teoria && !a.bloque.proximamente).length;
  $('#hStats').textContent = `${TEMAS.length} temas · ${BLOQUES.filter(b => !b.teoria).length} actividades · ${nSims} simuladores`;

  /* ---------- Carrusel ---------- */
  (function carrusel() {
    const S = C.carrusel || [], root = $('#carousel'), track = $('#cTrack'), dots = $('#cDots');
    if (!S.length) { root.hidden = true; return; }
    const DUR = 7000;
    track.innerHTML = S.map((s, i) => `
      <a class="slide" href="#${esc(s.enlace)}" data-goto="${esc(s.enlace)}" role="group" aria-roledescription="destacado" aria-label="${i + 1} de ${S.length}: ${esc(s.titulo)}" ${i ? 'tabindex="-1" aria-hidden="true"' : ''}>
        <div class="img"><img src="${esc(s.imagen)}" alt="" loading="${i ? 'lazy' : 'eager'}"></div>
        <div class="txt">
          <span class="kick">${String(i + 1).padStart(2, '0')} / ${String(S.length).padStart(2, '0')}</span>
          <h2>${esc(s.titulo)}</h2>
          <p>${esc(s.texto)}</p>
          <span class="go">Ir a los simuladores →</span>
        </div>
      </a>`).join('');
    dots.innerHTML = S.map((s, i) => `<button type="button" role="tab" aria-label="${esc(s.titulo)}" aria-selected="${i === 0}"></button>`).join('');
    root.style.setProperty('--dur', DUR + 'ms');
    let cur = 0, timer = null, paused = false;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function go(i) {
      cur = (i + S.length) % S.length;
      track.style.transform = `translateX(${-100 * cur}%)`;
      $$('.slide', track).forEach((el, k) => { el.toggleAttribute('aria-hidden', k !== cur); el.tabIndex = k === cur ? 0 : -1; });
      $$('button', dots).forEach((b, k) => { b.setAttribute('aria-selected', k === cur); b.replaceWith(b.cloneNode(true)); });
      bindDots(); arm();
    }
    function arm() { clearTimeout(timer); if (!paused && !reduce) timer = setTimeout(() => go(cur + 1), DUR); }
    function bindDots() { $$('button', dots).forEach((b, k) => b.onclick = () => go(k)); }
    bindDots();
    $('.prev', root).onclick = () => go(cur - 1);
    $('.next', root).onclick = () => go(cur + 1);
    const pause = v => { paused = v; root.classList.toggle('paused', v); if (v) clearTimeout(timer); else arm(); };
    root.addEventListener('mouseenter', () => pause(true));
    root.addEventListener('mouseleave', () => pause(false));
    root.addEventListener('focusin', () => pause(true));
    root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) pause(false); });
    let x0 = null;
    track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
    if (reduce) root.classList.add('paused');
    arm();
  })();

  /* ---------- Temas y tarjetas ---------- */
  function archivoNombre(a) { return `${a.bloque.tema.id}_${a.ruta.split('/').pop()}`; }

  function tarjeta(b) {
    const multi = b.archivos.length > 1, tipo = b.teoria ? 'Teoría' : 'Actividad';
    const prox = !!b.proximamente;
    const n = prox ? 'En preparación' : multi ? `${b.archivos.length} simuladores` : (b.teoria ? 'Presentación' : 'Simulador');
    const lista = multi ? `<ol class="files">${b.archivos.map(a => `
        <li data-ruta="${esc(a.ruta)}">
          <a class="f" href="${esc(a.ruta)}" target="_blank" rel="noopener" data-ruta="${esc(a.ruta)}"><span class="i">${a.n}.</span><span>${esc(a.titulo)}</span></a>
          <a class="icon" href="${esc(a.ruta)}" download="${esc(archivoNombre({ ...a, bloque: b }))}" title="Descargar HTML" aria-label="Descargar HTML: ${esc(a.titulo)}">${ICON.dl}</a>
        </li>`).join('')}</ol>` : '';
    const a0 = b.archivos[0];
    const acts = [];
    if (!multi && a0) acts.push(`<a class="btn open" href="${esc(a0.ruta)}" target="_blank" rel="noopener" data-ruta="${esc(a0.ruta)}">${ICON.open}${prox ? 'Ver' : 'Abrir'}</a>`);
    if (!prox && !multi && a0) acts.push(`<a class="btn" href="${esc(a0.ruta)}" download="${esc(archivoNombre({ ...a0, bloque: b }))}">${ICON.dl}Descargar HTML</a>`);
    if (!prox && !b.teoria) acts.push(`<button class="btn moodle" type="button" data-scorm="${esc(b.id)}">${ICON.box}Descargar para Moodle</button><button class="help" type="button" aria-label="¿Qué es el paquete para Moodle?" aria-expanded="false" aria-controls="pop">?</button>`);
    return `
      <article class="card ${b.tipo}${prox ? ' prox' : ''}" id="${esc(b.id)}" data-bloque="${esc(b.id)}">
        <div class="card-h"><span class="chip ${b.tipo}">${tipo}</span>${prox ? '<span class="chip prox">Próximamente</span>' : ''}<span class="n">${n}</span></div>
        <h3>${!multi && a0 ? `<a href="${esc(a0.ruta)}" target="_blank" rel="noopener" data-ruta="${esc(a0.ruta)}">${esc(b.titulo)}</a>` : esc(b.titulo)}</h3>
        ${lista}
        <div class="acts">${acts.join('')}</div>
      </article>`;
  }

  $('#temaList').innerHTML = TEMAS.map(t => {
    const nt = t.bloques.filter(b => b.teoria).length, na = t.bloques.length - nt;
    const meta = [nt && `${nt} ${nt === 1 ? 'teoría' : 'teorías'}`, na && `${na} ${na === 1 ? 'actividad' : 'actividades'}`].filter(Boolean).join(' · ');
    return `
    <section class="tema" id="${esc(t.id)}" data-tema="${esc(t.id)}">
      <button class="tema-h" type="button" aria-expanded="false" aria-controls="${esc(t.id)}-body">
        <span class="num">${esc(t.badge)}</span>
        <span class="tn">${esc(t.nombre)}</span>
        <span class="tm">${meta}</span>
        <span class="tp" title="Archivos vistos"></span>
        <span class="chev" aria-hidden="true"></span>
      </button>
      <div class="tema-b" id="${esc(t.id)}-body"><div><div class="tema-in">
        ${t.grupos.map(g => `<div class="grupo"><div class="gnum">Bloque<b>${esc(g.numero)}</b></div><div class="cards">${g.bloques.map(tarjeta).join('')}</div></div>`).join('')}
      </div></div></div>
    </section>`;
  }).join('');

  function setOpen(sec, open) {
    sec.classList.toggle('open', open);
    $('.tema-h', sec).setAttribute('aria-expanded', open);
    $('.tema-b', sec).inert = !open;
  }
  $$('.tema').forEach(sec => { setOpen(sec, false); $('.tema-h', sec).addEventListener('click', () => setOpen(sec, !sec.classList.contains('open'))); });
  $('#bOpenAll').onclick = () => $$('.tema').forEach(s => setOpen(s, true));
  $('#bCloseAll').onclick = () => $$('.tema').forEach(s => setOpen(s, false));

  /* ---------- Pintar «visto» ---------- */
  function pintarVistos() {
    BLOQUES.forEach(b => {
      const card = document.getElementById(b.id); if (!card) return;
      const n = b.archivos.filter(a => vistos.has(a.ruta)).length, all = n === b.archivos.length && n > 0;
      card.classList.toggle('visto', all);
      let chip = $('.chip.visto', card);
      if (n && !chip) { chip = document.createElement('span'); chip.className = 'chip visto'; $('.card-h', card).appendChild(chip); }
      if (chip) { if (!n) chip.remove(); else chip.textContent = all ? '✓ Visto' : `${n}/${b.archivos.length} vistos`; }
      $$('.files li', card).forEach(li => li.classList.toggle('visto', vistos.has(li.dataset.ruta)));
    });
    TEMAS.forEach(t => {
      const sec = document.getElementById(t.id), arch = t.bloques.flatMap(b => b.archivos);
      const n = arch.filter(a => vistos.has(a.ruta)).length;
      $('.tp', sec).textContent = `${n}/${arch.length}`;
      sec.classList.toggle('all', n === arch.length && n > 0);
    });
  }
  function marcar(ruta) { if (!ruta || vistos.has(ruta)) return; vistos.add(ruta); guardarVistos(); pintarVistos(); }
  document.addEventListener('click', e => { const a = e.target.closest('a[data-ruta]'); if (a) marcar(a.dataset.ruta); });
  document.addEventListener('auxclick', e => { const a = e.target.closest('a[data-ruta]'); if (a && e.button === 1) marcar(a.dataset.ruta); });
  window.addEventListener('storage', e => { if (e.key === VKEY) { try { vistos = new Set(JSON.parse(e.newValue || '[]')); } catch (x) {} pintarVistos(); } });
  $('#bResetVistos').onclick = () => { if (confirm('¿Borrar todas las marcas de «visto» de este navegador?')) { vistos.clear(); guardarVistos(); pintarVistos(); } };
  pintarVistos();

  /* ---------- Ir a un tema o bloque (#tema08, #tema09-b02-actividad) ---------- */
  function irA(id, flash = true) {
    if (!id) return false;
    const el = document.getElementById(id); if (!el) return false;
    const sec = el.closest('.tema'); if (!sec) return false;
    setOpen(sec, true);
    const target = el.classList.contains('tema') ? el : el;
    setTimeout(() => {
      target.scrollIntoView({ block: el.classList.contains('tema') ? 'start' : 'center' });
      if (flash && el.classList.contains('card')) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    }, 60);
    return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-goto]'); if (!a) return;
    e.preventDefault(); history.replaceState(null, '', '#' + a.dataset.goto); irA(a.dataset.goto);
  });
  window.addEventListener('hashchange', () => irA(decodeURIComponent(location.hash.slice(1))));
  if (location.hash.length > 1) irA(decodeURIComponent(location.hash.slice(1)));

  /* ---------- Buscador ---------- */
  const IDX = ARCHIVOS.map(a => ({ a, txt: norm([a.titulo, a.bloque.titulo, a.bloque.tema.nombre, a.bloque.teoria ? 'teoria' : 'actividad simulador', a.palabras, a.ruta.split('/').pop().replace(/[_.-]/g, ' ')].join(' | ')) }));
  const q = $('#q'), res = $('#results');
  let sel = -1, hits = [];
  function resaltar(texto, palabras) {
    let out = esc(texto);
    if (!palabras.length) return out;
    const n = norm(texto); const marks = [];
    palabras.forEach(p => { let i = n.indexOf(p); while (i >= 0) { marks.push([i, i + p.length]); i = n.indexOf(p, i + p.length); } });
    if (!marks.length) return out;
    marks.sort((x, y) => x[0] - y[0]);
    let r = '', last = 0;
    for (const [s, e] of marks) { if (s < last) continue; r += esc(texto.slice(last, s)) + '<mark>' + esc(texto.slice(s, e)) + '</mark>'; last = e; }
    return r + esc(texto.slice(last));
  }
  function buscar() {
    const v = norm(q.value).trim();
    if (!v) { res.hidden = true; hits = []; return; }
    const ws = v.split(/\s+/).filter(Boolean);
    hits = IDX.filter(x => ws.every(w => x.txt.includes(w))).map(x => {
      const t = norm(x.a.titulo + ' ' + x.a.bloque.titulo);
      return { a: x.a, score: ws.reduce((s, w) => s + (t.includes(w) ? 2 : 1), 0) };
    }).sort((x, y) => y.score - x.score).slice(0, 40).map(x => x.a);
    sel = hits.length ? 0 : -1;
    res.innerHTML = hits.length
      ? `<div class="r-info">${hits.length} resultado${hits.length === 1 ? '' : 's'} · Intro abre el primero</div>` + hits.map((a, i) => {
          const b = a.bloque, dentro = a.titulo !== b.titulo ? ` › ${esc(b.titulo)}` : '';
          return `<a class="r-item${i === sel ? ' sel' : ''}${vistos.has(a.ruta) ? ' visto' : ''}" href="${esc(a.ruta)}" target="_blank" rel="noopener" data-ruta="${esc(a.ruta)}" data-i="${i}">
            <span class="chip ${b.tipo}">${b.teoria ? 'Teoría' : 'Actividad'}</span>
            <span class="r-t">${resaltar(a.titulo, ws)}</span>
            <span class="r-p">${esc(b.tema.nombre)} · Bloque ${esc(b.numero)}${dentro}</span>
            <button class="r-go" type="button" data-ver="${esc(b.id)}">Ver en el tema</button>
          </a>`;
        }).join('')
      : `<div class="r-info">No hay actividades con «${esc(q.value.trim())}». Prueba con otra palabra (por ejemplo: <i>chmod</i>, <i>DNS</i>, <i>rack</i>).</div>`;
    res.hidden = false;
  }
  function mover(d) { if (!hits.length) return; sel = (sel + d + hits.length) % hits.length; $$('.r-item', res).forEach((el, i) => el.classList.toggle('sel', i === sel)); $$('.r-item', res)[sel].scrollIntoView({ block: 'nearest' }); }
  q.addEventListener('input', buscar);
  q.addEventListener('focus', () => { if (q.value.trim()) buscar(); });
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); mover(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mover(-1); }
    else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); $$('.r-item', res)[sel].click(); }
    else if (e.key === 'Escape') { q.value = ''; res.hidden = true; q.blur(); }
  });
  res.addEventListener('click', e => {
    const ver = e.target.closest('[data-ver]');
    if (ver) { e.preventDefault(); e.stopPropagation(); res.hidden = true; history.replaceState(null, '', '#' + ver.dataset.ver); irA(ver.dataset.ver); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) res.hidden = true; });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !e.target.closest('input,textarea,[contenteditable]')) { e.preventDefault(); q.focus(); q.select(); }
  });

  /* ---------- Avisos ---------- */
  let toastT = null;
  function toast(msg, kind = '', ms = 5000) {
    const t = $('#toast'); t.className = 'toast ' + kind; t.innerHTML = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms);
  }

  /* ---------- Descargar para Moodle (SCORM) ---------- */
  document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-scorm]'); if (!btn) return;
    const b = BLOQUES.find(x => x.id === btn.dataset.scorm); if (!b) return;
    const txt = btn.innerHTML; btn.disabled = true; btn.innerHTML = ICON.box + 'Generando…';
    try {
      const multi = b.archivos.length > 1;
      const sims = b.archivos.map(a => ({ url: a.ruta, titulo: multi ? `${a.n}. ${a.titulo}` : a.titulo }));
      const titulo = `${b.tema.nombre} · ${b.titulo}`;
      const { blob, scos } = await window.SCORM.crearPaquete(titulo, sims);
      const name = `scorm_${b.tema.id}_${b.numero}_${slug(b.titulo)}.zip`;
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
      toast(`Paquete <b>${esc(name)}</b> descargado: ${scos.length} pestaña${scos.length === 1 ? '' : 's'} (${scos.map(s => s.peso.toFixed(2)).join(' + ')} = 100).`, 'ok');
    } catch (err) {
      console.error(err); toast(esc(err.message || err), 'err', 9000);
    } finally { btn.disabled = false; btn.innerHTML = txt; }
  });

  /* ---------- Ayuda «?» y ventana de Moodle ---------- */
  const pop = $('#pop'); let popBtn = null;
  function cerrarPop() { pop.hidden = true; if (popBtn) popBtn.setAttribute('aria-expanded', 'false'); popBtn = null; }
  document.addEventListener('click', e => {
    const h = e.target.closest('.help');
    if (h) {
      e.stopPropagation();
      if (popBtn === h) { cerrarPop(); return; }
      cerrarPop(); popBtn = h; h.setAttribute('aria-expanded', 'true'); pop.hidden = false;
      const r = h.getBoundingClientRect(), w = pop.offsetWidth;
      let left = r.left + window.scrollX + r.width / 2 - w / 2;
      left = Math.max(12, Math.min(left, document.documentElement.clientWidth - w - 12));
      let top = r.bottom + window.scrollY + 8;
      if (r.bottom + pop.offsetHeight + 16 > innerHeight) top = r.top + window.scrollY - pop.offsetHeight - 8;
      pop.style.left = left + 'px'; pop.style.top = top + 'px';
      return;
    }
    if (!e.target.closest('#pop')) cerrarPop();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarPop(); });
  window.addEventListener('resize', cerrarPop);
  const modal = $('#moodle');
  $$('[data-open-moodle]').forEach(b => b.addEventListener('click', () => { cerrarPop(); modal.showModal(); }));
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
})();
