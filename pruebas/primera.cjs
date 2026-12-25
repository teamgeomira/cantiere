const { abre } = require('./robot.cjs');
(async () => {
  const r = await abre(), { p, foto } = r; await foto('01-bienvenida', { fullPage: true });
  await p.fill('#nom', 'Vinicio'); await p.click('form .pri'); await p.waitForFunction(() => location.hash === '#/prueba'); await p.waitForTimeout(200); await foto('02-prueba');
  await p.click('[data-a=cero]'); await p.waitForSelector('#ses:not([hidden])'); const vistos = new Set();
  const v = await r.sesion({ cada: async (s) => { const k = s.t + (s.esc ? 'E' : ''); if (!vistos.has(k)) { vistos.add(k); await p.waitForTimeout(150); await foto('10-' + k); } } }); console.log(v);
  await foto('11-fin'); await p.click('#sesV'); await p.waitForTimeout(300); await foto('12-hoy', { fullPage: true });
  for (const h of ['curso', 'practicar', 'diccionario', 'perfil', 'verbos', 'claude', 'manos']) { await p.evaluate((x) => { location.hash = '#/' + x; }, h); await p.waitForTimeout(350); await foto('20-' + h, { fullPage: h !== 'diccionario' && h !== 'verbos' }); const d = await r.desborda(); if (d.length) r.fallos.push(h + ': ' + d); }
  await p.evaluate(() => { location.hash = '#/diccionario'; }); await p.fill('#q', 'puente'); await p.waitForTimeout(200); await foto('21-busca'); await p.click('.pal .ab'); await p.waitForTimeout(300); await foto('22-ficha');
  console.log('fallos:', r.fallos); await r.cierra();
})().catch((e) => { console.error(e); process.exit(1); });
