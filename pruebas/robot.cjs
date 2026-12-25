// Robot que usa la app como una persona: abre, pulsa y contesta (bien, o mal con cierta frecuencia).
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const { spawn } = require('child_process');
const F = '/home/claude/puente/pruebas/fotos/';
async function abre({ ancho = 390, alto = 844, oscuro = false, dir = '/home/claude/puente/dist', puerto = 8170, tel = true, url } = {}) {
  const srv = url ? null : spawn('python3', ['-m', 'http.server', String(puerto), '--directory', dir], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const cx = await b.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2, isMobile: tel, hasTouch: tel, colorScheme: oscuro ? 'dark' : 'light', locale: 'es-ES', timezoneId: 'Europe/Stockholm' }); const p = await cx.newPage(), fallos = [];
  p.on('pageerror', (e) => fallos.push('error: ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) fallos.push('consola: ' + m.text().slice(0, 200) + ' ' + (m.location().url || '')); });
  await p.goto(url || `http://localhost:${puerto}/`); await p.waitForSelector('#cab h1');
  const foto = (n, o = {}) => p.screenshot({ path: F + n + '.png', ...o });
  const desborda = () => p.evaluate(() => { const w = document.documentElement.clientWidth, r = []; if (document.documentElement.scrollWidth > w + 1) r.push('página ' + document.documentElement.scrollWidth + '>' + w); const s = document.querySelector('#sesC'); if (s && s.scrollWidth > s.clientWidth + 1) r.push('sesión ' + s.scrollWidth + '>' + s.clientWidth); return r; });
  const estado = () => p.evaluate(async () => { const { actual } = await import('./js/sesion.js'), Q = actual(); if (!Q) return null; const s = Q.pasos[Q.i], l = Q.l; if (!s || Q.fin) return { fin: 1, i: Q.i, n: Q.pasos.length, bien: Q.bien, tot: Q.tot }; const x = s.p && s.p[l], o = { t: s.t, i: Q.i, n: Q.pasos.length, esc: !!s.esc, de: s.de, l }; if (s.p) Object.assign(o, { id: s.p.id, es: s.p.es, fes: s.p.fes, w: x.t, f: x.f, h: x.h }); if (s.ps) o.ps = s.ps.map((p) => [p[l].t, p.es]); if (s.r) o.r = s.r; if (s.t === 'gram') o.r = s.q[1][s.q[2]]; if (s.t === 'preg') o.r = s.o[s.k]; if (s.t === 'par') o.r = s.x[s.k][0]; return o; });
  const pulsaTexto = async (t, sel = '.ops button') => { const ok = await p.evaluate(([t, sel]) => { const b = [...document.querySelectorAll(sel)].filter((x) => !x.disabled).find((x) => x.textContent === t || x.firstElementChild?.textContent === t); if (b) b.click(); return !!b; }, [t, sel]); return ok; };
  // contesta el paso actual; mal=true elige otra respuesta
  async function contesta(mal = false) {
    const s = await estado(); if (!s || s.fin) return s; const V = '#sesV', sig = () => p.click(V, { timeout: 3000 });
    const falla = async (sel = '.ops button', t) => p.evaluate(([sel, t]) => { const b = [...document.querySelectorAll(sel)].find((x) => x.textContent !== t && x.firstElementChild?.textContent !== t); b?.click(); }, [sel, t]);
    if (s.t === 'carta') { await sig(); return s; }
    if (s.t === 'habla') { await sig(); return s; }
    if (s.t === 'parejas') { for (const [a, b] of s.ps) { await pulsaTexto(a, '.par button:nth-child(odd)'); await pulsaTexto(b, '.par button:nth-child(even)'); } await sig(); return s; }
    if (s.t === 'ordena') { for (const w of (mal ? s.f.split(' ').reverse() : s.f.split(' '))) await pulsaTexto(w.replace(/[.!?]$/, ''), '.pie button'); await sig(); await p.waitForSelector('#sesF.ok,#sesF.no'); s.res = await p.getAttribute('#sesF', 'class'); await sig(); return s; }
    if (['dicta', 'escribe'].includes(s.t) || s.esc) { const v = s.esc ? s.f.slice(s.h[0], s.h[0] + s.h[1]) : s.de === 'f' ? s.f : s.w; await p.fill('#esc', mal ? 'xxxx' : v); await sig(); await p.waitForSelector('#sesF.ok,#sesF.no'); s.res = await p.getAttribute('#sesF', 'class'); await sig(); return s; }
    const t = { oye: s.es, elige: s.w, comprende: s.fes, enett: s.w?.split(' ')[0] }[s.t] ?? (s.t === 'hueco' && s.h ? s.f.slice(s.h[0], s.h[0] + s.h[1]) : s.r ?? s.w);
    if (mal) await falla('.ops button', t); else if (!await pulsaTexto(t)) { fallos.push(`sin opción correcta: ${s.t} ${s.id} «${t}»`); await falla('.ops button', '¿?'); }
    await p.waitForSelector('#sesF.ok,#sesF.no'); s.res = await p.getAttribute('#sesF', 'class'); if (!mal && s.res !== 'ok') fallos.push(`debía ser correcta: ${s.t} ${s.id} «${t}»`); await sig(); return s;
  }
  async function sesion({ mal = 0, max = 200, cada } = {}) { const v = {}; let n = 0; while (n++ < max) { const s = await estado(); if (!s || s.fin) { v.fin = s; break; } if (cada) await cada(s); v[s.t] = (v[s.t] || 0) + 1; await contesta(Math.random() < mal); for (const x of await desborda()) fallos.push(`${x} en ${s.t} ${s.id}`); } return v; }
  return { b, cx, p, fallos, foto, desborda, estado, contesta, sesion, cierra: async () => { srv?.kill(); await b.close(); } };
}
module.exports = { abre, F };
