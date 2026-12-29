/* Contrôle de lib/habitudes.js et de lib/proposer.js (29/12/2026) : les choix habituels de l'agence sont proposés, jamais remplis ; rien de privé n'est demandé à Microsoft ;
   en tapant un lieu, le bon sort en premier.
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

/* ce qu'on tape : le bon lieu en premier, trois au plus */
global.document = {}; require("../lib/proposer.js");
const LX = [["temple protestant", "Behren-lès-Forbach", "⛪"], ["église Saint-Rémi", "Altviller", "⛪"], ["Chambre mortuaire de l'hôpital Marie-Madeleine", "Forbach", "🏥"], ["église Saint-Remi", "Forbach", "⛪"], ["église Notre-Dame du Wiesberg", "Forbach", "⛪"], ["église Saint-Blaise", "Varsberg", "⛪"],
  ["église Saint-Blaise", "Behren-lès-Forbach", "⛪"], ["église Saint-Jean-Bosco", "Behren-lès-Forbach", "⛪"], ["église de la Nativité", "Stiring-Wendel", "⛪"], ["Salle de cérémonie", "Behren-lès-Forbach", "🏛️"]].map(x => ({ t: x[0], s: x[1], e: x[2], v: x[0] + " · " + x[1] }));
const P = global.PFPROPOSE, ch = (t, k = "cerL", liste = LX) => P.chercher({ k, lieu: k === "cerL", liste: () => liste }, t).map(x => x.v || x.t);
H.poser([]); egal("sans habitude : « forbach » donne une église de Forbach, pas l'hôpital ni Behren-lès-Forbach", ch("forbach"), ["église Saint-Remi · Forbach", "église Notre-Dame du Wiesberg · Forbach", "Chambre mortuaire de l'hôpital Marie-Madeleine · Forbach"]);
egal("« remi » : Forbach avant Altviller", ch("remi")[0], "église Saint-Remi · Forbach"); egal("« blaise » : Behren avant Varsberg", ch("blaise")[0], "église Saint-Blaise · Behren-lès-Forbach");
egal("les mots dans le désordre, « st » compris", [ch("forb remi")[0], ch("st remi")[0], ch("bosco behren")[0]], ["église Saint-Remi · Forbach", "église Saint-Remi · Forbach", "église Saint-Jean-Bosco · Behren-lès-Forbach"]);
egal("une lettre, ou rien de connu : pas de boîte", [ch("f"), ch("zzz"), ch("")], [[], [], []]);
H.poser([].concat(f(2, { CeremonieLieu: "Saint Rémi, Altviller" }), f(4, { CeremonieLieu: "Église du Wiesberg, Forbach" })));
egal("l'habitude passe devant, écrite comme dans l'Annuaire", ch("remi")[0], "église Saint-Rémi · Altviller"); egal("un lieu hors de l'Annuaire se retrouve, tel qu'on l'écrit", [ch("wiesberg")[0], ch("forbach")[0]], ["Église du Wiesberg, Forbach", "Église du Wiesberg, Forbach"]);
H.poser(f(2, { Cimetiere: "Stiring-Wendel" })); egal("cimetière : l'habitude, puis la commune", [ch("", "cim", []), ch("st", "cim", [{ t: "Alsting" }, { t: "Stiring-Wendel" }])], [["Stiring-Wendel"], ["Stiring-Wendel", "Alsting"]]);
egal("jamais plus de trois", ch("e").length + ch("eglise").length, 3);

/* ce qui est demandé à Microsoft */
(async () => {
  delete global.PFHAB; delete require.cache[require.resolve("../lib/habitudes.js")]; require("../lib/habitudes.js"); const K = global.PFHAB, U = [];
  global.fetch = async u => { U.push(u); return { ok: true, json: async () => ({ value: [{ id: 1, fields: { Cercueil: "Palma" } }, { id: 9, fields: { Cercueil: "Tallys" } }, { id: 8, fields: { Cercueil: "Tallys" } }, { id: 2, fields: { Cercueil: "Palma" } }] }) }; };
  egal("lu", await K.charger({ G: "https://graph/", jeton: async () => "x" }), true); await K.charger({ G: "https://graph/", jeton: async () => "x" });
  egal("une seule lecture par page", U.length, 1);
  egal("jamais un nom, une famille, une adresse ni une date", U[0].match(/\$select=([^)]*)\)/)[1].split(",").sort(), ["Capiton", "Cercueil", "CeremonieA", "CeremonieLieu", "Cimetiere", "Crema", "CremaA", "Embleme", "MEBHeure"]);
  egal("du plus récent au plus ancien", v(K.trois("cerc", {})), ["Tallys", "Palma"]);
  K.depuis([{ id: 3, fields: { Title: "Louis MODÈLE", Cercueil: "Télenka" } }, { id: 4, fields: { Title: "Rose DÉMO", Cercueil: "Télenka" } }]); egal("dossiers déjà lus par la page : repris sans rien redemander", [v(K.trois("cerc", {})), U.length], [["Télenka"], 1]);
  delete global.PFHAB; delete require.cache[require.resolve("../lib/habitudes.js")]; require("../lib/habitudes.js"); const w = console.warn; console.warn = () => {}; let n = 0;
  global.fetch = async () => { n++; return n === 1 ? { ok: false, status: 503 } : { ok: true, json: async () => ({ value: [] }) }; };
  const a = await global.PFHAB.charger({ G: "", jeton: async () => "x" }), rien = v(global.PFHAB.trois("cerc", {})), b = await global.PFHAB.charger({ G: "", jeton: async () => "x" }); console.warn = w;
  egal("Microsoft en panne : aucune proposition, on peut réessayer", [a, rien, b], [false, [], true]);
  if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); }
  console.log("\nTout est vert.");
})();
