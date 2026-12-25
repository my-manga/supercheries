/* Français (Québec).
   Pour ajouter une langue : copier ce fichier, traduire les valeurs, changer la clé 'fr-CA',
   puis ajouter une ligne <script src="langues/XX.js"> dans index.html. Aucun autre code à toucher.
   - {x} : valeur insérée par le jeu.   - « a|b » : singulier|pluriel, choisi selon {n}.
   - mots : a = entre adultes, b = les deux catégories, k = P'tits tannants seulement (rien de sexuel, d'alcool, de violence ou de morbide).
     Un mot par virgule; après « = », ses synonymes : refusés comme indices, acceptés à la dernière chance. 28 caractères au plus. */
(self.SUPERCHERIES_LANGUES = self.SUPERCHERIES_LANGUES || {})['fr-CA'] = {
nom: 'Français (Québec)',
nombre: 'fr-CA',
pluriel: n => n > 1 ? 1 : 0,
codes: ['LOUPE','INDICE','MOUTON','ALIBI','CACHETTE','RUMEUR','MYSTERE','COMPLOT','CHAPEAU','ENQUETE','SECRET','PISTE','MALICE','RUSE','CAGOULE','TROMPERIE'],
ui: {
titre: 'Supercheries',
accroche: 'Tout le monde connaît le mot secret, sauf un. Démasquez l’imposteur.',
mascotte: 'Un loup au sourire croche, déguisé en mouton',
b_tele: 'Créer une partie (écran télé)',
b_creer: 'Créer une partie, tout le monde sur son cell',
b_joindre: 'Rejoindre avec un code',
b_un: 'Jouer sur un seul téléphone',
menu: 'Menu', quitter: 'Quitter', b_folleries: 'Retour à Folleries',
comment: 'Comment on joue',
regles: [
  'Tout le monde reçoit le même mot secret, sauf l’imposteur, qui voit rien.',
  'Chacun son tour, on écrit un indice. Assez clair pour montrer qu’on connaît le mot, assez flou pour pas le donner à l’imposteur.',
  'On jase, on s’accuse, pis on vote pour démasquer l’imposteur.',
  'S’il est démasqué, il a une dernière chance : deviner le mot.'
],
regles_plus: 'Voter pour l’imposteur donne 1000 points. L’imposteur gagne 500 points par joueur qui se trompe. Démasqué, il ramasse 1000 points s’il devine le mot; sinon, toute la gang en gagne 500. À égalité des votes, il s’en sauve. La 2e moitié vaut double, la finale triple. De 4 à 10 joueurs.',
essai_prive: 'C’est la page d’essai privée, sans code QR. Pour jouer avec ta gang, ouvre le vrai site.', b_site: 'Ouvrir le site du jeu',
prive: 'Sur cette page d’essai, chaque joueur doit être connecté à un compte Claude et avoir accès à la page.',
relais: 'Les noms et les indices passent par des serveurs de messages publics. Écris rien de confidentiel.',
langue: 'Langue',
// formulaires
ton_nom: 'Ton nom', code: 'Code de la partie',
creer_titre: 'Partie sur les cells',
creer_texte: 'Chacun joue sur son cell, toi aussi. Le tien tient la partie : garde la page ouverte.',
b_ouvrir: 'Ouvrir la partie',
joindre_titre: 'Rejoindre la gang', b_embarquer: 'Embarquer',
qui_joue: 'Qui joue?', un_texte: 'De 4 à 10 joueurs. Écrivez les noms dans l’ordre où vous vous passez le cell.',
joueur_n: 'Joueur {n}', b_ajouter: 'Ajouter un joueur', retirer: 'Retirer ce joueur',
categorie: 'Catégorie', cat_a: 'Entre adultes', cat_a_texte: 'Comme d’habitude.', cat_k: 'P’tits tannants', cat_k_texte: 'Avec des enfants de 8 à 12 ans.',
longueur: 'Longueur', mots_n: '{n} mot|{n} mots', b_go: 'C’est parti!',
// erreurs
e_nom: 'Écris ton nom.', e_code: 'Écris le code de la partie.', e_vide: 'Écris un indice.', e_vide_mot: 'Écris le mot que tu penses.',
e_quatre: 'Ça prend au moins 4 joueurs.', e_double: 'Deux joueurs ont le même nom.',
e_mot: 'C’est le mot secret, ou trop proche. Trouve un autre indice.', e_deja: 'Cet indice est déjà donné. Trouves-en un autre.',
e_module: 'La connexion entre les cells marche pas ici. Vérifie Internet, ou jouez sur un seul cell.',
e_salle: 'La partie a pas pu s’ouvrir. Vérifie Internet pis réessaie.',
e_joindre: 'Pas capable de rejoindre la partie. Vérifie Internet pis réessaie.',
// attente
ouverture: 'On enfile notre laine…', connexion: 'On cherche la partie {code}…',
// salon
salon_titre: 'Fais embarquer ta gang',
salon_qr: 'Scannez ce code avec votre cell, ou allez sur {site}, touchez « Rejoindre avec un code » pis entrez :', qr: 'Code QR pour rejoindre la partie',
code_de: 'Code : {code}', garder_tele: 'Gardez cet écran ouvert et allumé pendant toute la partie.', garder_cell: 'Garde ton cell allumé avec cette page ouverte : c’est lui qui tient la partie.',
salon_prive: 'Les autres ouvrent cette même page, touchent « Rejoindre avec un code » pis entrent :',
b_inviter: 'Envoyer l’invitation', invite: 'Viens jouer à Supercheries! Code : {code}', copie: 'Lien copié!',
joueurs_n: '{n} joueur|{n} joueurs', encore_n: 'Il en manque {n}.|Il en manque {n}.', salon_pret: 'Vous êtes assez pour commencer.',
b_partir: 'Partir la partie',
salon_attente: 'T’es dedans!', salon_attente2: 'On attend que l’hôte parte la partie.',
// le mot
mot_sur: 'Mot {i} de {n}', mult: 'Points ×{n}', finale: 'Finale · points ×3', reste: 'Il reste {n} s',
mot_secret: 'Le mot secret', voir: 'Touche pour regarder', voir_texte: 'Cache ton écran aux autres.',
tu_es: 'T’es l’imposteur!', tu_es_texte: 'Fais semblant de connaître le mot.', connais: 'Un des joueurs le connaît pas.',
mot_vient: 'Ton mot s’en vient…',
// les indices
a_toi: 'C’est à toi!', a_nom: 'C’est à {nom}', ton_indice: 'Ton indice', indice_ph: 'Un mot ou deux', b_envoyer: 'Envoyer', envoye: 'C’est envoyé!',
passe_tour: 'Ton tour a passé, mais tu peux encore envoyer ton indice avant le vote.',
indices: 'Les indices', attend: 'attend son tour', ecrit: 'écrit…', rien_dit: 'a rien dit',
tele_mot: 'Regardez votre mot sur votre cell, sans le montrer.',
b_tour: 'Passer son tour', b_passer: 'Passer à la suite',
// le vote
vote_titre: 'Qui est l’imposteur?', vote_jasez: 'Jasez-en, pis votez.', tele_voter: 'Jasez-en, pis votez sur vos cells.', votes_faits: '{n} vote sur {total}|{n} votes sur {total}',
vote_ok: 'Vote enregistré. Tu peux encore changer d’idée.', toi: 'toi',
// le dévoilement
votes_titre: 'Les accusations', votes_n: '{n} vote|{n} votes', aucun_vote: 'Personne a voté.',
imposteur_etait: 'L’imposteur, c’était', demasque: 'La gang a visé juste!', sauve: 'La gang a rien vu.', sauve_egal: 'Égalité des votes : l’imposteur s’en sauve.',
chance_titre: 'Ta dernière chance', chance_texte: 'Devine le mot secret pour ramasser {n} points.', chance_champ: 'Le mot, c’est…', b_deviner: 'C’est mon dernier mot',
chance_de: 'Dernière chance : {nom}', chance_autres: 'Il lui reste une chance : deviner le mot. Dites-le pas!',
le_mot: 'Le mot, c’était',
devine_oui: '« {essai} » : {nom} a deviné et ramasse {n} points!', devine_non: '« {essai} » : raté! Toute la gang gagne {n} points.', devine_rien: '{nom} a rien trouvé. Toute la gang gagne {n} points.',
roule_n: '{nom} a trompé {n} joueur.|{nom} a trompé {n} joueurs.', roule_0: '{nom} a trompé personne.',
// les points
pointage: 'Pointage', b_suivant_mot: 'Mot suivant', b_gagnant: 'Voir le gagnant', b_points: 'Voir le pointage', b_suivant: 'Suivant',
mene: 'Tu mènes!', egal_tete: 'Égalité en tête!', rang: 'T’es {n}e', gain: '+{n} ce tour-ci.', gain_0: 'Aucun point cette fois.', total: 'Total : {n}',
gagne: '{noms} gagne!', egalite: 'Égalité : {noms}!', et: ' et ',
palmares: 'Les mots de la partie', bilan_sauve: '{nom} s’en sauve', bilan_devine: '{nom} a deviné le mot', bilan_gang: '{nom} s’est fait prendre',
b_rejouer: 'Rejouer, même gang', attente_rejouer: 'L’hôte peut repartir une partie avec la même gang.',
manque: 'On attend du monde', manque_texte: 'Ça prend au moins 3 joueurs pour continuer. La partie reprend dès que la gang revient.', b_finir: 'Finir la partie ici',
// un seul cell
passe: 'Passe le cell à', regardez: 'Les autres, regardez ailleurs!', cest_moi: 'C’est moi', regarde_mot: 'Tu vas voir ton mot, pis écrire ton indice.',
table_texte: 'Mettez le cell au milieu. Relisez les indices, jasez, accusez. Ensuite, chacun vote en cachette.', b_voter: 'On vote',
vote_de: '{nom} vote', un_chance: 'Donnez le cell à {nom}.',
// connexion
version_j: 'Ton cell pis celui de l’hôte ont pas la même version du jeu. Rechargez la page sur les deux.', b_recharger: 'Recharger',
version_h: '{noms} a une autre version du jeu. Recharge la page sur son cell.|{noms} ont une autre version du jeu. Rechargez la page sur leurs cells.',
seul_texte: 'Le temps est arrêté. Ça repart dès que quelqu’un revient.', fin_seule: 'La partie est finie. Merci d’avoir joué!',
hote_parti: 'On attend l’hôte', hote_parti2: 'L’appareil qui tient la partie est peut-être en veille. Ça reprend dès qu’il revient.',
introuvable: 'Partie introuvable', introuvable2: 'Aucune partie ouverte avec le code {code}. Vérifie le code avec l’hôte.',
b_reessayer: 'Réessayer', b_autre: 'Changer de code',
fermee: 'L’hôte a fermé la partie', nom_pris: 'Quelqu’un s’appelle déjà {nom}', nom_pris2: 'Choisis un autre nom pour embarquer.', b_autre_nom: 'Changer de nom',
plein: 'La partie est pleine', plein2: 'Le maximum est de 10 joueurs.',
prochaine: 'T’embarques au prochain mot', prochaine_partie: 'C’est le dernier mot. T’embarques à la prochaine partie.',
reprendre_h: 'Ta partie {code} est encore ouverte.', reprendre_j: 'Tu étais dans la partie {code}.', reprendre_u: 'Votre partie sur un seul téléphone est pas finie.', b_reprendre: 'Reprendre',
sur_h: 'Fermer la partie pour tout le monde?', sur_j: 'Quitter la partie?', b_oui: 'Oui, quitter', b_non: 'Non, on reste'
},
mots: {
a: `impôts, belle-mère=belle-maman, karaoké, lendemain de veille=gueule de bois, contravention=ticket, radar photo=photo radar, patron=boss, hypothèque, thermopompe, rénovations=rénos,
premier rendez-vous=date, taverne, bière, tequila, casino, gratteux=billet de loterie, gym, diète=régime, tatouage, calvitie, buffet à volonté=buffet, crise de la quarantaine,
pneus d’hiver, belle-famille, vie de garçon=enterrement de vie de garçon, mariage, chicane de clôture, tondeuse, spa=bain tourbillon, sauna, motel, roulotte=caravane, café, massage,
fondue chinoise, raclette, carte de crédit, divan-lit, souffleuse=souffleuse à neige, politicien=politicienne, élections, horoscope, téléroman, humoriste, retraite, télétravail, trafic=bouchon=embouteillage,
covoiturage, cantine=casse-croûte=cabane à patates, marché aux puces, vasectomie, garagiste=mécanicien, réunion, party de bureau, vin en boîte=vinier, lit d’eau, cure-dents, ex=ancien chum=ancienne blonde,
beau-frère, construction, agent d’immeuble=courtier immobilier, colocataire=coloc, facture d’électricité, liste d’épicerie, sieste, crème solaire, chirurgie esthétique, clinique sans rendez-vous, assurances, balance`,
b: `tourtière, poutine, pâté chinois, sirop d’érable, cabane à sucre, cône orange, nid-de-poule, dépanneur, bonhomme de neige, tempête de neige=bordée de neige, déneigeuse=charrue, traîneau=luge, patins, hockey,
aréna=patinoire, gardien de but=goaler, raquettes, motoneige=skidoo, tuque, mitaines, sloche, glissade d’eau, camping, feu de camp, guimauve, maringouin=moustique, mouche noire, orignal, castor,
raton laveur, moufette=mouffette, écureuil, chevreuil, blé d’Inde=maïs, homard, hot-dog, ketchup, beurre de pinottes=beurre d’arachide, tarte au sucre, beigne=beignet, crème glacée, pizza, spaghetti,
grilled cheese, soupe aux pois, fromage en grains, bacon, balayeuse=aspirateur, laveuse=machine à laver, corde à linge, micro-ondes, grille-pain=toaster, frigidaire=réfrigérateur=frigo, escalier, piscine, trampoline,
barbecue=BBQ, cabanon, autobus scolaire, métro, traversier, avion, vélo=bicycle=bicyclette, camion de pompier, citrouille, sapin de Noël, père Noël, poisson d’avril, feux d’artifice, vente de garage,
quilles=bowling, bingo, cinéma, popcorn=maïs soufflé, dentiste, coiffeur=coiffeuse, pyjama, parapluie, moustache, ronflement, photo de famille, télécommande=manette, cellulaire=cell=téléphone, mot de passe,
panne d’électricité=panne de courant, papier de toilette, chasse-neige=gratte, cornichon, chalet, banc de neige, déménagement, réveille-matin=cadran, valise, ascenseur, fourmi`,
k: `récréation, dictée, devoirs, boîte à lunch, gomme=gomme à mâcher, dinosaure, licorne, dragon, pirate, château, sorcière, fantôme, vampire, robot, extraterrestre, fusée, volcan, pieuvre, requin, girafe,
éléphant, pingouin=manchot, hamster, perroquet, escargot, araignée, clown, magicien, super-héros, chatouilles, cachette=cache-cache, balançoire, pâte à modeler, bulles de savon, fée des dents, monstre,
cabane dans l’arbre, trottinette, cerf-volant, casse-tête=puzzle, ballon-chasseur, barbe à papa, suçon=sucette, crayons de couleur, pantoufles`
}
};
