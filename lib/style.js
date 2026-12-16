/* Style commun (16/12/2026) : range chaque bouton dans une famille pour lib/style.css, sans rien changer à ce qu'il fait.
   data-pf="p" : bouton principal (la page l'a déjà en bleu plein) · "s" : secondaire (fond ou contour) · "nav" : « ‹ Dossier », « 🏠 Accueil ».
   Les liens simples, les grandes lignes de liste et les tuiles ne sont pas touchés. Les fiches A4 (.page) non plus.
   Quand une page change l'état d'un bouton (choisi / pas choisi), il est rangé de nouveau. */
(function () {
  var BTN = 'button,input[type=button],input[type=submit],[role=button],a[href]';
  var NAV = '.pfdHome,#pfdBan .pfdDos,a.pfHome,.haut a.home,.haut a.top';
  var MARQUE = /^Pompes Funèbres BURKHARD$/;
  function rgba(c) { var m = String(c).match(/[\d.]+/g); if (!m) return [0, 0, 0, 0]; return [+m[0], +m[1], +m[2], m[3] == null ? 1 : +m[3]]; }
  function bleu(c) { var x = rgba(c); return x[3] > 0.5 && x[0] < 60 && x[1] > 90 && x[1] < 150 && x[2] > 190; }
  function vide(c) { return rgba(c)[3] < 0.1; }
  // Décide la famille d'un bouton d'après le style propre de la page (tous les data-pf sont retirés juste avant)
  function famille(el) {
    if (el.matches(NAV)) return ['nav'];
    var s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.display === 'none' || r.height === 0) return null;  // caché : rangé quand il apparaît
    if ((r.height > 64 && !el.matches('.chooser button')) || r.width > 560) return null;   // grande ligne ou tuile : pas un bouton (sauf la liste des fiches vierges)
    // segments : au moins deux boutons côte à côte dans un fond gris, dont un sans fond (pas choisi)
    var pa = el.parentElement, ps = pa && getComputedStyle(pa);
    var fr = pa ? [].slice.call(pa.querySelectorAll(':scope > button')) : [];
    if (el.tagName === 'BUTTON' && fr.length >= 2 && fr.some(function (x) { return vide(getComputedStyle(x).backgroundColor); }) &&
        !vide(ps.backgroundColor) && ps.backgroundColor !== 'rgb(255, 255, 255)') return [vide(s.backgroundColor) ? 'seg' : 'seg-on'];
    var lien = el.tagName === 'A';                           // un lien n'est un bouton que s'il a un fond
    var k = bleu(s.backgroundColor) ? 'p' : (!vide(s.backgroundColor) || (!lien && parseFloat(s.borderTopWidth) > 0)) ? 's' : '';
    if (!k) return null;                                      // simple lien texte : on n'y touche pas
    return [k, parseFloat(s.borderTopLeftRadius) >= r.height / 2 - 1];
  }
  function passe(racine) {
    var d = racine || document;
    if (!document.body) return;
    var L = [].slice.call(d.querySelectorAll(BTN + ',' + NAV)).filter(function (el) { return !el.closest('.page,svg,.no-pf,[data-garde]'); });
    L.forEach(function (el) { el.removeAttribute('data-pf'); el.removeAttribute('data-pf-rond'); el.removeAttribute('data-pf-clair'); });   // 1) on retire tout
    var F = L.map(famille);                                                                              // 2) on lit le style de la page
    L.forEach(function (el, i) { if (!F[i]) return; el.setAttribute('data-pf', F[i][0]); if (F[i][1]) el.setAttribute('data-pf-rond', ''); });   // 3) on range
    unSeul(L);                                                                                           // 4) un seul bleu plein par écran
    // la marque en haut de page
    document.querySelectorAll('small,span,div,p,b,strong,a').forEach(function (el) {
      if (el.children.length || el.hasAttribute('data-pf-marque') || el.closest('.page')) return;
      if (MARQUE.test((el.textContent || '').trim())) el.setAttribute('data-pf-marque', '');
    });
    // cartes blanches avec ombre
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.hasAttribute('data-pf-carte') || el.closest('.page,[data-pf]')) return;
      var s = getComputedStyle(el); if (s.boxShadow === 'none' || s.backgroundColor !== 'rgb(255, 255, 255)') return;
      var R = parseFloat(s.borderTopLeftRadius), r = el.getBoundingClientRect();
      if (R >= 8 && r.width >= 220 && r.height >= 50 && s.position !== 'fixed') el.setAttribute('data-pf-carte', '');
    });
  }
  // 16/12/2026 (retour de Nathan : « le bleu attaque ») : UN seul bouton bleu plein par écran (la page, ou chaque fenêtre
  // posée par-dessus). On garde le plus grand bouton actif ; les autres bleus pleins deviennent « bleu très clair »
  // (fond bleu pâle, texte bleu) : toujours visibles, toujours un choix touché qui se voit, mais plus d'aplats partout.
  function ecran(el) {
    for (var x = el.parentElement; x && x !== document.body; x = x.parentElement) {
      if (x.matches('dialog,[role=dialog],[aria-modal=true]')) return x;
      if (getComputedStyle(x).position === 'fixed') return x;
    }
    return document.body;
  }
  function unSeul(L) {
    var G = new Map();
    L.forEach(function (el) {
      if (el.getAttribute('data-pf') !== 'p') return;
      var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      var g = ecran(el); if (!G.has(g)) G.set(g, []);
      G.get(g).push({ el: el, n: (el.disabled ? 0 : 1e7) + r.width * r.height });
    });
    G.forEach(function (B) {
      if (B.length < 2) return;
      var garde = B.reduce(function (a, b) { return b.n > a.n ? b : a; });
      B.forEach(function (b) { if (b !== garde) { b.el.setAttribute('data-pf', 's'); b.el.setAttribute('data-pf-clair', ''); } });
    });
  }
  // « 🏠 Accueil » posé tout en haut (#pfdNav) : aligné sur le début de la page, au-dessus de « Pompes Funèbres BURKHARD »
  function aligner() {
    var m = document.querySelector('[data-pf-marque]'), x = m ? Math.round(m.getBoundingClientRect().left) : 0;
    var ok = m && x > 0 && innerWidth > 600, v;
    var n = document.getElementById('pfdNav');
    if (n) { v = ok && !n.classList.contains('pfdDedans') ? x + 'px' : ''; if (n.style.paddingLeft !== v) n.style.paddingLeft = v; }
    var h = document.querySelector('a.pfHome');                // fiche de mission : bouton posé à part
    if (h) { v = ok ? x + 'px' : ''; if (h.style.getPropertyValue('--pf-x') !== v) h.style.setProperty('--pf-x', v); }
  }
  var t = null, en = false;
  function plus_tard() { if (t) return; t = setTimeout(function () { t = null; en = true; passe(); aligner(); en = false; }, 60); }
  function demarre() {
    passe(); aligner();
    new MutationObserver(function () { if (!en) plus_tard(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'disabled', 'aria-pressed', 'aria-selected', 'hidden'] });
    window.addEventListener('resize', plus_tard);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarre); else demarre();
  window.addEventListener('load', plus_tard);
})();
