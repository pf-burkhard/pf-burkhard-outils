/* Contrôle des noms (lib/nom-cherche.js) : une personne = une seule clé, deux personnes = deux clés, où que « née » soit écrit.
   28/12/2026 : « DURAND NÉE EXEMPLE Marie » et « DURAND NÉE MODÈLE Jeanne » donnaient le même dossier ; en supprimer un annulait les deux.
   Lancer : node controle/noms.js   (noms inventés, rien n'est lu ni écrit) */
global.window = global;
for (const f of ["nom-cherche", "renommer", "supprimer-dossier", "appels", "obseques-controle"]) require("../lib/" + f + ".js");
const N = window.PFNOM, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };

/* la même personne, écrite de toutes les façons vues à l'agence */
const MEME = {
  "DURAND MARIE": ["Marie DURAND", "DURAND Marie", "Mme DURAND Marie", "marie durand", "Marie DURAND née EXEMPLE", "Madame Marie DURAND née EXEMPLE", "Marie DURAND née : EXEMPLE", "Marie DURAND née", "Marie DURAND (née EXEMPLE)",
    "DURAND NÉE EXEMPLE Marie", "DURAND NEE EXEMPLE MARIE", "DURAND (née EXEMPLE) Marie", "DURAND NÉE MODÈLE EXEMPLE Marie", "DURAND NÉE D'EXEMPLE Marie", "Marie NÉE EXEMPLE DURAND", "Marie NÉE VAN DER MULLER DURAND", "NÉE EXEMPLE DURAND Marie",
    "MARIE DURAND NÉE EXEMPLE MODÈLE", "marie durand née exemple", "durand née exemple marie"],
  "MARIE SPECIMEN THERESE": ["Marie-Thérèse SPÉCIMEN", "SPECIMEN Marie Thérèse", "Marie Thérèse NÉE EXEMPLE SPÉCIMEN", "SPÉCIMEN née EXEMPLE Marie-Thérèse"],
  "DE LA MARIE MOREAU": ["Marie DE LA MOREAU", "DE LA MOREAU NÉE EXEMPLE Marie", "Marie NÉE EXEMPLE DE LA MOREAU"],
  "EXEMPLE MARIE": ["Marie EXEMPLE", "NÉE EXEMPLE Marie", "Marie née EXEMPLE", "Marie EXEMPLE épouse DURAND", "Marie EXEMPLE veuve DURAND"] };
for (const [cle, formes] of Object.entries(MEME)) egal(formes.length + " façons d'écrire « " + formes[0] + " » : une seule personne", formes.filter(x => N.cle(x) !== cle), []);

/* jamais deux personnes en une, ni pour lire, ni pour renommer, ni pour supprimer */
for (const [a, b] of [["DURAND NÉE EXEMPLE Marie", "DURAND NÉE MODÈLE Jeanne"], ["Marie Thérèse NÉE EXEMPLE SPÉCIMEN", "Marie Thérèse NÉE MODÈLE MOREAU"], ["NÉE EXEMPLE Marie", "NÉE EXEMPLE Jeanne"], ["Marie née EXEMPLE", "Marie née MODÈLE"], ["DURAND ÉPOUSE EXEMPLE Marie", "DURAND ÉPOUSE MODÈLE Jeanne"]])
  egal("« " + a + " » et « " + b + " » : deux personnes", [N, window.PFRENOM, window.PFSUPPR].map(x => x.cle(a) === x.cle(b)), [false, false, false]);

/* la page lit « Prénom » et « NOM » à part, puis les recolle : la clé ne doit pas changer */
const toutes = Object.values(MEME).flat();
egal("le nom relu sans « née » garde la même clé", toutes.filter(x => N.sansNee(N.sansNee(x)) !== N.sansNee(x) || (!/épouse|veuve/.test(x) && [N, window.PFRENOM, window.PFSUPPR].some(p => p.cle(N.sansNee(x)) !== p.cle(x)))), []);
egal("accents et majuscules gardés", ["Marie Thérèse NÉE EXEMPLE SPÉCIMEN", "NÉE EXEMPLE Marie", "DURAND née EXEMPLE", "Renée DURAND", "", null].map(N.sansNee), ["Marie Thérèse SPÉCIMEN", "EXEMPLE Marie", "DURAND", "Renée DURAND", "", ""]);
egal("sans nom : jamais la même personne", N.meme("", ""), false);
egal("suivis (urnes, gravures) : le NOM et le prénom sont bien séparés", ["DURAND NÉE EXEMPLE Marie", "Marie NÉE EXEMPLE DURAND", "Marie DURAND née EXEMPLE"].map(window.PFAPPELS.couper), Array(3).fill({ p: ["MARIE"], n: ["DURAND"] }));
egal("accueil : le Planning et le dossier parlent de la même personne", ["DURAND NÉE EXEMPLE Marie", "Mme DURAND Marie", "SUPPRIMER TEST DURAND NÉE EXEMPLE Marie"].map(window.PFOBS.norm), Array(3).fill("DURAND MARIE"));
egal("accueil : le nom se retrouve aussi dans une phrase entière", ["DURAND", "MARIE"].filter(m => !window.PFOBS.mots("Obsèques de DURAND NÉE EXEMPLE Marie : 3/5").includes(m)), []);
/* 29/12/2026 : bien écrit partout (fiche de mission, récap, mails) */
egal("la majuscule oubliée au prénom", ["Monsieur alix EXEMPLE", "EXEMPLE marie-thérèse née MODÈLE", "jean DE LA MOREAU", "Marie de la MOREAU (née EXEMPLE)", "Alix EXEMPLE", "", null].map(N.beau),
  ["Monsieur Alix EXEMPLE", "EXEMPLE Marie-Thérèse née MODÈLE", "Jean DE LA MOREAU", "Marie de la MOREAU (née EXEMPLE)", "Alix EXEMPLE", "", ""]);
egal("bien écrire un nom ne change jamais sa clé", toutes.filter(x => N.cle(N.beau(x)) !== N.cle(x)), []);
egal("la ville déjà dans le nom du lieu n'est pas répétée", ["Oui → chambre funéraire de Hombourg-Haut · Hombourg-Haut", "église Saint-Hubert de Hambach, Hambach", "église Saint-Rémi · Forbach", "salle, 3 rue de Metz · Metz", "Chambre funéraire de Behren", "église de Behren · Behren-lès-Forbach", "", null].map(N.lieu),
  ["Oui → chambre funéraire de Hombourg-Haut", "église Saint-Hubert de Hambach", "église Saint-Rémi · Forbach", "salle, 3 rue de Metz · Metz", "Chambre funéraire de Behren", "église de Behren · Behren-lès-Forbach", "", ""]);
if (fautes.length) { console.error("\n" + fautes.length + " faute(s)"); process.exit(1); }
console.log("\nNoms : tout est bon.");
