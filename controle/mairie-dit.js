/* Contrôle de lib/mairie-dit.js (29/12/2026) : la réponse d'une mairie dite en une action, et jamais à tort. Au moindre doute, ses mots à elle.
   Lancer : node controle/mairie-dit.js   (textes inventés, rien n'est lu ni écrit) */
const fs = require("fs"), vm = require("vm"), path = require("path"), LIB = path.resolve(__dirname, "..", "lib");
const w = { location: { href: "https://exemple.example/lib/", search: "" }, document: { currentScript: null }, console, setTimeout, URL };
w.window = w; vm.createContext(w);
for (const f of ["scan-lecture", "mairie-dit"]) vm.runInContext(fs.readFileSync(path.join(LIB, f + ".js"), "utf8"), w, { filename: f });
let ko = 0; const M = w.PFMAIDIT, TOUT = ["acte de décès", "fermeture du cercueil", "crémation", "inhumation"];
const dit = (t, voulu, o) => { const r = M.phrase(M.lire(t, { pj: true, attendus: TOUT, ...o })); if (r !== voulu) ko++; console.log((r === voulu ? "✅ " : "❌ ") + JSON.stringify(t).slice(0, 90) + " → " + (r || "ses mots") + (r === voulu ? "" : "   au lieu de : " + voulu)); };
/* elle demande */
dit("Bonjour,\n\nIl manque le certificat de décès pour établir l'acte de décès.\n\nCordialement", "demande le certificat de décès");
dit("Bonjour, pourriez-vous me transmettre le pouvoir et le projet de décès ? Merci", "demande la déclaration de décès et le pouvoir");
dit("Merci de nous envoyer le certificat de crémation.", "demande le certificat de crémation");
dit("Bonjour\nIl me faut l'acte de décès svp", "demande l'acte de décès");
dit("Il manque :\n- le pouvoir\n- le certificat de décès\n- l'attestation de présence de la famille", "demande 3 papiers");
dit("Pouvez-vous m'envoyer le livret de famille ?", "demande le livret de famille");
dit("Je n'ai pas la déclaration de transport avant mise en bière.", "demande la déclaration de transport");
/* elle envoie */
dit("Bonjour,\nVeuillez trouver ci-joint l'autorisation de fermeture de cercueil et l'autorisation de crémation.\nCordialement", "a envoyé l'autorisation de fermeture et l'autorisation de crémation");
dit("Voici l'acte de décès.", "a envoyé l'acte de décès");
dit("Ci-joint le permis d'inhumer.", "a envoyé l'autorisation d'inhumation");
dit("Ci-joint l'autorisation de crémation.", "", { pj: false });
dit("Ci-joint l'autorisation de crémation.", "", { attendus: ["inhumation"] });
dit("Ci-joint l'autorisation de crémation. " + "Bonne réception de ces documents. ".repeat(8), "", { debut: true });
/* doute : ses mots, rien d'inventé */
dit("Le certificat de décès est au nom d'une autre personne, il faut le bon.", "");
dit("Il faut corriger l'heure sur la demande de crémation.", "");
dit("Il ne manque rien, bonne journée.", "");
dit("Vous n'avez pas besoin de m'envoyer le pouvoir.", "");
dit("Nous avons bien reçu le certificat de décès, merci.", "");
dit("Ci-joint l'autorisation de fermeture. Il manque le pouvoir.", "");
dit("Quelle est la profession du défunt ?", "");
dit("Pourriez-vous m'appeler ?", "");
dit("Le certificat de décès n'est pas signé, pouvez-vous me le renvoyer ?", "");
dit("Je reviens vers vous.", ""); dit("", "");
/* notre propre demande, reprise sous la réponse, ne compte pas */
dit("Bien reçu.\n\nDe : Pompes Funèbres\nEnvoyé : lundi\nPouvez-vous nous transmettre l'acte de décès ? Ci-joint le certificat de décès", "");
dit("C'est noté.\nLe lun. 28 déc. 2026 à 10:00, Pompes Funèbres a écrit :\nil nous faut le pouvoir", "");
dit("Bonjour, il manque le pouvoir.\n________________________________\nDe : Pompes Funèbres\nci-joint le certificat de décès", "demande le pouvoir");
/* le certificat de décès : seulement pour la mairie qui en a besoin */
for (const [L, voulu] of [[["acte de décès"], "oui"], [["fermeture du cercueil", "crémation"], "oui"], [["admission en chambre funéraire"], "oui"], [["acte de décès", "fermeture du cercueil", "inhumation"], "oui"], [["inhumation"], "cim"], [["fermeture du cercueil", "inhumation"], ""], [["crémation"], ""], [[], ""]]) {
  const r = M.certificat(L), p = M.parMail(["Certificat de décès", "Livret de famille", "Pièce d'identité"], L).length, ok = r === voulu && p === (voulu === "oui" ? 1 : 0); if (!ok) ko++; console.log((ok ? "✅ " : "❌ ") + "certificat, demandé : " + (L.join(", ") || "rien") + " → " + (r || "une personne choisit")); }
console.log(ko ? "\n❌ " + ko + " erreur(s)" : "\n✅ Tout est juste"); process.exit(ko ? 1 : 0);
