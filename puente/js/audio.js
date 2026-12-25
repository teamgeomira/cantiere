// Sonido: grabaciones por lección (un mp3 con todas seguidas y un índice de dónde empieza cada una), voz del aparato y micrófono.
import { IND, P } from './datos.js'; import { L, LENG, yo } from './estado.js';
const au = new Audio(), packs = new Map(), urls = new Map(); let turno = 0; au.preload = 'auto';
let libre = false; // el iPhone solo deja sonar después de un toque: el primero reproduce un silencio
const SIL = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=', suelta = () => { if (libre || !au.paused) return; au.src = SIL; au.play().then(() => { libre = true; }).catch(() => {}); };
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, suelta, { capture: true, passive: true });
export const rutaPack = (k, l) => { const i = IND.audio[l]?.[k]; return i ? `audio/${l}/${k}.mp3?v=${i.h}` : ''; };
function pack(k, l) { const c = l + k; if (!packs.has(c)) { if (packs.size > 24) packs.delete(packs.keys().next().value); packs.set(c, fetch(rutaPack(k, l)).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { packs.delete(c); return null; })); } return packs.get(c); }
const donde = (id) => { const h = id.match(/^(\w{4})h(\d\d)$/); if (h) return [h[1] + 'h', +h[2]]; const x = id.match(/^(\w{5})(\d)([wf])$/); return x ? [x[1], x[2] * 2 + (x[3] === 'f')] : [id.replace(/\d+$/, ''), +id.match(/\d+$/)?.[0]]; };
export async function clip(id, l = L()) { // dirección local del sonido, o '' si no hay grabación
  const c = l + id; if (urls.has(c)) return urls.get(c);
  const [k, n] = donde(id), i = IND.audio[l]?.[k]; if (!i || i.o[n + 1] === undefined || i.o[n] === i.o[n + 1]) return '';
  const b = await pack(k, l); if (!b) return ''; if (urls.size > 300) { const [q, u] = urls.entries().next().value; URL.revokeObjectURL(u); urls.delete(q); }
  const u = URL.createObjectURL(new Blob([b.slice(i.o[n], i.o[n + 1])], { type: 'audio/mpeg' })); urls.set(c, u); return u;
}
export const prepara = (lec, l = L()) => { if (rutaPack(lec, l)) pack(lec, l); };
export function calla() { turno++; au.pause(); try { speechSynthesis.cancel(); } catch { /* sin voz */ } document.querySelectorAll('.son.on,.gde.on').forEach((x) => x.classList.remove('on')); }
const espera = (ev) => new Promise((r) => { const f = () => { au.removeEventListener('ended', f); au.removeEventListener('error', f); au.removeEventListener('pause', g); r(); }, g = () => { if (!au.ended) f(); }; au.addEventListener('ended', f); au.addEventListener('error', f); if (ev) au.addEventListener('pause', g); });
export async function suena(id, { lento, l = L(), boton } = {}) { // true cuando termina de sonar
  calla(); const yo_ = turno, u = await clip(id, l); if (yo_ !== turno) return false; boton?.classList.add('on');
  try {
    if (!u) return await voz(texto(id, l), l, lento);
    const v = (yo()?.aj.vel || 1) * (lento ? 0.68 : 1); au.defaultPlaybackRate = v; au.src = u; au.playbackRate = v; const fin = espera(true); await au.play(); libre = true; await fin; return yo_ === turno;
  } catch { return false; } finally { boton?.classList.remove('on'); }
}
export async function pon(url) { calla(); const y = turno; au.defaultPlaybackRate = 1; au.src = url; au.playbackRate = 1; const fin = espera(true); try { await au.play(); } catch { return false; } await fin; return y === turno; }
const texto = (id, l) => { const x = id.match(/^(\w{6})([wf])$/); return x && P[x[1]] ? (x[2] === 'w' ? P[x[1]][l].t : P[x[1]][l].f) : ''; };
let voces = []; const lista = () => { try { voces = speechSynthesis.getVoices(); } catch { voces = []; } }; lista(); try { speechSynthesis.addEventListener('voiceschanged', lista); } catch { /* sin voz */ }
export const hayVoz = (l) => { lista(); return voces.some((v) => v.lang.toLowerCase().startsWith(l)); };
export function voz(t, l, lento) { return new Promise((r) => { if (!t || !window.speechSynthesis) return r(false); lista(); const u = new SpeechSynthesisUtterance(t.replace(/\s*\([^)]*\)/g, '')), loc = l === 'es' ? 'es' : LENG[l].loc; u.lang = l === 'es' ? 'es-MX' : loc; const v = voces.find((x) => x.lang.replace('_', '-') === loc) || voces.find((x) => x.lang.toLowerCase().startsWith(l)); if (v) u.voice = v; u.rate = lento ? 0.65 : 0.95; u.onend = () => r(true); u.onerror = () => r(false); speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(() => r(false), 12000); }); }
// silencio de n segundos, para que el modo manos libres siga con la pantalla apagada
export function silencio(n) { const k = 8000, m = Math.round(k * n), b = new Uint8Array(44 + m).fill(128), d = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); s(0, 'RIFF'); d.setUint32(4, 36 + m, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, k, true); d.setUint32(28, k, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); s(36, 'data'); d.setUint32(40, m, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); }

// ---------- micrófono: reconocer lo que se dice, o grabarse y compararse
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
export const puedeOir = () => !!SR && yo().aj.mic; export const puedeGrabar = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
export function escucha(l, alParcial) { calla(); return new Promise((ok, mal) => { rec?.abort(); const r = rec = new SR(); let mejor = [], fin = false; r.lang = LENG[l].loc; r.interimResults = true; r.maxAlternatives = 3; r.onresult = (e) => { const u = e.results[e.results.length - 1]; mejor = [...u].map((a) => a.transcript); alParcial?.(mejor[0]); if (u.isFinal) { fin = true; ok(mejor); r.stop(); } }; r.onerror = (e) => { if (!fin) { fin = true; mal(e.error); } }; r.onend = () => { if (!fin) { fin = true; mejor.length ? ok(mejor) : mal('no-speech'); } }; try { r.start(); } catch (e) { mal(e.name); } }); }
export const paraEscucha = () => rec?.stop();
export async function graba() { calla(); const st = await navigator.mediaDevices.getUserMedia({ audio: true }), m = new MediaRecorder(st), t = []; m.ondataavailable = (e) => t.push(e.data); const fin = new Promise((r) => { m.onstop = () => { st.getTracks().forEach((x) => x.stop()); r(URL.createObjectURL(new Blob(t, { type: m.mimeType }))); }; }); m.start(); return { para: () => { if (m.state !== 'inactive') m.stop(); return fin; } }; }
