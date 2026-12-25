// Disegni tecnici della Unità 1. Ogni disegno è una funzione che restituisce SVG (240 × 180).
// In arancione c'è sempre la parte di cui si parla.
const DISEGNI = (() => {
  const K = '#16213a', Y = '#ffc21a', Ys = '#e39a0b', O = '#ff6a13', W = '#ffffff', G1 = '#ced6e2', G2 = '#98a3b5', G3 = '#5b667a',
    DK = '#2b3347', SO = '#cfa676', SD = '#8a5f38', RK = '#9aa2b1', SKY = '#e4edff', CEM = '#bcc2cb', VETRO = '#8fb8ff', SAB = '#efcf86', ASF = '#3b4250';
  const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const r = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
  const c = (x, y, R, f, e = '') => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${e}/>`;
  const l = (d, s = K, w = 3, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${e}/>`;
  const T = (x, y, t, s = 22, f = K) => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" stroke="none" font-weight="800" text-anchor="middle">${t}</text>`;
  const N = 'stroke="none"', S2 = 'stroke-width="2"';
  const fondo = (y = 158, f = SO) => r(0, 0, 240, 180, SKY, N) + r(0, y, 240, 180 - y, f, N) + l(`M0 ${y}H240`);
  const ruota = (x, y, R) => c(x, y, R, DK) + c(x, y, R * .42, G1, S2);
  const sasso = (x, y, R, f, k) => { let d = ''; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + k, q = R * (.82 + .3 * Math.abs(Math.sin(k * 7 + i * 2.1))); d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * .86 * Math.sin(a)).toFixed(1); } return p(d + 'Z', f, S2); };
  const mucchio = (cx = 120, base = 152, righe = 5, R = 12) => { let s = '', k = 0; for (let i = righe - 1; i >= 0; i--) { const n = (righe - i) * 2 - 1 + 1; for (let j = 0; j < n; j++) s += sasso(cx + (j - (n - 1) / 2) * R * 1.75, base - i * R * 1.35, R, [G1, G2, '#b3bbc8', '#dfe4ec'][k++ % 4], k * .7); } return s; };

  // --- macchine
  const gru = (su) => fondo() + r(80, 148, 40, 12, CEM) + r(92, 48, 16, 100, Y) + l('M92 62L108 78L92 94L108 110L92 126L108 142', K, 2) +
    l('M100 12L36 32M100 12L208 32', K, 2) + p('M94 31L100 9L106 31Z', Y) + r(26, 30, 194, 10, Y) + l('M116 40L126 30L136 40L146 30L156 40L166 30L176 40L186 30L196 40L206 30', K, 2) +
    r(30, 40, 28, 20, G2) + r(88, 40, 26, 20, W) + r(99, 44, 11, 10, VETRO, S2) + l(`M176 40V${su ? 74 : 96}`, K, 2.5) +
    (su ? l('M176 74L150 96M176 74L202 96', K, 2.5) + r(138, 96, 76, 12, G2) + l('M176 146V122M164 133L176 121L188 133', O, 6) : l('M176 96a8 8 0 1 1 -8 8', K, 4));
  const corpoEscav = (braccio) => braccio + r(28, 132, 104, 28, DK, 'rx="14"') + c(44, 146, 8, G1, S2) + c(116, 146, 8, G1, S2) + r(60, 141, 40, 10, G3, 'rx="5" ' + N) +
    p('M36 130V108Q36 98 48 98H126V130Z', Y) + r(36, 108, 22, 22, Ys) + p('M78 98V60H110L124 84V98Z', Y) + p('M86 91V68H106L115 85V91Z', VETRO, S2);
  const denti = (x, y) => l(`M${x} ${y}l-3 8M${x + 10} ${y + 3}l-2 8M${x + 20} ${y + 2}l1 8`, K, 3);
  const escav = () => fondo() + corpoEscav(p('M196 92L216 84L226 108Q210 124 190 114Z', G2) + denti(193, 115) + p('M152 44L168 40L214 88L200 98Z', Y) + p('M108 112L126 118L170 52L154 40Z', Y));
  const scava = () => fondo(136) + p('M150 136L166 172H214L230 136Z', SD) + `<g transform="translate(0 -24)">${corpoEscav(p('M180 156L204 152L210 180Q194 194 174 182Z', G2) + denti(176, 183) + p('M164 50L182 54L206 154L188 160Z', Y) + p('M108 112L126 118L184 64L170 46Z', Y))}</g>` +
    c(222, 118, 5, SO, S2) + c(232, 128, 4, SO, S2) + l('M218 84Q234 98 226 108', O, 5) + l('M216 100L225 110L234 100', O, 5);
  const camion = (m) => fondo() + (m === 'pieno' ? mucchio(84, 74, 3, 13) : '') + r(34, 120, 172, 10, DK) + p('M22 70H146L136 120H36Z', m ? Y : Y) +
    (m ? p('M36 80H132L126 112H44Z', m === 'pieno' ? G2 : W, S2) : l('M54 72L58 118M84 72V118M114 72L110 118', Ys, 4)) +
    (m === 'pieno' ? [50, 66, 82, 98, 114].map((x, i) => sasso(x + 2, 97 + (i % 2) * 6, 9, [G1, '#dfe4ec'][i % 2], i)).join('') : '') +
    (m === 'vuoto' ? l('M84 32V56M72 45L84 57L96 45', O, 0) + l('M34 58H134', G3, 3, 'stroke-dasharray="7 8"') : '') +
    p('M152 120V74H184L206 98V120Z', W) + p('M162 82H180L193 98H162Z', VETRO, S2) + ruota(60, 138, 18) + ruota(104, 138, 18) + ruota(180, 138, 18);
  const rullo = () => fondo(158, ASF) + l('M124 50V94M184 50V94', K, 5) + r(112, 40, 84, 11, Y, 'rx="4"') + p('M142 94V74H153V86H168V94Z', DK) + p('M90 126L98 92H206L214 128H90Z', Y) + r(98, 100, 34, 9, Ys, N) + p('M58 118H100V132H58Z', Ys) + c(62, 126, 32, G1) + c(62, 126, 21, G2, S2) + c(62, 126, 6, K) + ruota(184, 132, 26);
  const pala = () => fondo() + p('M16 96L58 116L62 150H12Q6 122 16 96Z', G2) + l('M14 150H66', K, 5) + p('M140 124V90H216V116L206 124Z', Y) + l('M186 98H206M186 106H206', K, 2.5) + p('M112 98V46H160V98Z', Y) + r(120, 54, 32, 28, VETRO, S2) + p('M90 126V98H146V126Z', Ys) + p('M116 88L128 100L58 134L48 122Z', Y) + ruota(108, 134, 25) + ruota(190, 134, 25);
  const betoniera = () => fondo() + l('M112 96L78 154M112 96L160 154M92 132H142', K, 7) + `<g transform="rotate(-24 116 80)">${p('M62 80Q62 40 104 38L166 58V104L104 122Q62 120 62 80Z', O) + p('M104 38H122V122H104Q100 80 104 38Z', DK) + l('M104 50H122M104 62H122M104 74H122M104 86H122M104 98H122M104 110H122', G1, 3) + `<ellipse cx="166" cy="81" rx="9" ry="23" fill="${DK}"/>`}</g>` + ruota(76, 150, 13) + r(34, 88, 26, 22, G2, 'rx="4"') + l('M60 98H70', K, 5);
  const cingolo = () => fondo() + r(26, 62, 188, 92, DK, 'rx="46"') + `<rect x="26" y="62" width="188" height="92" rx="46" fill="none" stroke="${O}" stroke-width="12" stroke-dasharray="15 8"/>` + r(48, 84, 144, 48, G1, 'rx="24"') + c(74, 108, 15, G2) + c(166, 108, 15, G2) + c(108, 116, 9, G2, S2) + c(134, 116, 9, G2, S2);

  // --- materiali
  const cubo = () => fondo() + p('M120 34L194 70L120 106L46 70Z', '#dfe3e9') + p('M46 70L120 106V166L46 130Z', CEM) + p('M194 70L120 106V166L194 130Z', '#9ea6b2') +
    [[92, 64], [120, 52], [146, 70], [118, 84], [70, 104], [92, 126], [64, 122], [104, 146], [140, 120], [164, 104], [178, 118], [142, 144], [84, 96]].map(([x, y], i) => sasso(x, y, 4 + i % 3, [G3, W, G2][i % 3], i)).join('');
  const acciaio = () => fondo() + p('M34 60L118 28H190L106 60Z', '#e6ebf2') + p('M106 60L190 28V42L106 74Z', G2) + p('M84 74L168 42V86L84 118Z', G3) + p('M84 118L106 118L190 86L168 86Z', '#e6ebf2') + p('M106 118L190 86V100L106 132Z', G2) + p('M34 60H106V74H84V118H106V132H34V118H56V74H34Z', G1) +
    [0, 1, 2].map(i => l(`M${118 + i * 12} ${152 - i * 3}L${214 + i * 6} ${118 - i * 2}`, K, 10) + l(`M${118 + i * 12} ${152 - i * 3}L${214 + i * 6} ${118 - i * 2}`, '#b9643a', 6) + l(`M${118 + i * 12} ${152 - i * 3}L${214 + i * 6} ${118 - i * 2}`, '#7c3d1f', 6, 'stroke-dasharray="2 6"')).join('');
  const duna = (f, ombra) => p('M14 158C58 152 82 62 122 56C162 62 184 152 228 158Z', f) + p('M122 56C162 62 184 152 228 158H150C160 120 146 82 122 56Z', ombra, N) + l('M14 158C58 152 82 62 122 56C162 62 184 152 228 158') + [[110, 88], [92, 112], [120, 118], [74, 138], [104, 142], [140, 104], [152, 136], [128, 76], [178, 146]].map(([x, y]) => c(x, y, 2.2, '#a87e35', N)).join('');
  const goccia = (x, y, s = 1) => p(`M${x} ${y}c${-9 * s} ${13 * s} ${-9 * s} ${22 * s} 0 ${22 * s}c${9 * s} 0 ${9 * s} ${-9 * s} 0 ${-22 * s}Z`, '#3f8cff', S2);
  const bagnata = () => fondo() + duna('#b98f4e', '#9c7436') + goccia(48, 26) + goccia(84, 14) + goccia(166, 16) + goccia(202, 34) + goccia(122, 10, .9) + `<ellipse cx="196" cy="162" rx="34" ry="7" fill="#3f8cff"/><ellipse cx="42" cy="163" rx="24" ry="5" fill="#3f8cff"/>`;
  const asciutta = () => fondo() + c(196, 38, 17, Y) + l('M196 8V14M196 62V68M166 38H172M220 38H226M175 17L179 21M213 55L217 59M217 17L213 21M179 55L175 59', K, 3) + duna(SAB, '#dcb563');
  const strada = () => r(0, 0, 240, 180, SKY, N) + p('M84 34H156L236 118H4Z', ASF) + p('M117 40H123L124 56H116ZM114 66H126L128 88H112ZM110 98H130L132 116H108Z', W, N) + r(4, 118, 232, 18, O) + r(4, 136, 232, 34, '#d9c29c') + [20, 46, 72, 98, 124, 150, 176, 202, 222].map((x, i) => sasso(x, 152 + (i % 2) * 6, 9, [G1, G2][i % 2], i)).join('');
  const legno = () => fondo() + [[24, 122], [38, 88], [52, 54]].map(([x, y]) => p(`M${x} ${y}H${x + 150}L${x + 168} ${y - 14}H${x + 18}Z`, '#e8b578') + r(x, y, 150, 30, '#cf9150') + p(`M${x + 150} ${y}L${x + 168} ${y - 14}V${y + 16}L${x + 150} ${y + 30}Z`, '#a86d34') + l(`M${x + 12} ${y + 9}H${x + 90}M${x + 40} ${y + 20}H${x + 134}`, '#8f5a28', 2)).join('');
  const scadente = () => cubo() + l('M120 52L108 74L124 92L110 112L122 138L112 160', K, 7) + l('M120 52L108 74L124 92L110 112L122 138L112 160', O, 4) + c(196, 38, 24, '#b0101f') + l('M187 29L205 47M205 29L187 47', W, 6);
  const etichetta = (x, y, w, t) => r(x, y, w, 36, W, 'rx="8"') + T(x + w / 2, y + 26, t, 24);
  const domani = () => r(0, 0, 240, 180, SKY, N) + r(48, 30, 144, 126, W, 'rx="8"') + p('M48 62V38Q48 30 56 30H184Q192 30 192 38V62Z', O) + l('M84 20V40M156 20V40', K, 7) + T(120, 96, 'domani', 30) + l('M82 140H158', K, 3) + p('M100 139a20 20 0 0 1 40 0Z', Y);

  // --- struttura: stesso telaio, cambia la parte evidenziata
  const telaio = (h, rif, extra = '') => {
    const f = (k, base = '#f7f9fc') => k === h ? O : k === rif ? '#9cc0ff' : base, s = (k) => k === h ? '' : S2;
    let m = ''; for (let i = 0; i < 6; i++) for (let x = 60 + (i % 2) * 10; x < 112; x += 20) m += `M${x} ${68 + i * 11}v11`;
    const pil = [34, 112, 190];
    return r(0, 0, 240, 180, SKY, N) + r(0, 134, 240, 46, SO, N) + l('M0 134H240') +
      p('M6 38L120 12L234 38Z', f('roof'), s('roof')) + r(14, 38, 212, 12, f('slab'), s('slab')) + r(28, 50, 184, 18, f('beam'), s('beam')) +
      r(50, 68, 62, 66, f('wall'), s('wall')) + l(m + 'M50 79H112M50 90H112M50 101H112M50 112H112M50 123H112', h === 'wall' ? K : G2, 1.5) +
      pil.map(x => r(x, 68, 16, 82, f('column'), s('column'))).join('') +
      pil.map(x => p(`M${x - 16} 168V154Q${x - 16} 150 ${x - 12} 150H${x + 28}Q${x + 32} 150 ${x + 32} 154V168Z`, f('foundation', '#e3e7ee'), s('foundation'))).join('') + extra;
  };
  const crepa = () => telaio(null, 'wall', l('M76 70L88 82L77 94L91 105L82 118L90 132', K, 7) + l('M76 70L88 82L77 94L91 105L82 118L90 132', O, 4));
  const fermo = () => r(0, 0, 240, 180, SKY, N) + p('M92 24H148L188 64V120L148 160H92L52 120V64Z', O) + r(96, 62, 16, 60, W) + r(128, 62, 16, 60, W);

  // --- scavo: stessa sezione, cambia la parte evidenziata
  const scavo = (h, extra = '') => {
    const tr = (d, on) => on ? `<defs><pattern id="t${h}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#ffd9bf" stroke="none"/><path d="M0 0V12" stroke="${O}" stroke-width="7"/></pattern></defs>` + p(d, `url(#t${h})`) : '';
    const terra = 'M0 48H70L92 126H148L170 48H240V126H0Z', roccia = 'M0 126H240V180H0Z', vuoto = 'M70 48L92 126H148L170 48Z';
    return r(0, 0, 240, 180, SKY, N) + (h === 'soil' ? tr(terra, 1) : p(terra, SO)) + (h === 'rock' ? tr(roccia, 1) : p(roccia, RK)) + l('M16 126L34 150L18 180M34 150L70 144L84 180M70 144L88 126M122 126L132 156L112 180M132 156L172 148L186 180M172 148L182 126M222 126L212 152L240 166', h === 'rock' ? K : G3, 2) +
      (h === 'trench' ? p(vuoto, O) : p(vuoto, SKY)) + (h === 'bed' ? p('M87 108H153L148 126H92Z', '#ffd9bf') : '') + [98, 110, 122, 134, 143].map((x, i) => sasso(x, 121, 6, h === 'bed' ? O : [G1, G2][i % 2], i)).join('') +
      l('M0 88C20 80 44 96 80 86', K, 9) + l('M0 88C20 80 44 96 80 86', h === 'cable' ? O : '#f7f9fc', h === 'cable' ? 6 : 5) +
      r(186, 48, 38, 96, h === 'manhole' ? O : '#eef1f6') + r(195, 48, 20, 88, DK, S2) + l('M186 72H195M215 72H224M186 96H195M215 96H224M186 120H195M215 120H224', K, 2) + r(180, 40, 50, 9, h === 'manhole' ? O : G3) +
      c(120, 98, 18, h === 'pipe' ? O : '#eef1f6') + c(120, 98, 10, DK, S2) + extra;
  };
  const avviso = p('M44 8L72 54H16Z', Y) + T(44, 48, '!', 32);

  // --- misure
  const qO = (x1, x2, y, t, s = 24) => l(`M${x1} ${y}H${x2}M${x1} ${y - 9}V${y + 9}M${x2} ${y - 9}V${y + 9}M${x1 + 12} ${y - 7}L${x1 + 2} ${y}L${x1 + 12} ${y + 7}M${x2 - 12} ${y - 7}L${x2 - 2} ${y}L${x2 - 12} ${y + 7}`, O, 4) + T((x1 + x2) / 2, y - 12, t, s);
  const qV = (x, y1, y2, t, dx = 28, s = 24) => l(`M${x} ${y1}V${y2}M${x - 9} ${y1}H${x + 9}M${x - 9} ${y2}H${x + 9}M${x - 7} ${y1 + 12}L${x} ${y1 + 2}L${x + 7} ${y1 + 12}M${x - 7} ${y2 - 12}L${x} ${y2 - 2}L${x + 7} ${y2 - 12}`, O, 4) + T(x + dx, (y1 + y2) / 2 + 8, t, s);
  const lungo = () => fondo() + p('M20 84L38 68H222L204 84Z', '#f7f9fc') + r(20, 84, 184, 26, CEM) + p('M204 84L222 68V94L204 110Z', G2) + r(40, 110, 16, 48, G2) + r(168, 110, 16, 48, G2) + qO(20, 204, 46, '6 m');
  const largo = () => r(0, 0, 240, 180, '#bcd9a4', N) + p('M88 0H152L226 180H14Z', ASF) + p('M117 6H123L124 26H116ZM114 44H126L128 72H112ZM109 96H131L134 132H106Z', W, N) + l('M88 0L14 180M152 0L226 180', W, 4) + r(92, 98, 56, 36, W, 'rx="8" stroke="none"') + l('M42 146H198M54 137L43 146L54 155M186 137L197 146L186 155', O, 6) + T(120, 126, '7 m', 26);
  const buca = (dim) => r(0, 0, 240, 180, SKY, N) + p('M0 48H62L86 150H154L178 48H240V180H0Z', SO) + dim;
  const profondo = () => buca(qV(98, 50, 148, '2 m', 34));
  const largo15 = () => buca(qO(68, 172, 84, '1.5 m', 25));
  const alto = () => { let m = ''; for (let i = 0; i < 6; i++) for (let x = 30 + (i % 2) * 14; x < 150; x += 28) m += `M${x} ${38 + i * 20}v20`; return fondo() + r(20, 38, 134, 120, '#e58b62') + l(m + 'M20 58H154M20 78H154M20 98H154M20 118H154M20 138H154', K, 2) + qV(182, 40, 156, '3 m', 32); };
  const spesso = () => r(0, 0, 240, 180, SKY, N) + p('M14 74L44 48H234L204 74Z', '#e6ebf2') + r(14, 74, 190, 40, CEM) + p('M204 74L234 48V86L204 114Z', G2) + [30, 58, 90, 124, 158, 186].map((x, i) => sasso(x, 88 + (i % 2) * 13, 6, [G3, W][i % 2], i)).join('') + l('M110 40V72M100 61L110 73L120 61M110 148V116M100 127L110 115L120 127', O, 5) + T(158, 146, '20 cm', 26);
  const pendenza = () => fondo() + `<g transform="rotate(8 120 92)">${r(10, 78, 220, 30, G1) + r(10, 84, 220, 8, W, N) + r(6, 72, 14, 42, G2) + r(220, 72, 14, 42, G2)}</g>` + l('M34 34L128 48M114 36L129 48L111 55', O, 6) + T(176, 52, '2%', 32) + l('M20 140H220', G3, 2.5, 'stroke-dasharray="8 7"');
  const quota = (t) => r(0, 0, 240, 180, SKY, N) + l('M20 128H220M20 112V144M220 112V144M36 118L22 128L36 138M204 118L218 128L204 138', O, 5) + T(120, 98, t, 66);
  const tre = () => r(0, 0, 240, 180, SKY, N) + T(120, 148, '3', 164);
  const albero = () => fondo(158, '#bcd9a4') + p('M110 160L114 104H128L132 160Z', '#9a673a') + c(86, 82, 30, '#58a55c') + c(154, 82, 30, '#58a55c') + c(120, 54, 38, '#6dbb6f') + c(120, 92, 28, '#58a55c', N);

  // --- persone
  const persona = (casco, pelle, capelli, tipo) => r(0, 0, 240, 180, '#1240e0', N) + p('M46 180Q50 134 92 128H148Q190 134 194 180Z', O) + p('M92 128L120 152L148 128L140 122H100Z', W) + l('M78 134V180M162 134V180', '#f4ff61', 9, 'stroke-linecap="butt"') +
    (tipo === 'coda' ? p('M150 70Q182 84 170 128Q156 126 150 104Z', capelli) : '') + p('M106 108H134V130Q120 142 106 130Z', pelle) + p('M86 74Q86 122 120 124Q154 122 154 74Z', pelle) +
    (tipo === 'barba' ? p('M87 88Q92 126 120 127Q148 126 153 88Q146 104 132 102Q120 96 108 102Q94 104 87 88Z', capelli) : tipo === 'baffi' ? p('M102 101Q120 90 138 101Q128 107 120 103Q112 107 102 101Z', capelli) : p('M86 74Q84 100 92 108Q92 88 98 76ZM154 74Q156 100 148 108Q148 88 142 76Z', capelli)) +
    c(106, 84, 3.4, K, N) + c(134, 84, 3.4, K, N) + l(tipo === 'baffi' ? 'M112 112Q120 117 128 112' : 'M110 109Q120 117 130 109', K, 3) + p('M78 72Q80 28 120 26Q160 28 162 72Z', casco) + r(70, 66, 100, 11, casco, 'rx="5"') + l('M110 28V62M130 28V62', K, 2);

  const _ = { p, r, c, l, T, N, S2, K, Y, Ys, O, W, G1, G2, G3, DK, SO, SD, RK, SKY, CEM, VETRO, SAB, ASF, fondo, ruota, sasso, mucchio, gru, corpoEscav, denti, camion, rullo, pala, cubo, duna, goccia, scavo, avviso, qO, qV, buca, betoniera };
  return {
    _, crane: () => gru(), lift: () => gru(true), excavator: escav, dig: scava, truck: () => camion(), full: () => camion('pieno'), empty: () => camion('vuoto'), roller: rullo, loader: pala, mixer: betoniera, track: cingolo,
    concrete: cubo, steel: acciaio, gravel: () => fondo() + mucchio(), sand: () => fondo() + duna(SAB, '#dcb563'), asphalt: strada, timber: legno, wet: bagnata, dry: asciutta, bad: scadente, bed: () => scavo('bed'), gravel10: () => fondo() + mucchio(82, 152, 4, 12) + etichetta(134, 32, 92, '10 m³'), domani,
    beam: () => telaio('beam'), column: () => telaio('column'), slab: () => telaio('slab'), wall: () => telaio('wall'), foundation: () => telaio('foundation'), roof: () => telaio('roof'),
    on: () => telaio('beam', 'column'), under: () => telaio('foundation', 'column'), between: () => telaio('wall', 'column'), crack: crepa, still: fermo,
    trench: () => scavo('trench'), pipe: () => scavo('pipe'), manhole: () => scavo('manhole'), soil: () => scavo('soil'), rock: () => scavo('rock'), cable: () => scavo('cable'), in: () => scavo('pipe', l('M120 14V66M107 54L120 68L133 54', O, 6)), there: () => scavo('rock', l('M36 20V112M23 99L36 114L49 99', O, 6)), here: () => scavo('cable', avviso),
    three: tre, tree: albero, long: lungo, wide: largo, deep: profondo, high: alto, thick: spesso, slope: pendenza, wide15: largo15,
    fifteen: () => quota('15 m'), fifty: () => quota('50 m'), thirteen: () => quota('13 m'), thirty: () => quota('30 m'),
    tom: () => persona(W, '#e9b48c', '#6b4427', 'barba'), emma: () => persona('#ffc21a', '#f3cdb0', '#b4572a', 'liscia'), sam: () => persona('#ffc21a', '#9a6238', '#241812', 'baffi'), kate: () => persona(W, '#d9a077', '#2b1a12', 'coda'),
  };
})();
// k può essere «nome», «nome:variante» oppure «i:pittogramma» (icone Phosphor, licenza MIT, in icone.js).
const disegno = (k, alt = '') => {
  const [n, ...q] = k.split(':'), x = q.join(':');
  const s = n === 'i' ? `<rect width="240" height="180" fill="#e4edff" stroke="none"/><g transform="translate(54 24) scale(.516)" stroke="none">${(ICONE[x] || []).map((d, i, a) => `<path d="${d}" fill="${i < a.length - 1 ? '#ff8a42' : '#16213a'}"/>`).join('')}</g>` : (DISEGNI[n] || (() => ''))(...(x ? [x] : []));
  return `<svg viewBox="0 0 240 180" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}><g stroke="#16213a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
};
