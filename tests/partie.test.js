// node tests/partie.test.js [scénario…]  — chaque scénario est une partie complète simulée, un processus par cell
const { relais, site, Cell, dors, jusqua, jouer, etatHote } = require('./banc.js'), assert = require('assert');
const NOMS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Écho', 'Foxtrot', 'Golf', 'Hôtel', 'India', 'Juliette'];
const gang = async (n, url, ports) => { const c = NOMS.slice(0, n).map(x => new Cell(x, url, ports)); await Promise.all(c.map(x => x.pret)); const code = await c[0].creer(); await Promise.all(c.slice(1).map(x => x.joindre(code))); await jusqua(() => c[0].voit(n + ' joueurs')); return [c, code]; };
const partir = async (x, n = 4) => { await x.tap('h_long', n); await x.tap('h_partir'); };
const telePrete = async (url, r, n) => { const T = new Cell('Télé', url, r.ports); await T.pret; await T.tap('f_tele'); await jusqua(() => T.voit('Fais embarquer')); return T; };
const nomIm = H => H.pl.find(p => p.id === H.im).n, mot = H => H.mots[H.qn - 1].m;
// Le mot entier seulement : « spa » est aussi dans <span>, et « ex » peut tomber dans une enveloppe scellée.
const contient = (x, m) => new RegExp('(?<![\\p{L}\\p{N}])' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'iu').test(x.replace(/<[^>]*>/g, ' ').replace(/[A-Za-z0-9+/=]{40,}/g, ' '));
const memoireDe = c => c.js(`JSON.stringify(localStorage)+JSON.stringify(sessionStorage)`);
// Rien de ce qui passe par les relais contient le mot en clair avant la fin de la ronde.
const fuiteReseau = (r, depuis, m) => r.vus.slice(depuis).filter(x => { const o = JSON.parse(x); return !(o.p?.s && ['points', 'fin'].includes(o.p.s.ph)) && contient(x, m); });
// Rien, dans ce qui passe par les relais avant le dévoilement, distingue l'imposteur : enveloppes de même taille, aucun champ de plus.
function fuiteForme(r, depuis) { for (const x of r.vus.slice(depuis)) { const s = JSON.parse(x).p?.s; if (!s || !['indices', 'vote'].includes(s.ph)) continue; const l = new Set(Object.values(s.env || {}).map(e => e.length)); assert(l.size <= 1, 'enveloppes de tailles différentes'); for (const k of ['im', 'mot', 'dm', 'fois', 'dep']) assert(!(k in s), k + ' envoyé trop tôt'); } }
// Lit vraiment le code QR affiché (dépendance de test : jsqr).
async function lireQR(c) {
  const svg = await c.js(`document.querySelector('#n-qr svg')?.outerHTML||''`); assert(svg, 'pas de code QR');
  const n = +/viewBox="0 0 (\d+)/.exec(svg)[1], m = 16, w = n + 2 * m, d = new Uint8ClampedArray(w * w * 4).fill(255);
  for (const [, x, y, l, h] of svg.matchAll(/M(\d+),(\d+)l(\d+),0 0,(\d+)/g)) for (let j = +y; j < +y + +h; j++) for (let i = +x; i < +x + +l; i++) d.fill(0, ((j + m) * w + i + m) * 4, ((j + m) * w + i + m) * 4 + 3);
  return require('jsqr')(d, w, w)?.data;
}

const S = {
async complete(url, r) {  // 4 joueurs, 4 mots : fuites cherchées partout, les quatre fins possibles, pointage vérifié, puis on rejoue
  const [c] = await gang(4, url, r.ports); await partir(c[0]); let depuis = 0; const fins = [], total = {};
  // ronde 1 : démasqué, raté; 2 : démasqué, deviné; 3 : tout le monde se trompe; 4 : égalité
  const n = await jouer(c[0], c, {
    pendant: async (i, H) => {
      depuis = r.vus.length; await dors(300);
      for (const x of c) {
        const im = x.nom === nomIm(H); assert(!contient(await x.texte(), mot(H)) && !(await x.voit('T’es l’imposteur')), 'billet ouvert d’avance'); await x.tap('voir');
        assert.equal(await x.voit('T’es l’imposteur!'), im, x.nom); assert.equal(await x.js(`document.querySelector('.b-mot').textContent`), im ? 'T’es l’imposteur!' : mot(H));
        assert.equal(await x.js(`document.querySelector('.b-billet').className+document.querySelector('.b-billet').children.length`), 'b-billet3');
        if (im && x !== c[0]) assert(!contient(await memoireDe(x), mot(H)), 'le mot est dans la mémoire du cell de l’imposteur');
        if (!im && x !== c[0]) { const e = await x.js(`JSON.stringify(localStorage)`); assert(!/"im"|imposteur/.test(e)); }
        await x.tap('voir');
      }
    },
    auVote: async (i, H) => { for (const x of c) { assert.equal(await x.js(`document.querySelectorAll('[data-a=voter]').length`), 3); assert(!(await x.voit('C’était'))); } assert.deepEqual(fuiteReseau(r, depuis, mot(H)), [], 'le mot passe en clair'); fuiteForme(r, depuis); },
    vote: (x, i, H) => { const im = nomIm(H), autres = c.map(y => y.nom).filter(y => y !== im && y !== x.nom); if (x.nom === im) return i === 4 ? c.map(y => y.nom).filter(y => y !== im)[0] : autres[0]; if (i < 3) return im; if (i === 3) return autres[0]; const g = c.map(y => y.nom).filter(y => y !== im); return x.nom === g[0] || x.nom === g[1] ? im : g[0]; },
    essai: (i, H) => i === 2 ? 'une ' + mot(H).toUpperCase() : 'la dinde',
    apres: async (i, H) => {
      const im = nomIm(H), k = [1, 1, 2, 3][i - 1]; fins.push(H.bons.at(-1).q);
      for (const p of H.pl) { const v = i === 1 ? (p.n === im ? 0 : 1500) : i === 2 ? 1000 : i === 3 ? (p.n === im ? 1500 : 0) : p.n === im ? 500 : [0, 1].includes(c.map(y => y.nom).filter(y => y !== im).indexOf(p.n)) ? 1000 : 0; assert.equal(p.d, v * k, `ronde ${i}, ${p.n}`); total[p.n] = (total[p.n] || 0) + p.d; assert.equal(p.s, total[p.n]); }
      for (const x of c) await jusqua(() => x.voit('Le mot, c’était' + mot(H)), 5000); if (i === 4) assert(await c[1].voit('Égalité des votes'));
    }
  });
  assert.equal(n, 4); assert.deepEqual(fins, ['gang', 'devine', 'sauve', 'sauve']); await Promise.all(c.map(x => jusqua(() => x.voit('Les mots de la partie'), 5000)));
  const g = await Promise.all(c.map(x => x.js(`document.querySelector('.b-grandnom').textContent`))); assert(g.every(x => x === g[0])); const H = await etatHote(c[0]);
  await c[0].tap('h_encore'); await jusqua(() => c[1].voit('T’es dedans')); await partir(c[0]); await jusqua(() => c[2].voit('Mot 1 de 4')); const H2 = await etatHote(c[0]); assert(H2.pl.every(p => p.s === 0)); assert(!H2.mots.some(a => H.mots.some(b => a.m === b.m)), 'nouveaux mots');
  return `${g[0]} Aucun mot ni imposteur dans ${r.vus.length} messages`;
},
async refus(url, r) {     // le mot secret donné comme indice : refusé, et seul celui qui l'a écrit le sait
  const [c] = await gang(4, url, r.ports); await partir(c[0]); const fait = new Set(); let H = await etatHote(c[0]);
  while (H.ph === 'indices') {
    const p = H.pl.find(p => p.id === H.tour), x = c.find(x => x.nom === p.n), im = p.id === H.im; await jusqua(() => x.a('#f-rep')); for (const y of c) if (y !== x) await jusqua(() => y.voit('C’est à ' + p.n)); const avant = await Promise.all(c.filter(y => y !== x).map(y => y.html().then(h => h.replace(/style="[^"]*"|Il reste \d+ s/g, ''))));
    const m = r.vus.length; await x.ecrire(mot(H)); await dors(900); assert(await x.voit('trop proche'), 'pas refusé pour ' + (im ? 'l’imposteur' : 'un joueur')); assert(await x.a('#f-rep')); assert.equal(await x.js(`document.querySelector('#n-rep').value`), mot(H), 'on garde ce qui était écrit');
    const apres = await Promise.all(c.filter(y => y !== x).map(y => y.html().then(h => h.replace(/style="[^"]*"|Il reste \d+ s/g, '')))); apres.forEach((h, i) => { if (h !== avant[i]) { let k = 0; while (h[k] === avant[i][k]) k++; assert.fail('les autres voient quelque chose : « ' + avant[i].slice(k - 60, k + 120) + ' » devient « ' + h.slice(k - 60, k + 120) + ' »'); } }); assert.deepEqual(fuiteReseau(r, m, mot(H)), [], 'le mot passe en clair'); fuiteForme(r, m);
    if (fait.size) { const deja = H.rep[[...fait][0]]; await x.ecrire(deja); assert(await x.voit('déjà donné')); }
    await x.ecrire('indice ' + p.n); fait.add(p.id); await jusqua(async () => (H = await etatHote(c[0])).tour !== p.id); assert.equal(H.rep[p.id], 'indice ' + p.n);
  }
  return 'refusé pour l’imposteur aussi, en secret';
},
async modes(url, r) {     // mêmes quatre choix que Menteries et Niaiseries, code QR, 4 joueurs exigés, P'tits tannants
  const c = new Cell('Un', url, r.ports); await c.pret;
  assert.deepEqual(await c.js(`[...document.querySelectorAll('.b-pile [data-a]')].map(b=>b.textContent)`), ['Jouer sur un seul téléphone', 'Créer une partie (écran télé)', 'Créer une partie, tout le monde sur son cell', 'Rejoindre avec un code']);
  const code = await c.creer(), lu = await lireQR(c); assert.equal(lu, url + '?c=' + code); const g = [c];
  for (const n of ['Deux', 'Trois', 'Quatre']) { assert(await c.js(`document.querySelector('[data-a=h_partir]').disabled`)); const d = new Cell(n, lu, r.ports); await d.pret; assert.equal(await d.js(`document.querySelector('#n-code').value`), code); await d.remplir({ 'n-nom': n }, 'f-joindre'); g.push(d); await jusqua(() => c.voit(g.length + ' joueurs')); }
  await c.tap('h_cat', 'k'); await jusqua(() => g[1].voit('P’tits tannants')); await partir(c); assert.equal(await jouer(c, g), 4); const H = await etatHote(c); assert(H.mots.every(p => p.c !== 'a'), 'mot pour adultes chez les enfants'); return 'par code QR, P’tits tannants';
},
async tele(url, r) {      // l'écran télé montre jamais le mot ni l'imposteur; rechargé pendant les indices et pendant le vote; puis même gang
  let T = await telePrete(url, r); const lu = await lireQR(T), c = NOMS.slice(0, 5).map(n => new Cell(n, lu, r.ports)); for (const x of c) { await x.pret; await x.remplir({ 'n-nom': x.nom }, 'f-joindre'); } await jusqua(() => T.voit('5 joueurs'));
  for (const partie of [1, 2]) {
    await partir(T); const tient = { voit: x => T.voit(x), tap: (...a) => T.tap(...a), js: x => T.js(x), texte: () => T.texte() };
    const propre = async (H, ou) => { const h = await T.html(); assert(!contient(h, mot(H)) && !/T’es l’imposteur|data-a="voir"|data-a="voter"|n-rep/.test(h), 'la télé en dit trop, ' + ou); };
    const n = await jouer(tient, c, { pendant: async (i, H) => { await propre(H, 'indices'); if (i === 2 && partie === 1) { T = await T.recharge(); await jusqua(() => T.voit('C’est à '), 9000, 'télé rechargée'); await dors(1500); } }, auVote: async (i, H) => { await propre(H, 'vote'); assert.equal(await T.js(`document.querySelectorAll('.b-feuille b').length`), 5); if (i === 3 && partie === 1) { T = await T.recharge(); await jusqua(() => T.voit('votez sur vos cells'), 9000, 'télé rechargée au vote'); await dors(1500); } } });
    assert.equal(n, 4); assert.equal((await etatHote(T)).pl.length, 5); if (partie === 1) { await T.tap('h_encore'); await jusqua(() => c[4].voit('T’es dedans')); }
  }
  await T.tap('sur'); await T.tap('quitter'); await jusqua(() => c[0].voit('a fermé la partie')); assert(await T.voit('Jouer sur un seul téléphone')); return '5 joueurs, deux parties, deux rechargements';
},
async unseul(url, r) {    // un seul cell : le mot apparaît seulement entre « C'est moi » et l'envoi, même après un rechargement
  let c = new Cell('Solo', url, r.ports); await c.pret; await c.tap('f_un'); await c.remplir({ 'n-j0': 'Aa', 'n-j1': 'Bb', 'n-j2': 'aa' }, 'f-noms'); assert(await c.voit('au moins 4')); await c.remplir({ 'n-j3': 'Dd' }, 'f-noms'); assert(await c.voit('même nom')); await c.remplir({ 'n-j2': 'Cc' }); await c.tap('ajouter'); await c.remplir({ 'n-j4': 'Ee' }); await c.tap('long_un', 4); await c.js(`document.querySelector('#f-noms').requestSubmit()`);
  const L = () => c.js(`JSON.parse(localStorage.getItem('supercheries-un')).v`), cache = async (l, ou) => { const h = await c.html(); assert(!contient(h, l.mots[l.i].m) && !h.includes('T’es l’imposteur'), 'mot visible, ' + ou); };
  let deviné = 0; for (const partie of [1, 2]) for (let i = 1; i <= 4; i++) {
    let l = await L(); assert.equal(l.i, i - 1); assert(await c.voit(`Mot ${i} de 4`));
    for (let k = 0; k < 5; k++) {
      l = await L(); const q = l.ordre[k], im = q === l.im, m = l.mots[l.i].m; assert(await c.voit(l.pl[q].n)); await cache(l, 'passe'); await c.tap('un_moi');
      assert.equal(await c.js(`document.querySelector('.b-mot').textContent`), im ? 'T’es l’imposteur!' : m); assert.equal(await c.js(`document.querySelector('#n-rep').value`), ''); assert.equal(await c.js(`document.querySelectorAll('.b-feuille li').length`), k);
      if (k === 1) { c = await c.recharge(); assert(await c.voit('Passe le cell à'), 'rechargé sur le mot!'); await cache(l, 'rechargé'); await c.tap('un_moi'); }
      if (k === 2) { await c.ecrire(m); assert(await c.voit('trop proche')); }
      await c.ecrire('rép ' + l.pl[q].n + i);
    }
    await cache(l, 'table'); await c.tap('un_voter'); for (let k = 0; k < 5; k++) { await cache(l, 'vote'); await c.tap('un_moi'); assert.equal(await c.js(`document.querySelectorAll('[data-a=voter]').length`), 4); if (k === 3) { c = await c.recharge(); assert(await c.voit('Passe le cell à')); await c.tap('un_moi'); } const q = l.ordre[k], v = q === l.im ? l.pl.find((p, x) => x !== q).n : i % 2 ? l.pl[l.im].n : l.pl.find((p, x) => x !== q && x !== l.im).n; await c.voter(v); }
    assert(await c.voit('Les accusations')); await cache(l, 'votes'); await c.tap('un_suite'); assert(await c.voit('L’imposteur, c’était')); await c.tap('un_suite'); if (i % 2) { await cache(l, 'chance'); if (i === 3) deviné++; await c.deviner(i === 3 ? l.mots[l.i].m : 'la dinde'); }
    assert(await c.voit('Le mot, c’était' + l.mots[l.i].m)); await c.tap('un_mot'); if (i === 4) { assert(await c.voit('Les mots de la partie')); if (partie === 1) await c.tap('un_encore'); else { await c.tap('folleries'); assert.equal(await c.js(`localStorage.getItem('supercheries-un')`), null); } } else assert(!(await c.voit('Retour à Folleries')), 'bouton en pleine partie');
  }
  return 'deux parties à 5, rechargée sur le mot et sur le vote';
},
async rejouer(url, r) {   // les cases sont toujours vides : même gang, nouveau code, et vieille mémoire au même code
  const [c] = await gang(4, url, r.ports), vide = async (i, H) => { for (const x of c) await jusqua(async () => (await x.voit(`Mot ${i} de`))); }, indice = async () => ''; void indice;
  const partie = async ou => { await partir(c[0]); let H = await etatHote(c[0]); for (let i = 1; i <= 4; i++) { await jusqua(async () => (H = await etatHote(c[0])).qn === i && H.ph === 'indices'); await vide(i);
    while (H.ph === 'indices') { const p = H.pl.find(p => p.id === H.tour), x = c.find(x => x.nom === p.n); await jusqua(() => x.a('#f-rep')); assert.equal(await x.js(`document.querySelector('#n-rep').value`), '', ou + ' : case pas vide'); await x.ecrire(x.nom + ou + i); await jusqua(async () => (H = await etatHote(c[0])).tour !== p.id); }
    for (const x of c) { await jusqua(() => x.a('[data-a=voter]')); assert(!(await x.a('.b-suspect.b-sel')), 'ancien vote encore là'); await x.voter(); } await jusqua(async () => (H = await etatHote(c[0])).ph === 'devoile', 9000);
    while (H.ph !== 'points') { if (H.ph === 'chance') { const x = c.find(x => x.nom === nomIm(H)); if (await x.a('#f-chance')) assert.equal(await x.js(`document.querySelector('#n-rep').value`), '', 'ancien mot tenté encore là'); } await c[0].tap('h_passer').catch(() => {}); await dors(100); H = await etatHote(c[0]); } await c[0].tap('h_passer'); } await jusqua(() => c[1].voit('Les mots de la partie')); };
  await partie('p1'); c[1] = await c[1].recharge(); await jusqua(() => c[1].voit('Les mots de la partie')); await c[0].tap('h_encore'); await jusqua(() => c[1].voit('T’es dedans')); await partie('p2');
  await c[0].tap('sur'); await c[0].tap('quitter'); await jusqua(() => c[1].voit('a fermé la partie')); const code = await c[0].creer(); for (const x of c.slice(1)) { await jusqua(() => x.a('[data-a=accueil]')); await x.tap('accueil'); await x.joindre(code); } await jusqua(() => c[0].voit('4 joueurs')); await partie('p3');
  return 'trois parties de suite, cases toujours vides';
},
async retours(url, r) {   // rechargements, changement de cell, nom pris, retardataire, hôte rechargé, fermeture
  let [c, code] = await gang(4, url, r.ports); const faux = new Cell('bravo', url, r.ports); await faux.joindre(code); await jusqua(() => faux.voit('Quelqu’un s’appelle déjà')); faux.tue();
  await partir(c[0]); let H = await etatHote(c[0]); const de = id => c.findIndex(x => x.nom === H.pl.find(p => p.id === id).n), im0 = H.im, m0 = mot(H);
  if (de(H.tour) === 0) { await jusqua(() => c[0].a('#f-rep')); await c[0].ecrire('indice hôte'); await dors(300); H = await etatHote(c[0]); }
  let q = de(H.tour); await jusqua(() => c[q].a('#f-rep')); await c[q].remplir({ 'n-rep': 'mon brouillon' }); await dors(300); c[q] = await c[q].recharge(); await jusqua(() => c[q].js(`document.querySelector('#n-rep')?.value==='mon brouillon'`), 9000, 'brouillon gardé'); await c[q].tap('voir'); await jusqua(async () => (await c[q].voit(H.pl.find(p => p.n === c[q].nom).id === im0 ? 'T’es l’imposteur' : m0)), 5000, 'même mot après rechargement');
  await c[q].ecrire('mon brouillon'); await jusqua(async () => (H = await etatHote(c[0])).rep[H.pl.find(p => p.n === c[q].nom).id]); c[q] = await c[q].recharge(); await jusqua(() => c[q].voit('mon brouillon'), 9000);
  // même personne, autre cell : elle retrouve son rôle avec de nouvelles clés
  const z = [1, 2, 3].find(i => i !== q); c[z].tue(); const autre = new Cell(c[z].nom, url, r.ports); await dors(800); await autre.joindre(code); await jusqua(() => autre.a('.b-billet'), 40000, 'autre cell'); await autre.tap('voir'); H = await etatHote(c[0]); await jusqua(() => autre.voit(H.pl.find(p => p.n === c[z].nom).id === im0 ? 'T’es l’imposteur' : m0), 6000, 'même rôle sur un autre cell'); c[z] = autre; assert.equal(H.pl.length, 4);
  H = await etatHote(c[0]); const ou = H.ph + H.tour; c[0] = await c[0].recharge(); await jusqua(() => c[0].a('.b-billet'), 12000, 'hôte rechargé'); await dors(3000); H = await etatHote(c[0]); assert.equal(H.ph + H.tour, ou, 'l’hôte rechargé a sauté des tours'); assert.equal(H.pl.filter(p => p.g).length, 0); assert.equal(H.im, im0); assert.equal(H.rep[H.pl.find(p => p.n === c[q].nom).id], 'mon brouillon');
  const tard = new Cell('Zoulou', url, r.ports); await tard.joindre(code); await jusqua(() => tard.voit('prochain mot')); assert(!(await tard.a('.b-billet'))); await dors(1200);
  while ((await etatHote(c[0])).ph !== 'points') { await c[0].tap('h_passer').catch(() => {}); await dors(200); } await c[0].tap('h_passer'); await jusqua(() => tard.a('.b-billet'), 9000, 'le retardataire embarque'); assert.equal((await etatHote(c[0])).ordre.length, 5);
  await c[0].tap('sur'); await c[0].tap('quitter'); await jusqua(() => tard.voit('a fermé la partie')); return 'brouillon, rôle, clés et retardataire';
},
async six(url, r) {       // partie à 6 : les cells tombent un à la fois, puis l'hôte
  const [c] = await gang(6, url, r.ports), notes = [], etat = () => etatHote(c[0]), par = (H, id) => c.find(x => x.nom === H.pl.find(p => p.id === id).n), la = async nom => { const p = (await etat()).pl.find(p => p.n === nom); return p && !p.g; };
  await partir(c[0]); let H = await etat(); const donne = async () => { const x = par(H, H.tour), t = H.tour; await jusqua(() => x.a('#f-rep')); await x.ecrire('indice de ' + x.nom); await jusqua(async () => (H = await etat()).tour !== t, 9000, 'indice de ' + x.nom); return x; };
  // 1. celui dont c'est le tour part 18 s : le temps arrête, son tour l'attend
  while (par(H, H.tour) === c[0]) await donne(); let x = par(H, H.tour); await jusqua(() => x.a('#f-rep')); await x.remplir({ 'n-rep': 'indice commencé' }); await dors(300); const t0 = (await etat()).t; await x.veille(r, 18000); await jusqua(() => x.a('#f-rep'), 15000); H = await etat(); assert.equal(par(H, H.tour), x, 'son tour a sauté'); assert(t0 - H.t < 6, 'le temps a coulé : ' + (t0 - H.t)); assert.equal(await x.js(`document.querySelector('#n-rep').value`), 'indice commencé'); await donne(); notes.push('parti 18 s à son tour : attendu');
  // 2. un autre part 50 s à son tour : sauté après 30 s, repris à la fin quand il revient
  while (par(H, H.tour) === c[0]) await donne(); x = par(H, H.tour); const saute = H.tour, dort = x.veille(r, 50000); await jusqua(async () => (H = await etat()).tour !== saute, 45000, 'la partie continue sans lui'); assert(!(await la(x.nom)));
  while (H.ph === 'indices' && H.ordre.filter(id => !H.rep[id] && id !== saute).length > 1) await donne(); await dort; const d = Date.now(); await jusqua(() => la(x.nom), 15000, x.nom + ' de retour'); notes.push(`parti 50 s : de retour en ${((Date.now() - d) / 1000).toFixed(1)} s, reprend son tour`); H = await etat(); while (H.ph === 'indices') await donne(); assert(H.rep[saute], 'son indice est là quand même');
  // 3. vote fait puis veille : il reste; vote fait hors ligne : il arrive
  for (const y of c) await jusqua(() => y.a('[data-a=voter]')); await c[3].voter(); await dors(500); const v = (await etat()).votes; await c[3].veille(r, 6000); await jusqua(() => c[3].a('.b-suspect.b-sel'), 9000, 'vote de Delta encore marqué'); assert.deepEqual((await etat()).votes, v);
  const coupe = r.decrocher(c[4], 9000); await dors(1000); await c[4].voter(); await coupe; await jusqua(async () => Object.keys((await etat()).votes).length === 2, 15000, 'vote hors ligne de Écho');
  // 4. l'hôte perd le réseau 12 s, puis dort 20 s
  const t1 = (await etat()).t; await r.decrocher(c[0], 12000); await jusqua(() => c[5].a('[data-a=voter]'), 15000); await dors(1500); const mange = t1 - (await etat()).t; assert(mange <= 8, 'temps mangé : ' + mange); notes.push(`hôte coupé 12 s : ${mange} s mangées`);
  await c[0].veille(r, 20000); await jusqua(() => c[5].a('[data-a=voter]'), 15000, 'Foxtrot revoit le vote'); assert.equal((await etat()).ph, 'vote'); for (const i of [0, 1, 2, 5]) await c[i].voter(); await jusqua(async () => (await etat()).ph === 'devoile', 15000);
  while ((H = await etat()).ph !== 'points') { await c[0].tap('h_passer').catch(() => {}); await dors(150); } const pts = H.pl.map(p => p.s); await c[0].tap('h_passer'); H = await etat(); assert.deepEqual(H.pl.map(p => p.s), pts); assert.equal(H.ordre.length, 6); return notes.join('; ');
},
async depart(url, r) {    // la gang tombe à 2 : la partie attend au pointage au lieu de se jouer à moitié, et repart à 3
  const [c, code] = await gang(4, url, r.ports); await partir(c[0]); for (const x of [c[2], c[3]]) { await x.tap('sur'); await x.tap('quitter'); } let H; await jusqua(async () => (H = await etatHote(c[0])).pl.filter(p => p.g).length === 2);
  while ((H = await etatHote(c[0])).ph !== 'points') { await c[0].tap('h_passer').catch(() => {}); await dors(150); } await c[0].tap('h_passer'); await jusqua(() => c[1].voit('On attend du monde')); assert.equal((await etatHote(c[0])).qn, 1); assert(await c[0].a('[data-a=h_finir]'));
  await c[2].joindre(code); await jusqua(async () => (await etatHote(c[0])).qn === 2, 35000, 'repart à 3'); await jusqua(() => c[2].a('.b-billet')); assert.equal((await etatHote(c[0])).ordre.length, 3); return 'attend du monde, puis reprend à 3';
},
async temps(url, r) {     // personne touche à rien : le jeu avance tout seul; un indice commencé part à la fin du temps
  const [c] = await gang(4, url, r.ports); await partir(c[0]); let H = await etatHote(c[0]); const p = H.pl.find(p => p.id === H.tour), x = c.find(x => x.nom === p.n); await jusqua(() => x.a('#f-rep')); await x.remplir({ 'n-rep': 'à moitié éc' }); await jusqua(async () => (H = await etatHote(c[0])).tour !== p.id, 55000); assert.equal(H.rep[p.id], 'à moitié éc');
  const p2 = H.tour, y = c.find(x => x.nom === H.pl.find(p => p.id === p2).n); await jusqua(async () => (H = await etatHote(c[0])).tour !== p2, 40000); assert(!H.rep[p2]); await jusqua(() => y.voit('Ton tour a passé')); await y.ecrire('en retard'); await jusqua(async () => (await etatHote(c[0])).rep[p2] === 'en retard', 5000, 'indice en retard accepté');
  await jusqua(async () => (H = await etatHote(c[0])).ph === 'points', 200000, 'avance tout seul'); assert.equal(H.bons[0].q, 'sauve'); return 'brouillon envoyé, retard accepté, avance sans personne';
},
async dix(url, r) {       // 10 joueurs, 11e refusé
  const [c, code] = await gang(10, url, r.ports); const onze = new Cell('Kilo', url, r.ports); await onze.joindre(code); await jusqua(() => onze.voit('La partie est pleine')); onze.tue(); await partir(c[0]); assert.equal(await jouer(c[0], c, { indice: (x, i) => (x.nom + i + ' é').padEnd(28, 'éà ') }), 4); return 'partie complète';
},
async panne(url, r) {     // un relais tombe en pleine partie, un autre a jamais répondu
  const [c] = await gang(4, url, [r.ports[0], r.ports[1], 'ws://127.0.0.1:9/mqtt']); await partir(c[0]); assert.equal(await jouer(c[0], c, { auVote: async i => { if (i === 2) r.couper(0); } }), 4); return 'finie avec un seul relais sur trois';
},
async folleries(url, r) { // le retour à Folleries : à l'accueil et à la fin, jamais pendant une partie
  const F = 'https://my-manga.github.io/folleries/', ici = await site((f, x) => f === 'supercheries.js' ? String(x).replace('location.assign(FOLLERIES)', 'self.PARTI = FOLLERIES') : x), parti = x => jusqua(() => x.js(`self.PARTI === '${F}'`), 3000, x.nom + ' part'), pas = async x => assert(!(await x.voit('Retour à Folleries')), x.nom + ' voit le bouton en pleine partie');
  const u = new Cell('Solo', ici, r.ports); await u.pret; assert.equal(await u.js(`document.querySelector('.b-pile a').href`), F); assert.equal(await u.js(`document.querySelector('.b-pile a').textContent`), 'Retour à Folleries');
  const [c, code] = await gang(4, ici, r.ports); for (const x of c) await pas(x); await partir(c[0]); const veille = async () => { for (const x of c) await pas(x); };
  await jouer(c[0], c, { pendant: veille, auVote: veille, apres: veille }); for (const x of c) await jusqua(() => x.a('[data-a=folleries]'));
  await c[2].tap('folleries'); assert(await c[2].voit('Quitter la partie?')); await c[2].tap('pas_sur'); assert(!(await c[2].js(`self.PARTI`))); assert(await c[2].a('[data-a=folleries]'));
  await c[1].tap('folleries'); await c[0].tap('folleries'); assert(await c[0].voit('Fermer la partie pour tout le monde?')); await c[0].tap('h_encore'); await jusqua(() => c[1].voit('T’es dedans')); for (const x of c) { await pas(x); assert(!(await x.a('[data-a=folleries_oui]')), 'question restée ouverte'); assert(await x.a('[data-a=sur]')); }
  await partir(c[0]); await jouer(c[0], c, {}); for (const x of c) await jusqua(() => x.a('[data-a=folleries]'));
  await c[1].tap('folleries'); await c[1].tap('folleries_oui'); await parti(c[1]); await jusqua(async () => (await etatHote(c[0])).pl.some(p => p.g) || (await etatHote(c[0])).pl.length < 4, 5000, 'l’hôte apprend le départ');
  await c[0].tap('folleries'); await c[0].tap('folleries_oui'); await parti(c[0]); await jusqua(() => c[2].voit('a fermé la partie')); assert.equal(await c[0].js(`localStorage.getItem('supercheries-hote')`), null); return 'accueil et fin seulement; question avant de quitter à plusieurs';
},
async versions(url, r) {  // un cell pas à jour : les deux côtés le disent
  const vieux = await site((f, x) => f === 'supercheries.js' ? String(x).replace(/VERSION = '[^']+'/, "VERSION = 'vieille'") : x);
  for (const [uh, uj] of [[url, vieux], [vieux, url]]) { const h = new Cell('Hôte', uh, r.ports), a = new Cell('Alpha', uj, r.ports), b = new Cell('Bravo', uh, r.ports); await h.pret; const code = await h.creer(); await a.joindre(code); await b.joindre(code); await jusqua(() => h.voit('Alpha a une autre version')); await jusqua(() => a.voit('pas la même version')); assert(await a.a('[data-a=recharger]')); assert(!(await b.voit('même version'))); [h, a, b].forEach(x => x.tue()); }
  return 'signalée des deux côtés';
},
async silence(url, r) {   // des liens qui ont l'air ouverts mais où plus rien passe : refaits tout seuls
  const [c] = await gang(4, url, r.ports); await partir(c[0]); for (const x of c) await jusqua(() => x.a('.b-billet')); await r.muet(c[1]); let H = await etatHote(c[0]);
  while (H.ph === 'indices') { const p = H.pl.find(p => p.id === H.tour), x = c.find(x => x.nom === p.n); await jusqua(() => x.a('#f-rep'), 28000, x.nom + ' rattrape'); await x.ecrire('indice ' + p.n); await jusqua(async () => (H = await etatHote(c[0])).tour !== p.id, 28000); } await jusqua(() => c[1].a('[data-a=voter]'), 25000); await r.muet(c[0]); await c[2].voter(); await jusqua(async () => Object.keys((await etatHote(c[0])).votes).length === 1, 28000, 'l’hôte réentend les autres'); return 'joueur et hôte rattrapés';
},
async fautes(url, r) {    // corrigé avant que la gang le voie; joual et noms laissés tranquilles; dictionnaire absent : on joue pareil
  const dit = ['un elephant geant', 'saucise', 'matante', 'zamboni'], voulu = ['un éléphant géant', 'saucisse', 'matante', 'zamboni'], [c] = await gang(4, url, r.ports); await jusqua(() => c[0].js(`Orthographe.pret()`), 9000, 'dictionnaire'); await partir(c[0]); let k = 0; let H = await etatHote(c[0]);
  while (H.ph === 'indices') { const p = H.pl.find(p => p.id === H.tour), x = c.find(x => x.nom === p.n), i = k++; await jusqua(() => x.a('#f-rep')); await x.ecrire(dit[i]); await jusqua(async () => (H = await etatHote(c[0])).tour !== p.id); assert.equal(H.rep[p.id], voulu[i]); await jusqua(() => c.find(y => y !== x).voit(voulu[i])); }
  c.forEach(x => x.tue()); for (const dico of ['absent', 'lent']) { const u = new Cell('Solo', url, r.ports, { dico }); await u.pret; await u.tap('f_un'); await u.remplir({ 'n-j0': 'Aa', 'n-j1': 'Bb', 'n-j2': 'Cc', 'n-j3': 'Dd' }, 'f-noms'); await u.tap('un_moi'); await u.ecrire('un elefan'); await u.tap('un_moi'); assert(await u.voit('un elefan')); u.tue(); } return 'corrigés chez l’hôte, jouable sans dictionnaire';
}
};
(async () => {
  const choix = process.argv.slice(2), url = await site(), reste = choix.length ? choix : Object.keys(S); let rate = 0;
  await Promise.all([1, 2, 3, 4].map(async () => { for (let k; (k = reste.shift());) { const d = Date.now(); try { const m = await S[k](url, await relais()); console.log('OK  ', k, '—', m, `(${((Date.now() - d) / 1000).toFixed(0)} s)`); } catch (e) { rate++; console.log('RATÉ', k, '—', e.message.slice(0, 700)); } } }));
  process.exit(rate ? 1 : 0);
})();
