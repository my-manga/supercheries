/* Correction des fautes avant que la gang voie l'indice. Le correcteur (orthographe.js) est celui de Menteries, copié tel quel.
   Un indice, c'est un ou deux mots sans phrase autour : une mauvaise correction changerait le sens. Plus prudent que dans Niaiseries :
   - « peche » peut être une pêche ou un péché : quand deux mots courants se cachent derrière les mêmes lettres, on touche à rien;
   - une seule faute de frappe est corrigée, jamais deux.
   - lib/mots-blagues-v1.txt : joual, sacres doux, prénoms, villes, marques et anglais courant que le correcteur doit laisser tranquilles;
   - les noms de la gang sont protégés aussi;
   - une faute de frappe est corrigée seulement si le mot est assez long et commence pareil.
   Si le dictionnaire est pas chargé, la réponse passe telle quelle. */
(() => {
const DOSSIER = 'lib/', MOT = /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)*/g;
const nu = s => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const JAMAIS = new Set('nichon nichons enfoire enfoires putain putains bordel negre negres pede pedes gouine gouines viol violer violeur suicide sexuel sexuelle nazi nazis pisse couille couilles nibard nibards encule encules batard batards'.split(' '));
let attente = null;
function charger() {
  if (typeof Orthographe === 'undefined') return Promise.resolve(false);
  const lire = f => fetch(DOSSIER + f).then(r => { if (!r.ok) throw 0; return r.text(); });
  return attente ||= (async () => { const t = (await Promise.all([lire('fr-mots-v1.txt'), lire('mots-blagues-v1.txt')])).join('\n'); reperer(t); return Orthographe.charger(t); })()
    .catch(() => { attente = null; return false; });
}
// Mots qui se confondent sans leurs accents, quand le deuxième est assez courant pour que ce soit peut-être lui.
const DOUTEUX = new Set();
function reperer(texte) {
  const rang = new Map(); let i = 0;
  for (const m of texte.split('\n')) { i++; if (!/[^a-z\r-]/.test(m)) continue; const k = nu(m.trim()), a = rang.get(k); if (a === undefined) rang.set(k, i); else if (i < Math.max(a * 12, 4000)) DOUTEUX.add(k); }
}
const uneFaute = (a, b) => {   // une lettre changée, ajoutée, oubliée, ou deux inversées
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0, x = a.length, y = b.length; while (i < x && a[i] === b[i]) i++; while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
  return x - i < 2 && y - i < 2 || x - i === 2 && y - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i];
};
const lettres = s => [...s].sort().join('');
function prudent(avant, apres) {
  const a = nu(avant), b = nu(apres), accents = s => s.normalize('NFD').length - s.length;
  if (/(.)\1\1/.test(a) || a === 'mille' || a.endsWith('eux')) return false;     // « nooooon », deux mille, « mangeux » : exprès
  if (a === b && accents(apres) < accents(avant)) return false;                  // un mot déjà accentué est sûrement voulu
  if (a === b && DOUTEUX.has(a)) return false;
  if (a === b || b === a + 's' || b === a + 'x') return true;                    // accents, pluriel
  if (JAMAIS.has(b)) return false;
  if (/a(l|il)$/.test(a) && b === a.replace(/a(l|il)$/, 'aux')) return true;     // cheval -> chevaux
  if (a.length < 5 || a[0] !== b[0]) return false;
  return uneFaute(a, b) && (a.length > 5 || lettres(a) === lettres(b));                             // mot de 5 lettres : seulement deux lettres inversées
}
function corriger(texte, noms = []) {
  try {
    if (!Orthographe.pret()) return texte;
    const gang = new Set(noms.flatMap(n => n.match(MOT) || []).map(nu)), neuf = Orthographe.corriger(texte).match(MOT) || [];
    let i = 0;
    return texte.replace(MOT, m => { const n = neuf[i++]; return n && n !== m && !gang.has(nu(m)) && prudent(m, n) ? n : m; });
  } catch { return texte; }
}
const connu = m => { try { return Orthographe.pret() && Orthographe.connu(m); } catch { return false; } };
self.FolleriesCorrection = { charger, corriger, connu };
})();
