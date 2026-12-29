/* 29/12/2026 : le Planning reste rapide avec un an de missions, et une mission sans date s'ouvre.
   Pourquoi : à chaque dessin il recalculait les mêmes noms des milliers de fois (100 missions : plus d'une seconde ; un an : plus de 30) ; et la même soirée,
   une mise en bière « Date à fixer » ne s'ouvrait plus. Ni l'un ni l'autre ne se voit avec les quelques exemples de ?demo.
   Ici : la page en exemples, 1 200 missions inventées ajoutées en mémoire, rien n'est lu ni envoyé. La limite est large (30 fois le temps normal) : elle ne tombe que si le défaut revient.
   30/12/2026 : la page du défunt et l'Info de dossier aussi, avec deux ans de missions. L'alerte « Attention » y relisait toute l'année à chaque prénom touché et à chaque heure tapée :
   en un an de missions, plusieurs secondes sur un ordinateur modeste. Elle ne regarde plus que les missions voisines (lib/attention.js, lignes : autour).
   Lancer : node controle/planning-rapide.js   (Playwright installé) */
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/", LIMITE = 3000, LIMITE_ALERTE = 1000;
/* deux ans de missions, telles que Microsoft les rend : 600 défunts, quatre missions chacun */
const DEUX_ANS = `window.deuxAns = () => { const P = ["Alex", "Sam", "Alix", "Sacha", "Luc"], n = new Date(), j = (k, h, m) => new Date(n.getFullYear(), n.getMonth(), n.getDate() + k, h, m || 0), L = [];
  for (let i = 0; i < 600; i++) { const nom = "Rose" + String.fromCharCode(65 + i % 26) + String.fromCharCode(65 + (i / 26 | 0)) + " MODÈLE", d = 3 - i, q = k => P[(i + k) % 5];
    [["Mise en bière", j(d, 10), "Behren", [q(0), q(1)]], ["Cérémonie", j(d + 1, 14, 30), "Église Saint-Rémi, Forbach", [q(0), q(1), q(2), q(3)]], ["Inhumation", j(d + 1, 15, 30), "Forbach", [q(0), q(1), q(2), q(3)]], ["Inhumation d'urne", j(d + 20, 11), "Forbach", [q(4)]]]
      .forEach(([t, w, l, p], k) => L.push({ id: String(100000 + i * 4 + k), fields: { Title: nom, TypeInter: t, Quand: w.toISOString(), Lieu: l, Statut: w < n ? "Fait" : "Prévu", PorteursNoms: p.join(", ") } })); }
  return L; }; window.trois = f => { const T = []; for (let i = 0; i < 3; i++) { const a = performance.now(); f(); T.push(Math.round(performance.now() - a)); } return T; };`;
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

    /* la page du défunt (trois touchers : Alex mis, enlevé, remis) et l'Info de dossier : la réponse reste immédiate, et elle dit toujours la même chose (Alex est déjà pris à cette heure-là) */
    const alerte = (page, v) => { const pire = Math.max(...v.T), bon = pire < LIMITE_ALERTE && /déjà pris/.test(v.dit); console.log((bon ? "✅ " : "❌ ") + ecran + " · " + v.n + " missions, " + page + " : en " + v.T.join(", ") + " ms" + (/déjà pris/.test(v.dit) ? "" : " · l'alerte ne dit rien"));
      if (!bon) fautes.push(ecran + " · " + page + " : " + pire + " ms (limite " + LIMITE_ALERTE + "), « " + v.dit + " »"); };
    /* toujours un mardi à 9 h 10 : le samedi, les exemples tombent autrement et une autre alerte passerait devant */
    await c.addInitScript(() => { const D = Date, e = new D(2027, 0, 5, 9, 10) - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + e); } static now() { return D.now() + e; } }; });
    await pg.goto(HOTE + "dossier.html?demo#defunt=" + encodeURIComponent("Jean DUPONT"), { waitUntil: "load" }); await pg.waitForFunction(() => window.PFATTENTION && typeof ETAT_R === "object" && ETAT_R.meb && ETAT_R.meb.P, null, { timeout: 20000 });
    await pg.evaluate(DEUX_ANS); await pg.evaluate(() => { const q = new Date(+ETAT_R.meb.P.quand); COMMUN.plan.push(...deuxAns(), { id: "99", fields: { Title: "Louis MODÈLE", TypeInter: "Mise en bière", Quand: q.toISOString(), Lieu: "Forbach", Statut: "Prévu", PorteursNoms: "Alex" } }); ouvrir("meb"); });
    await pg.waitForSelector('.qpan [data-qn="Alex"]', { timeout: 20000 });
    alerte("la page du défunt, un prénom touché", await pg.evaluate(() => { QSEL = []; const T = trois(() => document.querySelector('.qpan [data-qn="Alex"]').click()); return { T, n: COMMUN.plan.length, dit: document.getElementById("qA").textContent.trim().slice(0, 60) }; }));
    await pg.goto(HOTE + "info-dossier/?demo#defunt=" + encodeURIComponent("Jean DUPONT"), { waitUntil: "load" }); await pg.waitForFunction(() => window.PFATTENTION && typeof atH === "function" && d.nom, null, { timeout: 20000 });
    await pg.evaluate(DEUX_ANS); alerte("l'Info de dossier, l'alerte", await pg.evaluate(() => { const q = new Date(); q.setDate(q.getDate() + 2); q.setHours(9, 0, 0, 0); const jj = String(q.getDate()).padStart(2, "0") + "/" + String(q.getMonth() + 1).padStart(2, "0");
      /* sa mise en bière est au Planning à midi, avec Alex ; la famille en face demande 9 h, où Alex est ailleurs */
      const m = (id, nom, h) => ({ id, fields: { Title: nom, TypeInter: "Mise en bière", Quand: new Date(new Date(q).setHours(h)).toISOString(), Lieu: "Behren", Statut: "Prévu", PorteursNoms: "Alex" } });
      PLT = Date.now(); PLAN = deuxAns().concat(m("98", "Jean DUPONT", 12), m("99", "Louis MODÈLE", 9)); Object.assign(d, { mebD: jj, mebH: "9:00", cer: "Oui", cerD: jj, cerH: "14:00", type: "Inhumation", inD: jj, inH: "15:00" });
      const T = trois(() => HTYPES.forEach(h => atH(h[0]))); return { T, n: PLAN.length, dit: atH("Mise en bière").replace(/<[^>]+>/g, "").trim().slice(0, 60) }; }));
    err.forEach(e => fautes.push(ecran + " : " + e)); await c.close();
  }
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " faute(s) :\n" + fautes.join("\n")); process.exit(1); }
  console.log("\nPlanning rapide : tout est bon.");
})().catch(e => { console.error(e); process.exit(1); });
