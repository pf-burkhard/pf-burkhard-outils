/* 24/12/2026 : lancé SUR LE SITE Libra Memoria par le favori « Avis mortuaire » (posé depuis lib/libra-memoria.js). Demande l'avis à l'onglet de l'appli, remplit
   les cases, et montre un petit panneau : ce qui est fait, ce qui reste à la personne.
   RÈGLES, à ne jamais assouplir :
   - l'autre sens, « Reprendre dans l'appli » : envoie à l'appli ce qui est écrit ici ; l'appli demande avant d'écrire (lib/libra-reprendre.js) ;
   - ne touche JAMAIS un bouton du site (étape suivante, prévisualiser, enregistrer, valider) : la personne le fait ;
   - ne remplace jamais une case déjà écrite, sauf si on touche « Remplacer » ;
   - un autre défunt est déjà dans le formulaire (le site garde un brouillon) : rien n'est rempli ;
   - commune en double (Forbach en Moselle, Forbach en Allemagne) : la Moselle ou la France si une seule convient, sinon la personne choisit.
   Les cases du texte n'existent sur le site qu'après l'étape du défunt : elles se remplissent dès qu'elles apparaissent.
   Si le site change ses cases, le panneau nomme celles qu'il n'a pas trouvées. */
(function () {
  "use strict";
  var ICI = new URL(document.currentScript.src), APPLI = ICI.origin, PAGE = new URL("../necro/index.html#mort", ICI).href;
  if (window.pfLibraFin) window.pfLibraFin();
  var $ = function (id) { return document.getElementById(id); };
  var NOMS = { "nom-defunt": "Nom", "nom-jeune-fille-defunt": "Nom de naissance", "prenom-defunt": "Prénom", "civilite": "Civilité", "date-naissance-defunt": "Date de naissance", "date-deces-defunt": "Date du décès", "commune-defunt": "Commune du défunt",
    "date-ceremonie": "Date de la cérémonie", "heure-ceremonie": "Heure", "minute-ceremonie": "Minutes", "lieu-ceremonie": "Lieu de la cérémonie", "commune-ceremonie": "Commune de la cérémonie",
    "texte-communes": "Communes", "texte-citation": "Citation", "texte-famille": "Famille", "texte-introduction": "Introduction", "texte-circonstances": "Circonstances", "texte-ceremonie": "Cérémonie", "texte-recommandations": "Recommandations", "texte-condoleances": "Condoléances" };
  var A = null, fini = false, tic = 0, faits = {}, gardes = {}, absents = {}, choix = {}, dit = "", texte = false;
  var nu = function (t) { return String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\bst(e?)\b/g, "saint$1").replace(/[^a-z0-9]+/g, " ").trim(); };

  /* ---------- écrire dans une case ---------- */
  function vide(e) { return !e.value.trim() || e.classList.contains("placeholder"); }
  function ecrire(e, v) { e.value = v; e.classList.remove("placeholder"); ["input", "keyup", "change"].forEach(function (t) { e.dispatchEvent(new Event(t, { bubbles: true })); }); }
  function poser(id, v, force) {
    if (!v) return; var e = $(id); if (!e) { absents[id] = 1; return; } delete absents[id];
    if (e.tagName === "SELECT") { var o = [].filter.call(e.options, function (x) { return nu(x.text) === nu(v); })[0]; if (!o) { absents[id] = 1; return; } v = o.value; }
    if (e.value !== v || e.classList.contains("placeholder")) { if (!force && !vide(e)) { gardes[id] = function () { delete gardes[id]; poser(id, v, true); }; return; } ecrire(e, v); }
    faits[id] = 1;
  }
  function cocher(id) { var e = $(id); if (!e) { absents[id] = 1; return; } if (!e.checked) e.click(); }

  /* ---------- la commune, avec la recherche du site ---------- */
  function commune(id, nom) {
    var cache = $(id + "-hdn"), ici = $(id); if (!nom) return; if (!ici || !cache) { absents[id] = 1; return; }
    if (cache.value) { faits[id] = 1; return; }
    var cherche = function (f) { return fetch("/PFajax", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body: new URLSearchParams({ action: "getCommunes", filter: f }) }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return j.items || []; }); };
    var trie = function (L) { return L.filter(function (c) { return nu(c.town) === nu(nom); }); }, moi = A;
    var plein = nom.replace(/\bst(e?)(?=[ -])/gi, "Saint$1");
    cherche(plein).then(function (L) { L = trie(L); return L.length || plein.length < 4 ? L : cherche(plein.slice(0, 3)).then(trie); }).then(function (L) {
      if (fini || moi !== A || cache.value) return;
      var F = L.filter(function (c) { return /^\d{5}$/.test(c.cp); }), M = F.filter(function (c) { return /^57/.test(c.cp); }), un = F.length === 1 ? F[0] : M.length === 1 ? M[0] : null;
      if (un) mettre(id, un); else if (L.length) choix[id] = L.slice(0, 6); else absents[id] = "introuvable : " + nom; dessiner();
    }).catch(function () { if (!fini) { absents[id] = "à choisir : " + nom; dessiner(); } });
  }
  /* les mêmes gestes que le site quand on choisit une commune dans sa liste */
  function mettre(id, c) {
    var t = c.town + " (" + c.cp + ")", s = $(id + "-span"), h = $("hidden_" + id); delete choix[id];
    if (s) { s.style.display = "inline"; var p = s.firstElementChild; if (p) p.textContent = t; } if (h) h.value = c.town + "(" + c.cp + ")";
    $(id + "-hdn").value = c.townKey + "|" + c.cp; $(id).style.display = "none"; $(id).dispatchEvent(new Event("keyup", { bubbles: true })); faits[id] = 1;
  }

  /* ---------- le remplissage ---------- */
  function defunt() {
    var n = $("nom-defunt"), p = $("prenom-defunt");
    if (n && !vide(n) && (nu(n.value) !== nu(A.cases["nom-defunt"]) || p && !vide(p) && nu(p.value) !== nu(A.cases["prenom-defunt"]))) { dit = "Un autre avis est déjà commencé ici : " + (p && p.value ? p.value + " " : "") + n.value + ". Rien n'a été rempli. Terminez-le, videz-le ou reprenez-le dans l'appli."; return false; }
    var vierge = !n || vide(n);   /* formulaire neuf : la civilité et la cérémonie y sont préréglées par le site, on peut les changer */
    if (!document.querySelector('[id^="edition-"]:checked:not([id^="edition-TTE"])')) cocher("edition-LRL");
    poser("civilite", A.civilite, vierge); if (vierge) cocher(A.intime ? "ceremonie-check-intimite" : "ceremonie-check-public");
    Object.keys(A.cases).forEach(function (k) { poser(k, A.cases[k]); });
    Object.keys(A.communes).forEach(function (k) { commune(k, A.communes[k]); });
    return true;
  }
  function lesTextes() {
    if (texte || !$("texte-introduction")) return; texte = true;
    var c = $("texte-communes"), auto = [].map.call(document.querySelectorAll(".geoloc"), function (x) { return x.textContent; }).join(", ");
    if (c && c.value === auto) c.value = "";   /* le site y met lui-même les communes choisies à l'étape d'avant : les nôtres les contiennent déjà */
    Object.keys(A.textes).forEach(function (k) { poser(k, A.textes[k]); });
    if (faits["texte-famille"]) cocher("familleapres");   /* « De la part de » vient après la cérémonie, comme dans l'appli */
    dessiner();
  }

  /* ---------- l'autre sens : ce qui est écrit ici, vers l'appli ---------- */
  var repond = false, retour = "", envoi = 0;
  function ecrit() { var n = $("nom-defunt"); return !!n && !vide(n); }
  function avisDuSite() {
    var v = function (id) { var e = $(id), t = e ? e.value.trim() : ""; return e && e.classList.contains("placeholder") && (!e.title || t === e.title.trim()) ? "" : t; }, ville = function (id) { var h = $(id + "-hdn"), s = $(id + "-span"); return h && h.value && s && s.firstElementChild ? s.firstElementChild.textContent.replace(/\(.*$/, "").trim() : ""; };
    var a = { cases: {}, communes: {}, textes: {}, intime: !!($("ceremonie-check-intimite") || {}).checked }, c = $("civilite"), p = document.querySelector(".dateparution");
    ["nom-defunt", "nom-jeune-fille-defunt", "prenom-defunt", "date-naissance-defunt", "date-deces-defunt", "date-ceremonie", "heure-ceremonie", "minute-ceremonie", "lieu-ceremonie"].forEach(function (id) { a.cases[id] = v(id); });
    a.civilite = c && c.selectedIndex >= 0 ? c.options[c.selectedIndex].text.trim() : ""; a.parution = p ? p.textContent.trim() : v("date-parution-papier");
    ["commune-defunt", "commune-ceremonie"].forEach(function (id) { a.communes[id] = ville(id); });
    ["communes", "citation", "famille", "introduction", "circonstances", "ceremonie", "recommandations", "condoleances"].forEach(function (k) { a.textes["texte-" + k] = v("texte-" + k); });
    return a;
  }
  function reprendre() {
    clearInterval(envoi); var w = repond && window.opener && !window.opener.closed ? window.opener : window.open(PAGE, "pf-appli"), m = { pf: "libra-reprise", id: Date.now() + "", avis: avisDuSite() }, n = 0;
    if (!w) { retour = "Autorisez les fenêtres pour ouvrir l'appli, puis réessayez."; dessiner(); return; }
    retour = "L'appli reçoit l'avis…"; dessiner();
    var va = function () { if (++n > 50) { clearInterval(envoi); retour = "L'appli ne répond pas. Ouvrez l'avis mortuaire dans l'appli, puis réessayez."; dessiner(); return; } w.postMessage(m, APPLI); };
    envoi = setInterval(va, 500); va();
  }

  /* ---------- le panneau ---------- */
  var hote = document.createElement("div"), R = hote.attachShadow({ mode: "open" }), P = document.createElement("div"), css = document.createElement("style");
  hote.id = "pf-remplir"; css.textContent = ":host{all:initial}.p{position:fixed;right:20px;bottom:20px;z-index:2147483000;width:340px;max-width:calc(100vw - 40px);max-height:calc(100vh - 40px);overflow:auto;box-sizing:border-box;padding:18px 20px;border-radius:20px;background:#fff;color:#1d1d1f;box-shadow:0 12px 40px rgba(0,0,0,.28);font:16px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}h2{margin:0 36px 2px 0;font-size:20px}p{margin:8px 0 0}ul{margin:4px 0 0;padding:0;list-style:none}li{padding:7px 0;border-top:1px solid #ececf0;display:flex;align-items:center;justify-content:space-between;gap:10px}li:first-child{border-top:0}.t{margin-top:14px;font-weight:650}.ok{color:#1b7f3b;font-weight:650}.al{padding:10px 12px;border-radius:12px;background:#fff4e5}.f{color:#5f6677;font-size:14px;margin-top:14px}button{font:inherit;font-weight:650;border:0;border-radius:11px;min-height:40px;padding:0 14px;background:#e8f1fd;color:#0071e3;cursor:pointer}.x{position:absolute;right:12px;top:12px;min-height:36px;width:36px;padding:0;border-radius:50%;background:#f0f0f3;color:#5f6677}.g{width:100%;min-height:46px;margin-top:16px}.p1{background:#0071e3;color:#fff}.c{display:flex;flex-direction:column;gap:6px;margin-top:6px}";
  P.className = "p"; P.setAttribute("role", "dialog"); P.setAttribute("aria-label", "Avis mortuaire"); R.appendChild(css); R.appendChild(P); document.body.appendChild(hote);
  function el(t, txt, cl) { var e = document.createElement(t); if (txt) e.textContent = txt; if (cl) e.className = cl; P.appendChild(e); return e; }
  function bouton(txt, f) { var b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.onclick = f; return b; }
  function dessiner() {
    P.textContent = ""; var x = bouton("✕", fermer); x.className = "x"; x.setAttribute("aria-label", "Fermer"); P.appendChild(x);
    el("h2", A ? A.qui : "Avis mortuaire"); if (dit) { el("p", dit, A ? "al" : ""); versAppli(true); return; }
    var n = Object.keys(faits).length; el("p", "✅ " + n + " cases remplies", "ok").setAttribute("role", "status");
    el("p", texte ? "Relisez chaque étape, puis validez vous-même." : "Touchez « Étape suivante » sur le site : le texte se remplira tout seul.");
    Object.keys(choix).forEach(function (id) { el("p", NOMS[id] + " : laquelle ?", "t"); var c = el("div", "", "c"); choix[id].forEach(function (v) { c.appendChild(bouton(v.town + " (" + v.cp + ")", function () { mettre(id, v); dessiner(); })); }); });
    var G = Object.keys(gardes); if (G.length) { el("p", "Déjà écrit, gardé tel quel", "t"); var u = el("ul"); G.forEach(function (id) { var l = document.createElement("li"), s = document.createElement("span"); s.textContent = NOMS[id]; l.appendChild(s); l.appendChild(bouton("Remplacer", function () { gardes[id](); dessiner(); })); u.appendChild(l); }); }
    el("p", "À vous", "t"); var v = el("ul"); [A.parution ? "La parution : " + A.parution : "La date de parution"].concat(Object.keys(absents).map(function (id) { return (NOMS[id] || (/^edition/.test(id) ? "Le journal" : id === "familleapres" ? "La case « Famille après »" : "La cérémonie")) + (absents[id] === 1 ? " : case pas trouvée, à remplir" : " " + absents[id]); }), A.dire).forEach(function (t) { var l = document.createElement("li"); l.textContent = t; v.appendChild(l); });
    versAppli(false); el("p", "Rien n'est enregistré ni validé sur le site.", "f");
  }
  function versAppli(seul) {
    if (!ecrit()) return; if (retour) el("p", retour, "al").setAttribute("role", "status");
    var b = bouton("Reprendre dans l'appli", reprendre); b.className = seul ? "g p1" : "g"; P.appendChild(b);
  }
  function fermer() { fini = true; clearInterval(tic); clearInterval(envoi); window.removeEventListener("message", recu); hote.remove(); delete window.pfLibraFin; }
  window.pfLibraFin = fermer;

  /* ---------- demander l'avis à l'appli ---------- */
  function recu(ev) {
    if (ev.origin !== APPLI || !ev.data) return;
    if (ev.data.pf === "libra-recu") { clearInterval(envoi); retour = ev.data.non || "✅ L'appli a reçu l'avis. Finissez dans son onglet."; dessiner(); return; }
    if (ev.data.pf !== "libra-avis" || A) return; clearInterval(tic); repond = true; if (ev.data.non) { dit = ecrit() ? "Cet avis est écrit sur le site." : ev.data.non; dessiner(); return; }
    A = ev.data.avis; if (defunt()) { lesTextes(); if (!texte) tic = setInterval(function () { lesTextes(); if (texte) clearInterval(tic); }, 400); } dessiner();
  }
  if (!$("nom-defunt")) { dit = "Ouvrez d'abord « Avis de décès » sur le site, puis retouchez le favori."; dessiner(); return; }
  window.addEventListener("message", recu);
  if (!window.opener) { dit = ecrit() ? "Cet avis est écrit sur le site." : "Ouvrez le site depuis l'appli : avis mortuaire, « Remplir sur Libra Memoria »."; dessiner(); return; }
  var essais = 0; dit = "Lecture de l'avis…"; dessiner(); dit = "";
  var demander = function () { if (++essais > 8) { clearInterval(tic); dit = ecrit() ? "Cet avis est écrit sur le site." : "L'appli ne répond pas. Rouvrez l'avis mortuaire dans l'appli, puis « Remplir sur Libra Memoria »."; dessiner(); return; } window.opener.postMessage({ pf: "libra-demande" }, APPLI); };
  demander(); tic = setInterval(demander, 500);
})();
