/* 30/12/2026 : l'accueil reste rapide avec un an de dossiers (300 obsèques, 5 400 lignes de Journal).
   Pourquoi : les mêmes noms étaient recalculés à chaque comparaison ; avec un an de dossiers l'écran d'un ordinateur lent restait figé 5 secondes, et cela ne se voit pas avec les exemples de ?demo.
   Ici : pas de chronomètre (il dépend de l'ordinateur), on COMPTE les calculs. Trois fois plus de dossiers = trois fois plus de calculs ; si c'est neuf fois, une comparaison « tout avec tout » est revenue.
   Remède : PFNOM.garde (lib/nom-cherche.js) autour de la clé du fichier.
   Lancer : node controle/annee-rapide.js   (aucun navigateur, rien n'est lu ni envoyé) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."), LIMITE = 4.5, fautes = [];
const w = { console, URL, URLSearchParams, setTimeout, clearTimeout, localStorage: { getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null, setItem() {} }, navigator: {}, location: { search: "", hash: "", href: "" },
  document: { currentScript: null, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), head: { appendChild() {} }, documentElement: {} }, addEventListener() {} };
w.window = w; w.self = w; const X = vm.createContext(w);
/* chaque nom mis au propre et chaque jour écrit en lettres compte pour un calcul */
vm.runInContext("var __n=0; (function(){ var a=String.prototype.normalize, b=Date.prototype.toDateString; String.prototype.normalize=function(f){ __n++; return a.call(this,f); }; Date.prototype.toDateString=function(){ __n++; return b.call(this); }; })();", X);
for (const f of ["nom-cherche", "cimetieres", "commune", "feries", "defauts", "scelles", "avant-meb", "heure-partout", "journal", "confirmation", "date-mots", "obseques-controle", "mairie-ouverte", "mairie-suivi", "crema-trajet", "mission-suivi", "rien-oublie", "epreuve", "mails-familles", "doublons-planning"])
  vm.runInContext(fs.readFileSync(path.join(ROOT, "lib", f + ".js"), "utf8"), X, { filename: f });

/* n défunts inventés sur un an : 4 missions, 18 lignes de Journal, une fiche chacun */
function annee(n) {
  const plan = [], jou = [], info = [], auj = new Date(); let id = 1;
  const j = (d, h, m) => new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + d, h, m || 0).toISOString(), jm = d => { const x = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate() + d); return String(x.getDate()).padStart(2, "0") + "/" + String(x.getMonth() + 1).padStart(2, "0") + "/" + x.getFullYear(); };
  for (let i = 0; i < n; i++) {
    const nom = "Rose" + String.fromCharCode(65 + i % 26) + String.fromCharCode(65 + (i / 26 | 0)) + " MODÈLE", d = 5 - Math.round(i * 340 / n), F = x => Object.assign({ Title: nom, DossierID: i + 1, _id: id++ }, x), cre = i % 3 > 0;
    [["Mise en bière", j(d, 10), "Behren"], ["Cérémonie", j(d + 1, 14, 30), "église Saint-Rémi, Forbach"], [cre ? "Crémation" : "Inhumation", j(d + 1, 16), cre ? "Saint-Avold" : "Forbach"], ["Inhumation d'urne", j(d + 20, 11), "Forbach"]]
      .forEach(([t, q, l]) => plan.push(F({ TypeInter: t, Quand: q, Lieu: l, Statut: d < 0 ? "Fait" : "Prévu", PorteursNoms: "Alex, Sam", Source: "Appli" })));
    if (!i) plan.push(F({ TypeInter: "Cérémonie", Quand: j(d + 2, 9), Lieu: "Behren", Statut: "Prévu", Source: "Appli" }));   // posée deux fois : l'alerte « doublon » doit sortir
    for (let k = 0; k < 18; k++) jou.push(F({ Etape: k % 6 ? "N0" : "FM", Libelle: k % 6 ? "Heure changée : mise en bière" : "Fiche de mission sortie", Etat: "Info", Par: "Alix", Quand: j(d - 2, 10, k), Motif: "mise en bière" }));
    info.push(F({ Obseques: cre ? "Crémation" : "Inhumation", Repos: "Behren", MEBDate: jm(d), MEBHeure: "10:00", Ceremonie: "Oui", CeremonieLe: jm(d + 1), CeremonieA: "14:30", Cimetiere: "Forbach", InhumLe: cre ? "" : jm(d + 1), CremaLe: cre ? jm(d + 1) : "", Famille: "Mme EXEMPLE, fille", FamilleTel: "0600000021", Modified: j(d - 3, 9), _cree: j(d - 3, 9) }));
  }
  return { plan, jou, info };
}
const CALCULS = {
  "mails des familles": D => w.PFMAILSFAM.calculer({ plan: D.plan, jou: D.jou, inf: D.info, appels: [], med: [], mde: [], debutGuide: new Date(2026, 0, 1) }),
  "rien n'est oublié": D => w.PFOUBLI.calculer({ plan: D.plan, jou: D.jou, inf: D.info, enc: [], gravures: [], prestim: [["Alex", "ESSAI"], ["Sam", "EXEMPLE"]], debut: new Date(2026, 0, 1) }),
  "doublons du Planning": D => w.PFDBL.analyser(D.plan.map(f => ({ id: f._id, Title: f.Title, TypeInter: f.TypeInter, Quand: f.Quand, Lieu: f.Lieu, Statut: f.Statut })), false),
  "accord de la mairie": D => w.PFMAIRIE.aFaire({ info: D.info, jou: D.jou, depuis: () => Date.now(), mairies: null })
};
const compte = f => { X.__n = 0; const r = f(); return [X.__n, r]; };
for (const [nom, f] of Object.entries(CALCULS)) {
  const [a, ra] = compte(() => f(annee(100))), [b, rb] = compte(() => f(annee(300))), fois = b / Math.max(1, a), ok = fois <= LIMITE && Array.isArray(rb) && (ra.length + rb.length > 0);
  console.log((ok ? "✅ " : "❌ ") + nom + " : " + a + " calculs pour 100 obsèques, " + b + " pour 300 (" + fois.toFixed(1).replace(".", ",") + " fois plus), " + rb.length + " ligne(s)");
  if (!ok) fautes.push(nom + (fois > LIMITE ? " : une comparaison « tout avec tout » est revenue (voir PFNOM.garde, lib/nom-cherche.js)" : " : aucune ligne, le contrôle ne contrôle plus rien"));
}
if (fautes.length) { console.log("\n" + fautes.length + " faute(s) :\n" + fautes.join("\n")); process.exit(1); }
console.log("Un an de dossiers : tout est bon.");
