/* Enveloppes scellées entre l'appareil qui tient la partie et chaque cell.
   La partie est diffusée à tout le monde d'un coup : sans ça, le mot arriverait aussi sur le cell de l’imposteur, et le nom de l’imposteur sur tous les autres.
   Chaque cell a sa paire de clés (TweetNaCl). Seul le bon cell peut ouvrir son enveloppe, et toutes les enveloppes ont la même taille :
   même en fouillant dans les messages, on voit pas qui a reçu le mot et qui a rien reçu. */
(() => {
const N = self.nacl, versB = u => btoa(String.fromCharCode(...u)), deB = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const octets = s => Uint8Array.from(new TextEncoder().encode(s)), partages = new Map();
const paire = () => { const p = N.box.keyPair(); return { pub: versB(p.publicKey), sec: versB(p.secretKey) }; };
const valide = pub => typeof pub === 'string' && /^[A-Za-z0-9+/]{43}=$/.test(pub);
function commune(pub, sec) {
  const k = pub + sec; if (!partages.has(k)) { if (partages.size > 60) partages.clear(); partages.set(k, N.box.before(deB(pub), deB(sec))); }
  return partages.get(k);
}
const tirage = nom => N.hash(octets(nom)).slice(0, 24);
// nom : unique pour chaque contenu (partie, numéro d'enveloppe, joueur). Sans nom, un tirage au hasard est joint au message.
function sceller(o, pub, sec, taille, nom) {
  const t = octets(JSON.stringify(o)), b = new Uint8Array(Math.max(taille, t.length)).fill(32); b.set(t);
  const n = nom ? tirage(nom) : N.randomBytes(24), s = versB(N.secretbox(b, n, commune(pub, sec))); return nom ? s : versB(n) + s;
}
function ouvrir(s, pub, sec, nom) {
  try { const b = N.secretbox.open(deB(nom ? s : s.slice(32)), nom ? tirage(nom) : deB(s.slice(0, 32)), commune(pub, sec)); return b && JSON.parse(new TextDecoder().decode(b)); } catch { return null; }
}
self.FolleriesSecret = { paire, valide, sceller, ouvrir };
})();
