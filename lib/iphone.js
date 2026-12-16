/* Version iPhone (16/12/2026) : au téléphone (sauf dans les fiches A4 à l’identique du Word, body.fiche-a4 .page), tout texte du contenu plus petit que 15 px
   est marqué « data-ip15 » ; lib/iphone.css le passe à 15 px, à l'écran seulement (l'impression ne change pas). */
(function () {
  var mq = window.matchMedia("screen and (max-width:600px)");
  var IGNORE = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, OPTION: 1, svg: 1, text: 1, tspan: 1 };
  function passe() {
    if (!mq.matches || !document.body) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, el, vus = [];
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      el = n.parentElement;
      if (!el || IGNORE[el.tagName] || el.hasAttribute("data-ip15") || el.closest(".no-ip15,svg,body.fiche-a4 .page")) continue;
      if (el.textContent === "Version d'essai") continue; // pastille d'essai, volontairement discrète
      vus.push(el);
    }
    // lecture puis écriture (évite de recalculer la page à chaque élément)
    var a = vus.filter(function (e) { return parseFloat(getComputedStyle(e).fontSize) < 15; });
    a.forEach(function (e) { e.setAttribute("data-ip15", ""); });
  }
  var t = null;
  function plus_tard() { if (t) return; t = setTimeout(function () { t = null; passe(); }, 120); }
  var lance = false;
  function demarre() {
    if (!mq.matches || lance) return; // ordinateur : rien ne tourne
    lance = true;
    passe();
    new MutationObserver(plus_tard).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarre); else demarre();
  if (mq.addEventListener) mq.addEventListener("change", function () { demarre(); passe(); });
})();
