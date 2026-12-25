// Recorre los niveles pedidos (argumentos: b1 b2 c1): lecciones de cada unidad, historia, gramática y examen, en sueco e inglés.
const { abre } = require('./robot.cjs'); const N = process.argv.slice(2), CADA = +(process.env.CADA || 5);
(async () => {
  const r = await abre({}), { p, foto } = r; await p.fill('#nom', 'Vinicio'); await p.click('form .pri'); await p.waitForFunction(() => location.hash === '#/prueba'); await p.click('[data-a=cero]').catch(() => {}); await p.waitForTimeout(300); await p.evaluate(async () => { const s = await import('./js/sesion.js'); s.cierra(); }).catch(() => {});
  for (const l of ['sv', 'en']) {
    await p.evaluate(async (l) => { const e = await import('./js/estado.js'); if (e.L() !== l) { e.yo().l = l; e.guarda(true); } }, l); await p.reload(); await p.waitForSelector('#cab h1'); const L = await p.evaluate(async () => (await import('./js/estado.js')).L()); if (L !== l) { await p.evaluate(() => { location.hash = '#/perfil'; }); await p.waitForTimeout(300); await p.click(`[data-a=lengua][data-id=${l}]`); await p.waitForTimeout(300); }
    for (const niv of N) {
      const ids = await p.evaluate(async (niv) => { const d = await import('./js/datos.js'); return d.unidades(niv).map((u) => [u.id, u.lec.map((z) => z.id)]); }, niv); let n = 0; const v = {};
      for (const [u, L] of ids) for (const [i, z] of L.entries()) { if ((n++) % CADA) continue; await p.evaluate(async (z) => { const d = await import('./js/datos.js'), q = await import('./js/planes.js'); const x = d.U.flatMap((u) => u.lec).find((y) => y.id === z); q.leccion(x); }, z); await p.waitForSelector('#ses:not([hidden])'); const s = await r.sesion({ mal: 0.08 }); if (!s.fin) r.fallos.push(`lección ${z} no termina`); for (const k in s) if (k !== 'fin') v[k] = (v[k] || 0) + s[k]; await p.click('#sesV'); }
      console.log(l, niv, 'lecciones', Math.ceil(n / CADA), JSON.stringify(v));
      for (const [u] of ids) { await p.evaluate((u) => { location.hash = '#/historia/' + u; }, u); await p.waitForTimeout(120); const d = await r.desborda(); if (d.length) r.fallos.push('historia ' + u + ': ' + d); if (await p.$('[data-a=historia]')) { await p.click('[data-a=historia]'); const s = await r.sesion(); if (!s.fin) r.fallos.push('historia ' + u); await p.click('#sesV'); } else r.fallos.push('sin historia ' + u); }
      const g = await p.evaluate(async ([l, niv]) => { const d = await import('./js/datos.js'); return d.GRA.filter((x) => x.l === l && x.n === niv).map((x) => x.id); }, [l, niv]);
      for (const t of g) { await p.evaluate((t) => { location.hash = '#/tema/' + t; }, t); await p.waitForTimeout(120); const d = await r.desborda(); if (d.length) r.fallos.push('tema ' + t + ': ' + d); await p.click('[data-a=gramatica]'); const s = await r.sesion(); if (!s.fin) r.fallos.push('tema ' + t); await p.click('#sesV'); }
      await p.evaluate((n) => { location.hash = '#/curso/' + n; }, niv); await p.waitForTimeout(250); if (l === 'sv') await foto('30-' + niv, { fullPage: true }); await p.click('[data-a=examen]'); const e = await r.sesion({ mal: 0.03 }); console.log(l, niv, 'historias', ids.length, 'temas', g.length, 'examen', JSON.stringify(e.fin)); await p.click('#sesV');
    }
  }
  console.log('fallos', r.fallos.length, r.fallos.slice(0, 20)); await r.cierra();
})().catch((e) => { console.error(e); process.exit(1); });
