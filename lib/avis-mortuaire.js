/* 23/12/2026 (l'agence : « il y a déjà pas mal d'infos qu'on met dans la nécro ou dans l'avis mortuaire, qui puissent se reprendre l'une à l'autre,
   mais qu'on puisse continuer à les adapter ») : l'AVIS MORTUAIRE, dans la page Nécro & avis.
   Trois textes à ne pas confondre : la nécrologie (gratuite, rédaction du journal), l'avis de décès (l'affiche de l'agence), et l'avis mortuaire
   (payant, service Carnet du journal et site Libra Memoria). Celui-ci s'écrit ici, puis part par mail au service Carnet, comme avant.

   UNE SEULE SAISIE. L'avis mortuaire lit et remplit les mêmes cases que la nécro (d) : nom, dates, lieu, obsèques, repos, remerciements.
   Ce qui n'existe que pour lui commence par « m » : mCom (autres communes), mDate (parution), mPhoto (photo payante), mForm (formule),
   mFam (qui annonce, une personne par ligne), mSouv (« nous rappelons à votre souvenir »), mAg (agence qui signe), mOv (phrases retouchées).
   LES PHRASES TOUTES PRÊTES (24/12/2026, l'agence : « sur Libra Memoria, tu as plein de phrases prédéfinies ») : reprises du catalogue du site, triées
   d'après ce que l'agence publie vraiment (condoléances d'abord, puis sacrements, fleurs, dons). Des choix courts, jamais toute la liste ; le reste
   s'écrit en touchant la phrase. mMot (tristesse, douleur…), mCit (citation), mCirc (circonstances du décès), mCerF et mVol (mots de la cérémonie),
   mCond (condoléances), mFleurs, mDon (dons en faveur de), mSouvF (« une pensée pour »).
   - De la nécro vers l'avis : le conjoint, les enfants, les frères et sœurs écrivent « De la part de » (autoFam).
   - De l'avis vers la nécro : les lignes de « De la part de » donnent le conjoint, le nombre d'enfants, les frères et sœurs (lierFam).
     Seulement dans une case vide, ou que l'avis avait lui-même remplie (d._lie) : une case corrigée dans la nécro n'est plus jamais touchée.

   CHAQUE PHRASE S'ADAPTE sans se détacher. Une phrase retouchée est gardée avec ses informations en repères ({cerHeure}, {cerDate}…) :
   si l'heure change ensuite, elle change aussi dans la phrase retouchée. Une heure ou un jour changé DANS la phrase : la page demande si c'est
   partout ou seulement ici.

   LE PRIX ET LE BON À TIRER restent ceux du site Libra Memoria (29/12/2026, l'agence : « il nous sort instantanément des tarifs, de beaux BAT ») :
   rien n'est calculé ici.

   UNE SEULE PAGE « L'AVIS » (29/12/2026, l'agence : « essayer de simplifier la chose encore ») : ce que la nécro ne sait pas encore (avec ou sans photo, qui
   annonce) et l'envoi tiennent sur le dernier écran, où la page s'ouvre quand le reste est connu. La parution, les communes et l'agence y sont déjà
   proposées, une ligne chacune, à toucher pour changer. La famille se tape, ou part en photo de la feuille (mFeuille, lib/feuille-avis.js).
   L'envoi par mail passe d'abord, partout ; le site Libra Memoria reste sur ordinateur, quand la famille veut le prix tout de suite.

     PFMORT.blocs(d)      → [{k, tpl, txt, html, ov}]   les phrases dans l'ordre du journal
     PFMORT.imprime(d)    → les mêmes, écrites comme le journal les imprime (communes et jours en minuscules) : c'est ce qui va sur le site
     PFMORT.controles(d)  → [{t:"err"|"warn", m, f:[cases]}]
     PFMORT.mail(d)       → {objet, texte, html}
     PFMORT.SUB / GROUPES → les étapes de la page · PFMORT.apercu() · PFMORT.brancher(boite) · PFMORT.montrer() va à ce qui manque
   Fichier lu avant le code de necro/index.html ; utilise ensuite d, cap, up, clean, voy, placeOf, avis, checks, inp, tags, pick… de la page. */
(function () {
  "use strict";
  if (window.PFMORT) return;
  var MAIL = "ebracarneterv@ebraservices.fr", CLE_COMPTE = "burkhard-ebra-compte", vue = "m";
  var AGENCES = { forbach: { t: "Forbach", s: "FORBACH 03 87 88 29 64", adr: "35 rue Sainte-Croix, 57600 Forbach", tel: "03 87 88 29 64" }, behren: { t: "Behren", s: "BEHREN-LÈS-FORBACH 03 87 87 00 21", adr: "15 rue d'Etzling, 57460 Behren-lès-Forbach", tel: "03 87 87 00 21" } };
  var S = function (v) { return clean(String(v === null || v === undefined ? "" : v)); };
  var fem = function (d) { return d.sexe === "F"; };
  var maj1 = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var heure = function (t) { if (!t) return ""; var p = t.split(":"); return Number(p[0]) + "h" + p[1]; };
  var jour = function (j) { return j ? fdLong(j).replace(/^\S+/, function (x) { return x.toUpperCase(); }) : ""; };
  var deCom = function (c) { return (voy(c) && !/^h/i.test(c) ? "d'" : "de ") + c; };   /* de Hambach, de Hombourg-Haut */
  var nEnfants = function (d, noms, nb) { return prenoms(d[noms]).length || Number(d[nb]) || 0; };
  var demo = function () { try { return !!(window.PFJOURNAL && PFJOURNAL.demo()); } catch (e) { return false; } };
  function compte() { if (demo()) return "0000"; try { return localStorage.getItem(CLE_COMPTE) || ""; } catch (e) { return ""; } }
  function agence(d) { var a = d.mAg; if (!a) { try { a = localStorage.getItem("burkhard-mort-agence") || String(localStorage.getItem("pfb_agence") || "").toLowerCase(); } catch (e) {} } return AGENCES[a] ? a : ""; }   /* celle du dernier avis, sinon celle du poste : proposée, visible, à changer d'un toucher */

  /* ---------- les informations communes aux deux textes ---------- */
  var MANQUE = { civNom: "nom du défunt", civN: "nom", dod: "date du décès", cerDate: "date", cerHeure: "heure", cerOu: "lieu", cim: "commune du cimetière", coms: "commune", signe: "agence" };
  var CASE = { civNom: "nom", civN: "nom", nee: "nomNaiss", surn: "surnom", dod: "dod", age: "dob", annee: "dob", dodOu: "lieuCommune", cerDate: "cerDate", cerHeure: "cerHeure", cerOu: "cerLieu", cim: "cimetiere", coms: "parCommune", signe: "mAg" };
  function valeurs(d) {
    var civ = d.sexe === "F" ? "Madame" : d.sexe === "M" ? "Monsieur" : "", v = {}, p = cap(d.prenom), n = up(d.nom), lieu = lieuAvis(S(d.cerLieu)), com = up(d.cerCommune);
    v.civNom = civ && p && n ? civ + " " + p + " " + n : ""; v.civN = civ && n ? civ + " " + n : "";
    v.nee = up(d.nomNaiss) && up(d.nomNaiss) !== n ? up(d.nomNaiss) : "";
    v.dod = fdNoDay(d.dod);
    var a = d.dob && d.dod ? age(d.dob, d.dod) : d.ageMan ? Number(d.ageMan) : null; v.age = a !== null && !isNaN(a) ? a + (a > 1 ? " ans" : " an") : ""; v.annee = v.age ? (a ? a + 1 + "e" : "1re") : ""; v.surn = S(d.surnom).replace(/[«»"“”]/g, "").trim();
    var lc = up(d.lieuCommune); v.dodOu = d.lieuOn && lc ? (d.lieuType === "dom" ? "à son domicile " + deCom(lc) : "à " + lc) : d.lieuOn && d.lieuType === "dom" ? "à son domicile" : "";
    v.cerDate = jour(d.cerDate); v.cerHeure = heure(d.cerHeure);
    if (lieu) { var prep = placeOf(lieu), l = prep === "à" && /^à /i.test(lieu) ? lieu.slice(2) : lieu, nu = function (x) { return x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }, i = com ? nu(l).indexOf(nu(com)) : -1;
      if (i >= 0) l = l.slice(0, i) + com + l.slice(i + com.length);   /* « église de Bousbach » + Bousbach : la commune une seule fois */
      v.cerOu = prep + (/'$/.test(prep) ? "" : " ") + l + (com && i < 0 ? " " + deCom(com) : ""); } else v.cerOu = "";
    v.cim = S(d.cimetiere) ? (PFCIM.communal(d.cimetiere, d.cerCommune) ? "communal" : deCom(up(d.cimetiere))) : "";
    v.coms = [up(d.parCommune)].concat(prenoms(d.mCom).map(up)).filter(function (x, i, L) { return x && L.indexOf(x) === i; }).join(" – ");
    v.signe = agence(d) ? AGENCES[agence(d)].s : "";
    return v;
  }

  /* ---------- la famille : « De la part de » ---------- */
  function noms(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1]; }
  function autoFam(d) {
    var F = fem(d), L = [], groupe = function (cle, nb, un, plus, choix) { var N = prenoms(d[cle]), n = N.length || Number(d[nb]) || 0; if (!n) return;
      if (N.length > 1) L.push(noms(N) + ", ses " + plus); else if (N.length === 1) L.push(N[0] + ", [" + choix + "]"); else L.push(n > 1 ? "Ses " + n + " " + plus : "[" + maj1(choix) + "]"); };
    if (["marie", "pacs"].indexOf(d.situation) >= 0 && S(d.conjoint)) L.push((d.conjCiv === "auto" || !d.conjCiv ? (F ? "Monsieur" : "Madame") : d.conjCiv) + " " + upAfterCiv(d.conjoint) + ", " + (d.situation === "marie" ? (F ? "son époux" : "son épouse") : F ? "son compagnon" : "sa compagne"));
    groupe("enfants", "nbEnf", "enfant", "enfants" + (d.coeur ? " de cœur" : ""), "son fils ou sa fille");
    groupe("pEnfants", "nbPEnf", "petit-enfant", "petits-enfants", "son petit-fils ou sa petite-fille");
    groupe("apEnfants", "nbAPEnf", "arrière-petit-enfant", "arrière-petits-enfants", "son arrière-petit-fils ou son arrière-petite-fille");
    var fr = prenoms(d.freres), so = prenoms(d.soeurs);
    if (fr.length) L.push((fr.length > 1 ? "Ses frères " : "Son frère ") + noms(fr)); if (so.length) L.push((so.length > 1 ? "Ses sœurs " : "Sa sœur ") + noms(so));
    if (d.neveux) L.push("Ses neveux et nièces"); if (S(d.proches)) L.push(maj1(S(d.proches).replace(/\.$/, "")));
    return L.join("\n");
  }
  var famille = function (d) { return S(d.mFam) ? String(d.mFam) : autoFam(d); };
  var lignes = function (d) { return famille(d).split("\n").map(function (x) { return S(x).replace(/\s*[;.,]+$/, ""); }).filter(Boolean); };
  /* ce que disent les lignes : conjoint, combien d'enfants…, frères et sœurs. null = on ne sait pas compter */
  function lireFam(txt, coeur) {
    var R = { enf: 0, pe: 0, ape: 0, conj: null, freres: [], soeurs: [] }, flou = {};
    String(txt || "").split("\n").forEach(function (l) { l = S(l).replace(/\s*[;.,]+$/, ""); if (!l || /\[/.test(l)) return;
      var m = /^(.*?),\s*((?:son|sa|ses)\s.*)$/i.exec(l), N = "", K = ""; if (m) { N = m[1]; K = m[2]; } else { m = /^((?:son|sa|ses)\s.*)$/i.exec(l); if (!m) return; K = m[1]; }
      var tete = K.split(/\s+et\s+(?=sa\s|son\s|ses\s|leurs?\s)/i)[0].toLowerCase(), G = N ? N.split(/,|\s+et\s+/).map(S).filter(Boolean) : [];
      if (/^(son époux|son épouse|son mari|sa femme|sa compagne|son compagnon)/.test(tete)) { if (!N) N = S(K.replace(/^\S+\s+\S+/, "")); if (N) R.conj = { nom: S(N.replace(/^(monsieur|madame|m\.|mme)\s+/i, "").replace(/,?\s+née?\s+.*$/i, "")), lien: /compa/.test(tete) ? "pacs" : "marie" }; return; }
      if (/(beau|belle|beaux|belles)-/.test(tete) || (/de c(œ|oe)ur/.test(tete) && !coeur)) return;   /* « de cœur » : cités dans l'avis, jamais comptés dans la nécro */
      var q = /^(?:ses|son|sa)\s+(\d+)\s/.exec(tete), cat = /arrière-petit/.test(tete) ? "ape" : /petits?-|petite-fille/.test(tete) ? "pe" : /\b(fils|fille|filles|enfant|enfants)\b/.test(tete) ? "enf" : "";
      if (cat) { var n = G.length || (q ? +q[1] : 0); if (!n && /^(son|sa)\s/.test(tete)) n = 1; if (n) R[cat] += n; else flou[cat] = 1; return; }
      var fs = /^(?:ses|son|sa)\s+(frères?|sœurs?|soeurs?)(?=\s|$)(.*)$/i.exec(K); if (fs) { var P = G.length ? G : fs[2].split(/,|\s+et\s+/).map(S).filter(Boolean); P = P.filter(function (x) { return !/^(sa|son|ses|leurs?)\s/i.test(x); }); R[/^f/i.test(fs[1]) ? "freres" : "soeurs"].push.apply(R[/^f/i.test(fs[1]) ? "freres" : "soeurs"], P); } });
    ["enf", "pe", "ape"].forEach(function (c) { if (flou[c]) R[c] = null; });
    return R;
  }
  /* de l'avis mortuaire vers la nécro : jamais une case que quelqu'un a remplie ou corrigée */
  function lierFam(d) {
    var p = lireFam(d.mFam, d.coeur), L = d._lie = d._lie || {}, met = function (k, v) { var a = S(d[k]); if (a && a !== L[k]) return; if (v) { d[k] = v; L[k] = v; } else if (L[k]) { d[k] = ""; delete L[k]; } };
    if (!prenoms(d.enfants).length && p.enf !== null) met("nbEnf", p.enf ? String(p.enf) : ""); if (!prenoms(d.pEnfants).length && p.pe !== null) met("nbPEnf", p.pe ? String(p.pe) : ""); if (!prenoms(d.apEnfants).length && p.ape !== null) met("nbAPEnf", p.ape ? String(p.ape) : "");
    met("conjoint", p.conj ? p.conj.nom : ""); met("situation", p.conj ? p.conj.lien : "");
    met("freres", p.freres.map(cap).join(", ")); met("soeurs", p.soeurs.map(cap).join(", "));
  }

  /* ---------- les phrases ---------- */
  var MOTS = [["", "Tristesse"], ["d", "Douleur"], ["c", "Chagrin"], ["r", "Regret"]];
  var mot = function (d, L) { var i = MOTS.map(function (m) { return m[0]; }).indexOf(d.mMot || ""); return L[i < 0 ? 0 : i]; };
  var FORMULES = [
    { v: "A", lab: "📋 Classique", mot: 1, t: function (e, d) { return "Nous avons " + mot(d, ["la profonde tristesse", "la profonde douleur", "l'immense chagrin", "le profond regret"]) + " de vous faire part du décès de"; } },
    { v: "B", lab: "🕊️ Avec tristesse", mot: 1, t: function (e, d) { return "C'est avec " + mot(d, ["une profonde tristesse", "une profonde douleur", "un immense chagrin", "un profond regret"]) + " que nous vous faisons part du décès de"; } },
    { v: "C", lab: "🤍 À tous ceux qui l'ont connu", mot: 1, t: function (e, d) { return "À tous ceux qui l'ont connu" + e + ", aimé" + e + " et estimé" + e + ", nous avons " + mot(d, ["la tristesse", "la profonde douleur", "l'immense chagrin", "le regret"]) + " de vous faire part du décès de"; } },
    { v: "D", lab: "🌿 Entouré des siens", t: function (e) { return "Entouré" + e + " de la tendre affection des siens, s'est endormi" + e; } },
    { v: "E", lab: "🙏 Il a plu au Seigneur", t: function () { return "Il a plu au Seigneur de rappeler à Lui"; } }];
  var formule = function (d) { return FORMULES.filter(function (f) { return f.v === d.mForm; })[0] || FORMULES[0]; };
  /* les mots de la cérémonie, selon le type choisi ; le premier est celui de toujours */
  var CEREMONIES = {
    rel: [["", "Cérémonie religieuse", "La cérémonie religieuse sera célébrée"], ["messe", "Messe d'enterrement", "La messe d'enterrement sera célébrée"], ["culte", "Culte d'adieu", "Le culte de reconnaissance et d'adieu sera célébré"]],
    civ: [["", "Cérémonie civile", "Une cérémonie civile aura lieu"], ["adieu", "Cérémonie d'adieu", "La cérémonie d'adieu aura lieu"], ["service", "Service civil d'adieu", "Un service civil d'adieu aura lieu"]],
    ent: [["", "Inhumation", "L'inhumation aura lieu"], ["enter", "Enterrement", "L'enterrement aura lieu"]],
    intim: [["", "Auront lieu", "bsèques auront lieu"], ["fait", "Ont déjà eu lieu", "bsèques ont eu lieu"]] };
  var ceremonie = function (d) { var L = CEREMONIES[d.ceremType]; return L ? (L.filter(function (c) { return c[0] === (d.mCerF || ""); })[0] || L[0])[2] : ""; };
  var CONDOLEANCES = { a: "Prière de s'abstenir de condoléances.", r: "Condoléances sur registre.", c: "Les cartes de condoléances peuvent être déposées à l'entrée de l'église." };
  var FLEURS = { c: "Ni fleurs ni couronnes", p: "Ni fleurs ni plaques", t: "Ni fleurs, ni plaques, ni couronnes", q: "Pas de plaque", n: "Fleurs naturelles uniquement" };
  function fleurs(d) {
    var f = FLEURS[d.mFleurs] || "", don = S(d.mDon).replace(/\.$/, "").replace(/^en faveur d(e |u |es |')/i, function (_, x) { return x === "u " ? "du " : x === "es " ? "des " : ""; });
    if (!don) return f ? f + "." : "";
    var pour = /^(du|des) /i.test(don) ? maj0(don) : /^le /i.test(don) ? "du " + don.slice(3) : /^les /i.test(don) ? "des " + don.slice(4) : (voy(don) ? "d'" : "de ") + don;
    return /^[cpt]$/.test(d.mFleurs || "") ? f + ", mais des dons en faveur " + pour + "." : (f ? f + ". Une urne sera mise à votre disposition pour recueillir vos dons" : "Les fleurs pourront être remplacées par des dons") + " en faveur " + pour + ".";
  }
  /* une citation tapée sans guillemets les reçoit */
  function citation(d) { var c = S(d.mCit); return !c || /[«"“]/.test(c) ? c : "« " + c + " »"; }
  var CITATIONS = [["Son souvenir", "« Ton souvenir restera à jamais gravé dans nos cœurs. »"], ["Sans bruit", "« Tu nous as quittés à l'image de ta vie, sans bruit, simplement et discrètement. »"], ["Les siens", "« Le bonheur des siens était sa vie. »"], ["Trop tôt", "« Tu nous as quittés bien trop tôt, nous laissant tous dans une immense peine. »"],
    ["Évangile", "« Je suis la résurrection et la vie. » Évangile de Jean"], ["Psaume 23", "« Je ne crains aucun mal, car tu es avec moi. » Psaume 23"], ["Psaume 31", "« Seigneur, j'ai fait de toi mon refuge. » Psaume 31"]];
  function modeles(d) {
    var e = fem(d) ? "e" : "", v = valeurs(d), D = d.mForm === "D", M = [], t = d.ceremType, C = String(d.mCirc || ""), met = function (k, x) { M.push({ k: k, tpl: x || "" }); };
    met("coms", "{coms}"); met("cit", citation(d)); met("form", formule(d).t(e, d));
    met("nom", "{civNom}" + (v.nee ? " né" + e + " {nee}" : "") + (v.surn ? " dit" + e + " « {surn} »" : ""));
    var circ = (C.indexOf("m") >= 0 ? ", des suites d'une longue et pénible maladie" : "") + (C.indexOf("e") >= 0 && !D ? ", entouré" + e + " des siens" : "");
    met("deces", (D ? "" : d.mForm === "E" ? "Décédé" + e + " " : "Survenu ") + (v.dodOu ? "{dodOu} " : "") + "le {dod}" + circ + (v.age ? (circ ? "," : "") + (C.indexOf("a") >= 0 ? (circ ? "" : ",") + " dans sa {annee} année" : " à l'âge de {age}") : "") + (C.indexOf("s") >= 0 ? ", muni" + e + " des sacrements de l'Église" : "") + ".");
    if (D) M[M.length - 1].tpl = M[M.length - 1].tpl.replace(/^le /, "Le ");
    var suite = d.suite === "inh" && t !== "ent" ? ", suivie de l'inhumation au cimetière {cim}" : "";
    var cer = ceremonie(d); if (/^(Le |Un )/.test(cer)) suite = suite.replace("suivie", "suivi");
    met("cer", { rel: cer + " le {cerDate} à {cerHeure} {cerOu}" + suite + ".", civ: cer + " le {cerDate} à {cerHeure} {cerOu}" + suite + ".",
      hom: "Un dernier hommage lui sera rendu le {cerDate} à {cerHeure} {cerOu}" + suite.replace("suivie", "suivi") + ".", pri: "Une prière sera dite le {cerDate} à {cerHeure} {cerOu}" + suite + ".",
      ent: cer + " le {cerDate} à {cerHeure} {cerOu}.", intim: (d.mVol ? "Selon sa volonté, ses o" : "Les o") + cer + " dans l'intimité familiale." }[t] || (t === "none" ? "" : "[type d'obsèques]"));
    met("crem", d.suite === "crem" && ["none", "intim", "ent"].indexOf(t) < 0 ? "Selon sa volonté, son corps sera crématisé." : "");
    var r = d.repose && d.repose !== "non" ? (avis(Object.assign({}, d, { avisOv: {} })).autoLines.repose || "") : "", x = d.reposeDes && r.indexOf("\n") > 0 ? r.split("\n") : [r, ""];
    met("repose", x[0] ? x[0].replace(/\.$/, "").replace(/^Repose /, "{civN} repose ") + (x[1] ? ", " + maj0(x[1]) : "") + "." : "");
    met("part", ""); M[M.length - 1].fam = lignes(d);
    met("souv", S(d.mSouv) ? (d.mSouvF ? "Une pensée pour " : "Nous rappelons à votre souvenir ") + S(d.mSouv).replace(/\.$/, "") + "." : "");
    met("merci", S(d.merci) ? "La famille remercie tout particulièrement " + S(d.merci).replace(/\.$/, "") + "." : "");
    met("fleurs", fleurs(d)); met("cond", CONDOLEANCES[d.mCond] || "");
    met("fin", "Le présent avis tient lieu de faire-part et de remerciements."); met("signe", "PF BURKHARD {signe}");
    return { L: M, v: v };
  }
  function maj0(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function remplir(tpl, v, html) {
    var E = html ? esc : function (x) { return x; };
    return E(tpl).replace(/\{(\w+)\}/g, function (_, k) { return v[k] ? (html ? '<mark class="v">' + E(v[k]) + "</mark>" : v[k]) : MANQUE[k] ? (html ? '<span class="miss" data-gof="' + CASE[k] + '">' + MANQUE[k] + "</span>" : "[" + MANQUE[k] + "]") : ""; })
      .replace(/\[([^\]<]+)\]/g, function (m, x) { return html ? '<span class="miss" data-gof="' + (/obsèques/.test(x) ? "ceremType" : "mFam") + '">' + x + "</span>" : m; });
  }
  function blocs(d) {
    var m = modeles(d), O = d.mOv || {};
    return m.L.map(function (b) { var ov = Object.prototype.hasOwnProperty.call(O, b.k), tpl = ov ? O[b.k] : b.tpl, o = { k: b.k, auto: b.tpl, tpl: tpl, ov: ov, fam: b.fam };
      if (b.fam && d.mFeuille) { o.txt = "De la part de :\n(voir la feuille jointe)"; o.html = '<span class="dp">De la part de :</span><span>voir la feuille jointe</span>' + (window.PFFEUILLEAVIS ? PFFEUILLEAVIS.pages(d) : []).map(function (u) { return '<img src="' + u + '" alt="">'; }).join(""); }
      else if (b.fam) { var L = b.fam.map(function (x) { return x + " ;"; }).concat(b.fam.length ? "Ainsi que de toute la famille." : "Toute la famille."); o.txt = "De la part de :\n" + L.join("\n"); o.html = '<span class="dp">De la part de :</span>' + L.map(function (x) { return "<span>" + remplir(x, {}, true) + "</span>"; }).join(""); }
      else { o.txt = remplir(tpl, m.v); o.html = remplir(tpl, m.v, true); }
      return o; });
  }
  /* le journal remet les communes et les jours en minuscules, et enchaîne après le nom : « survenu à son domicile de Forbach » */
  function imprime(d) {
    var C = [d.parCommune, d.lieuCommune, d.cerCommune, d.cimetiere, d.reposeCom, d.morgueCom, d.domicile].concat(prenoms(d.mCom)).map(function (c) { return up(c); }).filter(function (c, i, L) { return c && c !== up(d.nom) && L.indexOf(c) === i; }).sort(function (a, b) { return b.length - a.length; });
    return blocs(d).map(function (b) { var t = b.txt;
      if (b.k === "coms") t = t.replace(/ – /g, ", ");
      else if (b.k === "signe") t = t.replace(/^(PF BURKHARD) (.+)$/, function (_, a, x) { return a + " " + cap(x); });
      else if (b.k !== "nom" && b.k !== "cit") { C.forEach(function (c) { t = t.split(c).join(cap(c)); }); t = t.replace(/\b(LUNDI|MARDI|MERCREDI|JEUDI|VENDREDI|SAMEDI|DIMANCHE)\b/g, function (j) { return j.toLowerCase(); }); }
      if (b.k === "deces") t = t.replace(/^(Survenu|Décédé)/, maj0); if (b.k === "part") t = t.replace(/^(Ainsi que|Ses|Son|Sa) /gm, maj0);
      return { k: b.k, txt: t }; });
  }
  /* ce qui paraîtra, en un texte : sert à savoir si l'avis a changé depuis l'envoi */
  function empreinte(d) { return [d.mDate, d.mPhoto].concat(blocs(d).map(function (b) { return b.k === "part" && d.mFeuille ? "feuille " + d.mFeuille : b.txt; })).join("|"); }
  /* une phrase tapée → la même avec ses repères, pour qu'elle suive encore les cases */
  function reperes(txt, auto, v) {
    var K = (auto.match(/\{(\w+)\}/g) || []).map(function (x) { return x.slice(1, -1); }).sort(function (a, b) { return (v[b] || "").length - (v[a] || "").length; });
    K.forEach(function (k) { [v[k], MANQUE[k] && !v[k] ? MANQUE[k] : "", v[k] && k === "cerHeure" ? v[k].replace("h", " h ") : ""].some(function (x) { var i = x ? txt.indexOf(x) : -1; if (i < 0) return false; txt = txt.slice(0, i) + "{" + k + "}" + txt.slice(i + x.length); return true; }); });
    return txt;
  }
  function retoucher(k, txt) {
    var m = modeles(d), b = m.L.filter(function (x) { return x.k === k; })[0]; if (!b) return; d.mOv = d.mOv || {};
    var t = reperes(clean(txt), b.tpl, m.v); if (t === clean(b.tpl)) delete d.mOv[k]; else d.mOv[k] = t; save();
  }

  /* ---------- une heure ou un jour changé dans la phrase : partout, ou seulement ici ? ---------- */
  function ecarts(d) {
    var O = d.mOv || {}, m = modeles(d), R = [];
    m.L.forEach(function (b) { if (!Object.prototype.hasOwnProperty.call(O, b.k) || !O[b.k]) return; var t = O[b.k];
      [["cerHeure", /(?:^|\D)(\d{1,2})\s?h(?:eures?)?\s?(\d{2})?(?!\w)/i], ["cerDate", /(\d{1,2})(?:er)?\s+(\p{L}+)\s*(\d{4})?/u], ["dod", /(\d{1,2})(?:er)?\s+(\p{L}+)\s*(\d{4})?/u]].forEach(function (x) { var k = x[0]; if (b.tpl.indexOf("{" + k + "}") < 0 || t.indexOf("{" + k + "}") >= 0 || !d[k]) return;
        var g = x[1].exec(t.replace(/\{\w+\}/g, "·")), val = ""; if (g && k === "cerHeure" && +g[1] < 24) val = String(g[1]).padStart(2, "0") + ":" + (g[2] || "00");
        else if (g) { var mo = MOIS.indexOf(g[2].toLowerCase()); if (mo >= 0) val = (g[3] || d[k].slice(0, 4)) + "-" + String(mo + 1).padStart(2, "0") + "-" + String(g[1]).padStart(2, "0"); }
        if ((d._mVu || {})[k] === val + "|" + d[k]) return; R.push({ bloc: b.k, k: k, val: val, ici: val ? (k === "cerHeure" ? heure(val) : fdNoDay(val)) : "", la: k === "cerHeure" ? heure(d[k]) : fdNoDay(d[k]) }); }); });
    return R;
  }
  function compter(d) { if (!S(d.mFam)) return []; var p = lireFam(d.mFam, d.coeur), R = [];
    [["enf", "enfants", "nbEnf", "enfant"], ["pe", "pEnfants", "nbPEnf", "petit-enfant"], ["ape", "apEnfants", "nbAPEnf", "arrière-petit-enfant"]].forEach(function (x) { var n = nEnfants(d, x[1], x[2]), a = p[x[0]], s = function (q) { return q + " " + (q > 1 ? x[3].replace(/petit-/, "petits-") + "s" : x[3]); }; if (a && n && a !== n) R.push({ m: "L'avis mortuaire cite " + s(a) + ", la nécrologie " + s(n) + " : lequel est juste ?", k: x[2] }); });
    return R; }

  var COMMUNS = ["sexe", "prenom", "nom", "nomNaiss", "surnom", "dob", "dod", "ageMan", "lieuOn", "lieuType", "lieuCommune", "etab", "ceremType", "cerDate", "cerHeure", "cerLieu", "cerCommune", "suite", "cimetiere", "repose", "reposeTxt", "reposeCom", "morgueCom", "merci", "conjoint"];
  function controles(d) {
    var R = [], add = function (t, m, f) { R.push({ t: t, m: m, f: f }); }, noC = ["none", "intim"].indexOf(d.ceremType) >= 0, v = valeurs(d);
    var req = [["sexe", "Monsieur ou Madame"], ["prenom", "prénom"], ["nom", "NOM"], ["dod", "date du décès"], ["parCommune", "commune"], ["mDate", "date de parution"], ["mPhoto", "avec ou sans photo"], ["ceremType", "type d'obsèques"]];
    if (!noC) req.push(["cerDate", "date des obsèques"], ["cerHeure", "heure des obsèques"], ["cerLieu", "lieu des obsèques"], ["cerCommune", "commune des obsèques"]);
    if (["rel", "civ", "hom", "pri"].indexOf(d.ceremType) >= 0) req.push(["suite", "inhumation ou crémation"]); if (d.suite === "inh" && d.ceremType !== "ent" && !noC) req.push(["cimetiere", "commune du cimetière"]);
    var miss = req.filter(function (x) { return !S(d[x[0]]); }); if (!agence(d)) miss.push(["mAg", "agence qui signe"]);
    if (miss.length) add("err", miss.length === 1 ? "À remplir : " + miss[0][1] : miss.length + " champs à remplir : " + miss.map(function (x) { return x[1]; }).join(", "), miss.map(function (x) { return x[0]; }));
    if (d.mPhoto === "1" && !photoURL) add("err", "Photo prévue mais pas encore déposée", ["photoDrop"]);
    checks(d, build(d), today(), null).forEach(function (c) { if (isMiss(c) || !c.f.length || !c.f.every(function (k) { return COMMUNS.indexOf(k) >= 0; }) || /où repose|nom de naissance vide|^Conjoint :|conjoint vide/.test(c.m)) return; R.push({ t: c.t, m: c.m.replace(/^Avis de décès : /, ""), f: c.f }); });
    var n = new Date(), tard = n.getHours() * 60 + n.getMinutes() >= 16 * 60 + 30;
    if (d.mDate && d.dod && d.mDate < d.dod) add("err", "La parution est AVANT le décès", ["mDate"]);
    else if (d.mDate && d.mDate <= today() && !d._doneMort) add("err", "Date de parution déjà passée : le journal est sorti", ["mDate"]);
    else if (!d._doneMort && PFFERIE.alerte(d.mDate)) { var sj = PFFERIE.alerte(d.mDate); add(sj.t, sj.m, ["mDate"]); }
    else if (d.mDate === plus(1) && tard && !d._doneMort) add("err", "⏰ Il est plus de 16 h 30 : trop tard pour demain. Choisissez après-demain", ["mDate"]);
    else if (d.mDate === plus(1) && !d._doneMort) { var r = 16 * 60 + 30 - (n.getHours() * 60 + n.getMinutes()); if (r <= 60) add("warn", "⏰ Plus que " + r + " min pour demain (limite 16 h 30)", ["mDate"]); }
    if (d.mDate && d.cerDate && d.mDate > d.cerDate) add("warn", "Parution APRÈS les obsèques : c'est voulu ?", ["mDate", "cerDate"]);
    if (d.mCond === "c" && d.ceremType && d.ceremType !== "rel") add("warn", "Cartes de condoléances « à l'entrée de l'église » : la cérémonie n'est pas religieuse", ["mCond", "ceremType"]);
    if (d.mFeuille) { if (!PFFEUILLEAVIS.pages(d).length && !d._doneMort) add("err", "À remplir : la feuille de la famille, à reprendre", ["mFeuille"]); }
    else {
      if (/\[/.test(famille(d))) add("err", "Famille : choisissez « son fils » ou « sa fille »", ["mFam"]);
      if (!lignes(d).length) add("warn", "« De la part de » : personne n'est nommé", ["mFamVide"]);   /* dit à côté de l'aperçu, pas en orange sous une case encore vide */
      compter(d).forEach(function (x) { add("warn", x.m, ["mFam"]); });
    }
    var tout = blocs(d).filter(function (b) { return b.k !== "part"; }).map(function (b) { return b.txt; }).join(" "), faux = d.sexe === "M" ? "Madame " : d.sexe === "F" ? "Monsieur " : "";
    if (faux && up(d.nom) && tout.indexOf(faux + up(d.nom)) >= 0) add("err", "« " + faux + up(d.nom) + " » dans le texte alors que c'est " + (d.sexe === "M" ? "Monsieur" : "Madame"), ["sexe"]);
    ecarts(d).forEach(function (x) { add("warn", x.val ? (x.k === "cerHeure" ? "Heure" : "Date") + " différente : " + x.ici + " dans la phrase, " + x.la + " dans la nécrologie" : (x.k === "cerHeure" ? "L'heure (" : "La date (") + x.la + ") n'est plus dans la phrase retouchée", [x.k]); });
    return R;
  }

  /* ---------- le mail au service Carnet ---------- */
  /* 29/12/2026, cas réel : un avis renvoyé avec la photo, sans dire qu'il remplaçait le premier ni redonner la date. Les deux risquaient de paraître.
     Un avis déjà parti qu'on renvoie le dit donc en toutes lettres, avec ce qui change et la date de parution. */
  var NOMS = { mDate: "la date de parution", coms: "les communes", cit: "la citation", form: "la première phrase", nom: "le nom", deces: "le décès", cer: "la cérémonie", crem: "la crémation", repose: "le lieu de repos", part: "la famille", souv: "le souvenir", merci: "les remerciements", fleurs: "les fleurs et les dons", cond: "les condoléances", fin: "la dernière phrase", signe: "l'agence" };
  function change(d) {
    var A = String(d._mTx || "").split("|"), N = empreinte(d).split("|"), K = ["mDate", "mPhoto"].concat(blocs(d).map(function (b) { return b.k; }));
    if (A.length !== N.length || N.length !== K.length) return "";
    return noms(K.filter(function (k, i) { return A[i] !== N[i]; }).map(function (k) { return k === "mPhoto" ? (d.mPhoto === "1" ? "la photo, ajoutée" : "la photo, retirée") : NOMS[k] || k; }));
  }
  function premier(d) { var t = new Date(+d._doneMort), h = t.getHours() + " h " + String(t.getMinutes()).padStart(2, "0"); return { quand: t.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + " à " + h, court: t.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " à " + h, par: d._mVia === "site" ? "validé sur Libra Memoria" : "envoyé" }; }
  function mail(d) {
    var B = blocs(d).filter(function (b) { return S(b.txt); }), P = d.mPhoto === "1", c = compte(), texte = B.map(function (b) { return b.txt; }).join("\n\n"), q = jour(d.mDate), R = d._doneMort ? premier(d) : null, ch = R ? change(d) : "", cor = R ? "CORRECTION, REMPLACE L'AVIS DU " + R.court.toUpperCase() + " – " : "";
    var FE = d.mFeuille ? (PFFEUILLEAVIS.pages(d).length ? "La famille (« De la part de ») est écrite sur la feuille jointe." : "La famille (« De la part de ») ne change pas : comme sur la feuille déjà envoyée.") : "";
    if (FE && !PFFEUILLEAVIS.pages(d).length) B = B.map(function (b) { return b.k === "part" ? { k: "part", txt: "De la part de :\n(sans changement, comme sur la feuille déjà envoyée)" } : b; }), texte = B.map(function (b) { return b.txt; }).join("\n\n");
    var ou = " dans Le Républicain Lorrain le " + q + (c ? ", compte " + c : "") + (P ? ", avec la photo en pièce jointe." : ", sans photo.");
    var intro = "Bonjour,\n\n" + (R ? "Cet avis remplace celui " + R.par + " le " + R.quand + ", qui ne doit plus paraître." + (ch ? "\nCe qui change : " + ch + "." : "") + "\n\nÀ faire paraître" : "Voici un avis mortuaire à faire paraître") + ou + (FE ? "\n" + FE : ""), fin = "Merci de nous envoyer le " + (R ? "nouveau " : "") + "bon à tirer avant la parution.";
    var h = function (t) { return esc(t).replace(/\n/g, "<br>"); };
    return { objet: cor + "AVIS MORTUAIRE – PARUTION " + q.toUpperCase() + (c ? " – COMPTE " + c : "") + " – " + up(d.nom) + " " + cap(d.prenom) + (P ? " – AVEC PHOTO" : ""), texte: intro + "\n\n────────────\n" + texte + "\n────────────\n\n" + fin,
      seul: texte, html: h(intro) + '<div style="border:1px solid #d2d2d7;border-radius:10px;padding:16px 18px;margin:14px 0">' + B.map(function (b) { return '<p style="margin:0 0 10px' + (["coms", "nom", "form"].indexOf(b.k) >= 0 ? ";text-align:center" : b.k === "cit" ? ";text-align:right;font-style:italic" : "") + '">' + (["coms", "nom"].indexOf(b.k) >= 0 ? "<b>" + h(b.txt) + "</b>" : h(b.txt)) + "</p>"; }).join("") + "</div>" + h(fin) };
  }

  /* ---------- les étapes de la page ---------- */
  var depot = function () { return '<label class="drop" id="drop"><div class="ph">' + (photoURL ? '<img src="' + photoURL + '" alt="">' : "📷") + "</div><div><b>" + (photoURL ? "✅ Photo déposée" : "Déposer la photo ici") + '</b><div class="kbd">' + (photoURL ? "La même que pour la nécrologie. Cliquez pour la changer" : "Glissez la photo envoyée par la famille, ou cliquez pour la choisir") + '<br>Jamais de photo du corps</div></div><input type="file" id="photoFile" accept="image/*"></label>'; };
  var AJOUTS = function () { return [fem(d) ? ", son époux" : ", son épouse", ", son fils", ", sa fille", ", ses petits-enfants", ", son frère", ", sa sœur", "Ses beaux-frères et belles-sœurs", "Ses neveux et nièces"]; };
  var LIENS = [", ses arrière-petits-enfants", ", ses petits-enfants de cœur", ", son gendre", ", sa belle-fille", ", sa mère", ", son père", "Ses cousins et cousines", "Ses filleuls", "Ses amis"], AVEC = [" et son épouse", " et son époux", " et sa compagne", " et son compagnon"];
  /* ce que la personne vient de déplier, pour ce défunt seulement */
  var DEPLI = {}, ouvert = function (k) { return DEPLI[k] === d; }, deplier = function (k, t) { return '<button class="link" type="button" data-mplie="' + k + '">＋ ' + t + "</button>"; };
  /* choix courts à toucher : un seul à la fois, ou plusieurs ; retoucher un choix l'enlève */
  function puces(cle, L, plusieurs) {
    var v = String(d[cle] || "");
    return '<div class="mPuces" role="group">' + L.map(function (o) { var on = plusieurs ? v.indexOf(o[0]) >= 0 : v === o[0]; return '<button type="button" aria-pressed="' + on + '" class="' + (on ? "on" : "") + '" data-mch="' + cle + "|" + o[0] + (plusieurs ? "|+" : "") + '">' + esc(o[1]) + "</button>"; }).join("") + "</div>";
  }
  /* la phrase que règle chaque choix */
  var PHRASE = { mForm: "form", mMot: "form", mCit: "cit", mCirc: "deces", mCerF: "cer", mVol: "cer", mCond: "cond", mFleurs: "fleurs", mDon: "fleurs", mSouvF: "souv" };
  function reprendre(cle) { var k = PHRASE[cle]; if (!k || !d.mOv || !Object.prototype.hasOwnProperty.call(d.mOv, k)) return; delete d.mOv[k]; toast("✏️ Votre choix remplace la phrase retouchée", 5000); }
  var boutons = function (attr, L) { return '<div class="sugg">' + L.map(function (a) { return '<button type="button" ' + attr + '="' + esc(a) + '">＋ ' + esc(maj1(a.replace(/^,? /, ""))) + "</button>"; }).join("") + "</div>"; };
  var MERCIS = ["les infirmières à domicile", "son médecin traitant", "le personnel de l'hôpital", "le personnel de l'Ehpad", " pour leur gentillesse et leur dévouement"];
  var SUB = [
    { id: "mform", t: "Comment commence l'avis ?", ico: "✍️", keys: ["mForm", "mMot", "mCit", "mCirc", "surnom"], ok: function () { return true; },
      html: function () { var e = fem(d) ? "e" : ""; return '<div class="vgrid">' + FORMULES.map(function (f) { return '<div class="pick vopt' + ((d.mForm || "A") === f.v ? " on" : "") + '" data-k="mForm" data-v="' + f.v + '"><b>' + (f.v === "D" && e ? "🌿 Entourée des siens" : f.v === "C" && e ? "🤍 À tous ceux qui l'ont connue" : f.lab) + "</b><small>" + esc(f.t(e, d)) + "…</small></div>"; }).join("") + "</div>"
        + (formule(d).mot ? "<label>Avec le mot</label>" + puces("mMot", MOTS) : "")
        + "<label>Le décès, en plus de la date (facultatif)</label>" + puces("mCirc", [["s", "Muni" + e + " des sacrements de l'Église"], ["m", "Longue et pénible maladie"]].concat(d.mForm === "D" ? [] : [["e", "Entouré" + e + " des siens"]], valeurs(d).annee ? [["a", "« Dans sa " + valeurs(d).annee + " année »"]] : []), true)
        + (S(d.mCit) || ouvert("cit") ? inp("mCit", "Citation, en haut de l'avis", "« Ton souvenir… »") + sugg("mCit", CITATIONS.map(function (c) { return { t: c[0], v: c[1] }; })) : deplier("cit", "Ajouter une citation")); } },
    { id: "mplus", t: "En plus, si la famille le souhaite", ico: "🤍", keys: ["mCond", "mFleurs", "mDon", "mSouv", "mSouvF", "merci"], ok: function () { return true; },
      html: function () { var ve = d.situation === "veuf" && S(d.conjoint) && !S(d.mSouv) ? (fem(d) ? "son époux " : "son épouse ") + cap(S(d.conjoint).split(" ")[0]) : "", rel = !d.ceremType || d.ceremType === "rel" || d.mCond === "c";
        return "<label>Condoléances</label>" + puces("mCond", [["a", "Prière de s'abstenir"], ["r", "Sur registre"]].concat(rel ? [["c", "Cartes à l'entrée de l'église"]] : []))
          + "<label>Fleurs et plaques</label>" + puces("mFleurs", Object.keys(FLEURS).map(function (k) { return [k, FLEURS[k]]; }))
          + (S(d.mDon) || ouvert("don") ? inp("mDon", "Des dons en faveur de…", "la Ligue contre le cancer") : deplier("don", "Des dons à une association"))
          + inp("mSouv", (d.mSouvF ? "Une pensée pour" : "Nous rappelons à votre souvenir") + "…", "sa sœur Rose et son frère Louis") + (ve ? sugg("mSouv", [ve]) : "") + (S(d.mSouv) ? puces("mSouvF", [["", "Nous rappelons à votre souvenir"], ["p", "Une pensée pour"]]) : "")
          + inp("merci", "La famille remercie tout particulièrement…", "le personnel de l'Ehpad") + boutons("data-mmerci", MERCIS); } },
    { id: "mcer", t: "Les mots de la cérémonie", ico: "✍️", keys: ["mCerF", "mVol"], ok: function () { return true; },
      html: function () { var L = CEREMONIES[d.ceremType]; return L ? puces("mCerF", L) + (d.ceremType === "intim" ? puces("mVol", [["1", "Selon sa volonté"]], true) : "") : '<i data-msans="1"></i>'; } },
    { id: "menvoi", t: "L'avis", ico: "🗞️", keys: ["mPhoto", "photoDrop", "mFam", "mFamVide", "mFeuille", "conjoint", "enfants", "nbEnf", "pEnfants", "nbPEnf", "freres", "soeurs", "mDate", "parCommune", "mCom", "mAg"], ok: function () { return ready().ok; }, html: envoi }];
  var GROUPES = [
    { id: "g_defunt", t: "Le défunt", ico: "🕊️", ids: ["sexe", "nom", "naiss", "deces"] }, { id: "g_obs", t: "Les obsèques", ico: "⛪", ids: ["obseques", "mcer", "repose"] },
    { id: "g_plus", t: "En plus", ico: "✍️", ids: ["mform", "mplus"] }, { id: "envoi", t: "L'avis", ico: "🗞️", ids: ["menvoi"] }];
  /* la parution proposée : demain, après-demain passé 16 h 30, jamais un jour sans journal. Tant que personne ne l'a choisie, elle suit l'heure */
  function proposer() {
    var n = new Date(), dem = PFFERIE.parution(plus(n.getHours() * 60 + n.getMinutes() >= 16 * 60 + 30 ? 2 : 1));
    if (!d.mDate || (d.mDate === d._mProp && d.mDate < dem && !d._doneMort)) d.mDate = d._mProp = d.parDate && d.parDate >= dem ? d.parDate : dem;
    if (!S(d.parCommune)) d.parCommune = PFAVIS.commune() || S(d.domicile) || S(d.lieuCommune) || S(d.cerCommune);
    if (d.mCom == null && !d._doneMort && S(d.avCom)) d.mCom = prenoms(d.avCom).filter(function (v) { return up(v) !== up(d.parCommune); }).join(", "); /* les communes données pour l'avis de décès, sans les redemander */
  }
  function famillePart() {
    var L = famille(d), F = window.PFFEUILLEAVIS;
    if (F && d.mFeuille) return "<label>De la part de</label>" + F.html(d);
    return '<div class="mFa' + (S(d.mFam) || ouvert("fam") ? " on" : "") + '"><label for="mFam">De la part de</label><textarea id="mFam" data-mfam="1" data-k="mFam" class="mFam" rows="' + Math.max(4, L.split("\n").length + 1) + '" spellcheck="false" placeholder="Une personne par ligne&#10;' + (fem(d) ? "Paul EXEMPLE, son époux" : "Marie EXEMPLE née MODÈLE, son épouse") + "&#10;Julien, son fils et sa compagne Claire\">" + esc(L) + "</textarea>"
      + '<div class="mFaS">' + boutons("data-maj", AJOUTS()) + (ouvert("liens") ? boutons("data-maj", LIENS) + "<label>Avec, sur la même ligne</label>" + boutons("data-majl", AVEC) : deplier("liens", "Autres liens, conjoints"))
      + (S(d.mFam) && S(autoFam(d)) ? '<button class="link" type="button" data-mauto="fam">↩️ Reprendre la famille de la nécrologie</button>' : "") + "</div></div>" + (F ? F.html(d) : "");
  }
  /* une ligne déjà remplie, à toucher pour changer ; ouverte toute seule s'il y manque ou s'y contredit quelque chose */
  function ligne(k, t, v, keys, C, dedans) {
    if (ouvert(k) || !v || C.some(function (c) { return c.f.some(function (f) { return keys.indexOf(f) >= 0; }); })) return '<div class="mLo">' + dedans() + "</div>";
    return '<button type="button" class="mL no-pf" data-mplie="' + k + '"><span>' + t + "</span><b>" + esc(v) + "</b><i>Changer</i></button>";
  }
  function envoi() {
    proposer();
    var r = ready(), C = state().C, a = agence(d), c = compte(), ICI = SUB[SUB.length - 1].keys, L = window.PFLIBRA, site = L && L.surLeSite();
    var E = C.filter(function (x) { return !x.f.some(function (k) { return ICI.indexOf(k) >= 0; }); }), M = C.filter(isMiss)[0], ailleurs = M ? M.f.filter(function (k) { return ICI.indexOf(k) < 0; }) : [];
    if (M && ailleurs.length && E.indexOf(M) < 0) E.unshift(M); var n = E.length, p = E.filter(function (x) { return x.t === "err"; })[0] || E[0];
    var com = [S(d.parCommune)].concat(prenoms(d.mCom)).map(cap).filter(function (x, i, L) { return x && L.indexOf(x) === i; }).join(", ");
    return (n ? '<div class="issue warn" style="display:flex;align-items:center;gap:10px"><span style="flex:1">⚠️ ' + esc(p.m) + (n > 1 ? "<br><small>et " + (n - 1) + " autre" + (n > 2 ? "s" : "") + "</small>" : "") + '</span><button class="btn" type="button" data-mfix="1">Corriger</button></div>' : "")
      + (site ? "" : "<label>Photo dans le journal (payante)</label>" + pick("mPhoto", [{ v: "1", e: "📷", t: "Avec photo" }, { v: "0", e: "🚫", t: "Sans photo" }]) + (d.mPhoto === "1" ? depot() : "") + famillePart()
        + '<div class="mLs">' + ligne("jour", "Parution", d.mDate ? fdLong(d.mDate).replace(/ \d{4}$/, "") : "", ["mDate"], C, function () { return dateIn("mDate", "Date de parution") + sugg("mDate", [{ t: "Demain", v: plus(1) }, { t: "Après-demain", v: plus(2) }, { t: "Dans 3 jours", v: plus(3) }].filter(function (x) { return !PFFERIE.sansJournal(x.v); })); })
        + ligne("coms", "Communes", S(d.parCommune) ? com : "", ["parCommune", "mCom"], C, function () { return inp("parCommune", "Commune, en haut de l'avis", "Forbach") + tags("mCom", "Autres communes de la famille (facultatif)", "Verdun ↵"); })
        + ligne("ag", "Signé", a ? "Agence de " + AGENCES[a].t : "", ["mAg"], C, function () { return "<label>Agence qui signe l'avis</label>" + pick("mAg", [{ v: "forbach", e: "", t: "Forbach" }, { v: "behren", e: "", t: "Behren" }]).replace(new RegExp('class="pick" data-k="mAg" data-v="' + a + '"'), 'class="pick on" data-k="mAg" data-v="' + a + '"'); }) + "</div>"
        + (c ? "" : '<label>N° de compte Libra Memoria (une seule fois sur ce poste)</label><input id="mCompte" inputmode="numeric" autocomplete="off" placeholder="0000">'))
      + (site ? "" : d._doneMort ? '<button class="olbig done' + (r.ok ? "" : " locked") + '" type="button" id="mEnv" style="margin-top:16px">✅ Avis mortuaire parti à Libra Memoria · ' + hhmm(d._doneMort) + " <small>(recliquer = envoyer une correction)</small></button>"
        : d._brMort ? '<button class="olbig' + (r.ok ? "" : " locked") + '" type="button" id="mEnv" style="margin-top:16px">📝 En brouillon dans Outlook · ' + hhmm(d._brMort) + ' : pas encore parti <small>(recliquer = l\'envoyer d\'ici)</small></button><button class="olbig" type="button" id="mOk" style="margin-top:10px;background:#fff;color:#0071e3!important;border:2px solid #0071e3;box-shadow:none">✓ Je l\'ai envoyé depuis Outlook</button>' : "")
      + (L ? L.html(r.ok) : "")
      + (r.ok ? '<button class="link mCop" type="button" id="mCop">📋 Copier le texte</button>' : "");
  }
  /* « Il manque… » en bas de la page : on y va */
  function montrer() {
    var b = document.querySelector("#stepBox [data-mfix]"); if (b) { b.click(); return; }
    var c = blocking(state().C)[0], k = c && c.f[0]; if (!k) return;
    var B = document.getElementById("stepBox"), e = k === "photoDrop" ? B.querySelector("#drop") : k === "mFeuille" ? B.querySelector(".feBtn") : B.querySelector('[data-k="' + k + '"],[data-dk="' + k + '"]'); if (!e) return;
    e = e.closest(".picks") || e; e.scrollIntoView({ block: "center", behavior: "smooth" }); e.classList.remove("mIci"); void e.offsetWidth; e.classList.add("mIci"); if (e.matches("input,textarea")) e.focus({ preventScroll: true });
  }

  /* ---------- l'aperçu : on touche une phrase, on l'adapte ---------- */
  function onglets() { return '<div class="mTabs"><button type="button" data-mvue="m" class="' + (vue === "m" ? "on" : "") + '">🗞️ Avis mortuaire</button><button type="button" data-mvue="n" class="' + (vue === "n" ? "on" : "") + '">📰 Nécrologie</button></div>'; }
  function apercu() {
    if (vue === "n") return onglets() + paper(state().o);
    var X = ecarts(d), B = blocs(d);
    return onglets() + '<div class="meta"><span data-gof="mDate" style="cursor:pointer">📅 ' + (d.mDate ? esc(fdLong(d.mDate)) : "date ?") + '</span><span data-gof="mPhoto" style="cursor:pointer">' + (d.mPhoto === "1" ? "📷 Avec photo" : d.mPhoto === "0" ? "🚫 Sans photo" : "photo ?") + "</span></div>"
      + '<div class="mAvis">' + (d.mPhoto === "1" ? '<div class="mPh">' + (photoURL ? '<img src="' + photoURL + '" alt="">' : "📷<br>photo à déposer") + "</div>" : "") + B.map(function (b) {
        if (b.fam) return '<div class="mb part" data-mpart="1">' + b.html + "</div>"; if (!b.auto && !b.ov) return "";
        var vide = !S(b.txt), h = '<div class="mb ' + b.k + (b.ov ? " ov" : "") + (vide ? " vide" : "") + '"><div class="mt" contenteditable="true" spellcheck="true" lang="fr" role="textbox" aria-label="Phrase à adapter" data-mb="' + b.k + '">' + (vide ? "" : b.html) + "</div>" + (b.ov ? '<button type="button" class="mR" data-mauto="' + b.k + '">↩️ ' + (vide ? "phrase retirée, la remettre" : "texte d'origine") + "</button>" : "") + "</div>";
        X.filter(function (x) { return x.bloc === b.k && x.val; }).forEach(function (x) { h += '<div class="mQ"><b>' + x.ici + " au lieu de " + x.la + '</b><button type="button" data-mpar="' + x.k + "|" + x.val + '">Changer partout</button><button type="button" class="g" data-mici="' + x.k + "|" + x.val + '">Seulement ici</button></div>'; });
        return h; }).join("") + "</div>" + '<p class="mAide">✏️ Touchez une phrase pour l\'adapter. Les noms, dates et heures continuent de suivre.</p>';
  }
  function brancherApercu(P) {
    P.querySelectorAll("[data-mb]").forEach(function (e) { var avant = e.innerText;
      e.onkeydown = function (ev) { ev.stopPropagation(); if (ev.key === "Enter") { ev.preventDefault(); e.blur(); } else if (ev.key === "Escape") { e.innerText = avant; e.blur(); } };
      e.onpaste = function (ev) { ev.preventDefault(); ev.stopPropagation(); document.execCommand("insertText", false, (ev.clipboardData.getData("text/plain") || "").replace(/\s+/g, " ")); };
      e.onblur = function () { if (clean(e.innerText) === clean(avant)) return; retoucher(e.dataset.mb, e.innerText); renderStep(); }; });
    P.querySelectorAll(".miss").forEach(function (m) { m.contentEditable = "false"; });
  }
  function brancher(B) {
    document.body.classList.toggle("mMort", MODE === "mort");
    if (window.PFFEUILLEAVIS) PFFEUILLEAVIS.brancher(B);
    var T = B.querySelector("[data-mfam]"); if (T) { ["pointerdown", "input"].forEach(function (e) { T.addEventListener(e, function () { DEPLI.fam = d; T.closest(".mFa").classList.add("on"); }); });   /* les liens tout prêts n'arrivent que si l'on tape */
      T.onchange = null; T.oninput = function () { d.mFam = T.value; if (T.value.trim() === autoFam(d).trim()) d.mFam = ""; lierFam(d); renderSide(); }; T.onkeydown = function (ev) { ev.stopPropagation(); }; }
    B.querySelectorAll("[data-maj]").forEach(function (b) { b.onclick = function () { var a = b.dataset.maj, t = T.value.replace(/\s+$/, ""), i = t ? t.length + 1 : 0; T.value = (t ? t + "\n" : "") + a; T.oninput(); T.rows = Math.max(4, T.value.split("\n").length + 1); T.focus(); var c = /^,/.test(a) ? i : T.value.length; T.setSelectionRange(c, c); }; });
    B.querySelectorAll("[data-majl]").forEach(function (b) { b.onclick = function () { var t = T.value, p = T.selectionStart || t.length, f = t.indexOf("\n", p); if (f < 0) f = t.length; var g = t.slice(0, f).replace(/[\s;,.]+$/, "") + b.dataset.majl + " "; T.value = g + t.slice(f); T.oninput(); T.focus(); T.setSelectionRange(g.length, g.length); }; });
    B.querySelectorAll("[data-msans]").forEach(function (x) { x.closest(".sec").remove(); });   /* hommage, prière, sans obsèques : rien à choisir */
    ["mCit", "mDon"].forEach(function (k) { var x = B.querySelector('input[data-k="' + k + '"]'); if (x) x.addEventListener("input", function () { reprendre(k); }); });
    var j = B.querySelector('[data-dk="mDate"]'); if (j) j._pfRac = 1;   /* ses raccourcis à elle : « Aujourd'hui » n'existe pas pour une parution (lib/partout.js) */
    var c = B.querySelector("#mCompte"); if (c) c.onchange = function () { var n = c.value.replace(/\D/g, ""); if (n) { try { localStorage.setItem(CLE_COMPTE, n); } catch (e) {} renderStep(); } };
    B.querySelectorAll('[data-k="mAg"]').forEach(function (p) { p.addEventListener("click", function () { try { localStorage.setItem("burkhard-mort-agence", p.dataset.v); } catch (e) {} }); });
    B.querySelectorAll('[data-k="mPhoto"]').forEach(function (p) { p.addEventListener("click", function () { if (d.mPhoto === "1" && !d.photo) { d.photo = "1"; save(); } }); });
  }
  /* avant que la page ne range le choix : une phrase retouchée à la main ne doit pas le cacher */
  document.addEventListener("click", function (ev) { var t = MODE === "mort" && ev.target.closest && ev.target.closest('.pick[data-k="mForm"],[data-sk="mCit"]'); if (t) reprendre(t.dataset.k || t.dataset.sk); }, true);
  function remercier(v) {
    var t = S(d.merci).replace(/\.$/, ""), i = t.indexOf(" pour leur "), fin = i >= 0 ? t.slice(i) : "", x = i >= 0 ? t.slice(0, i) : t;
    if (/^ pour/.test(v)) return x ? x + (fin ? "" : v) : ""; if (x.indexOf(v) >= 0) return t;
    return (x ? x.replace(/ et (?!.* et )/, ", ") + " et " : "") + v + fin;
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest && ev.target.closest("[data-mvue],[data-mauto],[data-mpar],[data-mici],[data-mpart],[data-mch],[data-mplie],[data-mmerci],[data-mfix],#mCop,#mEnv,#mOk"); if (!t) return; var x = t.dataset;
    if (x.mvue) { vue = x.mvue; renderSide(); }
    else if (x.mauto) { if (x.mauto === "fam") { d.mFam = ""; } else if (d.mOv) delete d.mOv[x.mauto]; save(); renderStep(); }
    else if (x.mpar || x.mici) { var p = (x.mpar || x.mici).split("|"), k = p[0], v = p.slice(1).join("|"); if (x.mici) { d._mVu = d._mVu || {}; d._mVu[k] = v + "|" + d[k]; }
      else { var X = ecarts(d).filter(function (y) { return y.k === k; })[0]; d[k] = v; if (X) { var tx = d.mOv[X.bloc], val = valeurs(d); if (k === "cerHeure") tx = tx.replace(/(^|\D)\d{1,2}\s?h(?:eures?)?\s?(?:\d{2})?(?!\w)/i, "$1{cerHeure}"); else tx = tx.replace(k === "cerDate" ? /(?:(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+)?\d{1,2}(?:er)?\s+\p{L}+(?:\s*\d{4})?/iu : /\d{1,2}(?:er)?\s+\p{L}+(?:\s*\d{4})?/u, "{" + k + "}"); d.mOv[X.bloc] = tx; retoucher(X.bloc, remplir(tx, val)); }
        toast("✅ Changé partout : " + (k === "cerHeure" ? heure(v) : fdLong(v)), 4000); } save(); renderStep(); }
    else if (x.mpart) { var i = STEPS.findIndex(function (s) { return s.keys.indexOf("mFam") >= 0; }); if (i >= 0) { if (cur !== i) goStep(i); setTimeout(function () { var T = document.getElementById("mFam"); if (T) T.focus(); }, 60); } }
    else if (x.mch) { var q = x.mch.split("|"), av = String(d[q[0]] || ""); reprendre(q[0]); d[q[0]] = q[2] ? (av.indexOf(q[1]) >= 0 ? av.replace(q[1], "") : av + q[1]) : av === q[1] ? "" : q[1]; save(); renderStep(); }
    else if (x.mplie) { DEPLI[x.mplie] = d; renderStep({ cit: "mCit", don: "mDon", liens: "mFam", coms: "parCommune" }[x.mplie]); }
    else if (x.mfix) { var K = SUB[SUB.length - 1].keys, V = state().C.filter(function (c) { return c.t === "err"; }).concat(state().C), f = ""; V.some(function (c) { f = c.f.filter(function (k) { return K.indexOf(k) < 0; })[0] || ""; return !!f; }); if (f) goStep(stepOf(f)); }
    else if (x.mmerci) { d.merci = remercier(x.mmerci); save(); renderStep(); }
    else if (t.id === "mCop") copy(mail(d).seul, "✅ Texte copié : collez-le sur le site Libra Memoria");
    else if (t.id === "mOk") { d._doneMort = Date.now(); d._mVia = ""; d._brMort = 0; d._mTx = empreinte(d); if (window.PFFEUILLEAVIS) PFFEUILLEAVIS.vider(); save(); necEnvoi.mortNote("envoyé depuis Outlook"); renderStep(); }
    else if (t.id === "mEnv") { ev.preventDefault(); if (t.classList.contains("locked")) { var q = ready().E[0]; if (q) { toast("🔒 " + q.m); if (q.f[0] !== "mAg") goStep(stepOf(q.f[0])); } } else necEnvoi.mort().then(function () { renderStep(); }); }
  });

  var st = document.createElement("style"); st.textContent =
    ".mTabs{display:flex;gap:4px;background:#e9e9ee;border-radius:12px;padding:3px;margin:0 0 12px}.mTabs button{flex:1;min-height:44px;border:0;background:none;border-radius:9px;font:inherit;font-weight:650;font-size:16px;color:#1d2b4a;cursor:pointer}.mTabs button.on{background:#fff;color:#0071e3;box-shadow:0 1px 3px rgba(0,0,0,.12)}"
    + ".mAvis{background:#fff;border:1px solid #dcdce1;border-radius:14px;padding:22px 20px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.45;color:#1d1d1f}.mAvis .mb{margin:0 0 10px}.mAvis .mt{border-radius:8px;padding:3px 8px;margin:0 -8px;outline:0;cursor:text;overflow-wrap:break-word}.mAvis .mt[contenteditable]:hover{background:#f2f7fd}.mAvis .mt[contenteditable]:focus{background:#e8f1fd;box-shadow:0 0 0 2px #0071e3}"
    + ".mAvis .coms,.mAvis .form,.mAvis .nom{text-align:center;text-wrap:balance}.mAvis .coms{font-weight:700;letter-spacing:.02em}.mAvis .nom{font-weight:700;font-size:21px}.mAvis .signe{text-align:center;text-wrap:balance;font-weight:700;margin:14px 0 0}.mAvis .part{cursor:pointer;border-radius:8px;padding:3px 8px;margin:0 -8px 10px}.mAvis .part:hover{background:#f2f7fd}.mAvis .part span{display:block}.mAvis .dp{font-weight:700}"
    + ".mAvis .mPh{width:96px;height:122px;margin:0 auto 12px;border-radius:6px;background:#eceef2;overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;font:12px/1.3 -apple-system,Arial,sans-serif;color:#5f6677}.mAvis .mPh img{width:100%;height:100%;object-fit:cover}"
    + ".mAvis .mR{display:inline-block;border:0;background:none;color:#0071e3;font:600 14px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;padding:8px 0;cursor:pointer}.mAvis .vide .mt{display:none}.mQ{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fff4e5;border-radius:12px;padding:10px 12px;margin:0 0 12px;font:16px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#1d2b4a}.mQ b{flex:1 1 100%}.mQ button{flex:1 1 0;min-height:44px;border:0;border-radius:11px;padding:0 14px;font:inherit;font-weight:650;background:#0071e3;color:#fff;cursor:pointer}.mQ .g{background:#fff;color:#0071e3}"
    + ".mPuces{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0}.mPuces button{min-height:44px;padding:8px 14px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:#1d1d1f;font:inherit;font-size:16px;line-height:1.25;text-align:left;cursor:pointer}.mPuces button.on{border-color:#0071e3;background:#e8f1fd;color:#0071e3;font-weight:650}.mPuces button.on:before{content:'✓ '}.mAvis .cit{text-align:right;font-style:italic}button.link[data-mplie]{display:flex;align-items:center;min-height:44px;margin:4px 0 0}"
    + ".mFa .mFaS{display:none}.mFa.on .mFaS{display:block}.mLs{margin:18px 0 0;border:1px solid #d2d2d7;border-radius:14px;overflow:hidden}.mL{display:flex!important;align-items:center;gap:12px;width:100%;min-height:54px!important;margin:0!important;padding:8px 16px!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important;font:inherit;font-size:17px;text-align:left;color:#1d1d1f!important;cursor:pointer}.mLs>*+*{border-top:1px solid #e5e5ea!important}.mL span{color:#5f6677;flex:none}.mL b{flex:1;font-weight:650;text-align:right;overflow-wrap:anywhere}.mL i{flex:none;font-style:normal;font-weight:600;font-size:16px;color:#0071e3}.mLo{padding:2px 16px 16px}.mCop{display:flex;align-items:center;min-height:44px;margin:8px 0 0}"
    + "@media(max-width:640px){body.mMort .nlCap,body.mMort .step>h2{display:none!important}body.mMort #chips:not(#pf):not(#pf_){grid-template-columns:repeat(4,minmax(0,1fr))!important}}"
    + ".mIci{animation:mIci 1.4s}@keyframes mIci{30%{box-shadow:0 0 0 4px rgba(0,113,227,.45);border-radius:14px}}.mAvis .part img{display:block;width:100%;margin:8px 0 0;border-radius:8px;border:1px solid #dcdce1}"
    + ".mAide{margin:10px 4px 0;font-size:15px;color:#5f6677}.mFam{min-height:120px;line-height:1.55!important;font-size:18px!important}.mAvis mark.v{background:#fff1b8;color:inherit;border-radius:3px}.nohl .mAvis mark.v{background:none}";
  document.head.appendChild(st);

  window.PFMORT = { MAIL: MAIL, SUB: SUB, GROUPES: GROUPES, COMMUNES: ["sexe", "nom", "naiss", "deces", "obseques", "repose"], blocs: blocs, valeurs: valeurs, imprime: imprime, empreinte: empreinte, agence: function (d) { return AGENCES[agence(d)]; }, autoFam: autoFam, lireFam: lireFam, lierFam: lierFam, controles: controles, compter: compter, ecarts: ecarts, retoucher: retoucher, mail: mail, compte: compte, apercu: apercu, brancherApercu: brancherApercu, brancher: brancher, montrer: montrer };
})();
