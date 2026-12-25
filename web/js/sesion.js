// Los ejercicios. Una sesión es una lista de pasos; cada paso dibuja su pantalla y termina llamando a juzga().
import { esc, tl, icono, lee, mezcla, sinArt, falsas, norma, plano, dist } from './datos.js';
import { L, LENG, yo, califica, suma } from './estado.js';
import { suena, pon, calla, prepara, puedeOir, puedeGrabar, escucha, paraEscucha, graba } from './audio.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], C = $('#sesC'), R = $('#sesR'), V = $('#sesV'), pie = $('#sesF');
export const ICONO = {
  son: '<svg viewBox="0 0 256 256" aria-hidden="true"><path d="M160 32v192a8 8 0 0 1-13 6l-70-54H32a16 16 0 0 1-16-16V96a16 16 0 0 1 16-16h45l70-54a8 8 0 0 1 13 6Zm32 72a8 8 0 0 0-1 11 20 20 0 0 1 0 26 8 8 0 1 0 12 11 36 36 0 0 0 0-48 8 8 0 0 0-11 0Zm56 24a72 72 0 0 0-18-48 8 8 0 1 0-12 11 56 56 0 0 1 0 74 8 8 0 0 0 12 11 72 72 0 0 0 18-48Z"/></svg>',
  mic: '<svg viewBox="0 0 256 256" aria-hidden="true"><path d="M80 128V64a48 48 0 0 1 96 0v64a48 48 0 0 1-96 0Zm128 0a8 8 0 0 0-16 0 64 64 0 0 1-128 0 8 8 0 0 0-16 0 80 80 0 0 0 72 80v32a8 8 0 0 0 16 0v-32a80 80 0 0 0 72-80Z"/></svg>',
};
let Q = null, tPaso = 0;
export const botonSon = (id, l, t = 'Escuchar') => `<button class="son" data-son="${id}" data-l="${l || ''}" aria-label="${t}">${ICONO.son}</button>`;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-son]'); if (b) suena(b.dataset.son, { l: b.dataset.l || L(), lento: 'lento' in b.dataset, boton: b }); });
$('#sesX').onclick = () => { if (Q && Q.i > 0 && !Q.fin && !Q.salir) { Q.salir = 1; aviso('Pulsa otra vez la ✕ para salir. Lo de esta lección no se guarda.'); setTimeout(() => { if (Q) Q.salir = 0; }, 4000); return; } cierra(); };
let quita = 0; export function aviso(t, boton, f) { const a = $('#aviso'); a.innerHTML = `<span>${esc(t)}</span>${boton ? `<button>${esc(boton)}</button>` : ''}`; if (boton) $('button', a).onclick = () => { a.hidden = true; f(); }; a.hidden = false; clearTimeout(quita); quita = setTimeout(() => { a.hidden = true; }, boton ? 12000 : 4200); }

export function abre(pasos, o = {}) { // o: {titulo, repaso, examen, mas(), alFin(Q), id}
  calla(); Q = { pasos: [...pasos], i: 0, err: {}, dud: {}, bien: 0, tot: 0, seg: 0, l: L(), total: pasos.length, ...o }; const b = $('#ses .prog i'); b.style.transition = 'none'; b.style.width = 0; $('#ses').hidden = false; void b.offsetWidth; b.style.transition = ''; $('#pag').inert = $('#nav').inert = $('#cab').inert = true; document.body.style.overflow = 'hidden'; tPaso = Date.now();
  new Set(pasos.flatMap((x) => (x.ps || [x.p]).filter(Boolean).map((p) => p.lec.id))).forEach((k) => prepara(k, Q.l)); paso();
}
export function cierra() { calla(); const f = Q?.alCerrar; Q = null; $('#ses').hidden = true; $('#pag').inert = $('#nav').inert = $('#cab').inert = false; document.body.style.overflow = ''; f ? f() : dispatchEvent(new Event('pinta')); }
const boton = (t, f, si = true) => { V.textContent = t; V.onclick = f; V.disabled = !si; V.hidden = false; };
const avanza = () => { Q.seg += Math.min(75, (Date.now() - tPaso) / 1000); tPaso = Date.now(); Q.i++; paso(); };
function paso() {
  calla(); if (Q.i >= Q.pasos.length && Q.mas) { const m = Q.mas(Q); if (m) Q.pasos.push(...m); }
  if (Q.i >= Q.pasos.length) return fin();
  const s = Q.pasos[Q.i]; pie.className = ''; R.innerHTML = ''; C.scrollTop = 0; $('#ses .prog i').style.width = `${100 * Q.i / Math.max(Q.pasos.length, Q.total)}%`; $('#sesN').textContent = Q.mas ? `${Q.i + 1}` : `${Q.i + 1} de ${Q.pasos.length}`;
  T[s.t](s, Q.l); C.focus({ preventScroll: true });
}
function juzga(s, ok, html = '', { casi, calla: mudo } = {}) { // resultado de un ejercicio
  const p = s.p, l = Q.l; if (!s.rep) { Q.tot++; if (ok) Q.bien++; }
  if (p && !s.rep) { if (!ok) Q.err[p.id] = (Q.err[p.id] || 0) + 1; else if (casi) Q.dud[p.id] = 1; if (Q.repaso && !s.libre) califica(p.id, ok ? (casi ? 2 : 3) : 1, l); }
  s.hecho?.(ok); if (!ok && p && !Q.examen && !Q.mas) { const n = ['escribe', 'dicta', 'enett', 'forma'].includes(s.t) ? { ...s, rep: 1 } : { t: 'elige', p, rep: 1 }; Q.pasos.splice(Math.min(Q.pasos.length, Q.i + 4), 0, n); }
  pie.className = ok ? 'ok' : 'no'; R.innerHTML = `<strong>${ok ? (casi ? 'Casi perfecto' : ['Bien', 'Correcto', 'Eso es', 'Muy bien'][Q.i % 4]) : 'No es eso'}</strong>${html}`; boton('Continuar', avanza); V.focus({ preventScroll: true });
  if (p && !mudo) suena(p.id + (s.de || (['hueco', 'ordena', 'comprende'].includes(s.t) ? 'f' : 'w')), { l });
}
const buena = (p, l, f) => `<p>${tl(f ? p[l].f : p[l].t, l)}</p><p>${esc(f ? p.fes : p.es)}</p>`;
function ops(lista, clase, rotulo, alTocar) { const d = document.createElement('div'); d.className = 'ops ' + clase; lista.forEach((x) => { const b = document.createElement('button'); b.innerHTML = rotulo(x); b.onclick = () => { $$('button', d).forEach((y) => { y.disabled = true; }); alTocar(x, b, (z) => $$('button', d)[lista.indexOf(z)]); }; d.append(b); }); C.append(d); return d; }
const oir = (id, l) => `<div class="oir"><button class="gde" data-son="${id}" data-l="${l}" aria-label="Escuchar">${ICONO.son}</button><button class="len" data-son="${id}" data-l="${l}" data-lento>Lento</button></div>`;
const marca = (p, l) => { const f = p[l].f, h = p[l].h; return h ? `${esc(f.slice(0, h[0]))}<mark>${esc(f.slice(h[0], h[0] + h[1]))}</mark>${esc(f.slice(h[0] + h[1]))}` : esc(f); };
export function ficha(p, l, conFoto = true) {
  const a = yo().aj, m = l === 'sv' ? 'en' : 'sv';
  return `<div class="ficha">${conFoto && p.ic && icono(p.ic) ? `<div class="tile">${icono(p.ic)}</div>` : ''}<div><p class="gran">${tl(p[l].t, l)}</p>${a.leer && p[l].le ? `<p class="lee">Se lee ${lee(p, l)}</p>` : ''}</div><p class="tra">${esc(p.es)}</p>${p[l].fo ? `<p class="form">${tl(p[l].fo, l)}</p>` : ''}<div class="sonidos"><button data-son="${p.id}w" data-l="${l}">${ICONO.son}Escuchar</button><button data-son="${p.id}w" data-l="${l}" data-lento>Lento</button></div><div class="ej"><p><span lang="${l}" translate="no">${marca(p, l)}</span></p>${botonSon(p.id + 'f', l, 'Escuchar la frase')}<small>${esc(p.fes)}</small></div>${p[l].no ? `<p class="nota">${esc(p[l].no)}</p>` : ''}${a.otra ? `<p class="otra">En ${LENG[m].n}: ${tl(p[m].t, m)}</p>` : ''}</div>`;
}
const T = {
  carta(s, l) { C.innerHTML = ficha(s.p, l); boton('Ya la tengo', avanza); suena(s.p.id + 'w', { l }); },
  oye(s, l) { const p = s.p; C.innerHTML = `<h2>¿Qué significa?</h2>${oir(p.id + 'w', l)}`; const o = mezcla([p, ...falsas(p, 3, 'es', l)]); V.hidden = true; ops(o, '', (x) => esc(x.es), (x, b, de) => { de(p).classList.add('g'); if (x !== p) b.classList.add('x'); juzga(s, x === p, buena(p, l)); }); suena(p.id + 'w', { l }); },
  elige(s, l) { const p = s.p; C.innerHTML = `<h2>¿Cómo se dice?</h2>${p.ic && icono(p.ic) ? `<div class="mini">${icono(p.ic)}</div>` : ''}<p class="pista">${esc(p.es)}</p>`; const o = mezcla([p, ...falsas(p, 3, 't', l)]); V.hidden = true; ops(o, '', (x) => tl(x[l].t, l), (x, b, de) => { de(p).classList.add('g'); if (x !== p) b.classList.add('x'); juzga(s, x === p, x === p ? '' : `<p>${tl(p[l].t, l)} es «${esc(p.es)}». ${tl(x[l].t, l)} es «${esc(x.es)}».</p>`); }); },
  comprende(s, l) { const p = s.p; C.innerHTML = `<h2>¿Qué oyes?</h2>${oir(p.id + 'f', l)}`; const o = mezcla([p, ...falsas(p, 2, 'es', l)]); V.hidden = true; ops(o, '', (x) => esc(x.fes), (x, b, de) => { de(p).classList.add('g'); if (x !== p) b.classList.add('x'); juzga(s, x === p, `<p>${tl(p[l].f, l)}</p>`, { calla: x === p }); }); suena(p.id + 'f', { l }); },
  parejas(s, l) {
    C.innerHTML = '<h2>Une cada palabra con su significado</h2><div class="par"></div>'; const d = $('.par', C), A = mezcla(s.ps), B = mezcla(s.ps); let sel = null, faltan = s.ps.length, fallos = 0; V.hidden = true;
    A.forEach((a, i) => { for (const [p, k] of [[a, 't'], [B[i], 'es']]) { const b = document.createElement('button'); b.innerHTML = k === 't' ? tl(p[l].t, l) : esc(p.es); b.onclick = () => { if (k === 't') suena(p.id + 'w', { l }); if (!sel || sel.k === k) { sel?.b.classList.remove('sel'); sel = { p, k, b }; b.classList.add('sel'); return; } const o = sel; sel = null; o.b.classList.remove('sel'); if (o.p === p) { for (const x of [o.b, b]) { x.classList.add('g'); x.disabled = true; } if (!--faltan) { Q.tot++; if (!fallos) Q.bien++; pie.className = 'ok'; R.innerHTML = `<strong>${fallos ? 'Listo' : 'Todas a la primera'}</strong>`; boton('Continuar', avanza); } } else { fallos++; Q.dud[p.id] = Q.dud[o.p.id] = 1; for (const x of [o.b, b]) { x.classList.add('x'); setTimeout(() => x.classList.remove('x'), 500); } } }; d.append(b); } });
  },
  hueco(s, l) {
    const p = s.p, f = p[l].f, h = p[l].h; if (!h) return T.elige({ ...s, t: 'elige' }, l); const bien = f.slice(h[0], h[0] + h[1]), a = esc(f.slice(0, h[0])), z = esc(f.slice(h[0] + h[1]));
    C.innerHTML = `<h2>Completa la frase</h2><p class="frase" lang="${l}" translate="no">${a}${s.esc ? `<input id="esc" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Palabra que falta">` : '<span class="hu">&nbsp;</span>'}${z}</p><p class="muto" style="margin-top:12px">${esc(p.fes)}</p>`;
    const da = (x) => { $('.hu', C) && ($('.hu', C).textContent = bien); return `<p>${tl(f, l)}</p>${x || ''}`; };
    if (s.esc) return campo($('#esc'), (v) => { const r = evalua(v, bien, l); juzga(s, r.ok, da(r.no), { casi: r.casi }); }, l);
    const may = /^[A-ZÅÄÖ]/.test(bien), con = (x) => { const y = x[l].h ? x[l].f.slice(x[l].h[0], x[l].h[0] + x[l].h[1]) : sinArt(x[l].t, l); return may ? y[0].toUpperCase() + y.slice(1) : (x[l].h?.[0] === 0 && !/^[A-ZÅÄÖ]/.test(sinArt(x[l].t, l)) ? y[0].toLowerCase() + y.slice(1) : y); };
    const o = mezcla([[p, bien], ...falsas(p, 6, 't', l).map((x) => [x, con(x)]).filter((x, i, q) => norma(x[1]) !== norma(bien) && q.findIndex((y) => y[1] === x[1]) === i).slice(0, 3)]); V.hidden = true;
    ops(o, '', (x) => tl(x[1], l), (x, b, de) => { de(o.find((y) => y[0] === p)).classList.add('g'); if (x[0] !== p) b.classList.add('x'); juzga(s, x[0] === p, da()); });
  },
  ordena(s, l) {
    const p = s.p, W = p[l].f.split(' '), M = mezcla(W.map((w, i) => i)); let puesto = []; if (W.length > 3 && M.every((x, i) => x === i)) M.reverse();
    C.innerHTML = `<h2>Ordena las palabras</h2><p class="pista">${esc(p.fes)}</p><div class="lin" aria-live="polite"></div><div class="pie"></div>`; const lin = $('.lin', C), ab = $('.pie', C), lim = (w) => w.replace(/[.!?]$/, '');
    const pinta = () => { lin.innerHTML = ''; puesto.forEach((i, k) => { const b = document.createElement('button'); b.innerHTML = tl(lim(W[i]), l); b.onclick = () => { puesto.splice(k, 1); pinta(); }; lin.append(b); }); $$('button', ab).forEach((b) => { b.disabled = puesto.includes(+b.dataset.i); }); boton('Comprobar', mira, puesto.length === W.length); };
    M.forEach((i) => { const b = document.createElement('button'); b.dataset.i = i; b.innerHTML = tl(lim(W[i]), l); b.onclick = () => { puesto.push(i); pinta(); }; ab.append(b); });
    const mira = () => { const ok = norma(puesto.map((i) => W[i]).join(' ')) === norma(p[l].f); $$('button', C).forEach((b) => { b.disabled = true; }); juzga(s, ok, `<p>${tl(p[l].f, l)}</p>`); }; pinta();
  },
  dicta(s, l) { const p = s.p, de = s.de || 'w', bien = de === 'f' ? p[l].f : p[l].t; C.innerHTML = `<h2>Escribe lo que oyes</h2>${oir(p.id + de, l)}<input class="campo" id="esc" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" lang="${l}" aria-label="Lo que oyes" style="margin-top:14px">`; campo($('#esc'), (v) => { const r = evalua(v, bien, l, de === 'f'); juzga(s, r.ok, `<p>${tl(bien, l)}</p><p>${esc(de === 'f' ? p.fes : p.es)}</p>${r.no}`, { casi: r.casi }); }, l); suena(p.id + de, { l }); },
  escribe(s, l) { const p = s.p; C.innerHTML = `<h2>Escríbelo en ${LENG[l].n}</h2>${p.ic && icono(p.ic) ? `<div class="mini">${icono(p.ic)}</div>` : ''}<p class="pista">${esc(p.es)}</p><input class="campo" id="esc" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" lang="${l}" aria-label="Tu respuesta">`; campo($('#esc'), (v) => { const r = evalua(v, p[l].t, l); juzga(s, r.ok, `<p>${tl(p[l].t, l)}</p>${r.no}`, { casi: r.casi }); }, l); },
  habla(s, l) {
    const p = s.p, de = s.de || 'f', t = (de === 'f' ? p[l].f : p[l].t).replace(/\s*\([^)]*\)/g, ''); C.innerHTML = `<h2>Dilo en voz alta</h2><p class="frase dicho" lang="${l}" translate="no">${esc(t)}</p><p class="muto">${esc(de === 'f' ? p.fes : p.es)}</p>${oir(p.id + de, l)}<button class="mic" hidden>${ICONO.mic}<span></span></button><div class="pila" id="cmp" style="margin-top:14px"></div>`;
    const m = $('.mic', C), rot = $('span', m), salta = () => { boton(m.hidden ? 'Continuar' : 'Ahora no puedo hablar', avanza); };
    if (puedeOir()) {
      m.hidden = false; rot.textContent = 'Hablar'; let on = false;
      m.onclick = async () => {
        if (on) { paraEscucha(); return; } on = true; m.classList.add('on'); rot.textContent = 'Te escucho…'; R.innerHTML = ''; pie.className = '';
        try { const r = await escucha(l, (x) => { rot.textContent = x.slice(0, 40); }), q = r.map((x) => compara(t, x)).sort((a, b) => b.n - a.n)[0]; $('.dicho', C).innerHTML = q.html; if (q.n >= 0.7) juzga(s, true, `<p>${q.n > 0.95 ? 'Se te entiende perfecto.' : 'Se te entiende. Repasa lo que está en rojo.'}</p>`, { calla: 1 }); else { R.innerHTML = `<strong>Otra vez, más despacio</strong><p>Entendí: ${tl(r[0], l)}</p>`; pie.className = 'no'; } } catch (e) { if (['not-allowed', 'service-not-allowed'].includes(e)) { yo().aj.mic = 0; aviso('El micrófono está bloqueado en este navegador.'); T.habla(s, l); return; } R.innerHTML = '<p>No te he oído. Prueba otra vez.</p>'; }
        on = false; m.classList.remove('on'); rot.textContent = 'Hablar otra vez';
      };
    } else if (puedeGrabar()) {
      m.hidden = false; rot.textContent = 'Grabarme'; let g = null;
      m.onclick = async () => { if (g) { const u = await g.para(); g = null; m.classList.remove('on'); rot.textContent = 'Grabarme otra vez'; $('#cmp').innerHTML = '<div class="sonidos"><button id="mia">Mi voz</button><button id="mod">Original</button></div>'; $('#mia').onclick = () => pon(u); $('#mod').onclick = () => suena(p.id + de, { l }); boton('Sonó bien', () => { if (!s.rep) { Q.tot++; Q.bien++; } avanza(); }); return; } try { g = await graba(); m.classList.add('on'); rot.textContent = 'Parar'; } catch { m.hidden = true; aviso('No se pudo usar el micrófono.'); salta(); } };
    }
    salta(); suena(p.id + de, { l });
  },
  enett(s) { const p = s.p, w = sinArt(p.sv.t, 'sv'), a = p.sv.t.split(' ')[0]; C.innerHTML = `<h2>¿En o ett?</h2><p class="gran" style="text-align:center;margin:26px auto">${tl(w, 'sv')}</p><p class="muto" style="text-align:center">${esc(p.es)}</p>`; V.hidden = true; ops(['en', 'ett'], 'dos', (x) => tl(x, 'sv'), (x, b, de) => { de(a).classList.add('g'); if (x !== a) b.classList.add('x'); juzga({ ...s, libre: 1 }, x === a, `<p>${tl(p.sv.t, 'sv')} · ${tl(p.sv.fo.split(' · ')[0] || '', 'sv')}</p>`); }); },
  forma(s, l) { C.innerHTML = `<h2>${esc(s.h)}</h2><p class="gran" style="margin:20px auto 6px">${tl(s.base, l)}</p><p class="muto">${esc(s.p.es)}</p>`; V.hidden = true; ops(mezcla(s.o), '', (x) => tl(x, l), (x, b, de) => { const o = $$('button', C).filter((y) => y.closest('.ops')); o.find((y) => y.textContent === s.r).classList.add('g'); if (x !== s.r) b.classList.add('x'); juzga({ ...s, libre: 1 }, x === s.r, `<p>${tl(s.base, l)}: ${tl(s.p[l].fo, l)}</p>`, { calla: 1 }); }); },
  gram(s, l) { const [f, o, k, n] = s.q; C.innerHTML = `<h2>${esc(s.h || 'Elige la opción correcta')}</h2><p class="frase" lang="${l}" translate="no">${esc(f).replace('___', '<span class="hu">&nbsp;</span>')}</p>`; V.hidden = true; const M = mezcla(o.map((x, i) => [x, i])); ops(M, '', (x) => tl(x[0], l), (x, b, de) => { de(M.find((y) => y[1] === k)).classList.add('g'); if (x[1] !== k) b.classList.add('x'); const h = $('.hu', C); if (h) h.textContent = o[k]; juzga(s, x[1] === k, `<p>${esc(n)}</p>`, { calla: 1 }); }); },
  preg(s) { C.innerHTML = `<h2>${esc(s.h)}</h2>`; V.hidden = true; const M = mezcla(s.o.map((x, i) => [x, i])); ops(M, '', (x) => esc(x[0]), (x, b, de) => { de(M.find((y) => y[1] === s.k)).classList.add('g'); if (x[1] !== s.k) b.classList.add('x'); juzga(s, x[1] === s.k, '', { calla: 1 }); }); },
  par(s, l) { const [a, b, n] = s.x, q = s.k; C.innerHTML = `<h2>¿Cuál oyes?</h2><div class="oir"><button class="gde" aria-label="Escuchar">${ICONO.son}</button></div>`; const toca = (k, bo) => suena(`par${s.n * 2 + k}`, { l, boton: bo }); $('.gde', C).onclick = (e) => toca(q, e.currentTarget); V.hidden = true; ops([a, b], 'dos', (x) => `${tl(x[0], l)}<br><small class="muto" style="font-size:15px;font-weight:400">${esc(x[1])}</small>`, (x, bo, de) => { const ok = x === s.x[q]; de(s.x[q]).classList.add('g'); if (!ok) bo.classList.add('x'); $$('.ops button', C).forEach((y, k) => { y.disabled = false; y.onclick = () => toca(k); }); juzga({ ...s, p: null }, ok, `<p>${esc(n)}</p><p>Toca las dos palabras para compararlas.</p>`); }); toca(q); },
  cifra(s, l) { C.innerHTML = `<h2>${esc(s.h)}</h2>${oir(s.id, l)}`; V.hidden = true; ops(mezcla(s.o), 'dos', (x) => esc(x), (x, b, de) => { de(s.r).classList.add('g'); if (x !== s.r) b.classList.add('x'); juzga({ ...s, p: null }, x === s.r, `<p>${tl(s.d, l)}</p>`); if (x !== s.r) suena(s.id, { l }); }); suena(s.id, { l }); },
};
export const PASOS = T;
function campo(i, f, l) {
  const va = () => { if (!i.value.trim() || i.disabled) return; i.disabled = true; f(i.value); }; boton('Comprobar', va, false); i.oninput = () => { V.disabled = !i.value.trim(); }; i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); va(); } };
  if (l === 'sv') { const d = document.createElement('div'); d.className = 'teclas'; ['å', 'ä', 'ö'].forEach((x) => { const b = document.createElement('button'); b.textContent = x; b.type = 'button'; b.ariaLabel = 'Escribir ' + x; b.onpointerdown = (e) => e.preventDefault(); b.onclick = () => { if (i.disabled) return; const p = i.selectionStart ?? i.value.length; i.setRangeText(x, p, i.selectionEnd ?? p, 'end'); i.dispatchEvent(new Event('input')); i.focus(); }; d.append(b); }); C.append(d); }
  if (matchMedia('(hover:hover)').matches) i.focus();
}
const contra = (s) => s.replace(/\b(i|you|he|she|it|we|they|that|there|what|who|where)'(m|re|s|ve|ll|d)\b/g, (_, a, b) => `${a} ${{ m: 'am', re: 'are', s: 'is', ve: 'have', ll: 'will', d: 'would' }[b]}`).replace(/\bcan't\b/g, 'cannot').replace(/\bcan not\b/g, 'cannot').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/\blet's\b/g, 'let us');
export function evalua(dado, bien, l, larga) { // {ok, casi, no: aviso en html}
  const lim = (x) => contra(norma(x.replace(/\s*\([^)]*\)/g, ''))), a = lim(dado), b = lim(bien), r = (ok, casi, no = '') => ({ ok, casi, no: no ? `<p>${no}</p>` : '' }); if (a === b) return r(true);
  const sa = sinArt(a, l), sb = sinArt(b, l); if (!larga && l === 'sv' && sa === sb) return a === sa ? r(true, false, /^(en|ett) /.test(b) ? `Con su artículo: ${tl(bien, l)}` : '') : r(true, true, `Ojo con el artículo: es ${tl(bien, l)}`); if (!larga && sa === sb) return r(true);
  if (plano(sa) === plano(sb)) return r(true, true, l === 'sv' ? 'Ojo con å, ä y ö: son letras distintas.' : 'Revisa cómo se escribe.');
  const d = dist(plano(sa), plano(sb)); return d <= (larga ? Math.max(1, Math.round(sb.length * 0.1)) : sb.length > 4 ? 1 : 0) ? r(true, true, 'Hay una letra distinta.') : r(false);
}
function compara(t, oido) { // qué palabras de la frase se han entendido
  const A = t.split(/\s+/), a = A.map((x) => plano(contra(norma(x)))), b = plano(contra(norma(oido))).split(' '), n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)), igual = (x, y) => x === y || (x.length > 3 && dist(x, y) <= 1);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = igual(a[i], b[j]) || a[i].split(' ').every((w) => b.includes(w)) ? 1 + D[i + 1][j + 1] : Math.max(D[i + 1][j], D[i][j + 1]);
  const si = Array(n).fill(false); let i = 0, j = 0; while (i < n && j < m) { if (igual(a[i], b[j]) || a[i].split(' ').every((w) => b.includes(w))) { si[i] = true; i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  const c = si.filter(Boolean).length / n; return { n: c, html: A.map((x, k) => `<span class="${si[k] ? 'b' : 'm'}">${esc(x)}</span>`).join(' ') };
}
function fin() { Q.fin = 1; Q.seg = Math.round(Q.seg); suma(Q.seg, Q.bien, Q.tot); $('#ses .prog i').style.width = '100%'; $('#sesN').textContent = ''; pie.className = ''; R.innerHTML = ''; C.innerHTML = ''; C.scrollTop = 0; boton('Terminar', cierra); Q.alFin(Q, C, boton); }
export const pantallaFin = (h, num, txt, extra = '') => { C.innerHTML = `<div class="fin"><h2 style="font-size:32px;margin:0">${esc(h)}</h2><p><span class="num">${esc(num)}</span></p><p style="font-size:19px">${txt}</p>${extra}</div>`; };
export const listaPal = (ps, l = L()) => `<ul class="pal">${ps.map((p) => `<li><button class="ab" data-a="ficha" data-id="${p.id}"><b>${tl(p[l].t, l)}</b><small>${esc(p.es)}</small></button>${botonSon(p.id + 'w', l)}</li>`).join('')}</ul>`;

export const actual = () => Q; // para las pruebas
