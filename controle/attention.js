/* Contrôle de lib/attention.js (l'appli prévient quand on planifie), sans navigateur : node controle/attention.js. Noms inventés, rien n'est lu ni écrit. */
process.env.TZ = "Europe/Paris";
global.window = {}; ["feries", "regles", "creneau", "attention"].forEach(f => require("../lib/" + f + ".js"));
const A = window.PFATTENTION, C = window.PFCRENEAU, R = window.PFREGLES; let faux = 0, id = 0;
const egal = (t, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) faux++; console.log((ok ? "✅ " : "❌ ") + t + (ok ? "" : " : " + JSON.stringify(a) + " au lieu de " + JSON.stringify(b))); };
const q = (h, m = 0, j = 7) => new Date(2027, 0, j, h, m), MAR = q(9, 0, 5), M = (nom, type, quand, qui = [], o) => ({ id: ++id, nom, type, quand, qui, statut: "Prévu", lieu: "", ...o });
const GENS = ["Alex", "Sam", "Camille", "Luc", "Alix", "Sacha"], O = o => ({ now: MAR, gens: GENS, ...o });
const quoi = (L, o) => A.tout(L, O(o)).map(a => a.k + (a.n ? ":" + a.n : "")), dire = (x, L, o) => { const a = A.de(x, A.tout(L, O(o))); return a && A.dire(a, x, L, O(o)); }, t = d => d ? d.getDate() + "/" + (d.getMonth() + 1) + " " + A.heure(d) : null;

/* ---------- muette quand tout va bien ---------- */
{ const L = [M("Louis MODÈLE", "Mise en bière", q(9), ["Alex", "Sam"]), M("Louis MODÈLE", "Cérémonie", q(14, 30), ["Alex", "Sam", "Alix", "Sacha"], { lieu: "Église Saint-Blaise, Behren" }), M("Louis MODÈLE", "Inhumation", q(15, 30), ["Alex", "Sam", "Alix", "Sacha"]), M("Sacha DÉMO", "Mise en bière", q(11), ["Alex", "Sam"])];
  egal("une journée bien posée : rien à dire", quoi(L), []);
  egal("l'une finit quand l'autre commence : rien à dire (aucun trajet compté)", quoi([L[0], L[3]]), []); }
egal("personne de choisi : jamais « déjà pris »", quoi([M("A", "Mise en bière", q(9)), M("B", "Mise en bière", q(9))]), []);
egal("une mission passée, faite ou annulée ne réclame rien", quoi([M("A", "Mise en bière", q(9, 0, 4), ["Sam"]), M("B", "Mise en bière", q(9, 0, 4), ["Sam"]), M("C", "Mise en bière", q(9), ["Sam"], { statut: "Fait" }), M("D", "Mise en bière", q(9), ["Sam"], { statut: "Annulé" }), M("E", "Mise en bière", q(9), ["Sam"])]), []);
egal("sans heure : on ne devine rien", quoi([M("A", "Mise en bière", q(0), ["Sam"]), M("B", "Mise en bière", q(9), ["Sam"])]), []);

/* ---------- la même personne à deux endroits ---------- */
const cer = M("Louis MODÈLE", "Cérémonie", q(9), ["Alex", "Sam", "Alix", "Sacha"], { lieu: "Église Saint-Blaise, Behren" }), meb = M("Nadia DÉMO", "Mise en bière", q(10), ["Alex", "Sam"], { lieu: "Behren" }), JEU = [cer, meb];
egal("cérémonie à 9 h (porteurs 8 h à 11 h) et mise en bière à 10 h : une seule alerte pour les deux", quoi(JEU), ["pris"]);
{ const d = dire(meb, JEU); egal("vu de la mise en bière : qui, et sur quoi", [d.titre, d.dit, d.court], ["Alex et Sam sont déjà pris", "Cérémonie de Louis MODÈLE à 9 h, porteurs de 8 h à 11 h.", "Alex, Sam déjà pris"]);
  egal("les deux solutions : d'autres personnes libres, ou l'heure libre la plus proche", d.choix.map(c => c.t), ["Mettre Camille et Luc", "Plutôt à 11 h"]);
  egal("l'équipe proposée remplace seulement ceux qui sont pris", d.choix[0].qui, ["Camille", "Luc"]); }
{ const d = dire(cer, JEU, { gens: ["Alex", "Sam", "Alix", "Sacha"] }); egal("vu de la cérémonie : c'est la mise en bière qui bouge, jamais l'église", d.choix.map(c => [c.t, c.id === meb.id]), [["Décaler la mise en bière de Nadia DÉMO à 11 h", true]]); }
{ const L = [M("A", "Cérémonie", q(10), ["Sam"]), M("B", "Cérémonie", q(10), ["Sam", "Luc"])], d = dire(L[1], L, { gens: ["Sam", "Luc", "Camille"] }); egal("deux cérémonies : personne d'autre que l'équipe ne change", d.choix.map(c => [c.t, c.qui]), [["Mettre Camille", ["Luc", "Camille"]]]);
  egal("plus personne de libre : on ouvre le choix de l'équipe", dire(L[1], L, { gens: ["Sam", "Luc"] }).choix.map(c => c.ouvre), ["eq"]); }
egal("les porteurs de l'inhumation à la suite comptent avec la cérémonie", quoi([M("A", "Cérémonie", q(10), []), M("A", "Inhumation", q(11), ["Sam"]), M("B", "Mise en bière", q(10, 30), ["Sam"])]), ["pris"]);
egal("la cérémonie puis le crématorium avec la même équipe : pas un conflit", quoi([M("A", "Cérémonie", q(10), ["Sam"], { lieu: "Église de Behren" }), M("A", "Crémation", q(11, 30), ["Sam"], { lieu: "Sarrebruck" })]), []);
egal("deux familles au même crématorium, la même personne les accompagne : pas un conflit", [quoi([M("A", "Crémation", q(10), ["Sam"], { lieu: "Sarrebruck" }), M("B", "Crémation", q(10, 45), ["Sam"], { lieu: "Crématorium de Sarrebruck" })]), quoi([M("A", "Crémation", q(10), ["Sam"], { lieu: "Sarrebruck" }), M("B", "Crémation", q(10, 45), ["Sam"], { lieu: "Saint-Avold" })])], [[], ["pris"]]);
egal("la page donne sa façon de comparer les noms", quoi([M("A", "Mise en bière", q(9), ["Sam"]), M("B", "Mise en bière", q(10), ["Sam DÉMO"])], { meme: (a, b) => a.split(" ")[0] === b.split(" ")[0] }), ["pris"]);

/* ---------- l'ordre des étapes ---------- */
{ const L = [M("A", "Mise en bière", q(13), ["Sam"]), M("A", "Cérémonie", q(14, 30))], d = dire(L[0], L); egal("mise en bière encore en cours à l'heure de la cérémonie", [d.titre, d.dit, d.autre === L[1].id], ["La mise en bière finit trop tard", "De 13 h à 15 h. La cérémonie est à 14 h 30.", true]); egal("… l'heure proposée laisse partir les porteurs une heure avant", d.choix.map(c => c.t), ["Plutôt à 11 h 30"]); }
egal("finie juste avant la cérémonie : on ne dit rien (on ne parle que si c'est sûr)", quoi([M("A", "Mise en bière", q(12), ["Sam"]), M("A", "Cérémonie", q(14, 30))]), []);
{ const L = [M("A", "Mise en bière", q(9), ["Sam"]), M("A", "Crémation", q(13, 30), [], { lieu: "Saint-Avold" })], d = dire(L[0], L); egal("Saint-Avold : il faut y être bien avant la crémation", [d.dit, d.choix.map(c => c.t)], ["De 9 h à 11 h. Il faut être à Saint-Avold à 10 h 50.", ["Plutôt à 8 h 30"]]); egal("… sans recueil, 40 minutes de moins", quoi([L[0], { ...L[1], sans: true }]), []); }
egal("la première des étapes qui suivent compte, pas seulement la cérémonie", quoi([M("A", "Mise en bière", q(9)), M("A", "Crémation", q(10), [], { lieu: "Sarrebruck" }), M("A", "Cérémonie", q(10, 0, 8))]), ["ordre:long", "ordre:avant"]);
{ const L = [M("A", "Sortie de corps", q(9)), M("A", "Mise en bière", q(10), ["Sam"]), M("B", "Mise en bière", q(10), ["Sam"]), M("A", "Cérémonie", q(16))], d = dire(L[1], L, { gens: [] }); egal("jamais avant la fin de la sortie de corps", d.choix.map(c => c.t), ["Plutôt à 12 h"]); }
{ const L = [M("A", "Mise en bière", q(9), ["Sam"]), M("B", "Cérémonie", q(10), ["Sam"]), M("C", "Crémation", q(15), ["Sam"], { lieu: "Saint-Avold", sans: true })], d = dire(L[0], L, { gens: ["Luc"] }); egal("une autre heure n'est jamais proposée à quelqu'un qui doit déjà être à Saint-Avold (15 h, sur place à 13 h)", d.choix.map(c => c.t), ["Mettre Luc", "Plutôt à 16 h"]);
  egal("… ni cette personne pour une mission de 13 h", dire(L[0], [{ ...L[0] }, L[1], { ...L[2], qui: ["Luc"], quand: q(12), sans: true }].map((x, i) => i ? x : L[0]), { gens: ["Luc", "Alix"] }).choix[0].t, "Mettre Alix"); }
{ const L = [M("A", "Mise en bière", q(16, 0, 8), ["Sam"]), M("A", "Cérémonie", q(14, 30))], d = dire(L[0], L); egal("posée le lendemain de la cérémonie : le matin de la cérémonie suffit", d.choix.map(c => c.t), ["Plutôt jeudi 7 à 11 h 30"]); }
{ const L = [M("A", "Mise en bière", q(8, 30, 8), ["Sam"]), M("A", "Cérémonie", q(10, 0, 8))], d = dire(L[0], L); egal("plus de place le matin même : la veille", d.choix.map(c => [c.t, t(c.quand)]), [["Plutôt jeudi 7 à 16 h", "7/1 16 h"]]); }
{ const L = [M("A", "Mise en bière", q(9, 0, 11), ["Sam"]), M("A", "Cérémonie", q(10, 0, 11))], d = dire(L[0], L); egal("cérémonie du lundi matin : le vendredi, ni samedi ni dimanche", d.choix.map(c => t(c.quand)), ["8/1 16 h"]); }
{ const L = [M("A", "Mise en bière", q(16), ["Sam"]), M("A", "Cérémonie", q(10))], d = dire(L[0], L); egal("mise en bière après la cérémonie", [d.titre, d.dit, d.court], ["La mise en bière est après la cérémonie", "Mise en bière à 16 h, cérémonie à 10 h.", "Après la cérémonie"]); }
egal("mise en bière puis inhumation, sans cérémonie", quoi([M("A", "Mise en bière", q(13)), M("A", "Inhumation", q(14))]), ["ordre:long"]);
egal("mise en bière puis crémation le même jour, 2 h avant : rien à dire", quoi([M("A", "Mise en bière", q(9)), M("A", "Crémation", q(11), [], { lieu: "Sarrebruck" })]), []);
{ const L = [M("A", "Crémation", q(10), [], { lieu: "Sarrebruck" }), M("A", "Cérémonie", q(10, 0, 8))], d = dire(L[0], L); egal("crémation avant la cérémonie", [d.titre, d.dit], ["La crémation est avant la cérémonie", "Jeudi 7 à 10 h, et la cérémonie vendredi 8 à 10 h."]); }
{ const L = [M("A", "Cérémonie", q(10)), M("A", "Crémation", q(13), [], { lieu: "Saint-Avold" })]; egal("Saint-Avold trop tôt après l'église", [quoi(L), quoi([L[0], { ...L[1], sans: true }]), quoi([L[0], M("A", "Crémation", q(14), [], { lieu: "Saint-Avold" })])], [["ordre:tot"], [], []]);
  egal("la cérémonie au crématorium même : rien à dire", quoi([{ ...L[0], lieu: "Crématorium de Saint-Avold" }, L[1]]), []); }
egal("l'urne avant la crémation", quoi([M("A", "Inhumation d'urne", q(10)), M("A", "Crémation", q(10, 0, 8), [], { lieu: "Sarrebruck" })]), ["ordre:avant"]);

/* ---------- la loi, le calendrier, les doublons ---------- */
{ const cadre = () => R.cadre({ deces: new Date(2026, 11, 23), type: "Inhumation" }), x = M("A", "Inhumation", q(10)), d = dire(x, [x], { cadre }); egal("au-delà de 14 jours", [d.titre, d.dit, d.voulu], ["Trop tard pour l'inhumation", "Le dernier jour est mercredi 6 janvier. Après, il faut l'accord du préfet.", false]); egal("le préfet a dit oui : silence", quoi([x], { cadre, accord: () => true }), []); }
{ const cadre = () => R.cadre({ deces: new Date(2027, 0, 6), type: "Crémation", crema: "Sarrebruck" }), x = M("A", "Crémation", q(10), [], { lieu: "Sarrebruck" }), d = dire(x, [x], { cadre }); egal("Sarrebruck : 48 h", [d.titre, d.dit], ["Trop tôt pour Sarrebruck", "Pas avant vendredi 8 janvier."]); }
egal("pas de date de décès : on ne dit rien", quoi([M("A", "Inhumation", q(10))], { cadre: () => null }), []);
{ const x = M("A", "Cérémonie", q(10, 0, 10), ["Sam"]), y = M("B", "Mise en bière", q(10, 0, 10), ["Sam"]), d = dire(x, [x]); egal("dimanche", [d.titre, d.court], ["C'est un dimanche", "Dimanche"]); egal("dimanche : personne n'est proposé d'office", dire(y, [x, y]).choix.some(c => c.qui), false);
  egal("trois étapes le même dimanche : dit une seule fois", quoi([M("A", "Mise en bière", q(8, 0, 10)), M("A", "Cérémonie", q(14, 0, 10)), M("A", "Inhumation", q(15, 0, 10))]), ["repos"]); egal("une sortie de corps ou un transfert le dimanche : normal", quoi([M("A", "Sortie de corps", q(9, 0, 10)), M("B", "Transfert", q(9, 0, 10))]), []); }
{ const x = M("A", "Cérémonie", new Date(2027, 2, 26, 10)), d = dire(x, [x]); egal("Vendredi saint, férié en Moselle", d.titre, "C'est un jour férié : Vendredi saint"); }
{ const x = M("A", "Cérémonie", q(2), ["Sam"]), d = dire(x, [x]); egal("« 2 » tapé pour 14 h", [d.titre, d.choix.map(c => c.t)], ["2 h du matin ?", ["Plutôt 14 h"]]); }
egal("une sortie de corps la nuit : normal", quoi([M("A", "Sortie de corps", q(3))]), []);
{ const L = [M("A", "Cérémonie", q(10), [], { lieu: "Église Saint-Rémi, Forbach" }), M("B", "Cérémonie", q(10, 30), [], { lieu: "église st Rémi - Forbach" })]; egal("deux cérémonies dans la même église", quoi(L), ["lieu"]); egal("même commune, église pas dite : on ne dit rien", quoi([{ ...L[0], lieu: "Forbach" }, { ...L[1], lieu: "Forbach" }]), []); }
{ const L = [M("A", "Cérémonie", q(10)), M("A", "Cérémonie", q(14, 30))], d = dire(L[0], L); egal("deux fois la même étape", [d.titre, d.dit], ["Deux cérémonies pour A", "L'autre : jeudi 7 à 14 h 30."]); }
{ const L = [M("A", "Mise en bière", q(9)), M("A", "Mise en bière", q(10))]; egal("deux fois la mise en bière, dite comme on parle", dire(L[0], L).titre, "Deux mises en bière pour A"); }

/* ---------- « C'est voulu », et la suite ---------- */
{ const a = A.tout(JEU, O())[0], vus = { [a.cle]: 1 }; egal("« C'est voulu » : silence", quoi(JEU, { vus }), []); egal("… l'heure change : elle reparle", quoi([cer, { ...meb, quand: q(10, 30) }], { vus }), ["pris"]); egal("… les personnes changent : elle reparle", quoi([cer, { ...meb, qui: ["Alix"] }], { vus }), ["pris"]); egal("le nom et les prénoms s'écrivent comme la page le veut", (d => [d.titre, d.dit, d.choix[0].t])(dire(meb, [{ ...cer, aff: "Louis M." }, meb], { ecrit: n => n.slice(0, 2) + "." })), ["Al. et Sa. sont déjà pris", "Cérémonie de Louis M. à 9 h, porteurs de 8 h à 11 h.", "Mettre Ca. et Lu."]); egal("la clé est la même sur tous les postes", A.tout([{ ...meb }, { ...cer }], O())[0].cle, a.cle); }
{ const e = A.essai(meb, { quand: q(11) }, JEU, O()), f = A.essai(M("Nadia DÉMO", "Mise en bière", q(14), ["Alex"]), { quand: q(8, 30) }, [cer], O()); egal("avant d'enregistrer : 11 h passe, 8 h 30 non", [e, f && f.titre], [null, "Alex est déjà pris"]); egal("rien n'a bougé dans la liste", [t(meb.quand), JEU.length], ["7/1 10 h", 2]); }
egal("en même temps : une information", A.enMemeTemps(M("C", "Mise en bière", q(10)), JEU).map(x => x.type), ["Cérémonie", "Mise en bière"]);

/* ---------- la même lecture du Planning pour toutes les pages, et ce que l'appli retient ---------- */
{ const it = (id, f) => ({ id, fields: { Title: "Louis MODÈLE", TypeInter: "Cérémonie", Quand: q(9).toISOString(), Statut: "Prévu", ...f } }), L = A.lignes([it("1", { PorteursNoms: "alex, Sam ; Luc" }), it("2", { TypeInter: "Crémation", Lieu: "Sarrebruck", Accompagnant: "Noé", PorteursNoms: "Sam" }), it("3", { TypeInter: "Crémation", Lieu: "Saint-Avold", Remarques: "👪 Sans recueil" }), it("4", { Statut: "Annulé" }), it("5", { Quand: "" })], { cle: n => n.toUpperCase(), qui: n => n[0].toUpperCase() + n.slice(1) });
  egal("les lignes du Planning : qui, et l'accompagnant pour Sarrebruck ; ni annulée, ni sans date", L.map(x => [x.id, x.nom, x.aff, x.qui, x.sans]), [["1", "LOUIS MODÈLE", "Louis MODÈLE", ["Alex", "Sam", "Luc"], false], ["2", "LOUIS MODÈLE", "Louis MODÈLE", ["Noé"], false], ["3", "LOUIS MODÈLE", "Louis MODÈLE", [], true]]); }
{ const L = [M("A", "Mise en bière", q(9, 0, 4), ["Sam", "Alex"], { statut: "Fait" }), M("B", "Cérémonie", q(9, 0, 5), ["Luc", "Sam"]), M("C", "Inhumation d'urne", q(9, 0, 5), ["Rose"]), M("D", "Mise en bière", new Date(2026, 10, 1, 9), ["Vieux"])];
  egal("qui proposer : la dernière équipe d'abord, le même genre de mission, depuis 45 jours", A.habitues(M("E", "Mise en bière", q(14)), L), ["Luc", "Sam", "Alex"]); }
{ const v = (Etat, c) => ({ Etape: "CONSEIL", Etat, Motif: "cs=planning:" + c + ";rep=fait" }), V = A.voulus([v("Annulé", "a"), v("Info", "a"), v("Annulé", "b"), { Etape: "N0", Etat: "Info", Motif: "" }]); egal("« C'est voulu », annulé puis redit : le dernier mot compte", [!!V.a, V.b, Object.keys(V).length], [true, null, 2]); }

/* chaque solution proposée tient vraiment : on l'applique, l'alerte disparaît et aucune plus grave n'apparaît */
let vues = 0, mauvais = 0; for (let a = 16; a < 34; a++) for (let b = 16; b < 34; b++) for (const ty of ["Cérémonie", "Mise en bière"]) { const X = M("Louis MODÈLE", ty, q(a >> 1, a % 2 * 30), ["Sam", "Alix"]), Y = M("Nadia DÉMO", "Mise en bière", q(b >> 1, b % 2 * 30), ["Sam"]), Z = M("Nadia DÉMO", "Cérémonie", q(16), ["Luc"]), L = [X, Y, Z], d = dire(Y, L); if (!d) continue;
  for (const c of d.choix.filter(c => c.quand || c.qui)) { vues++; const N = L.map(x => x.id === c.id ? { ...x, ...(c.quand ? { quand: c.quand } : { qui: c.qui }) } : x), w = dire(N.find(x => x.id === Y.id), N); if (w && (w.k === d.k || w.k === "ordre" && d.k !== "ordre")) mauvais++; } }
egal("chaque solution proposée règle vraiment le problème (" + vues + " essais)", [vues > 200, mauvais], [true, 0]);
console.log(faux ? "\n" + faux + " faute(s)" : "\nL'appli prévient : tout est bon."); process.exit(faux ? 1 : 0);
