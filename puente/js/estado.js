// Perfiles, progreso y repaso espaciado. Todo se guarda en este aparato, en localStorage.
const CLAVE = 'puente-v1';
export const LENG = { sv: { n: 'sueco', N: 'Sueco', loc: 'sv-SE' }, en: { n: 'inglés', N: 'Inglés', loc: 'en-US' } };
export const NIV = [['a1', 'A1', 'Empezar'], ['a2', 'A2', 'Lo básico'], ['b1', 'B1', 'Intermedio'], ['b2', 'B2', 'Intermedio alto'], ['c1', 'C1', 'Avanzado']].map(([id, n, d]) => ({ id, n, d }));
export const dia = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const fecha = (n) => new Date(n * 864e5);

let S = null, pendiente = 0; const oyentes = [];
const nuevo = (n) => ({ n, l: 'sv', modo: 'ambos', meta: 10, desde: dia(), ini: { sv: 'a101', en: 'a101' }, cartas: { sv: {}, en: {} }, lec: { sv: {}, en: {} }, dias: {}, fav: {}, gra: {}, ex: {}, aj: { leer: 1, otra: 1, mic: 1, vel: 1, tema: '' } });
const completa = (p) => { const b = nuevo(p.n || 'Yo'); for (const k in b) if (p[k] === undefined) p[k] = b[k]; for (const k of ['ini', 'cartas', 'lec', 'aj']) p[k] = { ...b[k], ...p[k] }; return p; };
try { S = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin memoria: se empieza de cero */ }
if (!S || !S.per) S = { yo: '', per: {} };
for (const k in S.per) completa(S.per[k]);

export const yo = () => S.per[S.yo] || null;
export const perfiles = () => Object.entries(S.per).map(([id, p]) => ({ id, ...p }));
export const idYo = () => S.yo;
export const L = () => yo()?.l || 'sv';
export function guarda(ya) { clearTimeout(pendiente); const f = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* memoria llena o bloqueada */ } }; ya ? f() : pendiente = setTimeout(f, 400); }
addEventListener('pagehide', () => guarda(true)); document.addEventListener('visibilitychange', () => document.hidden && guarda(true));
export const alCambiar = (f) => oyentes.push(f);
const avisa = () => oyentes.forEach((f) => f());
export function crea(n, datos = {}) { let i = 1; while (S.per['p' + i]) i++; S.per['p' + i] = Object.assign(nuevo(n), datos); S.yo = 'p' + i; guarda(true); avisa(); }
export function elige(id) { if (S.per[id]) { S.yo = id; guarda(true); avisa(); } }
export function borra(id) { delete S.per[id]; if (S.yo === id) S.yo = Object.keys(S.per)[0] || ''; guarda(true); avisa(); }
export function lengua(l) { yo().l = l; guarda(); avisa(); }

// ---------- copia de seguridad de un perfil
export const exporta = () => JSON.stringify({ puente: 1, perfil: yo() });
export function importa(t) {
  const d = JSON.parse(t); if (!d || d.puente !== 1 || typeof d.perfil?.n !== 'string') throw 0;
  const p = completa(d.perfil), ya = Object.entries(S.per).find(([, x]) => x.n === p.n);
  if (!ya) { let i = 1; while (S.per['p' + i]) i++; S.per['p' + i] = p; S.yo = 'p' + i; } else { une(ya[1], p); S.yo = ya[0]; }
  guarda(true); avisa(); return p.n;
}
function une(a, b) { // gana lo más reciente de cada palabra, lección y día
  for (const l of ['sv', 'en']) { for (const [k, c] of Object.entries(b.cartas[l])) if (!a.cartas[l][k] || c[5] > a.cartas[l][k][5] || (c[5] === a.cartas[l][k][5] && c[3] > a.cartas[l][k][3])) a.cartas[l][k] = c; for (const [k, v] of Object.entries(b.lec[l])) if (!a.lec[l][k] || v[1] >= a.lec[l][k][1]) a.lec[l][k] = v; if (b.ini[l] > a.ini[l]) a.ini[l] = b.ini[l]; }
  for (const [k, v] of Object.entries(b.dias)) if (!a.dias[k] || v[1] > a.dias[k][1]) a.dias[k] = v; Object.assign(a.fav, b.fav); Object.assign(a.gra, b.gra); Object.assign(a.ex, b.ex);
}

// ---------- repaso espaciado: algoritmo FSRS 5 con sus valores por defecto
// carta = [estabilidad, dificultad, día en que toca, repasos, olvidos, último día]
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621], F = 19 / 81;
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), r2 = (x) => Math.round(x * 100) / 100, d0 = (g) => lim(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);
export const recuerda = (c, h = dia()) => (1 + F * Math.max(0, h - c[5]) / c[0]) ** -0.5;
export function califica(id, g, l = L()) { // g: 1 mal, 2 con dudas, 3 bien, 4 muy fácil
  const C = yo().cartas[l], h = dia(); let c = C[id];
  if (!c) c = C[id] = [r2(W[g - 1]), r2(d0(g)), h, 0, 0, h];
  else {
    const [s, d, , , , u] = c, R = recuerda(c, h); let n;
    if (h === u) n = s * Math.exp(W[17] * (g - 3 + W[18]));
    else if (g === 1) n = Math.min(s, W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - R)));
    else n = s * (Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] : g === 4 ? W[16] : 1) + 1);
    const e = d - W[6] * (g - 3) * (10 - d) / 9; c[0] = r2(lim(n, 0.1, 3650)); c[1] = r2(lim(W[7] * d0(4) + (1 - W[7]) * e, 1, 10));
  }
  if (g === 1 && c[3]) c[4]++;
  c[3]++; c[5] = h; c[2] = h + (g === 1 ? 1 : Math.max(1, Math.round(c[0]))); guarda(); return c;
}
export const carta = (id, l = L()) => yo().cartas[l][id];
export const tocan = (l = L(), h = dia()) => Object.entries(yo().cartas[l]).filter(([, c]) => c[2] <= h).sort((a, b) => recuerda(a[1], h) - recuerda(b[1], h)).map(([k]) => k);
export const dificiles = (l = L()) => Object.entries(yo().cartas[l]).filter(([, c]) => c[4] >= 2 || (c[4] && c[0] < 3)).sort((a, b) => b[1][4] - a[1][4] || a[1][0] - b[1][0]).map(([k]) => k);
export const firme = (c) => c && c[0] >= 21;
export function yaLoSe(ids, l = L()) { const h = dia(); ids.forEach((id, i) => { if (!yo().cartas[l][id]) yo().cartas[l][id] = [60, 5, h + 14 + (i * 37) % Math.max(20, Math.min(120, Math.ceil(ids.length / 8))), 1, 0, h]; }); guarda(); } // palabras convalidadas: se comprueban poco a poco

// ---------- días, metas y racha
export function suma(seg, bien, total) { const k = dia(), v = yo().dias[k] || [0, 0, 0]; yo().dias[k] = [v[0] + seg, v[1] + total, v[2] + bien]; guarda(); }
export const minutos = (d = dia()) => Math.round((yo().dias[d]?.[0] || 0) / 60);
export function racha() { const D = yo().dias; let k = dia(), n = 0; if (!D[k]) k--; while (D[k]) { n++; k--; } return n; }
