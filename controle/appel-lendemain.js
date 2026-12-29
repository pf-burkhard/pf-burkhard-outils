/* 30/12/2026 : l'appel à la famille, 24 heures après la crémation, est « pour aujourd'hui » à l'accueil, jamais rangé dans « Peut attendre ».
   Pourquoi : du 29/12 au soir au 30/12, la famille à appeler le lendemain était cachée derrière « Peut attendre », et l'accueil disait « Rien de pressé aujourd'hui ».
   Ici : l'accueil en exemples (Henri LAMBERT, crémation hier ; Rose DÉMO, déjà appelée une fois), puis la règle elle-même, dates choisies. Rien n'est lu ni envoyé.
   Lancer : node controle/appel-lendemain.js   (Playwright installé) */
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/";
(async () => {
  const b = await chromium.launch(), fautes = [];
  await Promise.all([["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]]].map(async ([ecran, opt]) => {
    const c = await b.newContext({ ...opt, timezoneId: "Europe/Paris", serviceWorkers: "block" }); c.setDefaultTimeout(8000); await c.addInitScript(() => { try { localStorage.pfb_par = "Alix"; sessionStorage.pfb_qui_vu = "1"; } catch (e) {} }); const pg = await c.newPage();
    const dit = (ok, t) => { console.log((ok ? "✅ " : "❌ ") + ecran + " · " + t); if (!ok) fautes.push(ecran + " · " + t); };
    await c.route("**/*", r => { const u = new URL(r.request().url());
      if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    pg.on("pageerror", e => fautes.push(ecran + " : " + e.message));
    await pg.goto(HOTE + "index.html?demo", { waitUntil: "load" }); await pg.waitForSelector('[data-k="urne:HENRI LAMBERT"]', { state: "attached", timeout: 15000 }); await pg.waitForTimeout(1500);
    const autres = pg.locator("button:visible, a:visible", { hasText: /Voir l(es \d+ autres|'autre)/ }).first(); if (await autres.count()) await autres.click(); await pg.waitForTimeout(500);
    const liste = (/À faire aujourd'hui([\s\S]*?)\n\s*Planning\s*\n/.exec(await pg.locator("body").innerText()) || [])[1] || "";
    dit(/Henri LAMBERT/.test(liste), "crémation hier : la famille est à appeler aujourd'hui, sans ouvrir « Peut attendre »");
    dit(!/Rose DÉMO/.test(liste), "un 2e appel, lui, attend dans « Peut attendre »");
    /* la règle, à des heures choisies : crémation le samedi 2 janvier 2027 à 16 h 30 */
    const R = await pg.evaluate(() => { const nom = "Rose EXEMPLE", cr = (j, h) => new Date(j + "T" + h + ":00"), Q = cr("2027-01-02", "16:30");
      const cas = (q, now, jou) => { const y = PFURNE.casier({ nom, jou: jou || [], plan: [{ id: "1", fields: { Title: nom, TypeInter: "Crémation", Quand: q.toISOString(), Statut: "Fait" } }], etape: 0, u: { etat: "recente", creme: new Date(q.getFullYear(), q.getMonth(), q.getDate()), lieu: "crema" }, action: "", appel: "", recue: "", maintenant: now }); return y.g + (y.premier ? "+aujourd'hui" : ""); };
      return { avant: cas(Q, cr("2027-01-03", "16:29")), apres: cas(Q, cr("2027-01-03", "16:30")), semaine: cas(Q, cr("2027-01-08", "09:00")),
        rappel: cas(Q, cr("2027-01-12", "09:00"), [{ Title: nom, Etape: "MAIL", Libelle: "Mail à la famille : famille pas jointe pour l'urne", Etat: "Fait", Motif: "urne=essai;revient=2027-01-11;geste=g1;sur=injoignable", Quand: "2027-01-04T09:00:00Z" }]),
        arriere: cas(cr("2026-12-26", "10:00"), cr("2026-12-30", "09:00")) }; });
    dit(R.avant === "bientot", "avant 24 heures : on attend"); dit(R.apres === "appel+aujourd'hui" && R.semaine === "appel+aujourd'hui", "à partir de 24 heures, et tant que personne n'a appelé : aujourd'hui");
    dit(R.rappel === "appel", "pas jointe la 1re fois : on rappelle, sans presser"); dit(R.arriere === "appel", "les crémations d'avant le 28/12/2026 ne reviennent pas d'un coup");
    await c.close(); }));
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " faute(s) :\n" + fautes.join("\n")); process.exit(1); }
  console.log("\nL'appel du lendemain : tout est bon.");
})();
