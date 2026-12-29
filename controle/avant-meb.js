/* Contrôle du transfert avant mise en bière (lib/avant-meb.js, lib/obseques-controle.js) : il se déduit de l'endroit où repose la personne, il n'est jamais réclamé sans raison.
   Lancer : node controle/avant-meb.js   (défunts inventés, rien n'est lu ni écrit) */
process.env.TZ = "Europe/Paris";
global.window = {}; global.document = { getElementById: () => null };
require("../lib/avant-meb.js"); global.PFAVANT = window.PFAVANT;
require("../lib/indispensable.js"); global.PFINDIS = window.PFINDIS;
require("../lib/obseques-controle.js");
const A = window.PFAVANT, O = window.PFOBS, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const etat = (repos, notes) => A.lire({ repos, notes }).etat;

/* ---------- la règle ---------- */
egal("déjà à Behren, à Forbach, à Habsterdick : pas de transfert", ["Behren", "Forbach", "Chambre funéraire de Behren-lès-Forbach", "Chambre funéraire de Forbach", "Chambre funéraire d'Habsterdick"].map(x => etat(x)), Array(5).fill("non"));
egal("hôpital, domicile, autre chambre funéraire : où se fait la mise en bière ?", ["Hôpital Marie-Madeleine, Forbach", "Hôpital de Forbach", "Domicile", "12 rue de Behren, Forbach", "Chambre funéraire de Sarreguemines"].map(x => etat(x)), Array(5).fill("meb"));
egal("lieu inconnu : où repose la personne ?", ["", "Hôpital", "Autre"].map(x => A.lire({ repos: x }).t), Array(3).fill("Où repose la personne ?"));
egal("mise en bière sur place à l'hôpital : pas de transfert", etat("Hôpital de Forbach", "Lieu de mise en bière : Hôpital de Forbach"), "non");
egal("mise en bière ailleurs que le lieu de repos : l'amener quand ?", [etat("Forbach", "Lieu de mise en bière : Chambre funéraire de Behren"), etat("Domicile", "Lieu de mise en bière : Forbach")], ["quand", "quand"]);
egal("une réponse notée gagne toujours", [etat("Hôpital de Forbach", "Avant mise en bière : Non"), etat("Behren", "Avant mise en bière : Domicile → Chambre funéraire de Behren"), etat("", "Avant mise en bière : Non"), etat("Forbach", "Recueil de la famille : Oui · Avant mise en bière : Non · Lieu de mise en bière : Behren")], ["non", "oui", "non", "non"]);
const t = A.lire({ repos: "Behren", notes: "Avant mise en bière : Domicile → Chambre funéraire de Behren" });
egal("départ et arrivée relus", [t.de, t.a], ["Domicile", "Chambre funéraire de Behren"]);
egal("le lieu change, la réponse change avec lui", [etat("Hôpital de Forbach"), etat("Behren"), etat("Hôpital de Forbach")], ["meb", "non", "meb"]);

/* ---------- les obsèques et l'accueil ---------- */
const dem = new Date(); dem.setDate(dem.getDate() + 1); dem.setHours(14, 0, 0, 0);
const C = (repos, notes, plan, lieu) => O.controle({ type: "Crémation", k: { deces: "-", repos, notes, cer: "Non", crema: "Sarrebruck" }, plan: [{ type: "Mise en bière", quand: dem, lieu: lieu || "", manque: "" }].concat(plan || []), jou: [], recap: true });
const sor = c => c.L.filter(x => x.id === "sor").map(x => x.t || x.txt), titre = c => O.titre(c.L.filter(x => x.id === "sor" || x.id === "meb"));
egal("à Behren : l'étape n'existe nulle part", [sor(C("Behren")), /transfert avant/.test(C("Behren").manques.join())], [[], false]);
egal("à l'hôpital : une question en clair sur l'accueil", titre(C("Hôpital de Forbach")), "Où se fait la mise en bière ?");
egal("à l'hôpital, mise en bière posée à Behren au Planning : le transfert est déjà rempli", [(x => [x.etat, x.de, x.a])(A.lire({ repos: "Hôpital de Forbach", plan: "Behren" })), titre(C("Hôpital de Forbach", "", [], "Behren")), sor(C("Hôpital de Forbach", "", [], "Hôpital de Forbach"))], [["oui", "Hôpital de Forbach", "Behren"], "Fixer le jour et l'heure du transfert avant mise en bière", []]);
egal("lieu inconnu : une question en clair", titre(C("")), "Où repose la personne ?");
egal("lieu remis à plus tard : demandé une seule fois", C("", "À confirmer : lieu de repos").L.filter(x => /repos/i.test(x.l)).length, 1);
egal("transfert noté : son jour et son heure", titre(C("Behren", "Avant mise en bière : Domicile → Chambre funéraire de Behren")), "Fixer le jour et l'heure du transfert avant mise en bière");
const S = (x) => [Object.assign({ type: "Sortie de corps", quand: new Date(+dem - 36e5), lieu: "Domicile", manque: "" }, x)];
egal("transfert déjà au Planning sans porteurs : il reste demandé, même à Behren", titre(C("Behren", "", S({ manque: "porteurs" }))), "Choisir les porteurs du transfert avant mise en bière");
egal("transfert fait : plus rien à demander", titre(C("Hôpital de Forbach", "", S({ fait: true }))), "");
egal("jamais « +3 » ni « oui ou non » sur le transfert", ["", "Behren", "Domicile"].some(r => /\+\d|transfert oui/.test(O.titre(C(r).L) + C(r).manques.join())), false);

console.log(fautes.length ? "\n❌ " + fautes.length + " faute(s)" : "\n✅ Tout est bon");
process.exit(fautes.length ? 1 : 0);
