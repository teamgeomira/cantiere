// El puente de la portada: cinco tramos (A1 a C1) y diez piezas por tramo, una por unidad. Se va construyendo con el progreso.
import { NIV } from './estado.js';
export function puente(hechas, l, aqui, letra) { // hechas: 50 valores de 0 a 1; aqui: pieza en la que va la persona
  const x0 = 88, w = 5.2, o = [], lista = (i) => hechas[i] >= 0.999;
  NIV.forEach((n, i) => {
    const c = x0 + 26 + 52 * i, activo = hechas.slice(i * 10, i * 10 + 10).some((v) => v > 0) || aqui >= i * 10, op = activo ? 1 : 0.3;
    o.push(`<path class="dl" stroke-width="3.4" stroke-linejoin="round" opacity="${op}" d="M${c - 8} 153L${c - 2.5} 62H${c + 2.5}L${c + 8} 153"/>`);
    for (let j = 1; j <= 5; j++) for (const s of [-1, 1]) { const k = i * 10 + (s < 0 ? 5 - j : 4 + j); o.push(`<path class="dl" stroke-width="1.1" opacity="${lista(k) ? 0.95 : 0.25}" d="M${c} ${60 + j * 5}L${(c + s * (j * 5.2 - 2.6)).toFixed(1)} 128"/>`); }
    o.push(`<text x="${c}" y="176" text-anchor="middle" fill="#fff" font-weight="700" font-size="14" opacity="${activo ? 1 : 0.65}">${n.n}</text>`);
  });
  for (let i = 0; i < 50; i++) { const x = x0 + i * w, v = hechas[i] || 0; o.push(v > 0 ? `<rect class="d" x="${x.toFixed(1)}" y="127" width="${lista(i) ? w + 0.3 : Math.max(1.2, w * v).toFixed(1)}" height="7"/>` : ''); }
  o.push(`<path class="dl" stroke-width="1.6" stroke-dasharray="3 3" opacity=".5" d="M${x0} 130.5H${x0 + 260}"/>`);
  const mx = x0 + (Math.min(49, Math.max(0, aqui)) + 0.5) * w;
  const casa = l === 'sv' ? '<path d="M360 118H394V152H360Z" fill="#b3261e"/><path class="d" d="M355 119L377 100L399 119Z"/><path d="M360 118V152M394 118V152M360 120H394" stroke="#fff" stroke-width="3" fill="none"/><path d="M366 128H375V138H366ZM380 130H389V152H380Z" fill="#fff"/><path class="d" d="M349 152V146L343 146L350 132L346 132L352 118L358 132L354 132L361 146L355 146V152Z"/>'
    : '<path class="d" d="M368 152V80H388V152ZM365 80H391L385 68H371ZM374 68L378 48L382 68Z"/><circle cx="378" cy="92" r="6.5" fill="#fff"/><path d="M378 88V92L381 94" stroke="#12173a" stroke-width="1.4" fill="none"/><path d="M394 124H400V152H394Z" fill="#b3261e"/><path class="d" d="M356 152V118H366V152Z"/>';
  return `<svg viewBox="0 0 400 190" role="img" aria-label="Tu puente: ${hechas.filter((v) => v >= 0.999).length} de 50 piezas puestas"><path class="aguaf" d="M-900 150H1300V190H-900Z"/><path d="M20 162H52M70 182H110M150 160H176M232 184H262M300 162H330M340 180H384" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/><path class="d" d="M-900 152V146L-120 140L-40 116L0 104L30 66L42 54L54 66L88 126V152Z"/><path d="M30 66L42 54L54 66L58 73L50 70L45 78L39 70L33 75L26 71Z" fill="#fff"/>${casa}<path class="d" d="M344 127H360V148H1300V153H350Z"/>${o.join('')}<g transform="translate(${mx.toFixed(1)} 108)"><path d="M0 18L-5 8H5Z" fill="#d92b3a"/><circle r="11" fill="#d92b3a"/><text y="4.6" text-anchor="middle" fill="#fff" font-weight="700" font-size="13">${letra}</text></g></svg>`;
}
