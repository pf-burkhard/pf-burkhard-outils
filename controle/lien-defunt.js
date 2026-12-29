/* 29/12/2026 : le lien du pouvoir avec le défunt. Rangé avec le nom, relu sans erreur, et jamais sur une fiche de mission, au Planning ni dans un mail. */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "..");
global.window = {}; require("../lib/lien-defunt.js"); const L = window.PFLIEN; let ko = 0;
const egal = (t, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { ko++; console.log("✗ " + t + "\n  reçu    " + JSON.stringify(a) + "\n  attendu " + JSON.stringify(b)); } };
for (const [t, nom, lien] of [
  ["Mme Claire EXEMPLE, fille", "Mme Claire EXEMPLE", "fille"], ["Mme Claire EXEMPLE (sœur)", "Mme Claire EXEMPLE", "sœur"], ["M. Hugo MODÈLE, son fils", "M. Hugo MODÈLE", "fils"],
  ["Mme Léa DÉMO, partenaire de PACS", "Mme Léa DÉMO", "partenaire de PACS"], ["M. Hugo MODÈLE", "M. Hugo MODÈLE", ""], ["", "", ""], [null, "", ""],
  ["M. Hugo MODÈLE, Mme Léa DÉMO", "M. Hugo MODÈLE, Mme Léa DÉMO", ""], ["Mme Léa DÉMO (fille), M. Hugo DÉMO (fils)", "Mme Léa DÉMO (fille), M. Hugo DÉMO (fils)", ""],
  ["Mme Léa DÉMO, fille et M. Hugo DÉMO", "Mme Léa DÉMO, fille et M. Hugo DÉMO", ""], ["Mme Léa DÉMO, 3 rue du Modèle", "Mme Léa DÉMO, 3 rue du Modèle", ""], ["Mme Léa DÉMO, née MODÈLE", "Mme Léa DÉMO, née MODÈLE", ""]])
  egal("lire « " + t + " »", L.couper(t), { nom, lien });
for (const n of ["Mme Léa DÉMO", "M. Hugo MODÈLE", "Alix EXEMPLE"]) { const C = L.choix(n); for (const l of C.deux.concat(C.autres)) egal("aller-retour " + n + " / " + l, L.couper(L.joindre(n, l)), { nom: n, lien: l }); }
egal("Mme : épouse, fille", L.choix("Mme Léa DÉMO").deux, ["épouse", "fille"]); egal("M. : époux, fils", L.choix("M. Hugo DÉMO").deux, ["époux", "fils"]);
egal("sans civilité, on ne devine pas", L.choix("Maxime DÉMO").deux, ["conjoint", "enfant"]);
egal("Mme devient M.", L.accorder("fille", "M. Hugo DÉMO"), "fils"); egal("mot tapé : gardé", L.accorder("voisin", "Mme Léa DÉMO"), "voisin");
egal("pas de nom, pas de lien", L.joindre("", "fille"), ""); egal("lien vidé", L.joindre("Mme Léa DÉMO", ""), "Mme Léa DÉMO"); egal("tapé avec majuscule et virgule", L.joindre("Mme Léa DÉMO", "Nièce, du côté du père"), "Mme Léa DÉMO, nièce du côté du père");
/* les sorties qui ne doivent jamais le porter */
const info = fs.readFileSync(path.join(R, "info-dossier/index.html"), "utf8"), fm = fs.readFileSync(path.join(R, "fiche-mission.html"), "utf8");
egal("Planning : nom sans le lien", /ContactFamille:d\.fam\b/.test(info), false); egal("mail à l'agence : nom sans le lien", /famille : "\+d\.fam\b/.test(info), false);
egal("fiche de mission : nom sans le lien", /function depuisInfo\(m,i,premiere\)\{ i=\{\.\.\.i,fam:PFLIEN\.nom\(i\.fam\)\}/.test(fm), true);
/* la règle de la fiche déjà chez Microsoft (lib/fiche-connue.js) garde aussi le lien */
global.document = global.document || {}; require("../lib/fiche-connue.js"); const F = (vu, ici, lu) => { const r = window.PFCONNU.fondre({ vu: { fam: vu }, ici: { fam: ici }, lu: { fam: lu } }); return r.q.length ? "question" : r.d.fam; }, N = "Mme Léa DÉMO";
egal("ajouté ici : gardé", F(N, N + ", fille", N), N + ", fille"); egal("ajouté par l'autre agence : pas effacé", F(N, N, N + ", fille"), N + ", fille"); egal("jamais lu : pas effacé", F("", N, N + ", fille"), N + ", fille");
egal("retiré exprès : retiré", F(N + ", fille", N, N + ", fille"), N); egal("deux réponses : on demande", F(N, N + ", fille", N + ", nièce"), "question");
console.log(ko ? ko + " défaut(s)" : "✓ lien avec le défunt : tout est bon"); process.exit(ko ? 1 : 0);
