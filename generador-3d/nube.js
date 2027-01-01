// «Tus modelos», los mismos en todos tus aparatos.
// Cada aparato sigue guardando lo suyo (IndexedDB); aquí se iguala con la cuenta de Claude de quien mira:
//   data/users/<persona>/<modelo>            una ficha pequeña: cuándo cambió, cuántos trozos ocupa y qué fotos usa (o que se borró)
//   data/users/<persona>/<modelo>/cuerpo/…   el plano y el código, comprimidos y a trozos
//   las fotos, como archivos del artefacto
// Nunca se quita un modelo porque falte en la cuenta: solo si en otro aparato se pulsó ✕ y queda su marca de borrado.
"use strict";
const nube = (() => {
  const TROZO = 180000, CALMA = 2500, GRAVES = ["revoked", "not_granted", "capability_disabled", "capability_removed"], LLENO = ["quota_exceeded", "quota_or_state"], SUYOS = ["foto", "roto", "invalid_argument", "invalid_request", "too_large", "unsupported_type", "transform_error"];
  let db = null, fototeca = null, raiz = "", indice = null, libreta = null, ocupada = false, otra = false, reloj = null, apagada = false, primera = true, intentos = 0, avisoRed = null;
  const malos = new Map(), ritmo = new Map(), dibujos = new Map(), picadas = new Map(), clave = it => String(it.id), ficha = id => `${raiz}/${id}`;

  /* ───── Huellas: saber si algo ha cambiado sin comparar entero ───── */
  const picar = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (b >>> 0).toString(36) + "-" + (a >>> 0).toString(36) + "-" + s.length.toString(36); };
  const deFoto = url => { let h = picadas.get(url); if (!h) { if (picadas.size > 300) picadas.clear(); picadas.set(url, h = picar(url)); } return h; };
  const fotosDe = d => d.fotos ? [d.fotos.frente, ...(d.tomas || []).map(t => t.url)] : [];
  /** Lo que la persona o la IA han decidido. Fuera queda lo que cada aparato se hace solo al abrir un modelo (la foto pequeña, las familias de color…): si no, dos aparatos se contestarían sin fin. */
  function huella(d, ids = {}) {
    const f = u => ids[deFoto(u)] || "nueva " + deFoto(u), { mini, detalle, versiones, fotos, tomas, aspecto, alto, ...resto } = d;
    return picar(JSON.stringify([resto, d.tipo !== "texto" || d.altoFijo ? alto : 0, aspecto ? { ...aspecto, familias: null } : null, fotos ? [f(fotos.frente), ...(tomas || []).map(t => ({ ...t, url: f(t.url) }))] : null]));
  }

  /* ───── Empaquetar: las versiones de un modelo repiten casi todas sus piezas; cada pieza distinta va una vez ───── */
  const pasar = async (bytes, por) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(por)).arrayBuffer());
  async function empaquetar(d, ids) {
    const tabla = new Map(), num = p => { const s = JSON.stringify(p ?? null); let i = tabla.get(s); if (i === undefined) tabla.set(s, i = tabla.size); return i; }, pliega = p => p?.partes ? { ...p, partes: p.partes.map(num) } : p, f = u => ids[deFoto(u)];
    const datos = { ...d, plano: pliega(d.plano), versiones: (d.versiones || []).map(v => ({ ...v, plano: pliega(v.plano) })), ...(d.fotos ? { fotos: { frente: f(d.fotos.frente) }, tomas: (d.tomas || []).map(t => ({ ...t, url: f(t.url) })) } : {}) };
    let b = new TextEncoder().encode(JSON.stringify({ datos, piezas: [...tabla.keys()] })), z = 0; if (typeof CompressionStream === "function") { b = await pasar(b, new CompressionStream("gzip")); z = 1; }
    let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); s = btoa(s); return { z, trozos: Array.from({ length: Math.ceil(s.length / TROZO) }, (_, k) => s.slice(k * TROZO, (k + 1) * TROZO)) };
  }
  async function desempaquetar(s, z) {
    let b = Uint8Array.from(atob(s), c => c.charCodeAt(0)); if (z) b = await pasar(b, new DecompressionStream("gzip"));
    const { datos, piezas } = JSON.parse(new TextDecoder().decode(b)), abre = p => p?.partes ? { ...p, partes: p.partes.map(i => JSON.parse(piezas[i])) } : p; datos.plano = abre(datos.plano); datos.versiones = (datos.versiones || []).map(v => ({ ...v, plano: abre(v.plano) })); return datos;
  }

  /* ───── Fotos ───── */
  const aArchivo = url => { const [cab, cuerpo] = url.split(","), tipo = cab.slice(5).split(";")[0], b = /;base64/.test(cab) ? Uint8Array.from(atob(cuerpo), c => c.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(cuerpo)); return new Blob([b], { type: tipo }); };
  async function traerFoto(id) {
    const ruta = "/_blob/" + id; try { const r = await fetch(ruta); if (!r.ok) throw 0; const b = await r.blob(); return await new Promise((bien, mal) => { const l = new FileReader(); l.onload = () => bien(l.result); l.onerror = mal; l.readAsDataURL(b); }); } catch {}
    try { return comoURL(await lienzoDe(ruta)); } catch { throw { code: "foto" }; }
  }

  /* ───── Ir igualando ───── */
  const apunta = () => almacen("readwrite", s => s.put(libreta, "nube")).catch(() => {});
  const nuestros = () => cola.filter(x => x.estado !== "ejemplo"), creando = it => it === enMarcha || it.estado === "espera" || it.estado === "trabajando", liado = it => creando(it) || !!it.anular;

  /** Lo que aquí se ha quitado con ✕: primero la marca y después lo que ocupaba. */
  async function tirar() {
    for (const id of [...libreta.borrar]) {
      const r = indice.get(id), b = libreta.de[id]; if (r && !r.borrado || b && !r) {
        const t = Math.max(Date.now(), (r?.t || 0) + 1, (b?.t || 0) + 1); await db.doc(ficha(id)).set({ borrado: true, t }); indice.set(id, { borrado: true, t }); libreta.de[id] = { t };
        await vaciar(id, r); for (const a of new Set([...(r?.fotos || []), ...Object.values(b?.fotos || {})])) await fototeca.delete(a).catch(() => {});
      }
      libreta.borrar = libreta.borrar.filter(x => x !== id); await apunta();
    }
  }
  async function vaciar(id, r) { for (let k = 0; k < (r?.n || 0); k++) await db.doc(`${ficha(id)}/cuerpo/${r.t}.${k}`).delete().catch(() => {}); }

  /** Trae lo que ha cambiado en otro aparato. Devuelve si algo queda para luego porque aquí se está usando. */
  async function bajar() {
    let luego = false, llegan = 0; for (const [id, r] of [...indice]) {
      let it = nuestros().find(x => clave(x) === id); const b = libreta.de[id]; if (b && r.t <= b.t && (it || r.borrado) || libreta.borrar.includes(id) || malos.get(id) === r.t) continue;
      if (it && liado(it)) { luego = true; continue; }
      if (r.borrado) {
        if (it && b && huella(paraGuardar(it), b.fotos) === b.l) { libreta.de[id] = { t: r.t }; await apunta(); quitar(it, true); } else { libreta.de[id] = { t: r.t }; await apunta(); }      // si aquí se había tocado después, se queda y vuelve a subir
        continue;
      }
      try {
        pinta("bajando"); const T = await Promise.all(Array.from({ length: r.n }, (_, k) => db.doc(`${ficha(id)}/cuerpo/${r.t}.${k}`).get())); if (!T.every(x => x.exists)) { luego = true; continue; }      // justo lo están cambiando
        let d; try { d = await desempaquetar(T.map(x => x.data().s).join(""), r.z); } catch { throw { code: "roto" }; }
        const fotos = {}, trae = async a => { const u = await traerFoto(a); fotos[deFoto(u)] = a; return u; }; if (d.fotos) { d.fotos.frente = await trae(d.fotos.frente); for (const t of d.tomas || []) t.url = await trae(t.url); }
        const nuevo = await revivir(d); if (!nuevo) throw { code: "roto" }; if (libreta.borrar.includes(id)) continue; it = nuestros().find(x => clave(x) === id); if (it && liado(it)) { luego = true; continue; }
        if (it && !(b && huella(paraGuardar(it), b.fotos) === b.l)) {      // cambiado en los dos sitios: manda lo de la cuenta y lo de aquí queda a un «Deshacer»
          const v = versionDe(it); if (JSON.stringify(v) !== JSON.stringify(versionDe(nuevo))) { nuevo.versiones = [...(nuevo.versiones || []).slice(-9), v]; decir(`«${nuevo.nombre}» también se cambió en otro aparato. Pulsa «Deshacer» para volver a lo de aquí.`); }
        }
        libreta.de[id] = { t: r.t, fotos, l: huella(paraGuardar(nuevo), fotos) }; await apunta(); colocar(nuevo); malos.delete(id); llegan++;
      } catch (e) { if (!SUYOS.includes(e?.code)) throw e; malos.set(id, r.t); console.warn("No se ha podido traer", r.nombre, e); }
    }
    if (llegan) { guardarCola(); retratarNuevos(); if (primera && actual?.estado === "ejemplo" && actual.tipo !== "juntos" && modo !== "pieza") verModelo(nuestros().at(-1)); } return luego;
  }
  /** Pone en la lista un modelo que llega, en el sitio del que había o por orden de creación. */
  function colocar(nuevo) {
    const i = cola.findIndex(x => x.id === nuevo.id), viejo = cola[i]; if (!nuevo.mini && nuevo.estado === "listo") nuevo.sinRetrato = true;
    if (viejo) { cola[i] = nuevo; if (viejo === actual) { const mira = { ...vista }; actual = null; if (modo !== "pieza") { verModelo(nuevo); Object.assign(vista, mira); return; } } } else { const k = cola.findIndex(x => x.estado !== "ejemplo" && x.id > nuevo.id); cola.splice(k < 0 ? cola.length : k, 0, nuevo); } pintarCola();
  }

  /** Sube lo que aquí es nuevo o ha cambiado. Lo que está a medio crear espera a estar hecho. */
  async function subir() {
    let luego = false; for (const it of nuestros()) {
      const id = clave(it), b = libreta.de[id] || {}, r = indice.get(id); if (creando(it) || r && r.t > (b.t || 0) || !cola.includes(it)) continue;      // primero hay que mirar lo que llegó
      const d = paraGuardar(it), fotos = { ...b.fotos }; let l = huella(d, fotos); if (l === b.l || malos.get(id) === l) continue;
      if (it.anular && (dibujos.get(id) || 0) < 3) { dibujos.set(id, (dibujos.get(id) || 0) + 1); luego = true; continue; } dibujos.delete(id);      // se está dibujando: se le da un rato para que suba con su foto pequeña nueva
      const seguidas = (ritmo.get(id) || []).filter(t => t > Date.now() - 60000); if (seguidas.length > 9) { luego = true; continue; } ritmo.set(id, [...seguidas, Date.now()]);
      try {
        pinta("subiendo"); for (const u of fotosDe(d)) if (!fotos[deFoto(u)]) { fotos[deFoto(u)] = (await fototeca.upload(aArchivo(u))).id; libreta.de[id] = { ...b, t: b.t || 0, fotos }; await apunta(); }      // apuntada ya: si se cierra a medias, no se sube otra vez
        const usa = new Set(fotosDe(d).map(u => fotos[deFoto(u)]));
        const { z, trozos } = await empaquetar(d, fotos), t = Math.max(Date.now(), (r?.t || 0) + 1, (b.t || 0) + 1); for (let k = 0; k < trozos.length; k++) await db.doc(`${ficha(id)}/cuerpo/${t}.${k}`).set({ s: trozos[k] });
        const f = { t, z, n: trozos.length, nombre: String(d.nombre || "").slice(0, 80), fotos: [...usa] }; await db.doc(ficha(id)).set(f); indice.set(id, f); const sobran = Object.entries(fotos).filter(([, a]) => !usa.has(a)); for (const [h] of sobran) delete fotos[h];
        libreta.de[id] = { t, fotos, l: huella(d, fotos) }; await apunta(); malos.delete(id); await vaciar(id, r); for (const [, a] of sobran) await fototeca.delete(a).catch(() => {});
      } catch (e) { if (!SUYOS.includes(e?.code)) throw e; malos.set(id, l); console.warn("No se ha podido subir", d.nombre, e); }
    }
    return luego;
  }

  async function pasada() {
    clearTimeout(reloj); reloj = null; if (!indice || apagada) return; if (ocupada) { otra = true; return; } ocupada = true; let luego = 0, falla = "", quedan = "";
    try { do { otra = false; await tirar(); const a = await bajar(), b = await subir(); luego = a || b ? 5000 : 0; quedan = a ? "bajando" : b ? "subiendo" : ""; } while (otra); primera = false; intentos = 0; }
    catch (e) { falla = LLENO.includes(e?.code) ? "llena" : "red"; console.warn("Guardado en la cuenta:", e); if (GRAVES.includes(e?.code)) apagada = true; else if (falla === "red") luego = Math.min(300000, 15000 * 2 ** intentos++) * (1 + Math.random() * .3); }
    ocupada = false; pinta(falla || quedan || "bien"); if (luego && !reloj) reloj = setTimeout(pasada, luego);
  }

  /* ───── Contarlo ───── */
  function pinta(como) {
    const p = $("nube"), n = nuestros().length, t = { buscando: "Buscando tus modelos en tu cuenta de Claude…", bajando: "Trayendo tus modelos de tu cuenta de Claude…", subiendo: "Guardando en tu cuenta de Claude…", red: "Ahora no se llega a tu cuenta de Claude. Se guarda en este aparato y se subirá después.", llena: "No cabe más en tu cuenta de Claude. Quita algún modelo; mientras, lo nuevo se guarda solo en este aparato.",
      bien: malos.size ? "Guardado en tu cuenta de Claude, menos algún modelo que no se ha podido pasar." : n ? "Guardado en tu cuenta de Claude: los verás en todos tus aparatos." : "Lo que crees aquí lo verás en todos tus aparatos." }[como] || ""; p.dataset.estado = como; p.hidden = !t; if (p.textContent !== t) p.textContent = t;
  }

  return {
    huella, empaquetar, desempaquetar, pasada,
    /** Algo se ha guardado en este aparato: se sube cuando la persona pare un momento. */
    anota() { if (!indice || apagada) return; clearTimeout(reloj); reloj = setTimeout(pasada, CALMA); if ($("nube").dataset.estado === "bien" && nuestros().some(it => { const b = libreta.de[clave(it)], l = creando(it) || huella(paraGuardar(it), b?.fotos); return l !== true && l !== b?.l && malos.get(clave(it)) !== l; })) pinta("subiendo"); },
    /** Se ha pulsado ✕: se quitará también de la cuenta y de los otros aparatos. */
    borra(it) { if (!libreta || it.estado === "ejemplo") return; const id = clave(it); if (!libreta.borrar.includes(id)) libreta.borrar.push(id); apunta(); this.anota(); },
    async empezar() {
      if (!window.claude?.use) return; const [d, a, u] = await Promise.all(["db", "assets", "user"].map(n => claude.use(n).catch(() => null))), yo = d && a && u ? await u.id() : null; if (!yo) return;      // sin sesión o sin permiso para guardar: todo sigue como antes, en este aparato
      let l = null; try { l = await almacen("readonly", s => s.get("nube")); } catch {} libreta = l?.yo === yo ? l : { yo, de: {}, borrar: [] }; db = d; fototeca = a; raiz = "data/users/" + yo; pinta("buscando"); avisoRed = setTimeout(() => pinta("red"), 12000);
      const escuchar = () => db.collection(raiz).onSnapshot(s => { if (s.metadata.fromCache) return; clearTimeout(avisoRed); indice = new Map(s.docs.map(x => [x.id, x.data()])); pasada(); }, e => { clearTimeout(avisoRed); console.warn("Guardado en la cuenta:", e); pinta("red"); if (e?.code === "unavailable") setTimeout(escuchar, 30000); else apagada = true; }); escuchar();
      document.addEventListener("visibilitychange", () => { if (document.hidden && reloj) pasada(); });
    }
  };
})();
