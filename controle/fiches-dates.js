/* Contrôle : une fiche de mission ne change jamais la date d'une AUTRE étape (29/12/2026).
   Avant : imprimer la fiche de transfert d'une crémation à Sarrebruck, partie un autre jour, mettait la crémation au jour du DÉPART, au Planning et dans le dossier ;
   une fiche commencée avant une correction remettait l'ancienne date ; l'heure de départ tapée sur la fiche ne s'imprimait pas.
   Ce qui est joué, avec des dossiers inventés, sur chaque fiche de chaque situation :
     1. enregistrer puis imprimer sans rien toucher : aucun jour, aucune heure ne bouge, ni au Planning ni dans le dossier ;
     2. changer UN jour ou UNE heure sur la fiche : la feuille le montre, cette étape bouge avec ce qui la suit, aucune autre, et le Planning et le dossier disent pareil ;
     3. une fiche commencée, puis le dossier corrigé ailleurs : c'est la correction qui s'imprime et qui reste.
     4. deux crémations sur la même feuille : chaque défunt garde son jour et son heure.
   Rien n'est envoyé : tout ce qui sort du site est bloqué.
   Lancer : node controle/fiches-dates.js   (Playwright installé) */
process.env.TZ = "Europe/Paris";
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), HOTE = "https://pf-burkhard.github.io/pf-burkhard-outils/", NOM = "Louis MODÈLE";

/* ---------- les situations : jour 0 = un lundi, dans deux à trois semaines ---------- */
const p2 = n => String(n).padStart(2, "0"), LUNDI = new Date(); LUNDI.setHours(0, 0, 0, 0); LUNDI.setDate(LUNDI.getDate() + 14 + (8 - LUNDI.getDay()) % 7);
const le = (n, h, m) => { const d = new Date(LUNDI); d.setDate(d.getDate() + n); d.setHours(h || 0, m || 0); return d; };
const jj = n => { const d = le(n); return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear(); };
let ID = 100;
const L = (TypeInter, quand, Lieu, plus) => Object.assign({ id: ++ID, Title: NOM, TypeInter, Quand: quand.toISOString(), Lieu, Statut: "Prévu", PorteursNoms: "Alex, Sam", Remarques: "" }, plus);
const EGL = "Église Saint-Rémi, Forbach", DEP = "Chambre funéraire de Behren", SAR = "Crématorium de Sarrebruck", COMMUN = { id: "9", Title: NOM, Civilite: "Monsieur", Repos: "Behren", Cercueil: "Tallys", Capiton: "Aucun", Embleme: "Aucun", Options: ";Sans registre;Sans tenture;", PresenceFamille: "Oui", TransportApresMEB: "Non", FamilleTel: "06 00 00 00 00", Notes: "" };
const MEB = (n, h, f) => ({ i: { MEBDate: jj(n), MEBHeure: h + "h", FamilleArrive: f }, l: L("Mise en bière", le(n, h), DEP) }), CER = (n, h) => ({ i: { Ceremonie: "Oui", CeremonieLieu: EGL, CeremonieLe: jj(n), CeremonieA: h + "h00", BoiteDons: "Non" }, l: L("Cérémonie", le(n, h), EGL) });
const INH = (n, h, a) => ({ i: { Obseques: "Inhumation", Cimetiere: "Forbach", InhumLe: jj(n), InhumA: a }, l: L("Inhumation", le(n, h), "Forbach") });
const CRE = (n, h, ou, notes, rem, plus) => ({ i: { Obseques: "Crémation", Crema: ou, CremaLe: jj(n), CremaA: h + "h00", Notes: notes }, l: L("Crémation", le(n, h), ou === "Sarrebruck" ? SAR : ou, Object.assign({ Remarques: rem || "" }, plus)) });
const cas = (nom, ...M) => ({ nom, info: Object.assign({}, COMMUN, { Ceremonie: "Non" }, ...M.map(m => m.i || {})), plan: M.flatMap(m => m.l ? [m.l] : []) });
const CAS = {
  suite: cas("cérémonie, inhumation à la suite", { l: L("Sortie de corps", le(0, 9), "Hôpital de Forbach") }, MEB(0, 14, "14h30"), CER(1, 10), INH(1, 11, "")),
  autre: cas("cérémonie, inhumation un autre jour", MEB(0, 14, "14h30"), CER(1, 14), INH(3, 11, "11h00")),
  directe: cas("mise en bière et inhumation, sans cérémonie", MEB(1, 14, "14h30"), INH(1, 15, "15h00")),
  avold: cas("Saint-Avold, transfert le jour même", MEB(0, 14, "14h30"), CER(1, 10), CRE(2, 15, "Saint-Avold", "Transfert Saint-Avold : " + jj(2) + " 12h20\nRecueil de la famille : Oui", "👪 Recueil famille · Transfert de Behren, sur place avant 12h20")),
  veille: cas("Saint-Avold, transfert la veille", MEB(0, 14, "14h30"), CRE(3, 10, "Saint-Avold", "Transfert Saint-Avold : " + jj(2) + " 16h00\nRecueil de la famille : Oui", "👪 Recueil famille · Transfert de Behren, sur place avant 16h00")),
  sarre: cas("Sarrebruck, départ le jour même", MEB(0, 14, "14h30"), CRE(2, 15, "Sarrebruck", "Départ pour le crématorium : transfert, départ 13h30, famille présente : Oui\nRecueil de la famille : Oui", "👪 Recueil famille · 🚐 Départ 13 h 30", { Accompagnant: "Alex" })),
  sarreAutre: cas("Sarrebruck, départ un autre jour", MEB(0, 14, "14h30"), { l: L("Transfert", le(2, 13, 30), SAR) }, CRE(4, 10, "Sarrebruck", "Départ pour le crématorium : transfert, le " + jj(2) + ", départ 13h30, famille présente : Oui\nRecueil de la famille : Oui", "👪 Recueil famille", { Accompagnant: "Alex" })),
  place: cas("Sarrebruck, déposé après la cérémonie", MEB(0, 14, "14h30"), CER(1, 10), CRE(2, 11, "Sarrebruck", "Départ pour le crématorium : après la cérémonie\nRecueil de la famille : Oui", "👪 Recueil famille", { Accompagnant: "Alex" })),
  sansHeure: cas("inhumation dont l'heure n'est pas encore connue", MEB(0, 14, "14h30"), INH(1, 0, "")),
  urneSans: cas("urne dont l'heure n'est pas encore connue", CRE(-6, 10, "Saint-Avold", ""), { l: L("Inhumation d'urne", le(5), "Forbach") }),
  urne: cas("urne au cimetière", CRE(-6, 10, "Saint-Avold", ""), { l: L("Inhumation d'urne", le(5, 14), "Forbach") })
};
const FICHES = { suite: ["amb", "meb", "i01", "inh"], autre: ["meb", "i01", "inh"], directe: ["meb", "inh", "mbi"], avold: ["meb", "i01", "i02"], veille: ["meb", "i02"], sarre: ["meb", "i02"], sarreAutre: ["meb", "i02", "sarre"], place: ["i01", "sarre"], urne: ["urne"], sansHeure: ["meb", "inh"], urneSans: ["urne"] };
/* situation, fiche, case, ce qui est tapé, les étapes qui ont le droit de bouger */
const CHANGE = [["suite", "meb", "rdv", "15h", ["Mise en bière", "Famille"]], ["suite", "i01", "rdv", "15h", ["Mise en bière", "Famille"]], ["suite", "i01", "cer", "14h", ["Cérémonie", "Inhumation"]], ["suite", "inh", "inh", "11h30", ["Inhumation"]], ["autre", "i01", "cer", "15h", ["Cérémonie"]],
  ["avold", "i01", "crH", "16h", ["Crémation", "Transfert"]], ["avold", "i02", "creh", "16h", ["Crémation", "Transfert"]], ["avold", "i02", "hd", "12h", ["Transfert"]], ["veille", "i02", "hd", "17h", ["Transfert"]], ["veille", "i02", "jour", jj(1), ["Transfert"]], ["veille", "i02", "creh", "11h", ["Crémation"]],
  ["sarre", "i02", "hd", "13h", ["Transfert"]], ["sarreAutre", "i02", "hd", "15h", ["Transfert"]], ["sarreAutre", "i02", "jour", jj(1), ["Transfert"]], ["sarreAutre", "i02", "creh", "11h", ["Crémation"]], ["sarreAutre", "sarre", "creh", "11h", ["Crémation"]], ["place", "sarre", "creh", "12h", ["Crémation"]], ["urne", "urne", "h", "15h", ["Inhumation d'urne"]]];
/* choix de l'agence : l'heure du cimetière ne s'imprime pas sur la fiche ; ni la crémation quand le défunt revient d'abord à Behren (c'est la fiche de transfert) */
const PASSURPAPIER = ["suite inh inh", "avold i01 crH"];
/* situation, fiche commencée, l'étape corrigée ailleurs ensuite (type, jour, heure, ce que dit le dossier) */
const VIEILLE = [["suite", "meb", "Mise en bière", 0, 16, { MEBHeure: "16h", FamilleArrive: "16h30" }], ["suite", "inh", "Inhumation", 2, 15, { InhumLe: jj(2), InhumA: "15h00" }], ["avold", "i01", "Crémation", 3, 15, { CremaLe: jj(3), Notes: "Transfert Saint-Avold : " + jj(3) + " 12h20\nRecueil de la famille : Oui" }],
  ["avold", "i02", "Crémation", 3, 15, { CremaLe: jj(3), Notes: "Transfert Saint-Avold : " + jj(3) + " 12h20\nRecueil de la famille : Oui" }], ["sarreAutre", "i02", "Crémation", 5, 11, { CremaLe: jj(5), CremaA: "11h00" }], ["place", "sarre", "Crémation", 3, 12, { CremaLe: jj(3), CremaA: "12h00" }]];

/* ---------- ce que disent le Planning et le dossier, étape par étape ---------- */
const h2 = s => { const m = /(\d{1,2})\s*[h:]\s*(\d{2})?/i.exec(String(s || "")); return m ? +m[1] + "h" + (m[2] || "00") : ""; };
function dit(e) { const o = {}, met = (k, ou, v) => { (o[k] = o[k] || {})[ou] = v; }, I = e.info, N = String(I.Notes || "");
  for (const l of e.plan) { const d = new Date(l.Quand), c = l.TypeInter === "Crémation", R = String(l.Remarques || ""); met(l.TypeInter, "planning", p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear() + " " + (d.getHours() || d.getMinutes() ? d.getHours() + "h" + p2(d.getMinutes()) : ""));
    const t = c && /(?:sur place avant|Départ)\s+(\d{1,2}\s*h\s*\d{0,2})/.exec(R), f = /famille présente à\s+(\d{1,2}\s*h\s*\d{0,2})/.exec(R); if (t) met("Transfert", "remarque", h2(t[1])); if (f) met("Famille", "remarque", h2(f[1])); }
  const dos = (k, j, h) => { if (I[j]) met(k, "dossier", I[j] + " " + h2(I[h])); };
  dos("Mise en bière", "MEBDate", "MEBHeure"); dos("Cérémonie", "CeremonieLe", "CeremonieA"); dos("Inhumation", "InhumLe", "InhumA"); dos("Crémation", "CremaLe", "CremaA"); if (I.FamilleArrive) met("Famille", "dossier", h2(I.FamilleArrive));
  const t = /Transfert Saint-Avold : (\S+) (\S+)|Départ pour le crématorium : transfert,(?: le (\S+),)?(?: départ (\d+h\d*))?/.exec(N); if (t) met("Transfert", "dossier", ((t[1] || t[3] || "") + " " + h2(t[2] || t[4])).trim());
  return o; }
const bouge = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
/* sur le papier : « 15 h » ou « 11 h 30 », « mardi 19 janvier » */
const surLaFeuille = v => { const j = /^(\d+)\/(\d+)/.exec(v); if (j) return new RegExp("(^|\\D)" + +j[1] + "(er)? " + ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][j[2] - 1], "i"); const [h, m] = h2(v).split("h"); return new RegExp("(^|\\D)" + h + "\\s*h" + (m === "00" ? "(\\s*00)?(?!\\s*\\d)" : "\\s*" + m), "i"); };
const montre = (k, a, b) => k + " " + JSON.stringify(a[k]) + " → " + JSON.stringify(b[k]);
/* les deux disent pareil (« à la suite » n'a pas d'heure écrite dans le dossier : le jour suffit) */
const pareil = o => ["Mise en bière", "Cérémonie", "Inhumation", "Crémation", "Transfert"].filter(k => o[k] && o[k].planning && o[k].dossier && o[k].dossier.trim() !== o[k].planning.trim() && o[k].dossier.trim() !== o[k].planning.trim().split(" ")[0]);

(async () => {
  const b = await chromium.launch(), fautes = [], file = [];
  const poste = async () => { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: "Europe/Paris", locale: "fr-FR" });
    await c.route("**/*", r => { const u = new URL(r.request().url()); if (u.hostname !== "pf-burkhard.github.io") return r.abort();
      let p = decodeURIComponent(u.pathname.replace(/^\/pf-burkhard-outils/, "")); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 200, contentType: "text/html", body: "" }); });
    const pg = await c.newPage(); pg.err = []; pg.on("pageerror", e => pg.err.push(e.message)); return pg; };
  const poser = async (pg, e) => { await pg.goto(HOTE + "vide/"); await pg.evaluate(([e, nom]) => { sessionStorage.setItem("pfb_qui_vu", "1"); localStorage.setItem("pfb_par", "Camille"); sessionStorage.setItem("pfb_demo_defunt", JSON.stringify({ dos: { id: 7, Defunt: nom, DateDeces: "2026-12-01", TypeObseques: e.info.Obseques, FamilleTel: "06 00 00 00 00" }, info: e.info, plan: e.plan })); }, [e, NOM]); };
  const ouvrir = async (pg, e, m) => { await poser(pg, e); await pg.goto(HOTE + "missions/?demo#defunt=" + encodeURIComponent(NOM) + "&fiche=" + m, { waitUntil: "load" }); await pg.waitForSelector("#fr", { timeout: 8000 });
    const fr = await (await pg.$("#fr")).contentFrame(); await fr.waitForFunction(() => typeof FD !== "undefined" && FD && FD.n && document.getElementById("fPrint") && document.getElementById("out").innerText.length > 50, null, { timeout: 8000 });
    /* le rendez-vous au dépôt n'existe que sur la fiche : on le tape comme l'équipe. Le reste des réponses ne parle pas de dates */
    await fr.evaluate(() => { for (const k of ["rdv", "emb", "sc", "ten", "reg", "dons", "rb", "tr", "tel", "hd"]) if (["rdv", "hd"].includes(k) ? !String(FD[k] || "").trim() && !(k === "hd" && FM !== "i02") : !String(FD[k] || "").trim()) FD[k] = { rdv: "8 h 00", hd: "", emb: "Aucun", sc: "Scellés funéraires", tel: "06 00 00 00 00" }[k] ?? "Non"; FD._rnote = FD._rnote2 = 1; garder(); }); return fr; };
  const etat = pg => pg.evaluate(nom => ({ plan: PLAN.filter(p => p.Title === nom && p.Statut !== "Annulé").map(p => ({ ...p })), info: { ...DEF.info } }), NOM).then(dit);
  const enregistrer = async (pg, fr) => { await pg.evaluate(() => { window.__fait = 0; if (window.PFNAV) PFNAV.fait = () => { window.__fait = 1; }; }); await fr.evaluate(() => window.parent.postMessage({ t: "pfb_fiche_valider", m: FM, fiche: MODELES[FM].nom, d: FD, va: "" }, location.origin)); await pg.waitForFunction(() => window.__fait || /⚠️/.test(document.getElementById("etat").innerText), null, { timeout: 6000 }); };
  const imprimer = async (pg, fr) => { await pg.evaluate(() => { document.getElementById("etat").innerHTML = ""; }); const non = await fr.evaluate(() => { window.print = () => {}; document.getElementById("fPrint").onclick(); const m = document.getElementById("fMsg").innerText; return /Il manque/.test(m) ? m : ""; }); if (non) throw new Error("la fiche refuse de s'imprimer : " + non.split("\n")[0]); await pg.waitForFunction(() => /Au Planning et au dossier|⚠️/.test(document.getElementById("etat").innerText), null, { timeout: 6000 }); };
  const jouer = (quoi, f) => file.push(async pg => { pg.err.length = 0; let err = []; try { err = await f(pg) || []; } catch (e) { err = [String(e.message).split("\n")[0]]; } err = err.concat(pg.err.map(e => "erreur de la page : " + e)); console.log((err.length ? "❌ " : "✅ ") + quoi + (err.length ? " : " + err.join(" | ") : "")); if (err.length) fautes.push(quoi); });

  /* 1. rien touché : rien ne bouge */
  for (const c in FICHES) for (const m of FICHES[c]) jouer(CAS[c].nom + " · fiche " + m + ", enregistrée puis imprimée sans rien toucher", async pg => { const fr = await ouvrir(pg, CAS[c], m), a = dit(CAS[c]), err = [];
    await enregistrer(pg, fr); let d = await etat(pg); bouge(a, d).forEach(k => err.push("à l'enregistrement, " + montre(k, a, d))); await imprimer(pg, fr); d = await etat(pg); bouge(a, d).forEach(k => err.push("à l'impression, " + montre(k, a, d))); return err; });
  /* 2. une case changée : cette étape et ce qui la suit, rien d'autre */
  for (const [c, m, k, v, droit] of CHANGE) jouer(CAS[c].nom + " · fiche " + m + ", " + k + " → " + v, async pg => { const fr = await ouvrir(pg, CAS[c], m), a = dit(CAS[c]), err = [];
    await fr.evaluate(k => { const q = specs().find(x => x.k === k); if (q) revoir(q.s); }, k); const I = fr.locator('[data-i="' + k + '"]').first(); await I.click({ timeout: 3000 }); await I.fill(v); await I.press("Tab"); await pg.waitForTimeout(120);
    const vu = await fr.evaluate(() => document.getElementById("out").innerText.replace(/\s+/g, " ")), feuille = surLaFeuille(v).test(vu); if (!feuille && !PASSURPAPIER.includes(c + " " + m + " " + k)) err.push("la feuille ne montre pas « " + v + " »");
    await imprimer(pg, fr); const d = await etat(pg), B = bouge(a, d); B.filter(x => !droit.includes(x)).forEach(x => err.push("bouge aussi : " + montre(x, a, d))); if (!B.includes(droit[0])) err.push(droit[0] + " n'a pas bougé : " + JSON.stringify(d[droit[0]])); pareil(d).forEach(x => err.push("le Planning et le dossier ne disent pas pareil : " + x + " " + JSON.stringify(d[x]))); return err; });
  /* 3. la fiche commencée avant la correction */
  for (const [c, m, type, n, h, dos] of VIEILLE) jouer(CAS[c].nom + " · fiche " + m + " commencée, puis « " + type.toLowerCase() + " » corrigée ailleurs", async pg => { const e = JSON.parse(JSON.stringify(CAS[c])); let fr = await ouvrir(pg, e, m); await fr.evaluate(() => { FD.note = "Sonner chez la voisine"; FD._rnote = 0; garder(); });
    Object.assign(e.info, dos); const l = e.plan.find(x => x.TypeInter === type); l.Quand = le(n, h).toISOString(); if (/Transfert Saint-Avold/.test(dos.Notes || "")) l.Remarques = "👪 Recueil famille · Transfert de Behren, sur place avant 12h20";
    fr = await ouvrir(pg, e, m); const a = dit(e), err = [], note = await fr.evaluate(() => FD.note); if (note !== "Sonner chez la voisine") err.push("ce qui avait été tapé est perdu");
    await imprimer(pg, fr); const d = await etat(pg); bouge(a, d).forEach(k => err.push("l'ancienne date revient, " + montre(k, a, d))); return err; });

  /* 4. deux défunts sur la même feuille : les deux sont dessus, et la date de l'un ne part jamais chez l'autre */
  for (const v of ["", "11h"]) jouer("deux crémations le même jour, une seule feuille" + (v ? ", creh → " + v : ", rien touché"), async pg => { const e = JSON.parse(JSON.stringify(CAS.sarreAutre)), AUTRE = "Alix EXEMPLE", sien = L("Crémation", le(4, 14), SAR, { Title: AUTRE, Accompagnant: "Alex" }); e.plan.push(L("Transfert", le(2, 15), SAR, { Title: AUTRE }), sien);
    const fr = await ouvrir(pg, e, "sarre"), a = dit(CAS.sarreAutre), err = []; if (v) { await fr.evaluate(() => revoir(specs().find(x => x.k === "creh").s)); const I = fr.locator('[data-i="creh"]').first(); await I.click({ timeout: 3000 }); await I.fill(v); await I.press("Tab"); }
    for (let k = 0; k < 8 && !await fr.locator('[data-ens="1"]').isVisible(); k++) { if (await fr.locator("#fPrint").isVisible()) break; for (const q of await fr.locator("#qz .qQ").evaluateAll(T => T.filter(x => !x.querySelector("[aria-pressed=true]")).map(x => x.dataset.q))) { const b = fr.locator('#qz [data-q="' + q + '"] .qBs button').first(); if (await b.count()) await b.click({ timeout: 3000 }); } await fr.locator("#qS").click({ timeout: 3000 }); await pg.waitForTimeout(120); }
    if (!await fr.locator('[data-ens="1"]').isVisible()) return ["la feuille commune n'est pas proposée"]; await fr.locator('[data-ens="1"]').click({ timeout: 3000 }); const vu = await fr.evaluate(() => document.getElementById("out").innerText.replace(/\s+/g, " ")); for (const x of [NOM, AUTRE]) if (!vu.includes(x)) err.push("la feuille ne montre pas " + x); for (const x of [v || "10h", "14h"]) if (!surLaFeuille(x).test(vu)) err.push("la feuille ne montre pas « " + x + " »");
    await imprimer(pg, fr); const d = await etat(pg), B = bouge(a, d); B.filter(x => !v || x !== "Crémation").forEach(x => err.push("bouge aussi : " + montre(x, a, d))); if (v && !B.includes("Crémation")) err.push("Crémation n'a pas bougé");
    const lui = await pg.evaluate(n => PLAN.filter(p => p.Title === n && p.TypeInter === "Crémation").map(p => [p.Quand, p.Lieu, p.Accompagnant]), AUTRE); if (JSON.stringify(lui) !== JSON.stringify([[sien.Quand, sien.Lieu, "Alex"]])) err.push("l'autre défunt a bougé : " + JSON.stringify(lui)); return err; });

  await Promise.all(Array.from({ length: 4 }, async () => { let pg = await poste(); for (let f; (f = file.shift());) { await f(pg); await pg.evaluate(() => localStorage.clear()).catch(() => {}); } }));
  await b.close();
  if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); }
  console.log("\nTout est vert.");
})();
