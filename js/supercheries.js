/* Supercheries : affichage et déroulement. S'installe dans n'importe quel élément :
   Supercheries.monter(element, { langue, quitter }) — même forme que Niaiseries, prêt pour un menu commun. */
(() => {
const M = self.SupercheriesMoteur, R = self.FolleriesReseau, X = self.FolleriesSecret, C = self.FolleriesCorrection || { charger() {}, corriger: x => x }, LANGUES = self.SUPERCHERIES_LANGUES;
const JEU = 'supercheries', T_PREMIER = 45, T_TOUR = 30, T_RETOUR = 15, T_VOTER = 90, T_VOTES = 8, T_IMPOSTEUR = 7, T_CHANCE = 40, T_POINTS = 25, REPRISE = 30 * 60000;
const LONGUEURS = [4, 7, 10], CATEGORIES = ['a', 'k'], TAILLE = 72, TAILLE_REP = 240;   // enveloppes : toujours la même taille
const VERSION = '2026-12-25-9';   // à changer à chaque mise en ligne qui touche aux échanges entre cells
const SITE_PUBLIC = 'https://my-manga.github.io/supercheries/';
const FOLLERIES = 'https://my-manga.github.io/folleries/';   // la page qui mène à tous les jeux

const F = self.FolleriesFinition;
// Pause, « Je reviens » et rythme (js/temps.js). Sans ce fichier (page gardée d'une vieille version), le jeu marche comme avant.
const Z = self.FolleriesTemps || { bouton: () => '', bandeau: () => '', arreter() {}, repartir() {}, signaler() {}, court: () => '', reviens: () => '', parti: () => '', partis: () => '', rythme: () => 'n', choisir: r => r, temps: (H, n) => n, choixRythme: () => '', ligneRythme: () => '' };
// Page gardée d'une vieille version avec des fichiers neufs (le quart d'heure après une mise en ligne) : on relit la page une fois.
if (!F) { let deja = 1; try { deja = sessionStorage.getItem('relue'); sessionStorage.setItem('relue', '1'); } catch {} if (!deja) fetch(location.pathname, { cache: 'reload' }).then(() => location.reload(), () => {}); }
const lire = (k, max) => { try { const v = JSON.parse(localStorage.getItem(JEU + '-' + k)); return v && (!max || Date.now() - v.ts < max) ? v.v : null; } catch { return null; } };
const garder = (k, v) => { try { v == null ? localStorage.removeItem(JEU + '-' + k) : localStorage.setItem(JEU + '-' + k, JSON.stringify({ v, ts: Date.now() })); } catch {} };
const actif = v => { try { if (v === undefined) return sessionStorage.getItem(JEU + '-actif'); v ? sessionStorage.setItem(JEU + '-actif', v) : sessionStorage.removeItem(JEU + '-actif'); } catch { return null; } };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rid = () => Math.random().toString(36).slice(2, 10);
const cleNom = n => M.norm(n) || String(n ?? '').trim();   // un nom fait seulement d'émojis est un vrai nom
const netCode = s => String(s ?? '').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '');   // « Étable 63 » : l'accent part, la lettre reste

const LOUP = titre => `<svg class="b-loup fx-vit" viewBox="4 0 292 246" role="img" aria-label="${esc(titre)}">
<g stroke="#1b1220" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
<path d="M62 104c-24-10-44 0-49 22 14 14 36 16 54 4zM238 104c24-10 44 0 49 22-14 14-36 16-54 4z" fill="#ffb3ca"/>
<path d="M72 96L66 14c0-8 8-10 13-5l54 55zM228 96l6-82c0-8-8-10-13-5l-54 55z" fill="#66779a"/><path d="M84 80l-4-44 34 36zM216 80l4-44-34 36z" fill="#1b1220" stroke="none"/>
<path d="M150 44c16-14 38-8 44 8 20-4 36 12 32 32 18 6 24 26 12 40 12 14 6 36-12 42 2 20-14 38-34 36H108c-20 2-36-16-34-36-18-6-24-28-12-42-12-14-6-34 12-40-4-20 12-36 32-32 6-16 28-22 44-8z" fill="#fff8ea"/>
<path d="M150 80c40 0 64 22 68 58 4 44-22 104-68 104S78 182 82 138c4-36 28-58 68-58z" fill="#8797b8"/></g>
<path d="M150 168c40-14 62-4 60 14-8 32-30 57-60 57s-52-25-60-57c-2-18 20-28 60-14z" fill="#e6ebf5"/>
<circle cx="118" cy="136" r="22" fill="#fff"/><circle cx="184" cy="134" r="17" fill="#fff"/><circle cx="126" cy="139" r="9" fill="#1b1220"/><circle cx="190" cy="136" r="7" fill="#1b1220"/>
<path d="M90 112l42 12M210 104c-12-6-26-4-34 6" fill="none" stroke="#1b1220" stroke-width="9" stroke-linecap="round"/>
<path d="M130 164c0-12 40-12 40 0 0 11-12 18-20 18s-20-7-20-18z" fill="#1b1220"/>
<path d="M108 192c24 12 58 12 86-10-2 30-18 44-42 44-22 0-38-12-44-34z" fill="#1b1220" stroke="#1b1220" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M116 197l9 13 9-10 9 12 9-12 9 11 8-14 9 7 6-12c-22 13-46 14-68 5z" fill="#fff"/></svg>`;

function monter(app, options = {}) {
app.classList.add('sup');
const codesLangue = Object.keys(LANGUES);
let langue = [options.langue, lire('langue'), navigator.language, codesLangue[0]].map(l => codesLangue.find(c => c === l) || codesLangue.find(c => l && c.slice(0, 2) === l.slice(0, 2))).find(Boolean);
const D = () => LANGUES[langue];
const banque = () => (D().liste ||= M.lireMots(D().mots));
const brut = (k, v = {}) => {
  let s = D().ui[k] ?? k;
  if (s.includes('|')) s = s.split('|')[D().pluriel(v.n)];
  return s.replace(/\{(\w+)\}/g, (_, x) => typeof v[x] === 'number' ? v[x].toLocaleString(D().nombre) : v[x] ?? '');
};
const t = (k, v) => esc(brut(k, v));
const brutNb = n => n.toLocaleString(D().nombre), nb = n => esc(brutNb(n));
const noms = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + D().ui.et + a.at(-1);

let S = { v: 'accueil' };        // écran courant et formulaires
let H = null, HE = null;         // partie tenue par cet appareil, et ce qu'elle montre à tous
let J = null;                    // ce joueur
let L = null;                    // partie sur un seul cell
let part = false, neufA = 0, salle = null, pairs = [], horloge = null, essai = 0, envoye = '', reprisA = 0;

// ---------- groupe commun : la gang passe d'un jeu à l'autre (js/groupe.js, protocole dans la page Folleries) ----------
const G = R.surClaude || options.quitter ? null : self.FolleriesGroupe;
const gt = (k, v) => esc(G.t(langue, k, v));
let lien = null;   // le canal de la gang, sur les mêmes liens que la partie
const enCours = () => H ? !['salon', 'fin'].includes(H.ph) : !!L && S.v === 'un' && L.ph !== 'fin';
const soiree = s => G ? G.tableauSoir({ langue, so: s.so, P: 'b-', moi: J?.nom }) : '';   // les victoires d'un jeu à l'autre
const nGang = () => H ? H.pl.filter(p => !p.g).length : S.v === 'noms' ? S.gang.filter(cleNom).length : L ? L.pl.length : 0;
const jeux = () => !G || !(H || L || S.v === 'noms') ? '' : G.choix({ jeu: JEU, langue, P: 'b-', n: nGang(), ouvert: S.sur === 'c', un: !H });
const enChemin = s => G && s.er?.length ? `<p class="b-dit">${gt('en_route', { noms: noms(s.er), nb: s.er.length })}</p>` : '';
// Ce que l'hôte ajoute à ce qu'il diffuse : le numéro du groupe, et ceux qui sont pas encore arrivés du jeu d'avant.
function marquer(s) {
  if (!H.gr) return s; s.gr = [H.gr.id, H.gr.n];
  const er = H.ph === 'salon' && H.att && Date.now() < H.att.fin ? H.att.l.filter(x => !H.pl.some(p => p.k === x.k)).map(x => x.n) : [];
  if (er.length) s.er = er; return s;
}
function changerJeu(id) {   // id null : l'hôte passe par la page Folleries pour choisir
  if (S.v === 'noms') S.gang = lireGang();
  const vers = { jeu: id, cat: H ? H.cat : L ? L.cat : S.cat || 'a' };
  if (!H) {
    G.deposer({ ...vers, role: 'u', so: L ? L.so : S.so, gang: L ? L.pl.map(p => p.n) : S.gang.map(n => n.trim()).filter(Boolean) });
    L = null; garder('un', null); actif(''); aller('change', { va: 'va_hote' }); setTimeout(() => G.aller(id || 'folleries'), 80); return;
  }
  const n = H.gr.n + 1, moi = H.moi;
  G.deposer({ ...vers, role: H.tele ? 't' : 'h', so: H.so, c: H.c, n: moi?.n, k: moi?.k, pl: H.pl.filter(p => !p.g && p.k !== moi?.k).map(p => ({ k: p.k, n: p.n })), gr: { id: H.gr.id, n } });
  salle.presence({ r: 'h', s: { c: H.c, ph: 'ferme', pl: [], va: 1 } }).catch(() => {}); lien?.annoncer(id, n);
  essai++; clearInterval(horloge); garder('hote', null); actif(''); part = true; salle = lien = H = HE = J = null; pairs = [];
  aller('change', { va: 'va_hote' }); setTimeout(() => G.aller(id || 'folleries'), 1300);   // le temps que la gang l'apprenne
}
function suivreGang(x) {
  G.deposer({ jeu: x.j, role: 'j', c: J.code, n: J.nom, k: J.k, ab: J.ab, gr: { id: x.g, n: x.n } });
  const avant = salle; essai++; garder('joueur', null); actif(''); salle = lien = J = null;
  aller('change', { va: 'va_joueur' }); avant?.leave().catch(() => {}); setTimeout(() => G.aller(x.j), 500 + Math.random() * 500);
}
function demarrerSuite(s) {
  S.cat = CATEGORIES.includes(s.cat) ? s.cat : 'a'; if (s.n) S.nom = s.n;
  if (s.role === 'u') { G.effacer(); S.so = G.soir(s.so); S.gang = s.gang.slice(0, M.MAX_JOUEURS); return GESTES.f_un(); }
  if (s.role === 'j') return joindre(s.c, s.n, { k: s.k, gr: s.gr, ab: s.ab, suite: 1 });
  ouvrir(s.n, null, s.role === 't', s);
}
const vueChange = va => `${hero(`<h2>${gt(va)}</h2>`, `<p>${gt(va + '2')}</p>`)}`;

// ---------- affichage ----------
let dernier = '', dernierePhase = '', ecran = '';
function dessiner() {
  const phase = S.v + '|' + (S.v === 'jeu' ? cran(J?.hs) : S.v === 'tele' ? cran(HE) : S.v === 'un' ? L.ph + L.i + '.' + L.pos : '');
  if ((S.sur === 'f' || S.sur === 'c' && !enCours()) && phase !== dernierePhase) S.sur = false;   // la question du retour à Folleries reste pas ouverte d'un écran à l'autre
  const ici = phase + (S.v === 'jeu' ? J?.hs?.tour || '' : S.v === 'tele' ? HE.tour || '' : ''); if (ici !== ecran) { ecran = ici; neufA = Date.now(); }
  const gens = S.v === 'jeu' ? J?.hs?.pl : S.v === 'tele' ? HE.pl : S.v === 'un' ? L.pl : null; if (gens?.length) F.gang(gens.map(p => p.n));
  const vue = S.v === 'jeu' ? vueJeu() + bReviens() : S.v === 'tele' ? vueTele(HE) : (VUES[S.v] || VUES.accueil)();
  app.classList.toggle('b-tele', S.v === 'tele');
  if (vue !== dernier) {
    const y = self.scrollY, act = document.activeElement, f = act?.dataset?.a ? [act.dataset.a, act.dataset.i] : null;
    const ecrivait = act?.id === 'n-rep' && [act.selectionStart, act.selectionEnd];
    app.innerHTML = vue; dernier = vue;
    const champ = app.querySelector('#n-rep');
    if (champ) champ.value = brouillon();
    if (champ && ecrivait && phase === dernierePhase) { champ.focus({ preventScroll: true }); champ.setSelectionRange(...ecrivait); }   // le clavier reste ouvert
    const qr = app.querySelector('#n-qr'); if (qr) dessinerQR(qr);
    if (phase === dernierePhase) {
      if (f) app.querySelector(`[data-a="${f[0]}"]${f[1] ? `[data-i="${f[1]}"]` : ''}`)?.focus({ preventScroll: true });
      if (self.scrollY !== y) self.scrollTo?.(0, y);
    } else { self.scrollTo?.(0, 0); app.querySelector('[data-foyer]')?.focus({ preventScroll: true }); }
    const type = genre(); F.apres(app, { neuf: phase !== dernierePhase, type, nb: brutNb });
    dernierePhase = phase;
  }
  if (S.v === 'un') F.suivre(app, pouls(etatPouls()));
  if (S.v === 'jeu' && J?.hs) direct(J.hs); else if (S.v === 'tele') direct(HE);
}
// Ce que la finition commune a besoin de savoir pour les sons, les annonces et les animations.
const GENRES = { salon: 'salon', indices: 'ecrire', chance: 'ecrire', vote: 'vote', devoile: 'montre', points: 'points', fin: 'fin' };
const genre = () => S.v === 'un' ? GENRES[L.ph] || '' : S.v === 'jeu' || S.v === 'tele' ? GENRES[(S.v === 'jeu' ? J?.hs : HE)?.ph] || 'menu' : 'menu';
const etatPouls = () => ({ ...L, qn: L.i + 1, tot: L.mots.length, m: M.multDe(L.i + 1, L.mots.length), r: L.i, t: 99, tm: 1 });
const pouls = s => { const moi = J && s.pl.find(p => p.k === J.k), der = false; return {
  jeu: JEU + s.g, role: S.v === 'un' ? 'un' : S.v === 'tele' ? 'tele' : H ? 'hote' : 'joueur', type: genre(), ecran: [s.ph, s.r, s.st, s.ph === 'indices' ? s.tour : ''].join(),
  n: s.pl.filter(p => !p.g).length, t: s.pz ? 99 : s.t, tm: s.tm, m: s.m, qn: s.qn, etape: s.st, moi: !!moi, fini: !!moi?.ok,
  gagnante: s.ph === 'devoile' && der, suspense: s.ph === 'devoile' && !!s.st, double_: F.t(langue, 'double'), final_: F.t(langue, 'finale') }; };
// Ce qui compte comme un nouvel écran (retour en haut). Pendant les indices, seulement quand ça devient mon tour.
const cran = s => !s ? '' : s.ph + s.r + (s.ph === 'indices' ? (J && monTour(s) ? 'moi' : '') : s.ph === 'devoile' ? s.st : '');
function direct(s) {   // ce qui bouge chaque seconde, sans redessiner
  if (J?.ab) return;   // il est parti un moment : pas de son ni de vibration
  const mettre = (k, x) => app.querySelectorAll(`[data-l="${k}"]`).forEach(e => { if (e.textContent !== x) e.textContent = x; });
  const la = s.pl.filter(p => !p.g && !p.w), faits = la.filter(p => p.ok).length;
  mettre('t', s.pz ? Z.court(langue) : brut('reste', { n: s.t })); app.classList.toggle('fx-gele', !!s.pz); Z.signaler(s.g, s.pz);
  mettre('votes', brut('votes_faits', { n: faits, total: la.length })); F.suivre(app, pouls(s));
  const b = app.querySelector('#n-barre'); if (b) b.style.width = Math.min(100, 100 * s.t / (s.tm || 1)) + '%';
}
// Le bouton Retour du cell : d'un formulaire, il ramène au menu; en partie, il pose la question au lieu de sortir du jeu.
const dedans = () => !['accueil', 'change'].includes(S.v); let recule = false;   // recule : c'est nous qui retirons la page de trop
function garderRetour() { if (options.quitter || R.surClaude) return; try { if (dedans()) { if (!history.state?.fol) history.pushState({ fol: 1 }, ''); } else if (history.state?.fol && !recule) { recule = true; history.back(); } } catch {} }
self.addEventListener('popstate', () => {
  if (recule) { recule = false; return garderRetour(); }
  if (!dedans() || options.quitter || R.surClaude) return;
  if (['creer', 'joindre', 'noms', 'attente'].includes(S.v)) return GESTES.accueil();
  if (!J?.hs && !H && !L) return GESTES.quitter();
  S.sur = S.sur ? false : true; garderRetour(); dessiner(); if (S.sur) self.scrollTo?.(0, 0);
});
const aller = (v, plus) => { Object.assign(S, { err: '', sur: false }, plus); S.v = v; dernierePhase = ''; garderRetour(); dessiner(); };
function dessinerQR(el) {
  try {
    const g = self.qrcode(0, 'M'); g.addData(lienPartie()); g.make(); el.innerHTML = g.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  } catch { el.remove(); }
}
const adresse = () => location.origin + location.pathname.replace(/[^/]*$/, '');
const lienPartie = () => adresse() + '?c=' + encodeURIComponent(H.c);

const btn = (a, k, cls = '', plus = '') => `<button type="button" class="b-btn ${cls}" data-a="${a}" ${plus}>${t(k)}</button>`;
const haut = (droite = '') => `<header class="b-haut"><span class="b-marque">${t('titre')}</span>${droite}${F.bouton(langue)}</header>`;
const retour = () => btn('accueil', 'menu', 'b-petit b-clair');
const erreur = () => S.err ? `<p class="b-err" role="alert">${t(S.err)}</p>` : '';
const hero = (a, b = '') => `<div class="b-hero">${LOUP(brut('mascotte'))}${a}${b}</div>`;
const puces = pl => F.puces(pl.map(p => ({ n: p.n, absent: p.g, moi: J && p.k === J.k })), 'b-puces');
const etiquette = s => `<p class="b-etiq"><span>${t('mot_sur', { i: s.qn, n: s.tot })}</span><b class="b-m${+s.m || 1}">${t(s.m === 3 ? 'finale' : 'mult', { n: s.m })}</b></p>`;
const minuterie = () => `<div class="b-minut"><div class="b-barre"><i id="n-barre"></i></div><span data-l="t"></span></div>`;
const choixLongueur = (a, v) => `<fieldset class="b-long"><legend>${t('longueur')}</legend>${LONGUEURS.map(n => `<button type="button" class="b-btn b-petit ${v === n ? 'b-sel' : 'b-pale'}" aria-pressed="${v === n}" data-a="${a}" data-i="${n}">${t('mots_n', { n })}</button>`).join('')}</fieldset>`;
const choixCategorie = (a, v = 'a') => `<fieldset class="b-long"><legend>${t('categorie')}</legend>${CATEGORIES.map(c => `<button type="button" class="b-btn b-petit ${v === c ? 'b-sel' : 'b-pale'}" aria-pressed="${v === c}" data-a="${a}" data-i="${c}">${t('cat_' + c)}</button>`).join('')}<p>${t('cat_' + v + '_texte')}</p></fieldset>`;

/* Le billet du mot secret. Le même billet, la même couleur et la même hauteur pour tout le monde :
   quelqu'un qui regarde de loin peut pas voir qui est l’imposteur. */
const billet = (x, ouvert) => { const [a, b] = !x ? ['mot_vient', ''] : x.f ? [brut('tu_es'), 'tu_es_texte'] : [x.m, 'connais'];
  return `<span class="b-sceau">${t('mot_secret')}</span><b class="b-mot">${!ouvert ? t('voir') : x ? esc(a) : t(a)}</b><span class="b-mot-dit">${!ouvert ? t('voir_texte') : b && t(b)}</span>`; };
const billetBouton = x => `<button type="button" class="b-billet" data-a="voir" aria-pressed="${!!S.voir}">${billet(x, S.voir)}</button>`;

// La feuille des indices : la même partout. etat(p) dit quoi écrire quand l'indice manque.
const feuille = (pl, { tour, moi, fini } = {}) => `<ol class="b-feuille">${pl.map(p => `<li class="${p.i === tour ? 'b-tour' : ''}">${F.jeton(p.n)}<span>${esc(p.n)}${p.i === moi ? ` (${t('toi')})` : ''}</span>${p.h ? `<b>${esc(p.h)}</b>` : `<i>${t(p.i === tour ? 'ecrit' : p.ps || p.g || fini ? 'rien_dit' : 'attend')}</i>`}</li>`).join('')}</ol>`;
const enOrdre = s => (s.o || []).map(i => s.pl.find(p => p.i === i)).filter(Boolean);
const nomDe = (s, i) => s.pl.find(p => p.i === i)?.n || '?';

const vueVotes = s => {
  const cibles = enOrdre(s).map(p => ({ p, f: Object.keys(s.vo).filter(k => s.vo[k] === p.i).map(k => nomDe(s, k)) })).filter(x => x.f.length).sort((a, b) => b.f.length - a.f.length);
  return `<h2 class="b-h2">${t('votes_titre')}</h2>${cibles.length ? `<ul class="b-accuses">${cibles.map(x => `<li>${F.jeton(x.p.n, 'fx-gros')}<b>${esc(x.p.n)}</b><em>${t('votes_n', { n: x.f.length })}</em><span>${F.votants(x.f)}</span></li>`).join('')}</ul>` : `<p class="b-carte">${t('aucun_vote')}</p>`}`;
};
const vueImposteur = s => `<div class="b-hero b-demasque"><div class="fx-tremble">${LOUP(brut('mascotte'))}</div><p>${t('imposteur_etait')}</p><h1 class="b-grandnom fx-suspense">${F.jeton(nomDe(s, s.im), 'fx-gros')} ${esc(nomDe(s, s.im))}</h1><p class="fx-suspense">${t(s.dm ? 'demasque' : s.eg ? 'sauve_egal' : 'sauve')}</p></div>`;
const vueDevoile = s => etiquette(s) + (s.st ? vueImposteur(s) : vueVotes(s));
const rangs = pl => { const l = pl.slice().sort((a, b) => b.s - a.s); return l.map(p => ({ ...p, rang: l.findIndex(x => x.s === p.s) + 1 })); };
const tableau = (pl, k) => F.rangs(pl, { cls: 'b-tableau', moi: k, nb: brutNb });
const monRang = (pl, k) => {
  const p = k && rangs(pl).find(p => p.k === k); if (!p) return `<h2>${t('pointage')}</h2>`;
  return `<h2>${!p.s ? t('pointage') : p.rang > 1 ? t('rang', { n: p.rang }) : t(rangs(pl).filter(x => x.rang === 1).length > 1 ? 'egal_tete' : 'mene')}</h2><p>${p.d ? t('gain', { n: p.d }) : t('gain_0')} ${t('total', { n: p.s })}</p>`;
};
const vuePoints = (s, k) => {
  const nom = nomDe(s, s.im), dit = [t(s.tr_ ? 'roule_n' : 'roule_0', { nom, n: s.tr_ })];
  if (s.dm) dit.unshift(s.ok ? t('devine_oui', { essai: s.es, nom, n: M.TROUVE * s.m }) : t(s.es ? 'devine_non' : 'devine_rien', { essai: s.es, nom, n: M.TROMPE * s.m })); else dit.unshift(t(s.eg ? 'sauve_egal' : 'sauve'));
  return `${etiquette(s)}<div class="b-billet b-ouvert"><span class="b-sceau">${t('le_mot')}</span><b class="b-mot">${esc(s.mot)}</b></div>${dit.map(x => `<p class="b-dit">${x}</p>`).join('')}
<section class="b-carte">${monRang(s.pl, k)}${tableau(s.pl, k)}</section>`;
};
const vueFin = (s, k) => {
  const g = M.gagnants(s.pl);
  return `<div class="b-petithero">${hero(`<h1 class="b-grandnom fx-titre-fin">${t(g.length > 1 ? 'egalite' : 'gagne', { noms: noms(g) })}</h1>`)}</div>
${F.podium(s.pl, { moi: k, nb: brutNb })}
${soiree(s)}${s.bons?.length ? `<h2 class="b-h2">${t('palmares')}</h2><ol class="b-feuille b-bilan">${s.bons.map(b => `<li><b>${esc(b.m)}</b><span>${t('bilan_' + b.q, { nom: b.n })}</span></li>`).join('')}</ol>` : ''}`;
};

const regles = () => `<details class="b-carte"><summary>${t('comment')}</summary><ol>${D().ui.regles.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>`;
const COCHE = '<div class="fx-coche" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M6 17l7 7L26 9"/></svg></div>';
const quiReste = s => { const l = s.pl.filter(p => !p.g && !p.w); return l.length > 1 ? F.puces(l.map(p => ({ n: p.n, fait: p.ok, attend: !p.ok }))) : ''; };

const VUES = {
change: () => vueChange(S.va),
accueil() {
  const h = lire('hote', REPRISE), j = lire('joueur', REPRISE), u0 = lire('un', REPRISE), u = u0?.ph === 'fin' ? null : u0;
  const ap = G?.voir(), rep = ap ? null : h ? ['reprise_h', t('reprendre_h', { code: h.H.c })] : j ? ['reprise_j', t('reprendre_j', { code: j.code })] : u ? ['reprise_u', t('reprendre_u')] : null;
  return `${hero(`<h1>${t('titre')}</h1>`, `<p>${t('accroche')}</p>`)}
${S.err ? `<div class="b-carte">${erreur()}</div>` : ''}
${R.surClaude ? `<div class="b-carte"><p>${t('essai_prive')}</p>${SITE_PUBLIC ? `<a class="b-btn" href="${SITE_PUBLIC}" target="_blank" rel="noopener">${t('b_site')}</a>` : ''}</div>` : ''}
${ap ? `<div class="b-carte b-reprise"><p>${gt(ap.c ? 'suite_code' : 'suite', { code: ap.c })}</p><button type="button" class="b-btn" data-a="g_suite">${gt('b_suite')}</button></div>` : ''}
${rep ? `<div class="b-carte b-reprise"><p>${rep[1]}</p>${btn(rep[0], 'b_reprendre')}</div>` : ''}
${F.tuiles(langue, { creer: 'f_creer', joindre: 'f_joindre', tele: 'f_tele', un: 'f_un' }, { fort: 'b-btn', pale: 'b-btn b-pale' })}<div class="b-pile">${R.surClaude ? '' : `<a class="b-btn b-clair" href="${FOLLERIES}">${t('b_folleries')}</a>`}</div>
<details class="b-carte"><summary>${t('comment')}</summary><ol>${D().ui.regles.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p>${t('regles_plus')}</p><p class="b-menu">${t(R.surClaude ? 'prive' : 'relais')}</p></details>
${codesLangue.length > 1 ? `<fieldset class="b-long"><legend>${t('langue')}</legend>${codesLangue.map(c => `<button type="button" class="b-btn b-petit ${c === langue ? 'b-sel' : 'b-pale'}" aria-pressed="${c === langue}" data-a="langue" data-i="${esc(c)}">${esc(LANGUES[c].nom)}</button>`).join('')}</fieldset>` : ''}
${options.quitter ? btn('sortir', 'quitter', 'b-clair') : ''}`;
},
creer: () => `${haut(retour())}<form id="f-creer" class="b-carte"><h2>${t('creer_titre')}</h2><p>${t('creer_texte')}</p>
<label for="n-nom">${t('ton_nom')}</label><input id="n-nom" maxlength="14" autocomplete="off" enterkeyhint="go" value="${esc(S.nom)}" data-foyer>${erreur()}
<button class="b-btn">${t('b_ouvrir')}</button></form>`,
joindre: () => `${haut(retour())}<form id="f-joindre" class="b-carte"><h2>${t('joindre_titre')}</h2>
<label for="n-code">${t('code')}</label><input id="n-code" class="b-code" maxlength="14" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(S.code)}" ${S.code ? '' : 'data-foyer'}>
<label for="n-nom">${t('ton_nom')}</label><input id="n-nom" maxlength="14" autocomplete="off" enterkeyhint="go" value="${esc(S.nom)}" ${S.code ? 'data-foyer' : ''}>${erreur()}
<button class="b-btn">${t('b_embarquer')}</button></form>${G && S.invite ? G.boutonApp({ langue, P: 'b-', code: S.code }) : ''}`,
attente: () => `${haut(retour())}${hero(`<h2>${t(S.msg, { code: S.code })}</h2>`)}`,
noms: () => `${haut(retour())}<form id="f-noms" class="b-carte"><h2>${t('qui_joue')}</h2><p>${t('un_texte')}</p>
${S.gang.map((n, i) => `<div class="b-joueur"><input id="n-j${i}" aria-label="${t('joueur_n', { n: i + 1 })}" placeholder="${t('joueur_n', { n: i + 1 })}" maxlength="14" autocomplete="off" value="${esc(n)}">${S.gang.length > M.MIN_JOUEURS ? `<button type="button" class="b-btn b-pale b-x" data-a="retirer" data-i="${i}" aria-label="${t('retirer')}">×</button>` : ''}</div>`).join('')}
${S.gang.length < M.MAX_JOUEURS ? btn('ajouter', 'b_ajouter', 'b-pale') : ''}${choixLongueur('long_un', S.long || 4)}${choixCategorie('cat_un', S.cat)}${erreur()}<button class="b-btn">${t('b_go')}</button></form>${jeux()}`,
un() {
  const qui = L.ordre[L.pos], nom = L.pl[qui]?.n, s = etatUn(), tete = haut(S.sur ? '' : btn('sur', 'quitter', 'b-petit b-clair')) + confirmation();
  switch (L.ph) {
  case 'passe': return `${tete}${etiquette(s)}<div class="b-passe"><p>${t('passe')}</p><p class="b-geant">${esc(nom)}</p><p>${t('regardez')}</p></div>${btn('un_moi', 'cest_moi')}<p class="b-dit">${L.etape === 'indice' ? t('regarde_mot') : t('vote_de', { nom })}</p>`;
  case 'indice': return `${tete}${etiquette(s)}<div class="b-billet b-ouvert">${billet(qui === L.im ? { f: 1 } : { m: L.mots[L.i].m }, true)}</div>${formulaire()}${L.pos ? `<h2 class="b-h2">${t('indices')}</h2>${feuille(enOrdre(s).slice(0, L.pos))}` : ''}`;
  case 'table': return `${tete}${etiquette(s)}<h2 class="b-h2">${t('vote_titre')}</h2>${feuille(enOrdre(s), { fini: 1 })}<p class="b-dit">${t('table_texte')}</p>${btn('un_voter', 'b_voter')}`;
  case 'vote': return `${tete}${etiquette(s)}<h2 class="b-h2">${t('vote_de', { nom })}. ${t('vote_titre')}</h2>${listeVotes(s, 'u' + qui)}`;
  case 'devoile': return `${tete}${vueDevoile(s)}${btn('un_suite', L.st && !L.d.demasque ? 'b_points' : 'b_suivant')}`;
  case 'chance': return `${tete}${etiquette(s)}<h2 class="b-h2">${t('un_chance', { nom: L.pl[L.im].n })}</h2>${formChance(s)}${feuille(enOrdre(s), { fini: 1 })}`;
  case 'points': return `${tete}${vuePoints(s)}${btn('un_mot', L.i + 1 < L.mots.length ? 'b_suivant_mot' : 'b_gagnant')}`;
  case 'fin': return `${vueFin(s)}<div class="b-pile">${btn('un_encore', 'b_rejouer')}${jeux()}${btn('un_quitter', 'menu', 'b-pale')}${versFolleries()}</div>`;
  }
}
};
const formulaire = () => `<form id="f-rep" class="b-carte"><label for="n-rep">${t('ton_indice')}</label><input id="n-rep" maxlength="${M.MAX_INDICE}" autocomplete="off" autocapitalize="none" enterkeyhint="send" placeholder="${t('indice_ph')}" data-foyer>${erreur()}<button class="b-btn">${t('b_envoyer')}</button></form>`;
const formChance = s => `<form id="f-chance" class="b-carte"><h2>${t('chance_titre')}</h2><p>${t('chance_texte', { n: M.TROUVE * s.m })}</p><label for="n-rep">${t('chance_champ')}</label><input id="n-rep" maxlength="${M.MAX_INDICE + 6}" autocomplete="off" autocapitalize="none" enterkeyhint="send" data-foyer>${erreur()}<button class="b-btn">${t('b_deviner')}</button></form>`;
const listeVotes = (s, moi, vote) => `<div class="b-suspects">${enOrdre(s).filter(p => p.i !== moi).map(p => `<button type="button" class="b-suspect ${p.i === vote ? 'b-sel' : ''}" aria-pressed="${p.i === vote}" data-a="voter" data-i="${esc(p.i)}">${F.jeton(p.n)}<span>${esc(p.n)}</span>${p.h ? `<b>${esc(p.h)}</b>` : `<i>${t('rien_dit')}</i>`}</button>`).join('')}</div>`;
const question = oui => `<div class="b-carte b-sur" role="alertdialog"><p>${t(H ? 'sur_h' : 'sur_j')}</p><div class="b-duo">${btn(oui, 'b_oui')}${btn('pas_sur', 'b_non', 'b-pale')}</div>${oui === 'quitter' && enCours() ? jeux() : ''}</div>`;
const confirmation = () => S.sur === true ? question('quitter') : S.sur === 'c' && enCours() ? jeux() : '';
// À la fin d'une partie. Sur plusieurs cells, la question se pose à la place du bouton : l'hôte qui s'en va ferme la partie de tout le monde.
const versFolleries = () => R.surClaude ? '' : S.sur === 'f' ? question('folleries_oui') : btn('folleries', 'b_folleries', 'b-clair');
const autreVersion = () => { const l = H.pl.filter(p => p.ov && !p.g).map(p => p.n); return l.length ? `<div class="b-carte b-sur"><p>${t('version_h', { n: l.length, noms: noms(l) })}</p></div>` : ''; };
const seul = () => H && !H.pz && !['salon', 'fin'].includes(H.ph) && !H.mq && !H.pl.some(p => !p.g && p.k !== H.moi?.k) ? message('manque', 'seul_texte') : '';
const arretable = () => !!H && !H.pz && !['salon', 'fin'].includes(H.ph);
const bPause = () => arretable() ? Z.bouton(langue, 'b-btn b-petit b-clair') : '';
const dansPartie = () => !!J?.hs && !H && !['salon', 'fin', 'ferme'].includes(J.hs.ph) && J.hs.pl.some(p => p.k === J.k);
const bReviens = () => dansPartie() && !J.ab ? Z.reviens(langue, 'b-btn b-petit b-clair') : '';
const surPartis = s => s.pz ? '' : Z.partis(langue, s.pl.filter(p => p.ab).map(p => p.n));
const surPause = s => s.pz ? Z.bandeau(langue, { hote: !!H, absents: s.pl.filter(p => p.g).map(p => p.n), cls: 'b-btn' }) : '';
const message = (a, b, v, boutons = '') => `<section class="b-carte"><h2>${t(a, v)}</h2><p>${t(b, v)}</p>${boutons}</section>`;
const passer = k => `<div class="b-hote">${btn('h_passer', k, 'b-petit b-clair')}</div>`;
const suivantHote = s => s.mq ? btn('h_finir', 'b_finir', 'b-pale') : btn('h_passer', s.qn < s.tot ? 'b_suivant_mot' : 'b_gagnant');
const manque = s => s.mq ? message('manque', 'manque_texte') : '';

// ---------- ce que ce cell est seul à savoir ----------
const moiDans = s => s?.pl.find(p => p.k === J?.k);
let boite = {};
function secret(s) {   // {m: mot} ou {f: 1}, et x : numéro de l'indice refusé
  const moi = moiDans(s), e = moi && s.env?.[moi.i]; if (!e) return null;
  if (boite.e !== e) boite = { e, v: X.ouvrir(e, s.p, J.cle.sec, [s.g, s.e, moi.i].join()) };
  return boite.v;
}
const reponses = s => J.rep.r === s.r ? J.rep : (J.rep = { r: s.r, n: 0 });
const enRoute = (s, moi) => { const r = reponses(s); return !!r.a && !moi.h && secret(s)?.x !== r.n; };    // envoyé, pas encore affiché
const refuse = (s, moi) => { const r = reponses(s); return !!r.a && !moi.h && secret(s)?.x === r.n; };
const monTour = s => { const moi = moiDans(s); return !!moi && !moi.h && !moi.w && (s.tour === moi.i || !!moi.ps); };

function vueJeu() {
  const s = J.hs, k = J.k; if (s?.ph === 'fin') J.fin = s; else if (s && s.ph !== 'ferme' && !s.va) J.fin = null;
  const reste = J.fin && !H ? vueFin(J.fin, k) : ''; let tete = haut(`<span class="b-moi-puce">${esc(J.nom)}</span>${S.sur ? '' : bPause() + btn('sur', 'quitter', 'b-petit b-clair')}`) + confirmation();
  if (s && s.ph !== 'ferme' && !H && s.ver !== VERSION) tete += `<div class="b-carte b-sur"><p>${t('version_j')}</p>${btn('recharger', 'b_recharger')}</div>`;
  if (H) tete += autreVersion() + seul();
  if (s?.pz) tete += surPause(s); else if (s && !J.ab && s.ph !== 'ferme') tete += surPartis(s);
  if (s?.va || !s && J.va && Date.now() - J.va < 600000) return haut(retour()) + vueChange('va_joueur') + reste;
  if (!s && reste) return tete + reste + `<p class="b-dit">${t('fin_seule')}</p><div class="b-pile">${versFolleries()}</div>`;
  if (!s) return tete + (J.trouve ? message('hote_parti', 'hote_parti2') : message('introuvable', 'introuvable2', { code: J.code }, `<div class="b-pile">${btn('reessayer', 'b_reessayer')}${btn('autre_code', 'b_autre', 'b-pale')}</div>`));
  if (s.ph === 'ferme') return haut(retour()) + message('fermee', reste ? 'fin_seule' : 'accroche') + reste;
  if (J.ab) return tete + Z.parti(langue, 'b-btn');
  const moi = moiDans(s), refus = s.ref?.[k];
  if (!moi && refus === 'nom') return tete + message('nom_pris', 'nom_pris2', { nom: J.nom }, btn('autre_code', 'b_autre_nom'));
  if (!moi && refus) return tete + message('plein', 'plein2');
  if (!moi) return tete + hero(`<h2>${t('connexion', { code: J.code })}</h2>`);
  if (moi.w) return tete + hero(`<h2>${t(s.qn < s.tot ? 'prochaine' : 'prochaine_partie')}</h2>`);
  switch (s.ph) {
  case 'salon': return tete + (H ? salonHote(s) : `${hero(`<h2>${t('salon_attente')}</h2>`, `<p>${t('salon_attente2')}</p><p>${t('categorie')} : <b>${t('cat_' + (s.k || 'a'))}</b></p>${Z.ligneRythme(langue, s.ry)}`)}${puces(s.pl)}${enChemin(s)}${regles()}`);
  case 'indices': {
    const x = secret(s); let corps;
    if (monTour(s) && !enRoute(s, moi)) { if (refuse(s, moi) && !S.err) S.err = 'e_mot'; corps = `<h2 class="b-h2">${t('a_toi')}</h2>${moi.ps ? `<p class="b-dit">${t('passe_tour')}</p>` : ''}${formulaire()}`; }
    else corps = `<h2 class="b-h2">${moi.h || !monTour(s) ? t('a_nom', { nom: nomDe(s, s.tour) }) : t('envoye')}</h2>`;
    return `${tete}${etiquette(s)}${billetBouton(x)}${minuterie()}${corps}${feuille(enOrdre(s), { tour: s.tour, moi: moi.i })}${H ? passer('b_tour') : ''}`;
  }
  case 'vote': return `${tete}${etiquette(s)}${minuterie()}<h2 class="b-h2">${t('vote_titre')}</h2><p class="b-dit">${t('vote_jasez')}</p>${listeVotes(s, moi.i, reponses(s).v)}
<p class="b-dit">${moi.ok ? t('vote_ok') : ''} <span data-l="votes"></span></p>${billetBouton(secret(s))}${H ? passer('b_passer') : ''}`;
  case 'devoile': return tete + vueDevoile(s) + (H ? passer('b_passer') : '');
  case 'chance': return `${tete}${etiquette(s)}${minuterie()}${s.im === moi.i ? (reponses(s).c ? message('envoye', 'chance_titre') : formChance(s)) : message('chance_de', 'chance_autres', { nom: nomDe(s, s.im) })}${feuille(enOrdre(s), { moi: moi.i, fini: 1 })}${H ? passer('b_passer') : ''}`;
  case 'points': return tete + manque(s) + vuePoints(s, k) + (H ? suivantHote(s) : '');
  case 'fin': return tete + vueFin(s, k) + (H ? `<div class="b-pile">${btn('h_encore', 'b_rejouer')}${jeux()}${versFolleries()}</div>` : `<p class="b-dit">${t('attente_rejouer')}</p><div class="b-pile">${versFolleries()}</div>`);
  }
  return tete;
}
function salonHote(s) {
  const n = s.pl.filter(p => !p.g).length, manque = M.MIN_JOUEURS - n;
  return `<section class="b-carte"><h2>${t('salon_titre')}</h2>
${R.surClaude ? `<p>${t('salon_prive')}</p>` : `<div class="b-inviter"><div id="n-qr" role="img" aria-label="${t('qr')}"></div><p>${t('salon_qr', { site: '|' }).replace('|', F.site(FOLLERIES.replace(/^https?:\/\//, '')))}</p></div>`}
<p class="b-codegros">${esc(H.c)}</p>${R.surClaude || H.tele ? '' : btn('inviter', S.copie ? 'copie' : 'b_inviter', 'b-pale')}</section>
${puces(s.pl)}${enChemin(s)}<p class="b-dit">${t('joueurs_n', { n })}. ${manque > 0 ? t('encore_n', { n: manque }) : t('salon_pret')}</p>
<div class="b-reglages">${choixLongueur('h_long', H.tot)}${choixCategorie('h_cat', H.cat)}${Z.choixRythme(langue, 'b-', H.ry)}</div>${`<div class="fx-pied">${btn('h_partir', 'b_partir', '', manque > 0 ? 'disabled' : '')}</div>`}${jeux()}
<p class="b-dit">${t(H.tele ? 'garder_tele' : 'garder_cell')}</p>`;
}
// L'écran télé : il tient la partie et montre ce que tout le monde a le droit de voir. Jamais le mot ni l’imposteur avant le dévoilement.
function vueTele(s) {
  const tete = haut(`<span class="b-moi-puce">${t('code_de', { code: H.c })}</span>${S.sur ? '' : bPause() + btn('sur', 'quitter', 'b-petit b-clair')}`) + confirmation() + autreVersion() + seul() + surPause(s) + surPartis(s);
  switch (s.ph) {
  case 'salon': return `${tete}<div class="b-deux">${hero(`<h1>${t('titre')}</h1>`)}<div>${salonHote(s)}</div></div>`;
  case 'indices': return `${tete}${etiquette(s)}${minuterie()}<h2 class="b-h2">${t('a_nom', { nom: nomDe(s, s.tour) })}</h2>${feuille(enOrdre(s), { tour: s.tour })}<p class="b-dit">${t('tele_mot')}</p>${passer('b_tour')}`;
  case 'vote': return `${tete}${etiquette(s)}${minuterie()}<h2 class="b-h2">${t('vote_titre')}</h2>${feuille(enOrdre(s), { fini: 1 })}<p class="b-dit">${t('tele_voter')} <span data-l="votes"></span></p>
${F.puces(s.pl.filter(p => !p.w).map(p => ({ n: p.n, absent: p.g, fait: p.ok, attend: !p.ok })), 'b-puces')}${passer('b_passer')}`;
  case 'devoile': return tete + vueDevoile(s) + passer('b_passer');
  case 'chance': return `${tete}${etiquette(s)}${minuterie()}${message('chance_de', 'chance_autres', { nom: nomDe(s, s.im) })}${feuille(enOrdre(s), { fini: 1 })}${passer('b_passer')}`;
  case 'points': return tete + manque(s) + vuePoints(s) + suivantHote(s);
  case 'fin': return `${tete}${vueFin(s)}<div class="b-pile">${btn('h_encore', 'b_rejouer')}${jeux()}${versFolleries()}</div>`;
  }
  return tete;
}
const brouillon = () => {
  if (S.v !== 'jeu' || !J?.hs) return S.saisie || '';
  const s = J.hs, moi = moiDans(s); if (J.brouillon?.r === s.r + s.ph) return J.brouillon.t; return moi && s.ph === 'indices' && refuse(s, moi) ? reponses(s).a : '';
};

// ---------- hôte ----------
async function ouvrir(nom, reprise, tele, ap) {
  C.charger();
  const n = ++essai;
  aller('attente', { msg: 'ouverture' });
  reprisA = reprise ? Date.now() : 0;
  H = reprise ? reprise.H : { g: rid(), cle: X.paire(), ne: 0, c: '', ph: 'salon', pl: [], no: 0, r: 0, qn: 0, tot: 4, mots: [], ordre: [], fois: {}, rep: {}, tenu: {}, passe: {}, votes: {}, t: 0, tm: 1, bons: [], ref: {}, cat: S.cat || 'a', ry: Z.rythme(), ...(tele ? { tele: 1 } : {}) };
  if (reprise) J = reprise.J; else if (tele) J = null; else { J = { k: ap?.k || rid(), nom, cle: X.paire(), rep: {}, trouve: true }; H.moi = { k: J.k, n: nom, p: J.cle.pub, rep: J.rep }; }
  if (J) { J.hs = null; H.moi.rep = J.rep; } HE = etat();
  if (G) H.gr ||= ap?.gr || G.neuf(); if (ap) H.so = G?.soir(ap.so); if (ap) H.att = { l: ap.pl || [], fin: Date.now() + 45000 };
  for (let i = 0; ; i++) {
    if (!reprise) H.c = ap ? ap.c : M.melanger(D().codes)[0] + (10 + Math.random() * 90 | 0);
    try { const x = await R.joindre(JEU, H.c, 'hote', { force: !!(reprise || ap) }); if (n !== essai) return x.leave(); salle = x; break; }
    catch (e) {
      if (n !== essai) return;
      if (e?.code === 'pris' && i < 4) continue;
      H = J = null; actif(''); return aller('accueil', { err: e?.code === 'module' ? 'e_module' : 'e_salle' });
    }
  }
  actif('h'); pairs = []; envoye = ''; S.v = H.tele ? 'tele' : 'jeu'; S.err = ''; S.voir = false;
  salle.onPeers(c => { pairs = c.peers; recevoir(); });
  if (G) { G.effacer(); if (salle.clients) lien = G.lier(salle.clients, H.c, 'hote', { j: JEU, g: H.gr.id, n: H.gr.n }); }
  clearInterval(horloge); horloge = setInterval(tic, 1000);
  recevoir(); eveil();
}
const joue = p => H.ordre.includes(p.id);
const presents = () => H.pl.filter(p => !p.g && joue(p));
const parId = id => H.pl.find(p => p.id === id);
const leMot = () => H.mots[H.qn - 1];
function recevoir() {
  if (!H) return;
  const vus = new Map();
  for (const p of [...pairs, ...(H.moi ? [{ ici: 1, presence: { r: 'j', d: 1, ver: VERSION, ...H.moi } }] : [])]) {
    const x = p.presence || {};
    if (x.r !== 'j' || typeof x.k !== 'string' || typeof x.n !== 'string' || p.kind === 'agent') continue;
    const n = x.n.trim().slice(0, 14); if (!n || x.k.length > 20) continue;
    if (x.k === H.moi?.k && !p.ici) continue;                       // personne d'autre peut se faire passer pour l'hôte
    if (!vus.has(x.k) || (x.d || 0) > (vus.get(x.k).d || 0)) vus.set(x.k, { ...x, n, coupe: p.coupe, ici: p.ici });
  }
  // Les joueurs connus d'abord, pour qu'un nouveau venu prenne pas la place ou le nom de quelqu'un.
  // Cet appareil vient d'être rechargé : il entend encore personne, mais la gang est pas partie. Même sursis que pour un cell coupé.
  const grace = Date.now() - reprisA < 30000;
  for (const pl of H.pl) {
    const v = vus.get(pl.k), avant = pl.c; pl.g = v ? (v.ab ? 1 : 0) : grace && !pl.g ? 0 : 1; if (v) pl.ab = v.ab ? 1 : 0; pl.c = v ? (v.coupe ? 1 : 0) : pl.g ? 0 : 1;
    if (avant && !pl.c && !pl.g && H.tour === pl.id && H.ph === 'indices') H.t = Math.max(H.t, T_RETOUR);
  }
  if (H.ph === 'salon') H.pl = H.pl.filter(p => !p.g);
  H.ref = {};
  for (const x of vus.values()) {
    let pl = H.pl.find(p => p.k === x.k);
    if (!pl && x.ab) continue;   // sorti de la liste pendant qu'il était parti : il rembarque en revenant
    if (!pl) {
      const meme = H.pl.find(p => cleNom(p.n) === cleNom(x.n));
      if (meme && (!meme.g && !meme.c || meme.ab && vus.has(meme.k))) { H.ref[x.k] = 'nom'; continue; }
      if (meme) { pl = meme; pl.k = x.k; pl.g = pl.c = 0; }
      else {
        if (H.pl.filter(p => !p.g).length >= M.MAX_JOUEURS) { H.ref[x.k] = 'plein'; continue; }
        pl = { id: 'j' + ++H.no, k: x.k, n: x.n, s: 0, d: 0, g: 0 }; H.pl.push(pl);
      }
    }
    pl.ov = x.ver !== VERSION ? 1 : 0;
    if (X.valide(x.p)) pl.p = x.p;
    if (x.g && H.g && x.g !== H.g) continue;   // réponses d'une autre partie
    ecouter(pl, x.ici ? x.rep : typeof x.x === 'string' && pl.p ? ouvrirRep(pl, x.x) : null);
  }
  if (H.mq && H.pl.filter(p => !p.g).length >= M.MIN_RONDE) { H.mq = 0; H.t = Math.min(H.t, 3); }   // la gang est revenue : on repart
  if (H.ph === 'indices' && !H.pz && !tourBon()) prochain();   // sur pause, celui dont le cell dort perd pas son tour
  const la = presents();
  if (H.ph === 'vote' && la.length && la.every(p => H.votes[p.id])) H.t = Math.min(H.t, 3);
  if (H.ph === 'chance' && !H.pz && (H.es || !la.some(p => p.id === H.im))) return suite();
  pousser();
}
const lus = new Map();   // une enveloppe déjà ouverte est pas rouverte chaque fois
function ouvrirRep(pl, x) { const v = lus.get(pl.id); if (v?.x === x && v.p === pl.p) return v.o; const o = X.ouvrir(x, pl.p, H.cle.sec); lus.set(pl.id, { x, p: pl.p, o }); return o; }
function ecouter(pl, o) {
  if (!o || typeof o !== 'object' || o.r !== H.r || !joue(pl)) return;
  if (H.ph === 'indices' && !H.rep[pl.id] && (H.tour === pl.id || H.passe[pl.id]) && typeof o.a === 'string' && o.a.trim() && H.tenu[pl.id] !== o.n) {
    const brut = M.polir(o.a), bon = M.polir(C.corriger(brut, H.pl.map(p => p.n)));
    // Refusé en silence : seul ce joueur l'apprend, dans son enveloppe. Si c'est l’imposteur qui est tombé dessus, personne le voit.
    if (M.interdit(brut, leMot()) || M.interdit(bon, leMot())) { H.tenu[pl.id] = o.n; H.ne++; }
    else H.rep[pl.id] = bon;
  }
  if (H.ph === 'vote' && typeof o.v === 'string' && o.v !== pl.id && H.ordre.includes(o.v)) H.votes[pl.id] = o.v;
  if (H.ph === 'chance' && pl.id === H.im && typeof o.c === 'string' && o.c.trim() && !H.es) { H.es = o.c.trim().slice(0, M.MAX_INDICE + 6); if (!H.pz) suite(); }
}
const tourBon = () => H.tour && !H.rep[H.tour] && !H.passe[H.tour] && !parId(H.tour)?.g;
// Le prochain sans indice. Quelqu'un d'absent est sauté, et repris plus tard s'il revient avant le vote.
function prochain() {
  const id = H.ordre.find(id => !H.rep[id] && !H.passe[id] && !parId(id)?.g);
  if (!id) { H.tour = null; H.ph = 'vote'; H.t = H.tm = Z.temps(H, T_VOTER, 'e'); return; }
  H.t = H.tm = Z.temps(H, H.tour ? T_TOUR : T_PREMIER, 'e'); H.tour = id;
}
let gel = 0;
function tic() {
  if (!H || H.ph === 'salon' || H.ph === 'fin') return;
  if (H.pz) { if (++gel % 60 === 0) envoye = ''; return pousser(); }   // sur pause; la partie est regardée comme fraîche même après une longue pause
  if (!presents().some(p => p.k !== H.moi?.k)) return pousser();   // tout le monde est parti : on met en pause
  if (salle?.enLigne && !salle.enLigne()) return pousser();       // cet appareil a perdu le réseau : le temps des autres arrête
  if (parId(H.ph === 'indices' ? H.tour : H.ph === 'chance' ? H.im : '')?.c) return pousser();   // on attend celui dont c'est le tour s'il vient de tomber (30 s)
  if (--H.t <= 0) return suite();
  pousser();
}
function finir() { if (H.ph === 'fin') return; H.ph = 'fin'; H.mq = 0; if (G) H.so = G.victoire(H.so, H.pl); pousser(); }
function nouvelleManche() {
  if (H.qn >= H.tot) { return finir(); }
  const ids = H.pl.filter(p => !p.g).map(p => p.id);
  if (ids.length < M.MIN_RONDE) { H.mq = 1; H.t = H.tm; return pousser(); }
  H.qn++; H.r++; H.ne++; H.im = M.choisirImposteur(ids, H.fois); H.fois[H.im] = (H.fois[H.im] || 0) + 1;
  Object.assign(H, { mq: 0, ph: 'indices', ordre: M.ordonner(ids, H.im), tour: null, rep: {}, tenu: {}, passe: {}, votes: {}, es: '', st: 0, dep: null });
  H.pl.forEach(p => { p.d = 0; }); prochain(); pousser();
}
function suite() {
  if (H.ph === 'indices') { if (H.tour) H.passe[H.tour] = 1; prochain(); }
  else if (H.ph === 'vote') { H.dep = M.depouiller(H.votes, H.im); H.ph = 'devoile'; H.st = 0; H.t = H.tm = Z.temps(H, T_VOTES, 'l'); }
  else if (H.ph === 'devoile') {
    if (!H.st) { H.st = 1; H.t = H.tm = Z.temps(H, T_IMPOSTEUR, 'l'); }
    else if (H.dep.demasque && !parId(H.im)?.g) { H.ph = 'chance'; H.t = H.tm = Z.temps(H, T_CHANCE, 'e'); }
    else compter();
  }
  else if (H.ph === 'chance') compter();
  else if (H.ph === 'points') return nouvelleManche();
  pousser();
}
function compter() {
  H.devine = H.dep.demasque && M.trouve(H.es, leMot(), C.connu);
  const d = M.pointer(H.dep, H.im, H.ordre.filter(id => id === H.im || !parId(id)?.g), H.devine, M.multDe(H.qn, H.tot));
  H.pl.forEach(p => { p.d = d[p.id] || 0; p.s += p.d; });
  H.bons.push(bilan(leMot(), parId(H.im)?.n || '?', H.dep, H.devine)); H.ph = 'points'; H.t = H.tm = Z.temps(H, T_POINTS, 'l');
}
const bilan = (mot, n, d, devine) => ({ m: mot.m, n, q: !d.demasque ? 'sauve' : devine ? 'devine' : 'gang' });

/* Ce que tout le monde reçoit. Rien ici dit le mot ou l’imposteur avant le dévoilement :
   ces deux-là voyagent seulement dans env, une enveloppe scellée par joueur, toutes de la même taille. */
function etat() {
  const ronde = H.ph !== 'salon' && H.ph !== 'fin', cache = ronde && H.ph !== 'points';
  const s = { c: H.c, ver: VERSION, g: H.g, k: H.cat, ph: H.ph, r: H.r, qn: H.qn, tot: H.tot, m: M.multDe(H.qn, H.tot), t: Math.max(0, H.t), tm: H.tm, ry: H.ry || 'n', ...(H.pz && { pz: 1 }), p: H.cle.pub, e: H.ne,
    pl: H.pl.map(p => ({ k: p.k, i: p.id, n: p.n, s: p.s, ...(H.ph === 'points' && { d: p.d }), ...(p.g && { g: 1 }), ...(p.g && p.ab && { ab: 1 }), ...(H.ph === 'vote' && H.votes[p.id] && { ok: 1 }), ...(cache && H.rep[p.id] && { h: H.rep[p.id] }), ...(H.ph === 'indices' && H.passe[p.id] && { ps: 1 }), ...(cache && !joue(p) && { w: 1 }) })) };
  if (Object.keys(H.ref).length) s.ref = H.ref;
  if (cache) s.o = H.ordre;
  if (H.ph === 'indices') s.tour = H.tour;
  if (H.ph === 'indices' || H.ph === 'vote') s.env = Object.fromEntries(H.pl.filter(p => p.p && joue(p)).map(p => [p.id, X.sceller({ ...(p.id === H.im ? { f: 1 } : { m: leMot().m }), ...(H.tenu[p.id] && { x: H.tenu[p.id] }) }, p.p, H.cle.sec, TAILLE, [H.g, H.ne, p.id].join())]));
  if (H.ph === 'devoile') { s.st = H.st; if (!H.st) s.vo = H.votes; }
  if (H.ph === 'devoile' && H.st || H.ph === 'chance' || H.ph === 'points') Object.assign(s, { im: H.im, dm: H.dep.demasque ? 1 : 0, eg: !H.dep.demasque && maxEgal(H.votes, H.im) ? 1 : 0 });
  if (H.ph === 'points') Object.assign(s, { mot: leMot().m, es: H.es, ok: H.devine ? 1 : 0, tr_: H.dep.trompes.length, ...(H.mq && { mq: 1 }) });
  if (H.ph === 'fin' && H.so) s.so = H.so;
  if (H.ph === 'fin') s.bons = H.bons;
  return s;
}
// Vrai seulement si l’imposteur était en tête, à égalité avec quelqu'un d'autre.
function maxEgal(votes, im) { const n = {}; for (const v of Object.values(votes)) n[v] = (n[v] || 0) + 1; const max = Math.max(0, ...Object.values(n)); return max > 0 && n[im] === max; }
function pousser() {
  if (!H || !salle) return;
  const s = HE = marquer(etat()); if (J) J.hs = s;
  const texte = JSON.stringify(s);
  if (texte !== envoye) { envoye = texte; salle.presence({ r: 'h', s }).catch(() => {}); garder('hote', { H, J: J && { ...J, hs: null } }); }
  if (S.v === 'jeu' || S.v === 'tele') { suivre(s); dessiner(); if (J) envoiAuto(s); }
}
function partir() {
  if (H.pl.filter(p => !p.g).length < M.MIN_JOUEURS) return;
  H.pl = H.pl.filter(p => !p.g); H.pl.forEach(p => { p.s = p.d = 0; });
  H.mots = piger(H.tot, H.cat); H.qn = 0; H.bons = []; nouvelleManche();
}
function piger(n, cat) { const x = M.piger(M.deCategorie(banque(), cat), n, lire('vues-' + langue) || []); garder('vues-' + langue, x.vues); return x.pigees; }

// ---------- joueur ----------
async function joindre(code, nom, avant) {
  const n = ++essai;
  aller('attente', { msg: 'connexion', code });
  J = { code, nom, g: avant?.g, k: avant?.k || rid(), cle: avant?.cle || X.paire(), rep: avant?.rep || {}, brouillon: avant?.brouillon, gr: avant?.gr, ab: avant?.ab, hs: null, trouve: false };
  try { const x = await R.joindre(JEU, code, 'joueur'); if (n !== essai) return x.leave(); salle = x; }
  catch (e) { if (n !== essai) return; J = null; actif(''); return aller('joindre', { code, nom, err: e?.code === 'module' ? 'e_module' : 'e_joindre' }); }
  const moi = J; actif('j'); garderJ(); S.voir = false;
  if (G && salle.clients) lien = G.lier(salle.clients, code, 'joueur', { jeu: JEU, gr: () => moi.gr, hote: () => !!moi.hs && moi.hs.ph !== 'ferme', suivre: x => J === moi && suivreGang(x) });
  salle.onPeers(c => {
    if (J !== moi) return;
    const h = c.peers.find(p => p.presence?.r === 'h' && M.norm(p.presence.s?.c) === M.norm(code) && Array.isArray(p.presence.s?.pl));
    J.hs = h ? h.presence.s : null;
    if (J.hs?.va) J.va ||= Date.now();
    else if (J.hs && J.hs.ph !== 'ferme') { J.va = 0; const g = J.hs.gr; if (g && (J.gr?.id !== g[0] || J.gr.n !== g[1])) { J.gr = { id: g[0], n: g[1] }; garderJ(); } if (!J.recu) { J.recu = 1; G?.effacer(); } }
    if (h && h.presence.s.ph !== 'ferme') {
      const s = h.presence.s, neuve = s.g !== J.g;
      if (neuve) { if (J.g) { J.rep = {}; J.brouillon = null; } J.g = s.g; garderJ(); }
      // Aussi après un rechargement : on renvoie ce qu'on avait déjà répondu.
      if (neuve || J.pour !== s.p) { J.pour = s.p; envoyer(); }
    }
    if (h) J.trouve = true; else if (!J.trouve) return;
    if (J.hs?.pz) garderJ();   // une longue pause fait pas vieillir la reprise
    if (S.v === 'attente') { S.v = 'jeu'; garderRetour(); }
    if (S.v === 'jeu') { if (J.hs) suivre(J.hs); dessiner(); if (J.hs) envoiAuto(J.hs); }
  });
  salle.presence({ r: 'j', k: J.k, n: nom, p: J.cle.pub, ver: VERSION, d: Date.now(), ...(J.ab && { ab: 1 }), g: J.g || null }).catch(() => {});
  setTimeout(() => { if (J === moi && !J.trouve && S.v === 'attente') { S.v = 'jeu'; dessiner(); } }, avant?.suite ? 40000 : 10000);
  eveil();
}
// Au changement d'écran : le billet se referme et les vieilles erreurs partent. Le cell vibre quand c'est notre tour.
let vuCran = '';
function suivre(s) { const c = [s.r, s.ph, J && s.ph === 'indices' && monTour(s) ? 'moi' : ''].join(); if (c === vuCran || J?.ab) return; if (J && c.endsWith('moi') && s.tour === moiDans(s)?.i) try { navigator.vibrate?.(90); } catch {} if (!vuCran.startsWith([s.r, s.ph].join())) S.voir = false; vuCran = c; S.err = ''; }
const garderJ = () => { if (J && !H) garder('joueur', { code: J.code, nom: J.nom, g: J.g, k: J.k, gr: J.gr, ab: J.ab, cle: J.cle, rep: J.rep, brouillon: J.brouillon }); };
function envoyer() {
  garderJ();
  if (H) { H.moi.rep = J.rep; return recevoir(); }
  if (X.valide(J.hs?.p)) salle?.presence({ g: J.g || null, x: J.rep.r ? X.sceller(J.rep, J.hs.p, J.cle.sec, TAILLE_REP) : null }).catch(() => {});
}
// Vérifié ici d'abord. L’imposteur, lui, a pas de mot à comparer : c'est l'hôte qui refuse, en secret.
function faute(texte, x, pl) {
  if (!texte) return 'e_vide'; const n = M.norm(texte);
  if (n && pl.some(p => p.h && M.norm(p.h) === n)) return 'e_deja';
  return x?.m && M.interdit(texte, banque().find(y => y.m === x.m) || { m: x.m }) ? 'e_mot' : '';
}
function donner(texte) { const r = reponses(J.hs); r.a = texte; r.n++; J.brouillon = null; S.err = ''; S.voir = false; envoyer(); if (!H) dessiner(); }
function envoiAuto(s) {   // Le temps achève : ce qui est écrit part tout seul.
  if (s.pz || J.ab) return;
  if (s.t > 2 || J.brouillon?.r !== s.r + s.ph || !J.brouillon.t.trim()) return;
  const x = J.brouillon.t.trim(), moi = moiDans(s); if (!moi) return;
  if (s.ph === 'indices' && s.tour === moi.i && !enRoute(s, moi) && !moi.h && !faute(x, secret(s), s.pl)) donner(x);
  if (s.ph === 'chance' && s.im === moi.i && !reponses(s).c) deviner(x);
}
function deviner(texte) { reponses(J.hs).c = texte; J.brouillon = null; S.err = ''; envoyer(); if (!H) dessiner(); }
function fermer() {
  essai++; clearInterval(horloge); lien?.fermer(); lien = null; G?.effacer();
  if (salle) { if (H) salle.presence({ s: { c: H.c, ph: 'ferme', pl: [] } }).catch(() => {}); const x = salle; setTimeout(() => x.leave().catch(() => {}), R.surClaude ? 400 : 0); }
  if (H) garder('hote', null); else if (J) garder('joueur', null);
  salle = H = HE = J = null; pairs = []; boite = {}; lus.clear(); vuCran = ''; actif('');
}
let verrou = null;
async function eveil() { try { if (navigator.wakeLock && document.visibilityState === 'visible' && !verrou) { verrou = await navigator.wakeLock.request('screen'); verrou.addEventListener('release', () => { verrou = null; }); } } catch { verrou = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (H || J || L)) eveil(); });

// ---------- un seul cell ----------
function commencerUn(gang, n, cat = 'a', fois = {}) {
  L = { cat, fois, pl: gang.map(n => ({ n, s: 0, d: 0 })), mots: piger(n, cat), i: -1, bons: [] };
  L.so = S.so; C.charger(); actif('u'); rondeUn(); eveil();
}
function rondeUn() {
  const n = L.pl.length; L.i++; L.im = M.choisirImposteur([...Array(n).keys()], L.fois); L.fois[L.im] = (L.fois[L.im] || 0) + 1;
  Object.assign(L, { ordre: M.tourner(n, L.im), pos: 0, etape: 'indice', rep: {}, votes: {}, es: '', st: 0, d: null, devine: false }); L.pl.forEach(p => { p.d = 0; }); montrerUn('passe');
}
function finirUn() { if (G) S.so = L.so = G.victoire(L.so, L.pl); montrerUn('fin'); }
function montrerUn(ph) { L.ph = ph; garder('un', L); S.v = 'un'; S.err = S.saisie = ''; S.sur = false; dessiner(); }
const etatUn = () => ({ qn: L.i + 1, tot: L.mots.length, m: M.multDe(L.i + 1, L.mots.length), pl: L.pl.map((p, i) => ({ i: 'u' + i, n: p.n, s: p.s, d: p.d, h: L.rep[i] })), o: L.ordre.map(i => 'u' + i), bons: L.bons,
  ...(L.d && { st: L.st, vo: Object.fromEntries(Object.entries(L.votes).map(([a, b]) => ['u' + a, 'u' + b])), im: 'u' + L.im, dm: L.d.demasque, eg: !L.d.demasque && maxEgal(L.votes, L.im), mot: L.mots[L.i].m, es: L.es, ok: L.devine, tr_: L.d.trompes.length }) });
function compterUn() {
  L.devine = L.d.demasque && M.trouve(L.es, L.mots[L.i], C.connu); const d = M.pointer(L.d, L.im, [...L.pl.keys()], L.devine, M.multDe(L.i + 1, L.mots.length));
  L.pl.forEach((p, i) => { p.d = d[i]; p.s += p.d; }); L.bons.push(bilan(L.mots[L.i], L.pl[L.im].n, L.d, L.devine)); montrerUn('points');
}

// ---------- gestes ----------
const lireGang = () => S.gang.map((n, i) => app.querySelector('#n-j' + i)?.value ?? n);
const GESTES = {
  accueil() { fermer(); aller('accueil'); },
  sortir() { fermer(); options.quitter(); },
  langue(i, v) { langue = v; garder('langue', v); aller('accueil'); },
  f_creer() { aller('creer', { nom: S.nom ?? lire('nom') ?? '' }); },
  f_joindre() { aller('joindre', { nom: S.nom ?? lire('nom') ?? '', code: S.code || '' }); },
  f_un() { const g = S.gang || lire('gang') || []; aller('noms', { gang: g.concat(Array(Math.max(0, M.MIN_JOUEURS - g.length)).fill('')) }); },
  f_tele() { ouvrir(null, null, true); },
  ajouter() { S.gang = lireGang().concat(''); S.err = ''; dessiner(); app.querySelector('#n-j' + (S.gang.length - 1))?.focus(); },
  retirer(i) { S.gang = lireGang(); S.gang.splice(i, 1); dessiner(); },
  long_un(i) { S.gang = lireGang(); S.long = i; dessiner(); },
  cat_un(i, v) { S.gang = lireGang(); S.cat = v; dessiner(); },
  reprise_h() { const x = lire('hote', REPRISE); x ? ouvrir(null, x) : aller('accueil'); },
  reprise_j() { const x = lire('joueur', REPRISE); x ? joindre(x.code, x.nom, x) : aller('accueil'); },
  // On sait pas qui a le cell dans les mains : jamais rouvrir sur un mot ou un vote, on repasse par « Passe le cell à ».
  reprise_u() { L = lire('un', REPRISE); if (!L) return aller('accueil'); S.so = L.so; C.charger(); actif('u'); montrerUn(L.ph === 'indice' || L.ph === 'vote' ? 'passe' : L.ph); eveil(); },
  sur() { S.sur = true; dessiner(); }, pas_sur() { if (S.v === 'noms') S.gang = lireGang(); S.sur = false; dessiner(); },
  g_changer() { if (S.v === 'noms') S.gang = lireGang(); S.sur = 'c'; dessiner(); app.querySelector('.b-jeux')?.scrollIntoView?.({ block: 'center' }); },
  g_vers(i, id) { changerJeu(id); },
  g_suite() { const s = G.voir(); if (!s) return aller('accueil'); s.jeu ||= JEU; G.deposer(s); s.jeu === JEU ? demarrerSuite(s) : G.aller(s.jeu); },
  quitter() { if (S.v === 'un') return GESTES.un_quitter(); fermer(); aller('accueil'); },
  // L'hôte garde sa gang : elle attend pendant qu'il choisit sur la page Folleries.
  folleries() { if (G?.liste()?.length && (H || S.v === 'un')) return changerJeu(null); if (S.v === 'un') return GESTES.folleries_oui(); S.sur = 'f'; dessiner(); },
  folleries_oui() { const d = salle ? 500 : 0; GESTES.quitter(); setTimeout(() => location.assign(FOLLERIES), d || 80); },   // le temps que les autres cells apprennent le départ
  async recharger() {   // le navigateur peut garder 10 minutes les vieux fichiers : on les redemande avant de recharger
    part = true; const f = [...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => e.src || e.href).filter(u => u.startsWith(location.origin));
    try { await Promise.all([location.pathname, ...f].map(u => fetch(u, { cache: 'reload' }))); } catch {} location.reload();
  },
  reessayer() { const x = J; fermer(); joindre(x.code, x.nom, x); },
  autre_code() { const x = J; fermer(); aller('joindre', { code: x.trouve ? x.code : '', nom: x.nom }); },
  async inviter() {
    const url = lienPartie(), text = brut('invite', { code: H.c });
    try { if (navigator.share) await navigator.share({ title: brut('titre'), text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); S.copie = true; dessiner(); setTimeout(() => { S.copie = false; if (H?.ph === 'salon') dessiner(); }, 2500); } } catch {}
  },
  voir() { S.voir = !S.voir; dessiner(); },
  h_long(i) { H.tot = i; pousser(); },
  h_cat(i, v) { H.cat = S.cat = v; pousser(); },
  h_partir: partir,
  pause() { if (!arretable()) return; Z.arreter(H); pousser(); },
  reviens() { if (!dansPartie()) return; J.ab = 1; S.sur = false; garderJ(); salle?.presence({ ab: 1 }).catch(() => {}); dessiner(); self.scrollTo?.(0, 0); },
  rembarque() { if (!J) return; J.ab = 0; garderJ(); salle?.presence({ ab: null }).catch(() => {}); eveil(); dessiner(); self.scrollTo?.(0, 0); },
  h_ry(i, v) { H.ry = Z.choisir(v); pousser(); },
  repartir() { if (!H?.pz) return; Z.repartir(H); recevoir(); },
  h_passer() { if (!H.pz) suite(); },
  h_finir() { if (!H.pz) finir(); },
  h_encore() { H.ph = 'salon'; H.ordre = []; H.pl = H.pl.filter(p => !p.g); H.pl.forEach(p => { p.s = p.d = 0; }); pousser(); },
  voter(i, v) {
    if (S.v === 'un') { L.votes[L.ordre[L.pos]] = +v.slice(1); if (++L.pos < L.pl.length) return montrerUn('passe'); L.pos = 0; L.d = M.depouiller(L.votes, L.im); return montrerUn('devoile'); }
    reponses(J.hs).v = v; envoyer(); if (!H) dessiner();
  },
  un_moi() { montrerUn(L.etape); },
  un_voter() { L.etape = 'vote'; L.pos = 0; montrerUn('passe'); },
  un_suite() { if (!L.st) { L.st = 1; return montrerUn('devoile'); } L.d.demasque ? montrerUn('chance') : compterUn(); },
  un_mot() { L.i + 1 < L.mots.length ? rondeUn() : finirUn(); },
  un_encore() { commencerUn(L.pl.map(p => p.n), L.mots.length, L.cat, L.fois); },
  un_quitter() { L = S.so = null; garder('un', null); actif(''); aller('accueil'); }
};
const doigt = e => e.isTrusted || self.FOLLERIES_DOIGT;
app.addEventListener('click', e => { if (H || J || L) eveil(); const b = e.target.closest('[data-a]'); if (b && b.dataset.a !== 'pause' && doigt(e) && Date.now() - neufA < 350) return; if (b && !b.disabled) GESTES[b.dataset.a]?.(+b.dataset.i, b.dataset.i); });
F.installer(app);
app.addEventListener('input', e => { if (e.target.id === 'n-rep' && S.v === 'un') S.saisie = e.target.value; if (e.target.id === 'n-rep' && S.v === 'jeu' && J?.hs) { J.brouillon = { r: J.hs.r + J.hs.ph, t: e.target.value }; garderJ(); } });
app.addEventListener('submit', e => {
  e.preventDefault();
  const v = id => (app.querySelector(id)?.value || '').trim(), rate = k => { S.err = k; dessiner(); };
  if (e.target.id === 'f-creer') { S.nom = v('#n-nom'); if (!cleNom(S.nom)) return rate('e_nom'); garder('nom', S.nom); ouvrir(S.nom); }
  if (e.target.id === 'f-joindre') {
    S.code = netCode(v('#n-code')); S.nom = v('#n-nom');
    if (!S.code) return rate('e_code'); if (!cleNom(S.nom)) return rate('e_nom');
    garder('nom', S.nom); const x = lire('joueur', REPRISE);
    joindre(S.code, S.nom, x && x.code === S.code && x.nom === S.nom ? x : null);
  }
  if (e.target.id === 'f-noms') {
    S.gang = lireGang(); const g = S.gang.map(n => n.trim()).filter(Boolean);
    if (g.length < M.MIN_JOUEURS) return rate('e_quatre'); if (new Set(g.map(cleNom)).size < g.length) return rate('e_double');
    garder('gang', g); commencerUn(g, S.long || 4, S.cat);
  }
  if (e.target.id === 'f-rep') {
    const x = v('#n-rep');
    if (S.v === 'un') {
      const qui = L.ordre[L.pos], mot = L.mots[L.i], brut = M.polir(x), bon = M.polir(C.corriger(brut, L.pl.map(p => p.n)));
      const err = faute(bon, null, Object.values(L.rep).map(h => ({ h }))) || (M.interdit(brut, mot) || M.interdit(bon, mot) ? 'e_mot' : ''); if (err) { S.saisie = x; return rate(err); }
      L.rep[qui] = bon; if (++L.pos < L.pl.length) return montrerUn('passe'); L.pos = 0; return montrerUn('table');
    }
    const s = J?.hs; if (s?.ph !== 'indices' || !monTour(s)) return;
    J.brouillon = { r: s.r + s.ph, t: x }; const err = faute(M.polir(x), secret(s), s.pl); if (err) return rate(err); donner(x);
  }
  if (e.target.id === 'f-chance') {
    const x = v('#n-rep'); if (!x) return rate('e_vide_mot');
    if (S.v === 'un') { L.es = x; return compterUn(); }
    if (J?.hs?.ph === 'chance') deviner(x);
  }
});
self.addEventListener('beforeunload', e => { if (H && H.ph !== 'fin' && !part) e.preventDefault(); });

// ---------- démarrage ----------
// Une copie du jeu reste sur le cell : « un seul téléphone » marche au chalet, sans Internet (sw.js).
if (!R.surClaude && !options.quitter && 'serviceWorker' in navigator && location.protocol === 'https:') self.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
R.charger(); G?.charger().then(l => { if (l) { if (S.v === 'noms') S.gang = lireGang(); dessiner(); } });
let c = ''; try { c = new URLSearchParams(location.search).get('c') || ''; } catch {}
const etait = actif(), jv = lire('joueur', REPRISE);
const apporte = G?.pourMoi(JEU);
if (apporte) demarrerSuite(apporte);
else if (etait === 'h' && lire('hote', REPRISE)) GESTES.reprise_h();
else if (etait === 'j' && jv && (!c || M.norm(c) === M.norm(jv.code))) GESTES.reprise_j();
else if (etait === 'u' && lire('un', REPRISE)) GESTES.reprise_u();
else if (c) aller('joindre', { invite: 1, code: netCode(c).slice(0, 14), nom: lire('nom') || '' });
else dessiner();
}
self.Supercheries = { monter };
})();
