/* 27/12/2026 : l'espace réservé (vue.html, lib/verrou.js) ne se rouvre jamais derrière la personne sur un poste partagé.
   Un faux Microsoft qui, comme le vrai, se souvient du compte dans ce navigateur : c'est là qu'était le trou. Rien n'est envoyé.
   Lancer : node controle/verrou.js   (Playwright installé) */
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/";
const EQUIPE = { v: 1, t: Date.now(), p: [{ k: "Sacha", n: "Sacha DÉMO", r: "appli", porte: 1, mail: "sacha@exemple.fr" }, { k: "Alix", n: "Alix EXEMPLE", r: "conseil", mail: "alix@exemple.fr" }], porteurs: ["Alex"] };
function faux(B) {
  try { if (!localStorage.pfb_equipe) { localStorage.pfb_equipe = JSON.stringify(B); localStorage.pfb_par = "Sacha"; localStorage["agence.login.windows.net.x"] = "agence"; } sessionStorage.pfb_qui_vu = "1"; } catch (e) {}
  const L = localStorage, compte = m => ({ username: m, idTokenClaims: {} }), dit = x => { L.appels = JSON.stringify(JSON.parse(L.appels || "[]").concat([x])); };
  function P(c) { this.s = c.cache.cacheLocation === "sessionStorage"; }
  P.prototype = { initialize: async () => {}, getAllAccounts() { return this.s ? (sessionStorage["msal.compte"] ? [compte(sessionStorage["msal.compte"])] : []) : [compte("contact@exemple.fr")]; },
    acquireTokenSilent: async () => { throw new Error("hors connexion"); },
    async ssoSilent(r) { dit({ f: "sso" }); if (!L.souvenir) throw new Error("login_required"); sessionStorage["msal.compte"] = L.souvenir; return { account: compte(L.souvenir) }; },
    async loginPopup(r) { dit({ f: "login", prompt: r.prompt || "", hint: r.loginHint || "" }); await new Promise(ok => setTimeout(ok, 150)); const x = L.reponse || "sacha@exemple.fr";
      if (/^err:/.test(x)) { const e = new Error(x); e.errorCode = x.slice(4); throw e; } L.souvenir = x; sessionStorage["msal.compte"] = x; return { account: compte(x) }; },
    async logoutPopup(r) { dit({ f: "logout", qui: r.account && r.account.username }); delete L.souvenir; delete sessionStorage["msal.compte"]; } };
  window.msal = { PublicClientApplication: P, InteractionRequiredAuthError: class extends Error {} };
}
(async () => {
  const b = await chromium.launch(), fautes = [];
  for (const [ecran, o] of [["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]], ["Android", devices["Pixel 7"]]]) {
    const c = await b.newContext(o); await c.addInitScript(faux, EQUIPE);
    await c.route("**/*", r => { const u = new URL(r.request().url()); if (u.hostname !== "pf-burkhard.github.io") return r.abort(); let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    let p = await c.newPage(); const err = []; const suivre = x => x.on("pageerror", e => err.push(e.message)); suivre(p);
    const va = async u => { await p.goto(HOTE + u); await p.waitForTimeout(700); }, ouvert = () => p.locator("#vue").isVisible(), clic = async t => { await p.locator("button:visible", { hasText: t }).first().click(); await p.waitForTimeout(700); };
    const S = (k, v) => p.evaluate(([k, v]) => { if (v == null) delete localStorage[k]; else localStorage[k] = v; }, [k, v]), L = k => p.evaluate(k => localStorage[k] || "", k), appels = async () => JSON.parse(await L("appels") || "[]");
    const ok = (t, v) => { console.log((v ? "✅ " : "❌ ") + ecran + " · " + t); if (!v) fautes.push(ecran + " · " + t); };
    await va("vue.html"); ok("fermé à l'arrivée", !await ouvert());
    for (const [rep, mot] of [["err:user_cancelled", "Vue d'ensemble"], ["err:popup_window_error", "ne s'est pas ouverte"], ["err:autre", "ne répond pas"], ["alix@exemple.fr", "n'ouvre pas cette page"]]) {
      await S("reponse", rep); await clic(/Ouvrir|Réessayer/); ok(rep + " : reste fermé, et le dit", !await ouvert() && (await p.locator("#verrou").innerText()).includes(mot)); }
    await S("reponse", null); await clic("Choisir un autre compte"); ok("le bon compte ouvre", await ouvert());
    ok("mot de passe exigé à chaque demande", (await appels()).filter(x => x.f === "login").every(x => x.prompt === "login") && !(await appels()).some(x => x.f === "sso"));
    ok("Microsoft se souvient de la personne (le cas à risque)", await L("souvenir") === "sacha@exemple.fr");
    await p.reload(); await p.waitForTimeout(700); ok("rechargé : fermé", !await ouvert());
    await clic("Ouvrir avec mon compte"); await va(""); await p.goBack(); await p.waitForTimeout(900); ok("retour en arrière : fermé", !await ouvert());
    await clic("Ouvrir avec mon compte"); const q = await c.newPage(); suivre(q); await q.goto(HOTE + "vue.html"); await q.waitForTimeout(700); ok("autre onglet : fermé", !await q.locator("#vue").isVisible()); await q.close();
    await p.evaluate(() => { const t = Date.now() + 4 * 60e3; Date.now = () => t; }); await p.waitForTimeout(16e3); ok("4 minutes : encore ouvert", await ouvert());
    await p.evaluate(() => { const t = Date.now() + 2 * 60e3; Date.now = () => t; }); await p.waitForTimeout(16500); ok("plus de 5 minutes sans y toucher : fermé", !await ouvert());
    await S("pfb_par", "Alix"); await va("vue.html"); ok("prénom d'une autre personne : fermé", !await ouvert()); await clic("Ouvrir avec mon compte"); ok("sur son poste, la personne entre avec son mot de passe", await ouvert() && await L("pfb_par") === "Alix");
    await S("pfb_par", "Sacha"); await va("vue.html"); const n = (await appels()).length; await p.locator("[data-ve].b").dblclick(); await p.waitForTimeout(900); ok("double clic : une seule fenêtre", (await appels()).length === n + 1 && await ouvert());
    await p.locator("[data-verrou]").click(); await clic("Cet appareil est à moi seul"); await clic(/^Oui/); await va("vue.html"); ok("appareil à soi : s'ouvre seul", await ouvert());
    await S("pfb_par", "Alix"); await va("vue.html"); ok("appareil à soi, autre prénom : fermé", !await ouvert()); await S("pfb_par", "Sacha"); await va("vue.html");
    await p.locator("[data-verrou]").click(); await clic("Fermer et redemander"); await p.waitForTimeout(900); const a = await appels();
    ok("Fermer : son compte Microsoft se ferme, son prénom s'efface", a[a.length - 1].f === "logout" && a[a.length - 1].qui === "sacha@exemple.fr" && !await L("souvenir") && !await L("pfb_mien") && !await L("pfb_par"));
    ok("le compte de l'agence n'a pas bougé", await L("agence.login.windows.net.x") === "agence");
    await S("pfb_par", "Sacha"); await va("vue.html"); ok("après Fermer : le mot de passe est redemandé", !await ouvert());
    ok("aucune erreur" + (err.length ? " : " + err.join(" | ") : ""), !err.length); await c.close();
  }
  await b.close(); if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); } console.log("\nTout est vert.");
})();
