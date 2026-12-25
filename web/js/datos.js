// Carga los niveles y arma el índice de palabras. Cada palabra: id = lección + posición (a10125 → nivel a1, unidad 01, lección 2, palabra 5).
import { NIV, L, yo } from './estado.js';
export const P = {}, U = [], porId = {}, LEC = {}; // palabras, unidades, unidad por id, lección por id
export let IND = { niveles: [], audio: { sv: {}, en: {}, es: {} } }, ICO = {}, GRA = [], PARES = { sv: [], en: [] }, CIF = { sv: {}, en: {} };
const js = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
export async function carga() {
  IND = await js('datos/indice.json');
  const [ic, gr, pa, ci, ...N] = await Promise.all([js('datos/iconos.json').catch(() => ({})), js('datos/gramatica.json').catch(() => []), js('datos/pares.json').catch(() => ({ sv: [], en: [] })), js('datos/cifras.json').catch(() => ({ sv: {}, en: {} })), ...IND.niveles.map((n) => js(`datos/${n}.json`))]);
  ICO = ic; GRA = gr; PARES = pa; CIF = ci;
  N.forEach((n) => n.u.forEach((u) => {
    u.niv = n.id; u.n = +u.id.slice(2); U.push(u); porId[u.id] = u;
    u.lec.forEach((z, i) => { z.u = u; z.n = i + 1; LEC[z.id] = z; z.p = z.p.map(([es, sv, en, fes, fsv, fen, xs, xe, ic2], k) => P[z.id + k] = { id: z.id + k, es, fes, ic: ic2, lec: z, u, sv: { t: sv, f: fsv, fo: xs[0], le: xs[1], h: xs[2], no: xs[3] }, en: { t: en, f: fen, fo: xe[0], le: xe[1], h: xe[2], no: xe[3] } }); });
  }));
}
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const tl = (s, l = L()) => `<span lang="${l}" translate="no">${esc(s)}</span>`; // texto en la lengua que se estudia
export const icono = (k) => ICO[k] ? `<svg viewBox="0 0 256 256" aria-hidden="true"><path d="${ICO[k]}"/></svg>` : '';
export const lee = (p, l = L()) => p[l].le ? `«${esc(p[l].le).replace(/\*(.+?)\*/g, '<b>$1</b>')}»` : '';
export const mezcla = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sinArt = (t, l) => t.replace(/\s*\([^)]*\)/g, '').replace(l === 'sv' ? /^(en|ett|att) (?=.)/ : /^to (?=.)/, '');
export const unidades = (n) => U.filter((u) => u.niv === n);
export const siguiente = (l = L()) => { const hecho = yo().lec[l], d = yo().ini[l], F = U.flatMap((u) => u.lec).filter((z) => !hecho[z.id]); return F.find((z) => z.u.id >= d) || F[0] || null; }; // la primera lección sin hacer desde donde empezó
export const orden = (u) => NIV.findIndex((n) => n.id === u.niv) * 10 + u.n - 1; // 0 a 49
export const norma = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[¿?¡!.,;:«»"“”()–—-]/g, ' ').replace(/\s+/g, ' ').trim();
export const plano = (s) => norma(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function dist(a, b) { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let v = i; for (let j = 1; j <= b.length; j++) { const w = Math.min(m[j] + 1, v + 1, m[j - 1] + (a[i - 1] !== b[j - 1])); m[j - 1] = v; v = w; } m[b.length] = v; } return m[b.length]; }
// Opciones falsas parecidas: de la misma lección o unidad, sin repetir texto y del mismo tipo (verbo con verbo, nombre con nombre)
export function falsas(p, n, campo, l = L()) {
  const v = (x) => campo === 'es' ? x.es : x[l].t, tipo = (x) => x.sv.t.split(' ')[0].replace('ett', 'en').replace(/^(?!en$|att$).*/, '-'), vistos = new Set([norma(v(p)), norma(sinArt(v(p), l))]), base = p.es.replace(/\s*\(.*/, ''), r = [];
  const cerca = [mezcla(p.lec.p), mezcla(p.u.lec.flatMap((z) => z.p)), mezcla(U.filter((u) => u.niv === p.u.niv).flatMap((u) => u.lec.flatMap((z) => z.p)))].flat();
  for (const igual of [true, false]) for (const x of cerca) { if (r.length === n) return r; const k = norma(v(x)); if (x === p || vistos.has(k) || x[l].t === p[l].t || x.es.replace(/\s*\(.*/, '') === base || (igual && tipo(x) !== tipo(p))) continue; vistos.add(k); r.push(x); }
  return r;
}
export function busca(t, filtro) { // busca en los tres idiomas; primero lo que empieza igual
  const q = plano(t); if (!q) return Object.values(P).filter(filtro);
  const r = []; for (const p of Object.values(P)) { if (!filtro(p)) continue; let s = 9; for (const x of [p.es, p.sv.t, p.en.t]) { const y = plano(sinArt(x.replace(/^(el|la|los|las) /, ''), x === p.sv.t ? 'sv' : 'en')); s = Math.min(s, y === q ? 0 : y.startsWith(q) ? 1 : y.includes(' ' + q) ? 2 : y.includes(q) ? 3 : 9); } if (s === 9 && q.length > 2 && (plano(p.sv.fo).includes(q) || plano(p.en.fo).includes(q))) s = 4; if (s < 9) r.push([s, p]); }
  return r.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
