# pf-burkhard-outils

Pages de saisie de PF BURKHARD, ouvertes depuis l'appli PF BURKHARD.

- Tout se passe dans le navigateur : rien de ce qui est tapé n'est envoyé ici.
- Le lien du tableau Keskastel (SharePoint) reste hors de ce dépôt.
- `dossier.html` est la porte d'entrée : le nom du défunt une fois, puis tous les outils et les suivis (`suivi/?t=u|g|m|k`). `lib/dossier-barre.js` pose sur chaque page le retour « 🏠 Accueil » (`index.html`) et, quand un défunt est connu, « ‹ Dossier » : un seul bandeau par page. Entre les pages, le nom voyage après le `#` (`…/gravure.html#defunt=Prénom NOM`) : il reste dans le navigateur, jamais après le `?`.
- Accueil (`index.html` + `lib/porte-accueil.js`) : « Retrouver ou ouvrir un dossier », puis « Obsèques en cours » (destination finale — crémation ou inhumation — pas encore passée : Planning, sinon Dossiers, sinon Info de dossier ; date inconnue = « date à confirmer ») et « Après obsèques » replié (urne, gravure, médaillon, Marbrerie de Keskastel encore en cours). Toutes les cases de recherche du défunt suivent `lib/nom-cherche.js` : sans accents, n'importe quel ordre, nom de naissance compris.
- `mairie.html` : « 🏛️ Écrire à la mairie ». Défunt repris du dossier (`#defunt=`), mairie et adresse lues dans la liste « Annuaire », demandes reprises des mails réellement envoyés, pièces jointes, aperçu puis envoi depuis contact@. Objet « Mairie de X – AAAA-MM-JJ – Demande – NOM Prénom » : le flux « Suivi des envois » range et note tout seul. `?test=prenom@pf-burkhard.fr` : le mail ne part qu'à cette adresse (objet « TEST – … »). `?demo` : exemples inventés, rien ne part. La page n'écrit nulle part.
