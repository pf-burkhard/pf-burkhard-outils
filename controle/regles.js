/* Contrôle des règles funéraires de l'appli (lib/regles.js) : 24 h, 14 jours, 48 h, Sarrebruck, départs particuliers, fériés de Moselle.
   Lancer : node controle/regles.js   (noms inventés, rien n'est lu ni écrit) */
process.env.TZ = "Europe/Paris";
global.window = {};
require("../lib/feries.js"); require("../lib/regles.js");
const P = window.PFREGLES, fautes = [];
const T = d => d && d.toLocaleDateString("fr-FR"), n = j => j && j.n;
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const c = (deces, plus) => P.cadre(Object.assign({ deces, type: "Inhumation" }, plus)), SAR = { type: "Crémation", crema: "Sarrebruck" };

egal("décès le 23/09/2024 : dernier jour le 07/10/2024 (exemple officiel)", T(c("23/09/2024").lim), "07/10/2024");
egal("passage à l'heure d'hiver", T(c("20/10/2026").lim), "03/11/2026");
egal("date SharePoint (minuit à Paris, veille en UTC)", T(c("2026-12-09T23:00:00Z").lim), "24/12/2026");
egal("le dernier jour est encore bon", P.juger("07/10/2024", c("23/09/2024")), null);
egal("le lendemain : trop tard", n(P.juger("08/10/2024", c("23/09/2024"))), "tard");
egal("le jour du décès : trop tôt", n(P.juger("10/12/2026", c("10/12/2026"))), "tot");
egal("le lendemain : pas avant l'heure du décès", n(P.juger("11/12/2026", c("10/12/2026"))), "juste");
egal("2 jours après : rien à dire", P.juger("12/12/2026", c("10/12/2026")), null);
egal("Sarrebruck, le lendemain : trop tôt", n(P.juger("11/12/2026", c("10/12/2026", SAR))), "tot");
egal("Sarrebruck, 2 jours après : pas avant l'heure du décès", n(P.juger("12/12/2026", c("10/12/2026", SAR))), "juste");
egal("Saint-Avold : 24 h comme partout en France", n(P.juger("11/12/2026", c("10/12/2026", { type: "Crémation", crema: "Saint-Avold" }))), "juste");
egal("Sarrebourg est en Moselle : 24 h, pas le délai de Sarrebruck", n(P.juger("11/12/2026", c("10/12/2026", { type: "Crémation", crema: "Sarrebourg" }))), "juste");
egal("procureur : 14 jours après son accord", T(c("01/12/2026", { depart: P.depart("Avant mise en bière : Non\nDépart du délai : procureur 05/12/2026") }).lim), "19/12/2026");
egal("procureur, pas encore d'accord : pas de dernier jour", [c("01/12/2026", { depart: P.depart("Départ du délai : procureur") }).lim, P.alerte({ cadre: c("01/12/2026", { depart: P.depart("Départ du délai : procureur") }), now: new Date(2026, 11, 20) })], [null, { quoi: "depart", k: "procureur" }]);
egal("étranger : 14 jours après l'arrivée, sans minimum", (x => [T(x.lim), x.min])(c("01/12/2026", { depart: P.depart("Départ du délai : étranger 08/12/2026") })), ["22/12/2026", null]);
egal("sans date de décès : on ne dit rien", [c(""), P.juger("11/12/2026", null), P.alerte({ cadre: null })], [null, null, null]);
egal("date impossible : on ne dit rien", c("31/02/2026"), null);
const al = (j, obs) => { const a = P.alerte({ cadre: c("10/12/2026"), obs, now: new Date(2026, 11, 10 + j, 15) }); return a && [a.quoi, a.reste, a.grave]; };
egal("9 jours sans date : rien", al(9), null); egal("10 jours : à fixer", al(10), ["date", 4, false]); egal("12 jours : grave", al(12), ["date", 2, true]); egal("15 jours : dépassé", al(15), ["date", -1, true]);
egal("date choisie dans le délai : rien", al(12, "24/12/2026"), null); egal("date après le délai : tout de suite", al(1, "28/12/2026"), ["tard", 13, true]); egal("obsèques passées : rien", al(12, "15/12/2026"), null);
egal("transfert sans cercueil", ["11/12/2026", "12/12/2026", "13/12/2026"].map(j => P.transfert(j, "10/12/2026").slice(0, 8)), ["", "À finir ", "Plus de "]);
egal("fériés de Moselle et dimanches", ["26/12/2026", "26/03/2027", "27/12/2026", "28/12/2026"].map(j => P.repos(j).split(" :")[0]), ["Jour férié (Saint-Étienne)", "Jour férié (Vendredi saint)", "Dimanche", ""]);
const J = (cs, rep, h) => ({ Etape: "CONSEIL", Etat: "Info", Motif: "cs=delai:" + cs + ";rep=" + rep, Quand: "2026-12-22T" + (h || "10") + ":00:00Z" }), O = { Etape: "OBS", Etat: "Fait", Libelle: "Obsèques : délai demandé au préfet", Motif: "jour=2026-12-24", Quand: "2026-12-21T10:00:00Z" };
const tard = P.alerte({ cadre: c("10/12/2026"), obs: "28/12/2026", now: new Date(2026, 11, 22) });
egal("demandé au préfet : on le sait, pas encore d'accord", (x => [x.ok, !!x.dem])(P.suivi([O], tard)), [false, true]);
egal("accord donné sans date : vaut pour la date choisie ensuite", P.suivi([O, J("2026-12-24", "fait")], tard).ok, true);
egal("accord jusqu'au 30 : vaut pour le 28, pas l'inverse", [P.suivi([J("2026-12-30", "fait")], tard).ok, P.suivi([J("2026-12-26", "fait")], tard).ok], [true, false]);
egal("accord annulé : de nouveau à demander", P.suivi([J("2026-12-24", "fait", "10"), J("2026-12-24", "annule", "11")], tard).ok, false);
/* 29/12/2026 : la demande de dérogation (lib/derogation.js) */
require("../lib/laissez-passer.js"); require("../lib/derogation.js"); const D = window.PFDEROG;
const X = { qui: "Madame Alix EXEMPLE", civ: "Madame", decesTxt: "10 décembre 2026", crem: true, quand: "lundi 28 décembre 2026 à 10 h", lieu: "crématorium de Saint-Avold", limite: "jeudi 24 décembre 2026", hab: "00", liste: "<ul></ul>" };
const M = D.mail(Object.assign({ raison: "La fille <arrive> le 27." }, X));
egal("dérogation : le mail dit tout", [/décédée le 10 décembre 2026/, /lundi 28 décembre 2026 à 10 h/, /jeudi 24 décembre 2026/, /&lt;arrive&gt; le 27/].every(r => r.test(M.html)), true);
egal("dérogation : rien de vide ni de faux, et pas de nom dans l'objet", [/undefined|null|NaN/.test(M.html + D.mail({ qui: "Louis MODÈLE", liste: "" }).html), M.objet], [false, "Demande de dérogation au délai de crémation"]);
egal("dérogation : 4 papiers, 5 avec le procureur", [D.pieces({ crem: true }).length, D.pieces({ procureur: true }).length], [4, 5]);
const A = (m, q) => ({ Motif: m, Quand: q });
egal("dérogation et laissez-passer : chacun son adresse, un autre département n'est pas retenu", [D.adresse, window.PFPASSE.adresse].map(f => f([A("pour=prefecture;a=lp@exemple.fr;cas=corps", "1"), A("pour=prefecture;a=der@exemple.fr;cas=delai", "2"), A("pour=prefecture;a=loin@exemple.fr;cas=delai;hors=1", "3")])), ["der@exemple.fr", "lp@exemple.fr"]);
egal("dérogation : le mail parti fait passer l'étape à « demandé »", !!P.suivi([{ Etape: "OBS", Libelle: "Obsèques : délai demandé au préfet", Motif: "pour=prefecture;a=der@exemple.fr;cas=delai;jour=2026-12-28;papiers=Acte de décès", Quand: "2026-12-20T10:00:00Z" }], tard).dem, true);
egal("chaque règle a sa source et sa date de relecture", Object.values(P.R).every(r => r.t && r.s.includes(P.RELU)), true);
/* 29/12/2026 : une date tapée sans année, autour du 1er janvier (lib/date-mots.js ; même calcul dans chaque page) */
require("../lib/date-mots.js");
const an = (tape, a, m, j) => T(window.PFDATE.jour(tape, new Date(a, m - 1, j)));
egal("fin décembre : « 4/1 » est l'an prochain", an("4/1", 2026, 12, 30), "04/01/2027");
egal("début janvier : « 30/12 » est le mois dernier", an("30/12", 2027, 1, 5), "30/12/2026");
egal("début janvier : « mercredi 30 décembre » aussi", an("mercredi 30 décembre", 2027, 1, 5), "30/12/2026");
egal("en été, rien ne change", [an("30/6", 2027, 7, 10), an("1/9", 2027, 7, 10), an("1/2", 2027, 7, 10)], ["30/06/2027", "01/09/2027", "01/02/2028"]);
egal("une date impossible n'est pas comprise", window.PFDATE.jour("31/2", new Date(2027, 0, 5)), false);
/* 29/12/2026 : les jours où Le Républicain Lorrain ne paraît pas (lib/feries.js), pour ne jamais proposer une parution le 1er janvier */
const F = window.PFFERIE;
egal("le journal ne paraît pas le 1er janvier : le 2", [F.sansJournal("2027-01-01"), F.parution("2027-01-01"), F.alerte("2027-01-01").t], ["le 1er janvier", "2027-01-02", "err"]);
egal("ni le 25 décembre, ni le 1er mai", [F.parution("2026-12-25"), F.parution("2027-05-01")], ["2026-12-26", "2027-05-02"]);
egal("lundi de Pâques, lundi de Pentecôte, 15 août : à vérifier", ["2027-03-29", "2027-05-17", "2027-08-15"].map(j => F.alerte(j).t), ["warn", "warn", "warn"]);
egal("il paraît le 31 décembre, le 26 décembre et le 8 mai", ["2026-12-31", "2026-12-26", "2027-05-08"].map(j => F.alerte(j)), [null, null, null]);
if (fautes.length) { console.error("\n" + fautes.length + " faute(s)"); process.exit(1); }
console.log("\nRègles funéraires : tout est bon.");
