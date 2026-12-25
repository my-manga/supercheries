/* Règles de Supercheries, sans affichage ni réseau (testable seul). */
(() => {
const MAX_INDICE = 28, MIN_JOUEURS = 4, MIN_RONDE = 3, MAX_JOUEURS = 10;
// Mêmes montants que Menteries : 1000 pour avoir trouvé le vrai, 500 par joueur trompé. ×1 la première moitié, ×2 la deuxième, ×3 la finale.
const TROUVE = 1000, TROMPE = 500;
const multDe = (i, tot) => i === tot ? 3 : i <= Math.ceil((tot - 1) / 2) ? 1 : 2;
const melanger = (a, r = Math.random) => { a = a.slice(); for (let i = a.length; i > 1;) { const j = r() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s ?? '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const polir = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_INDICE).replace(/'/g, '’').replace(/([^.])\.$/, '$1').trim();
const cle = p => { let h = 5381; for (const c of p) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

// La banque : { a, b, k } en texte, un mot par virgule, ses synonymes après « = ». a : entre adultes; b : les deux; k : P'tits tannants.
const lireMots = banque => Object.entries(banque).flatMap(([c, s]) => s.split(',').map(x => x.trim()).filter(Boolean).map(x => { const [m, ...a] = x.split('=').map(y => y.trim()); return { m, a, c }; }));
const deCategorie = (mots, cat) => mots.filter(x => x.c === 'b' || x.c === cat);
// Les jamais vues d'abord, au hasard; ensuite celles qui sont sorties il y a le plus longtemps.
function piger(mots, n, vues = [], r = Math.random) {
  const rang = new Map(vues.map((k, i) => [k, i])), age = x => rang.get(cle(x.m)) ?? -1;
  const pigees = melanger(melanger(mots, r).sort((a, b) => age(a) - age(b)).slice(0, n), r), prises = new Set(pigees.map(x => cle(x.m)));
  return { pigees, vues: vues.filter(k => !prises.has(k)).concat([...prises]) };
}

// Au hasard, mais ceux qui l'ont moins été ont plus de chances. Jamais exclu : sinon, vers la fin, la gang devinerait par élimination.
function choisirImposteur(ids, fois = {}, r = Math.random) {
  const poids = ids.map(id => 1 / (1 + 2 * (fois[id] || 0))); let x = r() * poids.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) if ((x -= poids[i]) < 0) return ids[i];
  return ids.at(-1);
}
// L’imposteur ouvre rarement le bal (il a encore aucun indice), mais ça arrive : parler en premier prouve donc rien.
const PREMIER = .3;
function ordonner(ids, imposteur, r = Math.random) {
  const o = melanger(ids, r); if (o[0] === imposteur && r() > PREMIER) { const j = 1 + (r() * (o.length - 1) | 0); [o[0], o[j]] = [o[j], o[0]]; } return o;
}
// Un seul téléphone : on se le passe dans l'ordre des noms, seul le premier change.
function tourner(n, imposteur, r = Math.random) {
  let d = r() * n | 0; if (d === imposteur && r() > PREMIER) d = (d + 1 + (r() * (n - 1) | 0)) % n; return Array.from({ length: n }, (_, i) => (d + i) % n);
}

const VIDES = new Set('le la les l un une des du de d au aux a en et sur sous dans pour par avec son sa ses mon ma mes c est'.split(' '));
const singulier = m => m.length > 3 ? m.replace(/[sx]$/, '') : m;
const jetons = s => { const t = norm(s).split(' ').filter(Boolean), g = t.filter(x => !VIDES.has(x)); return (g.length ? g : t).map(singulier); };
function dist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const colle = s => norm(s).replace(/ /g, '');
// L'indice est-il le mot secret, un de ses morceaux, son pluriel, un dérivé évident ou le mot avec une faute?
function interdit(indice, { m, a = [] }) {
  const I = jetons(indice);
  return [m, ...a].some(cible => colle(indice) === colle(cible) || jetons(cible).some((j, _, J) => I.some(i =>
    i === j && (J.length === 1 || j.length > 3) || j.length > 4 && i.includes(j) || i.length > 4 && j.startsWith(i) && j.length - i.length < 3 || j.length > 5 && i[0] === j[0] && dist(i, j) < 2)));
}
// La dernière chance pardonne les accents, l'article, le pluriel et une faute de frappe.
// Mais « chapeau » est pas « château » avec une faute : un vrai mot du dictionnaire est un autre mot.
function trouve(essai, { m, a = [] }, connu = () => false) {
  const E = jetons(essai); if (!E.length) return false; const vrai = (String(essai).toLowerCase().match(/[\p{L}]+/gu) || []).filter(x => x.length > 3).every(connu);
  return [m, ...a].some(cible => {
    const J = jetons(cible), e = E.join(' '), c = J.join(' '); if (colle(essai) === colle(cible) || e === c) return true;
    if (!vrai && c.length > 4 && e[0] === c[0] && dist(e, c) <= (c.length > 8 ? 2 : 1)) return true;
    return J.every(j => E.includes(j)) && E.length <= J.length + 1;
  });
}

/* votes : {joueur: joueur visé}. À égalité en tête, l’imposteur s'en sauve. */
function depouiller(votes, imposteur) {
  const n = {}, justes = [], trompes = [];
  for (const [k, v] of Object.entries(votes)) { n[v] = (n[v] || 0) + 1; if (k !== String(imposteur)) (String(v) === String(imposteur) ? justes : trompes).push(k); }
  const f = n[imposteur] || 0; return { demasque: f > 0 && Object.entries(n).every(([k, x]) => k === String(imposteur) || x < f), justes, trompes };
}
// ids : ceux qui ont joué la ronde. devine : l’imposteur démasqué a-t-il trouvé le mot?
function pointer(d, imposteur, ids, devine, mult) {
  const delta = Object.fromEntries(ids.map(k => [k, 0])), plus = (k, n) => { if (k in delta) delta[k] += n * mult; };
  d.justes.forEach(k => plus(k, TROUVE)); plus(imposteur, d.trompes.length * TROMPE);
  if (d.demasque) { if (devine) plus(imposteur, TROUVE); else ids.forEach(k => String(k) !== String(imposteur) && plus(k, TROMPE)); }
  return delta;
}
const gagnants = pl => { const top = Math.max(...pl.map(p => p.s)); return pl.filter(p => p.s === top).map(p => p.n); };
self.SupercheriesMoteur = { MAX_INDICE, MIN_JOUEURS, MIN_RONDE, MAX_JOUEURS, TROUVE, TROMPE, melanger, norm, polir, cle, multDe, lireMots, piger, deCategorie, choisirImposteur, ordonner, tourner, interdit, trouve, depouiller, pointer, gagnants };
})();
