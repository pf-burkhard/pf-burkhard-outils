/* 30/12/2026 : ce que quelqu'un attend de nous aujourd'hui ne dort jamais dans « Peut attendre ».
   Pourquoi : depuis le 23/12, l'accueil ne montre que ce qui est pour aujourd'hui, et « pour aujourd'hui » se décidait à la date des obsèques. Cinq lignes pressées se cachaient donc quand les obsèques étaient loin :
     le bon à tirer du journal, la famille ou le récap qui ont l'ancienne heure, le crématorium de Sarrebruck pas encore demandé, la mairie qui ferme avant les obsèques.
   Ici : l'accueil un mardi à 9 h 20, des obsèques dans 6 ou 7 jours. Microsoft, les dossiers et le mail sont inventés ; rien n'est lu ni envoyé pour de vrai.
   Le tableau des urnes n'est pas joué : l'accueil dit qu'une partie de la liste n'a pas pu être lue, et le reste doit quand même être là.
   Lancer : node controle/peut-attendre.js   (Playwright installé) */
process.env.TZ = "Europe/Paris";
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(process.env.SITE || path.join(__dirname, "..")), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/";
const MAINTENANT = new Date(2027, 0, 5, 9, 20), le = (j, h, m) => new Date(2027, 0, j, h, m || 0).toISOString(), jma = j => String(j).padStart(2, "0") + "/01/2027";

/* ---------- les dossiers inventés ---------- */
let n = 100; const E = (fields, q) => ({ id: String(++n), createdDateTime: q || le(5, 8), lastModifiedDateTime: q || le(5, 8), fields });
const defunt = (id, nom, type, jour, heure, plus) => { const cr = type === "Crémation", commun = { Statut: "Prévu", Agence: "Behren", PorteursNoms: "Alex, Sam", Source: "Info de dossier" }, L = (t, h, m, lieu) => E({ Title: nom, TypeInter: t, Quand: le(jour, h, m), Lieu: lieu, ...commun });
  return { d: { id, fields: { Title: nom, Defunt: nom, Agence: "Behren", DateDeces: le(3, 12), TypeObseques: type, Statut: "En cours" } },
    i: E({ Title: nom, DossierID: +id, Civilite: "Madame", Naissance: "12/03/1940", Deces: jma(3), Obseques: type, Repos: "Chambre funéraire de Behren", Famille: "Mme Alix DÉMO", FamilleTel: "06 00 00 00 01", MEBDate: jma(jour), MEBHeure: "8h30", Cercueil: "Palma", Capiton: "Blanc", ...plus }),
    p: [L("Mise en bière", 8, 30, "Behren")].concat(cr ? [L("Crémation", heure, 0, plus.Crema)] : [L("Cérémonie", heure, 0, plus.CeremonieLieu), L("Inhumation", heure + 1, 0, plus.Cimetiere)]) }; };
const D = [
  defunt("1", "Rose DÉMO", "Crémation", 11, 14, { Crema: "Sarrebruck", CremaLe: jma(11), CremaA: "14h00" }),
  defunt("2", "Lucie SPÉCIMEN", "Crémation", 12, 15, { Crema: "Saint-Avold", CremaLe: jma(12), CremaA: "15h00" }),
  defunt("3", "Odile MODÈLE", "Inhumation", 11, 10, { Ceremonie: "Oui", CeremonieLieu: "Église de Behren", CeremonieLe: jma(11), CeremonieA: "10h00", Cimetiere: "Behren-lès-Forbach", InhumLe: jma(11), InhumA: "11h00", Notes: "Lieu de mise en bière : Behren" }),
  defunt("4", "Camille ESSAI", "Crémation", 11, 10, { Crema: "Saint-Avold", CremaLe: jma(11), CremaA: "10h00" }),
  defunt("5", "Louis EXEMPLE", "Crémation", 11, 11, { Crema: "Saint-Avold", CremaLe: jma(11), CremaA: "11h00" })];
const J = (id, nom, Etape, Libelle, q, plus) => E({ Title: nom, DossierID: id, Etape, Libelle, Etat: "Fait", Par: "Luc", Quand: q, Motif: "", ...plus }, q);
const LISTES = { Dossiers: D.map(x => x.d), InfoDossier: D.map(x => x.i), Planning: D.flatMap(x => x.p),
  "Journal dossiers": [J(2, "Lucie SPÉCIMEN", "N1", "Récap envoyé à la famille", le(4, 16)), J(2, "Lucie SPÉCIMEN", "N2", "Bon crématorium envoyé", le(4, 16, 10)), J(4, "Camille ESSAI", "N2", "Bon crématorium envoyé", le(4, 16, 20)), J(5, "Louis EXEMPLE", "N2", "Bon crématorium envoyé", le(4, 16, 30)), J(4, "Camille ESSAI", "E10", "Mail à la mairie", le(4, 16, 25)),
    J(2, "Lucie SPÉCIMEN", "HEURE", "Heure changée", le(5, 8, 40), { Etat: "Info", Motif: "type=Crémation;avant=" + le(12, 10) + ";apres=" + le(12, 15) + ";lieu=Saint-Avold" })],
  Annuaire: [E({ Title: "Mairie de Behren-lès-Forbach", TypeLieu: "Mairie (état civil)", Commune: "Behren-lès-Forbach", Mail: "mairie@exemple.fr", Horaires: "Lun-Ven 9h-12h, 14h-17h" })],
  "Cache appli": [E({ Title: "rappels", Json: JSON.stringify({ r: [], zero: { k: {}, le: le(1, 8), par: "Base" } }) })] };
const BAT = { id: "M1", conversationId: "C1", subject: "Envoi du BàT 123456 EXEMPLE", from: { emailAddress: { name: "Le journal", address: "avis@exemple.fr" } }, receivedDateTime: le(5, 8, 50), categories: ["BAT À VALIDER"], parentFolderId: "inbox", isDraft: false, webLink: "https://exemple.fr/" };

/* ce qui doit se voir tout de suite, et ce qui attend vraiment */
const AUJOURDHUI = [["le bon à tirer du journal", /BAT[^\n]*EXEMPLE/i], ["la famille qui a l'ancienne heure", /Lucie SPÉCIMEN[\s\S]*?Prévenir la famille/], ["Sarrebruck pas encore demandé", /Rose DÉMO[\s\S]*?Relire et envoyer/], ["la mairie qui ferme avant les obsèques", /Odile MODÈLE[\s\S]*?mairie/i],
  ["d'une personne, la mairie avant le récap qui attend la veille", /Louis EXEMPLE\nÉcrire à la mairie/]];
const PLUS_TARD = [["le récap pas encore envoyé, crémation dans 6 jours", /Camille ESSAI/]];

(async () => {
  const b = await chromium.launch(), fautes = [];
  await Promise.all([["ordinateur", { viewport: { width: 1440, height: 900 } }], ["iPhone", devices["iPhone 13"]]].map(async ([ecran, opt]) => {
    const dit = (ok, t) => { console.log((ok ? "✅ " : "❌ ") + ecran + " · " + t); if (!ok) fautes.push(ecran + " · " + t); };
    const c = await b.newContext({ ...opt, timezoneId: "Europe/Paris", locale: "fr-FR", serviceWorkers: "block" }); c.setDefaultTimeout(8000);
    const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    await c.route("**/*", r => { const q = r.request(), u = new URL(q.url()), p = decodeURIComponent(u.pathname);
      if (u.hostname === "graph.microsoft.com") { if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: CORS });
        const l = (/\/lists\/([^/]+)\/items$/.exec(p) || [])[1], f = u.searchParams.get("$filter") || "", rep = q.method() !== "GET" ? { id: "0" } : /\/me$/.test(p) ? { mail: "contact@pf-burkhard.fr" } : { value: l ? LISTES[l] || [] : /\/me\/messages$/.test(p) && /BAT À VALIDER|conversationId eq 'C1'/.test(f) ? [BAT] : [] };
        return r.fulfill({ status: q.method() === "POST" ? 201 : 200, contentType: "application/json", headers: CORS, body: JSON.stringify(rep) }); }
      if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let g = p.replace(/^\/pf-burkhard-outils/, ""); if (g.endsWith("/")) g += "index.html"; const f = path.join(ROOT, g); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); });
    await c.addInitScript(dec => { const D0 = Date; function N(...a) { if (!new.target) return new D0(D0.now() + dec).toString(); return a.length ? new D0(...a) : new D0(D0.now() + dec); } N.prototype = D0.prototype; N.now = () => D0.now() + dec; N.parse = D0.parse; N.UTC = D0.UTC; Object.defineProperty(N, "name", { value: "Date" }); D0.prototype.constructor = N; window.Date = N;
      try { sessionStorage.setItem("pfb_qui_vu", "1"); localStorage.setItem("pfb_par", "Camille"); localStorage.setItem("pfb_agence", "Behren"); localStorage.setItem("controle.login.windows.net.b", "{}");
        localStorage.setItem("pfb_equipe", JSON.stringify({ v: 1, t: Date.now(), p: [{ k: "Camille", n: "Camille CONTROLE", r: "conseil", porte: 1 }, { k: "Luc", n: "Luc CONTROLE", r: "forbach", signe: 1 }], porteurs: ["Alex", "Sam"] })); } catch (e) {}
      const A = { username: "contact@exemple.fr", homeAccountId: "1", localAccountId: "1", tenantId: "1", environment: "login.windows.net" }, P = function () {}; Object.assign(P.prototype, { initialize: async () => {}, handleRedirectPromise: async () => null, getAllAccounts: () => [A], getActiveAccount: () => A, setActiveAccount: () => {}, getAccountByUsername: () => A, acquireTokenSilent: async () => ({ accessToken: "x", account: A }), acquireTokenPopup: async () => ({ accessToken: "x", account: A }), loginPopup: async () => ({ account: A }) });
      Object.defineProperty(window, "msal", { value: { PublicClientApplication: P, InteractionRequiredAuthError: class extends Error {} }, writable: false }); }, MAINTENANT - Date.now());
    const pg = await c.newPage(); pg.on("pageerror", e => fautes.push(ecran + " : " + e.message));
    /* les lignes visibles, chacune avec sa place : dans la liste du jour, ou sous le titre « Peut attendre » */
    const lignes = () => pg.evaluate(() => { const a = document.querySelector(".pfg-att"), o = a && a.offsetWidth ? +a.style.order : 1e9; const T = [...document.querySelectorAll(".pfg-t,.pfl")].filter(x => x.offsetWidth && x.offsetHeight).map(x => [+x.style.order > o, x.innerText.replace(/[ \t\u00a0\u200b]+/g, " ").trim()]); return { jour: T.filter(x => !x[0]).map(x => x[1]).join("\n\n"), attend: T.filter(x => x[0]).map(x => x[1]).join("\n\n") }; });
    const touche = async re => { const x = pg.locator("button:visible, a:visible").filter({ hasText: re }).first(); if (await x.count()) { await x.click(); await pg.waitForTimeout(500); return true; } return false; };
    try {
      await pg.goto(HOTE + "index.html", { waitUntil: "load" });
      /* chaque outil de l'accueil lit sa liste de son côté : on attend les lignes elles-mêmes, 15 secondes au plus */
      for (const x of ['[data-k^="b:"]', '[data-cle^="dem:"]', '[data-id][data-quoi="heure changée"]', '[data-cle^="env:MODELE"][data-lim]', '[data-cle^="env:EXEMPLE"]', '[data-cle^="recap:Camille"]']) await pg.waitForSelector(x, { state: "attached", timeout: 15000 });
      await pg.waitForTimeout(700);
      await touche(/Voir l(es \d+ autres|'autre)/); const L = (await lignes()).jour;
      for (const [quoi, re] of AUJOURDHUI) dit(re.test(L), "aujourd'hui, sans ouvrir « Peut attendre » : " + quoi);
      for (const [quoi, re] of PLUS_TARD) dit(!re.test(L), "attend, sans presser personne : " + quoi);
      const ouvert = await touche(/Peut attendre/), S = (await lignes()).attend; dit(ouvert && PLUS_TARD.every(x => x[1].test(S)), "« Peut attendre » s'ouvre, et la garde");
      if (process.env.VOIR) console.log("--- " + ecran + ", aujourd'hui\n" + L + "\n--- peut attendre\n" + S);
      if (process.env.IMAGES) await pg.screenshot({ path: path.join(process.env.IMAGES, "peut-attendre-" + ecran + ".png"), fullPage: true });
    } catch (e) { dit(false, String(e.message).split("\n")[0]); }
    await c.close(); }));
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service.\n" + fautes.join("\n")); process.exit(1); }
  console.log("\nTout est vert.");
})();
