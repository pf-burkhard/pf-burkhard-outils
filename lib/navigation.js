/* 20/12/2026 — RÈGLE DE NAVIGATION UNIQUE (validée par l'agence le 20/12 à 22 h 51, registre §11), la même sur tous les écrans :
   - en bas de chaque formulaire, les 3 mêmes boutons, dans le même ordre : Annuler · Enregistrer · Envoyer (bleu) ;
     sans envoi (retours de mission, encaissements, scans) : Annuler · Enregistrer ;
   - Enregistrer marche toujours, même si la fiche est incomplète ; seul Envoyer est gris avec « Il manque : … » ;
   - Annuler → « Jeter ce brouillon ? » → Oui : effacé, retour au profil du défunt (ce qui est déjà envoyé ne bouge pas) ;
   - après Enregistrer ou Envoyer : « ✅ C'est enregistré » ou « ✅ C'est fait » un instant, puis le profil du défunt (sans défunt : l'accueil) ;
   - on quitte sans cliquer : rien n'est perdu, aucune fenêtre ; au retour « Brouillon gardé ».
   21/12/2026, 23 h 06 — LES 3 RÈGLES DE RETOUR (carte de l'agence « Oui, les 3 règles », registre §11) :
   1) l'appli se souvient d'où l'on vient : un seul « ‹ », avec le nom du lieu, et ce lieu comme on l'avait laissé (voir « LES LIEUX ») ;
   2) « ✅ C'est fait » ramène au point de départ, seul, en moins de 2 secondes (29/12, avant : 5) ; propose « Fiche suivante » s'il y en a une.
      Parti de la page du défunt, ou sans point de départ connu : sa page ;
   23/12/2026 (l'agence : « on met qu'il l'a fait, j'aimerais qu'il revienne sur le menu de base pour continuer les tâches ») — LA TÂCHE EN COURS :
      ouverte depuis « À faire aujourd'hui » (accueil) ou la page À faire, elle y ramène dès que « ✅ C'est fait » s'affiche, même quand on
      l'a cochée sur la page du défunt, au Planning ou dans les Suivis (avant : on y restait). « Rester ici » garde la page. Voir « LA TÂCHE ».
   3) une page terminée ne se rouvre plus avec le retour du navigateur ou le glissé du doigt.
   29/12/2026 (l'agence : « limiter les clics, limiter les boutons ») : `simple:true`, un bouton qui ne peut rien faire ne se montre pas.
      Il manque une réponse : pas d'« Envoyer » gris, la ligne « Il manque 2 réponses › » y mène. Rien à enregistrer (`vide`) : pas de barre.
      `un:true` : quand envoyer fait déjà tout ce que fait Enregistrer (Info de dossier), un seul bouton, celui qui sert maintenant.
      La Nécro garde ses 3 boutons (on y a ses habitudes).
   La page garde son propre travail (ce qu'elle enregistre, ce qu'elle envoie) : ce fichier ne fait que la barre, les messages et le retour.

   PFNAV.barre({
     annuler: async () => {…}            effacer le brouillon de la page (appelé après le « Oui, jeter ») ; absent = pas de bouton
     enregistrer: async () => true|false  true = c'est fait (la barre affiche « C'est fait » et ramène au profil)
     envoyer: { texte:"Envoyer à JS Gravure", faire: async () => true|false, manque: () => ["Monsieur ou Madame", …],
                montrer: (premier) => {…} (aller à ce qui manque), principal: () => true|false (bleu plein ou clair) }
     defunt: () => "Prénom NOM", id: () => 12 (dossier), retour: () => url (sinon profil du défunt ou accueil)
   })  → { maj(), dire(texte, genre) }
   PFNAV.lieu.retour() → {nom, …} ou null · PFNAV.lieu.aller() · <a data-pfret> = le « ‹ »
   window.PFLIEU = {etat:()=>objet, poser:objet=>{…}, nom:()=>"Gravures", suite:()=>[{nom,url}]}  (page qui retrouve son état)
   PFNAV.fait(url, texte, action, titre, mot, reste) · PFNAV.jeter() → Promise<bool> · PFNAV.profil(nom, id) · PFNAV.accueil() · PFNAV.garde(texte) */
(function () {
  "use strict";
  if (window.PFNAV) return;
  var Q = (function () { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(""); } })();
  var racine = (function () {
    var s = document.querySelector('script[src*="lib/navigation.js"]') || document.querySelector('script[src*="lib/style.js"]');
    return s ? s.src.replace(/lib\/(navigation|style)\.js.*$/, "") : "./";
  })();
  function suite() { var q = []; if (Q.has("demo")) q.push("demo=1"); if (Q.has("test")) q.push("test=" + encodeURIComponent(Q.get("test") || "")); return q.length ? "?" + q.join("&") : ""; }
  function hashDefunt() { try { var h = new URLSearchParams(location.hash.slice(1)); return { nom: (h.get("defunt") || "").trim(), id: +(h.get("id") || 0) || 0 }; } catch (e) { return { nom: "", id: 0 }; } }
  function meme(a, b) { var k = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").sort().join(" "); }; return !!k(a) && k(a) === k(b); }
  function profil(nom, id) { nom = String(nom || "").trim(); if (!nom) return accueil(); return sansNom(racine + "dossier.html" + suite() + "#defunt=" + encodeURIComponent(nom) + (id ? "&id=" + id : "")); }
  function accueil() { return racine + suite(); }
  function sansNom(u) { return window.PFDOSNUM ? PFDOSNUM.adresse(u) : u; }   /* 29/12/2026 : jamais le nom d'un défunt dans l'adresse (lib/reprise.js) */
  var cleN = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim().split(" ").filter(Boolean).sort().join(" "); };
  var FIN = [], SUR_POSTE = "";   /* 29/12/2026 (contrôle) : Enregistrer pendant que OneDrive ne répond pas disait « C'est enregistré » et effaçait le brouillon du poste : tout était perdu. Il reste, et c'est dit. */
  /* les échanges avec Microsoft encore en route : on ne quitte pas la page tout seul avant (23/12) */
  var EN_ROUTE = 0;
  if (window.fetch) (function (f) { window.fetch = function (u) { var g = /graph\.microsoft\.com/.test(String(u && u.url || u)), p = f.apply(this, arguments); if (!g) return p;
    EN_ROUTE++; var fin = function () { setTimeout(function () { EN_ROUTE--; }, 150); }; p.then(fin, fin); return p; }; })(window.fetch);
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var CSS = ""
    + "#pfNav{position:fixed;left:0;right:0;bottom:0;z-index:9980;background:rgba(255,255,255,.94);-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);border-top:1px solid #e5e5ea;padding:12px max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));font:16px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f}"
    + "#pfNav .in{max-width:1120px;margin:0 auto;display:flex;align-items:center;gap:12px}"
    + "#pfNav .st{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}"
    + "#pfNav .e{color:#6e6e73;font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#pfNav .e.ok{color:#1a7f37}#pfNav .e.lo{color:#b25000}"
    + "#pfNav .m{color:#b25000;font-weight:600;font-size:15px}#pfNav .m:empty{display:none}"
    + "#pfNav .bs{display:flex;gap:10px;align-items:center}#pfNav .ct{display:none}"
    + "#pfNav button{min-height:50px;border-radius:14px;padding:0 22px;font:600 17px -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;cursor:pointer;white-space:nowrap;transition:transform .08s}"
    + "#pfNav button:active{transform:scale(.97)}"
    + "#pfNav .an{border:0;background:none;color:#6e6e73;padding:0 12px}"
    + "#pfNav .en{border:1.5px solid #0071e3;background:#fff;color:#0071e3}"
    + "#pfNav .ev{border:0;background:#0071e3;color:#fff}#pfNav .ev.clair{background:#e8f1fd;color:#0071e3}"
    + "#pfNav .ev.off{background:#e5e5ea;color:#8e8e93;cursor:default}"
    + "#pfNav[hidden],#pfNav button[hidden]{display:none!important}#pfNav .en.plein{background:#0071e3;color:#fff}"
    + "#pfNav .mq{min-height:44px;padding:0;border:0;background:none;color:#b25000;font-size:15px;max-width:100%;overflow:hidden;text-overflow:ellipsis}"
    + "#pfNav button[aria-busy=true]{opacity:.6;cursor:progress}"
    + "body.pfNavOn{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}"
    + "body.pfNavOn #pfSv{display:none!important}"
    + "body.pfNavOn:has(.pfdHome) #pfRetour,body.pfNavOn:has(#pfdBan) #pfRetour{display:none!important}body.pfNavOn #pfRetour{bottom:calc(100px + env(safe-area-inset-bottom))!important}"
    + "@media (max-width:700px){#pfNav{padding-top:10px}#pfNav .in{flex-direction:column;align-items:stretch;gap:8px}#pfNav .st{text-align:center}#pfNav .e{font-size:14px}#pfNav .bs{gap:8px}#pfNav .en,#pfNav .ev{flex:1;min-width:0;padding:0 10px}#pfNav .lg{display:none}#pfNav .ct{display:inline}#pfNav .m span:only-child{display:inline}#pfNav .an{padding:0 8px}body.pfNavOn{padding-bottom:calc(140px + env(safe-area-inset-bottom))!important}}"
    + "@media (max-width:700px){#pfNav.sm .st .e:not(.lo){display:none}#pfNav.sm:has(.mq) .in{flex-direction:row;align-items:center}#pfNav.sm:has(.mq) .bs{display:contents}#pfNav.sm:has(.mq) .st{order:1;flex:0 0 auto}#pfNav.sm .en{order:2}#pfNav.sm .ev{order:3}#pfNav.sm .mq{white-space:nowrap}#pfNav.sm .st:has(.m:empty):not(:has(.e.lo)){display:none}body.pfNavOn:has(#pfNav.sm){padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}}"
    + "@media print{#pfNav,#pfFait,#pfJet,#pfGarde{display:none!important}body.pfNavOn{padding-bottom:0!important}}"
    + "#pfFait{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(245,245,247,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:pfIn .18s ease-out}"
    + "#pfFait .c{background:#fff;border-radius:24px;box-shadow:0 18px 60px rgba(0,0,0,.16);padding:30px 40px;text-align:center;max-width:88vw;font:600 17px/1.4 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#6e6e73}"
    + "#pfFait .c b{display:block;font-size:30px;color:#1a7f37;margin-bottom:6px}"
    + "#pfFait .bs{display:flex;flex-direction:column;gap:10px;margin-top:18px}#pfFait .bs a{display:flex!important;align-items:center;justify-content:center;min-height:50px;padding:0 18px!important;line-height:1.2!important;border-radius:14px!important;text-decoration:none;font-size:17px!important;font-weight:600}#pfFait .ac{background:#0071e3;color:#fff}#pfFait .rt{color:#0071e3;border:1.5px solid #0071e3}"
    + "#pfFait .c.gd{width:460px;max-width:90vw;box-sizing:border-box;padding:30px 28px 24px}#pfFait .gd .bs a{min-height:60px;font-size:20px!important;text-align:center}#pfFait .gd .bs a.nt{min-height:52px;font-size:18px!important;color:#0071e3;background:#fff}"
    + "#pfFait .au{position:relative;overflow:hidden}#pfFait .au:focus{outline:3px solid rgba(0,113,227,.35)!important;outline-offset:2px}#pfFait .au span{position:relative}#pfFait .au.va::before{content:'';position:absolute;inset:0;background:rgba(255,255,255,.24);transform-origin:left;animation:pfJauge 4s linear both}@keyframes pfJauge{from{transform:scaleX(0)}to{transform:scaleX(1)}}"
    + "@media (prefers-reduced-motion:reduce){#pfFait .au.va::before{animation:none;transform:none;opacity:0}}"
    + "#pfJet{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.28);animation:pfIn .15s ease-out}"
    + "#pfJet .c{background:#fff;border-radius:22px;box-shadow:0 18px 60px rgba(0,0,0,.2);padding:26px 26px 20px;width:420px;max-width:90vw;font:16px/1.45 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f}"
    + "#pfJet h3{margin:0 0 6px;font-size:22px}#pfJet p{margin:0 0 18px;color:#6e6e73}#pfJet .bs{display:flex;gap:10px}"
    + "#pfJet button{flex:1;min-height:50px;border-radius:14px;font:600 17px -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;cursor:pointer}"
    + "#pfJet .no{border:1.5px solid #d2d2d7;background:#fff;color:#1d1d1f}#pfJet .oui{border:0;background:#d70015;color:#fff}"
    + "#pfGarde{position:fixed;left:50%;top:max(54px,calc(env(safe-area-inset-top) + 44px));transform:translateX(-50%);z-index:9985;background:#fff;border:1px solid #e5e5ea;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.12);padding:9px 18px;font:600 15px -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1a7f37;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;animation:pfIn .2s ease-out}"
    + "@keyframes pfIn{from{opacity:0}to{opacity:1}}";
  var stylePose = false;
  function style() { if (stylePose) return; stylePose = true; var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
  /* 29/12/2026 : « page d'Odette », « page d'Hélène », mais « page de Hans » (la même règle que lib/services.js) */
  function de(n) { n = String(n || "").trim(); return (/^([AEIOUÀÂÉÈÊËÎÏÔÖÛÜŒ]|Y[^AEIOUÀÂÉÈ]|H(?!ans|ara|ein|elm|orst|ard))/i.test(n) ? "d'" : "de ") + n; }
  function prets(fn) { if (document.body) fn(); else document.addEventListener("DOMContentLoaded", fn); }

  /* ---------- LES LIEUX (21/12/2026, règle 1) : d'où l'on vient ----------
     Une pile par onglet (sessionStorage : elle s'efface quand on ferme) : [Planning, page de X, …]. On y range un lieu quand on le quitte,
     avec son état (semaine, filtre, onglet, carte : window.PFLIEU de la page) et sa hauteur. L'accueil la vide : 🏠 est toujours là.
     Un formulaire n'est pas un lieu : on n'y revient que depuis une page de consultation (Mairie → Tous les scans → ‹ Mairie). */
  var LIEUX = { "": ["accueil", "Accueil"], "planning/": ["planning", "Planning"], "afaire/": ["afaire", "Appels"], "suivi/": ["suivi", "Suivis"], "scans.html": ["scans", "Scans"],
    "annuaire/": ["annuaire", "Annuaire"], "stats/": ["stats", "Statistiques"], "encaissements/": ["encaissements", "Encaissements"], "stock.html": ["stock", "Stock"], "mails.html": ["mails", "Mails"], "vue.html": ["vue", "Vue d'ensemble"] };
  var FORMS = { "info-dossier/": "Info de dossier", "necro/": "Nécro et avis", "missions/": "Fiche de mission", "mairie.html": "Mairie", "commander.html": "Commander",
    "keskastel.html": "Keskastel", "porteurs.html": "Porteurs", "formulaires.html": "Bons" };
  var lieu = (function () {
    LIEUX["cercueils.html"] = ["cercueils", "Nos cercueils"];
    var P = "pfb_pile", RV = "pfb_revient", FI = "pfb_finis";
    var hors = false; try { hors = window.top !== window || /^msal/i.test(window.name || "")
      || !!sessionStorage.getItem("pfb_retour") && /[#&](code|error)=/.test(location.hash) && /[#&]state=/.test(location.hash); } catch (e) { hors = true; }   /* 28/12 : au téléphone, Microsoft répond sur necro/, qui renvoie aussitôt à la page de départ : ce passage n'est pas un lieu */
    var lire = function (k, d) { try { var v = JSON.parse(sessionStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
    var ecrire = function (k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    var base = (function () { try { return new URL(racine, location.href).pathname; } catch (e) { return "/"; } })();
    function rel(path) { return path.indexOf(base) === 0 ? path.slice(base.length).replace(/index\.html$/, "") : null; }
    /* cette adresse → {k: clé, nom, form, url sans les gestes à ne pas rejouer (récap ouvert, nouvelle mission…)} */
    function de(href) {
      var u; try { u = new URL(href, location.href); } catch (e) { return null; }
      var r = rel(u.pathname); if (r == null) return null;
      var h = new URLSearchParams(u.hash.slice(1)), n = (h.get("defunt") || "").trim();
      if (/=/.test(u.hash)) { ["mission", "fiche", "qui", "nouvelle", "nouveau", "pre", "recap", "rappel", "etape", "page"].forEach(function (x) { h.delete(x); }); u.hash = String(h) ? "#" + String(h).replace(/\+/g, "%20") : ""; }
      if (r === "dossier.html") return n ? { k: "profil:" + cleN(n), nom: n, url: u.href } : { k: "dossiers", nom: "Tous les dossiers", url: u.href };
      if (LIEUX[r]) return { k: LIEUX[r][0], nom: LIEUX[r][1], url: u.href };
      if (FORMS[r]) return { k: "f:" + r, nom: FORMS[r], url: u.href, form: 1, d: cleN(n) };
      return null;
    }
    var ICI = hors ? null : de(location.href), H0 = hashDefunt().nom, fini = false, sauter = false, Y = 0;
    function type() { try { return performance.getEntriesByType("navigation")[0].type; } catch (e) { return ""; } }
    function quitter() {
      if (!ICI || (ICI.form && fini)) return;
      if (sauter) { sauter = false; return; }
      var N = de(location.href); if (N && N.k === ICI.k) ICI = N;   // l'onglet choisi est dans l'adresse (Suivis)
      var L = lire(P, []), x = { k: ICI.k, nom: ICI.nom, url: ICI.url, form: ICI.form, y: Y };
      try { var E = window.PFLIEU; if (E) { if (E.etat) x.etat = E.etat(); if (E.nom) x.nom = E.nom() || x.nom; if (E.suite) x.suite = E.suite(); } } catch (e) { console.warn("lieu", e); }
      L = L.filter(function (l) { return l.k !== x.k; }); L.push(x); ecrire(P, L.slice(-10));
    }
    /* arrivée : on revient (par « ‹ », « C'est fait » ou le retour du navigateur) → état retrouvé ; on avance → la page s'ouvre comme d'habitude */
    function arriver(arriere) {
      if (!ICI) return;
      var rv = lire(RV, null), revient = !!(rv && rv.k === ICI.k && Date.now() - rv.t < 60000) || !!arriere; ecrire(RV, null);
      suivreTache();
      if (ICI.k === "accueil") { var chez = revient && lire(P, []).filter(function (l) { return l.k === "accueil"; })[0]; ecrire(P, []); if (chez) remettre(chez); return; }   // 29/12 : l'accueil aussi se retrouve au même endroit
      if (ICI.form) { var F = lire(FI, []), i = F.findIndex(function (f) { return f.k === ICI.k && f.d === ICI.d && Date.now() - f.t < 72e5; });
        if (i >= 0) { if (arriere) { var v = F[i]; ecrire(RV, { k: v.vk, t: Date.now() }); location.replace(sansNom(v.vers)); return; } F.splice(i, 1); ecrire(FI, F); } }   // terminée : elle ne se rouvre plus toute seule
      var L = lire(P, []), n = L.findIndex(function (l) { return l.k === ICI.k; }), moi = n >= 0 ? L[n] : null;
      if (n >= 0) { if (revient) L = L.slice(0, n); else L.splice(n, 1); }
      while (L.length && ((ICI.k === "dossiers" && /^profil:/.test(L[L.length - 1].k)) || (/^(dossiers|profil:)/.test(ICI.k) && L[L.length - 1].form))) L.pop();
      ecrire(P, L);
      if (moi && revient && !ICI.form) remettre(moi);
    }
    /* ---------- LA TÂCHE (23/12/2026) : ce qu'on a ouvert depuis « À faire » ----------
       {o: la liste d'où l'on part, k: la page ouverte, d: le défunt, t}. Elle vaut pour cette page, la page de ce défunt et les formulaires.
       Partir ailleurs (Suivis, un autre défunt…) ou revenir à la liste l'arrête : on retourne alors d'où l'on vient, comme avant. */
    var TA = "pfb_tache", FT = "pfb_faites", demo = Q.has("demo");
    function suivreTache() { var T = lire(TA, null); if (!T) return; if (!ICI.form && ICI.k !== T.k && !(T.d && ICI.k === "profil:" + T.d) || Date.now() - T.t > 72e5) ecrire(TA, null); }
    function ouvrirTache(a) { var x = de(a.href), l = a.closest(".fb > div, #petit"); if (!x || x.k === ICI.k) return;
      ecrire(TA, { o: ICI.k, k: x.k, d: x.d || (/^profil:/.test(x.k) ? x.k.slice(7) : cleN(new URLSearchParams(a.hash.slice(1)).get("defunt"))), t: Date.now(), l: l ? cleLigne(l) : "" }); }
    function tache() { var T = hors ? null : lire(TA, null), x = T && lire(P, []).filter(function (l) { return l.k === T.o; })[0]; if (!x) return null;
      return { k: x.k, url: x.url, suite: x.suite, nom: x.k === "accueil" ? "À faire aujourd'hui" : x.nom, tache: 1 }; }
    function finirTache(faite) { var T = lire(TA, null); if (!faite || !T) { ecrire(TA, null); return; } T.f = 1; ecrire(TA, T); if (T.l) ecrire(FT, lire(FT, []).concat(T.l).slice(-40)); }
    /* en exemples (?demo) rien n'est écrit : la ligne faite est cachée le temps de la visite. En vrai, la liste est relue : elle dit seule ce qui reste. */
    function cleLigne(l) { return l.id === "petit" ? "petit" : (l.parentNode.id || "") + "|" + (l.dataset.cle || l.dataset.k || l.dataset.id || (l.querySelector("b") || {}).textContent || ""); }
    function faite(l) { if (!demo || !l || !l.parentNode) return false; var F = lire(FT, []), f = F.length > 0 && F.indexOf(cleLigne(l)) >= 0; if (f) l.style.setProperty("display", "none", "important"); return f; }
    function remettre(x) {
      var n = 0, pose = !x.etat, stop = false, fin = function () { stop = true; };
      ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (e) { addEventListener(e, fin, { once: true, passive: true, capture: true }); });
      (function tour() {
        if (!pose && window.PFLIEU && PFLIEU.poser) { pose = true; try { PFLIEU.poser(x.etat); } catch (e) { console.warn("lieu", e); } }
        if (pose && !stop && x.y > 0) { var D = document.documentElement; if (D.scrollHeight - innerHeight >= x.y - 2) { scrollTo(0, x.y); if (Math.abs(scrollY - x.y) < 3 && n > 8) return; } }
        else if (pose) return;
        if (++n < 50) setTimeout(tour, 100);
      })();
    }
    function haut(forms) { var L = lire(P, []); for (var i = L.length - 1; i >= 0; i--) if ((forms || !L[i].form) && (!ICI || L[i].k !== ICI.k)) return L[i]; return null; }
    /* le point de départ d'un formulaire (jamais un autre formulaire) */
    function depart() { return hors ? null : haut(false); }
    /* le « ‹ » de cette page ; null = rien à côté de 🏠 */
    function retour() { if (hors || !ICI) return null; var x = haut(!ICI.form && !/^(dossiers|profil:)/.test(ICI.k)); return x && x.k !== "accueil" ? x : null; }
    function aller(x) { x = x || retour(); if (!x) return false; ecrire(RV, { k: x.k, t: Date.now() });
      var u; try { u = new URL(x.url); } catch (e) { return false; }
      if (u.origin !== location.origin) return false; partirVers(u.href); return true; }
    /* même page, seul le défunt change (fiche suivante) : le navigateur ne recharge pas tout seul */
    function partirVers(h) { var u = new URL(sansNom(h), location.href), pareil = u.href.split("#")[0] === location.href.split("#")[0] && u.hash; location.replace(u.href); if (pareil && !/^(dossiers|profil:)/.test(ICI && ICI.k)) location.reload(); }
    /* ce formulaire est terminé : on n'y revient plus par le retour du navigateur, il ne compte plus comme lieu */
    function finir(vers) { if (!ICI || !ICI.form) return; fini = true; var F = lire(FI, []).filter(function (f) { return !(f.k === ICI.k && f.d === ICI.d); });
      F.push({ k: ICI.k, d: ICI.d, t: Date.now(), vers: vers.url, vk: vers.k }); ecrire(FI, F.slice(-20)); }
    function estFini(u) { var x = de(u); return !!x && lire(FI, []).some(function (f) { return f.k === x.k && f.d === x.d; }); }
    /* la fiche suivante, seulement si le point de départ sait laquelle (Planning, À faire) */
    function suivante(x) { if (!ICI || !x || !x.suite) return null;
      return x.suite.filter(function (s) { var y = de(s.url); return y && y.k === ICI.k && y.d !== (ICI.d || cleN(H0)) && !estFini(s.url); })[0] || null; }
    if (!hors) {
      addEventListener("scroll", function () { Y = window.scrollY; }, { passive: true });
      addEventListener("pagehide", quitter);
      /* iPhone : le glissé du doigt remontre la liste telle qu'elle était ; une tâche vient d'être faite : on la relit */
      addEventListener("pageshow", function (e) { if (e.persisted && ICI && /^(accueil|afaire|vue)$/.test(ICI.k) && lire(TA, {}).f) { location.reload(); return; } if (e.persisted) { var a = Y; arriver(true); Y = a; } });
      /* même page, autre défunt (dossier.html#defunt=…) : c'est un autre lieu */
      addEventListener("hashchange", function () { var N = de(location.href); if (!N || !ICI || N.k === ICI.k) return; quitter(); ICI = N; H0 = hashDefunt().nom; Y = 0; arriver(false); try { document.dispatchEvent(new Event("pfnav-pret")); } catch (e) {} });
      document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-pfret]"); if (!a || e.metaKey || e.ctrlKey || !retour()) return; e.preventDefault(); aller(); });
      if (ICI && /^(accueil|afaire|vue)$/.test(ICI.k)) document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]");
        if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || !a.closest(ICI.k === "accueil" ? ".haut .fb,#petit,#pfpt,#pfmf,[role=dialog]" : ICI.k === "vue" ? "[data-tache],[role=dialog]" : "#main,#tl,[role=dialog]")) return; ouvrirTache(a); }, true);
      arriver(type() === "back_forward");
    }
    return { revient: function (k) { ecrire(RV, { k: k, t: Date.now() }); }, tache: tache, finirTache: finirTache, faite: faite, partirVers: partirVers, ici: function () { return ICI; }, retour: retour, depart: depart, aller: aller, finir: finir, suivante: suivante, connu: function () { return !!H0; }, oublier: function () { sauter = true; } };
  })();
  /* où va « C'est fait » (ou « Annuler ») : le point de départ, ou null = comme avant (page du défunt, accueil) */
  function cible(url) {
    var T = lieu.tache(); if (T && !(T.k === "accueil" && url === accueil())) return T;   // 23/12 : ouverte depuis « À faire » → on y revient
    var x = lieu.depart(); if (!x || !url || /^profil:/.test(x.k)) return null;
    if (x.k === "accueil") return lieu.connu() && url.split("#")[0] !== accueil() ? x : null;   // ouvert sans défunt depuis l'accueil (nouvelle nécro, nouvel avis) : sa page, décision du 21/12 14 h 08
    return x;
  }

  /* « ✅ C'est fait » : le point de départ (règle 2), sinon 2 secondes puis le profil du défunt (ou l'accueil) */
  /* action (rare) : la suite se fait chez un fournisseur (médaillon → site DT Céramic) : on la propose, et on attend le toucher */
  /* titre (21/12/2026, mission « Un seul circuit ») : remplace « ✅ C'est fait » (ex. « ✅ Transmis à Behren », 3 secondes puis l'accueil) */
  /* 29/12/2026 (l'agence : « diminuer le nombre de mots, le nombre de clics… quand on enregistre, que ça revient à l'écran ») : un mot, moins de
     2 secondes, puis seul au point de départ, au même endroit. Plus rien à choisir, sauf la fiche suivante quand il y en a une, « Rester ici »
     (tâche cochée sur place), et la suite chez un fournisseur (action). mot : « C'est enregistré » pour Enregistrer, « C'est fait » sinon. */
  /* 29/12/2026, 17 h 23 (l'agence : « quand tu attribues des personnes, il y a le bouton Rester ici, mais il doit automatiquement rester ici ») :
     reste = la confirmation passe et l'écran ne bouge pas ; la tâche compte comme faite, et le prochain « C'est fait » ramène à la liste. */
  function fait(url, texte, action, titre, mot, reste) {
    style(); FIN.forEach(function (f) { try { f(); } catch (e) {} });
    var o = document.getElementById("pfFait"); if (o) o.remove();
    var X = reste ? null : titre && (url === accueil() || (!url && !/^✅/.test(titre))) ? null : cible(url), nomP = "", au = 0, attente = 0;
    try { nomP = (new URLSearchParams(String(url || "").split("#")[1] || "").get("defunt") || "").trim(); } catch (e) {}
    if (X && X.tache || reste && lieu.tache()) lieu.finirTache(true);
    if (url) { var dp = lieu.depart(); lieu.finir(X || (dp && nomP && dp.k === "profil:" + cleN(nomP) ? dp : { url: new URL(url, location.href).href, k: nomP ? "profil:" + cleN(nomP) : "accueil" })); }
    var partir = function (u) { clearTimeout(au); if (u === undefined && window.PFSITE && PFSITE.occupe && PFSITE.occupe()) { au = setTimeout(function () { partir(); }, 300); return; }
      if (u === undefined && EN_ROUTE && ++attente < 30) { au = setTimeout(function () { partir(); }, 200); return; }   // 29/12 : on part plus vite, donc jamais avant la fin des écritures (6 secondes au plus)
      if (X && !u) { lieu.aller(X); return; } var d = lieu.depart(); if (!u && d && nomP && d.k === "profil:" + cleN(nomP)) { lieu.aller(d); return; } if (!u && (!url || url === accueil())) lieu.revient("accueil"); lieu.partirVers(u || url || accueil()); };
    o = document.createElement("div"); o.id = "pfFait"; o.className = "no-pf"; o.setAttribute("role", "status");
    var S = X && !action ? lieu.suivante(X) : null;
    /* une action, ou plusieurs : {texte, url} = chez le fournisseur ; {texte, faire} = une fenêtre d'ici (23/12, « Prévenir la famille ») */
    var A = action ? [].concat(action) : [], boutons = A.map(function (a, i) { return a.faire ? '<a class="' + (i ? "rt" : "ac") + '" data-f="' + i + '" role="button" href="#">' + esc(a.texte) + '</a>' : '<a class="' + (i ? "rt" : "ac") + '" target="_blank" rel="noopener" href="' + esc(a.url) + '">' + esc(a.texte) + '</a>'; }).join("");
    var tt = esc(titre || mot || "✅ C'est fait"), dit = /^Retour /.test(texte || "") ? "" : texte || "", ici = X && X.tache && !url && !action;
    o.innerHTML = '<div class="c' + (action || S ? ' gd' : '') + '"><b>' + tt + '</b>' + esc(dit)
      + (action ? '<div class="bs">' + boutons + '<a class="rt" data-v="r" href="' + esc(X ? X.url : url || accueil()) + '">' + (X ? '‹ ' + esc(X.nom) : 'Continuer') + '</a></div>'
        : S ? '<div class="bs"><a class="ac au va" data-v="s" href="' + esc(S.url) + '"><span>Fiche suivante : ' + esc(S.nom) + ' ›</span></a></div>'
        : ici ? '<div class="bs"><a class="rt" role="button" href="#">Rester ici</a></div>' : '') + '</div>';
    document.body.appendChild(o);
    o.addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a) { if (action) { if (!url && !X) o.remove(); } else if (url || X) partir(); else o.remove(); return; }   // un toucher n'importe où : tout de suite
      if (a.dataset.f) { e.preventDefault(); A[+a.dataset.f].faire(); return; }
      if (!a.dataset.v) { setTimeout(function () { partir(); }, 400); return; }   // chez le fournisseur (autre onglet) ; ici, on repart
      if (e.metaKey || e.ctrlKey) return; e.preventDefault(); partir(a.dataset.v === "r" ? null : a.href); });
    if (action) return;
    if (ici) { resterIci(o, X, function () { clearTimeout(au); }, function (n) { au = n; }); return; }
    /* un vrai message (« Commande envoyée · livraison mardi ») se lit ; « C'est enregistré » se voit */
    au = setTimeout(function () { if (url || X) partir(); else o.remove(); }, S ? 4000 : reste ? 1100 : /^✅ (C'est fait|Enregistré)|^↩︎/.test(titre || "") ? 1400 : SUR_POSTE ? 4000 : titre || dit ? 2200 : 1400);   // 29/12, 17 h 27 (l'agence : « le C'est fait est un peu trop long à chaque fois »)
  }
  /* tâche cochée sur place (page du défunt, Planning, Suivis) : la liste tout de suite, ou « Rester ici ».
     Jamais pendant qu'une question est ouverte, ni avant que les écritures en route (Journal, agenda) soient finies. */
  function resterIci(o, X, stop, poser) {
    var parti = false, b = o.querySelector(".rt");
    var rester = function () { stop(); parti = true; o.remove(); lieu.finirTache(false); };
    var aller = function () { if (parti) return; parti = true; stop(); var n = 0; (function voir() { if (EN_ROUTE && ++n < 40) { if (n === 2) b.textContent = "Un instant…"; setTimeout(voir, 200); return; } lieu.aller(X); })(); };
    o.addEventListener("click", function (e) { e.stopImmediatePropagation(); e.preventDefault(); if (parti) return; if (e.target.closest(".rt")) rester(); else aller(); }, true);
    var question = function () { return document.querySelector("#pfpt,#pfmf,dialog[open]"); };
    (function attendre() { if (!o.isConnected) { stop(); return; } if (question()) { o.style.display = "none"; poser(setTimeout(attendre, 300)); return; }
      o.style.display = ""; poser(setTimeout(function () { if (question()) attendre(); else if (o.isConnected) aller(); }, 1600)); })();
  }
  /* « Jeter ce brouillon ? » : une vraie question, dans la page (pas de fenêtre du navigateur) */
  function jeter(texte) {
    style();
    return new Promise(function (ok) {
      var o = document.createElement("div"); o.id = "pfJet"; o.className = "no-pf"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
      o.innerHTML = '<div class="c"><h3>Jeter ce brouillon ?</h3><p>' + esc(texte || "Ce qui est tapé ici est effacé. Ce qui est déjà enregistré ou envoyé ne bouge pas.") + '</p>'
        + '<div class="bs"><button type="button" class="no">Garder</button><button type="button" class="oui">Jeter</button></div></div>';
      var fin = function (v) { o.remove(); document.removeEventListener("keydown", k, true); ok(v); };
      var k = function (e) { if (e.key === "Escape") { e.preventDefault(); fin(false); } };
      o.addEventListener("click", function (e) { if (e.target === o) fin(false); });
      o.querySelector(".no").onclick = function () { fin(false); };
      o.querySelector(".oui").onclick = function () { fin(true); };
      document.addEventListener("keydown", k, true);
      document.body.appendChild(o); o.querySelector(".no").focus();
    });
  }
  /* petit repère en haut : « Brouillon gardé » */
  function garde(texte) {
    prets(function () { style(); var o = document.getElementById("pfGarde"); if (o) o.remove();
      o = document.createElement("div"); o.id = "pfGarde"; o.setAttribute("role", "status"); o.textContent = texte || "✓ Brouillon gardé : vous reprenez là où vous en étiez";
      document.body.appendChild(o); setTimeout(function () { o.remove(); }, 4000); });
  }

  /* la barre du bas */
  function barre(opt) {
    opt = opt || {};
    var B = { maj: function () {}, dire: function () {} };
    prets(function () {
      style();
      var nav = document.getElementById("pfNav"); if (nav) nav.remove();
      nav = document.createElement("div"); nav.id = "pfNav"; nav.className = "no-pf" + (opt.simple ? " sm" : "");
      var ev = opt.envoyer;
      nav.innerHTML = '<div class="in"><div class="st"><span class="e"></span><span class="m"></span></div><div class="bs">'
        + (opt.annuler ? '<button type="button" class="an">Annuler</button>' : '')
        + '<button type="button" class="en">Enregistrer</button>'
        + (ev ? '<button type="button" class="ev"><span class="lg">' + esc(ev.texte || "Envoyer") + '</span><span class="ct">' + esc(ev.court || "Envoyer") + '</span></button>' : '')
        + '</div></div>';
      document.body.appendChild(nav); document.body.classList.add("pfNavOn");
      var E = nav.querySelector(".e"), M = nav.querySelector(".m"), bA = nav.querySelector(".an"), bE = nav.querySelector(".en"), bV = nav.querySelector(".ev");
      var nomD = function () { try { return String((opt.defunt && opt.defunt()) || hashDefunt().nom || "").trim(); } catch (e) { return hashDefunt().nom; } };
      /* 21/12/2026 (l'agence : après Enregistrer, « ça part sur la page de » l'ancien défunt) : le n° du dossier lu dans l'adresse
         ne sert que si l'adresse parle bien du MÊME défunt que celui de la page ; sinon on va au profil par le nom seul. */
      var idD = function () { try { if (opt.id && opt.id()) return opt.id(); } catch (e) {} var h = hashDefunt(); return meme(h.nom, nomD()) ? h.id : 0; };
      var ou = function () { try { if (opt.retour) { var u = opt.retour(); if (u) return u; } } catch (e) {} return profil(nomD(), idD()); };
      B.dire = function (t, g) { E.textContent = t || ""; E.className = "e" + (g ? " " + g : ""); };
      /* la pastille « ✓ Enregistré à … » de lib/saisie-partagee.js passe dans la barre */
      var copie = function () { var p = document.querySelector("#pfSv .e"); if (p && p.textContent) B.dire(p.textContent, (p.className.match(/\b(ok|lo)\b/) || [])[1]); };
      var obs = new MutationObserver(copie); var accroche = function () { var p = document.getElementById("pfSv"); if (p) { obs.observe(p, { childList: true, subtree: true, characterData: true, attributes: true }); copie(); return true; } return false; };
      if (!accroche()) { var n = 0, iv = setInterval(function () { if (accroche() || ++n > 40) clearInterval(iv); }, 250); }
      if (!E.textContent) B.dire(opt.statut || "");
      var manque = function () { try { return (ev && ev.manque && ev.manque()) || []; } catch (e) { return []; } };
      B.maj = function () {
        if (opt.simple) { var V = false; try { V = !!(opt.vide && opt.vide()); } catch (e) {} nav.hidden = V; document.body.classList.toggle("pfNavOn", !V); }
        if (!bV) { if (opt.simple) { var fi = false; try { fi = !!(opt.fin && opt.fin()); } catch (e) {} bE.classList.toggle("plein", fi); } return; }
        var L = manque();
        if (opt.simple) { bV.hidden = L.length > 0; bE.hidden = !L.length && !!opt.un; }
        bV.classList.toggle("off", L.length > 0);
        var pr = true; try { pr = !ev.principal || ev.principal(); } catch (e) {}
        bV.classList.toggle("clair", !L.length && !pr);
        bV.setAttribute("aria-disabled", L.length ? "true" : "false");
        if (opt.simple && L.length) { M.innerHTML = '<button type="button" class="mq"><span class="lg">Il manque : ' + esc(L.slice(0, 2).join(", ") + (L.length > 2 ? " (+" + (L.length - 2) + ")" : "")) + ' ›</span><span class="ct">Il manque ' + L.length + ' ›</span></button>'; return; }
        M.innerHTML = L.length ? '<span class="lg">Il manque : ' + esc(L.slice(0, 2).join(", ") + (L.length > 2 ? " (+" + (L.length - 2) + ")" : "")) + '</span><span class="ct">Pour envoyer, il manque ' + (L.length === 1 ? esc(L[0]) : L.length + " réponses") + '</span>' : (function () { var r = ""; try { r = ev.rappel && ev.rappel() || ""; } catch (e) {} return r ? "<span>" + esc(r) + "</span>" : ""; })();   /* 28/12 : un oubli se rappelle, il ne bloque pas (mairie) */
      };
      var occupe = function (b, v) { if (b) { b.setAttribute("aria-busy", v ? "true" : "false"); } };
      var tourne = false;
      async function lancer(b, fn, apres) {
        if (tourne) return; tourne = true; occupe(b, true);
        try { var r = await fn(); if (r) { var A = null; try { A = apres && apres(); } catch (x) {}
            try { SUR_POSTE = b === bE && window.PFSAISIE && PFSAISIE.local && PFSAISIE.local() || ""; } catch (x) {}
            if (A) fait(A.url || accueil(), A.texte || "", null, A.titre); else { var u = ou(); fait(u, SUR_POSTE ? SUR_POSTE + " : l'autre agence ne le voit pas encore" : "", null, null, SUR_POSTE ? "✅ Gardé sur ce poste" : b === bE ? "✅ C'est enregistré" : null); } } }
        catch (e) { console.warn("navigation", e); B.dire("⚠️ " + String(e && e.message || e).slice(0, 120), "lo"); }
        finally { tourne = false; occupe(b, false); B.maj(); }
      }
      bE.onclick = function () { lancer(bE, opt.enregistrer || function () { return true; }); };
      if (bV) bV.onclick = function () {
        var L = manque();
        if (L.length) { M.innerHTML = '<span>Il manque : ' + esc(L.join(", ")) + '</span>'; try { ev.montrer && ev.montrer(L[0]); } catch (e) {} return; }
        lancer(bV, ev.faire, ev.apres);
      };
      M.addEventListener("click", function (e) { if (!e.target.closest(".mq")) return; var L = manque(); try { if (L.length && ev.montrer) ev.montrer(L[0]); } catch (x) { console.warn("montrer", x); } });
      if (bA) bA.onclick = async function () {
        if (!(await jeter(opt.jeterTexte))) return;
        try { await opt.annuler(); } catch (e) { console.warn("annuler", e); }
        var u = ou(), X = cible(u); if (X) { lieu.finir(X); lieu.aller(X); } else { if (u === accueil()) lieu.revient("accueil"); location.href = sansNom(u); }   // 21/12 23 h 06 : d'où l'on vient
      };
      var t = 0; var plan = function () { clearTimeout(t); t = setTimeout(B.maj, 120); };
      ["input", "change", "click"].forEach(function (k) { document.addEventListener(k, function (e) { if (!nav.contains(e.target)) plan(); }, true); });
      /* 21/12 : une page qui se remplit seule (lecture du Planning…) prévient la barre : document.dispatchEvent(new Event("pfnav-maj")) */
      document.addEventListener("pfnav-maj", plan);
      B.maj();
    });
    return B;
  }
  /* ---------- rien n'est perdu si on quitte (pages sans brouillon à elles : mairie, porteurs, bons crémas, retours) ----------
     PFNAV.garder({page:"mairie", titre:"Écrire à la mairie", lien:"mairie.html", nom:()=>"Prénom NOM" ou "", zone:"main"})
     Ce qui est tapé est gardé tout seul (sur ce poste à chaque frappe ; dans le OneDrive de l'agence par lib/saisie-partagee.js
     quand le défunt est connu). Au retour : rempli comme on l'avait laissé + « Brouillon gardé ». Envoyé (C'est fait) ou jeté : effacé. */
  /* (FIN et cleN sont en haut du fichier : les lieux et « C'est fait » s'en servent) */
  function garder(o) {
    var G = { jeter: function () {}, vider: function () {}, reprendre: function () {} };
    var nom = function () { try { return String((o.nom && o.nom()) || hashDefunt().nom || "").trim(); } catch (e) { return hashDefunt().nom; } };
    var cle = function () { return "pfb-garde-" + o.page + "|" + cleN(nom()); };
    var zone = function () { return (o.zone && document.querySelector(o.zone)) || document.body; };
    var champs = function () { return [].slice.call(zone().querySelectorAll("input,select,textarea")).filter(function (i) {
      if (i.closest("#pfNav,#pfSv,#pfJet,#pfFait,.pfRac,.no-garde")) return false; if (/^(file|password|button|submit|reset|search)$/.test(i.type)) return false;
      return !!(i.id || i.name); }); };
    var idDe = function (i) { return i.id ? "#" + i.id : (i.type === "radio" || i.type === "checkbox") ? i.name + "=" + i.value : i.name; };
    function prendre() { var d = {}; champs().forEach(function (i) { var k = idDe(i); if (i.type === "checkbox" || i.type === "radio") { if (i.checked) d[k] = true; } else if (String(i.value || "").trim()) d[k] = i.value; }); try { if (o.etat) { var e = o.etat.prendre(); if (e) d._etat = e; } } catch (x) {} return d; }
    function poser(d) { var n = 0; try { if (d._etat && o.etat && !poser.fait) { poser.fait = 1; n += o.etat.poser(d._etat) || 0; } } catch (x) {} champs().forEach(function (i) { var k = idDe(i); if (!(k in d)) return;
        if (i.type === "checkbox" || i.type === "radio") { if (!i.checked) { i.checked = true; n++; } } else if (i.value !== d[k]) { i.value = d[k]; n++; } else return;
        ["input", "change"].forEach(function (ev) { try { i.dispatchEvent(new Event(ev, { bubbles: true })); } catch (e) {} }); });
      try { o.apres && o.apres(d); } catch (e) {} return n; }
    var tm = 0, fini = false;
    function noter() { if (fini) return; clearTimeout(tm); tm = setTimeout(function () { var d = prendre(); try { if (Object.keys(d).filter(function (k) { return k !== "_etat"; }).length || (d._etat && Object.keys(d._etat).some(function (k) { return d._etat[k]; }))) localStorage.setItem(cle(), JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} }, 500); }
    G.vider = function () { fini = true; clearTimeout(tm); try { localStorage.removeItem(cle()); } catch (e) {} };
    G.jeter = function () { G.vider(); try { if (window.PFSAISIE && PFSAISIE.jeter) return PFSAISIE.jeter(); } catch (e) {} };
    FIN.push(function () { if (!SUR_POSTE) G.vider(); });
    prets(function () {
      document.addEventListener("input", function (e) { if (!e.target.closest || !e.target.closest("#pfNav")) noter(); }, true);
      document.addEventListener("change", noter, true);
      document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("button,[role=button],label") && !e.target.closest("#pfNav,#pfJet,#pfFait")) setTimeout(noter, 50); }, true);
      window.addEventListener("pagehide", function () { if (tm) { clearTimeout(tm); var d = prendre(); try { if (!fini && Object.keys(d).length) localStorage.setItem(cle(), JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} } });
      if (window.PFSAISIE && !o.sansPartage) try { PFSAISIE.suivre({ page: o.page, titre: o.titre, lien: o.lien, prendre: function () { return { nom: nom(), d: prendre() }; },
        reprendre: function (d) { poser.fait = 0; poser(d); setTimeout(function () { poser(d); }, 350); } }); } catch (e) {}
      G.reprendre = function () { poser.fait = 0; fini = false;
        var x = null; try { x = JSON.parse(localStorage.getItem(cle()) || "null"); } catch (e) {}
        var local = x && x.d && Date.now() - x.t < 7 * 864e5 ? x : null;
        var remettre = function (y, txt) { if (!y || !y.d) return; var n = poser(y.d); setTimeout(function () { n += poser(y.d); if (n) garde(txt); }, 350); };
        remettre(local, "✓ Brouillon gardé : vous reprenez là où vous en étiez");
        if (window.PFSAISIE && nom() && !o.sansPartage) PFSAISIE.lire(o.page, nom()).then(function (sh) { if (!sh || !sh.d || (local && local.t >= (+sh.t || 0))) { if (local) setTimeout(function () { PFSAISIE.maintenant(false); }, 1200); return; }   // resté sur ce poste (OneDrive coupé) : partagé dès que la page se rouvre
          remettre({ d: sh.d }, "✓ Brouillon repris : commencé" + (sh.par ? " par " + sh.par : "") + (sh.poste ? " à " + sh.poste : "")); }).catch(function () {});
      };
      if (!o.plusTard) setTimeout(G.reprendre, o.attente || 900);
    });
    return G;
  }
  /* une page d'un coup : brouillon gardé + barre ; le bouton d'envoi de la page reste le seul à envoyer (la barre le clique) */
  function page(o) {
    var G = garder(o), ev = o.envoyer;
    var nom = function () { try { return String((o.nom && o.nom()) || hashDefunt().nom || "").trim(); } catch (e) { return hashDefunt().nom; } };
    var bouton = function () { return ev && (typeof ev.bouton === "string" ? document.getElementById(ev.bouton) : ev.bouton && ev.bouton()); };
    prets(function () {
      if (ev && ev.cacher !== false) { var cache = function () { var b = bouton(); if (b && !b.closest("#pfNav")) b.style.display = "none"; }; cache(); setTimeout(cache, 800); }
      barre({
        defunt: nom, id: o.id, retour: o.retour, simple: true, vide: o.vide,
        jeterTexte: o.jeterTexte,
        annuler: async function () { await G.jeter(); try { o.annuler && (await o.annuler()); } catch (e) {} },
        enregistrer: o.enregistrer || async function () { try { if (window.PFSAISIE && nom()) await PFSAISIE.maintenant(true); } catch (e) {} return true; },
        envoyer: ev ? { texte: ev.texte, court: ev.court, principal: ev.principal,
          faire: ev.faire || function () { var b = bouton(); if (b) { b.style.display = ""; b.click(); if (ev.cacher !== false) b.style.display = "none"; } return false; },
          rappel: ev.rappel, manque: ev.manque || function () { var b = bouton(); return b && (b.disabled || b.hidden && ev.siCache) ? [ev.raison || "les cases à compléter"] : []; },
          montrer: ev.montrer } : null
      });
    });
    return G;
  }
  function retirer() { var n = document.getElementById("pfNav"); if (n) n.remove(); document.body.classList.remove("pfNavOn"); }
  window.PFNAV = { de: de, lieu: lieu, meme: meme, retirer: retirer, barre: barre, garder: garder, page: page, fait: fait, jeter: jeter, garde: garde, profil: profil, accueil: accueil, defunt: hashDefunt, racine: racine };
  try { document.dispatchEvent(new Event("pfnav-pret")); } catch (e) {}
})();
