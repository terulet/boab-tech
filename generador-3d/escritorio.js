// La herramienta como app de Mac (o de Windows): se instala desde la app de escritorio de Claude.
// En un navegador o en el móvil no cambia nada. No pide ningún permiso del ordenador.
"use strict";
{
  /** El icono: un cubo, mitad pieza de color y mitad malla, sobre una baldosa del color de la herramienta. */
  function dibujarIcono(lado = 256) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), u = lado / 256; c.width = c.height = lado; g.scale(u, u); g.lineJoin = g.lineCap = "round";
    const fondo = g.createLinearGradient(0, 24, 0, 232); fondo.addColorStop(0, "#15909c"); fondo.addColorStop(1, "#084a52");
    g.save(); g.shadowColor = "rgba(0,0,0,.3)"; g.shadowBlur = 10 * u; g.shadowOffsetY = 5 * u; g.fillStyle = fondo; g.beginPath(); g.roundRect(25, 25, 206, 206, 46); g.fill(); g.restore();
    const A = [128, 62], B = [188, 95], C = [188, 163], D = [128, 197], E = [68, 163], F = [68, 95], M = [128, 129], cara = (p, q, r, s, color) => { g.fillStyle = color; g.beginPath(); for (const v of [p, q, r, s]) g.lineTo(...v); g.closePath(); g.fill(); };
    const entre = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], malla = (p, q, r, s, n) => { g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n; for (const [a, b] of [[entre(p, q, t), entre(s, r, t)], [entre(p, s, t), entre(q, r, t)]]) { g.moveTo(...a); g.lineTo(...b); } } for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const de = (x, y) => entre(entre(p, q, x / n), entre(s, r, x / n), y / n); g.moveTo(...de(i, j)); g.lineTo(...de(i + 1, j + 1)); } g.stroke(); };
    cara(A, B, M, F, "#ffb37a"); cara(F, M, D, E, "#f08a42"); cara(M, B, C, D, "#0b5a63"); g.strokeStyle = "#a9f0f4"; g.lineWidth = 3; malla(M, B, C, D, 3);
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(...F); g.lineTo(...M); g.lineTo(...B); g.moveTo(...M); g.lineTo(...D); g.stroke(); return c.toDataURL("image/png");
  }

  /** Fuera de la app: un botón para instalarla o abrirla, solo donde se puede. */
  async function ofrecer(instalar) {
    const boton = $("instalarApp"), pintar = estado => { if (estado === "opened" || estado === "cancelled") return; boton.hidden = !(estado === "available" || (estado === "installed" && instalar.open)); boton.textContent = estado === "installed" ? "Abrir la app" : "Instalar como app"; boton.dataset.estado = estado; if (estado === "failed") decir("No se ha podido instalar la app. Prueba desde el menú del artefacto: «Install as app».", true); };
    boton.onclick = async () => { try { pintar(boton.dataset.estado === "installed" ? await instalar.open() : await instalar.request()); } catch (e) { console.warn(e); pintar("failed"); } }; pintar(await instalar.state());
  }

  /** Dentro de la app: icono, tamaño de la ventana, menú de arriba y aviso en el Dock. */
  async function vestirApp(mesa) {
    const calla = e => console.warn(e), pulsa = id => () => { const b = $(id); if (b && !b.hidden && !b.disabled) b.click(); }; $("instalarApp").hidden = true;
    mesa.app.dock.setIcon(dibujarIcono()).catch(calla);
    const ver = [...document.querySelectorAll("#vistas button[data-v]")].map((b, i) => ({ label: b.textContent, accelerator: "CmdOrCtrl+" + (i + 1), click: () => b.click() }));
    mesa.Menu.setApplicationMenu([
      { label: "Archivo", submenu: [{ label: "Descargar…", accelerator: "CmdOrCtrl+S", click: pulsa("descargar") }, { type: "separator" }, { role: "close" }] },
      { role: "editMenu" }, { label: "Ver", submenu: [...ver, { type: "separator" }, { label: "Modelo a toda la ventana", accelerator: "CmdOrCtrl+Shift+F", click: pulsa("ampliar") }, { role: "togglefullscreen" }] }, { role: "windowMenu" }
    ]).catch(calla);
    let listos = 0; const numero = () => mesa.app.dock.setBadge(listos ? String(listos) : "").catch(calla);      // modelos acabados mientras mirabas otra cosa
    addEventListener("modelo-acabado", () => { if (!document.hasFocus()) { listos++; numero(); } }); addEventListener("focus", () => { if (listos) { listos = 0; numero(); } });
    await mesa.window.setOptions({ width: 1360, height: 880, minWidth: 420, minHeight: 560 }).catch(calla);
  }

  window.claude?.use?.("desktop").then(mesa => { if (mesa?.app?.dock) return vestirApp(mesa); if (mesa?.install) return ofrecer(mesa.install); }).catch(e => console.warn(e));
}
