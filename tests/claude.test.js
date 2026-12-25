// Page Claude (capacité « room » imitée, 4 Kio max). node tests/claude.test.js
const { JSDOM } = require('jsdom'), fs = require('fs'), path = require('path'), assert = require('assert');
const R = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8'), dors = ms => new Promise(r => setTimeout(r, ms));
const salles = new Map(); let no = 0, maxi = 0;
const room = { async join(nom) {
  assert(/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(nom), nom); if (!salles.has(nom)) salles.set(nom, new Map());
  const s = salles.get(nom), id = 'p' + ++no, moi = { p: {}, f: [] }; s.set(id, moi);
  const dire = () => { for (const [k, x] of s) for (const f of x.f) setTimeout(() => s.has(k) && f({ peers: [...s].map(([a, b]) => ({ peer: a, sameTab: a === k, isMe: false, kind: 'viewer', presence: b.p })) }), 5); };
  return { onPeers(f) { moi.f.push(f); dire(); }, async leave() { s.delete(id); dire(); },
    async presence(p) { const n = { ...moi.p }; for (const k in p) if (p[k] === null) delete n[k]; else n[k] = JSON.parse(JSON.stringify(p[k])); const o = Buffer.byteLength(JSON.stringify(n)); maxi = Math.max(maxi, o); if (o > 4096) throw { code: 'invalid_argument' }; moi.p = Object.freeze(n); dire(); } };
} };
function page() {
  const w = new JSDOM('<main id="app"></main>', { url: 'https://exemple.test/', runScripts: 'outside-only', pretendToBeVisual: true }).window;
  w.claude = { use: async n => n === 'room' ? room : null }; w.scrollTo = () => {}; w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  for (const f of ['lib/tweetnacl-1.0.3.min.js', 'langues/fr-CA.js', 'langues/finition.fr-CA.js', 'js/finition.js', 'js/reseau.js', 'js/secret.js', 'js/moteur.js', 'js/supercheries.js']) w.eval(lire(f)); w.eval(`Supercheries.monter(document.getElementById('app'))`);
  const q = s => w.document.querySelector(s);
  return { w, q, t: () => q('#app').textContent, tap: (a, i) => { const b = q(`[data-a="${a}"]${i === undefined ? '' : `[data-i="${i}"]`}`); assert(b && !b.disabled, a + ' : ' + q('#app').textContent.slice(0, 200)); b.click(); }, form: (id, o) => { for (const k in o) { q('#' + k).value = o[k]; q('#' + k).dispatchEvent(new w.Event('input', { bubbles: true })); } q('#' + id).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); } };
}
const att = async (f, m) => { for (let i = 0; i < 100; i++) { if (f()) return; await dors(60); } throw new Error('trop long ' + m); };
(async () => {   // dix joueurs aux noms et aux indices les plus longs : la taille limite doit tenir
  const c = Array.from({ length: 10 }, page), a = c[0]; assert.equal(a.q('a.b-btn').href, 'https://my-manga.github.io/supercheries/');
  a.tap('f_creer'); a.form('f-creer', { 'n-nom': 'Éloïse-Marie 0' }); await att(() => a.q('.b-codegros'), 'salon'); assert(!a.q('#n-qr') && !a.q('[data-a=inviter]'));
  const code = a.q('.b-codegros').textContent; c.slice(1).forEach((x, i) => { x.tap('f_joindre'); x.form('f-joindre', { 'n-code': code.toLowerCase(), 'n-nom': 'Éloïse-Marie ' + (i + 1) }); });
  await att(() => a.t().includes('10 joueurs'), 'gang'); a.tap('h_partir');
  for (let i = 1; i <= 4; i++) {
    for (let n = 0; n < 10; n++) { await att(() => c.some(x => x.q('#n-rep') && x.t().includes(`Mot ${i} de 4`)), 'tour'); const x = c.find(x => x.q('#n-rep')); x.form('f-rep', { 'n-rep': `<b>éàü</b> éééééééé ${i}${n}`.padEnd(28, 'é') }); await att(() => !x.q('#n-rep'), 'envoyé'); }
    for (const x of c) { await att(() => x.q('[data-a=voter]'), 'voter'); assert(!x.q('.b-suspect b b'), 'HTML échappé'); x.tap('voter'); }
    await att(() => a.t().includes('Les accusations'), 'dévoile'); while (!a.t().includes('Total :')) { a.tap('h_passer'); await dors(30); } a.tap('h_passer');
  }
  await att(() => c[3].t().includes('Les mots de la partie'), 'fin'); assert(maxi < 4000, 'trop gros : ' + maxi); console.log('page Claude à 10 : OK, message le plus gros :', maxi, 'octets'); process.exit();
})().catch(e => { console.log('RATÉ', e.message.slice(0, 500), maxi); process.exit(1); });
