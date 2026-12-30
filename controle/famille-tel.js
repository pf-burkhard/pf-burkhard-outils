/* Contrôle de lib/famille-tel.js (30/12/2026) : le numéro de la famille, tapé une fois, revient partout. Jamais celui d'une autre famille,
   jamais un numéro écrasé, et « Annuler » n'efface que ce qu'on vient de taper. Sur le poste, il ne reste que sans dossier, et 7 jours au plus.
   Noms et numéros inventés, faux Microsoft.   Lancer : node controle/famille-tel.js */
const fs = require("fs"), vm = require("vm"), path = require("path"), LIB = path.resolve(__dirname, "..", "lib");
let ko = 0; const ok = (quoi, r, v) => { const a = JSON.stringify(r), b = JSON.stringify(v), bon = a === b; if (!bon) ko++; console.log((bon ? "✅ " : "❌ ") + quoi + (bon ? "" : " → " + a + "   au lieu de " + b)); };
const boite = M => { M = M || {}; return { getItem: k => k in M ? M[k] : null, setItem: (k, v) => { M[k] = String(v); }, removeItem: k => { delete M[k]; }, key: i => Object.keys(M)[i], get length() { return Object.keys(M).length; }, M }; };
/* un poste : ses listes, ce qu'il écrit, une panne si on veut ; garde = ce qui était déjà gardé dessus */
function poste(listes, recherche, garde) {
  const L = JSON.parse(JSON.stringify(listes || {})), ecrits = [], p = { L, ecrits, panne: null };
  const w = { location: { search: recherche || "" }, localStorage: boite(garde), sessionStorage: boite(), console: { ...console, warn() {} }, setTimeout, CustomEvent: function (n) { this.type = n; },
    document: { getElementById: () => ({}), addEventListener() {}, dispatchEvent() {}, querySelector: () => null, querySelectorAll: () => [] },
    fetch: async (u, o) => { const m = decodeURIComponent(String(u)).match(/lists\/(\w+)\/items(?:\/(\d+)\/fields)?/), non = p.panne && p.panne.test((o && o.method || "GET") + " " + m[1]);
      if (non) return { ok: false, status: 503, json: async () => ({}) };
      if (o && o.method === "PATCH") { const b = JSON.parse(o.body); ecrits.push(m[1] + " " + m[2] + " " + b.FamilleTel); Object.assign(L[m[1]].find(x => x.id === m[2]).fields, b); return { ok: true, status: 200, json: async () => ({}) }; }
      return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify({ value: L[m[1]] || [] })) }; } };
  w.window = w; vm.createContext(w); for (const f of ["nom-cherche", "famille-tel"]) vm.runInContext(fs.readFileSync(path.join(LIB, f + ".js"), "utf8"), w, { filename: f });
  p.T = w.PFTELFAM; p.w = w; p.jeton = async () => "jeton"; return p; }
const D = (id, nom, tel, qui) => ({ id: String(id), createdDateTime: "2026-12-01T09:00:00Z", fields: { Title: "M-" + id, Defunt: nom, FamilleTel: tel || "", Famille: qui || "" } });
const I = (id, nom, tel, dos) => ({ id: String(id), fields: { Title: nom, FamilleTel: tel || "", DossierID: dos || 0 } });
const essai = async f => { try { return await f(); } catch (e) { return "refusé : " + e.message; } };
const liens = h => (h.match(/tel:[^"]+/g) || []);

(async () => {
  /* retrouver */
  let p = poste({ Dossiers: [D(1, "Louis MODÈLE", "06 00 00 00 11", "M. Sacha MODÈLE, son fils"), D(2, "Alix EXEMPLE"), D(3, "Sacha DÉMO", "06 00 00 00 13 / 03 00 00 00 13"), D(4, "Rose DÉMO", "06 00 00 00 14"), D(5, "Rose DÉMO", "06 00 00 00 15"), D(6, "Lucie EXEMPLE", "06 00 00 00 16"), D(7, "Lucie EXEMPLE", "0600000016"), D(8, "Henri MODÈLE", "voir AVA")] });
  ok("avant la lecture : rien", p.T.de("Louis MODÈLE"), null);
  await p.T.dossiers({ jeton: p.jeton });
  ok("tapé sur une fiche de mission : retrouvé, avec le contact", p.T.de("Louis MODÈLE"), { n: "06 00 00 00 11", qui: "M. Sacha MODÈLE, son fils" });
  ok("le nom écrit autrement (majuscules, accents, ordre)", (p.T.de("modele louis") || {}).n, "06 00 00 00 11");
  ok("dossier sans numéro : rien", p.T.de("Alix EXEMPLE"), null);
  ok("un mot à la place du numéro : rien", p.T.de("Henri MODÈLE"), null);
  ok("inconnu : rien", p.T.de("Odile EXEMPLE"), null);
  ok("deux dossiers à ce nom, deux numéros : aucun n'est montré", p.T.de("Rose DÉMO"), { n: "", qui: "", doute: 1 });
  ok("deux dossiers à ce nom, le même numéro : montré", (p.T.de("Lucie EXEMPLE") || {}).n, "06 00 00 00 16");
  ok("deux numéros : deux touches", liens(p.T.montrer("Sacha DÉMO", "")), ["tel:0600000013", "tel:0300000013"]);
  ok("ce qui suit le numéro ne se compose pas ; deux numéros collés : deux touches ; +33 (0)", [liens(p.T.montrer("X", "06 00 00 00 11 après 18 h")), liens(p.T.montrer("X", "06 00 00 00 11 06 00 00 00 12")), liens(p.T.montrer("X", "+33 (0)6 00 00 00 11"))], [["tel:0600000011"], ["tel:0600000011", "tel:0600000012"], ["tel:+33600000011"]]);
  ok("le doute se dit, sans numéro ni bouton", [liens(p.T.montrer("Rose DÉMO", "")).length, /deux dossiers à ce nom/.test(p.T.montrer("Rose DÉMO", "")), /Le noter/.test(p.T.montrer("Rose DÉMO", ""))], [0, true, false]);
  ok("inconnu : à chercher dans AVA, avec « Le noter »", [/à chercher dans AVA/.test(p.T.montrer("Alix EXEMPLE", "")), /Le noter/.test(p.T.montrer("Alix EXEMPLE", ""))], [true, true]);
  ok("le numéro déjà connu de la page passe devant", liens(p.T.montrer("Louis MODÈLE", "06 00 00 00 77")), ["tel:0600000077"]);
  ok("un nom ne peut rien écrire dans la page", /<img/.test(p.T.montrer('<img src=x onerror=1>', "")), false);

  /* noter */
  p = poste({ InfoDossier: [I(21, "Alix EXEMPLE")], Dossiers: [D(2, "Alix EXEMPLE")] }); await p.T.dossiers({ jeton: p.jeton });
  let r = await p.T.noter("Alix EXEMPLE", "06 00 00 00 21");
  ok("noté dans les deux listes, rien d'autre", p.ecrits, ["InfoDossier 21 06 00 00 00 21", "Dossiers 2 06 00 00 00 21"]);
  ok("visible tout de suite", (p.T.de("Alix EXEMPLE") || {}).n, "06 00 00 00 21");
  await r.annuler(); ok("annulé : les deux cases sont vides", [p.L.InfoDossier[0].fields.FamilleTel, p.L.Dossiers[0].fields.FamilleTel, p.T.de("Alix EXEMPLE")], ["", "", null]);
  r = await p.T.noter("Alix EXEMPLE", "06 00 00 00 21"); p.L.InfoDossier[0].fields.FamilleTel = "06 00 00 00 99"; await r.annuler();
  ok("annulé après la correction d'un collègue : la sienne reste", [p.L.InfoDossier[0].fields.FamilleTel, p.L.Dossiers[0].fields.FamilleTel], ["06 00 00 00 99", ""]);

  p = poste({ InfoDossier: [I(21, "Alix EXEMPLE", "06 00 00 00 98")], Dossiers: [D(2, "Alix EXEMPLE")] }); await p.T.dossiers({ jeton: p.jeton });
  r = await p.T.noter("Alix EXEMPLE", "06 00 00 00 22"); ok("déjà noté par un collègue : le sien est montré, rien n'est écrit", [r.n, r.deja, p.ecrits], ["06 00 00 00 98", 1, []]);
  p = poste({ InfoDossier: [], Dossiers: [D(4, "Rose DÉMO"), D(5, "Rose DÉMO")] }); await p.T.dossiers({ jeton: p.jeton });
  ok("deux dossiers à ce nom : refusé, rien n'est écrit", [await essai(() => p.T.noter("Rose DÉMO", "06 00 00 00 23")), p.ecrits], ["refusé : deux dossiers à ce nom, notez-le dans le bon dossier", []]);
  p = poste({ InfoDossier: [], Dossiers: [] }); await p.T.dossiers({ jeton: p.jeton });
  r = await p.T.noter("Odile EXEMPLE", "06 00 00 00 24"); ok("pas encore de dossier : gardé sur ce poste, aucun dossier créé", [r.poste, p.ecrits, p.T.lire("Odile EXEMPLE")], [1, [], "06 00 00 00 24"]);
  let h = p.T.montrer("Odile EXEMPLE", ""); ok("il se voit, dit « sur ce poste seulement » et s'efface d'un toucher", [liens(h), /sur ce poste seulement/.test(h), /data-teloubli>Effacer</.test(h), /Le noter/.test(h)], [["tel:0600000024"], true, true, false]);
  ok("jamais donné pour le numéro du dossier", p.T.de("Odile EXEMPLE"), null);
  await r.annuler(); ok("annulé : oublié sur ce poste", [p.T.de("Odile EXEMPLE"), p.T.lire("Odile EXEMPLE")], [null, ""]);
  await p.T.noter("Odile EXEMPLE", "06 00 00 00 24 / 03 00 00 00 24"); ok("deux numéros : gardés tous les deux", liens(p.T.montrer("Odile EXEMPLE", "")), ["tel:0600000024", "tel:0300000024"]);
  let remettre = null; p.w.PFPLUS = { annulable: (m, f) => { remettre = f; } }; const avant = JSON.stringify(p.w.localStorage.M); p.T.oublier("Odile EXEMPLE");
  ok("« Effacer » : plus rien sur ce poste, et la page redit « à chercher »", [Object.keys(p.w.localStorage.M), /à chercher dans AVA/.test(p.T.montrer("Odile EXEMPLE", ""))], [[], true]);
  await remettre(); ok("« Annuler » le remet tel quel, sans repartir pour 7 jours", JSON.stringify(p.w.localStorage.M), avant);
  p = poste({ InfoDossier: [I(21, "Alix EXEMPLE", "", 7)], Dossiers: [D(2, "Alix EXEMPLE")] }); await p.T.dossiers({ jeton: p.jeton });
  ok("même nom, mais cette Info est celle d'un autre dossier : refusé, rien n'est écrit", [await essai(() => p.T.noter("Alix EXEMPLE", "06 00 00 00 23")), p.ecrits], ["refusé : deux dossiers à ce nom, notez-le dans le bon dossier", []]);
  p = poste({ InfoDossier: [I(21, "Alix EXEMPLE", "", 2)], Dossiers: [D(2, "Alix EXEMPLE")] }); await p.T.dossiers({ jeton: p.jeton });
  await p.T.noter("Alix EXEMPLE", "06 00 00 00 23"); ok("la bonne Info du bon dossier : noté", p.ecrits.length, 2);
  p = poste({ InfoDossier: [I(21, "Alix EXEMPLE")], Dossiers: [D(2, "Alix EXEMPLE")] }); await p.T.dossiers({ jeton: p.jeton });
  for (const v of ["", "06 12", "bonjour", "06 00 00 00 2", "06 00 00 00 25 / 03 1", "06 00 00 00 25 après 18 h", "06 00 00 00 25 06 00 00 00 26"]) ok("« " + v + " » : refusé", await essai(() => p.T.noter("Alix EXEMPLE", v)), "refusé : vérifiez le numéro");
  ok("rien d'écrit pour un mauvais numéro", p.ecrits, []);
  for (const [v, n] of [["0600000025", "06 00 00 00 25"], ["06-00-00-00-25", "06 00 00 00 25"], ["06 00 00 00 25".replace(/ /g, ".") + " ou 0300000025", "06 00 00 00 25 / 03 00 00 00 25"], ["+49 681 000000", "+49 681 000000"]]) { r = await p.T.noter("Alix EXEMPLE", v); ok("« " + v + " » : écrit par deux, sans tiret", r.n, n); await r.annuler(); }
  p.ecrits.length = 0; p.panne = /InfoDossier|Dossiers/; ok("Microsoft coupé : refusé, rien n'est écrit, rien n'est montré", [await essai(() => p.T.noter("Alix EXEMPLE", "06 00 00 00 26")), p.ecrits, p.T.de("Alix EXEMPLE")], ["refusé : Microsoft 503", [], null]);

  /* sur le poste : 7 jours au plus, et rien dès qu'il est dans un dossier (avis réglementation du 30/12) */
  const K = n => "pfb_tel:" + n.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(" ").sort().join(" "), il = j => Date.now() - j * 864e5, G = o => Object.fromEntries(Object.entries(o).map(([n, [t, j]]) => [K(n), JSON.stringify({ n: t, t: il(j) })])), reste = q => Object.keys(q.w.localStorage.M);
  p = poste({}, "", { ...G({ "Alix EXEMPLE": ["06 00 00 00 31", 6.9], "Louis MODÈLE": ["06 00 00 00 32", 7.1], "Rose DÉMO": ["06 00 00 00 33", 19] }), "pfb_tel:ABIME": "{", autre: "gardé" });
  ok("6 jours : toujours proposé ; 7 jours passés : vraiment effacé dès qu'une page s'ouvre, le reste ne bouge pas", [p.T.lire("Alix EXEMPLE"), p.T.lire("Louis MODÈLE"), reste(p)], ["06 00 00 00 31", "", [K("Alix EXEMPLE"), "autre"]]);
  let vieux = p.w.localStorage.M[K("Alix EXEMPLE")]; p.T.garder("Alix EXEMPLE", "06 00 00 00 31"); ok("le même numéro ne repart pas pour 7 jours", p.w.localStorage.M[K("Alix EXEMPLE")], vieux);
  p.T.garder("Alix EXEMPLE", "06 00 00"); ok("un numéro en cours de frappe ne change rien", p.T.lire("Alix EXEMPLE"), "06 00 00 00 31");
  p.T.garder("Alix EXEMPLE", "06 00 00 00 34"); ok("un autre numéro : 7 jours à partir de maintenant", [p.T.lire("Alix EXEMPLE"), Date.now() - JSON.parse(p.w.localStorage.M[K("Alix EXEMPLE")]).t < 5e3], ["06 00 00 00 34", true]);
  p.T.garder("Alix EXEMPLE", ""); ok("la case vidée : oublié", reste(p), ["autre"]);
  p = poste({ InfoDossier: [], Dossiers: [D(1, "Louis MODÈLE", "06 00 00 00 11"), D(2, "Alix EXEMPLE"), D(4, "Rose DÉMO"), D(5, "Rose DÉMO")] }, "", G({ "Louis MODÈLE": ["06 00 00 00 11", 1], "Alix EXEMPLE": ["06 00 00 00 21", 1], "Rose DÉMO": ["06 00 00 00 41", 1], "Odile EXEMPLE": ["06 00 00 00 24", 1] }));
  await p.T.dossiers({ jeton: p.jeton }); ok("dossiers lus : effacé s'il est dans son dossier, ou si deux dossiers ont ce nom ; gardé tant que son dossier n'en a pas", reste(p), [K("Alix EXEMPLE"), K("Odile EXEMPLE")]);
  p.T.garder("Rose DÉMO", "06 00 00 00 41"); p.T.garder("Louis MODÈLE", "06 00 00 00 12"); ok("et rien n'y revient", reste(p), [K("Alix EXEMPLE"), K("Odile EXEMPLE")]);
  h = p.T.montrer("Alix EXEMPLE", ""); ok("dossier sans numéro : celui de ce poste se voit, et se note dans le dossier ou s'efface", [liens(h), /data-telnote>Le noter dans le dossier</.test(h), /data-teloubli>Effacer</.test(h)], [["tel:0600000021"], true, true]);
  vieux = p.w.localStorage.M[K("Alix EXEMPLE")]; r = await p.T.noter("Alix EXEMPLE", "06 00 00 00 21"); ok("noté dans le dossier : il quitte le poste", reste(p), [K("Odile EXEMPLE")]);
  await r.annuler(); ok("annulé : le dossier est vide, et le poste comme avant, à la même date", [p.L.Dossiers[1].fields.FamilleTel, p.w.localStorage.M[K("Alix EXEMPLE")] === vieux, liens(p.T.montrer("Alix EXEMPLE", ""))], ["", true, ["tel:0600000021"]]);
  p = poste({ InfoDossier: [], Dossiers: [D(2, "Alix EXEMPLE")] }, "", G({ "Alix EXEMPLE": ["06 00 00 00 21", 1] })); await p.T.dossiers({ jeton: p.jeton }); p.L.Dossiers[0].fields.FamilleTel = "06 00 00 00 98";
  r = await p.T.noter("Alix EXEMPLE", "06 00 00 00 21"); ok("un collègue l'a noté entre-temps : le sien, et plus rien sur le poste", [r.n, r.deja, reste(p)], ["06 00 00 00 98", 1, []]);

  /* la liste pas lue */
  p = poste({ Dossiers: [D(1, "Louis MODÈLE", "06 00 00 00 11")] }); p.panne = /Dossiers/;
  ok("liste illisible : c'est dit à la page, pas « aucun numéro »", await essai(() => p.T.dossiers({ jeton: p.jeton })), "refusé : Microsoft 503");
  p.panne = null; ok("elle se relit dès que Microsoft répond", (await p.T.dossiers({ jeton: p.jeton })).length, 1);

  /* exemples */
  p = poste({}, "?demo"); ok("exemples : un numéro inventé", (p.T.de("Jeanne MOREAU") || {}).n, "06 00 00 00 03");
  r = await p.T.noter("Alix EXEMPLE", "06 00 00 00 27"); ok("exemples : noté pour la visite, rien n'est écrit", [(p.T.de("Alix EXEMPLE") || {}).n, p.ecrits, Object.keys(p.w.localStorage.M)], ["06 00 00 00 27", [], []]);
  console.log(ko ? "\n" + ko + " contrôle(s) en échec" : "\nTout est bon"); process.exit(ko ? 1 : 0);
})();
