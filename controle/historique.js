/* Contrôle de lib/historique.js : ce qui a vraiment disparu d'une fiche se voit, ce qui a été retiré exprès ne s'allume pas.
   Lancer : node controle/historique.js   (dossiers inventés, rien n'est lu ni écrit) */
global.window = global; require("../lib/historique.js");
const H = window.PFHISTO, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const T = (h, m = 0, j = 29) => new Date(Date.UTC(2026, 11, j, h, m)).toISOString();
const F = { Civilite: "Madame", NeeNom: "ESSAI", Cercueil: "Tallys", Capiton: "Blanc", Ceremonie: "Oui", CeremonieLieu: "Saint-Rémi · Forbach", CeremonieLe: "02/01/2027", CeremonieA: "10h", BoiteDons: "Non", Obseques: "Inhumation", Cimetiere: "Forbach", InhumLe: "02/01/2027", InhumA: "11h", Notes: "Lieu de mise en bière : Behren\nFleurs à prendre" };
const V = (...L) => L.map((f, i) => ({ le: T(10 + i), f })), dit = R => R.map(r => r.d + " : " + r.q.map(x => x.l).join(", "));
const sans = (f, ...k) => { const o = { ...f }; k.forEach(x => { o[x] = ""; }); return o; };

/* les vraies pertes */
const vide = Object.fromEntries(Object.keys(F).map(k => [k, ["Civilite", "Obseques"].includes(k) ? F[k] : ""]));
egal("fiche réécrite avec des cases vides : tout ce qui manque est dit", dit(H.pertes(V(F, vide))), ["13 : Nom de naissance, Cercueil, Capiton, Cérémonie, Cérémonie, lieu, Cérémonie, jour, Cérémonie, heure, Boîte à dons, Cimetière, Inhumation, jour, Inhumation, heure, Lieu de mise en bière, Remarque"]);
egal("ce qui a été remis depuis n'est plus demandé", dit(H.pertes(V(F, vide, { ...F, Cercueil: "", Capiton: "" }))), ["13 : Cercueil, Capiton"]);
egal("la valeur d'avant est gardée", H.pertes(V(F, sans(F, "CeremonieLieu", "Cercueil"))).map(r => r.q.map(x => x.v)), [["Tallys", "Saint-Rémi · Forbach"]]);
egal("deux pertes à deux moments : les deux, la plus récente d'abord", dit(H.pertes(V(F, sans(F, "Cercueil"), sans(F, "Cercueil", "Capiton")))), ["1 : Capiton", "1 : Cercueil"]);
/* ce qui part exprès */
egal("inhumation devenue crémation : pas une perte", dit(H.pertes(V(F, { ...sans(F, "Cimetiere", "InhumLe", "InhumA"), Obseques: "Crémation" }))), []);
egal("« Pas de cérémonie » : pas une perte", dit(H.pertes(V(F, { ...sans(F, "CeremonieLieu", "CeremonieLe", "CeremonieA", "BoiteDons"), Ceremonie: "Non" }))), []);
egal("la cérémonie a disparu, puis quelqu'un a répondu « Non » : plus rien à dire", dit(H.pertes(V(F, sans(F, "Ceremonie", "CeremonieLieu", "CeremonieLe", "CeremonieA", "BoiteDons"), { ...sans(F, "CeremonieLieu", "CeremonieLe", "CeremonieA", "BoiteDons"), Ceremonie: "Non" }))), []);
egal("une note corrigée n'est pas une note perdue", dit(H.pertes(V(F, { ...F, Notes: "Fleurs à prendre\nLieu de mise en bière : Forbach" }))), []);
egal("fiche jamais modifiée, ou sans historique", [H.pertes(V(F)), H.pertes([]), H.pertes(null)], [[], [], []]);
/* une ancienne heure revenue */
const P = (q, l = "Saint-Rémi", p = "Alex, Sam") => ({ Quand: q, Lieu: l, PorteursNoms: p }), W = (...L) => L.map(([h, m, f]) => ({ le: T(h, m), f }));
egal("10 h, 11 h, puis de nouveau 10 h : dit", H.retours(W([8, 0, P(T(9, 0, 31))], [9, 0, P(T(10, 0, 31))], [9, 30, P(T(9, 0, 31))])).map(r => [r.l, r.la, r.avant, r.le]), [["heure", T(9, 0, 31), T(10, 0, 31), T(9, 30)]]);
egal("« Annuler » touché dans la minute : rien", H.retours(W([8, 0, P(T(9, 0, 31))], [9, 0, P(T(10, 0, 31))], [9, 1, P(T(9, 0, 31))])), []);
egal("corrigée depuis : rien", H.retours(W([8, 0, P(T(9, 0, 31))], [9, 0, P(T(10, 0, 31))], [9, 30, P(T(9, 0, 31))], [9, 50, P(T(10, 0, 31))])), []);
egal("la même équipe dans un autre ordre : rien ; l'ancienne équipe revenue : dit", [H.retours(W([8, 0, P(1, "a", "Alex, Sam")], [9, 0, P(1, "a", "Sam, Alex")], [10, 0, P(1, "a", "Alex, Sam")])), H.retours(W([8, 0, P(1, "a", "Alex, Sam")], [9, 0, P(1, "a", "Alex, Luc")], [10, 0, P(1, "a", "Sam, Alex")])).map(r => r.l + " " + r.avant)], [[], ["porteurs Alex, Luc"]]);
egal("le moment où une ligne est annulée", [H.annulee(W([8, 0, { Statut: "Prévu" }], [9, 0, { Statut: "Annulé" }], [10, 0, { Statut: "Annulé" }])), H.annulee(W([8, 0, { Statut: "Prévu" }]))], [T(9), null]);
/* la liste commune */
const L = [{ prenom: "Rose", nom: "DÉMO" }, { prenom: "Louis", nom: "MODÈLE" }, { prenom: "Camille", nom: "EXEMPLE" }];
egal("liste commune : partis, et qui manquent encore", H.partis(L, [L[0]], [L[0], L[1]]), ["Camille EXEMPLE"]);
egal("nom corrigé : pas parti", H.partis(L, [L[0], L[1], { prenom: "Camille", nom: "EXEMPLES", alias: ["Camille EXEMPLE"] }], L.slice(0, 1).concat({ prenom: "Camille", nom: "EXEMPLES", alias: ["Camille EXEMPLE"] })), []);
console.log(fautes.length ? "\n" + fautes.length + " défaut(s) : ne pas mettre en service." : "\nTout est vert."); process.exit(fautes.length ? 1 : 0);
