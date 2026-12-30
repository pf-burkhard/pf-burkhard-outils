/* Contrôle des obsèques posées d'un coup (lib/poser-obseques.js) : les heures proposées, ce qui bloque, qui est pris.
   Lancer : node controle/poser-obseques.js   (noms inventés, rien n'est lu ni écrit) */
process.env.TZ = "Europe/Paris";
global.window = {};
require("../lib/feries.js"); require("../lib/regles.js"); require("../lib/creneau.js"); require("../lib/poser-obseques.js");
const X = window.PFPOSER, R = window.PFREGLES, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const le = (a, m, j, h, n) => new Date(a, m - 1, j, h || 0, n || 0), MAR = le(2027, 1, 5, 10), t = q => q ? q.getDate() + "/" + (q.getMonth() + 1) + " " + X.heure(q) : null;
const cadre = (type, crema, deces) => R.cadre({ deces: deces || le(2027, 1, 3), type, crema });
const plan = (val, p) => X.plan(Object.assign({ R: {}, cer: true, crem: false, now: MAR, autres: [], gens: [], sel: [], val, cadre: cadre("Inhumation") }, p));
const h = P => Object.fromEntries(P.L.map(l => [l.id, t(l.quand)])), JE = (v, p) => plan(Object.assign({ jour: "07/01/2027", heure: "14 h 30" }, v), p);
const CR = (c, p) => Object.assign({ crem: true, crema: c, cadre: cadre("Crémation", c) }, p);
const M = (nom, type, quand, qui, lieu) => ({ nom, type, quand, qui: qui || [], lieu: lieu || "" });

/* ---------- les heures ---------- */
egal("rien tant que l'heure n'est pas finie d'être tapée", plan({ jour: "07/01/2027", heure: "14:" }).pret, false);
egal("cérémonie 14 h 30, inhumation : la journée entière", h(JE()), { meb: "7/1 11 h 30", cer: "7/1 14 h 30", inh: "7/1 15 h 30" });
egal("les porteurs partent 1 h avant", t(JE().depart), "7/1 13 h 30");
egal("crémation : l'heure n'est jamais devinée", h(JE({}, CR("Saint-Avold"))), { meb: "7/1 11 h 30", cer: "7/1 14 h 30", cre: null });
egal("cérémonie à 9 h 30 : la veille, l'heure reste à taper", (l => [l.j, l.h])(JE({ heure: "9 h 30" }).L[0]), ["06/01/2027", ""]);
egal("lundi matin : la mise en bière le vendredi", plan({ jour: "11/01/2027", heure: "9 h 30" }).L[0].j, "08/01/2027");
egal("28 décembre au matin : le 24, pas Noël ni la Saint-Étienne", plan({ jour: "28/12/2026", heure: "9 h 00" }, { now: le(2026, 12, 23, 9), cadre: null }).L[0].j, "24/12/2026");
egal("aujourd'hui : jamais une heure passée", JE({ jour: "05/01/2027", heure: "11 h 30" }, { cadre: null }).L[0].h, "");
egal("scellés 1 h après, si la famille vient", t(JE({}, CR("Saint-Avold", { sc: true, pf: "Oui" })).scelles.q), "7/1 12 h 30");
egal("ce que la personne tape reste", h(JE({ mebH: "10 h 00" })).meb, "7/1 10 h");
egal("une ligne vidée n'est pas posée", X.dates(JE({ inhH: "" })).map(x => x.id), ["meb", "cer"]);
egal("ce qui est connu ne bouge pas et ne se repose pas", X.dates(JE({}, { R: { meb: { quand: le(2027, 1, 7, 9), avecH: true, st: "prev" } } })).map(x => x.id), ["cer", "inh"]);
egal("sans cérémonie : on demande la crémation, la mise en bière reste à taper", h(plan({ jour: "07/01/2027", heure: "15 h 00" }, CR("Sarrebruck", { cer: false }))), { meb: null, cre: "7/1 15 h" });

/* ---------- à confirmer ---------- */
egal("église et cimetière : à confirmer", JE().L.filter(l => l.conf).map(l => l.id), ["cer", "inh"]);
egal("notre salle : rien à demander", JE({}, { nous: true }).L.filter(l => l.conf).map(l => l.id), ["inh"]);
egal("la marque se pose et s'enlève sans toucher au reste", [X.marquer("Boîte à dons", true), X.marquer(X.marquer("Boîte à dons", true), false), X.marquer(X.CONF + " · " + X.CONF, false)], [X.CONF + " · Boîte à dons", "Boîte à dons", ""]);

/* ---------- ce qui bloque ---------- */
egal("inhumation après le 14e jour", JE({ jour: "18/01/2027" }).bloc, "Trop tard : le dernier jour est dimanche 17 janvier.");
egal("le 14e jour passe", JE({ jour: "15/01/2027" }, { cadre: cadre("Inhumation", "", le(2027, 1, 1)) }).bloc, "");
egal("le préfet a dit oui : ça passe", JE({ jour: "18/01/2027" }, { accord: true }).bloc, "");
egal("Sarrebruck : 48 h après le décès", JE({ jour: "06/01/2027", creH: "17 h 00", creJ: "06/01/2027" }, CR("Sarrebruck", { cadre: cadre("Crémation", "Sarrebruck", le(2027, 1, 5)) })).bloc, "Trop tôt pour Sarrebruck : pas avant jeudi 7 janvier.");
egal("mise en bière après la cérémonie", JE({ mebH: "15 h 00" }).bloc, "La mise en bière se fait avant la cérémonie.");
egal("accord du procureur attendu", JE({}, { cadre: { attend: "procureur" } }).bloc, "Il faut d'abord l'accord du procureur.");
egal("une heure mal tapée n'est jamais oubliée en silence", JE({ mebH: "31 h" }).bloc, "Quelle heure pour la mise en bière ?");

/* ---------- un jour passé : c'est déjà fait ---------- */
const HIER = p => JE({ jour: "04/01/2027", mebH: "10 h 00", mebJ: "04/01/2027" }, Object.assign({ cadre: null }, p));
egal("un jour passé est accepté, et rien n'est à confirmer", (P => [P.bloc, P.L.map(l => l.fait), P.L.filter(l => l.conf).length])(HIER()), ["", [true, true, true], 0]);
egal("un jour passé : personne n'est « déjà pris »", HIER({ autres: [M("Jean DUPONT", "Cérémonie", le(2027, 1, 4, 15), ["Sam"])], sel: ["Sam"], gens: ["Sam"] }).alertes, []);
egal("un jour passé : l'heure de la mise en bière n'est pas devinée", JE({ jour: "04/01/2027" }, { cadre: null }).L[0].h, "");
egal("mise en bière ce matin, cérémonie demain : acceptée", (P => [P.bloc, P.L[0].fait, P.L[1].fait])(JE({ mebJ: "05/01/2027", mebH: "8 h 00" })), ["", true, false]);

/* ---------- à voir, sans bloquer ---------- */
egal("mise en bière trop tard pour le départ : on propose l'heure juste", JE({ mebH: "12 h 00" }).alertes.map(a => a.b.v), ["11 h 30"]);
egal("dimanche : on le dit, et personne n'est mis d'office", (P => [P.alertes.length > 0, P.ferme !== ""])(plan({ jour: "10/01/2027", heure: "14 h 30" })), [true, true]);
egal("Saint-Avold trop tôt après la cérémonie", JE({ creH: "16 h 00" }, CR("Saint-Avold", { recueil: "Oui" })).alertes.length, 1);

/* ---------- qui est pris ---------- */
const JEU = [M("Jean DUPONT", "Cérémonie", le(2027, 1, 7, 15), ["Sam"])];
egal("Sam est pris : on propose une heure où toute la journée passe", (a => [/^Sam est déjà pris/.test(a.t), a.b.v])(JE({}, { autres: JEU, sel: ["Sam"], gens: ["Sam", "Alex"] }).alertes[0]), [true, "12 h 00"]);
egal("il se voit sur les prénoms", Object.keys(JE({}, { autres: JEU, gens: ["Sam", "Alex"] }).pris), ["Sam"]);
egal("Alex est libre : rien à dire", JE({}, { autres: JEU, sel: ["Alex"] }).alertes, []);
egal("personne de choisi : on dit l'autre mission à la même heure", JE({}, { autres: JEU }).alertes[0].t, "À la même heure que la cérémonie : cérémonie de Jean DUPONT à 15 h.");
egal("la mise en bière seule gêne : on ne bouge pas la cérémonie", JE({}, { autres: [M("Jean DUPONT", "Mise en bière", le(2027, 1, 7, 11), ["Sam"])], sel: ["Sam"] }).alertes[0].b, { l: "Plutôt 9 h", ch: "mebH", v: "9 h 00" });
egal("deux missions qui se suivent : pas pris ; qui se chevauchent : pris", [JE({}, { autres: [M("Jean DUPONT", "Mise en bière", le(2027, 1, 7, 9, 30), ["Sam"])], sel: ["Sam"] }).alertes.length, JE({}, { autres: [M("Jean DUPONT", "Mise en bière", le(2027, 1, 7, 9, 45), ["Sam"])], sel: ["Sam"] }).alertes.length], [0, 1]);
const VEILLE = [Object.assign(M("Jean DUPONT", "Transfert", le(2027, 1, 6, 23), ["Sam"]), { statut: "Fait" })], MAT = p => JE({ heure: "14 h 30", mebH: "9 h 00" }, Object.assign({ autres: VEILLE, sel: ["Sam"] }, p));
const AL = "Sam : moins de 11 h de repos entre deux de nos missions (fin jeudi à 0 h 30, reprise à 9 h). Changez l'heure ou le porteur.", MO = window.PFCRENEAU.MOTIFS;
egal("pas 11 h de repos : on le dit, on n'empêche pas, on demande pourquoi", (P => [P.bloc, P.alertes.map(a => a.t), P.motifKo])(MAT()), ["", [AL], true]);
egal("un motif choisi vaut pour cette alerte, pas pour une autre, ni un motif inventé", [[MO[1], AL], [MO[1], "autre"], ["Urgence", AL]].map(([motif, motifDe]) => (P => [P.motif, P.motifKo])(MAT({ val: { jour: "07/01/2027", heure: "14 h 30", mebH: "9 h 00", motif, motifDe } }))), [[MO[1], false], ["", true], ["", true]]);
egal("un autre porteur : rien à dire", MAT({ sel: ["Alex"] }).alertes, []);
const SEM = n => Array.from({ length: n }, (_, i) => Object.assign(M("Louis MODÈLE " + i, "Mise en bière", le(2027, 1, 4 + (i / 5 | 0), 8 + (i % 5) * 2), ["Sam"]), { statut: "Fait" })), S35 = (n, p) => JE({ jour: "09/01/2027", heure: "14 h 30" }, Object.assign({ autres: SEM(n), sel: ["Sam"] }, p)), T35 = P => P.alertes.filter(a => /35 h/.test(a.t)).length;
egal("28 h puis 5 h : rien ; 2 h de plus déjà posées pour ce défunt : on le dit", [T35(S35(14)), T35(S35(14, { siens: [Object.assign(M("Jean DUPONT", "Sortie de corps", le(2027, 1, 7, 8), ["Sam"]), { statut: "Fait" })] }))], [0, 1]);
egal("un autre porteur est proposé, le premier sans alerte", S35(15, { gens: ["Sam", "Alex", "Luc"], autres: SEM(15).concat(SEM(15).map(x => Object.assign({}, x, { qui: ["Alex"] }))) }).alertes[0].autre, { l: "Plutôt Luc", de: "Sam", v: "Luc" });
egal("plus de 48 h : aucun motif possible", (P => [P.max, P.motifKo, P.alertes[0].motifs, P.bloc])(S35(22)), [true, true, [], ""]);
/* note pas encore remise aux porteurs : ni « pris », ni nom, seulement l'autre mission à la même heure */
{ const AU = [M("Louis MODÈLE", "Cérémonie", le(2027, 1, 7, 14, 30), ["Sam"])], F = on => { window.PFATTENTION = { PRIS: on }; const P = JE({}, { autres: AU, gens: ["Sam", "Alex"], sel: ["Sam"] }); delete window.PFATTENTION; return [Object.keys(P.pris), P.alertes.map(a => /Sam/.test(a.t)), P.bloc]; };
  egal("interrupteur éteint puis allumé", [F(false), F(true)], [[[], [false], ""], [["Sam"], [true], ""]]); }
/* chaque heure proposée tient vraiment : on la reprend, il ne reste plus d'alerte */
let mauvais = 0, vues = 0; for (let a = 16; a < 36; a++) for (let c = 18; c < 35; c++) { const L = [M("Jean DUPONT", "Cérémonie", le(2027, 1, 7, a >> 1, a % 2 * 30), ["Sam"])], H = (c >> 1) + " h " + (c % 2 ? "30" : "00"), P = JE({ heure: H }, { autres: L, sel: ["Sam"] }), b = P.alertes[0] && P.alertes[0].b; if (!b) continue; vues++; const V = { heure: H }; V[b.ch] = b.v; const Q = JE(V, { autres: L, sel: ["Sam"] }); if (Q.bloc || Q.alertes.some(y => /pris/.test(y.t) && (b.ch === "heure" || /mise en bière/.test(y.t) ))) mauvais++; }
egal("chaque heure proposée est vraiment libre (" + vues + " essais)", mauvais, 0);

console.log(fautes.length ? "\n" + fautes.length + " faute(s) : " + fautes.join(" ; ") : "\nObsèques posées d'un coup : tout est bon.");
process.exit(fautes.length ? 1 : 0);
