/* 24/12/2026 (l'agence : « dans l'autre sens, quand on fait l'avis mortuaire sur Libra Memoria, est-ce qu'on peut tout reprendre sur l'application ? »).
   L'AVIS ÉCRIT SUR LE SITE REVIENT DANS L'APPLI : sur le site, le panneau du favori (lib/libra-remplir.js) a un bouton « Reprendre dans l'appli ».
   La nécrologie et l'avis mortuaire partagent les mêmes cases (d) : les deux se remplissent d'un coup.
   RÈGLES
   - rien n'est écrit avant « Reprendre », et tout s'annule après ;
   - une case vide se remplit ; une case qui dit autre chose est montrée avec les deux réponses, la personne choisit ;
   - l'appli est ouverte sur un autre défunt : rien n'est repris ;
   - une phrase du site que l'appli sait écrire devient un choix (type d'obsèques, fleurs, condoléances…) ; sinon elle est gardée telle quelle, avec PFMORT.retoucher ;
   - repris = déjà écrit sur le site (d._mSite) : la page ne propose plus de l'y remplir ni de l'envoyer par mail, il paraîtrait deux fois ;
   - la photo ne peut pas passer : elle reste à déposer.
     PFLIBRA.lire(a, d) → { cases:{…} }   ce que l'avis du site a donne pour les cases de l'appli, sans rien écrire
   Chargé après lib/libra-memoria.js ; se sert de d, up, cap, clean, fdLong, ready, save, renderStep, goStep et stepOf de la page. */
(function () {
  "use strict";
  if (!window.PFLIBRA || !window.PFMORT || PFLIBRA.lire) return;
  var S = function (v) { return clean(String(v === null || v === undefined ? "" : v)); };
  var nu = function (t) { return S(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); };
  var plat = function (t) { return S(t).replace(/[’`]/g, "'"); };
  var ymd = function (t) { var m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(S(t)); return m ? m[3] + "-" + m[2] + "-" + m[1] : ""; };
  var copie = function (x) { return JSON.parse(JSON.stringify(x)); };
  var bloc = function (x, k) { return plat((PFMORT.imprime(x).filter(function (b) { return b.k === k; })[0] || {}).txt); };
  var dans = function (texte, phrase) { return phrase ? plat(texte).toLowerCase().indexOf(phrase.toLowerCase()) : -1; };
  /* le premier choix de la case k dont la phrase est déjà dans le texte du site ; undefined = aucun */
  function choix(x, k, L, phrase, texte) { for (var i = 0; i < L.length; i++) { var y = copie(x); y.mOv = {}; y[k] = L[i]; if (dans(texte, bloc(y, phrase)) >= 0) return L[i]; } }

  function lire(a, D) {
    var R = {}, T = a.textes || {}, C = a.cases || {}, met = function (k, v) { if (v !== "" && v !== undefined && v !== null) R[k] = v; };
    met("sexe", /^(madame|mademoiselle)/i.test(a.civilite) ? "F" : /^monsieur$/i.test(a.civilite) ? "M" : "");
    met("prenom", cap(C["prenom-defunt"])); met("nom", up(C["nom-defunt"])); met("nomNaiss", up(C["nom-jeune-fille-defunt"]));
    met("dob", ymd(C["date-naissance-defunt"])); met("dod", ymd(C["date-deces-defunt"])); met("mDate", ymd(a.parution));
    var villes = S(T["texte-communes"]).split(/\s*[,;]\s*|\s+[–—-]\s+/).map(cap).filter(Boolean);
    met("parCommune", cap((a.communes || {})["commune-defunt"]) || villes[0]);
    met("mCom", villes.filter(function (v) { return nu(v) !== nu(R.parCommune); }).join(", "));
    met("mCit", S(T["texte-citation"]));
    met("mFam", String(T["texte-famille"] || "").replace(/^\s*de la part de\s*:?/i, "").split(/[;\n]/).map(function (l) { return S(l).replace(/[\s,.]+$/, ""); }).filter(function (l) { return l && !/^(ainsi que )?(de )?toute la famille$/i.test(l); }).map(function (l) { return l.charAt(0).toUpperCase() + l.slice(1); }).join("\n"));

    /* le décès */
    var dc = plat(T["texte-circonstances"]), ou = /à son domicile(?: (?:de |d')([^,.]+?))?(?= le \d|,|\.|$)/i.exec(dc), ci = "";
    if (ou) { R.lieuOn = true; R.lieuType = "dom"; met("lieuCommune", cap(ou[1])); }
    else if ((ou = /(?:survenue?|décédée?) à ([A-ZÀ-Ý][^,.]*?)(?= le \d|,)/.exec(dc))) { R.lieuOn = true; R.lieuType = "commune"; met("lieuCommune", cap(ou[1])); }
    else if ((ou = /(?:survenue?|décédée?) à ((?:l'|la )(?:hôpital|clinique|ehpad|maison de retraite|polyclinique)[^,.]*?)(?: (?:de |d')([A-ZÀ-Ý][^,.]*?))?(?= le \d|,)/i.exec(dc))) { R.lieuOn = true; R.lieuType = "etab"; R.etab = ou[1]; met("lieuCommune", cap(ou[2])); }
    if (/sacrements/i.test(dc)) ci += "s"; if (/longue et pénible maladie/i.test(dc)) ci += "m"; if (/entourée? des siens/i.test(dc)) ci += "e"; if (/dans sa \d+e année/i.test(dc)) ci += "a"; met("mCirc", ci);

    /* les obsèques */
    var ce = plat(T["texte-ceremonie"]);
    met("ceremType", !ce ? (a.intime && S(T["texte-introduction"]) ? "none" : "") : /dans l'intimité/i.test(ce) ? "intim" : /hommage/i.test(ce) ? "hom" : /prière sera/i.test(ce) ? "pri" : /cérémonie civile|cérémonie d'adieu|service civil/i.test(ce) ? "civ" : /religieu|messe|culte|célébrée?|bénédiction/i.test(ce) ? "rel" : /(inhumation|enterrement) (aura lieu|se fera|sera)/i.test(ce) ? "ent" : "");
    if (["none", "intim"].indexOf(R.ceremType) < 0) { met("cerDate", ymd(C["date-ceremonie"])); if (S(C["heure-ceremonie"])) R.cerHeure = ("0" + S(C["heure-ceremonie"])).slice(-2) + ":" + ("0" + (S(C["minute-ceremonie"]) || "0")).slice(-2); met("cerLieu", S(C["lieu-ceremonie"])); met("cerCommune", cap((a.communes || {})["commune-ceremonie"])); }
    if (R.ceremType && R.ceremType !== "ent" && R.ceremType !== "none") met("suite", /crémati|incinér/i.test(ce) ? "crem" : /inhum|cimetière/i.test(ce) ? "inh" : "");
    var ci2 = R.suite === "inh" && /cimetière (communal|(?:du |de |d')([^,.;]+))/i.exec(ce); if (ci2) met("cimetiere", ci2[2] ? cap(ci2[2]) : R.cerCommune);
    if (/selon sa volonté/i.test(ce) && R.ceremType === "intim") R.mVol = "1";
    var re = /repose ([^.\n]+)/i.exec(ce), rn = nu(re && re[1]), rc = re && /(?:chambre funéraire|morgue) (?:de |d')([^,.]+?)(?= à partir|,|$)/i.exec(re[1]);
    if (rn) { met("repose", /habsterdick/.test(rn) ? "hab" : /chambre funeraire.*behren/.test(rn) ? "behren" : /chambre funeraire.*(pax|forbach)/.test(rn) ? "pax" : /domicile/.test(rn) ? "dom" : /morgue/.test(rn) && rc ? "morgue" : /chambre funeraire/.test(rn) && rc ? "cf" : ""); if (rc) met(R.repose === "morgue" ? "morgueCom" : R.repose === "cf" ? "reposeCom" : "", R.repose === "morgue" || R.repose === "cf" ? cap(rc[1]) : ""); }

    /* les phrases que l'appli sait écrire : essayées une à une */
    var x = Object.assign(copie(D), R); x.mOv = {};
    var it = plat(T["texte-introduction"]);
    if (/^(ont|a) l/i.test(it)) { R.mForm = "A"; R.mMot = /tristesse/i.test(it) ? "" : /regret/i.test(it) ? "r" : /chagrin/i.test(it) ? "c" : "d"; }   /* « … ont la douleur de… » suppose la famille avant : dans l'appli, elle vient après */
    else if (it) ["C", "D", "E", "B", "A"].some(function (f) { x.mForm = f; var m = choix(x, "mMot", ["", "d", "c", "r"], "form", it); if (m === undefined) return false; R.mForm = f; R.mMot = m; return true; });
    x = Object.assign(copie(D), R); x.mOv = {};
    var cf = choix(x, "mCerF", ["", "messe", "culte", "adieu", "service", "enter", "fait"], "cer", ce); if (cf !== undefined) R.mCerF = cf;
    var rq = plat(T["texte-recommandations"]), m;
    if ((m = /la famille remercie tout particulièrement ([^.]+)/i.exec(rq))) met("merci", m[1]);
    if ((m = /(nous rappelons à votre souvenir|une pensée pour) ([^.]+)/i.exec(rq))) { met("mSouv", m[2]); if (/pensée/i.test(m[1])) R.mSouvF = "p"; }
    if ((m = /en faveur (d(?:u|es|e|'))\s*([^.]+)/i.exec(rq))) x.mDon = /^du$/i.test(m[1]) ? "du " + m[2] : /^des$/i.test(m[1]) ? "des " + m[2] : m[2];
    var fl = choix(x, "mFleurs", ["c", "p", "t", "q", "n"].concat(x.mDon ? "" : []), "fleurs", rq); if (fl !== undefined) { R.mFleurs = fl; met("mDon", x.mDon); }
    var cd = choix(x, "mCond", ["a", "r", "c"], "cond", T["texte-condoleances"]); if (cd !== undefined) R.mCond = cd;
    return { cases: R };
  }

  /* les parties du texte : la case du site, les phrases de l'appli (PFMORT), leur nom à l'écran, les réglages qui ne servent qu'à elles */
  var GROUPES = [
    ["texte-introduction", ["form"], "Le début de l'avis", ["mForm", "mMot"]], ["texte-circonstances", ["deces"], "La phrase du décès", ["mCirc"]], ["texte-ceremonie", ["cer", "crem", "repose"], "La phrase des obsèques", ["mCerF", "mVol"]],
    ["texte-recommandations", ["souv", "merci", "fleurs", "fin"], "Remerciements et fleurs", ["merci", "mSouv", "mSouvF", "mFleurs", "mDon"]], ["texte-condoleances", ["cond"], "Les condoléances", ["mCond"]]];
  /* ce que les cases de x ne redonnent pas mot pour mot : { phrase → texte du site } ("" = phrase absente du site) */
  function phrases(a, x, g) {
    var t = plat((a.textes || {})[g[0]]), L = g[1], B = {}, O = {}, vus = [], fin = 0;
    if (g[0] === "texte-introduction" && /^(ont|a) l/i.test(t)) return O;
    var y = copie(x); y.mOv = {}; PFMORT.imprime(y).forEach(function (b) { B[b.k] = plat(b.txt); });
    if (L.length === 1) { if (nu(B[L[0]]) !== nu(t)) O[L[0]] = t; return O; }
    L.forEach(function (k, n) { var i = dans(t, B[k]); if (i >= 0) vus.push({ k: k, n: n, i: i, f: i + B[k].length }); });
    vus.sort(function (u, v) { return u.i - v.i; });
    /* ce qui est écrit entre deux phrases reconnues va dans une phrase libre à cet endroit, pour garder l'ordre du site ; sinon à la suite de la précédente */
    vus.concat({ n: L.length, i: t.length }).forEach(function (q, z) {
      var p = vus[z - 1], bout = S(t.slice(fin, q.i)); fin = Math.max(fin, q.f || 0); if (!nu(bout)) return;
      var libre = L.filter(function (k, n) { return n > (p ? p.n : -1) && n < q.n && !(k in O) && !vus.some(function (v) { return v.k === k; }); }), k = libre.filter(function (k) { return B[k]; })[0] || libre[0];
      if (k) O[k] = bout; else if (p) O[p.k] = (O[p.k] || B[p.k]) + " " + bout; else O[q.k] = bout + " " + B[q.k];
    });
    L.forEach(function (k) { if (B[k] && !(k in O) && !vus.some(function (v) { return v.k === k; })) O[k] = ""; });
    return O;
  }
  /* écrire la phrase comme l'appli : communes et jours en majuscules, pour qu'elle suive encore les cases */
  function poser(x, k, t) {
    var v = PFMORT.valeurs(x); Object.keys(v).forEach(function (c) { var i = v[c] && v[c].length > 2 ? t.toLowerCase().indexOf(v[c].toLowerCase()) : -1; if (i >= 0) t = t.slice(0, i) + v[c] + t.slice(i + v[c].length); });
    PFMORT.retoucher(k, t.charAt(0).toUpperCase() + t.slice(1));
  }

  /* ---------- la fenêtre ---------- */
  var LIB = { sexe: "Civilité", prenom: "Prénom", nom: "Nom", nomNaiss: "Nom de naissance", dob: "Naissance", dod: "Décès", mDate: "Parution", parCommune: "Commune", mCom: "Autres communes", mCit: "Citation", mFam: "De la part de", ceremType: "Type d'obsèques", cerDate: "Jour des obsèques", cerHeure: "Heure", cerLieu: "Lieu des obsèques", cerCommune: "Commune des obsèques", suite: "Inhumation ou crémation", cimetiere: "Cimetière", repose: "Lieu de repos", morgueCom: "Morgue", reposeCom: "Chambre funéraire", merci: "Remerciements", mSouv: "À votre souvenir", mDon: "Dons" };
  var MOT = { sexe: { F: "Madame", M: "Monsieur" }, ceremType: { rel: "Religieuses", civ: "Civile", ent: "Inhumation", hom: "Dernier hommage", pri: "Prière", none: "Pas d'obsèques", intim: "Dans l'intimité" }, suite: { crem: "Crémation", inh: "Inhumation" }, repose: { behren: "Behren", pax: "PAX Forbach", hab: "Habsterdick", dom: "Domicile", morgue: "Morgue", cf: "Chambre funéraire", non: "Non indiqué", autre: "Autre lieu" } };
  var dire = function (k, v) { return MOT[k] ? MOT[k][v] || v : /^(dob|dod|mDate|cerDate)$/.test(k) ? fdLong(v) : k === "cerHeure" ? String(v).replace(":", "h") : String(v); };
  var DL = null, vu = "";
  function fenetre() {
    if (DL) return DL; DL = document.createElement("dialog"); DL.className = "lbR"; DL.tabIndex = -1; DL.setAttribute("aria-label", "Reprendre de Libra Memoria"); document.body.appendChild(DL);
    var st = document.createElement("style"); st.textContent = "dialog.lbR{outline:0;border:0;border-radius:24px;padding:26px 26px 22px;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 32px);overflow:auto;background:#fff;color:#1d1d1f;font:17px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.3)}dialog.lbR::backdrop{background:rgba(0,0,0,.35)}.lbR h2{margin:0;font-size:26px;letter-spacing:-.01em}.lbR p{margin:6px 0 0}.lbR .s{color:#5f6677}.lbR .t{margin:20px 0 4px;font-weight:650}.lbR .l{padding:12px 0;border-top:1px solid #ececf0}.lbR .l b{display:block;margin-bottom:6px;font-size:15px;color:#5f6677;font-weight:600}.lbR .c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.lbR .c button{min-height:52px;padding:8px 12px;border:1px solid #d2d2d7;border-radius:14px;background:#fff;color:#1d1d1f;font:inherit;text-align:left;white-space:pre-line;overflow-wrap:anywhere;cursor:pointer}.lbR .c small,.lbR .c span{display:block;color:#1d1d1f;font-weight:400}.lbR .c small{color:#5f6677;font-size:14px}.lbR .c button[aria-pressed=true]{border-color:#0071e3;background:#e8f1fd;box-shadow:inset 0 0 0 1px #0071e3}.lbR .b{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}.lbR .b button{flex:1 1 160px;min-height:50px;border:0;border-radius:14px;background:#f0f0f3;color:#0071e3;font:inherit;font-weight:650;cursor:pointer}.lbR .b .p{background:#0071e3;color:#fff}.lbR button:focus-visible{outline:3px solid rgba(0,113,227,.45);outline-offset:2px}"; document.head.appendChild(st);
    return DL;
  }
  function el(p, t, txt, cl) { var e = document.createElement(t); if (txt) e.textContent = txt; if (cl) e.className = cl; p.appendChild(e); return e; }
  function bouton(p, txt, f, cl) { var b = el(p, "button", txt, cl); b.type = "button"; b.onclick = f; return b; }

  var LIEU = ["lieuOn", "lieuType", "etab", "lieuCommune"];
  var oudeces = function (x) { return !x.lieuOn ? "" : S((x.lieuType === "dom" ? "À domicile" : cap(x.etab)) + (x.lieuCommune ? (x.lieuType === "commune" ? " " : ", ") + cap(x.lieuCommune) : "")); };
  function proposer(a) {
    var D = fenetre(), R = lire(a, d).cases, tout = Object.assign(copie(d), R), pris = {}, montres = [], n = 0, avant = JSON.stringify(d);
    /* une case vide se remplit sans rien demander (la parution d'une page neuve est celle que la page propose, personne ne l'a choisie) ; ce qui est écrit des deux côtés et ne dit pas la même chose se choisit */
    Object.keys(R).forEach(function (k) { if (LIEU.indexOf(k) >= 0 || !LIB[k]) return; if (!S(d[k]) || k === "mDate" && !S(d.nom)) n++; else if (nu(d[k]) !== nu(R[k]) && !GROUPES.some(function (g) { return g[3].indexOf(k) >= 0; })) montres.push([LIB[k], dire(k, d[k]), dire(k, R[k]), k]); });
    if (R.lieuOn) { if (!d.lieuOn) n++; else if (nu(oudeces(d)) !== nu(oudeces(tout))) montres.push(["Lieu du décès", oudeces(d), oudeces(tout), "lieu"]); }
    var texteIci = function (g) { return PFMORT.imprime(d).filter(function (b) { return g[1].indexOf(b.k) >= 0 && b.txt; }).map(function (b) { return b.txt; }).join(" "); };
    var G = GROUPES.filter(function (g) { return S((a.textes || {})[g[0]]) && nu(texteIci(g)) !== nu(a.textes[g[0]]); }), change = false;
    G.forEach(function (g) {
      var O = phrases(a, tout, g), autre = Object.keys(O).length || g[3].some(function (k) { return k in R && nu(d[k]) !== nu(R[k]); }) || g[1].some(function (k) { return d.mOv && k in d.mOv; }); if (!autre) return; change = true;
      if (S(d.mFam) || d._doneMort || g[3].some(function (k) { return S(d[k]); }) || g[1].some(function (k) { return d.mOv && k in d.mOv; })) montres.push([g[2], texteIci(g), S(a.textes[g[0]]), g[0]]);
    });
    if (!n && !montres.length && !change) { ecran("Déjà à jour", "L'appli dit la même chose que le site."); return; }

    D.textContent = ""; el(D, "h2", S(R.prenom + " " + R.nom)); el(D, "p", "Écrit sur Libra Memoria", "s");
    if (n) el(D, "p", "✅ " + n + (n > 1 ? " cases vides se remplissent" : " case vide se remplit")).style.marginTop = "14px";
    if (montres.length) el(D, "p", "Lequel est juste ?", "t");
    montres.forEach(function (m) { var l = el(D, "div", "", "l"); pris[m[3]] = 1; el(l, "b", m[0]); var c = el(l, "div", "", "c"), B = [["Libra Memoria", m[2], 1], ["L'appli", m[1], 0]].map(function (o) { var b = bouton(c, "", function () { pris[m[3]] = o[2]; B.forEach(function (z, i) { z.setAttribute("aria-pressed", String(!i === !!o[2])); }); }); el(b, "small", o[0]); el(b, "span", o[1] || "rien"); b.setAttribute("aria-pressed", String(!!o[2])); return b; }); });
    var b = el(D, "div", "", "b"); bouton(b, "Annuler", function () { D.close(); });
    bouton(b, "Reprendre", function () {
      /* tout ce que dit le site d'abord, pour que ses phrases retrouvent leurs repères ; puis on remet ce que la personne garde de l'appli */
      var A = JSON.parse(avant), M = A.mOv || {}, remet = function (k) { if (k in A) d[k] = A[k]; else delete d[k]; };
      Object.assign(d, R); d.mOv = d.mOv || {};
      G.forEach(function (g) { if (pris[g[0]] === 0) return; g[1].forEach(function (k) { delete d.mOv[k]; }); var O = phrases(a, d, g); Object.keys(O).forEach(function (k) { poser(d, k, O[k]); }); });
      GROUPES.forEach(function (g) { if (G.indexOf(g) >= 0 && pris[g[0]] !== 0) return; if (S((a.textes || {})[g[0]])) g[3].forEach(remet); g[1].forEach(function (k) { if (k in M) d.mOv[k] = M[k]; else delete d.mOv[k]; }); });
      Object.keys(pris).forEach(function (k) { if (pris[k] === 0) (k === "lieu" ? LIEU : LIB[k] ? [k] : []).forEach(remet); });
      if (R.mFam && pris.mFam !== 0) { delete d.mFeuille; PFMORT.lierFam(d); }   /* la famille écrite sur le site remplace la feuille jointe */
      d._mSite = 1; if (d._doneMort) d._mTx = PFMORT.empreinte(d);   /* déjà parti, puis corrigé sur le site : rien à renvoyer */
      save(); renderStep();
      var r = ready(), f = r.E && r.E[0] && r.E[0].f[0], fini = function () { D.close(); if (r.ok) goStep(STEPS.length - 1); else if (f) goStep(stepOf(f)); };
      ecran("C'est repris", "La nécrologie et l'avis mortuaire sont remplis. S'il y a une photo, déposez-la ici.", [["Annuler la reprise", function () { var x = JSON.parse(avant); Object.keys(d).forEach(function (k) { delete d[k]; }); Object.assign(d, x); save(); renderStep(); D.close(); }], [r.ok ? "Relire l'avis" : "Compléter", fini]]);
    }, "p");
    if (!D.open) D.showModal(); D.focus(); D.scrollTop = 0;
  }
  function ecran(titre, texte, B) { var D = fenetre(); D.textContent = ""; el(D, "h2", titre); el(D, "p", texte); var b = el(D, "div", "", "b"); (B || [["OK", function () { D.close(); }]]).forEach(function (x, i, L) { bouton(b, x[0], x[1], i === L.length - 1 ? "p" : ""); }); if (!D.open) D.showModal(); D.focus(); }

  /* le site envoie l'avis, sur un clic de la personne ; le même envoi peut arriver plusieurs fois, le temps que la page s'ouvre */
  PFLIBRA.recevoir = function (m) {
    var a = m.avis || {}, C = a.cases || {}, n = C["nom-defunt"], p = C["prenom-defunt"];
    if (!S(n)) return { pf: "libra-recu", id: m.id, non: "Il manque le nom du défunt sur le site." };
    if (S(d.nom) && (nu(d.nom) !== nu(n) || S(d.prenom) && S(p) && nu(d.prenom) !== nu(p))) return { pf: "libra-recu", id: m.id, non: "L'appli est ouverte sur " + S(cap(d.prenom) + " " + up(d.nom)) + ". Dans l'appli, touchez « Nouveau défunt », puis réessayez." };
    if (vu !== m.id) { vu = m.id; proposer(a); }
    return { pf: "libra-recu", id: m.id };
  };
  PFLIBRA.lire = lire;
})();
