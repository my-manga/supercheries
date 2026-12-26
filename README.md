# Supercheries

Jeu de party en français québécois, 4 à 10 joueurs. Tout le monde reçoit le même mot secret, sauf l'imposteur. Chacun donne un indice, la gang vote pour le démasquer, et un imposteur démasqué a une dernière chance de deviner le mot. Troisième jeu de Folleries, après Menteries et Niaiseries.

Mêmes modes, mêmes mots et même ordre que les deux autres (règle de JS : garder ça pareil dans tous les jeux) : **un seul téléphone**, **écran télé + cells**, **tout sur les cells**, **rejoindre avec un code** (code QR compris). Mêmes catégories : **Entre adultes** et **P'tits tannants** (8 à 12 ans).

## Règles choisies

- Un tour d'indices, un joueur à la fois, dans un ordre au hasard : 45 s pour le premier, 30 s pour les autres. Un seul téléphone : on suit l'ordre des noms, seul le premier change.
- L'imposteur est tiré au hasard; ceux qui l'ont moins été ont plus de chances, mais personne est jamais exclu. Il parle rarement en premier (30 % du hasard normal), mais ça arrive : sinon le premier serait toujours innocent.
- Le mot secret, son pluriel, ses morceaux, ses synonymes et une version avec une faute sont refusés comme indices. L'imposteur qui tombe dessus est refusé aussi, et il est le seul à le savoir.
- Pointage aligné sur Menteries : 1000 pour avoir trouvé l'imposteur, 500 à l'imposteur par joueur trompé, ×1 la première moitié, ×2 la deuxième, ×3 la finale. Démasqué (le plus de votes, sans égalité), il ramasse 1000 s'il devine le mot; sinon toute la gang gagne 500. L'imposteur vote aussi, sinon on le verrait, mais son vote lui rapporte rien.
- À égalité des votes, l'imposteur s'en sauve.
- La dernière chance pardonne les accents, l'article, le pluriel, une petite faute, et accepte les synonymes.
- Si la gang tombe à moins de 3, la partie attend au pointage.

## Le secret

L'appareil qui tient la partie diffuse le même message à tout le monde. Le mot et le rôle y sont donc jamais en clair : chaque joueur a une enveloppe scellée à son nom (`js/secret.js`, TweetNaCl), et toutes les enveloppes ont la même taille. Les indices, votes et mots tentés sont scellés aussi en route vers l'hôte. L'écran télé reçoit le mot seulement à la fin. Le billet du mot a la même couleur et la même taille pour l'imposteur, et il se referme tout seul. En mode un seul téléphone, recharger la page ramène à « Passe le cell à ».
Limite connue : l'appareil qui tient la partie garde le mot et le rôle dans sa mémoire. Un hôte qui fouille avec des outils de développeur pourrait tricher.

## Pause, « Je reviens » et rythme

Pareil dans tous les jeux (`js/temps.js`, `langues/temps.fr-CA.js`, fin de `finition.css`).

- **Pause** : l'hôte arrête le temps pour tout le monde (bouton à deux barres, en haut) et repart quand il veut, avec au moins 10 s devant lui. Les réponses et les votes passent quand même pendant ce temps-là.
- **Je reviens** : un joueur se retire un moment (bouton au bas de son écran). La partie continue sans l'attendre; son nom, sa place et ses points l'attendent.
- **Rythme** : Relax, Normal ou Vite, choisi au salon et retenu pour tous les jeux. Vite raccourcit surtout l'écriture, jamais le vote.

## Fichiers

- `langues/fr-CA.js` : tous les textes et la banque de mots. Autre langue : copier, traduire, changer la clé, ajouter une ligne `<script>`.
- `js/moteur.js` : règles, sans affichage. `js/supercheries.js` : écrans et déroulement, `Supercheries.monter(element, { langue, quitter })`. `VERSION` est à changer quand les échanges entre cells changent.
- « Retour à Folleries » : à l'accueil et à la fin d'une partie seulement (`FOLLERIES` dans le code du jeu, texte `b_folleries`). À plusieurs cells, il demande « Quitter la partie? » avant, parce que l'hôte qui s'en va la ferme pour tout le monde. Caché sur une page Claude.
- « Changer de jeu » : l'hôte (ou le cell qu'on se passe) amène la gang dans un autre jeu de Folleries, même code et mêmes noms, sans refaire les invitations. `js/groupe.js` et `langues/groupe.fr-CA.js` sont des copies communes à tous les jeux; la liste des jeux vient de `groupe.json`, dans le dépôt folleries. Sans cette liste, pas de bouton. Caché sur une page Claude.
- `js/reseau.js`, `js/orthographe.js`, `lib/fr-mots-v1.txt`, `lib/mots-blagues-v1.txt` : copies exactes de Niaiseries.
- `js/correction.js` : copie de Niaiseries, plus prudente (une seule faute par mot; un mot ambigu sans accents, comme « peche », est laissé tel quel).
- `lib/` : MQTT.js 5.17.0 (MIT), qrcode-generator 1.4.4 (MIT), TweetNaCl 1.0.3 (domaine public), liste de mots CC BY-SA 4.0 (voir la licence à côté).

Sur le site public, les noms passent par des serveurs de messages publics et gratuits (Eclipse, HiveMQ, EMQX); le jeu n'y laisse rien d'enregistré.

## Tests

`NODE_PATH=<dossier avec jsdom, aedes, ws et jsqr> node tests/moteur.test.js`, `tests/claude.test.js` et `tests/partie.test.js [scénario]` (parties complètes simulées, un processus par cell).
- Classement de la soirée : les victoires suivent la gang d'un jeu à l'autre (`victoire` et `tableauSoir` dans `js/groupe.js`). Le tableau sort à partir de la deuxième partie.
- `sw.js` garde une copie du jeu : « Un seul téléphone » marche sans Internet. Un nouveau fichier dans `index.html` s'ajoute aussi à `BASE`, et le nom de la copie (`-copie-1`) monte. Essai : `groupe-commun/tests/horsligne.test.js`.
- Une invitation ouverte dans le navigateur d'un Android offre « Ouvrir dans l'application ». Pas installée : on revient au jeu, avec un mot pour le dire.
