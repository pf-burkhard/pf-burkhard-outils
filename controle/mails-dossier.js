/* Contrôle (24/12/2026) : à quel défunt est un mail (lib/mails-dossier.js). Exemples inventés, sans navigateur ni Microsoft.
   La règle à ne jamais casser : au moindre doute, le mail reste « à ranger ».
   Lancer : node controle/mails-dossier.js */
const fs = require("fs"), path = require("path"), lib = f => fs.readFileSync(path.join(__dirname, "..", "lib", f), "utf8");
global.window = global; global.location = { href: "https://exemple.test/lib/", search: "" }; global.document = { currentScript: null };
new Function(lib("nom-cherche.js"))(); new Function(lib("mails-prives.js"))(); new Function(lib("mails-dossier.js"))();
const J = 864e5, T = Date.now(), jour = n => new Date(T - n * J).toISOString().slice(0, 10);
const def = (prenom, nom, dd, x) => ({ k: PFNOM.cle(prenom + " " + nom), prenom, nom, dd: jour(dd), mails: [], ...x });
const D = [def("Louis", "MODÈLE", 5), def("Marie-Louise", "SPÉCIMEN", 6), def("Alix", "EXEMPLE", 4, { nee: "TÉMOIN", mails: ["famille@exemple-perso.fr", "commune@gmail.com"] }), def("Sacha", "EXEMPLE", 9, { mails: ["commune@gmail.com"] }),
  def("Jean", "NOM", 8), def("Rose", "D'ESSAI", 3), def("Anne", "DE LA MAQUETTE", 7), def("Paul", "MODÈLE TEST", 12), def("Nora", "MOREAU", 2, { mails: ["fils@gmail.com"] })];
let n = 0;
const mail = (o, t, de, x) => ({ id: "m" + (++n), conversationId: "c" + n, subject: o, bodyPreview: t || "", from: { emailAddress: { name: (de || "").split("|")[0] || "Claire", address: (de || "").split("|")[1] || "claire@gmail.com" } }, toRecipients: [{ emailAddress: { address: "contact@pf-burkhard.fr" } }], receivedDateTime: new Date(T - 36e5).toISOString(), isDraft: false, ...x });
const PRO = "Marbrerie|atelier@marbrerie-exemple.fr", NOUS = "Agence|contact@pf-burkhard.fr", VERS = a => ({ toRecipients: [{ emailAddress: { address: a } }] });
/* [ce qu'on attend, objet, début du texte, expéditeur, plus] — attendu : le défunt (rangé), « ? » (à ranger), « - » (autres mails), « » (pas montré) */
const CAS = [
  ["Louis MODÈLE", "Photo de Louis MODÈLE"], ["Louis MODÈLE", "obseques louis modele"], ["Louis MODÈLE", "MODELE Louis - acte de décès", "", PRO], ["Louis MODÈLE", "Gravure", "La gravure de Monsieur Louis MODÈLE est terminée.", PRO],
  ["Marie-Louise SPÉCIMEN", "Marie Louise SPECIMEN"], ["Marie-Louise SPÉCIMEN", "Commande SPÉCIMEN", "", PRO], ["Marie-Louise SPÉCIMEN", "Obsèques de Madame Spécimen"], ["Rose D'ESSAI", "Décès de Rose d'Essai"], ["Anne DE LA MAQUETTE", "Avis Anne de la Maquette"], ["Paul MODÈLE TEST", "MODELE TEST Paul"],
  ["?", "Louise SPÉCIMEN"], ["?", "Anne Louis MODÈLE"], ["?", "Louis MODÈLE DURAND"], ["?", "Famille MODÈLE"], ["?", "Obsèques EXEMPLE"], ["?", "un nom à corriger"], ["?", "Nom à corriger"], ["Jean NOM", "Dossier NOM"],
  ["?", "Louis MODÈLE et Alix EXEMPLE"], ["?", "Bonjour", "Je suis la fille de madame Témoin."], ["?", "Question", "Merci. Louis MODÈLE", "Louis MODÈLE|louis@gmail.com"], ["?", "Merci", "À bientôt, Claire MODÈLE", "Claire MODÈLE|claire@gmail.com"],
  ["Alix EXEMPLE", "Question", "Bonjour, à quelle heure ?", "Famille|famille@exemple-perso.fr"], ["?", "Question", "Bonjour", "Mairie|commune@gmail.com"], ["?", "Photo de Louis MODÈLE", "", "Fils|fils@gmail.com"], ["Nora MOREAU", "RE: horaire", "Merci", "Fils|fils@gmail.com"],
  ["?", "Louis MODÈLE", "", "", { receivedDateTime: new Date(T - 40 * J).toISOString() }], ["-", "Catalogue de fin d'année", "Nos nouveautés", PRO], ["-", "Facture 12", "", "MODÈLE Transports|compta@modele-transports.fr"], ["?", "Facture SPÉCIMEN", "", "Spécimen SARL|compta@specimen.fr"], ["?", "Bonjour", "Avez-vous de la place ?"],
  ["", "TR: SCAN", "Louis MODÈLE"], ["", "Personnel : Louis MODÈLE"], ["", "Privé : Louis MODÈLE"], ["", "RE: confidentiel, Louis MODÈLE"], ["Louis MODÈLE", "Effets personnels de Louis MODÈLE"], ["", "Non remis : Louis MODÈLE"], ["", "Louis MODÈLE", "", NOUS, VERS("contact@pf-burkhard.fr")], ["", "Louis MODÈLE", "", "", { isDraft: true }],
  ["Louis MODÈLE", "Mairie d'Exempleville : Louis MODÈLE", "", NOUS, VERS("etat-civil@mairie-exemple.fr")], ["-", "Question", "", NOUS, VERS("claire@gmail.com")]];
let faux = 0; const dit = (ok, t) => { if (!ok) faux++; console.log((ok ? "✅ " : "❌ ") + t); };
const lu = f => !f ? "" : f.type === "dossier" ? f.dos.prenom + " " + f.dos.nom : f.type === "ranger" ? "?" : "-", un = (L, R, o) => PFMAILS.juger(L, D, R, { depuis: T - 60 * J, ...o });
CAS.forEach(([a, o, t, de, x]) => { const r = lu(un([mail(o, t, de, x)])[0]); dit(r === a, `${a || "(pas montré)"} ← « ${o} »${t ? " / « " + t + " »" : ""}${r === a ? "" : " : trouvé " + (r || "(pas montré)")}`); });
/* une conversation suit son défunt ; une personne l'emporte toujours ; Annuler revient en arrière */
const A = mail("Photo de Louis MODÈLE", "", "", { conversationId: "z", receivedDateTime: new Date(T - 5 * 36e5).toISOString() }), B = mail("RE: photo", "Merci", "", { conversationId: "z" }), C = mail("RE: photo", "Bien reçu", NOUS, { conversationId: "z", receivedDateTime: new Date(T).toISOString(), ...VERS("claire@gmail.com") });
const L = (nom, m, h) => ({ Etape: "FIL", Title: nom, Motif: "fil=z;" + m, Quand: new Date(T - 1e6 + h).toISOString() }), R = (...x) => PFMAILS.rangements(x);
dit(lu(un([A, B])[0]) === "Louis MODÈLE" && un([A, B])[0].attend, "la réponse sans nom suit la conversation, et attend");
dit(!un([A, B, C])[0].attend, "notre réponse (Outlook compris) : n'attend plus");
dit(lu(un([A, B], R(L("Jean NOM", "pour=1", 0)))[0]) === "Jean NOM", "rangé à la main : le choix de la personne l'emporte");
dit(lu(un([A, B], R(L("Jean NOM", "pour=1", 0), L("Jean NOM", "annule=1", 9)))[0]) === "Louis MODÈLE", "Annuler : retour à avant");
dit(lu(un([A, B], R(L("Mails", "hors=1", 0)))[0]) === "-", "« Aucun défunt » : autres mails");
dit(!un([A, B], R(L("Louis MODÈLE", "vu=" + B.receivedDateTime, 0)))[0].attend, "« Rien à répondre » : n'attend plus");
dit(un([A, B, mail("RE: photo", "Une question", "", { conversationId: "z", receivedDateTime: new Date(T).toISOString() })], R(L("Louis MODÈLE", "vu=" + B.receivedDateTime, 0)))[0].attend, "un nouveau mail après « Rien à répondre » : attend de nouveau");
D.push(def("Louis", "MODÈLE", 300)); dit(lu(un([mail("Photo de Louis MODÈLE")])[0]) === "?", "deux défunts du même nom et prénom : à ranger");
dit(!un([mail("Photo de Alix EXEMPLE")], {}, { depuis: T })[0].attend, "avant la mise en service : pas « à répondre »");
console.log(faux ? "\n❌ " + faux + " faux" : "\nTout est vert"); if (faux) process.exit(1);
require("./mails-prives.js");
