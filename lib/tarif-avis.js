/* 24/12/2026 (l'agence : « en remplissant sur Libra Memoria, on a le tarif qui sort directement ») : le prix de l'AVIS MORTUAIRE, pendant qu'on l'écrit.

   LA RÈGLE DU JOURNAL (avis sur 2 colonnes) : le prix ne dépend que de la HAUTEUR de l'avis imprimé, par tranche de 10 mm.
   La photo coûte un forfait et prend 34 mm de haut : elle fait donc aussi monter la tranche. La signature de l'agence n'est pas comptée.
   Le calcul remet le texte en lignes comme le journal (largeur des lettres, interligne, blancs entre les paragraphes, mesurés sur les bons à tirer
   de novembre et décembre 2026), additionne les hauteurs, puis lit la grille de prix.
   C'est une ESTIMATION : le journal ajuste ses blancs à la main, une tranche d'écart reste possible. Le prix ferme est sur le bon à tirer.
   Comparé à 19 vrais bons à tirer, dont 7 après le réglage (aucun n'est dans ce dépôt) : 18 prix justes au centime, 1 à une tranche près.

   AUCUN PRIX DANS CE DÉPÔT PUBLIC : ce sont les conditions de l'agence. La grille est rangée chez elle, site SharePoint PFBurkhard, fichier FICHIER
   ci-dessous, lue après connexion (lecture seule) et gardée sur l'appareil (localStorage « pfb_tarif_avis »), relue une fois par jour :
     {"v":1, "annee":2026, "grille":{"30":prix HT,"40":…}, "photo":forfait HT, "signature":mm non comptés}
   Le journal change ses prix : modifier ce fichier, rien ici.
   ?demo : prix inventés, tant que l'appareil n'a jamais lu les vrais.

     PFTARIF.avis(blocs, photo) → {mm, ht, ttc, moins, plus}, ou null sans grille   blocs = PFMORT.imprime(d) ; moins et plus = avec une ligne de moins, de plus
     PFTARIF.page(blocs, photo) → l'avis mis en lignes comme dans le journal, pour le dessiner (lib/bon-a-tirer.js), même sans grille
     PFTARIF.etat()             → "ok" | "exemple" | "attente" | "non" (pas connecté) | "ko" (fichier illisible ou Microsoft en panne)
     PFTARIF.lire()             → lance la lecture si besoin ; l'événement « pftarif » prévient quand l'état change · PFTARIF.reessayer()
     PFTARIF.annee() · PFTARIF.euros(309.6) → "309,60 €" */
(function () {
  "use strict";
  if (window.PFTARIF) return;
  var TVA = 1.2, TOLERE = 1;   /* en mm ; TOLERE : le journal fait tenir 1 mm de trop en resserrant ses blancs */
  var FICHIER = "Modèles appli (ne pas modifier)/Tarif avis mortuaire (ne pas modifier).json", CLE = "pfb_tarif_avis", VIEUX = 24 * 3600e3;
  var EXEMPLE = { annee: new Date().getFullYear(), grille: { 30: 100, 40: 130, 50: 160, 60: 190, 70: 220, 80: 250, 90: 280, 100: 310 }, photo: 30, signature: 10 };   /* inventé */

  /* ---------- la grille de prix de l'agence ---------- */
  var demo = false; try { demo = new URLSearchParams(location.search).has("demo") || sessionStorage.getItem("pfb_demo") === "1"; } catch (e) {}
  function valable(o) {
    var H = o && o.grille && typeof o.grille === "object" ? Object.keys(o.grille).map(Number) : [];
    return H.length > 1 && Number(o.annee) > 2000 && o.photo >= 0 && o.signature >= 0 && H.every(function (h, i) { return h > 0 && o.grille[h] > (i ? o.grille[H[i - 1]] : 0); });
  }
  var T = null; try { T = JSON.parse(localStorage.getItem(CLE) || "null"); } catch (e) {} if (!valable(T)) T = null;
  var ETAT = T ? "ok" : demo ? "exemple" : "attente", COURS = false, MINUTEUR = 0;
  function tarif() { return T || (demo ? EXEMPLE : null); }
  function dire(e) { if (T) e = "ok"; if (e === ETAT) return; ETAT = e; try { document.dispatchEvent(new CustomEvent("pftarif")); } catch (x) {} }
  /* la connexion est celle de necro/index.html (necEnvoi) ; jamais de fenêtre Microsoft ici */
  async function telecharger() {
    if (COURS) return; COURS = true;
    try {
      if (!window.necEnvoi && document.readyState !== "complete") await new Promise(function (ok) { window.addEventListener("load", ok, { once: true }); });
      var j = await necEnvoi.jetonLecture(); if (!j) { dire("non"); return; }
      var r = await fetch("https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/drive/root:/" + FICHIER.split("/").map(encodeURIComponent).join("/") + ":/content", { headers: { Authorization: "Bearer " + j }, cache: "no-store" });
      if (!r.ok) throw new Error("tarif " + r.status);
      var o = await r.json(); if (!valable(o)) throw new Error("grille illisible");
      T = { annee: Number(o.annee), grille: o.grille, photo: Number(o.photo), signature: Number(o.signature), t: Date.now() };
      try { localStorage.setItem(CLE, JSON.stringify(T)); } catch (e) {}
      ETAT = ""; dire("ok");
    } catch (e) { console.warn("tarif de l'avis mortuaire", e); dire("ko"); }
    finally { COURS = false; if (ETAT !== "non" && MINUTEUR) { clearInterval(MINUTEUR); MINUTEUR = 0; } }
  }
  /* pas encore connecté : on regarde à nouveau, la connexion peut venir d'un autre bouton de la page */
  var LANCE = false;
  function lire() { if (LANCE || demo || (T && Date.now() - (T.t || 0) < VIEUX)) return; LANCE = true; telecharger(); if (!T) MINUTEUR = setInterval(function () { if (ETAT === "non") telecharger(); }, 2000); }
  function reessayer() { if (demo || COURS) return; dire("attente"); telecharger(); }

  /* ---------- la mise en page du journal, en points (1 mm = 2,835 pt) ---------- */
  var MM = 72 / 25.4, LARGEUR = 154.2, SERRE = 1.14, LIBRE = 1.04, TEXTE = 7.5, TITRE = 8.54, NOM = 10.88;   /* SERRE : dans les phrases justifiées, le journal resserre les lettres pour gagner une ligne */
  var LIGNE = 8.5, TITRE_LIGNE = 9.75, NOM_LIGNE = 11, HAUT = 20.8, PHOTO_HAUT = 96.4, FILET = 24.05, BAS = 3.9;
  var BLANC = { form: 10.4, nom: 20.75, nee: 6.5, deces: 10.65, neeDeces: 12.6, cer: 11.33, crem: 8.5, repose: 8.5, part: 11.33, souv: 11.88, merci: 11.88, fin: 11.88, cit: 10.4, apresCit: 11.33, reco: 11.33 };   /* reco : fleurs, dons, condoléances */
  /* largeur des lettres, en millièmes du corps ; une lettre accentuée a la largeur de la lettre nue */
  function table(t) { var R = {}; Object.keys(t).forEach(function (n) { t[n].split("").forEach(function (c) { R[c] = Number(n); }); }); return R; }
  var FIN = table({ 190: "'", 250: ".,’", 265: "-", 271: "j", 292: "il ;:!", 313: "f", 333: "t", 350: "()", 354: "J", 396: "rI", 417: "s", 458: "/", 500: "cegyz", 510: "–", 521: "avx", 562: "bq0123456789«»", 583: "dkopu?", 604: "hnFS", 625: "PT", 667: "L", 688: "E", 708: "BR", 729: "CYZ", 750: "AKVX", 792: "wU", 833: "D", 854: "GNOQ", 875: "mHœ", 917: "&", 979: "M", 1042: "W", 1125: "Œ" });
  var GRAS = table({ 222: " ", 270: "’'", 288: "ij,", 300: ".;:", 319: "I", 341: "l", 358: "f()", 363: "t", 426: "-", 475: "cr", 489: "z", 504: "s", 516: "J", 521: "v", 536: "a", 543: "Z", 556: "ox0123456789–", 565: "egbdpq", 579: "hnu", 585: "T", 598: "SFYV", 609: "CE", 630: "PX", 640: "OQ", 652: "ABDR", 655: "UGL", 677: "HK", 700: "N", 780: "w", 808: "M", 880: "mWœŒ" });
  function large(t, T, corps) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").split("").reduce(function (s, c) { return s + (T[c] || 560); }, 0) * corps / 1000; }
  /* un texte coupé en lignes ; un mot composé peut se couper après son trait d'union */
  function couper(t, T, corps, max) {
    t = String(t || "").trim(); if (!t) return []; var R = [""], x = 0, blanc = large(" ", T, corps);
    t.split(/\s+/).forEach(function (mot) { mot.split(/-(?=[^\s\d])/).forEach(function (m, i, P) { m += i < P.length - 1 ? "-" : ""; var w = large(m, T, corps), e = i || !x ? 0 : blanc; if (x && x + e + w > max) { R.push(m); x = w; } else { R[R.length - 1] += (e ? " " : "") + m; x += e + w; } }); });
    return R;
  }
  var phrase = function (t) { return couper(t, FIN, TEXTE, LARGEUR * SERRE); }, libre = function (t) { return couper(t, FIN, TEXTE, LARGEUR * LIBRE); };

  /* l'avis en lignes : R.L = les lignes {t, y : bas de la ligne, k : bloc, p : n° du paragraphe, s : son style}, R.mm = la hauteur facturée */
  function composer(B, photo) {
    var X = {}, y = HAUT, n = 0, L = [], P = 0, ph = 0, ajoute = function (k, blanc, T, pas, s, colle) { if (!T.length) return; if (!colle) n++; T.forEach(function (t, i) { var suite = k === "souv" && t.charAt(0) === "_"; y += suite ? 8.3 : i ? pas : blanc; L.push({ t: suite ? t.slice(1) : t, y: y, k: k, p: n, s: s, fin: i === T.length - 1 }); }); };
    B.forEach(function (b) { X[b.k] = String(b.txt || "").trim(); });
    var c = couper(X.coms, GRAS, TITRE, LARGEUR); ajoute("coms", 0, c.length ? c : [""], TITRE_LIGNE, "titre");
    ajoute("cit", BLANC.cit, libre(X.cit), LIGNE, "cit"); ajoute("form", X.cit ? BLANC.apresCit : BLANC.form, libre(X.form), LIGNE, "libre");
    var dit = /^(.*?)\s+(dite?\s+«.+»)$/.exec(X.nom || ""), seul = dit ? dit[1] : X.nom || "", q = /^(.*?)\s+(née?\s.+)$/.exec(seul), nee = (q ? libre(q[2]) : []).concat(dit ? libre(dit[2]) : []), N = couper(q ? q[1] : seul, GRAS, NOM, LARGEUR), civ = /^(Monsieur|Madame)\s+(.+)$/.exec(q ? q[1] : seul);
    if (N.length === 2 && civ && large(civ[2], GRAS, NOM) <= LARGEUR) N = [civ[1], civ[2]];
    ajoute("nom", BLANC.nom, N, NOM_LIGNE, "nom"); ajoute("nom", BLANC.nee, nee, LIGNE, "centre", true);
    if (photo) { ph = y; P = n; y += PHOTO_HAUT; }
    ajoute("deces", nee.length ? BLANC.neeDeces : BLANC.deces, phrase(X.deces), LIGNE, "phrase");
    ["cer", "crem", "repose"].forEach(function (k) { ajoute(k, BLANC[k], phrase(X[k]), LIGNE, "phrase", k !== "cer"); });
    if (X.part) { var F = X.part.split("\n"); ajoute("part", BLANC.part, F.slice(0, 1), 0, "libre"); ajoute("part", BLANC.part, F.slice(1).reduce(function (s, l) { return s.concat(libre(l)); }, []), LIGNE, "libre", true); }
    /* « à votre souvenir » : chaque prénom est mis en gras, seul sur sa ligne */
    if (X.souv) ajoute("souv", BLANC.souv, X.souv.split(/((?:,|\s+et)\s+(?=(?:sa|son|ses|leurs?)\s))/).reduce(function (R, t, i, A) { if (i % 2 || !t) return R; t = (i ? A[i - 1].replace(/^,/, "").trim() + " " : "").trimStart() + t; var m = /^(.*?(?:sa|son|ses|leurs?)\s+[^\p{Lu}]*)(\p{Lu}.*)$/u.exec(t); if (!m) return R.concat([t, ""]); var f = /^(.+?)\s+((?:décédé|disparu|enlevé|parti)e?s?\s.*)$/.exec(m[2]); return R.concat([m[1].trim()], f ? ["*" + f[1], "_" + f[2]] : ["*" + m[2]]); }, []), 10.6, "libre");
    ajoute("merci", BLANC.merci, phrase(X.merci), LIGNE, "phrase"); ajoute("fleurs", BLANC.reco, phrase(X.fleurs), LIGNE, "phrase"); ajoute("cond", X.fleurs ? LIGNE : BLANC.reco, phrase(X.cond), LIGNE, "phrase", !!X.fleurs);
    ajoute("fin", X.fleurs || X.cond ? BLANC.reco : BLANC.fin, libre(X.fin), LIGNE, "libre");
    var signe = X.signe ? (tarif() || EXEMPLE).signature : 0;
    return { L: L, n: n, ph: ph, apres: P, bas: y, signe: signe, texteSigne: X.signe || "", mm: (y + (X.signe ? FILET : 0) - BAS) / MM - signe };
  }
  var hauteur = function (B, photo) { return composer(B, photo).mm; }, tranche = function (mm) { return Math.ceil((mm - TOLERE) / 10) * 10; };
  function ht(mm, photo) {
    var t = tarif(), H = Object.keys(t.grille).map(Number), n = H.length, der = H[n - 1], h = tranche(mm), G = t.grille;
    var pas = (G[der] - G[H[n - 2]]) / (der - H[n - 2]);
    return (h > der ? G[der] + (h - der) * pas : G[H.filter(function (x) { return x >= h; })[0]]) + (photo ? t.photo : 0);   /* plus haut que la grille : on prolonge au même pas */
  }
  var prix = function (mm, photo) { return Math.round(ht(mm, photo) * TVA * 100) / 100; };

  /* ---------- les lignes, prêtes à dessiner : chaque mot à sa place, en points ----------
     L'encadré fait la hauteur facturée (plus la signature) ; le reste de blanc est réparti entre les paragraphes, comme le fait le journal. */
  var ENCADRE = 161.57, MARGE = 3.68, STYLE = { titre: [GRAS, TITRE, 9], nom: [GRAS, NOM, 11.5], centre: [FIN, TEXTE, 7.5], cit: [FIN, TEXTE, 7.5], libre: [FIN, TEXTE, 7.5], phrase: [FIN, TEXTE, 7.5], gras: [GRAS, 9.5, 10, 7.5] };
  function mots(t, s, y, justifie) {
    var S = STYLE[s], M = t.split(/\s+/).filter(Boolean).map(function (m) { return { t: m, l: large(m, S[0], S[1]) }; }), b = large(" ", S[0], S[1]), l = M.reduce(function (a, m) { return a + m.l; }, 0), n = M.length - 1, tout = l + n * b, r = Math.min(1, LARGEUR / tout);
    if (justifie && n && tout < LARGEUR) b = (LARGEUR - l) / n;
    var x = MARGE + (s === "titre" || s === "nom" || s === "centre" ? (LARGEUR - tout * r) / 2 : s === "cit" ? LARGEUR - tout * r : 0);
    M.forEach(function (m) { m.x = x; m.l *= r; m.y = y - (S[3] || S[2]); m.c = S[2]; m.g = S[0] === GRAS; if (s === "cit") m.i = true; x += m.l + b * r; }); return M;
  }
  function page(B, photo) {
    var C = composer(B, photo), t = tarif(), H = t ? Object.keys(t.grille).map(Number) : [], h = tranche(C.mm), mod = H.filter(function (x) { return x >= h; })[0] || h, haut = (mod + C.signe) * MM;
    var reste = (haut - (C.signe ? FILET : 0) + BAS - C.bas) / Math.max(1, C.n - 1 + (C.signe ? 1 : 0)), pose = function (y, p) { return y + (p - 1) * reste; }, M = [];
    C.L.forEach(function (l) { var g = l.t.charAt(0) === "*"; M = M.concat(mots(g ? l.t.slice(1) : l.t, g ? "gras" : l.s, pose(l.y, l.p), l.s === "phrase" && !l.fin)); });
    var trait = 0; if (C.signe) { trait = haut - 19; var q = /^(PF BURKHARD)\s+(.+)$/i.exec(C.texteSigne) || [0, C.texteSigne, ""]; [q[1], q[2]].forEach(function (x, i) { if (x) M = M.concat(mots(x, "centre", haut - 11.2 + 7.5 + i * 7.5, false).map(function (m) { m.g = !i; return m; })); }); }
    return { l: ENCADRE, h: haut, mots: M, trait: trait, photo: photo ? { y: pose(C.ph, C.apres), h: PHOTO_HAUT } : null, facture: mod, mm: mod + C.signe };
  }
  function avis(B, photo) {
    if (!tarif()) return null;
    var mm = hauteur(B, photo), l = LIGNE / MM;
    return { mm: Math.round(mm * 10) / 10, ht: ht(mm, photo), ttc: prix(mm, photo), moins: prix(mm - l, photo), plus: prix(mm + l, photo) };
  }
  var euros = function (n) { return n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €"; };

  window.PFTARIF = { avis: avis, page: page, euros: euros, etat: function () { return ETAT; }, annee: function () { var t = tarif(); return t ? t.annee : 0; }, lire: lire, reessayer: reessayer };
})();
