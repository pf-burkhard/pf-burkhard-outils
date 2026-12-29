/* Contrôle de « Envoyer des papiers » (29/12/2026, après une panne : la fenêtre ne marchait plus pour l'assurance et la préfecture).
   Ouvre la fenêtre avec CHAQUE destinataire de lib/papiers-envoi.js (un nouveau y passe tout seul), en exemples, sur ordinateur et iPhone :
   les papiers se dessinent, le mail s'écrit, ce qui manque est dit, aucune erreur. Rien n'est envoyé : tout ce qui sort du site est bloqué.
   Lancer : node controle/envoyer-papiers.js   (Playwright installé) */
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/";
(async () => {
  const b = await chromium.launch(), fautes = [];
  await Promise.all([["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]]].map(async ([ecran, opt]) => {
    const c = await b.newContext(opt), dire = (quoi, err) => { console.log((err.length ? "❌ " : "✅ ") + ecran + " · " + quoi + (err.length ? " : " + err.join(" | ") : "")); if (err.length) fautes.push(ecran + " · " + quoi); };
    await c.route("**/*", r => { const u = new URL(r.request().url());
      if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    const pg = await c.newPage(); let err = [];
    pg.on("pageerror", e => err.push(e.message));
    await pg.goto(HOTE + "dossier.html?demo", { waitUntil: "load" });
    await pg.waitForFunction(() => window.PFPAPIERS && window.PFPASSE && window.PFDEROG && window.PFCREMA, null, { timeout: 15000 });
    const CAS = await pg.evaluate(() => PFPAPIERS.QUI.flatMap(q => q.k === "prefecture" ? ["prefecture:corps", "prefecture:cendres", "prefecture:delai"] : q.k === "crema" ? ["crema:Saint-Avold", "crema:Sarrebruck"] : [q.k]));
    /* deux dossiers : presque vide (ce qui manque est dit) et avec des papiers */
    for (const cas of CAS) for (const papiers of [["Avis de décès"], ["Acte de décès", "Facture", "Pouvoir", "Autorisation de la mairie", "Autorisation de la mairie", "Demande de crémation", "Avis de décès"]]) {
      err = [];
      const attendu = await pg.evaluate(([cas, papiers]) => {
        const [k, s] = cas.split(":"), x = { pour: k, qui: "Madame Alix EXEMPLE", civ: "Madame", defunt: "Alix EXEMPLE", nom: { prenom: "Alix", nom: "EXEMPLE" }, deces: "2026-12-21", cimetiere: "Exempleville", exemples: papiers };
        if (k === "prefecture") x.prefecture = s === "delai" ? { cas: s, crem: true, hors: false, note: "", pieces: PFDEROG.pieces({ crem: true, procureur: false }), adresse: "", jour: "2027-01-04", dernier: "lundi 4 janvier 2027", prevu: "mardi 5 janvier 2027", deces: "2026-12-21" }
          : { cas: s, dest: { ville: "Sarrebruck", pays: "Allemagne", sar: true }, pieces: PFPASSE.pieces(s, true), adresse: "", meb: { txt: "", lieu: "" }, tra: "", depart: "mardi 5 janvier 2027" };
        if (k === "crema") x.crema = { sar: s === "Sarrebruck", pieces: PFCREMA.pieces(s === "Sarrebruck"), adresse: PFCREMA.adresse(s), quand: "mardi 5 janvier 2027 à 10 h" };
        PFPAPIERS.ouvrir(x, { demo: true });
        return (x.prefecture || x.crema || { pieces: (PFPAPIERS.QUI.find(q => q.k === k).d || []).map(t => ({ t })) }).pieces.map(p => p.t);
      }, [cas, papiers]).catch(e => { err.push("ouverture : " + e.message.split("\n")[0]); return []; });
      await pg.waitForFunction(n => document.querySelectorAll("#pfpa .li input[type=checkbox]").length >= n, papiers.length, { timeout: 4000 }).catch(() => err.push("les papiers ne se dessinent pas"));
      await pg.waitForTimeout(150);
      const v = await pg.evaluate(() => { const w = document.getElementById("pfpa"); return w ? { tout: w.innerText, mail: (document.getElementById("pfpaM") || {}).innerText || "", adresse: !!document.getElementById("pfpaA"), envoyer: !!w.querySelector('[data-a="go"]') } : null; });
      if (!v) err.push("la fenêtre n'est pas là");
      else {
        if (!/Bonjour|Salut|Madame, Monsieur/.test(v.mail)) err.push("le mail ne s'écrit pas");
        if (!v.adresse) err.push("pas de case pour l'adresse");
        if (!v.envoyer) err.push("pas de bouton « Envoyer »");
        if (/undefined|\[object|NaN/.test(v.tout)) err.push("un mot illisible à l'écran");
        /* les destinataires qui réclament des papiers précis : le dossier presque vide doit le dire */
        if (/^(assurance|prefecture|crema)/.test(cas) && papiers.length === 1 && attendu.length && !/Pas encore dans son dossier/.test(v.tout)) err.push("ce qui manque n'est pas dit");
      }
      dire(cas + " · " + (papiers.length === 1 ? "dossier presque vide" : "avec des papiers"), err);
    }
    await c.close();
  }));
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); }
  console.log("\nTout est vert.");
})();
