/* 29/12/2026 : le Planning reste rapide avec un an de missions, et une mission sans date s'ouvre.
   Pourquoi : à chaque dessin il recalculait les mêmes noms des milliers de fois (100 missions : plus d'une seconde ; un an : plus de 30) ; et la même soirée,
   une mise en bière « Date à fixer » ne s'ouvrait plus. Ni l'un ni l'autre ne se voit avec les quelques exemples de ?demo.
   Ici : la page en exemples, 1 200 missions inventées ajoutées en mémoire, rien n'est lu ni envoyé. La limite est large (30 fois le temps normal) : elle ne tombe que si le défaut revient.
   Lancer : node controle/planning-rapide.js   (Playwright installé) */
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/", LIMITE = 3000;
(async () => {
  const b = await chromium.launch(), fautes = [];
  for (const [ecran, opt] of [["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]]]) {
    const c = await b.newContext({ ...opt, serviceWorkers: "block" }), pg = await c.newPage(), err = [];
    await c.route("**/*", r => { const u = new URL(r.request().url());
      if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    pg.on("pageerror", e => err.push(e.message));
    await pg.goto(HOTE + "planning/?demo", { waitUntil: "load" }); await pg.waitForTimeout(1500);

    /* un an de missions : 300 défunts, chacun une mise en bière, une cérémonie, l'inhumation à la suite et une urne */
    const v = await pg.evaluate(() => {
      const modele = LINES[0], P = ["Alex", "Sam", "Alix", "Sacha", "Luc"], base = new Date(), jour = (n, h, m) => { const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n, h, m || 0); return d; };
      const pose = (id, title, type, start, lieu, por) => LINES.push({ ...modele, id: "c" + id, title, type, start, lieu, por, statut: start && start < base ? "Fait" : "Prévu", rem: "", contact: "" });
      for (let i = 0; i < 300; i++) { const n = "Rose" + String.fromCharCode(65 + i % 26) + String.fromCharCode(65 + (i / 26 | 0)) + " MODÈLE", d = 3 - i, q = k => P[(i + k) % 5];
        pose(i + "a", n, "Mise en bière", jour(d, 10), "Behren", [q(0), q(1)]); pose(i + "b", n, "Cérémonie", jour(d + 1, 14, 30), "Église Saint-Rémi, Forbach", [q(0), q(1), q(2), q(3)]);
        pose(i + "c", n, "Inhumation", jour(d + 1, 15, 30), "Forbach", [q(0), q(1), q(2), q(3)]); pose(i + "d", n, "Inhumation d'urne", jour(d + 20, 11), "Forbach", [q(4)]); }
      const T = []; for (let i = 0; i < 3; i++) { const a = performance.now(); dessiner(); T.push(Math.round(performance.now() - a)); }
      return { T, n: LINES.length };
    });
    const pire = Math.max(...v.T); console.log((pire < LIMITE ? "✅ " : "❌ ") + ecran + " · " + v.n + " missions, le Planning se dessine en " + v.T.join(", ") + " ms");
    if (!(pire < LIMITE)) fautes.push(ecran + " : " + pire + " ms pour se dessiner (limite " + LIMITE + ")");

    /* une mission « Date à fixer » s'ouvre, quel que soit son genre, même si le défunt a d'autres missions */
    const s = await pg.evaluate(() => { const R = [], modele = LINES[0];
      for (const type of ["Mise en bière", "Sortie de corps", "Cérémonie", "Crémation", "Inhumation", "Transfert", "Convoi", "Inhumation d'urne", "Columbarium", "Dispersion", "Autre"]) {
        const l = { ...modele, id: "sd-" + type, title: "RoseAA MODÈLE", type, start: null, lieu: "Behren", por: ["Alex"], statut: "Prévu", rem: "", contact: "" }; LINES.push(l);
        try { SEL = l.id; dessiner(); panneau(); const t = document.getElementById("panel").innerText; if (!/MODÈLE/.test(t)) R.push(type + " : panneau vide"); } catch (e) { R.push(type + " : " + e.message); }
        LINES.pop(); }
      SEL = null; panneau(); return R; });
    console.log((s.length ? "❌ " : "✅ ") + ecran + " · une mission sans date s'ouvre" + (s.length ? " : " + s.join(" | ") : "")); s.forEach(x => fautes.push(ecran + " · " + x));
    err.forEach(e => fautes.push(ecran + " : " + e)); await c.close();
  }
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " faute(s) :\n" + fautes.join("\n")); process.exit(1); }
  console.log("\nPlanning rapide : tout est bon.");
})().catch(e => { console.error(e); process.exit(1); });
