/* Buscador de inmuebles
 * Todo funciona en el navegador. Los datos vienen de:
 *   1. data/inmuebles.local.json (lo genera collector/recolectar.py)
 *   2. lo que el usuario añade o importa aquí (se guarda en localStorage)
 */
(() => {
  'use strict';

  const TIPOS = {
    piso:     { label: 'Piso',            color: '#2c7be5', icon: '🏢' },
    atico:    { label: 'Ático',           color: '#6f42c1', icon: '🌇' },
    casa:     { label: 'Casa',            color: '#ef572e', icon: '🏡' },
    chalet:   { label: 'Chalet / villa',  color: '#d63384', icon: '🏖️' },
    adosado:  { label: 'Adosado',         color: '#fd7e14', icon: '🏘️' },
    terreno:  { label: 'Terreno / parcela', color: '#2f8f5b', icon: '🌳' },
    local:    { label: 'Local',           color: '#6c757d', icon: '🏪' },
    nave:     { label: 'Nave',            color: '#495057', icon: '🏭' },
    garaje:   { label: 'Garaje / trastero', color: '#adb5bd', icon: '🚗' },
    amarre:   { label: 'Amarre', color: '#0aa2c0', icon: '⛵' },
    edificio: { label: 'Edificio',        color: '#343a40', icon: '🏛️' },
    otro:     { label: 'Otro',            color: '#8d7b6a', icon: '📍' },
  };
  const TIPO_ALIAS = [
    [/[aá]tico|penthouse|d[uú]plex/i, 'atico'],
    [/chalet|villa|torre\b|unifamiliar aislad|mas[ií]a|masia|finca r[uú]stica con casa/i, 'chalet'],
    [/adosad|pareado|semi/i, 'adosado'],
    [/terreno|solar|parcela|finca|land|plot/i, 'terreno'],
    [/local|comercial|oficina|office|premises/i, 'local'],
    [/nave|industrial|almac[eé]n/i, 'nave'],
    [/amarre|mooring/i, 'amarre'],
    [/garaje|parking|plaza|trastero|garage/i, 'garaje'],
    [/edificio|building/i, 'edificio'],
    [/casa|house|unifamiliar|r[uú]stica|chalet/i, 'casa'],
    [/piso|apartamento|apartment|flat|estudio|loft|planta baja|homes?/i, 'piso'],
  ];
  const ESTADOS = { nuevo: 'Nuevo', visto: 'Visto', contactado: 'Contactado', elegido: 'Elegido', descartado: 'Descartado' };
  const ANUNCIANTE = { particular: 'Particular', agencia: 'Agencia', banco: 'Banco', subasta: 'Subasta' };

  const LS_ITEMS = 'buscador-inmuebles.items.v1';
  const LS_DELETED = 'buscador-inmuebles.deleted.v1';
  const LS_TOWNS = 'buscador-inmuebles.towns.v1';
  const LS_SEL = 'buscador-inmuebles.sel.v1';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmtEur = n => n == null ? '—' : new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
  const fmtNum = n => new Intl.NumberFormat('es-ES').format(n);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const num = v => { if (v == null || v === '') return null; const n = Number(String(v).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const coord = v => { if (v == null || v === '') return null; const n = Number(String(v).trim().replace(',', '.')); return Number.isFinite(n) ? n : null; };
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const median = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); if (!s.length) return null; const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  // ---------- estado ----------
  let towns = [...window.POBLACIONES, ...load(LS_TOWNS, [])];
  let selTowns = new Set(load(LS_SEL, towns.map(t => t.id)));
  let store = load(LS_ITEMS, {});         // id -> inmueble
  let deleted = new Set(load(LS_DELETED, []));
  let fileNote = '';
  let highlighted = null;

  const townById = id => towns.find(t => t.id === id);
  function matchTown(name) {
    const n = norm(name);
    if (!n) return null;
    return towns.find(t => norm(t.nombre) === n || t.id === n.replace(/ /g, '-'))
      || towns.find(t => n.includes(norm(t.nombre)) || norm(t.nombre).includes(n))
      || null;
  }
  function detectTipo(v, extra = '') {
    if (v && TIPOS[v]) return v;
    const s = `${v || ''} ${extra}`;
    for (const [re, t] of TIPO_ALIAS) if (re.test(s)) return t;
    return 'otro';
  }
  function detectFuente(url) {
    try {
      const h = new URL(url).hostname.replace(/^www\./, '');
      const f = window.FUENTES.find(f => h.endsWith(f.sitio.replace(/^es\./, '')));
      return f ? f.nombre : h;
    } catch { return ''; }
  }

  // Normaliza cualquier registro (del JSON, de un CSV o del formulario).
  function normalize(raw) {
    const it = { ...raw };
    it.titulo = String(it.titulo ?? it.title ?? '').trim();
    it.url = String(it.url ?? it.enlace ?? it.link ?? '').trim();
    it.precio = num(it.precio ?? it.price);
    it.m2 = num(it.m2 ?? it.superficie ?? it.size);
    it.m2_parcela = num(it.m2_parcela ?? it.parcela ?? it.plot);
    it.habitaciones = num(it.habitaciones ?? it.rooms ?? it.dormitorios);
    it.banos = num(it.banos ?? it['baños'] ?? it.bathrooms);
    it.lat = coord(it.lat ?? it.latitude ?? it.latitud);
    it.lng = coord(it.lng ?? it.lon ?? it.longitude ?? it.longitud);
    it.tipo = detectTipo(it.tipo ?? it.propertyType ?? it.type, it.titulo);
    const town = townById(it.poblacion) || matchTown(it.poblacion ?? it.municipio ?? it.municipality ?? it.town);
    if (town) it.poblacion = town.id; else it.poblacion = String(it.poblacion ?? '').trim();
    it.fuente = String(it.fuente || detectFuente(it.url) || 'Manual');
    it.estado = ESTADOS[it.estado] ? it.estado : 'nuevo';
    it.tipo_anunciante = ANUNCIANTE[it.tipo_anunciante] ? it.tipo_anunciante : '';
    it.fotos = Array.isArray(it.fotos) ? it.fotos : String(it.fotos ?? it.foto ?? '').split(/[\n|]+/).map(s => s.trim()).filter(Boolean);
    it.fecha_captura = it.fecha_captura || new Date().toISOString().slice(0, 10);
    it.id = String(it.id || (it.url ? 'u' + hash(it.url) : 'm' + hash(it.titulo + it.precio + it.poblacion + Math.random())));
    return it;
  }

  // Posición en el mapa; sin coordenadas se usa el centro de la población con un
  // pequeño desplazamiento estable para que no se tapen entre sí.
  function position(it) {
    if (it.lat != null && it.lng != null) return { lat: it.lat, lng: it.lng, aprox: false };
    const t = townById(it.poblacion);
    if (!t || t.lat == null) return null;
    const h = hash(it.id), a = (h % 360) * Math.PI / 180, r = 0.002 + ((h >> 9) % 100) / 100 * 0.006;
    return { lat: t.lat + Math.sin(a) * r, lng: t.lng + Math.cos(a) * r * 1.35, aprox: true };
  }

  function persist() { save(LS_ITEMS, store); save(LS_DELETED, [...deleted]); }

  async function loadFile() {
    try {
      const res = await fetch('data/inmuebles.local.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.inmuebles || [];
      let added = 0;
      for (const r of list) {
        const it = normalize(r);
        if (deleted.has(it.id)) continue;
        const prev = store[it.id];
        if (!prev) added++;
        // Lo que el usuario ha trabajado (estado, notas) manda sobre el fichero.
        store[it.id] = prev ? { ...it, estado: prev.estado, notas: prev.notas } : it;
      }
      if (data.generado) fileNote = `Datos recopilados el ${new Date(data.generado).toLocaleDateString('es-ES')}`;
      persist();
      if (added) toast(`${added} inmuebles nuevos desde el recolector`);
    } catch (e) {
      if (location.protocol === 'file:') fileNote = 'Abierto como fichero local: los datos no se leen. Ábrelo con: python3 collector/recolectar.py servir';
    }
  }

  // ---------- filtros ----------
  const F = {
    texto: $('#f-texto'), tipo: $('#f-tipo'), pmin: $('#f-pmin'), pmax: $('#f-pmax'), m2: $('#f-m2'),
    hab: $('#f-hab'), anunciante: $('#f-anunciante'), estado: $('#f-estado'), orden: $('#f-orden'),
  };
  for (const [k, v] of Object.entries(TIPOS)) F.tipo.add(new Option(v.label, k));

  function allItems() { return Object.values(store).filter(it => !deleted.has(it.id)); }

  function duplicates(items) {
    const groups = {};
    for (const it of items) {
      if (!it.precio || !it.poblacion) continue;
      const k = `${it.poblacion}|${it.tipo}|${Math.round(it.precio / 5000)}|${it.m2 ? Math.round(it.m2 / 5) : ''}`;
      (groups[k] ||= []).push(it.id);
    }
    const dup = new Set();
    for (const ids of Object.values(groups)) if (ids.length > 1) ids.forEach(i => dup.add(i));
    return dup;
  }

  function filtered() {
    const q = norm(F.texto.value), pmin = num(F.pmin.value), pmax = num(F.pmax.value), m2 = num(F.m2.value), hab = num(F.hab.value);
    const out = allItems().filter(it => {
      if (it.poblacion && townById(it.poblacion) && !selTowns.has(it.poblacion)) return false;
      if (F.tipo.value && it.tipo !== F.tipo.value) return false;
      if (pmin != null && (it.precio ?? 0) < pmin) return false;
      if (pmax != null && (it.precio ?? Infinity) > pmax) return false;
      if (m2 != null && (it.m2 ?? 0) < m2) return false;
      if (hab != null && (it.habitaciones ?? 0) < hab) return false;
      if (F.anunciante.value && it.tipo_anunciante !== F.anunciante.value) return false;
      if (F.estado.value && it.estado !== F.estado.value) return false;
      if (q && !norm(`${it.titulo} ${it.direccion} ${it.descripcion} ${it.ref} ${it.fuente} ${it.anunciante} ${it.notas}`).includes(q)) return false;
      return true;
    });
    const eurm2 = it => it.precio && it.m2 ? it.precio / it.m2 : Infinity;
    const town = it => townById(it.poblacion)?.nombre || it.poblacion || '';
    const sorters = {
      fecha: (a, b) => String(b.fecha_publicacion || b.fecha_captura).localeCompare(String(a.fecha_publicacion || a.fecha_captura)),
      'precio-asc': (a, b) => (a.precio ?? Infinity) - (b.precio ?? Infinity),
      'precio-desc': (a, b) => (b.precio ?? -1) - (a.precio ?? -1),
      'eurm2-asc': (a, b) => eurm2(a) - eurm2(b),
      'm2-desc': (a, b) => (b.m2 ?? -1) - (a.m2 ?? -1),
      poblacion: (a, b) => town(a).localeCompare(town(b), 'es') || (a.precio ?? 0) - (b.precio ?? 0),
    };
    // Los descartados siempre al final.
    return out.sort((a, b) => (a.estado === 'descartado') - (b.estado === 'descartado') || sorters[F.orden.value](a, b));
  }

  // ---------- mapa ----------
  const map = L.map('map', { zoomControl: true }).setView([42.27, 3.15], 11);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19, subdomains: 'abcd',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  }).addTo(map);
  const cluster = L.markerClusterGroup({ maxClusterRadius: 40, showCoverageOnHover: false, spiderfyOnMaxZoom: true });
  map.addLayer(cluster);
  const townLayer = L.layerGroup().addTo(map);
  const markers = new Map();
  const legend = L.control({ position: 'bottomleft' });
  legend.onAdd = () => {
    const d = L.DomUtil.create('div', 'legend');
    d.innerHTML = Object.entries(TIPOS).filter(([k]) => !['edificio', 'nave', 'garaje'].includes(k))
      .map(([, v]) => `<div><i style="background:${v.color}"></i>${v.label}</div>`).join('') +
      '<div style="opacity:.7"><i style="background:#bbb;border:1px dashed #666"></i>Ubicación aproximada</div>';
    return d;
  };
  legend.addTo(map);

  function pinIcon(it, aprox) {
    const c = TIPOS[it.tipo]?.color || '#888';
    return L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24],
      html: `<div class="pin ${aprox ? 'aprox' : ''} ${it.estado === 'elegido' ? 'on' : ''}" style="background:${c}"></div>` });
  }
  function popupHtml(it) {
    const t = townById(it.poblacion);
    return `<div class="pop">${it.fotos[0] ? `<img src="${esc(it.fotos[0])}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
      <b>${fmtEur(it.precio)}</b><br>${esc(it.titulo)}<br>
      <span style="color:#6e6662">${esc(TIPOS[it.tipo].label)} · ${esc(t?.nombre || it.poblacion)}${it.m2 ? ` · ${fmtNum(it.m2)} m²` : ''}</span><br>
      ${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">Ver anuncio (${esc(it.fuente)})</a>` : ''}</div>`;
  }

  function renderMap(items) {
    cluster.clearLayers(); markers.clear();
    const pts = [];
    for (const it of items) {
      const p = position(it);
      if (!p) continue;
      const m = L.marker([p.lat, p.lng], { icon: pinIcon(it, p.aprox), title: it.titulo });
      m.bindPopup(() => popupHtml(it));
      m.on('click', () => highlight(it.id, true));
      markers.set(it.id, m); cluster.addLayer(m); pts.push([p.lat, p.lng]);
    }
    townLayer.clearLayers();
    for (const t of towns) if (selTowns.has(t.id) && t.lat != null) {
      L.circleMarker([t.lat, t.lng], { radius: 4, color: '#231f20', weight: 1, fillOpacity: .6 })
        .bindTooltip(t.nombre, { permanent: false, direction: 'top' }).addTo(townLayer);
    }
    return pts;
  }
  function fitTo(pts) {
    if (!pts.length) pts = towns.filter(t => selTowns.has(t.id) && t.lat != null).map(t => [t.lat, t.lng]);
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.15), { maxZoom: 14 });
  }

  // ---------- listado ----------
  function cardHtml(it, dup) {
    const t = townById(it.poblacion), tipo = TIPOS[it.tipo];
    const eur = it.precio && it.m2 ? `${fmtNum(Math.round(it.precio / it.m2))} €/m²` : '';
    const meta = [it.m2 && `${fmtNum(it.m2)} m²`, it.m2_parcela && `parcela ${fmtNum(it.m2_parcela)} m²`,
      it.habitaciones != null && `${it.habitaciones} hab.`, it.banos != null && `${it.banos} baños`].filter(Boolean).join(' · ');
    const tags = [
      it.demo && '<span class="tag demo">EJEMPLO FICTICIO</span>',
      `<span class="tag">${esc(tipo.label)}</span>`,
      it.tipo_anunciante === 'particular' && '<span class="tag part">Particular</span>',
      it.tipo_anunciante === 'banco' && '<span class="tag banco">Banco</span>',
      it.tipo_anunciante === 'subasta' && '<span class="tag subasta">Subasta</span>',
      it.tipo_anunciante === 'agencia' && `<span class="tag">${esc(it.anunciante || 'Agencia')}</span>`,
      `<span class="tag">${esc(it.fuente)}</span>`,
      dup && '<span class="tag dup" title="Mismo tipo, precio y superficie parecidos en la misma población">¿Duplicado?</span>',
      it.lat == null && '<span class="tag aprox">Ubicación aprox.</span>',
      !['nuevo', 'elegido'].includes(it.estado) && `<span class="tag">${ESTADOS[it.estado]}</span>`,
    ].filter(Boolean).join('');
    const ph = it.fotos[0] ? `style="background-image:url('${esc(it.fotos[0]).replace(/'/g, '%27')}')"` : '';
    return `<article class="card ${it.estado}" data-id="${esc(it.id)}">
      <div class="ph" ${ph}>${it.fotos[0] ? '' : tipo.icon}</div>
      <div class="bd">
        <div class="row"><span class="price">${fmtEur(it.precio)}</span><span class="eurm2">${eur}</span></div>
        <h3 title="${esc(it.titulo)}">${esc(it.titulo || '(sin título)')}</h3>
        <div class="meta">${esc(t?.nombre || it.poblacion || 'Sin población')}${it.direccion ? ' · ' + esc(it.direccion) : ''}</div>
        ${meta ? `<div class="meta">${meta}</div>` : ''}
        <div class="tags">${tags}</div>
        <div class="acts">
          <button class="star ${it.estado === 'elegido' ? 'on' : ''}" data-act="elegir">★ ${it.estado === 'elegido' ? 'Elegido' : 'Elegir para landing'}</button>
          ${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">Anuncio ↗</a>` : ''}
          <button data-act="editar">Editar</button>
          <button data-act="${it.estado === 'descartado' ? 'recuperar' : 'descartar'}">${it.estado === 'descartado' ? 'Recuperar' : 'Descartar'}</button>
        </div>
      </div></article>`;
  }

  function renderStats(items) {
    const all = allItems();
    const priced = items.filter(i => i.precio);
    const ratios = items.filter(i => i.precio && i.m2).map(i => i.precio / i.m2);
    const parts = items.filter(i => i.tipo_anunciante === 'particular').length;
    const eleg = all.filter(i => i.estado === 'elegido').length;
    const demo = all.some(i => i.demo);
    $('#stats').innerHTML = [
      `<span><b>${fmtNum(items.length)}</b> de ${fmtNum(all.length)} inmuebles</span>`,
      priced.length && `<span>Precio mediano <b>${fmtEur(median(priced.map(i => i.precio)))}</b></span>`,
      ratios.length && `<span>Mediana <b>${fmtNum(Math.round(median(ratios)))} €/m²</b></span>`,
      `<span><b>${parts}</b> de particulares</span>`,
      `<span><b>${eleg}</b> elegidos para landing</span>`,
      demo && '<span class="demo-flag">Hay ejemplos ficticios cargados</span>',
      fileNote && `<span>${esc(fileNote)}</span>`,
    ].filter(Boolean).join('');
  }

  function renderTowns() {
    const counts = {};
    for (const it of allItems()) counts[it.poblacion] = (counts[it.poblacion] || 0) + 1;
    const allOn = towns.every(t => selTowns.has(t.id));
    $('#town-chips').innerHTML = `<button class="chip all ${allOn ? 'on' : ''}" data-town="*">Todas</button>` +
      towns.map(t => `<button class="chip ${selTowns.has(t.id) ? 'on' : ''}" data-town="${esc(t.id)}">${esc(t.nombre)} <span class="n">${counts[t.id] || 0}</span></button>`).join('');
  }

  let firstRender = true;
  function render({ fit = false } = {}) {
    const items = filtered();
    const dup = duplicates(allItems());
    renderTowns();
    renderStats(items);
    $('#list').innerHTML = items.length ? items.map(it => cardHtml(it, dup.has(it.id))).join('') :
      `<div class="empty">${allItems().length ? 'Ningún inmueble cumple los filtros.' :
        'Todavía no hay inmuebles.<br><br>1. Pulsa <b>Buscar en portales</b> para abrir las búsquedas de cada población.<br>2. Añade los que te interesen con <b>+ Añadir inmueble</b> o importa un CSV.<br>3. O ejecuta el recolector (API oficial de Idealista) para llenar el listado automáticamente.<br><br><button class="ghost small" data-export="demo">Ver con ejemplos ficticios</button>'}</div>`;
    const pts = renderMap(items);
    if (fit || firstRender) fitTo(pts);
    firstRender = false;
    if (highlighted) highlight(highlighted, false);
  }

  function highlight(id, scroll) {
    highlighted = id;
    $$('.card.hl').forEach(c => c.classList.remove('hl'));
    const card = $(`.card[data-id="${CSS.escape(id)}"]`);
    if (card) { card.classList.add('hl'); if (scroll) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  }

  // ---------- eventos ----------
  let rt;
  const rerender = () => { clearTimeout(rt); rt = setTimeout(() => render(), 120); };
  Object.values(F).forEach(el => el.addEventListener('input', rerender));
  $('#f-more').onclick = () => $('.filters').classList.toggle('open');
  $('#f-reset').onclick = () => { Object.values(F).forEach(el => el.value = ''); F.orden.value = 'fecha'; render(); };

  $('#town-chips').onclick = e => {
    const b = e.target.closest('[data-town]'); if (!b) return;
    const id = b.dataset.town;
    if (id === '*') selTowns = towns.every(t => selTowns.has(t.id)) ? new Set() : new Set(towns.map(t => t.id));
    else if (e.shiftKey || e.metaKey || e.ctrlKey) selTowns = new Set([id]);
    else selTowns.has(id) ? selTowns.delete(id) : selTowns.add(id);
    save(LS_SEL, [...selTowns]);
    render({ fit: true });
  };
  $('#town-chips').addEventListener('dblclick', e => {
    const b = e.target.closest('[data-town]'); if (!b || b.dataset.town === '*') return;
    selTowns = new Set([b.dataset.town]); save(LS_SEL, [...selTowns]); render({ fit: true });
  });

  $('#town-add').onsubmit = async e => {
    e.preventDefault();
    const name = $('#town-input').value.trim(); if (!name) return;
    if (matchTown(name) && norm(matchTown(name).nombre) === norm(name)) { toast('Esa población ya está en la lista'); return; }
    let lat = null, lng = null, display = name;
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=es&q=${encodeURIComponent(name + ', Girona')}`);
      const [hit] = await r.json();
      if (hit) { lat = +hit.lat; lng = +hit.lon; display = hit.name || name; }
    } catch { /* sin conexión: se añade sin coordenadas */ }
    const t = { id: norm(display).replace(/ /g, '-'), nombre: display, municipio: display, lat, lng, custom: true };
    const custom = load(LS_TOWNS, []); custom.push(t); save(LS_TOWNS, custom);
    towns.push(t); selTowns.add(t.id); save(LS_SEL, [...selTowns]);
    $('#town-input').value = '';
    toast(lat == null ? `${display} añadida (sin ubicación en el mapa)` : `${display} añadida`);
    render({ fit: true });
  };

  $('#list').onclick = e => {
    const exp = e.target.closest('[data-export]'); if (exp) return doExport(exp.dataset.export);
    const card = e.target.closest('.card'); if (!card) return;
    const it = store[card.dataset.id];
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) {
      highlight(it.id, false);
      const m = markers.get(it.id);
      if (m) cluster.zoomToShowLayer(m, () => m.openPopup());
      return;
    }
    if (act === 'editar') return openEdit(it);
    if (act === 'elegir') it.estado = it.estado === 'elegido' ? 'visto' : 'elegido';
    if (act === 'descartar') it.estado = 'descartado';
    if (act === 'recuperar') it.estado = 'visto';
    persist(); render();
  };

  // ---------- fuentes ----------
  function openFuentes() {
    const sel = towns.filter(t => selTowns.has(t.id));
    const groups = [...new Set(window.FUENTES.map(f => f.grupo))];
    const q = (t, f) => {
      const place = t.municipio && t.municipio !== t.nombre ? `"${t.nombre}" ${t.municipio}` : `"${t.nombre}"`;
      const what = f.id === 'boe' ? 'subasta inmueble' : 'venta';
      return `https://www.google.com/search?q=${encodeURIComponent(`site:${f.sitio} ${what} ${place}`)}`;
    };
    $('#fuentes-body').innerHTML = (sel.length ? sel : towns).map(t => `<div class="src-town"><h3>${esc(t.nombre)}</h3>
      ${groups.map(g => `<div class="src-group"><span>${esc(g)}</span>${window.FUENTES.filter(f => f.grupo === g)
        .map(f => `<a href="${q(t, f)}" target="_blank" rel="noopener">${esc(f.nombre)}</a>`).join('')}</div>`).join('')}</div>`).join('');
    $('#dlg-fuentes').showModal();
  }
  $('#btn-fuentes').onclick = openFuentes;

  // ---------- alta / edición ----------
  const form = $('#form-edit'), dlg = $('#dlg-edit');
  for (const [k, v] of Object.entries(TIPOS)) form.tipo.add(new Option(v.label, k));
  let editing = null, picking = false, pickMarker = null;

  function fillTownSelect() {
    form.poblacion.innerHTML = '';
    towns.forEach(t => form.poblacion.add(new Option(t.nombre, t.id)));
  }
  function openEdit(it, prefill = {}) {
    fillTownSelect();
    editing = it || null;
    form.reset();
    $('#edit-title').textContent = it ? 'Editar inmueble' : 'Añadir inmueble';
    $('#btn-borrar').hidden = !it;
    const d = it || { estado: 'nuevo', poblacion: [...selTowns][0] || towns[0].id, tipo: 'piso', ...prefill };
    for (const el of form.elements) {
      if (!el.name || !(el.name in d)) continue;
      el.value = el.name === 'fotos' ? (d.fotos || []).join('\n') : (d[el.name] ?? '');
    }
    dlg.showModal();
  }
  $('#btn-nuevo').onclick = () => openEdit(null);
  form.url.addEventListener('change', () => { if (!form.fuente.value) form.fuente.value = detectFuente(form.url.value); });

  // Fijar ubicación pulsando en el mapa.
  form.lat.addEventListener('focus', startPick); form.lng.addEventListener('focus', startPick);
  function startPick() {
    if (picking || matchMedia('(max-width: 860px)').matches) return;
    picking = true; dlg.classList.add('picking');
    toast('Pulsa en el mapa para fijar la ubicación (Esc para cancelar)');
  }
  function endPick() { picking = false; dlg.classList.remove('picking'); }
  map.on('click', e => {
    if (!picking) return;
    form.lat.value = e.latlng.lat.toFixed(6); form.lng.value = e.latlng.lng.toFixed(6);
    if (pickMarker) pickMarker.remove();
    pickMarker = L.marker(e.latlng).addTo(map);
    endPick();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && picking) { e.preventDefault(); endPick(); } });
  dlg.addEventListener('close', () => { endPick(); if (pickMarker) { pickMarker.remove(); pickMarker = null; } });

  form.addEventListener('submit', e => {
    if (e.submitter?.value !== 'save') return;
    const d = Object.fromEntries(new FormData(form));
    const it = normalize({ ...(editing || {}), ...d, id: editing?.id });
    if (editing && !d.lat) { it.lat = null; } if (editing && !d.lng) { it.lng = null; }
    store[it.id] = it; deleted.delete(it.id); persist();
    toast(editing ? 'Cambios guardados' : 'Inmueble añadido');
    render();
  });
  $('#btn-borrar').onclick = () => {
    if (!editing) return;
    delete store[editing.id]; deleted.add(editing.id); persist();
    dlg.close(); toast('Inmueble borrado'); render();
  };

  // ---------- botón de captura (bookmarklet) ----------
  // Se ejecuta en la página del anuncio que el usuario tiene abierta y abre el
  // buscador con los datos en el hash (#add=...). No sale nada hacia terceros.
  function bookmarkletCode() {
    const base = location.href.split('#')[0];
    const src = `(()=>{const B=${JSON.stringify(base)};const t=document.body.innerText||'';
const g=s=>(document.querySelector('meta[property="'+s+'"],meta[name="'+s+'"]')||{}).content||'';
const m=r=>(t.match(r)||[])[1]||'';
const d={url:location.href.split('#')[0],titulo:(g('og:title')||document.title).slice(0,160),
fotos:[g('og:image')].filter(Boolean),precio:m(/(\\d{1,3}(?:[.\\s\\u00a0]\\d{3})+|\\d{4,7})\\s?\\u20ac/),
m2:m(/(\\d{2,5}(?:[.,]\\d+)?)\\s?m(?:\\u00b2|2)(?![a-z])/i),habitaciones:m(/(\\d{1,2})\\s?(?:hab|dorm)/i),
banos:m(/(\\d{1,2})\\s?ba\\u00f1o/i),descripcion:(g('og:description')||g('description')).slice(0,600),
particular:/\\bparticular\\b/i.test(t)?1:0};
window.open(B+'#add='+encodeURIComponent(JSON.stringify(d)),'buscador-inmuebles');})()`;
    return 'javascript:' + encodeURIComponent(src.replace(/\n/g, ''));
  }
  function townInText(text) {
    const n = ` ${norm(text)} `;
    return [...towns].sort((a, b) => b.nombre.length - a.nombre.length).find(t => n.includes(` ${norm(t.nombre)} `));
  }
  function handleHash() {
    if (!location.hash.startsWith('#add=')) return;
    let d;
    try { d = JSON.parse(decodeURIComponent(location.hash.slice(5))); } catch { return; }
    history.replaceState(null, '', location.pathname + location.search);
    if (dlg.open) dlg.close();
    const town = townInText(`${d.titulo} ${d.descripcion}`);
    const tipo = detectTipo('', `${d.titulo} ${d.descripcion}`);
    const prev = Object.values(store).find(i => i.url && i.url === d.url);
    if (prev) { toast('Este anuncio ya estaba guardado: lo abro para editarlo'); return openEdit(prev); }
    openEdit(null, {
      url: d.url, titulo: d.titulo, fotos: d.fotos || [], descripcion: d.descripcion,
      precio: num(d.precio), m2: num(d.m2), habitaciones: num(d.habitaciones), banos: num(d.banos),
      tipo: tipo === 'otro' ? 'piso' : tipo, poblacion: town ? town.id : ([...selTowns][0] || towns[0].id),
      tipo_anunciante: d.particular ? 'particular' : '', fuente: detectFuente(d.url),
    });
    toast(town ? 'Revisa los datos y pulsa Guardar' : 'No he reconocido la población: elígela antes de guardar');
  }
  window.addEventListener('hashchange', handleHash);
  $('#copy-bm').onclick = async () => { try { await navigator.clipboard.writeText(bookmarkletCode()); toast('Código copiado'); } catch { toast('No se ha podido copiar'); } };

  // ---------- importar / exportar ----------
  function parseCSV(text) {
    const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const head = rows.shift().map(h => norm(h).replace(/ /g, '_').replace(/^banos$/, 'banos'));
    return rows.filter(r => r.some(Boolean)).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  }
  $('#file-import').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const text = (await f.text()).replace(/^﻿/, '');
    let rows;
    try { rows = f.name.endsWith('.json') ? (j => Array.isArray(j) ? j : j.inmuebles)(JSON.parse(text)) : parseCSV(text); }
    catch { toast('No se ha podido leer el fichero'); return; }
    let n = 0, sinPob = 0;
    for (const r of rows || []) {
      const it = normalize(r);
      if (!it.titulo && !it.url) continue;
      if (!townById(it.poblacion)) sinPob++;
      store[it.id] = store[it.id] ? { ...it, estado: store[it.id].estado, notas: store[it.id].notas || it.notas } : it;
      deleted.delete(it.id); n++;
    }
    persist(); e.target.value = '';
    toast(`${n} inmuebles importados${sinPob ? ` (${sinPob} sin población reconocida)` : ''}`);
    render({ fit: true });
  };

  const COLS = ['id', 'titulo', 'tipo', 'poblacion', 'direccion', 'precio', 'm2', 'm2_parcela', 'habitaciones', 'banos',
    'tipo_anunciante', 'anunciante', 'fuente', 'url', 'lat', 'lng', 'estado', 'notas', 'fecha_publicacion', 'fecha_captura', 'fotos', 'descripcion'];
  function download(name, content, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function doExport(kind) {
    $('#menu-list').hidden = true;
    const today = new Date().toISOString().slice(0, 10);
    if (kind === 'csv') {
      const cell = v => { const s = Array.isArray(v) ? v.join('|') : String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      const rows = filtered().map(it => COLS.map(c => cell(c === 'poblacion' ? (townById(it.poblacion)?.nombre || it.poblacion) : it[c])).join(';'));
      download(`inmuebles-${today}.csv`, '﻿' + [COLS.join(';'), ...rows].join('\n'), 'text/csv');
    } else if (kind === 'json') {
      download(`inmuebles-${today}.json`, JSON.stringify({ generado: new Date().toISOString(), inmuebles: filtered() }, null, 2), 'application/json');
    } else if (kind === 'elegidos') {
      const el = allItems().filter(i => i.estado === 'elegido').map(i => ({ ...i, poblacion_nombre: townById(i.poblacion)?.nombre || i.poblacion }));
      if (!el.length) return toast('Marca primero algún inmueble con ★ Elegir para landing');
      download(`elegidos-landing-${today}.json`, JSON.stringify(el, null, 2), 'application/json');
    } else if (kind === 'captura') {
      $('#bookmarklet').href = bookmarkletCode();
      $('#dlg-captura').showModal();
    } else if (kind === 'demo') {
      for (const it of makeDemo()) store[it.id] = it;
      persist(); toast('Ejemplos ficticios cargados (marcados como EJEMPLO)'); render({ fit: true });
    } else if (kind === 'borrar-demo') {
      for (const id of Object.keys(store)) if (store[id].demo) delete store[id];
      persist(); toast('Ejemplos ficticios eliminados'); render({ fit: true });
    }
  }
  $('#btn-menu').onclick = e => { e.stopPropagation(); $('#menu-list').hidden = !$('#menu-list').hidden; };
  $('#menu-list').onclick = e => { const b = e.target.closest('[data-export]'); if (b) doExport(b.dataset.export); };
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) $('#menu-list').hidden = true; });

  // Datos inventados para probar la herramienta. NO son anuncios reales.
  function makeDemo() {
    const plan = [
      ['roses', 'piso', 'Apartamento con terraza frente a la playa', 289000, 78, 2, 'agencia'],
      ['roses', 'casa', 'Casa en Canyelles con vistas a la bahía', 645000, 190, 4, 'particular'],
      ['roses', 'terreno', 'Parcela urbana en Mas Fumats', 155000, null, null, 'agencia', 820],
      ['empuriabrava', 'chalet', 'Casa en canal con amarre de 12 m', 720000, 210, 4, 'agencia', 450],
      ['empuriabrava', 'piso', 'Estudio reformado cerca de la playa', 139000, 38, 1, 'particular'],
      ['empuriabrava', 'adosado', 'Adosado con jardín y piscina comunitaria', 315000, 120, 3, 'banco'],
      ['santa-margarida', 'piso', 'Piso a 200 m del mar', 205000, 65, 2, 'agencia'],
      ['santa-margarida', 'casa', 'Casa en canal con jardín', 498000, 160, 3, 'particular', 300],
      ['pau', 'casa', 'Casa de pueblo de piedra para reformar', 235000, 180, 4, 'particular'],
      ['pau', 'terreno', 'Finca rústica con olivos', 98000, null, null, 'particular', 12000],
      ['palau-saverdera', 'chalet', 'Villa con piscina y vistas al golfo', 890000, 280, 5, 'agencia', 1100],
      ['cadaques', 'casa', 'Casa blanca en el casco antiguo', 1150000, 170, 4, 'agencia'],
      ['cadaques', 'piso', 'Apartamento con vistas a la bahía', 480000, 70, 2, 'agencia'],
      ['llanca', 'piso', 'Piso en el puerto con terraza', 265000, 82, 2, 'particular'],
      ['llanca', 'local', 'Local comercial en zona de paso', 120000, 95, null, 'subasta'],
      ['port-de-la-selva', 'casa', 'Casa de pescadores junto al puerto', 560000, 140, 3, 'agencia'],
      ['vilajuiga', 'casa', 'Casa con patio y bodega', 189000, 150, 3, 'banco'],
      ['garriguella', 'terreno', 'Viña con masía en ruinas', 260000, null, null, 'agencia', 25000],
      ['garriguella', 'casa', 'Casa de pueblo reformada', 275000, 160, 4, 'particular'],
      ['lescala', 'piso', 'Ático con terraza en Riells', 345000, 85, 2, 'agencia'],
      ['lescala', 'adosado', 'Adosado en Empúries a 5 min de la playa', 380000, 140, 3, 'particular'],
    ];
    const d = new Date();
    return plan.map(([pob, tipo, titulo, precio, m2, hab, anun, parcela], i) => normalize({
      id: 'demo-' + i, demo: true, titulo: '[EJEMPLO] ' + titulo, tipo, poblacion: pob, precio, m2, habitaciones: hab,
      m2_parcela: parcela, tipo_anunciante: anun, anunciante: anun === 'agencia' ? 'Agencia ficticia' : '', fuente: 'Demo',
      fecha_captura: new Date(d - i * 86400000 * 1.7).toISOString().slice(0, 10),
      descripcion: 'Dato inventado para probar la herramienta. No es un anuncio real.',
    }));
  }

  // ---------- móvil ----------
  document.body.dataset.view = 'list';
  $('.mobile-switch').onclick = e => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    document.body.dataset.view = b.dataset.view;
    $$('.mobile-switch button').forEach(x => x.classList.toggle('on', x === b));
    if (b.dataset.view === 'map') setTimeout(() => { map.invalidateSize(); fitTo([...markers.values()].map(m => m.getLatLng())); }, 50);
  };

  let tt;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 3200); }

  render();
  loadFile().then(() => { render({ fit: true }); handleHash(); });
})();
