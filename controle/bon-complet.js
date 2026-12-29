/* Contrôle de lib/bon-complet.js : un bon de crématorium ne part plus avec une case importante vide, une arrivée après le recueillement
   ou des cendres autres que dans le dossier, sans qu'on l'ait vu. Lancer : node controle/bon-complet.js   (noms inventés, rien n'est lu ni écrit) */
global.window = global;
require("../lib/bon-complet.js");
const B = window.PFBONC, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const voir = (o, V, id = "sta") => B.manque(id, n => o[n], n => !!o[n], V).map(q => q.k + (q.dur ? "!" : ""));

const PLEIN = { "Défunt - Lieu de naissance": "Exempleville", "Défunt - Date de naissance": "01/02/1940", "Défunt - Date du décès": "02/01/2027", "Défunt - Lieu du décès": "Exempleville", "Défunt - Adresse": "1 rue du Modèle, 57000 Exempleville",
  "PAQPF - NOM et Prénom": "Sacha DÉMO", "PAQPF - Lien de parenté": "fils", "PAQPF - Adresse": "2 rue du Modèle 57000", "PAQPF - Mail et téléphone": "0600000000",
  "Arrivée du défunt - date": "08/01/2027", "Arrivée du défunt - heure": "10 h 00", "Recueillement - date": "08/01/2027", "Recueillement - heure": "14 h 00", "Présence famille OUI": 1, "Cercueil Standard": 1, "Destination Inhumation": 1, "Lieu de destination des cendres": "Exempleville" };
const avec = o => Object.assign({}, PLEIN, o);
egal("bon complet : rien", voir(PLEIN), []);
egal("le bon du 28/12 : tout ce qui manquait est vu", voir(avec({ "Défunt - Lieu de naissance": "", "Défunt - Adresse": "1 rue du Modèle", "PAQPF - NOM et Prénom": "", "PAQPF - Lien de parenté": "", "PAQPF - Adresse": "", "PAQPF - Mail et téléphone": "",
  "Arrivée du défunt - heure": "14H30", "Recueillement - heure": "14H00", "Destination Inhumation": 0, "Destination Dispersion": 1, "Lieu de destination des cendres": "" })), ["heures!", "nele", "adr", "pNom", "pLien", "pAdr", "pTel", "cendres"]);
egal("même heure : rien", voir(avec({ "Arrivée du défunt - heure": "14 h" })), []);
egal("arrivée la veille, plus tard dans la journée : rien", voir(avec({ "Arrivée du défunt - date": "07/01/2027", "Arrivée du défunt - heure": "17:00" })), []);
egal("arrivée le lendemain", voir(avec({ "Arrivée du défunt - date": "09/01/2027" })), ["heures!"]);
egal("heure pas comprise", voir(avec({ "Arrivée du défunt - heure": "matin" })), ["heures!"]);
egal("sans la famille, pas d'heure de recueillement", voir(avec({ "Présence famille OUI": 0, "Présence famille NON": 1, "Recueillement - heure": "" })), []);
egal("les cendres ne sont pas celles du dossier", voir(avec({ "Destination Inhumation": 0, "Destination Dispersion": 1 }), { cendres: "Inhumation" }), ["cendres!"]);
egal("les cendres comme dans le dossier", voir(PLEIN, { cendres: "Inhumation" }), []);
egal("dispersion par le crématorium : le lieu est connu", voir(avec({ "Destination Inhumation": 0, "Destination Dispersion": 1, "Dispersion par crématorium OUI": 1, "Lieu de destination des cendres": "" })), []);
egal("urne gardée au crématorium : pas de destination demandée", voir(avec({ "Destination Inhumation": 0, "Lieu de destination des cendres": "", "Urne conservée OUI": 1 })), []);
egal("hors cote sans dimensions", voir(avec({ "Cercueil Standard": 0, "Cercueil Hors cote": 1 })), ["dim"]);
egal("Sarrebruck : pouvoir et code postal", voir({ "Défunt - Lieu de naissance": "X", "Défunt - Date de naissance": "1", "Défunt - Date du décès": "1", "Mandataire - Rue et numéro": "1 rue", "Mandataire - Code postal et lieu": "Exempleville", "Lieu de sépulture - Administration du cimetière": "X" }, {}, "sbr"), ["pNom", "pPre", "pLien", "pVille"]);
egal("les autres bons ne sont pas touchés", voir({}, {}, "hop"), []);
if (fautes.length) { console.error("\n" + fautes.length + " défaut(s)"); process.exit(1); }
