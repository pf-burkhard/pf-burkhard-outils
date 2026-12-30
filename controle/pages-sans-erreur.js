/* Contrôle avant mise en service (21/12/2026, après la panne de l'accueil : listes vides, bouton « Nouveau défunt » disparu).
   Ouvre les pages principales comme sur un vrai poste de l'agence (adresse du site en service, PAS en exemples,
   avec des brouillons au nom complet sur le poste), sans rien envoyer : tout ce qui sort du site est bloqué.
   Échoue si une page plante (erreur JavaScript) ou si l'accueil ne montre plus « Obsèques en cours » et « Nouveau défunt ».
   Lancer : node controle/pages-sans-erreur.js   (Playwright installé) */
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
require("./mails-partis.js");   /* 23/12/2026 : à qui est un mail parti d'Outlook (noms inventés) */
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/";
const PAGES = ["", "vue.html", "dossier.html", "info-dossier/", "planning/", "suivi/", "afaire/", "necro/", "missions/", "scans.html", "commander.html", "keskastel.html", "formulaires.html", "mairie.html", "fiche-mission.html", "porteurs.html", "annuaire/", "encaissements/", "stats/", "stock.html", "mails.html", "controle-dossiers.html", "copier/#Texte%20inventé"];
const BROUILLONS = {
  "burkhard-info-dossier-v1": { nom: "Jeanne CONTROLE", deces: "2026-12-18" },
  "burkhard-necro-v4": { prenom: "Paul", nom: "Controle", dod: "2026-12-18" },
  "burkhard-brouillon-gravure": { t: Date.now(), o: { prenom: "Luc", nom: "Controle" } },
  pfb_par: "Camille",
  pfb_equipe: { v: 1, t: Date.now(), p: [{ k: "Camille", n: "Camille CONTROLE", r: "appli", porte: 1 }, { k: "Luc", n: "Luc CONTROLE", r: "forbach", signe: 1 }], porteurs: ["Alex", "Sam"] }
};
(async () => {
  const b = await chromium.launch(), fautes = [];
  for (const [ecran, opt] of [["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]]]) {
    const c = await b.newContext(opt);
    await c.route("**/*", r => { const u = new URL(r.request().url());
      if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    await c.addInitScript(B => { try { if (sessionStorage.getItem("ctl")) return; sessionStorage.setItem("ctl", "1"); sessionStorage.setItem("pfb_qui_vu", "1");
      for (const k in B) localStorage.setItem(k, typeof B[k] === "string" ? B[k] : JSON.stringify(B[k])); } catch (e) {} }, BROUILLONS);
    if (!PAGES.includes("contrats.html")) PAGES.push("contrats.html");   // « Prévoir ses obsèques »
    for (const p of PAGES) {
      const pg = await c.newPage(), err = [];
      pg.on("pageerror", e => err.push(e.message));
      await pg.goto(HOTE + p, { waitUntil: "load" }).catch(e => err.push("ouverture : " + e.message));
      await pg.waitForTimeout(1200);
      if (p === "") {
        const a = await pg.evaluate(() => ({ liste: (document.getElementById("pqC") || {}).innerText || "", nouveau: !!document.querySelector("#pqR:not([hidden]) .pqNew") }));
        if (!/CONTROLE/i.test(a.liste)) err.push("« Obsèques en cours » vide (le brouillon de ce poste n'apparaît pas)");
        if (!a.nouveau) err.push("bouton « ＋ Nouveau défunt · Info de dossier » absent");
      }
      console.log((err.length ? "❌ " : "✅ ") + ecran + " · " + (p || "accueil") + (err.length ? " : " + err.join(" | ") : ""));
      err.forEach(e => fautes.push(ecran + " · " + (p || "accueil") + " : " + e));
      await pg.close();
    }
    await c.close();
  }
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); }
  console.log("\nTout est vert.");
})();
