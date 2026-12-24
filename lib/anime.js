/* 24/12/2026 (l'agence : « développe la chose vraiment avec des designs », « regarde ce qu'on peut faire avec les animations ») :
   trois petits mouvements, seulement là où ils aident à comprendre ce qui vient de se passer :
     coche   = c'est fait, l'étape est terminée ;
     lettre  = le message est parti ;
     dossier = le papier est rangé.
   Règles : moins d'une seconde, jamais avant le clic, jamais bloquant, rien si l'appareil demande moins d'animations, rien à l'impression.
   Aucun texte n'est ajouté ni changé. Un message d'erreur, ou « annulé », ne bouge jamais.
   Les pages n'ont rien à appeler : on regarde les messages qu'elles affichent déjà. Chargé par lib/style.js. */
(function () {
  if (window.PFANIME) return;
  var calme = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var MESSAGES = '#pfptT,#pfqfT,#pfgToast,#toast,#pfToast,#to,#pffaT,body>[role=status]';
  var CSS = '@media print{.pfAn{display:none!important}}'
    + '.pfAn{display:inline-block;flex:none;width:26px;height:26px;margin:-5px 9px -7px 0;pointer-events:none}.pfAn svg{display:block;width:100%;height:100%;overflow:visible}'
    + '#pfFait .pfAn{display:block;width:84px;height:84px;margin:0 auto 14px}#pfFait .pfAnOk b>[data-ic]:first-child,#pfFait .pfAnOk b>[hidden],.pfAn+[hidden]{display:none!important}'
    + '.pfAn .t{stroke-dasharray:1;animation:pfAnT .42s .16s ease-out both}.pfAn .r{transform-origin:24px 24px;animation:pfAnR .34s ease-out both}'
    + '.pfAn .l{animation:pfAnL .8s cubic-bezier(.3,.7,.3,1) both}.pfAn .p{animation:pfAnP .7s .08s cubic-bezier(.4,0,.2,1) both}'
    + '.pfAnE{animation:pfAnE .6s ease-out}'
    + '@keyframes pfAnT{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes pfAnR{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}'
    + '@keyframes pfAnL{0%{transform:translate(-16px,10px) rotate(-6deg);opacity:0}45%{opacity:1}100%{transform:none;opacity:1}}'
    + '@keyframes pfAnP{0%{transform:translateY(-15px);opacity:0}35%{opacity:1}100%{transform:none;opacity:1}}'
    + '@keyframes pfAnE{0%{transform:scale(.97)}55%{transform:scale(1.012)}100%{transform:none}}'
    + '@media (prefers-reduced-motion:reduce){.pfAn *,.pfAnE{animation:none!important}}';
  var trait = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  var DESSINS = {
    coche: '<circle class="r" cx="24" cy="24" r="22" fill="#e3f6e9"/><path class="t" pathLength="1" d="M14 25l7 7 14-15" ' + trait + ' stroke="#187a33" stroke-width="4"/>',
    lettre: '<g class="l"><rect x="5" y="11" width="38" height="27" rx="5" fill="#e8f2fd" stroke="#0071e3" stroke-width="2.5"/><path d="M7 15l17 13 17-13" ' + trait + ' stroke="#0071e3" stroke-width="2.5"/></g>',
    dossier: '<path d="M5 15a4 4 0 0 1 4-4h9l4 5h17a4 4 0 0 1 4 4v18H5z" fill="#d8e8fb"/><g class="p"><rect x="13" y="9" width="22" height="24" rx="2.5" fill="#fff" stroke="#8fb4de" stroke-width="2"/><path d="M18 15h12M18 20h8" ' + trait + ' stroke="#8fb4de" stroke-width="2"/></g><path d="M5 23h38v14a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#0071e3"/>'
  };
  /* quel mouvement pour ce message ? rien pour une erreur, une annulation ou une attente */
  function sorte(t) {
    t = String(t || '').trim();
    if (!t || /⚠|❌|✋|⏳|\b(pas|non|jamais)\s|coupé|connexion a|dès le retour|prêt à|à être|regardez|vérifiez|impossible|erreur|annulé|remis|déjà|réessay|…$|manque|attention|choisi|ouvrez/i.test(t)) return '';
    /* \b ne connaît pas les accents : la fin d'un mot se dit avec FIN */
    var dit = function (mots) { return new RegExp('(^|[^a-zà-ÿ])(' + mots + ')(?![a-zà-ÿ])', 'i').test(t); };
    if (!/brouillon/i.test(t)) {
      if (dit('envoyée?s?|partie?s?|transmise?s?|prévenue?s?|répondu')) return 'lettre';
      if (dit('rangée?s?|classée?s?|archivée?s?')) return 'dossier';
    }
    return /✅|✓/.test(t) || dit("faite?|notée?s?|enregistrée?s?|terminée?s?|validée?s?|ajoutée?s?|réglée?s?|c'est bon") ? 'coche' : '';
  }
  function dessin(k) { var s = document.createElement('span'); s.className = 'pfAn no-pf'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 48 48">' + DESSINS[k] + '</svg>'; return s; }
  /* le dessin remplace le « ✅ » ou le « ✓ » du début : il reste dans le texte, il ne se voit plus en double */
  function doublon(b) { var n = b && b.firstChild, m = n && n.nodeType === 3 && /^\s*[✅✓]\s*/.exec(n.data); if (!m) return; var r = n.splitText(m[0].length), s = document.createElement('span'); s.hidden = true; s.textContent = m[0]; b.replaceChild(s, n); if (!r.data) b.appendChild(r); }
  function visible(e) { return e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function regarder() {
    if (calme.matches) return;
    var f = document.getElementById('pfFait'), c = f && f.querySelector('.c');
    if (c && !c._pfAn) { c._pfAn = 1; var kf = sorte(c.querySelector('b') && c.querySelector('b').textContent + ' ' + (c.childNodes[1] && c.childNodes[1].nodeType === 3 ? c.childNodes[1].data : '')); if (kf) { c.classList.add('pfAnOk'); c.insertBefore(dessin(kf), c.firstChild); doublon(c.querySelector('b')); } }
    document.querySelectorAll(MESSAGES).forEach(function (m) {
      if (m.id === 'pfFait' || m.querySelector('.pfAn')) return; var t = m.textContent.replace(/Annuler$/, '');
      if (m._pfAn === t && visible(m) && m._vu) return; if (!visible(m)) { m._vu = 0; return; }
      m._pfAn = t; m._vu = 1; var k = sorte(t); if (!k) return; var o = m.querySelector('span:not([data-ic])') || m; doublon(o); o.insertBefore(dessin(k), o.firstChild); });
    /* une étape guidée qui passe à « fait » sous nos yeux */
    document.querySelectorAll('.pfEt[data-etat]').forEach(function (e) { var a = e._etat, n = e.getAttribute('data-etat'); e._etat = n; if (a && a !== 'fait' && n === 'fait') { e.classList.remove('pfAnE'); void e.offsetWidth; e.classList.add('pfAnE'); } });
  }
  window.PFANIME = { sorte: sorte, dessin: dessin };
  function demarre() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); regarder(); var t = 0;
    new MutationObserver(function () { if (!t) t = requestAnimationFrame(function () { t = 0; regarder(); }); }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'data-etat'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarre); else demarre();
})();
