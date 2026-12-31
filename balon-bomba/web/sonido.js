// Sonido y música por código, sin archivos. arranca() dentro de un toque. La música cambia con el estadio y con la tensión.
let ac, sal, mus, ruido, mot, sig = 0, paso = 0, calor = 0; const ult = {}, op = { sonido: 1, musica: 1 };
export function arranca() {
  if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); sal = ac.createGain(); mus = ac.createGain(); const c = ac.createDynamicsCompressor(); c.threshold.value = -15; c.ratio.value = 7; sal.connect(c); mus.connect(c); c.connect(ac.destination);
  ruido = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const a = ac.createOscillator(), b = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; f.frequency.value = 300; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g).connect(sal); a.start(); b.start();
  const r = ac.createBufferSource(), rf = ac.createBiquadFilter(), rg = ac.createGain(); r.buffer = ruido; r.loop = true; rf.type = 'bandpass'; rf.frequency.value = 900; rg.gain.value = 0; r.connect(rf).connect(rg).connect(sal); r.start(); mot = { a, b, f, g, rf, rg }; pon(op); sig = ac.currentTime + .1;
}
export const para = () => ac?.suspend(), sigue = () => ac?.resume(), pon = o => { Object.assign(op, o); if (sal) { sal.gain.value = op.sonido ? .8 : 0; mus.gain.value = op.musica ? .2 : 0; } };
export const callaEf = v => { if (sal) sal.gain.value = v ? 0 : op.sonido ? .8 : 0; };
const vivo = () => ac && ac.state === 'running', puede = (k, s) => { if (!vivo() || ac.currentTime - (ult[k] ?? -9) < s) return 0; return ult[k] = ac.currentTime || 1e-6; };
const env = (n, t, d, v, a) => { const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); n.connect(g).connect(a || sal); };
function S(t, d, tipo, f0, f1, v, a, r = 1) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = ruido; s.playbackRate.value = r; f.type = tipo; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); env(s.connect(f), t, d, v, a); s.start(t, Math.random()); s.stop(t + d + .05); }
function N(t, d, tipo, f0, f1, v, a) { const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); env(o, t, d, v, a); o.start(t); o.stop(t + d + .05); }
const F = (k, s, f) => (...a) => { const t = puede(k, s); if (t) f(t, ...a); };
export const motor = (k, turbo, derrape, on) => { if (!mot || !vivo()) return; const t = ac.currentTime; mot.a.frequency.setTargetAtTime(48 + k * 105 + turbo * 45, t, .05); mot.b.frequency.setTargetAtTime(24 + k * 52 + turbo * 22, t, .05); mot.f.frequency.setTargetAtTime(260 + k * 900 + turbo * 900, t, .06); mot.g.gain.setTargetAtTime(on ? .05 + k * .05 + turbo * .04 : 0, t, .08); mot.rf.frequency.setTargetAtTime(derrape ? 1500 : 620 + turbo * 900, t, .05); mot.rg.gain.setTargetAtTime(on ? derrape * .10 + turbo * .16 : 0, t, .06); };
export const toque = F('toque', .08, (t, k) => { N(t, .22, 'sine', 190, 60, .7 * k); S(t, .08, 'bandpass', 1600, 500, .7 * k); N(t, .16, 'triangle', 420, 300, .2 * k); });
export const canon = F('canon', .12, t => { N(t, .5, 'sine', 170, 30, 1.3); S(t, .3, 'lowpass', 6000, 200, 1); S(t, .05, 'highpass', 3000, 2000, .5); N(t, .3, 'sawtooth', 700, 140, .16); });
export const bota = F('bota', .1, (t, k) => { N(t, .16, 'sine', 130, 55, .45 * k); S(t, .06, 'bandpass', 900, 400, .3 * k); });
export const explota = F('explota', .06, (t, k = 1) => { S(t, 1.9, 'lowpass', 3000, 50, 1.15 * k); N(t, 1.2, 'sine', 118, 24, 1.15 * k); S(t, .12, 'highpass', 3000, 1500, .5 * k); N(t, .5, 'sawtooth', 300, 30, .3 * k); S(t + .15, 1.4, 'bandpass', 500, 120, .5 * k); });
export const derrumbe = F('derrumbe', .4, t => { S(t, 1.6, 'lowpass', 900, 60, .9, 0, .6); for (let i = 0; i < 7; i++) S(t + .15 + Math.random() * .9, .12, 'bandpass', 500 + Math.random() * 900, 120, .35, 0, .7); });
export const pared = F('pared', .1, (t, k) => { N(t, .25, 'sine', 620, 240, .18 * k); S(t, .12, 'bandpass', 2600, 900, .35 * k); });
export const metal = F('metal', .12, (t, k = 1) => { for (const f of [190, 317, 523]) N(t, .26, 'square', f * (1 + Math.random() * .2), f * .8, .07 * k); S(t, .2, 'bandpass', 1800, 400, .5 * k); });
export const embestida = F('emb', .2, t => { N(t, .4, 'sine', 140, 28, 1.2); S(t, .4, 'bandpass', 1200, 200, .9); for (const f of [170, 283, 460]) N(t, .4, 'square', f, f * .6, .1); });
export const turbo = F('turbo', .15, t => { S(t, .5, 'bandpass', 300, 3400, .55); N(t, .3, 'sawtooth', 150, 480, .16); });
export const coge = F('coge', .1, t => { [660, 880, 1320].forEach((f, i) => N(t + i * .05, .14, 'square', f, f, .08)); });
export const arma = F('arma', .1, (t, k) => { if (k === 'cohete') { S(t, .7, 'bandpass', 700, 2600, .6); } else if (k === 'hielo') { S(t, .6, 'highpass', 5200, 7500, .3); for (let i = 0; i < 6; i++) N(t + i * .04, .3, 'triangle', 2200 + i * 260, 1800, .08); } else if (k === 'muro') { N(t, .6, 'sine', 220, 660, .4); N(t, .6, 'square', 110, 330, .08); } else if (k === 'iman') { N(t, .6, 'sawtooth', 90, 260, .2); N(t, .6, 'sine', 400, 120, .3); } else if (k === 'mecha') { S(t, .6, 'highpass', 2500, 6000, .5); N(t, .4, 'square', 900, 1500, .06); } else { N(t, .9, 'sawtooth', 55, 220, .4); S(t, .6, 'bandpass', 300, 1800, .5); } });
export const pip = F('pip', .06, (t, k) => N(t, .06, 'square', 900 + k * 900, 900 + k * 900, .07 + .06 * k));
export const cuenta = F('cuenta', .2, (t, n) => { const f = n ? 440 : 880; N(t, n ? .16 : .5, 'square', f, f, .16); N(t, n ? .16 : .5, 'sine', f / 2, f / 2, .35); });
export const premio = F('premio', .06, (t, n = 0) => [0, 4, 7, 12].forEach((s, i) => { const f = 523 * 2 ** ((s + Math.min(n, 12)) / 12); N(t + i * .05, .22, 'triangle', f, f, .2); }));
export const gana = F('gana', 1, t => { [[262, 0], [330, .12], [392, .24], [523, .36], [659, .52], [784, .52], [1046, .52]].forEach(([f, d]) => { N(t + d, d > .5 ? 1.5 : .3, 'sawtooth', f, f, .11); N(t + d, d > .5 ? 1.5 : .3, 'square', f / 2, f / 2, .05); }); S(t + .5, 1.6, 'highpass', 4000, 8000, .12); });
export const pierde = F('pierde', 1, t => [[330, 0], [311, .22], [294, .44], [220, .66]].forEach(([f, d]) => { N(t + d, .6, 'sawtooth', f, f * .97, .13); N(t + d, .6, 'sine', f / 2, f / 2, .25); }));
export const estrella = F('estrella', .1, (t, n) => { const f = 660 * 2 ** (n * 4 / 12); N(t, .7, 'triangle', f, f, .3); N(t, .7, 'sine', f * 2, f * 2, .12); S(t, .1, 'highpass', 5000, 7000, .2); });
export const portal = F('portal', .15, t => { N(t, .4, 'sine', 300, 1600, .3); N(t, .4, 'sawtooth', 1200, 200, .08); });
export const alarma = F('alarma', .5, t => { for (const i of [0, .22]) { N(t + i, .18, 'sawtooth', 392, 330, .15); N(t + i, .18, 'square', 196, 165, .1); } });
export const rugido = F('rugido', .6, (t, i = 0) => { const f = [62, 52, 88, 46, 38][i]; N(t, 1, 'sawtooth', f * 2.2, f, .4); N(t, 1.1, 'square', f, f * .7, .2); S(t, .9, 'bandpass', 700, 200, .7, 0, .7); });
export const publico = F('publico', .7, (t, k = 1) => { S(t, 1.8, 'bandpass', 700, 1100, .3 * k); S(t + .1, 1.5, 'bandpass', 1500, 900, .16 * k); });
export const lleno = F('lleno', .4, t => { [0, 5, 7, 12].forEach((n, i) => { const f = 392 * 2 ** (n / 12); N(t + i * .06, .3, 'sawtooth', f, f, .1); N(t + i * .06, .3, 'square', f / 2, f / 2, .07); }); S(t + .2, .6, 'highpass', 4000, 9000, .2); });
export const superS = F('superS', .2, (t, k) => {
  N(t, .8, 'sawtooth', 60, 260, .35); S(t, .7, 'bandpass', 250, 3200, .7); N(t, .5, 'sine', 90, 45, .8);
  if (k === 'martillo') N(t + .1, .7, 'sine', 300, 900, .25); if (k === 'tornado') { S(t, 2.3, 'bandpass', 500, 900, .7, 0, .8); N(t, 2.3, 'triangle', 160, 420, .16); } if (k === 'reactor') { S(t, 2.6, 'lowpass', 4200, 700, .8); N(t, 2.4, 'sawtooth', 190, 520, .12); } if (k === 'terremoto') { S(t, 1.2, 'lowpass', 300, 60, 1.2, 0, .5); N(t, 1.1, 'sine', 50, 26, 1); } if (k === 'salva') S(t, .8, 'bandpass', 900, 2800, .5); if (k === 'torreta') for (const i of [0, .09, .18]) N(t + i, .07, 'square', 240, 180, .16); });
export const fogon = F('fogon', .05, (t, sal) => { if (sal) { S(t, .45, 'bandpass', 900, 2600, .45); N(t, .12, 'sine', 170, 60, .4); } else { S(t, .1, 'lowpass', 5200, 500, .7); N(t, .12, 'sine', 210, 48, .7); N(t, .05, 'square', 900, 200, .1); } });
export const ko = F('ko', .15, (t, k = 1) => { S(t, 2.2, 'lowpass', 4200, 45, 1.3 * k); N(t, 1.4, 'sine', 130, 22, 1.3 * k); for (const f of [140, 233, 377, 610]) N(t + .02, .7, 'square', f, f * .45, .08 * k); for (let i = 0; i < 5; i++) S(t + .3 + i * .16 + Math.random() * .08, .16, 'bandpass', 700 + Math.random() * 1600, 260, .4 * k); });
export const boton = F('boton', .04, t => N(t, .07, 'square', 520, 760, .07)); export const compra = F('compra', .2, t => { for (let i = 0; i < 4; i++) S(t + i * .06, .05, 'bandpass', 3200, 1800, .5); N(t + .25, .7, 'sawtooth', 60, 330, .35); [330, 440, 660].forEach(f => N(t + .3, .7, 'sawtooth', f, f, .07)); });
// música: bajo y batería siempre; arpegio y melodía entran con la tensión (0 a 1)
const M = [
  { bpm: 138, r: [55, 55, 65.4, 49], e: [0, 3, 5, 7, 10, 12], b: 'sawtooth', l: 'square' }, { bpm: 124, r: [58.3, 87.3, 77.8, 65.4], e: [0, 2, 3, 7, 10, 12], b: 'triangle', l: 'triangle' }, { bpm: 128, r: [49, 58.3, 43.7, 65.4], e: [0, 3, 7, 10, 12, 15], b: 'sawtooth', l: 'sawtooth' },
  { bpm: 146, r: [41.2, 41.2, 43.7, 49], e: [0, 1, 5, 7, 8, 12], b: 'sawtooth', l: 'square' }, { bpm: 116, r: [65.4, 55, 43.7, 49], e: [0, 4, 7, 11, 12, 14], b: 'square', l: 'sine' }];
const BAJO = [0, -1, 0, 0, -1, 0, 3, -1, 0, -1, 0, 0, -1, 4, 0, -1], MEL = [5, -1, -1, 4, -1, -1, 3, -1, 2, -1, 3, -1, 4, -1, -1, -1, 5, -1, -1, 4, -1, 3, -1, -1, 1, -1, 2, -1, 0, -1, -1, -1];
export function musica(i, tension, juega) {
  if (!vivo() || !op.musica) return; const t = ac.currentTime, m = M[i]; calor += (tension - calor) * .03; const s = 60 / (m.bpm * (1 + calor * .06)) / 4; if (sig < t) sig = t + .02;
  while (sig < t + .13) { const n = paso % 64, b = n % 16, r = m.r[n >> 4], q = k => r * 2 ** (m.e[k] / 12);
    if (juega) { if (b % 4 === 0) N(sig, .22, 'sine', 165, 38, 1.1, mus); if (b % 8 === 4) S(sig, .18, 'bandpass', 1900, 1000, .8, mus); if (b % 2 === 0 || calor > .5) S(sig, .04, 'highpass', 8000, 7000, b % 4 === 2 ? .32 : .13, mus); if (calor > .6 && (b === 14 || b === 7)) N(sig, .12, 'sine', 120, 45, .7, mus); }
    if (BAJO[b] >= 0) { const f = q(BAJO[b]); N(sig, s * 1.5, m.b, f * 2, f * 1.98, .36, mus); N(sig, s * 1.2, 'sine', f, f, .5, mus); }
    if (juega ? calor > .22 : b % 2 === 0) { const f = q([0, 2, 3, 5, 4, 3, 2, 3][b % 8]) * 4; N(sig, s * 1.7, m.l, f, f, m.l === 'sine' ? .26 : .085, mus); }
    if (juega && calor > .45) { const k = MEL[paso % 32]; if (k >= 0) { const f = q(k) * 8; N(sig, s * 3, 'square', f, f * .995, .07, mus); N(sig, s * 3, 'triangle', f, f, .14, mus); } } if (b === 0) N(sig, s * 15, 'triangle', r * 4, r * 4, .14, mus), N(sig, s * 15, 'triangle', r * 6, r * 6, .1, mus); sig += s; paso++; }
}
