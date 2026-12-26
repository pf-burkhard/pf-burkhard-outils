# Appli PF BURKHARD

Pages web pour l'équipe d'une entreprise de pompes funèbres (2 agences, PC partagés et téléphones). L'appli sert à ne rien oublier autour d'un défunt : préparer les mails, bons et fiches, suivre l'après-obsèques. Ses utilisateurs ne sont pas informaticiens.
La personne qui te parle dirige l'appli mais ne lit pas le code. Elle écrit sa demande en une phrase, souvent dictée : à toi de retrouver la page concernée et de faire le reste.

## Le parcours d'une demande
1. **Comprendre.** Lis la page, les commentaires datés du code (ils gardent les décisions et leurs raisons) et les PR récentes. Ne repropose pas ce qui a été refusé. Une question seulement si la réponse change le résultat. Plusieurs améliorations dans une même demande : fais-les toutes.
2. **Construire** sur une branche neuve partie de `origin/main` à jour. PR en brouillon.
3. **Tester toi-même, à fond**, avant de montrer quoi que ce soit (voir « Tester »). Corrige et recommence jusqu'à ce que tout soit vert.
4. **Proposer l'essai** : ce qui change en 2 ou 3 lignes, une capture ordinateur et une iPhone, de quoi essayer en `?demo`, et ce que tu n'as pas pu vérifier.
5. **Un seul oui = mise en service.** Fusionne en « squash », attends la publication, ouvre la page en ligne en lecture seule et confirme. Ne redemande pas. Sans ce oui, rien ne va sur `main` : la fusion met en ligne pour toute l'équipe.

Ce oui ne couvre que la mise en service. Envoyer un vrai mail, payer, supprimer ou modifier une vraie donnée demande toujours un oui à part.

## Où est quoi
HTML, CSS et JavaScript simples : ni installation, ni compilation, ni framework. GitHub Pages publie `main`. Les données sont dans Microsoft 365 (Graph, connexion MSAL dans le navigateur), jamais dans ce dépôt.
- `vue.html` la vue d'ensemble, réservée à deux personnes : elle s'ouvre avec leur compte Microsoft (`lib/verrou.js`), jamais avec celui de l'agence. L'accueil, lui, reste le même pour toute l'équipe.
- `index.html` accueil et « À faire aujourd'hui » · `dossier.html` page d'un défunt · `info-dossier/` saisie de départ · `planning/` · `suivi/` urnes, gravures, médaillons, marbrerie · `necro/` avis et nécrologies
- `commander.html`, `keskastel.html`, `formulaires.html` bons · `missions/` choix de la fiche, `fiche-mission.html` la feuille · `porteurs.html` · `mairie.html` · `stock.html` · `scans.html` · `annuaire/` · `encaissements/` acomptes · `stats/`
- `lib/` code partagé, un fichier par sujet, expliqué dans son en-tête. Cherche ici avant d'écrire une fonction.
- `gravure.html`, `medaillon.html`, `urne.html`, `bons.html`, `retour/`, `appels/` ne font que rediriger les anciens liens : à garder, sans y travailler.

Pièges :
- `necro/index.html` pèse 2 Mo : cherche dedans, ne le lis pas en entier.
- Un fichier de `lib/` sert à plusieurs pages : `grep` qui le charge, et teste-les toutes.
- Le nom du défunt voyage après `#` dans l'adresse, jamais après `?`.
- L'équipe se lit par `lib/equipe.js` (`PFEQUIPE`), après connexion. Compare un rôle, jamais un prénom. Liste pas encore lue : la page doit rester utilisable.

## Tester
- Voir l'appli : `python3 -m http.server 8000`, puis `http://localhost:8000/?demo` (exemples inventés, rien ne part).
- Contrôles obligatoires, lancés aussi sur chaque PR : `node controle/pages-sans-erreur.js` et `node controle/aucun-nom.js`. S'il manque Playwright : `npm install --no-save playwright && npx playwright install chromium`.
- `?demo` ne passe pas par la vraie lecture des données : un défaut peut y être invisible. Joue aussi le mode normal avec un Microsoft simulé, dans un script Playwright hors du dépôt :
  - sers les fichiers sous l'adresse du site, comme `controle/pages-sans-erreur.js` ;
  - remplace `window.msal` par un faux compte, et mets dans `localStorage` une clé contenant `login.windows.net` (sans elle, l'accueil ne lit rien) ;
  - réponds toi-même à `graph.microsoft.com` et note chaque écriture ; bloque tout le reste.
- Joue le parcours entier sur ordinateur (1440 px), iPhone et Android (`devices["Pixel 7"]`) : cas normal, liste vide, panne de Microsoft, annulation, retour en arrière, double clic. Regarde les captures toi-même.
- Aucun test avec le vrai compte ni sur un vrai dossier.

## Style
- Esprit Apple : fond clair, beaucoup de blanc, un seul bouton bleu par écran, 2 touchers pour agir. Pars de `lib/style.css` et d'une page existante.
- L'essentiel au premier regard, le détail en touchant. Pas de texte d'aide inutile, pas de deuxième chemin pour la même chose.
- Formulaires : libellé au-dessus, grande case dessous. Dates et heures tapées au clavier (`lib/saisie-rapide.js`). Ce qui est connu est déjà rempli.
- Toute action s'annule. Vide, chargement et panne ont chacun leur message : jamais « tout est fait » si la lecture a échoué.
- Les mots de l'équipe, en français. « Pompes Funèbres BURKHARD » en entier à l'écran et dans les mails.
- Mails aux familles : chaleureux et sobres, jamais « belle journée ». Impressions : A4 plein, sans aplat de couleur.
- Ne change pas ce qui n'est pas demandé, et ne retire aucune fonction sans le dire.

## Interdit
- **Dépôt public** : aucun vrai nom, téléphone, adresse mail, donnée de famille, capture réelle, clé ni faille, y compris dans les commentaires, commits et PR. Une faille se signale à la personne en privé. Exemples : Alix EXEMPLE, Louis MODÈLE, Sacha DÉMO.
- Aucun message automatique à une famille : l'appli prépare, une personne relit et envoie.
- Aucun nouveau service extérieur, aucune IA visible par l'équipe.
- Contourner ou désactiver un contrôle pour qu'il passe au vert.

## AVA
AVA est le logiciel métier : devis, commandes, factures, règlements, papiers officiels. L'appli ne le refait pas et n'y écrit pas. Elle reprend ses mots et dit quoi faire ensuite. Si une demande existe déjà dans AVA, dis-le avant de construire.

## Travail en parallèle
Plusieurs sessions modifient ce dépôt en même temps. Avant de commencer et avant de fusionner : `git fetch`, puis regarde les PR ouvertes et leurs fichiers. Une branche par sujet, jamais celle d'une autre session. Fichier déjà touché ailleurs : signale-le et garde un changement petit. Si `main` a bougé, intègre-le et refais les contrôles.

## Répondre
En français, court et visuel, sans jargon : le résultat d'abord, puis ce qu'il reste à faire. Dis franchement ce qui n'est pas testé. Termine par une seule ligne : « 👉 Prochaine action : … (qui) ».
