// Inglese e svedese in cantiere: lezioni, ripasso, glossario e dialoghi. I contenuti stanno in corso.json (inglese) e corso_sv.json (svedese).
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LINGUE = {
  en: { nome: 'inglese', Nome: 'Inglese', file: 'corso.json', voci: 'Kokoro', prova: 'pipe', locale: 'en-US', inglese: 'English' },
  sv: { nome: 'svedese', Nome: 'Svedese', file: 'corso_sv.json', voci: 'Supertonic', prova: 'rör', locale: 'sv-SE', inglese: 'Swedish' },
};
let ling = 'en';
const en = s => `<span lang="${ling}" translate="no">${esc(s)}</span>`; // testo nella lingua che si studia; nei dati il campo si chiama sempre «en»
const mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 9H8L13 5V19L8 15H4ZM16.5 9A4 4 0 0 1 16.5 15M19 6.5A8 8 0 0 1 19 17.5"/></svg>';
const usa = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
let C = null, L = null, vista = 'corso', DET = null, TTS = null, IA = null;
const nota = k => C.note[k] ? esc(C.note[k]).replace(/\*(.+?)\*/g, `<i lang="${ling}" translate="no">$1</i>`) : '';
const V = k => ({ id: k, dis: k, ...C.voci[k] });
const legge = v => { const t = C.legge?.[v.en]; return t ? `<span class="leg">«${esc(t).replace(/\*(.+?)\*/g, '<b>$1</b>')}»</span>` : ''; }; // lettura semplificata: solo per lo svedese

// ---------- contenuti: ogni lezione nuova è compatta (6 parole, 3 frasi, 1 dialogo) e qui diventa una serie di esercizi
function prepara(c) {
  c.dove = {}; c.unita = c.unita.filter(u => !u.attesa); c.lezioni = c.lezioni.filter(z => c.unita.some(u => u.n === z.u)); // «attesa»: unità senza ancora le voci
  c.lezioni.forEach((z, n) => {
    z.num = z.u + '.' + (n % 5 + 1); z.n = n;
    if (!z.passi) {
      const K = (t, i) => z.id + t + i, nuova = ([en, it, dis, uk]) => ({ en, it, dis, ...(uk ? { uk } : {}) });
      z.w.forEach((w, i) => { c.voci[K('w', i)] = { ...nuova(w), ...(w[4] ? { nota: K('w', i) } : {}) }; if (w[4]) c.note[K('w', i)] = w[4]; }); z.f.forEach((f, i) => { c.voci[K('f', i)] = nuova(f); });
      c.note[z.id + 'g'] = z.g[2]; if (z.s) { [0, 1].forEach(i => { c.voci[K('s', i)] = nuova(z.s[i]); }); c.note[z.id + 's'] = z.s[2]; }
      z.parole = z.w.map((_, i) => K('w', i)); z.sotto = z.w.slice(0, 4).map(w => w[1].split(',')[0].replace(/^(un’|una? |uno )/, '')).join(', ').replace(/^./, x => x.toUpperCase()); z.passi = modello(z, c);
    }
    z.passi.forEach(p => { [].concat(p.v || [], p.o || []).forEach(k => { c.dove[k] ??= z.id; }); (p.turni || []).forEach(t => { c.dove[t.k] = c.dove[t.r.k] = z.id; }); });
  });
  return c;
}
function modello(z, c) {
  const w = z.parole, f = [0, 1, 2].map(i => z.id + 'f' + i), g = z.g[0], a = (g + 1) % 3, b = (g + 2) % 3, pari = z.n % 2 === 0, A2 = z.u > 10;
  const nudo = k => c.voci[k].en.replace(c.lingua === 'sv' ? /^(en|ett|att) / : /^(an?|to) /, ''), corta = w.filter(k => !c.voci[k].it.endsWith(nudo(k))).reduce((x, y) => nudo(y).length < nudo(x).length ? y : x); // la parola più breve, se non è uguale in italiano
  return [
    { t: 'presenta', v: w.slice(0, 3) }, { t: 'ascolta', v: w[1], o: [w[0], w[2], w[3]] }, { t: 'guarda', v: w[0], o: [w[1], w[2]] },
    { t: 'presenta', v: w.slice(3) }, { t: 'ascolta', v: w[4], o: [w[3], w[5], w[0]] }, pari ? { t: 'guarda', v: w[5], o: [w[3], w[4]] } : { t: 'ascolta', v: w[3], o: [w[2], w[4], w[5]] },
    ...(A2 ? [{ t: 'scrivi', v: corta }] : []),
    { t: 'presenta', v: f }, { t: 'capisci', v: f[b], o: [f[g], f[a]] }, { t: 'completa', v: f[g], buco: z.g[1], nota: z.id + 'g' },
    z.s ? { t: 'suoni', v: [z.id + 's0', z.id + 's1'], nota: z.id + 's' } : { t: 'guarda', v: w[2], o: [w[4], w[5]] },
    { t: 'ordina', v: f[a] }, { t: 'detta', v: f[b] }, { t: 'parla', v: f[g] },
    { t: 'dialogo', chi: z.chi, turni: z.q.map((q, i) => ({ k: z.id + 'q' + i, en: q.d[0], it: q.d[1], dis: q.d[2], r: { k: z.id + 'r' + i, en: q.r[0], it: q.r[1] }, no: q.no.map(([x, n], h) => { if (n) c.note[z.id + 'x' + i + h] = n; return [x, n ? z.id + 'x' + i + h : '']; }) })) },
  ];
}
// Pittogrammi e verbi sono meno evidenti di un disegno tecnico: si mostra anche l'italiano.
const conTesto = ks => ks.some(k => /^i:/.test(V(k).dis) || /^(to|att) /.test(V(k).en || ''));

// ---------- audio: un solo elemento, sbloccato al primo tocco (serve su iPhone)
const voce = new Audio(), scorta = {}, pacchi = {};
const pacco = id => pacchi[id] ??= fetch(`audio/${id}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete pacchi[id]; return null; });
const carica = k => scorta[k] ??= pacco(C.dove[k]).then(p => { if (!p?.[k]) throw 0; return URL.createObjectURL(new Blob([Uint8Array.from(atob(p[k]), c => c.charCodeAt(0))], { type: 'audio/mpeg' })); }).catch(() => { delete scorta[k]; return ''; });
addEventListener('click', () => { if (!voce.src) { voce.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; voce.play().catch(() => {}); } }, { capture: true, once: true });
let turnoAudio = 0;
async function suona(k, lento = false) {
  const io = ++turnoAudio, url = await carica(k);
  if (io !== turnoAudio || !url) return;
  voce.defaultPlaybackRate = lento ? .7 : 1; voce.src = url; voce.playbackRate = lento ? .7 : 1;
  await voce.play().catch(() => {});
}

// ---------- progressi: subito nel browser, poi nel database privato della persona
const CHIAVE = 'inglese-cantiere-v1';
const P = { lez: {}, carte: {}, scelte: {} }; // «scelte» ricorda la lingua; lezioni e parole delle due lingue hanno codici diversi
let rif = null, attesa = 0;
const unisci = a => { let nuovo = false; for (const g of ['lez', 'carte', 'scelte']) for (const [k, v] of Object.entries(a?.[g] || {})) if (!P[g][k] || v.t > P[g][k].t) { P[g][k] = { ...v }; nuovo = true; } return nuovo; };
try { unisci(JSON.parse(localStorage.getItem(CHIAVE) || '{}')); } catch {}
function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(P)); } catch {}
  clearTimeout(attesa); attesa = setTimeout(async () => { if (!rif) return; try { const s = await rif.get(); if (s.exists) unisci(s.data()); await rif.set(JSON.parse(JSON.stringify(P))); } catch {} }, 700);
}
async function collega() {
  const [db, user] = await Promise.all([usa('db'), usa('user')]);
  if (!db || !user) return;
  try {
    const id = await user.id(); if (!id) return;
    const r = db.doc(`data/users/${id}/progresso`), quante = x => ['lez', 'carte'].reduce((n, g) => n + Object.keys(x?.[g] || {}).length, 0);
    let primo = true;
    const arriva = async s => {
      if (!s.exists && s.metadata?.fromCache) return; // non trovato, ma solo nella copia locale: si aspetta la risposta vera
      const remoto = s.exists ? s.data() : {}, nuovo = unisci(remoto); rif = r;
      if (nuovo) { try { localStorage.setItem(CHIAVE, JSON.stringify(P)); } catch {} if (!L) { const v = P.scelte.lingua?.v; if (primo && LINGUE[v] && v !== ling) await imposta(v); stato(); } } // la lingua scelta su un altro apparecchio vale anche qui
      primo = false;
      if (quante(P) > quante(remoto)) salva();
    };
    if (r.onSnapshot) r.onSnapshot(arriva); else await arriva(await r.get());
  } catch {}
}

// ---------- ripasso a intervalli crescenti
const GIORNI = [1, 3, 7, 16, 35, 80];
const giorno = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dataIt = g => { const [a, m, d] = g.split('-').map(Number); return g === giorno() ? 'oggi' : g === giorno(1) ? 'domani' : new Date(a, m - 1, d).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); };
const carte = () => Object.keys(P.carte).filter(k => C.voci[k]).sort((a, b) => P.carte[a].d < P.carte[b].d ? -1 : 1);
const scadute = () => carte().filter(k => P.carte[k].d <= giorno());
const segna = (k, ok) => { if (ok && P.carte[k]?.d > giorno()) return; const s = ok ? Math.min((P.carte[k]?.s ?? -1) + 1, GIORNI.length - 1) : 0; P.carte[k] = { s, d: giorno(GIORNI[s]), t: Date.now() }; };
const parole = n => n === 1 ? '1 parola' : `${n} parole`;

// ---------- pagine
const PAGINE = ['corso', 'pronuncia', 'ripasso', 'dialoghi', 'glossario'];
function mostra(p) {
  vista = PAGINE.includes(p) && (p !== 'pronuncia' || C?.guida) ? p : 'corso';
  PAGINE.forEach(x => $('#' + x).hidden = x !== vista);
  const menu = vista === 'pronuncia' ? 'corso' : vista; $$('#nav a').forEach(a => a.hash === '#' + menu ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  stato(); scrollTo(0, 0);
}
addEventListener('hashchange', () => mostra(location.hash.slice(1)));

let aperta = 0;
function stato() {
  if (!C) return;
  const fatte = C.lezioni.filter(z => P.lez[z.id]), pross = C.lezioni.find(z => !P.lez[z.id]), sc = scadute(), tutte = carte();
  $$('#unita details').forEach(d => { if (!C.unita.some(u => u.n === +d.dataset.u)) { d.inert = true; $('em', d).textContent = 'In arrivo'; return; } const zz = C.lezioni.filter(z => z.u === +d.dataset.u), n = zz.filter(z => P.lez[z.id]).length; $('em', d).textContent = n === 5 ? 'Finita' : n ? `${n} su 5` : '5 lezioni'; d.classList.toggle('fatta', n === 5); $$('button', d).forEach(b => { const f = P.lez[b.dataset.l]; b.classList.toggle('fatta', !!f); $('em', b).textContent = f ? 'Fatta' : '8 min'; }); });
  $('#continua').textContent = pross ? `${fatte.length ? 'Continua' : 'Inizia'}: ${pross.num} ${pross.titolo}` : 'Ripeti dall’inizio'; $('#continua').dataset.l = (pross || C.lezioni[0]).id;
  $('#stato').textContent = fatte.length ? `${fatte.length === 1 ? 'Una lezione fatta' : fatte.length + ' lezioni fatte'} su ${C.lezioni.length}, ${parole(tutte.length)} in memoria.` : 'Cento lezioni da otto minuti. Si parte da zero.';
  if (pross && aperta !== pross.u) { aperta = pross.u; $(`#unita [data-u="${aperta}"]`).open = true; }
  $('#vairip').hidden = !sc.length; $('#vairip').textContent = `Ripassa ${parole(sc.length)}`;
  $('#navRip').textContent = sc.length ? `Ripasso (${sc.length})` : 'Ripasso';
  $('#ripTesto').textContent = !tutte.length ? 'Finisci la prima lezione: le sue parole tornano qui il giorno dopo, poi a intervalli sempre più lunghi.' : sc.length ? `Oggi tocca a ${parole(sc.length)}. Quelle che sai tornano più tardi, quelle che sbagli tornano domani.` : `Per oggi hai finito. Il prossimo ripasso è ${dataIt(P.carte[tutte[0]].d)}.`;
  $('#ripVia').textContent = !tutte.length ? 'Vai alla prima lezione' : sc.length ? 'Inizia il ripasso' : 'Ripassa comunque';
  if (vista === 'ripasso') $('#ripLista').innerHTML = tutte.slice(0, 40).map(k => riga(V(k), `Torna ${dataIt(P.carte[k].d)}`)).join('');
}
// Le righe di un'unità si disegnano solo quando si apre.
function apriUnita(d) { const ol = $('ol', d); if (!ol.children.length) { ol.innerHTML = C.lezioni.filter(z => z.u === +d.dataset.u).map(z => `<li><button data-l="${z.id}">${disegno(V(z.parole[0]).dis)}<span><h3>${z.num} ${esc(z.titolo)}</h3><span>${esc(z.sotto)}</span></span><em>8 min</em></button></li>`).join(''); stato(); } }
const riga = (v, sotto) => `<li>${disegno(v.dis)}<div><b>${en(v.en)}</b><br>${esc(v.it)}</div><button class="suona" data-s="${v.id}" aria-label="Ascolta: ${esc(v.it)}">${ICO}</button>${sotto ? `<small>${sotto}</small>` : ''}</li>`;
function glossario() {
  const piatto = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), t = piatto($('#cerca').value.trim()), u = +$('#quale').value;
  const chiavi = [...new Set(C.lezioni.filter(z => t || z.u === u).flatMap(z => [...z.parole, ...z.passi.filter(p => p.t === 'suoni').flatMap(p => p.v)]))];
  const trovate = chiavi.map(V).filter(v => !t || piatto(v.en + ' ' + v.it + ' ' + (v.uk || '')).includes(t));
  $('#gloLista').innerHTML = trovate.slice(0, 60).map(v => riga(v, [legge(v) && `Si legge ${legge(v)}.`, v.uk ? `Nel Regno Unito: ${en(v.uk)}.` : '', v.nota ? nota(v.nota) : ''].filter(Boolean).join(' '))).join('') || `<li style="display:block">Nessuna parola trovata. Prova con «trave» o «${LINGUE[ling].prova}».</li>`;
}

// ---------- lezione
const blocca = si => { $('#foglio').hidden = !si; $('#app').inert = $('#nav').inert = si; document.body.style.overflow = si ? 'hidden' : ''; };
const corpo = $('#corpo'), esito = $('#esito'), va = $('#va');
const apri = (tit, id, passi) => { L = { tit, id, passi, i: 0, tot: 0, bene: 0, err: {}, via: scrollY }; blocca(true); passo(); };
function lezione(id) {
  const z = C.lezioni.find(x => x.id === id);
  apri(z.titolo, id, z.passi.flatMap(p => p.t === 'dialogo' ? p.turni.map((x, j) => ({ ...x, t: 'turno', chi: p.chi, j, di: p.turni.length })) : [p]));
}
function ripasso(tutte) {
  const ks = (tutte ? mescola(carte()) : scadute()).slice(0, 12);
  if (!ks.length) return lezione(C.lezioni[0].id);
  apri('Ripasso', null, ks.map(k => { const lista = C.lezioni.find(z => z.parole.includes(k)).parole.filter(x => x !== k), s = P.carte[k].s; return s < 1 ? { t: 'ascolta', v: k, o: mescola(lista).slice(0, 3), rip: 1 } : s < 2 ? { t: 'guarda', v: k, o: mescola(lista).slice(0, 2), rip: 1 } : { t: 'scrivi', v: k, rip: 1 }; }));
}
function chiudi() { voce.pause(); turnoAudio++; const y = L?.via || 0; L = null; blocca(false); stato(); scrollTo(0, y); }

const barraAudio = k => `<div class="audio"><button data-s="${k}">${ICO}Ascolta</button><button data-s="${k}" data-lento="1">Più lento</button></div>`;
const UNI = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), DEC = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const inParole = n => n < 20 ? UNI[n] : n < 100 ? DEC[n / 10 | 0] + (n % 10 ? ' ' + UNI[n % 10] : '') : n < 1000 ? UNI[n / 100 | 0] + ' hundred' + (n % 100 ? ' and ' + inParole(n % 100) : '') : inParole(n / 1000 | 0) + ' thousand' + (n % 1000 ? ' ' + inParole(n % 1000) : '');
const normaEn = s => normaBase(s.replace(/[’`´]/g, "'").replace(/\b(do|does|did|is|are|was|were|has|have|ca|wo|must|should|could)nt\b/gi, "$1n't").replace(/\b(let|it)s\b/gi, "$1's").replace(/\bill\b/gi, "i'll").replace(/\bim\b/gi, "i'm").replace(/\bo ?clock\b/gi, "o'clock").replace(/(\d),(\d{3})/g, '$1$2').replace(/%/g, ' percent').replace(/(\d+)\.(\d+)/g, (_, a, b) => `${inParole(+a)} point ${[...b].map(x => UNI[x]).join(' ')}`).replace(/\d+/g, x => +x < 1e6 ? inParole(+x) : x).replace(/-/g, ' ')
  .replace(/\bwon't\b/gi, 'will not').replace(/\bcan't\b/gi, 'can not').replace(/\bcannot\b/gi, 'can not').replace(/n't\b/gi, ' not').replace(/'m\b/gi, ' am').replace(/'re\b/gi, ' are').replace(/'ll\b/gi, ' will').replace(/'ve\b/gi, ' have').replace(/\b(it|that|what|who|here|there|where)'s\b/gi, '$1 is').replace(/'d like\b/gi, ' would like').replace(/metre/gi, 'meter').replace(/litre/gi, 'liter'));
// Svedese: numeri in parole; «etthundra» e «hundra» valgono lo stesso.
const UNS = 'noll ett två tre fyra fem sex sju åtta nio tio elva tolv tretton fjorton femton sexton sjutton arton nitton'.split(' '), DES = 'x x tjugo trettio fyrtio femtio sextio sjuttio åttio nittio'.split(' ');
const inParoleSv = n => n < 20 ? UNS[n] : n < 100 ? DES[n / 10 | 0] + (n % 10 ? UNS[n % 10] : '') : n < 1000 ? (n < 200 ? '' : UNS[n / 100 | 0]) + 'hundra' + (n % 100 ? inParoleSv(n % 100) : '') : (n < 2000 ? '' : inParoleSv(n / 1000 | 0)) + 'tusen' + (n % 1000 ? inParoleSv(n % 1000) : '');
const normaSv = s => normaBase(s.normalize('NFC').replace(/(\d)[ .](\d{3})\b/g, '$1$2').replace(/%/g, ' procent').replace(/(\d+),(\d+)/g, (_, a, b) => `${inParoleSv(+a)} komma ${[...b].map(x => UNS[x]).join(' ')}`).replace(/\d+/g, x => +x < 1e6 ? inParoleSv(+x) : x).replace(/\bkl\b\.?/gi, 'klockan').replace(/-/g, ' ').replace(/\bett(hundra|tusen)/gi, '$1'));
const norma = s => (ling === 'sv' ? normaSv : normaEn)(s);
const senzaSegni = s => s.replace(/[åä]/g, 'a').replace(/ö/g, 'o'), VOCALI = '<p>Attento alle vocali: å, ä, ö.</p>'; // chi non trova å, ä, ö sulla tastiera non perde il punto
const trova = (frase, w) => { let i = -1; while ((i = frase.indexOf(w, i + 1)) >= 0) if (!/\p{L}/u.test(frase[i - 1] || ' ') && !/\p{L}/u.test(frase[i + w.length] || ' ')) return i; return -1; };
const normaBase = s => s.toLowerCase().replace(/[’`´]/g, "'").replace(/[^\p{L}\p{N}'. ]/gu, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
const dist = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return d[a.length][b.length]; };
function pulsante(testo, fn, attivo = true) { va.textContent = testo; va.disabled = !attivo; va.onclick = fn; }
const avanti = () => { L.i++; passo(); };

// Segna la risposta, mostra la frase giusta e, se serve, il perché.
function giudica(ok, v, k, notaK, extra = '') {
  const p = L.passi[L.i];
  if (!p.rifai) { L.tot++; if (ok) L.bene++; }
  if (!ok) { const chiave = p.v && typeof p.v === 'string' ? p.v : k; L.err[chiave] = 1; if (!p.rifai && !p.rip && p.t !== 'turno') { const j = L.passi.findIndex((x, n) => n > L.i && x.t === 'turno'); L.passi.splice(j < 0 ? L.passi.length : j, 0, { ...p, rifai: 1 }); } }
  if (p.rip && !p.fatto) { p.fatto = 1; segna(p.v, ok); salva(); }
  const n = nota(notaK), sempre = !ok || p.t === 'suoni';
  esito.className = ok ? 'ok' : 'no';
  esito.innerHTML = `<strong>${ok ? 'Giusto' : 'Non ancora'}</strong>${extra}<p>${en(v.en)} ${legge(v)}<br><span class="muto">${esc(v.it)}</span></p>${n ? `<p class="n" ${sempre ? '' : 'hidden'}>${n}</p>${sempre ? '' : '<button>Perché?</button>'}` : ''}`;
  $('button', esito)?.addEventListener('click', e => { $('.n', esito).hidden = false; e.target.remove(); });
  suona(k); pulsante('Continua', avanti); va.focus({ preventScroll: true });
}

function passo() {
  if (L.i >= L.passi.length) return fine();
  const p = L.passi[L.i]; L.passi.slice(L.i, L.i + 3).forEach(x => [].concat(x.v || [], x.k || [], x.r?.k || []).forEach(carica));
  $('#barra i').style.width = L.i / L.passi.length * 100 + '%'; $('#conta').textContent = `${L.i + 1} di ${L.passi.length}`;
  esito.innerHTML = ''; esito.className = ''; PASSI[p.t](p); corpo.scrollTop = 0; corpo.focus({ preventScroll: true });
  window.claude?.hot?.snapshot?.(() => ({ vista, L }));
}

const PASSI = {
  presenta(p) {
    corpo.innerHTML = `<h2>Tocca ogni disegno e ascolta</h2><div class="q">${p.v.map(V).map(v => `<button data-k="${v.id}" aria-label="${esc(v.it)}">${disegno(v.dis)}<span class="muto">Tocca</span></button>`).join('')}</div>`;
    pulsante('Continua', avanti, false);
    $$('.q button').forEach(b => b.onclick = () => {
      const v = V(b.dataset.k); suona(v.id); b.dataset.visto = 1; b.style.borderColor = 'var(--az)';
      $('span', b).className = ''; $('span', b).innerHTML = `<b>${en(v.en)}</b>${esc(v.it)}`; b.ariaLabel = `${v.en}: ${v.it}`;
      esito.innerHTML = [legge(v) && `Si legge ${legge(v)}`, v.nota ? nota(v.nota) : '', v.uk ? `Nel Regno Unito: ${en(v.uk)}.` : ''].filter(Boolean).map(x => `<p>${x}</p>`).join('');
      if ($$('.q button').every(x => x.dataset.visto)) va.disabled = false;
    });
  },
  ascolta(p) {
    const v = V(p.v), testo = conTesto([p.v, ...p.o]);
    corpo.innerHTML = `<h2>Ascolta e scegli il disegno</h2>${barraAudio(p.v)}<div class="q q4">${mescola([p.v, ...p.o]).map(k => `<button data-k="${k}" aria-label="${esc(V(k).it || k)}">${disegno(V(k).dis)}${testo ? `<span>${esc(V(k).it)}</span>` : ''}</button>`).join('')}</div>`;
    scelta('.q button', p.v, () => [v, p.v, v.nota]); suona(p.v);
  },
  capisci(p) {
    const v = V(p.v);
    corpo.innerHTML = `<h2>Ascolta: che cosa vuol dire?</h2>${barraAudio(p.v)}<div class="o">${mescola([p.v, ...p.o]).map(k => `<button data-k="${k}">${esc(V(k).it)}</button>`).join('')}</div>`;
    scelta('.o button', p.v, () => [v, p.v, v.nota]); suona(p.v);
  },
  guarda(p) {
    const v = V(p.v);
    corpo.innerHTML = `<h2>Che cosa vedi?</h2><div class="fig">${disegno(v.dis, v.it)}</div>${conTesto([p.v]) ? `<p style="margin-top:10px;font-weight:600">${esc(v.it)}</p>` : ''}<div class="o">${mescola([p.v, ...p.o]).map(k => `<button data-k="${k}">${en(V(k).en)}</button>`).join('')}</div>`;
    scelta('.o button', p.v, () => [v, p.v, v.nota]);
  },
  suoni(p) {
    const g = p.scelto ??= p.v[Math.floor(Math.random() * 2)];
    corpo.innerHTML = `<h2>Suoni simili: quale senti?</h2>${barraAudio(g)}<div class="q">${p.v.map(V).map(v => `<button data-k="${v.id}">${disegno(v.dis)}<span><b>${en(v.en)}</b>${esc(v.it)}</span></button>`).join('')}</div>`;
    scelta('.q button', g, () => [V(g), g, p.nota], true); suona(g);
  },
  ordina(p) {
    const v = V(p.v), giuste = v.en.split(' '); let ord = mescola(giuste); if (ord.join() === giuste.join()) ord.reverse();
    corpo.innerHTML = `<h2>Ascolta e metti in ordine</h2>${barraAudio(p.v)}<div class="riga" aria-label="La tua frase"></div><div class="pezzi">${ord.map((w, i) => `<button data-i="${i}">${en(w)}</button>`).join('')}</div>`;
    const mia = [], dis = () => { $('.riga').innerHTML = mia.map((i, n) => `<button data-n="${n}">${en(ord[i])}</button>`).join(''); $$('.pezzi button').forEach((b, i) => b.disabled = mia.includes(i)); va.disabled = mia.length < giuste.length; $$('.riga button').forEach(b => b.onclick = () => { mia.splice(b.dataset.n, 1); dis(); }); };
    $$('.pezzi button').forEach(b => b.onclick = () => { mia.push(+b.dataset.i); dis(); });
    pulsante('Controlla', () => { $$('.riga button').forEach(b => b.disabled = true); giudica(mia.map(i => ord[i]).join(' ') === v.en, v, p.v, v.nota); }, false); suona(p.v);
  },
  completa(p) {
    const v = V(p.v), da = trova(v.en, p.buco), a = v.en.slice(0, da), b = v.en.slice(da + p.buco.length);
    corpo.innerHTML = `<h2>Completa la frase</h2><div class="fig">${disegno(v.dis, v.it)}</div><p class="frase">${en(a)}<input id="scrivi" lang="${ling}" aria-label="Parola mancante" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:5.5em;min-height:46px">${en(b)}</p><p class="muto">${esc(v.it)}</p>`;
    campo(x => { const a = norma(x), b = norma(p.buco), segni = a !== b && senzaSegni(a) === senzaSegni(b); giudica(a === b || segni, v, p.v, p.nota, segni ? VOCALI : ''); });
  },
  detta(p) {
    const v = V(p.v);
    corpo.innerHTML = `<h2>Scrivi quello che senti</h2>${barraAudio(p.v)}<input id="scrivi" lang="${ling}" aria-label="Frase in ${LINGUE[ling].nome}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
    campo(x => { const bene = [v.en, ...(p.accetta || [])].map(norma), mia = norma(x), d = Math.min(...bene.map(y => dist(mia, y))), segni = d && bene.some(y => senzaSegni(y) === senzaSegni(mia)); giudica(d <= 1 || segni, v, p.v, v.nota, segni ? VOCALI : d === 1 ? '<p>Quasi perfetto: controlla una lettera.</p>' : ''); }); suona(p.v);
  },
  scrivi(p) {
    const ART = ling === 'sv' ? /^(en|ett|att) / : /^(a|an|the|to) /, v = V(p.v), nudo = s => norma(s).replace(ART, ''), buone = [v.uk, ...Object.values(C.voci).filter(x => x.it === v.it).map(x => x.en)].filter(Boolean).map(nudo);
    corpo.innerHTML = `<h2>Come si dice in ${LINGUE[ling].nome}?</h2><div class="fig">${disegno(v.dis, v.it)}</div><p style="margin:14px auto 8px;font-size:20px;font-weight:600">${esc(v.it)}</p><input id="scrivi" lang="${ling}" aria-label="Parola in ${LINGUE[ling].nome}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
    campo(x => {
      const mia = nudo(x), segni = !buone.includes(mia) && buone.some(b => senzaSegni(b) === senzaSegni(mia)), g = /^(en|ett) /.exec(norma(v.en))?.[1], a = /^(en|ett) /.exec(norma(x))?.[1];
      if (ling === 'sv' && a && g && a !== g && (segni || buone.includes(mia))) return giudica(false, v, p.v, v.nota, `<p>La parola è giusta, l’articolo no: ${en(g)}.</p>`);
      giudica(buone.includes(mia) || segni || (nudo(v.en).length > 5 && dist(mia, nudo(v.en)) === 1), v, p.v, v.nota, segni ? VOCALI : '');
    });
  },
  parla(p) {
    const v = V(p.v);
    corpo.innerHTML = `<h2>Dillo ad alta voce</h2>${barraAudio(p.v)}<div class="fig">${disegno(v.dis, v.it)}</div><p class="frase">${en(v.en)}</p><p class="muto">${esc(v.it)}</p>${DET ? '<button class="sec" id="dimmi" style="margin-top:14px;width:100%">Parla: ti ascolto</button>' : ''}`;
    pulsante('L’ho detto', avanti); suona(p.v);
    if (DET) $('#dimmi').onclick = () => detta(t => { const d = dist(norma(t), norma(v.en)), ok = d <= Math.ceil(v.en.length * .15); esito.className = ok ? 'ok' : 'no'; esito.innerHTML = `<strong>${ok ? 'Si capisce bene' : 'Riprova più piano'}</strong><p>Ho sentito: ${en(t)}</p>`; pulsante('Continua', avanti); }, $('#dimmi'), 'Parla: ti ascolto');
  },
  turno(p) {
    const chi = C.persone[p.chi];
    corpo.innerHTML = `<h2>${p.j ? 'Rispondi' : `Parla con ${chi.nome}`}</h2><div class="dice">${disegno(p.chi, chi.nome)}<p>${en(p.en)}<small hidden>${esc(p.it)}</small></p></div>${barraAudio(p.k)}${p.dis === p.chi ? '' : `<div class="fig mini">${disegno(p.dis)}</div>`}<div class="o">${mescola([[p.r.en, , 1], ...p.no]).map(([t, n, g]) => `<button data-k="${g ? 'si' : 'no'}" data-n="${n || ''}">${en(t)}</button>`).join('')}</div><button class="muto" id="tra" style="min-height:44px;text-decoration:underline">Traduci la domanda</button><p class="muto">${chi.nome}, ${chi.ruolo}. ${p.j + 1} di ${p.di}</p>`;
    $('#tra').onclick = e => { $('.dice small').hidden = false; e.target.remove(); };
    scelta('.o button', 'si', b => [p.r, p.r.k, b.dataset.n]); suona(p.k);
  },
};

function scelta(sel, giusto, dati, riascolta) {
  pulsante('Scegli una risposta', null, false);
  $$(sel).forEach(b => b.onclick = () => {
    const ok = b.dataset.k === giusto;
    $$(sel).forEach(x => { if (x.dataset.k === giusto) x.classList.add('g'); x.onclick = riascolta ? () => suona(x.dataset.k) : null; });
    if (!ok) b.classList.add('x');
    giudica(ok, ...dati(b));
  });
}
function campo(fn) {
  const i = $('#scrivi'), invia = () => { if (!i.value.trim()) return; i.disabled = true; fn(i.value); };
  pulsante('Controlla', invia, false); i.oninput = () => va.disabled = !i.value.trim(); if (ling === 'sv') tasti(i, corpo);
  i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); invia(); } }; if (matchMedia('(hover:hover)').matches) i.focus();
}

// å, ä, ö a portata di dito per chi ha una tastiera italiana.
function tasti(i, dove) {
  const d = document.createElement('div'); d.className = 'tasti'; d.append(...['å', 'ä', 'ö'].map(x => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.ariaLabel = 'Inserisci ' + x; b.onpointerdown = e => e.preventDefault(); b.onclick = () => { if (i.disabled) return; const p = i.selectionStart ?? i.value.length; i.setRangeText(x, p, i.selectionEnd ?? p, 'end'); i.dispatchEvent(new Event('input')); i.focus(); }; return b; }));
  dove.append(d);
}

function fine() {
  const z = C.lezioni.find(x => x.id === L.id), sbagliate = Object.keys(L.err).filter(k => C.voci[k]);
  if (z) { z.parole.forEach(k => { if (!P.carte[k] || L.err[k]) P.carte[k] = { s: 0, d: giorno(1), t: Date.now() }; }); P.lez[z.id] = { n: (P.lez[z.id]?.n || 0) + 1, d: giorno(), t: Date.now() }; salva(); }
  $('#barra i').style.width = '100%'; $('#conta').textContent = 'Fine'; esito.innerHTML = '';
  const pross = C.lezioni.find(x => !P.lez[x.id]), resto = z ? 0 : scadute().length, unita = z && C.lezioni.filter(x => x.u === z.u).every(x => P.lez[x.id]) && C.unita.find(u => u.n === z.u);
  corpo.innerHTML = `<div class="fine"><h2>${z ? 'Lezione finita' : 'Ripasso finito'}</h2><p class="num">${z ? esc(z.saiFare) + ' ' : ''}${L.bene} risposte giuste su ${L.tot} al primo tentativo.</p>${unita ? `<p class="num"><b>Hai finito l’unità ${unita.n}: ${esc(unita.titolo)}.</b></p>` : ''}${sbagliate.length ? `<h3>Da risentire</h3><ul class="righe">${sbagliate.map(k => riga(V(k))).join('')}</ul>` : '<p>Nessun errore da rivedere.</p>'}${z ? '<p class="muto">Le parole di oggi tornano nel ripasso domani.</p>' : ''}${pross || resto ? '<button class="sec" id="torna">Torna al corso</button>' : ''}</div>`;
  if (resto) { pulsante(`Ripassa ancora ${parole(Math.min(12, resto))}`, () => ripasso()); $('#torna').onclick = chiudi; }
  else if (pross) { pulsante(`${z ? 'Lezione successiva' : 'Continua il corso'}: ${pross.num} ${pross.titolo}`, () => lezione(pross.id)); $('#torna').onclick = chiudi; } else pulsante('Torna al corso', chiudi);
  window.claude?.hot?.snapshot?.(() => ({ vista }));
}

// ---------- dettatura (solo dove il browser la offre)
let smetti = null;
function detta(fatto, tasto, etichetta) {
  if (smetti) { DET.stop?.(); return; }
  let testo = ''; tasto.textContent = 'Ti ascolto… tocca per finire';
  const via = [DET.onFinal(({ text }) => { testo += ' ' + text; }), DET.onState(({ state }) => { if (state === 'idle' && smetti) { smetti(); if (testo.trim()) fatto(testo.trim()); } })];
  smetti = () => { smetti = null; tasto.textContent = etichetta; via.forEach(f => typeof f === 'function' && f()); };
  Promise.resolve(DET.start()).catch(e => { smetti?.(); if (e?.code === 'not_granted') { DET = null; tasto.hidden = true; } });
}

// ---------- dialoghi con l'IA
let S = null;
const regole = s => `You are role-playing inside ${ling === 'sv' ? 'a Swedish' : 'an English'} course for an Italian civil engineer at level A1-A2.
${s.istruzioni}
Rules: stay in character. Write only in ${LINGUE[ling].inglese}${ling === 'sv' ? ', everyday Swedish as spoken on a building site in Sweden, saying du' : ''}. Use one or two very short sentences (at most 12 words each), ${ling === 'sv' ? 'mostly the present tense' : 'simple present or present continuous'}, metric units. Ask exactly one question per turn. Never correct the engineer and never explain grammar: corrections come later. If the engineer writes in Italian, give the ${LINGUE[ling].inglese} word and continue. Useful words the engineer has studied: ${[...new Set([...C.lezioni.slice(0, 5), ...C.lezioni.filter(z => P.lez[z.id]).slice(-8)].flatMap(z => z.parole))].map(k => V(k).en).join(', ')}. Reply with your line only, plain text, no stage directions.
Start now.`;
function leggiVoce(testo, chi) { const v = { tom: 'rounded', emma: 'glassy', kate: 'airy', sam: 'buttery', anna: 'airy', david: 'buttery', julia: 'glassy' }[chi]; voce.pause(); if (TTS) return TTS.speak(testo, { voice: v, rate: .88, language: ling }).catch(() => {}); if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(testo); u.lang = LINGUE[ling].locale; u.rate = .88; speechSynthesis.speak(u); } }
function bolla(ruolo, testo) {
  const d = document.createElement('div'); d.className = 'b' + (ruolo === 'user' ? ' io' : ''); const t = document.createElement('span'); t.lang = ling; t.translate = false; t.textContent = testo; d.append(t);
  if (ruolo !== 'user' && (TTS || window.speechSynthesis)) { const b = document.createElement('button'); b.className = 'suona'; b.innerHTML = ICO; b.ariaLabel = 'Ascolta la risposta'; b.onclick = () => leggiVoce(t.textContent, S.s.chi); d.append(b); }
  $('#bolle').append(d); d.scrollIntoView({ block: 'nearest' }); return t;
}
function apriScena(id) {
  const s = C.scene.find(x => x.id === id), chi = C.persone[s.chi]; S = { s, m: [{ role: 'user', content: regole(s) }, { role: 'assistant', content: s.inizio }], occupato: false };
  $('#scelta').hidden = true; $('#chat').hidden = false; $('#capo').innerHTML = `${disegno(s.chi)}<div><h3>${esc(s.titolo)}</h3><span class="muto">${chi.nome}, ${chi.ruolo}</span></div>`;
  $('#bolle').textContent = ''; $('#corr').textContent = ''; $('#correggi').hidden = true; $('#manda').hidden = false; $('#aiuto').hidden = !!DET; $('#mic').hidden = !DET; bolla('assistant', s.inizio); scrollTo(0, 0);
}
const guasto = e => ({ not_granted: 'Non hai autorizzato l’uso dell’IA in questa pagina. Ricaricala per scegliere di nuovo.', rate_limited: 'Troppe richieste in poco tempo. Riprova tra un minuto.' })[e?.code] || 'La risposta non è arrivata. Controlla la connessione e invia di nuovo.';
async function invia(testo) {
  if (!testo.trim() || S.occupato) return; const q = S; q.occupato = true; $('#corr').textContent = '';
  q.m.push({ role: 'user', content: testo.trim() }); bolla('user', testo.trim()); $('#msg').value = ''; const t = bolla('assistant', '…');
  try { const r = await IA(q.m, { modelTier: 'default', cache: false, onText: ({ text }) => { if (S === q) t.textContent = text; } }); q.m.push({ role: 'assistant', content: r.text }); t.textContent = r.text; if (q.m.filter(x => x.role === 'user').length > 2) $('#correggi').hidden = false; }
  catch (e) { q.m.pop(); t.parentElement.remove(); $('#bolle').lastElementChild?.remove(); $('#msg').value = testo; $('#corr').textContent = guasto(e); }
  q.occupato = false;
}
async function correggi() {
  const q = S, b = $('#correggi'); if (q.occupato) return; q.occupato = true; b.disabled = true; b.textContent = 'Leggo le tue frasi…';
  const righe = q.m.slice(1).map(x => (x.role === 'user' ? 'ENGINEER: ' : 'COLLEAGUE: ') + x.content).join('\n');
  try {
    const r = await IA.json(`You teach ${LINGUE[ling].inglese} to an Italian civil engineer (A1-A2). Judge only the ENGINEER lines in this chat. Ignore capital letters and punctuation. Pick at most 3 corrections, the most useful at work; if there are no mistakes return an empty list, never invent one.\nReturn JSON only: {"bravo": "one short sentence in Italian about something done well", "correzioni": [{"detto": "the engineer's words", "meglio": "correct ${LINGUE[ling].inglese}", "perche": "one short sentence in Italian"}]}\n\n${righe}`, { modelTier: 'default', cache: false });
    const c = $('#corr'); c.textContent = ''; const add = (tag, testo, dove = c, lingua) => { const e = document.createElement(tag); e.textContent = testo; if (lingua) { e.lang = ling; e.translate = false; } dove.append(e); return e; };
    add('h3', 'Com’è andata'); add('p', r?.bravo || ''); const lista = Array.isArray(r?.correzioni) ? r.correzioni.slice(0, 3) : [];
    if (!lista.length) add('p', 'Nessuna correzione importante.');
    lista.forEach(x => { const d = add('div', ''); add('s', x.detto, d, 1); d.append(document.createElement('br')); add('b', x.meglio, d, 1); add('p', x.perche, d); });
    c.scrollIntoView({ block: 'start' });
  } catch (e) { $('#corr').textContent = guasto(e); }
  q.occupato = false; b.disabled = false; b.textContent = 'Finisci e correggi';
}

// ---------- avvio
addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) suona(b.dataset.s, !!b.dataset.lento); });
addEventListener('keydown', e => { if (e.key === 'Escape' && L) chiudi(); });
$$('#unita .d').forEach(d => d.innerHTML = disegno(d.dataset.d));
const corsi = {};
// Carica il corso della lingua scelta e ridisegna tutto ciò che ne dipende.
async function imposta(l) {
  const X = LINGUE[l], c = corsi[l] ??= await fetch(X.file).then(r => { if (!r.ok) throw 0; return r.json(); }).then(prepara).catch(() => null);
  if (!c) { $('#stato').textContent = 'Non riesco a caricare il corso. Controlla la connessione e ricarica la pagina.'; if (!C) $('#continua').disabled = true; return false; }
  C = c; ling = l; S = null; aperta = 0; voce.pause(); turnoAudio++;
  $$('#lingue button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lingua === l));
  $$('[data-testo]').forEach(x => { x.textContent = x.dataset.testo.replace(/\{(\w+)\}/g, (_, k) => k === 'parole' ? new Set(C.lezioni.flatMap(z => z.parole).map(k => V(k).en)).size : X[k]); });
  $('#msg').lang = l; $('#msg').placeholder = `Scrivi in ${X.nome}`; $('#msg').ariaLabel = `Il tuo messaggio in ${X.nome}`; $('#cerca').placeholder = `trave, ${X.prova}, scavo…`; $('#cerca').value = '';
  $('#tasti').textContent = ''; if (l === 'sv') tasti($('#msg'), $('#tasti'));
  $$('#tav .el').forEach(g => { const v = V(C.tavola?.[g.dataset.v] || g.dataset.v); g.dataset.k = v.id; g.classList.remove('on'); $('text', g).textContent = v.en.replace(/^(an?|en|ett) /, ''); $('text', g).setAttribute('lang', l); });
  $('#dice').innerHTML = '<b>Tocca una parte</b>del disegno e ascolta il nome.';
  $$('#unita details').forEach(d => { d.open = false; $('ol', d).textContent = ''; });
  $('#quale').innerHTML = C.unita.map(u => `<option value="${u.n}">Unità ${u.n}: ${esc(u.titolo)}</option>`).join(''); $('#quale').value = C.lezioni.find(z => !P.lez[z.id])?.u || 1; glossario();
  $('#vaguida').hidden = !c.guida; if (!c.guida && vista === 'pronuncia') location.hash = '#corso';
  $('#regole').innerHTML = !c.guida ? '' : `<p class="muto">${esc(c.guida.fine).replace(/\*(.+?)\*/g, '<i lang="sv" translate="no">$1</i>')}</p>` + c.guida.regole.map(([l, t, es]) => `<div class="reg"><h3>${/^[A-Z]/.test(l) ? esc(l) : en(l)}</h3><p>${esc(t).replace(/\*(.+?)\*/g, '<i lang="sv" translate="no">$1</i>')}</p><div class="es">${es.map(V).map(v => `<button data-s="${v.id}" aria-label="Ascolta: ${esc(v.en)}, ${esc(v.it)}">${ICO}<b>${en(v.en)}</b>${legge(v) || `<span>${esc(v.it)}</span>`}</button>`).join('')}</div></div>`).join('');
  $('#chat').hidden = true; $('#scelta').hidden = false;
  $('#scene').innerHTML = C.scene.map(s => `<button data-id="${s.id}" ${IA ? '' : 'disabled'}>${disegno(s.chi)}<span><h3>${esc(s.titolo)}</h3><span class="muto">${esc(s.sotto)}</span></span></button>`).join('');
  return true;
}
async function avvia(prima) {
  const scelta = P.scelte.lingua?.v; if (!await imposta(LINGUE[scelta] ? scelta : 'en')) return;
  const tocca = g => { $$('#tav .el').forEach(x => x.classList.toggle('on', x === g)); const v = V(g.dataset.k); suona(v.id); $('#dice').innerHTML = `<b>${en(v.en)}</b>${esc(v.it)} ${legge(v)}`; };
  $$('#tav .el').forEach(g => { g.onclick = () => tocca(g); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocca(g); } }; });
  $$('#lingue button').forEach(b => b.onclick = async () => { if (b.dataset.lingua === ling || !await imposta(b.dataset.lingua)) return; P.scelte.lingua = { v: ling, t: Date.now() }; salva(); stato(); });
  $('#continua').onclick = e => lezione(e.target.dataset.l); $('#vairip').onclick = () => ripasso(); $('#chiudi').onclick = chiudi;
  $('#unita').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) lezione(b.dataset.l); });
  $$('#unita details').forEach(d => d.addEventListener('toggle', () => { if (d.open) apriUnita(d); }));
  $('#ripVia').onclick = () => carte().length ? ripasso(!scadute().length) : lezione(C.lezioni[0].id);
  $('#cerca').oninput = $('#quale').onchange = glossario;
  $('#scene').onclick = e => { const b = e.target.closest('[data-id]'); if (b) apriScena(b.dataset.id); };
  $('#lascia').onclick = () => { S = null; $('#chat').hidden = true; $('#scelta').hidden = false; };
  $('#manda').onsubmit = e => { e.preventDefault(); invia($('#msg').value); }; $('#correggi').onclick = correggi; $('#mic').onclick = () => detta(t => { $('#msg').value = t; $('#msg').focus(); }, $('#mic'), 'Parla');
  mostra(location.hash.slice(1) || prima?.vista || 'corso');
  if (prima?.L && [].concat(prima.L.passi?.[0]?.v || []).every(k => C.voci[k])) { L = prima.L; blocca(true); passo(); }
  collega();
  usa('dictation').then(d => { DET = d; }); usa('tts').then(t => { TTS = t; });
  usa('sample').then(s => { IA = s; $('#noIA').hidden = !!s; $$('#scene button').forEach(b => b.disabled = !s); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(avvia) : avvia(window.claude?.hot?.data);
}
