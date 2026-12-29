/* Contrôle de lib/habitudes.js (29/12/2026) : les choix habituels de l'agence sont proposés, jamais remplis ; rien de privé n'est demandé à Microsoft.
   Lancer : node controle/habitudes.js   (dossiers inventés, aucun réseau) */
global.window = global;
require("../lib/articles.js"); require("../lib/habitudes.js");
const H = global.PFHAB, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const v = L => L.map(x => x.v), f = (n, x) => Array.from({ length: n }, () => ({ ...x }));
const REMI = "église Saint-Remi · Forbach", BOSCO = "église Saint-Jean-Bosco · Behren-lès-Forbach";

/* le plus récent d'abord */
H.poser([]); egal("aucun dossier : aucune proposition", [v(H.trois("cerc", {})), v(H.trois("cerH", { cerL: REMI }))], [[], []]);
H.poser([{ Cercueil: "Tallys" }, { Cercueil: "Palma" }, { Cercueil: "Palma" }]); egal("une seule fois ne fait pas une habitude", v(H.trois("cerc", {})), ["Palma"]);
H.poser([].concat(f(2, { Cercueil: "Tallys" }), f(3, { Cercueil: "Palma" }), f(2, { Cercueil: "Télenka" }), f(2, { Cercueil: "Talvik" }))); egal("trois au plus", H.trois("cerc", {}).length, 3);
H.poser([].concat(f(4, { Cercueil: "Tallys" }), f(100, { Cercueil: "Talmy" }), f(6, { Cercueil: "Palma" }))); egal("un dossier récent compte plus qu'un ancien", v(H.trois("cerc", {})), ["Talmy", "Tallys", "Palma"]);
H.poser([].concat(f(3, { Cercueil: "Tallys", Capiton: "Prairie" }), f(6, { Cercueil: "Palma", Capiton: "Edelweiss" })));
egal("le capiton de CE cercueil d'abord, puis l'habitude", [v(H.trois("cap", { cerc: "Tallys" })), v(H.trois("cap", { cerc: "" }))], [["Prairie", "Edelweiss"], ["Edelweiss", "Prairie"]]);
H.poser([].concat(f(3, { CeremonieLieu: REMI, CeremonieA: "10h00", Cimetiere: "Forbach" }), f(5, { CeremonieLieu: BOSCO, CeremonieA: "14 h 30", Cimetiere: "Behren-lès-Forbach" })));
egal("l'heure de CETTE église", [v(H.trois("cerH", { cerL: REMI })), v(H.trois("cerH", { cerL: BOSCO }))], [["10h00", "14h30"], ["14h30", "10h00"]]);
egal("le même lieu écrit autrement est reconnu", v(H.trois("cerH", { cerL: "Saint Rémi, Forbach" }))[0], "10h00");
egal("le cimetière après CETTE église", v(H.trois("cim", { cerL: REMI }))[0], "Forbach");
H.poser([{ Cimetiere: "Behren-lès-Forbach" }, { Cimetiere: "behren" }, { Cimetiere: "Cimetière de Behren-les-Forbach" }]); egal("trois écritures, un seul cimetière, la dernière orthographe", H.trois("cim", {}).map(x => [x.v, x.n]), [["Behren-lès-Forbach", 3]]);
H.poser([].concat(f(2, { Cercueil: "Talvik" }), f(2, { Cercueil: "Tallys" }))); const avant = v(H.trois("cerc", {}))[0]; H.poser([].concat(f(3, { Cercueil: "Tallys" }), f(2, { Cercueil: "Talvik" }))); egal("choisir autre chose, c'est lui apprendre", [avant, v(H.trois("cerc", {}))[0]], ["Talvik", "Tallys"]);
H.poser(f(5, { Embleme: "Aucun", Cercueil: "Non", CeremonieA: "à voir" })); egal("« Aucun », « Non » ou une heure illisible ne sont pas des habitudes", [v(H.trois("emb", {})), v(H.trois("cerc", {})), v(H.trois("cerH", {}))], [[], [], []]);
H.poser([{ CeremonieLieu: "salle X" }, { CeremonieLieu: REMI }]); egal("ce qui a servi une fois se retrouve en tapant", v(H.tous("cerL", {})), ["salle X", REMI]);
egal("une case inconnue ne plante pas", [v(H.trois("nom", {})), v(H.tous("famTel", {}))], [[], []]);

/* ce qui est demandé à Microsoft */
(async () => {
  delete global.PFHAB; delete require.cache[require.resolve("../lib/habitudes.js")]; require("../lib/habitudes.js"); const K = global.PFHAB, U = [];
  global.fetch = async u => { U.push(u); return { ok: true, json: async () => ({ value: [{ id: 1, fields: { Cercueil: "Palma" } }, { id: 9, fields: { Cercueil: "Tallys" } }, { id: 8, fields: { Cercueil: "Tallys" } }, { id: 2, fields: { Cercueil: "Palma" } }] }) }; };
  egal("lu", await K.charger({ G: "https://graph/", jeton: async () => "x" }), true); await K.charger({ G: "https://graph/", jeton: async () => "x" });
  egal("une seule lecture par page", U.length, 1);
  egal("jamais un nom, une famille, une adresse ni une date", U[0].match(/\$select=([^)]*)\)/)[1].split(",").sort(), ["Capiton", "Cercueil", "CeremonieA", "CeremonieLieu", "Cimetiere", "Crema", "CremaA", "Embleme", "MEBHeure"]);
  egal("du plus récent au plus ancien", v(K.trois("cerc", {})), ["Tallys", "Palma"]);
  delete global.PFHAB; delete require.cache[require.resolve("../lib/habitudes.js")]; require("../lib/habitudes.js"); const w = console.warn; console.warn = () => {}; let n = 0;
  global.fetch = async () => { n++; return n === 1 ? { ok: false, status: 503 } : { ok: true, json: async () => ({ value: [] }) }; };
  const a = await global.PFHAB.charger({ G: "", jeton: async () => "x" }), rien = v(global.PFHAB.trois("cerc", {})), b = await global.PFHAB.charger({ G: "", jeton: async () => "x" }); console.warn = w;
  egal("Microsoft en panne : aucune proposition, on peut réessayer", [a, rien, b], [false, [], true]);
  if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); }
  console.log("\nTout est vert.");
})();
