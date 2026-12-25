// Arma las listas de ejercicios: lección, repaso, examen, prueba de nivel y prácticas sueltas.
import { P, U, IND, PARES, CIF, mezcla, sinArt, unidades, siguiente, esc, tl } from './datos.js';
import { L, LENG, NIV, yo, dia, califica, carta, tocan, yaLoSe, guarda, racha } from './estado.js';
import { abre, pantallaFin, listaPal, cierra } from './sesion.js';
const largo = (s) => s.split(' ').length, elige1 = (a) => a[Math.floor(Math.random() * a.length)];
const vale = { hueco: (p, l) => p[l].h, ordena: (p, l) => largo(p[l].f) >= 3 && largo(p[l].f) <= 9, comprende: () => true, elige: () => true, oye: () => true, escribe: (p, l) => p[l].t.length <= 26, dicta: (p, l) => p[l].t.length <= 26, habla: (p, l) => largo(p[l].f) <= 9 };
export function ejercicio(k, p, l = L()) { const [t, x] = k.split('+'); if (!vale[t](p, l)) return ejercicio(vale.hueco(p, l) && t !== 'hueco' ? 'hueco' : 'comprende', p, l); const s = { t, p }; if (x === 'esc') s.esc = 1; if (x === 'f') s.de = 'f'; return s; }
const CONTEXTO = { a1: 'hueco ordena comprende dicta habla hueco ordena escribe comprende habla', a2: 'hueco+esc ordena comprende dicta+f habla escribe hueco ordena dicta habla', b1: 'hueco+esc dicta+f comprende escribe habla ordena hueco+esc dicta+f escribe habla' };
const nombre = (p) => /^(en|ett) /.test(p.sv.t);
export function forma(p, l = L()) { // pregunta sobre plurales, formas definidas y tiempos
  const f = p[l].fo.replace(/\s*\(…[^)]*\)/, '').split(' · '); let h, r, o; const b = sinArt(p[l].t, l);
  if (l === 'sv' && nombre(p) && f.length === 3 && !/[ :]/.test(f.join(''))) { const raiz = b.replace(/[ae]$/, ''); if (Math.random() < 0.5) { h = 'Forma definida («el», «la») de'; r = f[0]; o = [b + 'en', b + 'et', b + 'n', b + 't', raiz + 'en', raiz + 'et']; } else { h = 'Plural de'; r = f[1]; o = [raiz + 'or', raiz + 'ar', raiz + 'er', b + 'n', b]; } }
  else if (l === 'sv' && p.sv.t.startsWith('att ') && f.length === 3 && largo(b) === 1) { h = 'Pasado de'; r = f[1]; const z = b.replace(/a$/, ''); o = [f[0], f[2].replace('har ', ''), z + 'ade', z + 'de', z + 'te']; }
  else if (l === 'en' && p.en.t.startsWith('to ') && f.length === 3) { const z = b.split(' ')[0]; if (Math.random() < 0.6 || f[1] === f[2]) { h = 'Pasado de'; r = f[1]; } else { h = 'Participio de (I have…)'; r = f[2]; } o = [f[0], f[1], f[2], z + (z.endsWith('e') ? 'd' : 'ed')]; return { t: 'forma', p, base: 'to ' + f[0], h, r, o: [r, ...new Set(o.filter((x) => x !== r))].slice(0, 4) }; }
  else return null;
  return { t: 'forma', p, base: p[l].t, h, r, o: [r, ...mezcla([...new Set(o)].filter((x) => x !== r)).slice(0, 3)] };
}
const cierre = (Q, h, extra = '') => { const s = racha(); pantallaFin(h, Q.tot ? `${Math.round(100 * Q.bien / Q.tot)} %` : 'Listo', `${Q.bien} de ${Q.tot} respuestas bien a la primera, en ${Math.max(1, Math.round(Q.seg / 60))} min.${s > 1 ? ` Llevas <b>${s} días seguidos</b>.` : ''}`, extra); };

// ---------- lección nueva o repetida
export function leccion(z) {
  const l = L(), W = z.p, hecha = !!yo().lec[l][z.id], q = [];
  [W.slice(0, 4), W.slice(4, 7), W.slice(7)].forEach((g, i) => {
    if (!hecha) g.forEach((p) => q.push({ t: 'carta', p }));
    mezcla(g).forEach((p, k) => q.push({ t: (k + i) % 2 ? 'elige' : 'oye', p }));
    if (i === 1) q.push({ t: 'parejas', ps: mezcla(W.slice(0, 7)).slice(0, 5) });
  });
  q.push({ t: 'parejas', ps: W.slice(5) }); const tipos = (CONTEXTO[z.u.niv] || CONTEXTO.b1).split(' '); mezcla(W).forEach((p, i) => q.push(ejercicio(tipos[i], p, l)));
  if (l === 'sv') mezcla(W.filter(nombre)).slice(0, 2).forEach((p) => q.push({ t: 'enett', p }));
  if (z.u.niv > 'a1' || z.u.n > 5) mezcla(W).map((p) => forma(p, l)).filter(Boolean).slice(0, 2).forEach((s) => q.push(s));
  abre(q, { alFin(Q) {
    const h = dia(); W.forEach((p) => { const e = Q.err[p.id] || 0, c = carta(p.id, l); if (!c || c[2] <= h) califica(p.id, e > 1 ? 1 : e || Q.dud[p.id] ? 2 : 3, l); });
    const pct = Math.round(100 * Q.bien / Math.max(1, Q.tot)), v = yo().lec[l][z.id]; yo().lec[l][z.id] = [Math.max(pct, v?.[0] || 0), h]; guarda(true);
    const mal = W.filter((p) => Q.err[p.id]), n = siguiente(l); cierre(Q, `${z.t}: terminada`, `${mal.length ? `<h3>Para mirar otra vez</h3>${listaPal(mal, l)}` : '<p class="muto">Mañana te tocará repasar estas palabras.</p>'}${n ? `<button class="sec" id="otra">Seguir con «${esc(n.t)}»</button>` : ''}`);
    const b = document.querySelector('#otra'); if (b) b.onclick = () => { cierra(); leccion(n); };
  } });
}
// ---------- repaso: el ejercicio se vuelve más difícil cuanto más firme está la palabra
const segun = (c) => !c || c[0] < 3 ? ['oye', 'elige', 'oye'] : c[0] < 9 ? ['hueco', 'comprende', 'ordena', 'elige', 'habla'] : c[0] < 30 ? ['escribe', 'dicta', 'hueco+esc', 'habla', 'ordena'] : ['escribe', 'dicta+f', 'hueco+esc'];
export function repaso(ids, titulo = 'Repaso terminado') {
  const l = L(), lote = ids.slice(0, 20); abre(mezcla(lote).map((id) => ({ ...ejercicio(elige1(segun(carta(id, l))), P[id], l) })), { repaso: 1, alFin(Q) { guarda(true); const m = tocan(l).filter((x) => P[x]).length, mal = lote.filter((x) => Q.err[x]).map((x) => P[x]); cierre(Q, titulo, `${mal.length ? `<h3>Volverán mañana</h3>${listaPal(mal, l)}` : ''}${m ? `<button class="sec" id="otra">Repasar ${Math.min(20, m)} más</button>` : '<p class="muto">No queda nada pendiente por hoy.</p>'}`); const b = document.querySelector('#otra'); if (b) b.onclick = () => { cierra(); repaso(tocan(l).filter((x) => P[x])); }; } });
}
// ---------- práctica libre con las palabras que ya se han visto (o las de la primera lección)
export const vistas = (l = L()) => { const v = Object.keys(yo().cartas[l]).filter((k) => P[k]).map((k) => P[k]); return v.length >= 10 ? v : [...new Set([...v, ...(siguiente(l)?.u || U[0]).lec.flatMap((z) => z.p)])]; };
export const flojas = (l, n, si = () => true) => { const h = dia(); return mezcla(vistas(l).filter(si)).sort((a, b) => ((carta(a.id, l)?.[0] || 0) - (carta(b.id, l)?.[0] || 0)) * 0.02 + Math.random() - 0.5 + 0 * h).slice(0, n); };
export function practica(tipos, n = 12, si) { const l = L(), W = flojas(l, n, si); abre(W.map((p, i) => ejercicio(tipos[i % tipos.length], p, l)), { alFin: (Q) => cierre(Q, 'Práctica terminada') }); }
export function generos() { abre(flojas('sv', 15, nombre).map((p) => ({ t: 'enett', p })), { alFin: (Q) => cierre(Q, 'En o ett: hecho') }); }
export function formas(si) { const l = L(), W = (si ? mezcla(Object.values(P).filter(si)) : mezcla(vistas(l))).map((p) => forma(p, l)).filter((s) => s && (!si || /Pasado|Participio/.test(s.h))).slice(0, 15); abre(W, { alFin: (Q) => cierre(Q, 'Formas: hecho') }); }
export const irregulares = (l = L()) => { const v = new Set(); return Object.values(P).filter((p) => { const b = sinArt(p[l].t, l), f = p[l].fo.split(' · '); if (f.length !== 3 || !(l === 'sv' ? p.sv.t.startsWith('att ') : p.en.t.startsWith('to ')) || (l === 'sv' && (largo(b) > 1 || /(ade|[^aeiouyåäö]de|te|dde)$/.test(f[1]) && !/^(sa|la|var|dog|hade|visste|kunde|skulle|ville|måste|gjorde)$/.test(f[1]))) || v.has(f[1])) return false; v.add(f[1]); return true; }).sort((a, b) => sinArt(a[l].t, l).localeCompare(sinArt(b[l].t, l), l)); };
export function sonidos() { const l = L(), W = mezcla(PARES[l].map((x, n) => ({ t: 'par', x, n, k: Math.round(Math.random()) })).filter((s) => !s.x[3])).slice(0, 12); abre(W, { alFin: (Q) => cierre(Q, 'Sonidos: hecho') }); }
export const CIFRAS = { num: ['Números', '¿Qué número oyes?'], hora: ['Horas', '¿Qué hora es?'], fecha: ['Fechas', '¿Qué fecha oyes?'], precio: ['Precios', '¿Cuánto cuesta?'], mix: ['Todo mezclado', ''] };
export function cifras(k) { const l = L(), T = (k === 'mix' ? ['num', 'hora', 'fecha', 'precio'] : [k]).filter((x) => CIF[l][x]), W = mezcla(T.flatMap((x) => mezcla(CIF[l][x].map((c, i) => [x, c, i])).slice(0, Math.ceil(12 / T.length) + 1))).slice(0, 12); abre(W.map(([x, c, i]) => { const cerca = CIF[l][x].map((q, j) => [q[0], Math.abs(j - i) + Math.random() * 6]).filter((q) => q[0] !== c[0]).sort((a, b) => a[1] - b[1]).map((q) => q[0]); return { t: 'cifra', id: `c${x}${i}`, h: CIFRAS[x][1], r: c[0], d: c[1], o: [c[0], ...cerca.slice(0, 3)] }; }), { alFin: (Q) => cierre(Q, 'Números: hecho') }); }
export function gramatica(g) { abre(mezcla(g.q).map((q) => ({ t: 'gram', q })), { alFin(Q) { const v = Math.round(100 * Q.bien / Q.tot); yo().gra[g.id] = Math.max(v, yo().gra[g.id] || 0); guarda(true); cierre(Q, g.t); } }); }
export function historia(u) { abre(u.h.q.map(([h, o, k]) => ({ t: 'preg', h, o, k })), { examen: 1, alFin(Q) { yo().gra['h' + L() + u.id] = 1 + Math.round(100 * Q.bien / Q.tot); guarda(true); cierre(Q, u.h.t); } }); }

// ---------- examen de una unidad (para saltarla) y de un nivel
const mixto = (W, tipos, l) => W.map((p, i) => ejercicio(tipos[i % tipos.length], p, l));
export function saltar(u) {
  const l = L(), W = mezcla(u.lec.flatMap((z) => mezcla(z.p).slice(0, 3))).slice(0, 12); abre(mixto(W, ['oye', 'elige', 'comprende', 'hueco', 'escribe', 'dicta'], l), { examen: 1, alFin(Q) {
    const ok = Q.bien >= 10; if (ok) { const h = dia(); u.lec.forEach((z) => { yo().lec[l][z.id] ||= [Math.round(100 * Q.bien / Q.tot), h]; }); yaLoSe(u.lec.flatMap((z) => z.p.map((p) => p.id)), l); guarda(true); }
    cierre(Q, ok ? `Unidad ${u.n} superada` : 'Todavía no', ok ? '<p>La damos por hecha. Sus palabras saldrán en los repasos de vez en cuando.</p>' : '<p>Hacen falta 10 de 12. Haz las lecciones y vuelve a intentarlo.</p>'); } });
}
export function examen(n) {
  const l = L(), W = mezcla(unidades(n).flatMap((u) => mezcla(u.lec.flatMap((z) => z.p)).slice(0, 4))), N = NIV.find((x) => x.id === n).n; abre(mixto(W, ['oye', 'comprende', 'hueco', 'escribe', 'elige', 'dicta', 'ordena', 'hueco+esc'], l), { examen: 1, alFin(Q) {
    const v = Math.round(100 * Q.bien / Q.tot), ok = v >= 80; if (v > (yo().ex[l + n]?.[0] || 0)) yo().ex[l + n] = [v, dia()]; guarda(true); cierre(Q, ok ? `${N} de ${LENG[l].n}: aprobado` : `${N} de ${LENG[l].n}: casi`, ok ? '<p>Dominas este nivel. Puedes pasar al siguiente.</p>' : '<p>Se aprueba con el 80 %. Repasa y vuelve cuando quieras.</p>'); } });
}
// ---------- prueba de nivel: bloques de cinco preguntas que suben o bajan según las respuestas
export function prueba(empieza, alTerminar) {
  const l = L(), H = IND.niveles.flatMap((n) => { const u = unidades(n); return [u.slice(0, 5), u.slice(5)]; }); let lo = 0, hi = H.length, i = Math.min(empieza, H.length - 1), marcas = [];
  const bloque = () => { marcas = []; const W = mezcla(H[i].flatMap((u) => u.lec.flatMap((z) => z.p))).filter((p) => p[l].h).slice(0, 5); return ['oye', 'elige', 'comprende', 'hueco', 'escribe'].map((t, k) => ({ ...ejercicio(t, W[k], l), hecho: (ok) => marcas.push(ok) })); };
  abre(bloque(), { examen: 1, total: 20, titulo: 'Prueba de nivel', mas() { const ok = marcas.filter(Boolean).length; if (ok >= 4) lo = i + 1; else hi = i; if (lo >= hi) return null; i = hi === H.length ? Math.min(H.length - 1, i + 2) : Math.floor((lo + hi) / 2); if (i < lo) i = lo; return bloque(); },
    alFin(Q) { const todo = lo >= H.length, u = H[Math.min(lo, H.length - 1)][0], n = NIV.find((x) => x.id === u.niv), h = dia(); const antes = H.slice(0, lo).flat(); antes.forEach((x) => x.lec.forEach((z) => { yo().lec[l][z.id] ||= [100, h]; })); yaLoSe(antes.flatMap((x) => x.lec.flatMap((z) => z.p.map((p) => p.id))), l); yo().ini[l] = u.id; guarda(true);
      pantallaFin('Tu nivel', todo ? `${n.n}+` : n.n, todo ? `Dominas todo lo que hay ahora en la app. Usa los repasos, las historias y la conversación mientras llegan más niveles.` : `Empiezas en la unidad ${u.n} de ${n.n}: <b>${esc(u.t)}</b>.`, `<p class="muto">Acertaste ${Q.bien} de ${Q.tot}. Si te parece fácil o difícil, puedes empezar en cualquier otra unidad desde Curso.</p>`); Q.alCerrar = alTerminar; } });
}
// ---------- conversación con Claude: se abre con el nivel y las palabras de la persona
export const TEMAS = [['Presentarme y hablar de mi familia', 'a1'], ['Pedir en un café o restaurante', 'a1'], ['Comprar en el supermercado', 'a1'], ['Preguntar por una dirección', 'a1'], ['Pedir cita y hablar con el médico', 'a2'], ['Mi día en la obra', 'a2'], ['Alquilar un piso', 'a2'], ['Charlar con los vecinos', 'a2'], ['Entrevista de trabajo como ingeniero civil', 'b1'], ['Reunión de obra: retrasos y soluciones', 'b1'], ['Explicar un plano a un compañero', 'b1'], ['Negociar un presupuesto', 'b2'], ['Debatir una noticia', 'b2'], ['Presentar un proyecto a un cliente', 'c1']];
export function claude(tema) {
  const l = L(), n = NIV.find((x) => x.id === (siguiente(l)?.u.niv || 'a2')).n, W = Object.entries(yo().cartas[l]).filter(([k]) => P[k]).sort((a, b) => b[1][5] - a[1][5]).slice(0, 25).map(([k]) => P[k][l].t);
  return 'https://claude.ai/new?q=' + encodeURIComponent(`Sé mi compañero de conversación en ${LENG[l].n}. Hablo español y mi nivel es ${n}. Tema: ${tema}.\n\nReglas:\n- Haz el papel que toque en la situación y escribe en ${LENG[l].n}, con frases cortas de nivel ${n}.\n- Una pregunta cada vez y espera mi respuesta.\n- Si me equivoco, corrígeme en una línea en español y sigue la conversación.\n- Si escribo una palabra en español, dime cómo se dice.\n- Cuando escriba «fin», dame en español un resumen de mis errores y cinco palabras para estudiar.${W.length ? `\n\nPalabras que estoy aprendiendo, úsalas si encajan: ${W.join(', ')}.` : ''}\n\nEmpieza tú.`);
}
export { tl };
