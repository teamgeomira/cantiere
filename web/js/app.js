// Arranque: carga los datos, reparte las direcciones (#/hoy, #/curso…) y atiende los toques.
import { carga, P, porId, LEC, U } from './datos.js'; import { yo, L, lengua, elige, guarda } from './estado.js'; import * as G from './paginas.js'; import { aviso } from './sesion.js'; import { calla } from './audio.js';
const { Pl } = G, RUTAS = { hoy: G.hoy, curso: G.curso, practicar: G.practicar, diccionario: G.diccionario, perfil: G.perfil, gramatica: G.gramaticas, tema: G.tema, historias: G.historias, historia: G.historia, verbos: G.verbos, sonidos: G.sonidos, numeros: G.numeros, claude: G.conversar, manos: G.libres, nuevo: G.nuevo, prueba: G.prueba };
let ultima = '';
function pinta() { const [, r = 'hoy', x = ''] = location.hash.split('/'), k = !yo() ? 'nuevo' : RUTAS[r] ? r : 'hoy', d = k + x; calla(); G.tinte(); document.documentElement.dataset.l = yo() ? L() : 'sv'; RUTAS[k](x); G.menu(k); if (d !== ultima) { scrollTo(0, 0); if (ultima) document.querySelector('#pag').focus({ preventScroll: true }); ultima = d; } }
const A = {
  lengua: (id) => { lengua(id); pinta(); }, nivel: (id) => { location.hash = '#/curso/' + id; }, verleccion: G.verleccion, leccion: (id) => { G.cierraHoja(); Pl.leccion(LEC[id]); }, ficha: (id, b) => G.verficha(id, b.dataset.l), cierrahoja: G.cierraHoja,
  fav: (id, b) => { const f = yo().fav; f[id] ? delete f[id] : f[id] = 1; guarda(); G.verficha(id, b.dataset.l); },
  repaso: () => { const v = G.pend(); v.length ? Pl.repaso(v) : aviso('Hoy no te toca repasar nada. Haz una lección nueva.'); }, dificiles: async () => { const { dificiles } = await import('./estado.js'); Pl.repaso(dificiles().filter((k) => P[k]), 'Difíciles: hecho'); },
  oido: () => Pl.practica(['comprende', 'dicta', 'comprende', 'dicta+f', 'oye']), hablar: () => Pl.practica(['habla'], 8), escribir: () => Pl.practica(['escribe', 'hueco+esc'], 12), generos: Pl.generos, formas: () => Pl.formas(), verbos: () => { const V = new Set(Pl.irregulares()); Pl.formas((p) => V.has(p)); }, sonidos: Pl.sonidos, cifras: Pl.cifras,
  gramatica: async (id) => { const { GRA } = await import('./datos.js'); Pl.gramatica(GRA.find((g) => g.id === id)); }, historia: (id) => Pl.historia(porId[id]), saltar: (id) => Pl.saltar(porId[id]), examen: Pl.examen,
  cero: () => { yo().ini[L()] = U[0].id; guarda(); location.hash = '#/hoy'; Pl.leccion(U[0].lec[0]); }, prueba: (id) => Pl.prueba(+id, () => { location.hash = '#/hoy'; pinta(); }),
  persona: (id) => { elige(id); location.hash = '#/hoy'; }, exportar: G.exportar, instalar: G.instalar, compartir: G.compartir, importar: () => document.querySelector('#arch').click(), borrar: G.borrar, borrarsi: G.borrarsi,
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.id, b); });
addEventListener('hashchange', pinta); addEventListener('pinta', pinta);
carga().then(pinta).catch((e) => { console.error(e); document.querySelector('#pag').innerHTML = '<div class="ancho pila carga"><h2>No se pudo cargar</h2><p>Revisa la conexión y vuelve a intentarlo.</p><button class="pri" onclick="location.reload()">Reintentar</button></div>'; });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search.includes('sw=1'))) {
  const habia = !!navigator.serviceWorker.controller, lista = (w) => aviso('Hay una versión nueva de Puente.', 'Actualizar', () => w.postMessage('ya'));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) location.reload(); });
  navigator.serviceWorker.register('sw.js').then((r) => { if (r.waiting && habia) lista(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && habia) lista(w); }); }); }).catch(() => { /* sin modo sin conexión */ });
}
