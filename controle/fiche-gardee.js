/* Contrôle : « Info de dossier » n'efface jamais une réponse qu'elle n'a pas montrée (29/12/2026).
   Avant : une fiche déjà chez Microsoft mais pas lue par la page (Microsoft absent à l'ouverture, « Nouveau défunt » avec un nom déjà rentré) était réécrite
   avec les cases vides d'ici, et la cérémonie, l'inhumation ou la crémation passaient en « Annulé » au Planning.
   Ce qui est joué, avec des dossiers inventés :
     1. la règle, case par case (lib/fiche-connue.js) : pas touché ici, changé ici, vidé exprès, changé des deux côtés ;
     2. la page, avec un Microsoft inventé, sur ordinateur et iPhone : en panne à l'ouverture, en panne à l'enregistrement, nom déjà rentré, vraie nouvelle personne,
        case vidée exprès, réponse changée par l'autre agence. À chaque fois : la fiche et le Planning, avant et après.
   Rien n'est envoyé : tout ce qui sort du site est bloqué ou répondu ici.
   Lancer : node controle/fiche-gardee.js   (Playwright installé) */
process.env.TZ = "Europe/Paris";
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/";
const fautes = [], juge = (quoi, err) => { console.log((err.length ? "❌ " : "✅ ") + quoi + (err.length ? " : " + err.join(" | ") : "")); if (err.length) fautes.push(quoi); };

/* ---------- 1. la règle ---------- */
global.window = {}; require("../lib/fiche-connue.js"); require("../lib/avant-meb.js"); const PF = global.window.PFCONNU, meme = global.window.PFAVANT.meme;
const date = (k, v) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v).trim()); return m ? +m[1] + "/" + +m[2] + "/" + m[3] : ""; }, heure = v => { const m = /^(\d{1,2})\s*[h:]\s*(\d{2})?$/i.exec(String(v).trim()); return m ? +m[1] + "h" + (m[2] || "00") : ""; };
const HOP = "Hôpital de Forbach", CF = "Chambre funéraire de Behren-lès-Forbach", TRAJET = { repos: "Behren", avm: "Oui", avmDe: HOP, avmA: CF }, LA = { repos: "Hôpital", reposTxt: HOP };
const REGLE = [   // quoi, vu, ici, lu, attendu, question ?
  ["fiche jamais lue, case vide ici : la réponse notée reste", {}, {}, { cerc: "Tallys" }, { cerc: "Tallys" }],
  ["fiche jamais lue, case remplie ici seulement : elle est gardée", {}, { cerc: "Tallys" }, {}, { cerc: "Tallys" }],
  ["fiche jamais lue, deux réponses : une personne choisit", {}, { fam: "Mme DÉMO" }, { fam: "M. EXEMPLE" }, { fam: "Mme DÉMO" }, "fam"],
  ["pas touché ici, changé ailleurs : la nouvelle réponse", { cerc: "Tallys" }, { cerc: "Tallys" }, { cerc: "Autre" }, { cerc: "Autre" }],
  ["pas touché ici, vidé ailleurs : reste vide", { cap: "Blanc" }, { cap: "Blanc" }, { cap: "" }, { cap: "" }],
  ["vidé exprès ici : part vraiment", { fam: "Mme DÉMO" }, { fam: "" }, { fam: "Mme DÉMO" }, { fam: "" }],
  ["vidé ici, changé ailleurs : une case vide ne gagne jamais", { fam: "Mme DÉMO" }, { fam: "" }, { fam: "M. EXEMPLE" }, { fam: "M. EXEMPLE" }],
  ["changé ici, vidé ailleurs : la réponse d'ici", { fam: "Mme DÉMO" }, { fam: "M. EXEMPLE" }, { fam: "" }, { fam: "M. EXEMPLE" }],
  ["changé des deux côtés, pareil : pas de question", { fam: "Mme DÉMO" }, { fam: "M. Exemple" }, { fam: "m. EXEMPLE" }, { fam: "M. Exemple" }],
  ["le lien ajouté au nom : la réponse la plus complète, sans question", {}, { fam: "Mme DÉMO" }, { fam: "Mme DÉMO, fille" }, { fam: "Mme DÉMO, fille" }],
  ["l'église, puis l'église et sa ville : la plus complète, sans question", {}, { cerL: "Église Saint-Rémi · Forbach" }, { cerL: "Église Saint-Rémi" }, { cerL: "Église Saint-Rémi · Forbach" }],
  ["même téléphone écrit autrement : pas de question", {}, { famTel: "0600000001" }, { famTel: "+33 6 00 00 00 01" }, { famTel: "0600000001" }],
  ["même jour, même heure écrits autrement : pas de question", {}, { mebD: "2/1/2027", mebH: "14h" }, { mebD: "02/01/2027", mebH: "14:00" }, { mebD: "2/1/2027", mebH: "14h" }],
  ["une réponse part avec sa précision", { repos: "Behren" }, { repos: "Behren" }, { repos: "Autre", reposTxt: "Domicile" }, { repos: "Autre", reposTxt: "Domicile" }],
  ["repose à l'hôpital tapé ici, transfert depuis cet hôpital noté : la même réponse, le transfert reste", {}, LA, TRAJET, TRAJET],
  ["déjà arrivé à Behren tapé ici, transfert vers Behren noté : le transfert reste", {}, { repos: "Behren" }, TRAJET, TRAJET],
  ["transfert tapé ici, l'hôpital de départ noté : le transfert tapé ici", {}, TRAJET, LA, TRAJET],
  ["repose ailleurs que ce qui est noté : une seule question, même avec un transfert", {}, { repos: "Forbach" }, TRAJET, { repos: "Forbach", avm: "" }, "repos"],
  ["mise en bière sur place tapée ici, à Behren notée : une seule question", {}, { ...LA, avm: "Non" }, TRAJET, { ...LA, avm: "Non" }, "repos"],
  ["le jour noté, l'heure tapée ici : les deux restent", {}, { mebH: "14h" }, { mebD: "02/01/2027" }, { mebD: "02/01/2027", mebH: "14h" }]
];
for (const [quoi, vu, ici, lu, att, q] of REGLE) { const r = PF.fondre({ vu, ici, lu, date, heure, meme }), err = Object.keys(att).filter(k => String(r.d[k] || "") !== att[k]).map(k => k + " = « " + r.d[k] + " », attendu « " + att[k] + " »"); if ((r.q[0] || {}).k !== q || r.q.length > 1) err.push("question : " + JSON.stringify(r.q.map(x => x.k))); juge("règle : " + quoi, err); }
{ const o = { vu: { fam: "A" }, ici: { fam: "B" }, lu: { fam: "C" }, date, heure }; juge("règle : la réponse choisie est gardée", ["ici", "lu"].filter(c => { const r = PF.fondre({ ...o, choix: { fam: c } }); return r.q.length || r.d.fam !== o[c].fam; }));
  const r = PF.fondre({ vu: { options: ["Registre", "Tenture"], notes: "Un\nDeux" }, ici: { options: ["Registre", "Photo"], notes: "Un\nDeux\nTrois" }, lu: { options: ["Registre", "Tenture", "Musique"], notes: "Deux\nQuatre" }, date, heure });
  juge("règle : cases cochées et notes, chacun garde ce qu'il a ajouté, ce qu'on a retiré part", [["options", [...r.d.options].sort().join(), "Musique,Photo,Registre"], ["notes", r.d.notes.split("\n").sort().join(), "Deux,Quatre,Trois"]].filter(x => x[1] !== x[2]).map(x => x[0] + " = " + x[1])); }

/* ---------- 2. la page, avec un Microsoft inventé ---------- */
const NOM = "Louis MODÈLE", p2 = n => String(n).padStart(2, "0"), jour = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }, jj = n => { const d = jour(n); return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear(); }, le = (n, h, m) => { const d = jour(n); d.setHours(h, m || 0); return d.toISOString(); };
const FICHE = { Title: NOM, DossierID: 7, Civilite: "Monsieur", Naissance: "02/03/1940", Deces: jj(-1), Famille: "Mme Alix EXEMPLE", FamilleTel: "06 00 00 00 01", Repos: "Behren", MEBDate: jj(2), MEBHeure: "14h00", PresenceFamille: "Oui", FamilleArrive: "14h30", Cercueil: "Tallys", Capiton: "Blanc", Embleme: "Croix", Soins: "Non", Papiers: "À Behren", TransportApresMEB: "Non",
  Options: ";Registre;", Ceremonie: "Oui", CeremonieLieu: "Église Saint-Rémi · Forbach", CeremonieLe: jj(3), CeremonieA: "10h00", BoiteDons: "Non", Obseques: "Inhumation", Cimetiere: "Forbach", InhumLe: jj(3), InhumA: "11h30", Concession: "Existante", Notes: "Avant mise en bière : Non" };
const LIGNE = (id, TypeInter, Quand, Lieu, Remarques) => ({ id, fields: { Title: NOM, TypeInter, Quand, Lieu, Remarques: Remarques || "", Statut: "Prévu", Source: "Info de dossier", Agence: "Behren" } });
const neuf = () => ({ n: 900, panne: "", ecrits: [], L: { Dossiers: [{ id: "7", fields: { Defunt: NOM, DateDeces: le(-1, 12), TypeObseques: "Inhumation", Famille: "Mme Alix EXEMPLE", FamilleTel: "06 00 00 00 01", Cimetiere: "Forbach" } }], InfoDossier: [{ id: "31", fields: { ...FICHE } }],
  Planning: [LIGNE("41", "Mise en bière", le(2, 14), "Behren", "famille présente à 14h30"), LIGNE("42", "Cérémonie", le(3, 10), "Église Saint-Rémi · Forbach"), LIGNE("43", "Inhumation", le(3, 11, 30), "Forbach")] } });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
function microsoft(M, r) { const q = r.request(), u = new URL(q.url()), p = decodeURIComponent(u.pathname), m = q.method(), rep = (s, c) => r.fulfill({ status: s, contentType: "application/json", headers: CORS, body: c === undefined ? "" : JSON.stringify(c) }); if (m === "OPTIONS") return rep(204);
  const x = /\/lists\/([^/]+)\/items(?:\/(\d+))?/.exec(p), nom = x && x[1], L = x && (M.L[nom] = M.L[nom] || []); if (M.panne === "tout" || M.panne === "fiche" && nom === "InfoDossier") return rep(503, { error: { code: "serviceNotAvailable" } });
  if (m !== "GET" && x) M.ecrits.push(m + " " + nom + (x[2] ? "/" + x[2] : "")); const corps = () => { try { return JSON.parse(q.postData() || "{}"); } catch (e) { return {}; } };
  if (!x) return m === "GET" ? rep(/\/content$/.test(p) ? 404 : 200, { value: [] }) : rep(200, {});
  const it = x[2] && L.find(y => y.id === x[2]); if (x[2] && !it) return rep(404, {});
  if (m === "GET") { if (it) return rep(200, it); const f = /fields\/DossierID eq (\d+)/.exec(u.searchParams.get("$filter") || ""); let R = L.slice(); if (f) R = R.filter(y => +y.fields.DossierID === +f[1]); if (/id desc/.test(u.searchParams.get("$orderby") || "")) R.reverse(); return rep(200, { value: R }); }
  if (m === "POST") { const y = { id: String(++M.n), fields: corps().fields || {} }; L.push(y); return rep(201, y); }
  if (m === "PATCH") { Object.assign(it.fields, /\/fields$/.test(p) ? corps() : corps().fields); return rep(200, it.fields); }
  return rep(204); }

/* ce qui compte : les réponses de la fiche et les étapes du Planning. « Enregistré par » et l'heure d'enregistrement bougent toujours. */
const photo = M => { const o = {}; M.L.InfoDossier.filter(x => +x.fields.DossierID === 7).forEach((x, i) => { for (const k in x.fields) if (!/^(PrisPar|PrisLe|EnvoyePar|DossierID)$/.test(k) && String(x.fields[k] ?? "").trim()) o[(i ? "2e fiche " : "") + k] = String(x.fields[k]).trim(); }); M.L.Planning.filter(x => x.fields.Title === NOM).forEach(x => { o["Planning " + x.fields.TypeInter] = [x.fields.Quand, x.fields.Statut, x.fields.Lieu].join(" · "); }); return o; };
const ecart = (a, b, att) => { const err = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b), ...Object.keys(att)])) { const voulu = k in att ? att[k] : a[k] || ""; if ((b[k] || "") !== voulu) err.push(k + " : « " + (a[k] || "") + " » → « " + (b[k] || "") + " »" + (k in att ? ", attendu « " + att[k] + " »" : "")); } return err; };

const CAS = [
  /* quoi, comment, ce qui a le droit de changer */
  ["Microsoft absent à l'ouverture, une case tapée, puis enregistré", async ({ M, ouvrir, met, enregistrer, choisir, voir }) => { M.panne = "tout"; await ouvrir(); await voir("#pasLu", "la page ne dit pas que le dossier n'a pas été lu"); M.panne = ""; await met("famTel", "06 00 00 00 99"); await enregistrer(); await choisir("ici"); }, { FamilleTel: "06 00 00 00 99" }],
  ["la fiche seule illisible à l'ouverture, une case tapée, puis enregistré", async ({ M, ouvrir, met, enregistrer, voir }) => { M.panne = "fiche"; await ouvrir(); await voir("#pasLu", "la page ne dit pas que le dossier n'a pas été lu"); M.panne = ""; await met("famTel", "06 00 00 00 99"); await enregistrer(); }, { FamilleTel: "06 00 00 00 99" }],
  ["Microsoft absent à l'ouverture, puis « Réessayer » et enregistré sans rien changer", async ({ M, pg, ouvrir, enregistrer }) => { M.panne = "tout"; await ouvrir(); M.panne = ""; await pg.click("#pasLu [data-relire]"); await pg.waitForSelector("#pasLu", { state: "detached" }); await enregistrer(); }, {}],
  ["Microsoft absent à l'enregistrement : rien n'est écrit", async ({ M, ouvrir, met, enregistrer, dit, err }) => { await ouvrir(); await met("famTel", "06 00 00 00 99"); M.panne = "tout"; await enregistrer(false); if (!/Rien n'est enregistré/.test(await dit())) err.push("la page ne dit pas que rien n'est enregistré"); if (M.ecrits.length) err.push("écrit quand même : " + M.ecrits.join(", ")); }, {}],
  ["« Nouveau défunt » avec un nom déjà rentré, la même personne", async ({ nouveau, met, enregistrer, choisir, voir }) => { await nouveau("modèle", "louis"); await voir("[data-deja]", "la page ne dit pas que ce nom est déjà dans l'appli"); await met("fam", "M. Sacha DÉMO"); await enregistrer(false); await choisir("lu"); }, {}],
  ["« Nouveau défunt » avec un nom déjà rentré, une autre personne : rien n'est écrit", async ({ M, pg, nouveau, met, enregistrer, err }) => { await nouveau("modèle", "louis"); await met("fam", "M. Sacha DÉMO"); await enregistrer(false); await pg.click("#pfConnu .pas"); await pg.waitForTimeout(400); if (M.ecrits.length) err.push("écrit quand même : " + M.ecrits.join(", ")); }, {}],
  ["une vraie nouvelle personne : son dossier à elle, l'autre pas touché", async ({ M, pg, nouveau, met, enregistrer, err }) => { await nouveau("exemple", "alix"); await met("fam", "M. Sacha DÉMO"); await enregistrer(false); await pg.getByText("Je ne sais pas encore").first().click(); await pg.waitForFunction(() => typeof d !== "undefined" && d._infoId, null, { timeout: 6000 }); const F = M.L.InfoDossier.filter(x => x.fields.Title === "Alix EXEMPLE"); if (F.length !== 1 || F[0].fields.Famille !== "M. Sacha DÉMO") err.push("sa fiche : " + JSON.stringify(F.map(x => x.fields))); }, {}],
  ["une case vidée exprès : elle seule part", async ({ ouvrir, met, enregistrer }) => { await ouvrir(); await met("fam", ""); await enregistrer(); }, { Famille: "" }],
  ["l'autre agence a changé et rempli des cases pendant ce temps : ses réponses restent", async ({ M, ouvrir, met, enregistrer }) => { await ouvrir(); Object.assign(M.L.InfoDossier[0].fields, { Cercueil: "Autre cercueil", Marbrier: "Keskastel" }); await met("famTel", "06 00 00 00 99"); await enregistrer(); }, { FamilleTel: "06 00 00 00 99", Cercueil: "Autre cercueil", Marbrier: "Keskastel" }],
  ["la même case changée des deux côtés : une personne choisit", async ({ M, pg, ouvrir, met, enregistrer, choisir, err }) => { await ouvrir(); M.L.InfoDossier[0].fields.Famille = "M. Sacha DÉMO"; await met("fam", "Mme Rose DÉMO"); await enregistrer(false); const t = await pg.innerText("#pfConnu"); for (const x of ["M. Sacha DÉMO", "Mme Rose DÉMO"]) if (!t.includes(x)) err.push("la fenêtre ne montre pas « " + x + " »"); await choisir("lu"); }, { Famille: "M. Sacha DÉMO" }]
];

(async () => {
  const b = await chromium.launch(), file = [];
  for (const [ecran, opt] of [["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]]]) for (const [quoi, faire, droit] of CAS) file.push(async () => {
    const M = neuf(), c = await b.newContext({ ...opt, timezoneId: "Europe/Paris", locale: "fr-FR" }), err = [], avant = photo(M); c.setDefaultTimeout(6000);
    await c.route("**/*", r => { const u = new URL(r.request().url()); if (u.hostname === "graph.microsoft.com") return microsoft(M, r); if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    await c.addInitScript(() => { try { sessionStorage.setItem("pfb_qui_vu", "1"); localStorage.setItem("pfb_par", "Camille"); localStorage.setItem("controle.login.windows.net.b", "{}");
        localStorage.setItem("pfb_equipe", JSON.stringify({ v: 1, t: Date.now(), p: [{ k: "Camille", n: "Camille CONTROLE", r: "conseil", porte: 1 }, { k: "Luc", n: "Luc CONTROLE", r: "forbach", signe: 1 }], porteurs: ["Alex", "Sam"] })); } catch (e) {}
      const A = { username: "contact@exemple.fr", homeAccountId: "1", localAccountId: "1", tenantId: "1", environment: "login.windows.net" }, P = function () {}; Object.assign(P.prototype, { initialize: async () => {}, handleRedirectPromise: async () => null, getAllAccounts: () => [A], getActiveAccount: () => A, setActiveAccount: () => {}, getAccountByUsername: () => A, acquireTokenSilent: async () => ({ accessToken: "x", account: A }), acquireTokenPopup: async () => ({ accessToken: "x", account: A }), loginPopup: async () => ({ account: A }) });
      Object.defineProperty(window, "msal", { value: { PublicClientApplication: P, InteractionRequiredAuthError: class extends Error {} }, writable: false }); });
    const pg = await c.newPage(); pg.on("pageerror", e => err.push("erreur de la page : " + e.message)); pg.on("dialog", x => x.accept());
    const o = { M, pg, err,
      ouvrir: async () => { await pg.goto(HOTE + "info-dossier/#defunt=" + encodeURIComponent(NOM) + "&id=7" + (M.panne ? "" : "&page=1"), { waitUntil: "load" }); await pg.waitForFunction(() => document.getElementById("pasLu") || typeof d !== "undefined" && d._base, null, { timeout: 8000 }); await pg.waitForTimeout(300); },
      nouveau: async (n, p) => { await pg.goto(HOTE + "info-dossier/#nouveau=1", { waitUntil: "load" }); await pg.waitForFunction(() => typeof DOS !== "undefined" && DOS.length, null, { timeout: 8000 }); await pg.waitForTimeout(300); await pg.fill('input[data-k="_nN"]', n); await pg.fill('input[data-k="_nP"]', p); await pg.keyboard.press("Tab"); await pg.waitForTimeout(500); },
      /* page « Modifier » : la famille est dans le bloc « Pouvoir », qu'on ouvre d'abord */
      met: async (k, v) => { const s = 'input[data-k="' + k + '"]'; if (!await pg.locator(s).first().isVisible()) await pg.click('[data-ouv="pouvoir"]'); await pg.locator(s).first().fill(v); await pg.locator(s).first().press("Tab"); await pg.waitForTimeout(150); },
      enregistrer: async fini => { const n = M.ecrits.length; await pg.locator("button:visible", { hasText: /^\s*Enregistrer\s*$/ }).last().click(); await pg.waitForTimeout(700); if (fini !== false && !await pg.locator("#pfConnu").count()) { for (let i = 0; i < 20 && M.ecrits.length === n; i++) await pg.waitForTimeout(150); await pg.waitForTimeout(700); if (M.ecrits.length === n) err.push("rien n'a été enregistré : " + await o.dit()); } },
      choisir: async c2 => { await pg.waitForSelector("#pfConnu"); await pg.evaluate(c2 => document.querySelectorAll('#pfConnu [data-c="' + c2 + '"]').forEach(x => x.click()), c2); const n = M.ecrits.length; await pg.click("#pfConnu .oui"); for (let i = 0; i < 20 && M.ecrits.length === n; i++) await pg.waitForTimeout(150); await pg.waitForTimeout(700); if (M.ecrits.length === n) err.push("rien n'a été enregistré après le choix : " + await o.dit()); },
      voir: async (s, t) => { if (!await pg.locator(s).first().isVisible()) err.push(t); }, dit: () => pg.evaluate(() => [...document.querySelectorAll(".toast,#pfToast,#pasLu")].map(x => x.innerText).join(" ").replace(/\s+/g, " ").trim()) };
    try { await faire(o); } catch (e) { err.push(String(e.message).split("\n")[0] + " · " + await o.dit().catch(() => "")); }
    ecart(avant, photo(M), droit).forEach(x => err.push(x)); juge(ecran + " · " + quoi, err); await c.close(); });
  await Promise.all(Array.from({ length: 5 }, async () => { for (let f; (f = file.shift());) await f(); }));
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); }
  console.log("\nTout est vert.");
})();
