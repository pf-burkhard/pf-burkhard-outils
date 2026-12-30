/* Contrôle des messages de panne (29/12/2026). Une panne se dit en mots simples, sur toutes les pages : jamais « 503 {"error"… », un texte anglais
   ou un mot de développeur. La règle est unique : PFLU.dire (lib/etat-lecture.js).
   1) chaque forme d'erreur que l'appli sait produire donne une phrase simple ; une phrase déjà en français passe telle quelle ;
   2) aucune page, aucun fichier commun n'affiche une erreur brute ; 3) chaque page charge la règle avant de s'en servir.
   À lancer depuis la racine du dépôt : node controle/messages.js */
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path");
let rate = 0, n = 0;
const ok = (b, t) => { n++; if (!b) { rate++; console.log("❌ " + t); } };

/* ---------- 1. la phrase ---------- */
const W = { PFEQUIPE: { est: () => false } }, nav = { onLine: true };
W.window = W; W.navigator = nav; W.document = { getElementById: () => null }; W.location = { search: "?demo" }; W.localStorage = { length: 0 };
W.setTimeout = () => 0; W.URLSearchParams = URLSearchParams;
vm.createContext(W); vm.runInContext(fs.readFileSync("lib/etat-lecture.js", "utf8"), W);
const dire = W.PFLU.dire, E = (m, x) => Object.assign(new Error(m), x || {});
const NONMS = "Microsoft ne répond pas, réessayez", CO = "la connexion a expiré, rechargez la page";
const CAS = [
  ["503", NONMS], ['503 {"error":{"code":"serviceNotAvailable","message":"The service is temporarily unavailable."}}', NONMS], ["429 Too Many Requests", NONMS],
  ["Microsoft 503", NONMS], ["OneDrive 500", NONMS], ["Excel 504", NONMS], ["Graph 502 {\"error\":{}}", NONMS], ["Journal 503", NONMS], ["journal 503", NONMS], ["lecture 503", NONMS],
  ["Dossiers 503", NONMS], ["Envoi 503", NONMS], ["Cache appli 503", NONMS], ["PDF 500", NONMS], ["HTTP 503", NONMS], ["pièce jointe 503", NONMS], ["scan illisible (503)", NONMS],
  ["« Certificat » n'a pas pu être lu (503)", NONMS], ["", NONMS], ["attente", NONMS], [E("signal timed out", { name: "TimeoutError" }), NONMS], [E("The operation was aborted.", { name: "AbortError" }), NONMS],
  [E("Failed to fetch", { name: "TypeError" }), "pas de connexion, réessayez"], ["Load failed", "pas de connexion, réessayez"], ["NetworkError when attempting to fetch resource.", "pas de connexion, réessayez"],
  ["401 {\"error\":{\"code\":\"InvalidAuthenticationToken\"}}", CO], [E("AADSTS50058: A silent sign-in request was sent", { errorCode: "login_required" }), CO], [E("x", { errorCode: "interaction_required" }), CO], ["jeton : no_tokens_found", CO],
  [E("User cancelled the flow.", { errorCode: "user_cancelled" }), "la fenêtre Microsoft s'est fermée, réessayez"], [E("Error opening popup window", { errorCode: "popup_window_error" }), "la fenêtre Microsoft est bloquée, autorisez-la puis réessayez"],
  ["pas connecté", "ce poste n'est pas connecté à Microsoft, rechargez la page"], ["poste non connecté", "ce poste n'est pas connecté à Microsoft, rechargez la page"], ["msal", "ce poste n'est pas connecté à Microsoft, rechargez la page"],
  ["403 {\"error\":{\"code\":\"accessDenied\"}}", "ce compte n'y a pas accès, passez sur contact@"], ["OneDrive 404", "introuvable, peut-être supprimé ou déplacé"],
  ["412", "quelqu'un vient de le modifier, rechargez la page"], [E("x", { status: 412 }), "quelqu'un vient de le modifier, rechargez la page"], ["Excel 423", "le fichier est ouvert ailleurs, fermez-le puis réessayez"],
  ["400 {\"error\":{\"code\":\"invalidRequest\"}}", "Microsoft l'a refusé, rechargez la page puis réessayez"],
  [E("Cannot read properties of undefined (reading 'fields')", { name: "TypeError" }), "un souci dans la page, rechargez-la"], [E("x is not a function", { name: "TypeError" }), "un souci dans la page, rechargez-la"], ["undefined is not an object", "un souci dans la page, rechargez-la"],
  [E("attente", { attente: true }), "cet ordinateur n'est pas relié à contact@, ce sera noté dès qu'il le sera"],
  /* déjà en français : rien ne change, et « réessayez » n'est jamais écrit deux fois */
  ["fichier illisible", "fichier illisible"], ["Quelqu'un écrivait en même temps : réessayez.", "Quelqu'un écrivait en même temps, réessayez"], ["colonnes du tableau des urnes introuvables", "colonnes du tableau des urnes introuvables"],
  ["Essai sans adresse @pf-burkhard.fr : rien n'est parti", "Essai sans adresse @pf-burkhard.fr : rien n'est parti"]];
/* une phrase préparée par la page passe en entier, sans être coupée */
const LONG = "Cérémonie : le Planning vient de changer (jeudi 7 à 10 h, lieu : église Saint-Remi de Forbach, porteurs : Alix, Louis, Sacha et Rose). Vérifiez, puis recommencez si besoin";
ok(dire(E("409", { dit: LONG + "." })) === LONG && dire(E("409", { dit: LONG + "." }), 1) === LONG, "une phrase préparée par la page est coupée : « " + dire(E("409", { dit: LONG + "." })) + " »");
CAS.forEach(([e, v]) => { const r = dire(e); ok(r === v, "« " + String(e && e.message !== undefined ? e.message : e).slice(0, 60) + " » → « " + r + " », attendu « " + v + " »");
  ok(!/\d{3}|[{}]|_|\b(the|error|undefined)\b/i.test(r), "il reste un code dans « " + r + " »"); });
/* dire(e,1) : seulement ce qui se passe. Un mail déjà parti ne doit jamais être suivi de « réessayez ». */
CAS.forEach(([e]) => { const r = dire(e, 1); ok(r && !/réessayez|rechargez/i.test(r), "dire(e,1) dit encore quoi faire : « " + r + " »"); });
/* un mail : pas parti (sûr) ou coupé pendant l'envoi (on ne sait pas : regarder avant de renvoyer) */
ok(W.PFLU.mail("503") === "Le mail n'est pas parti : " + NONMS + ".", "mail refusé : « " + W.PFLU.mail("503") + " »");
const CP = W.PFLU.mail(E("Failed to fetch", { name: "TypeError", doute: true })); ok(/Éléments envoyés/.test(CP) && !/pas parti|réessayez/.test(CP), "mail coupé pendant l'envoi : « " + CP + " »");
["lib/confirmation.js", "info-dossier/index.html"].forEach(f => ok(/doute\s*=\s*true/.test(fs.readFileSync(f, "utf8")), f + " : un envoi coupé n'est plus signalé"));
nav.onLine = false; ok(dire("503") === "pas de connexion, réessayez", "hors connexion : « " + dire("503") + " »"); nav.onLine = true;

/* ---------- 2. plus aucune erreur brute à l'écran ---------- */
const F = fs.readdirSync(".").filter(f => f.endsWith(".html"))
  .concat(fs.readdirSync(".", { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(d.name, "index.html"))).map(d => path.join(d.name, "index.html")))
  .concat(fs.readdirSync("lib").filter(f => f.endsWith(".js")).map(f => "lib/" + f));
/* « texte » + e.message, ${e.message}, esc(e.message), toast(e.message), = e.message : ce qui finit à l'écran. Les tests (/connect/.test(e.message)), console et throw ne comptent pas. */
const V = "(?:e|x|y|er|err|ex|x2|rate|mal|\\w+(?:\\[\\w+\\])?\\.reason)", M = "(?:String\\(|S\\(|esc\\(|e\\(|\\()*" + V + "(?:\\s*&&\\s*" + V + ")?\\.(?:message|errorCode)\\b";
const BRUT = new RegExp("[\"'`]\\s*\\+\\s*" + M + "|\\$\\{\\s*" + M + "|\\b(?:toast|dire|alert|say|bravo|erreur|dessiner|esc)\\(\\s*" + M + "|\\b(?:textContent|innerHTML|QERR|ERR|err|ko|mailKo|\\w*MSG)\\s*=\\s*" + M + "|\\+\\s*c\\.slice\\(0", "g");
const PERMIS = [
  ["necro/index.html", /throw new Error\("jeton : "\+e\.message/],  // relancée, puis dite par PFLU.dire
  ["lib/avis-fond.js", /new Error\("moteur du fond neutre : "/],    // pour la console : la page garde le fond d'origine
  ["lib/connus.js", /Effacement accepté par Microsoft/],            // outil de contrôle, réservé à une personne
  ["lib/demain-pret.js", /err\.bouge\?/],                           // sa propre phrase, déjà en français
  ["lib/equipe.js", /Code à transmettre/]];                         // voulu : le code à donner à l'informaticien
F.forEach(f => { const s = fs.readFileSync(f, "utf8"); let m; BRUT.lastIndex = 0;
  if (f === "lib/etat-lecture.js") return;
  while ((m = BRUT.exec(s))) { const av = s.slice(Math.max(0, m.index - 70), m.index), ap = s.slice(m.index + m[0].length, m.index + m[0].length + 20), a = av + m[0] + ap;
    if (/^\s*===?/.test(ap) || /\.test\([^;]*$/.test(av)) continue;   // comparée ou cherchée, pas affichée
    if (PERMIS.some(p => p[0] === f.replace(/\\/g, "/") && p[1].test(a))) continue;
    ok(false, f + ":" + (s.slice(0, m.index).split("\n").length) + " montre une erreur brute : …" + a.replace(/\n/g, "⏎") + "…"); }
  n++; });

/* ---------- 3. la règle est chargée ---------- */
F.filter(f => f.endsWith(".html")).forEach(f => { const s = fs.readFileSync(f, "utf8"), u = s.search(/PFLU\.dire\(/), c = s.search(/<script src="(?:\.\.\/)?lib\/etat-lecture\.js"/);
  if (u >= 0) ok(c >= 0, f + " se sert de la phrase simple sans charger lib/etat-lecture.js"); });

console.log(rate ? rate + " à corriger sur " + n + "." : "✅ " + n + " vérifications : une panne se dit en mots simples partout.");
process.exit(rate ? 1 : 0);
