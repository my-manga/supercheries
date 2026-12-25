// node tests/moteur.test.js
global.self = global; const assert = require('assert'), fs = require('fs'), R = __dirname + '/../';
require('../langues/fr-CA.js'); require('../js/moteur.js'); self.nacl = require('../lib/tweetnacl-1.0.3.min.js'); require('../js/secret.js');
const M = SupercheriesMoteur, L = SUPERCHERIES_LANGUES['fr-CA'], W = M.lireMots(L.mots), X = FolleriesSecret, le = m => W.find(x => x.m === m);
// la banque
{ const vus = new Set(); for (const x of W) for (const y of [x.m, ...x.a]) { const k = M.norm(y); assert(k && !vus.has(k), 'double : ' + y); vus.add(k); assert(y.length <= M.MAX_INDICE, y); } }
const A = M.deCategorie(W, 'a'), K = M.deCategorie(W, 'k'); assert(A.length >= 120 && K.length >= 120, A.length + ' / ' + K.length); assert(!A.some(x => x.c === 'k') && !K.some(x => x.c === 'a'));
let vues = [], t = []; for (let i = 0; i < 16; i++) { const p = M.piger(A, 10, vues); vues = p.vues; t.push(...p.pigees); } assert.equal(new Set(t).size, 160, 'pas de répétition');
// toutes les clés de texte utilisées existent
const src = fs.readFileSync(R + 'js/supercheries.js', 'utf8'), clefs = new Set([...src.matchAll(/'([a-z]+(?:_[a-z0-9_]+)?)'/g)].map(m => m[1]));
for (const m of src.matchAll(/\b(?:t|brut)\('([a-z0-9_]+)'/g)) assert(L.ui[m[1]] !== undefined || /_$/.test(m[1]), m[1]);
for (const m of src.matchAll(/\bbtn\('[a-z_]+', '([a-z_]+)'/g)) assert(L.ui[m[1]] !== undefined, m[1]);
for (const m of src.matchAll(/message\('([a-z_0-9]+)', '([a-z_0-9]+)'/g)) assert(L.ui[m[1]] && L.ui[m[2]], m[0]);
for (const k in L.ui) if (!clefs.has(k) && !/^(cat_|bilan_)/.test(k) && !src.includes('ui.' + k)) console.log('texte pas utilisé :', k);
// indices refusés, et indices permis
for (const [m, i] of [['tourtière', 'Tourtières'], ['tourtière', 'tourtiere'], ['tourtière', 'une tourtirre'], ['cabane à sucre', 'sucre'], ['cabane à sucre', 'cabaneasucre'], ['balayeuse', 'aspirateur'], ['déneigeuse', 'la charrue'], ['hockey', 'hockeyeur'], ['ex', 'un ex'], ['café', 'cafés'], ['patins', 'patinage'], ['tornade', '']].filter(x => x[1])) assert(M.interdit(i, le(m)), m + ' / ' + i);
for (const [m, i] of [['poutine', 'routine'], ['déneigeuse', 'neige'], ['château', 'chat'], ['patins', 'pain'], ['ex', 'exemple'], ['tourtière', 'Noël'], ['nid-de-poule', 'route'], ['café', 'matin']]) assert(!M.interdit(i, le(m)), m + ' / ' + i);
// dernière chance
for (const [m, e] of [['tourtière', 'une tourtiere'], ['tourtière', 'C’est la tourtière!'], ['balayeuse', 'aspirateur'], ['cabane à sucre', 'la cabane a sucre'], ['hockey', 'hokey'], ['mot de passe', 'le mot de passe'], ['ex', 'un ex']]) assert(M.trouve(e, le(m)), m + ' / ' + e);
{ const vrai = new Set(['chapeau', 'balcon', 'chateau']), c = w => vrai.has(w); assert(!M.trouve('chapeau', { m: 'château' }, c), 'chapeau est pas château'); assert(!M.trouve('un balcon', { m: 'bacon' }, c)); assert(M.trouve('chatau', { m: 'château' }, c), 'une faute de frappe est pardonnée'); assert(M.trouve('Chateau', { m: 'château' }, c)); }
for (const [m, e] of [['tourtière', 'la dinde'], ['cabane à sucre', 'sucre'], ['poutine', 'routine'], ['tourtière', 'dinde tourtière jambon'], ['tourtière', '']]) assert(!M.trouve(e, le(m)), m + ' / ' + e);
// votes et points
const ids = ['a', 'b', 'c', 'd']; let d = M.depouiller({ a: 'd', b: 'd', c: 'a', d: 'a' }, 'd'); assert(!d.demasque, 'égalité'); assert.deepEqual(M.pointer(d, 'd', ids, false, 1), { a: 1000, b: 1000, c: 0, d: 500 });
d = M.depouiller({ a: 'd', b: 'd', c: 'd', d: 'a' }, 'd'); assert(d.demasque); assert.deepEqual(M.pointer(d, 'd', ids, false, 2), { a: 3000, b: 3000, c: 3000, d: 0 }); assert.deepEqual(M.pointer(d, 'd', ids, true, 3), { a: 3000, b: 3000, c: 3000, d: 3000 });
d = M.depouiller({ a: 'b', b: 'a', c: 'a' }, 'd'); assert(!d.demasque); assert.deepEqual(M.pointer(d, 'd', ids, false, 1), { a: 0, b: 0, c: 0, d: 1500 }); assert(!M.depouiller({}, 'd').demasque);
for (const [tot, m] of [[4, '1123'], [7, '1112223'], [10, '1111122223']]) assert.equal(Array.from({ length: tot }, (_, i) => M.multDe(i + 1, tot)).join(''), m);
// le hasard : tout le monde y passe, le premier à parler est parfois l'imposteur, et l'ordre contient tout le monde
{ const fois = {}, n = {}; let premier = 0, seul = 0; const N = 20000; for (let i = 0; i < N; i++) { const f = M.choisirImposteur(ids, fois); fois[f] = (fois[f] || 0) + 1; n[f] = (n[f] || 0) + 1; const o = M.ordonner(ids, f); assert.equal(new Set(o).size, 4); if (o[0] === f) premier++; const q = M.tourner(4, ids.indexOf(f)); assert.deepEqual(q.slice().sort(), [0, 1, 2, 3]); if (q[0] === ids.indexOf(f)) seul++; }
  assert(ids.every(k => Math.abs(n[k] / N - .25) < .02)); assert(premier / N > .04 && premier / N < .12, premier); assert(seul / N > .04 && seul / N < .12); }
// enveloppes : même taille, ouvertes seulement par le bon cell
{ const h = X.paire(), a = X.paire(), b = X.paire(), e1 = X.sceller({ m: 'vie de garçon' }, a.pub, h.sec, 72, 'g,1,a'), e2 = X.sceller({ f: 1 }, b.pub, h.sec, 72, 'g,1,b'); assert.equal(e1.length, e2.length); assert.deepEqual(X.ouvrir(e1, h.pub, a.sec, 'g,1,a'), { m: 'vie de garçon' }); assert.equal(X.ouvrir(e1, h.pub, b.sec, 'g,1,a'), null); assert.equal(X.ouvrir(e2, h.pub, a.sec, 'g,1,b'), null); assert.equal(X.ouvrir('???', h.pub, a.sec, 'x'), null);
  for (const x of W) assert.equal(X.sceller({ m: x.m, x: 99 }, a.pub, h.sec, 72, 'z').length, e1.length, x.m); const r = X.sceller({ r: 1 }, h.pub, a.sec, 240); assert.deepEqual(X.ouvrir(r, a.pub, h.sec), { r: 1 }); }
// correction
(async () => {
  global.Orthographe = (0, eval)(fs.readFileSync(R + 'js/orthographe.js', 'utf8').replace('const Orthographe=', 'globalThis.Orthographe=') + ';globalThis.Orthographe'); require('../js/correction.js'); const c = (x, g) => FolleriesCorrection.corriger(x, g); assert.equal(c('un elephant'), 'un elephant', 'sans dictionnaire');
  global.fetch = async f => ({ ok: true, text: async () => fs.readFileSync(R + f, 'utf8') }); assert(await FolleriesCorrection.charger());
  for (const [a, b] of [['noel', 'noël'], ['elephant', 'éléphant'], ['girafle', 'girafe'], ['patatte', 'patate'], ['saucise', 'saucisse'], ['les chat', 'les chats'], ['je les mange', 'je les mange'], ['ma sœur les aime', 'ma sœur les aime']]) assert.equal(c(a), b);
  for (const x of ['peche', 'cote', 'pate', 'routine', 'zamboni', 'gretzky', 'ouananiche', 'cretons', 'pogo', 'frette', 'bobette', 'tabarnouche', 'mononcle', 'matane', 'ricardo']) assert.equal(c(x), x);
  for (const x of W) for (const y of [x.m, ...x.a]) { assert.equal(c(y), y, 'mot de la banque changé'); assert(M.interdit(c(y.normalize('NFD').replace(/[\u0300-\u036f]/g, '')), x), y); }
  assert.equal(c('girafle', ['Girafle']), 'girafle', 'nom de la gang'); console.log('moteur : OK,', W.length, 'mots (' + A.length, 'adultes,', K.length, 'enfants)');
})().catch(e => { console.log('RATÉ', e.message); process.exit(1); });
