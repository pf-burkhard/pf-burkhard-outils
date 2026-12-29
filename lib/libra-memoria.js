/* 24/12/2026 (l'agence : « le mieux à faire, c'est de continuer à passer par Libra Memoria, mais de faciliter les données » ; choix : un bouton remplit le site).
   REMPLIR LE SITE LIBRA MEMORIA depuis l'avis mortuaire (lib/avis-mortuaire.js). Ordinateur seulement.
   29/12/2026 (l'agence : « essayer de simplifier la chose encore ») : le mail au service Carnet passe d'abord, partout, il demande deux fois moins de gestes.
   Le site reste pour la famille qui veut le prix tout de suite.
     1. ici, « Le prix tout de suite » ouvre le site dans un autre onglet ;
     2. sur le site, le favori « Avis mortuaire » (à poser une fois par poste) charge lib/libra-remplir.js, qui demande l'avis à cette page ;
     3. la personne relit, choisit la photo et le modèle, et valide elle-même. Rien n'est jamais enregistré ni validé par l'appli.
   L'avis passe d'un onglet à l'autre, dans le navigateur : ni adresse, ni presse-papiers, ni serveur. Cette page ne répond qu'au site lui-même.
     PFLIBRA.donnees(d) → ce qui va dans les cases du site · PFLIBRA.html(prêt) → le bas de « L'avis » · PFLIBRA.surLeSite() · PFLIBRA.valide()
   L'autre sens (avis écrit sur le site, repris ici) : lib/libra-reprendre.js. L'avis est alors déjà sur le site (d._mSite) : la page ne propose plus que « C'est validé ».
   Dès que le site est ouvert (d._mOuv), la page ne propose plus le mail tant qu'on n'a pas dit si l'avis y est validé : jamais le site ET le mail pour
   un seul avis, il paraîtrait deux fois.
   Chargé juste après lib/avis-mortuaire.js ; se sert de d, up, cap, clean, fdLong, ready, save, renderStep, goStep, stepOf, toast et necEnvoi de la page. */
(function () {
  "use strict";
  if (window.PFLIBRA || !window.PFMORT) return;
  var SITE = "https://c.libramemoria.com/SaisiePF/avis-deces", CLE = "burkhard-libra-favori";
  var DE_LUI = /^https:\/\/(c|www)\.libramemoria\.com$/;   /* les deux adresses du même site : ses menus passent de l'une à l'autre */
  var ordi = function () { return window.matchMedia("(min-width:981px) and (pointer:fine)").matches; };
  var S = function (v) { return clean(String(v === null || v === undefined ? "" : v)); };
  var jma = function (j) { return /^\d{4}-\d\d-\d\d$/.test(j || "") ? j.split("-").reverse().join("/") : ""; };
  /* le site refuse les crochets et les doubles chevrons */
  var propre = function (t) { return String(t || "").replace(/<<|>>|[\[\]]/g, "").trim(); };

  function donnees(d) {
    var B = {}, dire = [], sans = ["intim", "none"].indexOf(d.ceremType) >= 0, h = /^(\d\d):(\d\d)$/.exec(d.cerHeure || "") || [];
    PFMORT.imprime(d).forEach(function (b) { B[b.k] = propre(b.txt); });
    var suite = function (L) { return L.map(function (k) { return B[k]; }).filter(Boolean).join("\n"); }, nee = up(d.nomNaiss);
    if (!d.dob) dire.push("La date de naissance (obligatoire sur le site)");
    if (S(d.surnom)) dire.push("Le surnom : « " + S(d.surnom) + " »");
    if ((d.mOv || {}).nom) dire.push("Le nom, retouché dans l'appli : " + B.nom);
    if (d.mFeuille) dire.push("La famille (« De la part de »), écrite sur sa feuille");
    if (d.mPhoto === "1") dire.push("La photo de la famille");
    dire.push("Le modèle" + (d.mPhoto === "1" ? " avec photo" : "") + ", puis « Aperçu » pour le prix");
    dire.push("Paraître aussi sur le site : oui ou non"); dire.push("Le mail et le téléphone de la famille");
    if (d.mAg) dire.push("La signature de l'agence : " + B.signe.replace(/^PF BURKHARD /, "").replace(/(\d) (?=\d)/g, "$1\u00a0")   /* le numéro ne se coupe pas en deux lignes */);
    return {
      qui: cap(d.prenom) + " " + up(d.nom), parution: d.mDate ? fdLong(d.mDate) : "", dire: dire, intime: sans,
      cases: { "nom-defunt": up(d.nom), "nom-jeune-fille-defunt": nee && nee !== up(d.nom) ? nee : "", "prenom-defunt": cap(d.prenom), "date-naissance-defunt": jma(d.dob), "date-deces-defunt": jma(d.dod),
        "date-ceremonie": sans ? "" : jma(d.cerDate), "heure-ceremonie": sans ? "" : h[1] || "", "minute-ceremonie": sans ? "" : h[2] || "", "lieu-ceremonie": sans ? "" : S(d.cerLieu) },
      civilite: d.sexe === "F" ? "Madame" : d.sexe === "M" ? "Monsieur" : "",
      communes: { "commune-defunt": cap(d.parCommune), "commune-ceremonie": sans ? "" : cap(d.cerCommune) },
      textes: { "texte-communes": B.coms.split(", ").map(cap).join(", "), "texte-citation": B.cit, "texte-famille": d.mFeuille ? "" : B.part, "texte-introduction": B.form, "texte-circonstances": B.deces,
        "texte-ceremonie": suite(["cer", "crem", "repose"]), "texte-recommandations": suite(["souv", "merci", "fleurs", "fin"]), "texte-condoleances": B.cond }
    };
  }

  /* le favori demande l'avis : on ne répond qu'au site, et seulement si l'avis est prêt */
  window.addEventListener("message", function (ev) {
    if (!DE_LUI.test(ev.origin) || !ev.data || !ev.source) return;
    if (ev.data.pf === "libra-reprise" && PFLIBRA.recevoir) { ev.source.postMessage(PFLIBRA.recevoir(ev.data), ev.origin); return; }   /* l'autre sens : lib/libra-reprendre.js */
    if (ev.data.pf !== "libra-demande") return;
    var r = MODE === "mort" ? ready() : null;
    ev.source.postMessage(!r ? { pf: "libra-avis", non: "Ouvrez l'avis mortuaire dans l'appli." } : !r.ok ? { pf: "libra-avis", non: "L'avis n'est pas fini dans l'appli : " + r.why.join(" · ") } : { pf: "libra-avis", avis: donnees(d) }, ev.origin);
    if (r && r.ok && !favori()) { try { localStorage.setItem(CLE, "1"); } catch (e) {} renderStep(); }
  });
  function favori() { try { return localStorage.getItem(CLE) === "1"; } catch (e) { return false; } }
  function lien() { var u = new URL("../lib/libra-remplir.js", location.href).href.replace(/[?#].*$/, ""); return "javascript:(function(){var s=document.createElement('script');s.src='" + u + "?'+Date.now();s.onerror=function(){alert('Appli Pompes Funèbres BURKHARD injoignable : réessayez.')};document.body.appendChild(s)})()"; }

  /* au bas de « L'avis » : le site en second, sur ordinateur ; une fois ouvert, lui seul */
  var plie = false;
  function pose() { return !favori() || plie ? '<div class="lbPose"><b>Une seule fois sur ce poste</b><span>Glissez ce bouton dans la barre des favoris (Ctrl + Maj + B pour l\'afficher)</span><a class="lbFav" id="lbFav" href="' + esc(lien()) + '">🗞️ Avis mortuaire</a></div>' : '<button class="link" type="button" id="lbPoser">Remettre le favori sur ce poste</button>'; }
  function html(ok) {
    if (surLeSite()) return !ok ? "" : '<div class="lbSite"><b>' + (d._mSite ? "L'avis est déjà écrit sur Libra Memoria" : "Le site est ouvert") + "</b><span>" + (d._mSite ? "Validez-le là-bas, puis touchez « Validé » en bas." : "Touchez-y le favori « Avis mortuaire », relisez, validez. Puis, ici, « Validé » en bas.") + "</span></div>" + (d._mSite ? "" : pose())
      + '<div class="lbL">' + (d._mSite ? "" : '<button class="link" type="button" id="lbOuvrir">Rouvrir le site</button>') + '<button class="link" type="button" id="lbIci">Pas validé là-bas : l\'envoyer par mail</button></div>';
    if (!ok || !ordi() || d._doneMort) return "";   /* téléphone, ou avis déjà parti : une correction se fait par mail, elle dit quel avis elle remplace */
    return '<div class="lbSite sec2"><span>La famille veut le prix tout de suite ?</span><div class="lbL"><button class="link" type="button" id="lbOuvrir">Remplir le site Libra Memoria</button><button class="link" type="button" id="lbFait">Déjà validé sur le site</button></div></div>';
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest && ev.target.closest("#lbOuvrir,#lbFav,#lbPoser,#lbFait,#lbIci"); if (!t) return; ev.preventDefault();
    if (t.id === "lbFav") toast("Glissez-le dans la barre des favoris, sans cliquer", 5000);
    else if (t.id === "lbPoser") { plie = true; renderStep(); }
    else if (t.id === "lbIci") { delete d._mSite; delete d._mOuv; save(); renderStep(); }
    else if (t.id === "lbFait") valide();
    else ouvrir();
  });
  function surLeSite() { return !!(d._mSite || d._mOuv) && !d._doneMort; }
  function valide() { d._doneMort = Date.now(); d._mVia = "site"; d._brMort = 0; delete d._mOuv; d._mTx = PFMORT.empreinte(d); if (window.PFFEUILLEAVIS) PFFEUILLEAVIS.vider(); save(); necEnvoi.mortNote("validé sur le site"); renderStep(); }
  /* le bouton du bas dit toujours ce qu'il fait */
  setInterval(function () { if (MODE !== "mort") return; var L = surLeSite();
    [[".lg", L ? "✓ Validé sur Libra Memoria" : "Envoyer"], [".ct", L ? "✓ Validé" : "Envoyer"]].forEach(function (x) { var e = document.querySelector("#pfNav .ev " + x[0]); if (e && e.textContent !== x[1]) e.textContent = x[1]; }); }, 600);
  function ouvrir() {
    if (window.PFJOURNAL && PFJOURNAL.demo() && PFLIBRA.site === SITE) toast("Exemple : le site ne s'ouvre pas", 5000);
    else if (!window.open(PFLIBRA.site, "pf-libra-memoria")) { toast("⚠️ Autorisez les fenêtres pour ouvrir Libra Memoria", 8000); return; }
    if (!d._mOuv) { d._mOuv = Date.now(); save(); renderStep(); }
  }
  var st = document.createElement("style"); st.textContent =
    ".lbPose{display:flex;flex-direction:column;align-items:center;gap:8px;margin:12px 0 0;padding:16px;border-radius:14px;background:#f5f5f7;text-align:center;color:#1d1d1f}.lbPose span{font-size:15px;color:#5f6677}.lbFav{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:12px;border:2px dashed #0071e3;background:#fff;color:#0071e3;font-weight:650;text-decoration:none;cursor:grab}"
    + ".lbSite{margin:16px 0 0;padding:16px;border-radius:14px;background:#f5f5f7;color:#1d1d1f}.lbSite b,.lbSite span{display:block}.lbSite span{color:#5f6677}.lbSite b+span{margin-top:4px}.lbSite.sec2{padding:14px 16px 6px}.lbL{display:flex;flex-wrap:wrap;gap:0 22px}.lbL .link,#lbPoser{display:inline-flex;align-items:center;min-height:44px;margin:0}";
  document.head.appendChild(st);
  window.PFLIBRA = { site: SITE, donnees: donnees, ordi: ordi, surLeSite: surLeSite, valide: valide, html: html, ouvrir: ouvrir };
})();
