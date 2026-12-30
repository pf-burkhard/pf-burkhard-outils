/* 30/12/2026 : la fin de « À faire aujourd'hui » dit vrai.
   Pourquoi : la liste du jour finie, l'accueil disait « On est tranquille » pendant que des familles attendaient notre appel derrière « Peut attendre ».
   Ici : l'accueil en exemples, on retire les lignes du jour ; rien n'est lu ni envoyé. Une famille attend : la plus ancienne vient en grand, une seule par jour, et on ne dit jamais
   « tranquille », même si seul « Appels et relances » la connaît. Personne n'attend : on le dit. Une panne, une chose remise à tout à l'heure ou une chose du jour passent devant.
   Lancer : node controle/fin-de-liste.js   (Playwright installé) */
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/";
(async () => {
  const b = await chromium.launch(), fautes = [];
  await Promise.all([["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]]].map(async ([ecran, opt]) => {
    const c = await b.newContext({ ...opt, serviceWorkers: "block" }), pg = await c.newPage(), err = [];
    await c.route("**/*", r => { const u = new URL(r.request().url());
      if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    pg.on("pageerror", e => err.push(e.message));
    await pg.addInitScript(() => { try { localStorage.setItem("pfb_par", "Alix"); sessionStorage.setItem("pfb_qui_vu", "1"); } catch (e) {} });
    const ok = (quoi, r, v) => { const bon = r === v; if (!bon) fautes.push(ecran + " · " + quoi); console.log((bon ? "✅ " : "❌ ") + ecran + " · " + quoi + (bon ? "" : " → « " + r + " » au lieu de « " + v + " »")); };
    /* ce qui est à l'écran : le nom en grand, « tranquille » ou pas, le petit plus */
    const vu = () => pg.evaluate(() => { const L = s => [...document.querySelectorAll(s)].filter(x => x.getClientRects().length), z = L("#fbGrp .pfg-zen,#fbGrp .pfg-jeu").map(x => x.innerText).join(" ");
      return (L(".pfg-uh b")[0] || L(".pfg-ux b")[0] || {}).innerText + " / " + (/tranquille/.test(z) ? "tranquille" : /attend notre appel/.test(z) ? "une famille attend" : /reste \d/.test(z) ? "reste" : /revien/.test(z) ? "revient" : /pas pu être lue/.test(z) ? "panne" : "rien"); });
    /* vide la liste et y met des familles inventées : [prénom, jours d'attente ou null] */
    const poser = F => pg.evaluate(F => { document.querySelectorAll(".haut .fb:not(#fbGrp)>div,.haut .fb:not(#fbGrp)>a").forEach(x => x.remove()); const J = 864e5, k = p => "EXEMPLE " + p.toUpperCase();
      document.getElementById("fbFam").innerHTML = F.map(([p, j]) => '<div data-k="urne:' + k(p) + '" data-attend="' + (j == null ? "" : Date.now() - j * J) + '" data-jour="' + new Date(1).toISOString() + '" class="pfg-un"><i>⚱️</i><div><b>Urne à organiser : ' + p + ' EXEMPLE</b></div><div class="ac"><a class="pr" href="#" data-tel="x">Appeler</a></div></div>').join("")
        + (F.length ? '<div class="pfu-l" data-k="urnes" data-cle="urnes:1" data-urnes="' + F.map(f => k(f[0])).join("|") + '" data-jour="' + new Date(1).toISOString() + '" data-garde><i>⚱️</i><div><b>Urnes à relancer</b></div><div class="ac"><a href="#">Faire ›</a></div></div>' : "");
      PFJEU.ranger(true); }, F).then(() => pg.waitForTimeout(150));
    const neuf = async () => { await pg.goto(HOTE + "?demo", { waitUntil: "load" }); await pg.waitForFunction(() => window.PFJEU && !(window.PFLU && PFLU.etat().attente), null, { timeout: 25000 }).catch(() => {}); await pg.waitForTimeout(700); await pg.evaluate(() => { Object.keys(localStorage).filter(k => /^pfb_jeu:/.test(k)).forEach(k => localStorage.removeItem(k)); }); };

    await neuf(); await poser([["Lucie", 3], ["Henri", 12], ["Odile", null]]);
    ok("trois familles attendent : la plus ancienne, en grand", await vu(), "Henri EXEMPLE / une famille attend");
    ok("elle ne compte pas dans « reste »", await pg.evaluate(() => document.querySelectorAll("#fbGrp .pfg-jeu").length), 0);
    ok("le petit plus attend son tour", await pg.evaluate(() => document.body.classList.contains("pfg-reste")), true);
    await pg.evaluate(() => { document.getElementById("fbFam").insertAdjacentHTML("beforeend", '<div data-k="t1"><i>📌</i><div><b>Une chose du jour</b></div><div class="ac"><a href="#">Voir</a></div></div>'); PFJEU.ranger(true); }); await pg.waitForTimeout(100);
    ok("une chose du jour arrive : la carte ne change pas sous le doigt, et « reste » le dit", await vu(), "Henri EXEMPLE / reste");
    await pg.evaluate(() => { document.querySelector('[data-k="urne:EXEMPLE HENRI"]').remove(); PFJEU.ranger(true); }); await pg.waitForTimeout(100);
    ok("appelée : la chose du jour", await vu(), "Une chose du jour / reste");
    await pg.evaluate(() => { document.querySelector('[data-k="t1"]').remove(); PFJEU.ranger(true); }); await pg.waitForTimeout(100);
    ok("une seule famille par jour, mais jamais « tranquille » : les autres attendent", await vu(), "undefined / rien");

    await neuf(); await poser([["Odile", null]]); ok("on ne sait pas depuis quand : proposée quand même", await vu(), "Odile EXEMPLE / une famille attend");
    ok("« Urnes à relancer » ne parlait que d'elle : pas deux fois", await pg.evaluate(() => [...document.querySelectorAll(".pfg-us button")].filter(x => x.getClientRects().length).length), 0);
    await pg.evaluate(() => { window.PFLU = Object.assign({}, window.PFLU, { etat: () => ({ attente: 0, ko: 1 }) }); document.dispatchEvent(new Event("visibilitychange")); }); await poser([["Odile", null], ["Lucie", 3]]);
    ok("une liste illisible : on le dit", (await vu()).split(" / ")[1], "panne");
    /* le compte de « Appels et relances » : la page change toute seule quand il arrive */
    const compte = t => pg.evaluate(t => { document.getElementById("apS").textContent = t; }, t).then(() => pg.waitForTimeout(500)), titre = () => pg.evaluate(() => (document.querySelector("#fbGrp .pfg-zen b") || {}).innerText);
    await neuf(); await poser([]); await compte(""); await pg.evaluate(() => { window.PFFAITS = [{ nom: "Rose EXEMPLE", quoi: "Mise en bière faite" }]; PFJEU.ranger(true); }); await pg.waitForTimeout(100);
    ok("personne n'attend : on le dit", await vu() + " / " + await titre(), "undefined / tranquille / Tout est fait");
    await compte("1 famille"); ok("« Appels et relances » en a encore une : ni « tranquille », ni « Tout est fait »", await vu() + " / " + await titre(), "undefined / rien / C'est bon pour aujourd'hui");
    await compte(""); ok("elle est appelée : on le dit de nouveau", await vu(), "undefined / tranquille");
    /* « ✓ … · Annuler » en bas d'une page défilée : le bouton « Accueil » le couvrait sur l'iPhone, et « Annuler » en sortait */
    await pg.goto(HOTE + "afaire/?demo", { waitUntil: "load" }); await pg.waitForFunction(() => window.PFPLUS && document.getElementById("pfRetour"), null, { timeout: 25000 }).catch(() => {}); await pg.evaluate(() => scrollTo(0, 1e6)); await pg.waitForTimeout(500);
    ok("« … · Annuler » se lit en entier", await pg.evaluate(() => { PFPLUS.annulable("✓ Gardé sur ce poste : ce défunt n'a pas encore de dossier", () => {}); const d = document.getElementById("pfptT"), R = d.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(d.querySelector("button")); const T = t.getBoundingClientRect();
      return T.right <= R.right && [.05, .3, .6, .95].every(x => [.25, .8].every(y => d.contains(document.elementFromPoint(R.left + R.width * x, R.top + R.height * y)))); }), true);
    if (err.length) { fautes.push(ecran + " · erreur : " + err[0]); console.log("❌ " + ecran + " · " + err.join(" | ")); }
    await c.close(); }));
  await b.close(); console.log(fautes.length ? "\n" + fautes.length + " contrôle(s) en échec" : "\nTout est bon"); process.exit(fautes.length ? 1 : 0);
})();
