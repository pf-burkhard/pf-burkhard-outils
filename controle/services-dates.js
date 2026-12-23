/* Contrôle des règles « prendre des nouvelles » (lib/services.js, bilan PF - Réglementation du 16/12/2026) : dates, refus, accord, 3 ans, mots interdits.
   Lancer : node controle/services-dates.js   (noms inventés, rien n'est lu ni écrit) */
process.env.TZ = "Europe/Paris";
global.window = {};
require("../lib/services.js");
const P = window.PFSERVICES, fautes = [];
const D = (a, m, j, h) => new Date(a, m - 1, j, h || 9), T = d => d && d.toLocaleDateString("fr-FR");
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const S = (motif, quand, plus) => Object.assign({ Title: "Jean MODÈLE", Etape: "SERVICES", Etat: "Fait", Motif: motif, Quand: (quand || D(2027, 3, 20)).toISOString() }, plus);
const lignes = (deces, ce, jou, plus) => P.calculer(Object.assign({ dos: [{ Defunt: "Jean MODÈLE", DateDeces: deces, _cree: "2027-01-01T08:00:00Z", _id: 1 }], inf: [], jou: jou || [], maintenant: ce }, plus)).map(l => l.k.replace(/:.*:/, ":"));

for (const [d, v] of [["15/01/2027", "16/03/2027"], ["30/06/2026", "31/08/2026"], ["31/12/2026", "01/03/2027"], ["01/07/2026", "02/09/2026"]]) {
  egal("bilan : décès " + d + " → " + v, T(P.dateLibre(d)), v);
  const l = P.dateLibre(d), veille = new Date(l.getFullYear(), l.getMonth(), l.getDate() - 1, 23, 59);
  egal("  la veille à 23 h 59 : rien", lignes(d, veille), []); egal("  le jour même : 1re carte", lignes(d, l), ["serv:1"]); }
for (let i = 0, d = D(2026, 1, 1); i < 1500; i++, d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {   // tous les jours de 4 ans, février bissextile compris
  const l = P.dateLibre(d), fin = P.plusMois(d, 2); if (l - fin < 82e6 || (fin.getMonth() - d.getMonth() + 12) % 12 !== 2) fautes.push("date " + T(d)); }
egal("date SharePoint (minuit à Paris, veille en UTC)", T(P.jourLocal("2027-01-14T23:00:00Z")), "15/01/2027");
egal("6 mois : 31/08/2026 → 28/02/2027", T(P.dateSix("31/08/2026")), "28/02/2027");
egal("sans date de décès : rien", lignes("", D(2027, 6, 1)), []);
egal("date impossible (31/02) : rien", lignes("31/02/2027", D(2027, 6, 1)), []);
egal("décès dans le futur : rien", lignes("15/01/2028", D(2027, 6, 1)), []);
egal("1re faite : rien avant 6 mois", lignes("15/01/2027", D(2027, 7, 14), [S("fois=1;canal=courrier")]), []);
egal("6 mois : 2e carte", lignes("15/01/2027", D(2027, 7, 15), [S("fois=1;canal=courrier")]), ["serv:2"]);
egal("6 mois, 1re jamais faite : une seule carte, la 2e", lignes("15/01/2027", D(2027, 7, 15)), ["serv:2"]);
egal("2e faite : plus rien", lignes("15/01/2027", D(2027, 9, 1), [S("fois=2;canal=courrier")]), []);
egal("ne plus proposer : plus jamais", lignes("15/01/2027", D(2027, 7, 20), [S("non=1")]), []);
egal("« Pas pour cette famille » à 7 jours : plus jamais", lignes("15/01/2027", D(2027, 7, 20), [S("", 0, { Etape: "INFO", Libelle: "Prise de nouvelles : pas pour cette famille" })]), []);
egal("3 ans après le dernier contact : rien", lignes("15/01/2027", D(2030, 1, 15)), []);
egal("3 ans repoussés par une demande de la famille", lignes("15/01/2027", D(2030, 1, 15), [S("demande=a;service=fleurs;canal=tel", D(2028, 1, 1)), S("regle=a", D(2028, 1, 2))]), ["serv:2"]);
egal("deux dossiers au même nom : la date la plus tardive", lignes("15/01/2027", D(2027, 3, 16), [], { inf: [{ Title: "MODÈLE Jean", Deces: "20/01/2027" }] }), []);
egal("dossier d'avant le 15/12/2026 : rien", P.calculer({ dos: [{ Defunt: "Jean MODÈLE", DateDeces: "15/01/2026", _cree: "2026-12-01T08:00:00Z" }], maintenant: D(2026, 12, 23) }), []);
egal("demande pendant les 2 mois : une ligne tout de suite, seulement elle", lignes("15/01/2027", D(2027, 1, 20), [S("demande=a;service=gravure;canal=agence", D(2027, 1, 20))]), ["dem:a"]);
egal("demande après un refus : on répond, sans rouvrir la carte", lignes("15/01/2027", D(2027, 4, 1), [S("non=1"), S("demande=a;service=monument;canal=tel")]), ["dem:a"]);
egal("demande partie quand le bon est envoyé", lignes("15/01/2027", D(2027, 1, 22), [S("demande=a;service=gravure;canal=agence", D(2027, 1, 20)), S("", D(2027, 1, 21), { Etape: "N5", Libelle: "Bon gravure envoyé à JS Gravure" })]), []);
egal("message laissé : revient au jour dit", [D(2027, 3, 21), D(2027, 3, 23)].map(c => lignes("15/01/2027", c, [S("canal=tel;revient=2027-03-23")]).length), [0, 1]);
const acc = P.calculer({ dos: [{ Defunt: "Jean MODÈLE", DateDeces: "15/01/2027", _cree: "2027-01-01T08:00:00Z" }], jou: [S("accord=tel;le=2027-03-01")], maintenant: D(2027, 3, 20) })[0];
egal("téléphone : seulement avec l'accord noté", [acc.accord, P.calculer({ dos: [{ Defunt: "Jean MODÈLE", DateDeces: "15/01/2027", _cree: "2027-01-01T08:00:00Z" }], jou: [], maintenant: D(2027, 3, 20) })[0].accord], ["2027-03-01", ""]);
egal("d'Yvette, d'Hélène, de Yasmine, de Jean", ["Yvette", "Hélène", "Yasmine", "Jean"].map(n => P.texte(1, n).match(/départ (.*?)\./)[1]), ["d'Yvette", "d'Hélène", "de Yasmine", "de Jean"]);
const long = "Marie-Hélène Odette Jeanne SPÉCIMEN née MODÈLE EXEMPLE";
for (const t of [P.texte(1, long), P.texte(2, long), P.APPEL]) { egal("aucun mot interdit : " + t.slice(0, 32) + "…", P.interdits(t), []); egal("  tient dans le Journal (255 signes)", t.length <= 255, true); }
console.log(fautes.length ? "\n❌ " + fautes.length + " faute(s)" : "\nTout est vert"); process.exit(fautes.length ? 1 : 0);
