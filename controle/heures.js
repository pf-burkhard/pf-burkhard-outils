/* Les heures des porteurs (lib/heures-porteurs.js), noms inventés. Lancer : node controle/heures.js */
global.window = {}; require("../lib/creneau.js"); require("../lib/heures-porteurs.js");
const H = window.PFHEURES, A = require("assert");
let n = 0; const eq = (a, b, m) => { A.deepStrictEqual(a, b, m); n++; };
eq(["14h-16h30", "14 h à 16 h 30", "22h-1h", "14h-", "9h-9h"].map(H.lire), [150, 150, 180, null, null]);
eq(["3", "2h30", "2 h 30", "2,5", "2:15", "2h", "0", "2h75", "abc", ""].map(H.lire), [180, 150, 150, 150, 135, 120, 0, null, null, null]);
eq([H.txt(150), H.txt(180), H.txt(-65)].map(x => x.replace(/\u00a0/g, " ")), ["2 h 30", "3 h", "−1 h 05"]);
eq([new Date(2026, 7, 3), new Date(2026, 11, 31), new Date(2027, 0, 3), new Date(2027, 0, 4), new Date(2026, 2, 29), new Date(2026, 9, 25)].map(H.semaine), ["2026.32", "2026.53", "2026.53", "2027.01", "2026.13", "2026.43"]);
eq(["2026.32", "2026.53", "2027.01", "2026.13"].map(s => H.semaine(H.lundiDe(s))), ["2026.32", "2026.53", "2027.01", "2026.13"]);
/* une semaine */
const d = (j, h) => new Date(2026, 11, j, h), l = (id, title, type, start, q, statut = "Fait", x = {}) => ({ id, title, type, start, q, statut, lieu: x.sar ? "Sarrebruck" : "", ...x });
const o = { trouver: x => ({ Alix: "a", Sam: "s" })[x] || "", agence: x => x === "Camille", now: d(28, 9) };
const W = L => H.prevoir(L, d(21, 0), o), T = (R, k) => H.total(R.porteurs[k]);
let R = W([l(1, "Anne TEST", "Cérémonie", d(22, 14), ["Alix", "Sam"]), l(2, "Anne TEST", "Inhumation", d(22, 15), ["Alix", "Sam"], "Prévu"), l(3, "Paul TEST", "Mise en bière", d(23, 10), ["Alix", "Camille", "Zoé"])]);
eq([T(R, "a"), T(R, "s"), R.inconnus, R.attente.length], [300, 180, ["Zoé"], 0], "cérémonie et cimetière = une mission ; l'agence n'est pas comptée");
R = W([l(1, "Luc TEST", "Mise en bière", d(23, 10), ["Alix"]), l(2, "Luc TEST", "Crémation", d(23, 14), ["Alix", "Sam"], "Fait", { sar: true })]);
eq([T(R, "a"), T(R, "s")], [240, 90], "4 h en tout, jamais deux fois");
R = W([l(1, "Luc TEST", "Mise en bière", d(23, 10), ["Alix"], "Prévu"), l(2, "Luc TEST", "Cérémonie", d(24, 10), []), l(3, "Luc TEST", "Crémation", d(24, 12), []), l(4, "Luc TEST", "Mise en bière", d(23, 10), ["Alix"], "Annulé"), l(5, "Luc TEST", "Mise en bière", d(28, 8), ["Alix"])]);
eq([R.porteurs, R.attente.map(x => x.quoi)], [{}, ["fait", "nom"]], "pas confirmé = pas compté, mais dit");
eq(H.total([{ id: "1", m: 120 }, { id: "2", m: 180 }], { mod: { 1: 150, 2: 0 }, plus: [{ t: "Lavage", m: 60 }, { t: "Bureau", m: null }] }), 210);
R = W([l(1, "Anne TEST", "Cérémonie", d(22, 14), ["Alix"])]);
eq(new Date(R.porteurs.a[0].d).getHours(), 13, "une cérémonie commence 1 h avant pour les porteurs");
/* la facture : lettres écartées, fin de titre à la ligne, page suivante, accents */
const F = H.facture(["FACTURE N° 12 : août", "EXEMPLE ALIX : PORTEUR Semaine 2026.32", "Hrs normales (03-08/08) 9,00 q 22,56 203,04", "H. DIMANCHE 09/08 1,00 22,56 22,56", "S e m a i n e 2026.32 10,00 225,60",
  "Semaine 2026.33 2,50 56,40", "Total EXEMPLE ALIX 12,50 282,00", "DÉMO SACHA : PORTEUR", "CHAUFFEUR Semaine 2026.32", "Semaine 2026.32 3,00 67,68", "EXEMPLE ALIX : PORTEUR Semaine 2026.36", "Semaine 2026.36 4,00 1 090,24", "Nb Heures 19,50"]);
eq([F.gens.map(g => [g.nom, g.sem]), F.total, F.ecrit], [[["EXEMPLE ALIX", { "2026.32": 600, "2026.33": 150, "2026.36": 240 }], ["DÉMO SACHA", { "2026.32": 180 }]], 1170, 1170]);
const G = [{ k: "a", n: "Alix EXEMPLE", noms: ["Alix EXEMPLE"] }, { k: "s", n: "Sacha DÉMO", noms: ["Sacha DÉMO"] }, { k: "l", n: "Louis MODÈLE", noms: ["Louis MODÈLE"] }];
eq(H.comparer(F, { "2026.32": { a: 600, s: 240, l: 120 }, "2026.36": { a: 180 } }, G), { ecarts: [{ k: "l", n: "Louis MODÈLE", s: "2026.32", a: 120, b: 0, cheval: false }, { k: "s", n: "Sacha DÉMO", s: "2026.32", a: 240, b: 180, cheval: false }, { k: "a", n: "Alix EXEMPLE", s: "2026.36", a: 180, b: 240, cheval: true }], absentes: ["2026.33"], justes: 1 });
eq(H.facture(["Bonjour", "Total : 3,00"]).gens, []);
console.log("✅ heures des porteurs : " + n + " contrôles");
