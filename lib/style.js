/* 16/12/2026 — GARDE DU MODE EXEMPLE (?demo) : rien ne part, rien ne s'écrit, même si contact@ est connecté.
   Toute demande à Microsoft Graph qui n'est pas une simple lecture (POST, PATCH, PUT, DELETE : brouillon, envoi de mail,
   ligne de liste, fichier, calendrier) est arrêtée ici et reçoit une réponse « faite » inventée. La page continue son
   parcours d'exemple ; un bandeau dit « Mode exemple : rien n'est parti ». Les lectures restent possibles. */
(function () {
  try { if (!new URLSearchParams(location.search).has('demo')) return; } catch (e) { return; }
  var vrai = window.fetch; if (!vrai || vrai.pfDemo) return;
  function bandeau() {
    try {
      var b = document.getElementById('pfDemoGarde');
      if (!b) { b = document.createElement('div'); b.id = 'pfDemoGarde'; b.setAttribute('role', 'status');
        b.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;background:#fff4e5;color:#8a4b00;border:1px solid #f5d0a0;border-radius:14px;padding:10px 16px;font:600 15px -apple-system,system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.12);max-width:92vw;text-align:center';
        (document.body || document.documentElement).appendChild(b); }
      b.textContent = 'Mode exemple : rien n’est parti, rien n’est enregistré.';
      clearTimeout(b._t); b._t = setTimeout(function () { b.remove(); }, 4000);
    } catch (e) {}
  }
  var garde = function (entree, init) {
    var url = typeof entree === 'string' ? entree : (entree && entree.url) || String(entree);
    var meth = ((init && init.method) || (entree && entree.method) || 'GET').toUpperCase();
    if (/^https:\/\/graph\.microsoft\.com\//i.test(url) && meth !== 'GET' && meth !== 'HEAD' && !/\/\$batch\b/.test(url) ) {
      console.info('[mode exemple] arrêté :', meth, url.replace(/\?.*/, ''));
      bandeau();
      var corps = { id: 'exemple-' + Date.now(), webLink: '#', value: [] };
      if (/\/send$/.test(url.replace(/\?.*/, ''))) return Promise.resolve(new Response(null, { status: 202 }));
      if (meth === 'DELETE') return Promise.resolve(new Response(null, { status: 204 }));
      return Promise.resolve(new Response(JSON.stringify(corps), { status: meth === 'POST' ? 201 : 200, headers: { 'Content-Type': 'application/json' } }));
    }
    if (/\/\$batch\b/.test(url)) { console.info('[mode exemple] lot arrêté'); bandeau(); return Promise.resolve(new Response(JSON.stringify({ responses: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } })); }
    return vrai.apply(this, arguments);
  };
  garde.pfDemo = true; window.fetch = garde;
})();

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
  function mesureCss() {
    if (document.getElementById('pfMesureCss')) return;
    var st = document.createElement('style'); st.id = 'pfMesureCss';
    st.textContent = 'html[data-pf-mesure] *,html[data-pf-mesure] *::before,html[data-pf-mesure] *::after{transition:none!important;animation-play-state:paused!important}';
    document.head.appendChild(st);
  }
  function passe(racine) {
    var d = racine || document;
    if (!document.body) return;
    var L = [].slice.call(d.querySelectorAll(BTN + ',' + NAV)).filter(function (el) { return !el.closest('.page,svg,.no-pf,[data-garde]'); });
    // 16/12 (l'agence : « on ne voit pas qu'on a changé de choix ») : les boutons ont une petite animation de couleur ;
    // lue en plein milieu, un choix touché paraissait encore « pas choisi ». On coupe les animations le temps de la lecture.
    var R = document.documentElement; mesureCss(); R.setAttribute('data-pf-mesure', '');
    L.forEach(function (el) { el.removeAttribute('data-pf'); el.removeAttribute('data-pf-rond'); el.removeAttribute('data-pf-clair'); });   // 1) on retire tout
    var F = L.map(famille);                                                                              // 2) on lit le style de la page
    L.forEach(function (el, i) { if (!F[i]) return; el.setAttribute('data-pf', F[i][0]); if (F[i][1]) el.setAttribute('data-pf-rond', ''); });   // 3) on range
    void document.body.offsetWidth; R.removeAttribute('data-pf-mesure');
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
  // 16/12/2026 (retour de l'agence : « le bleu attaque ») : UN seul bouton bleu plein par écran (la page, ou chaque fenêtre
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
/* 16/12/2026 (l'agence : « quand j'ai fini la nécro, comment je retourne à l'accueil ? ») : dès qu'on descend dans une page,
   une petite barre reste en bas à gauche : « ‹ Prénom NOM » (retour au défunt, si la page en a un) et « 🏠 Accueil ».
   Jamais sur l'accueil, dans un cadre, une fenêtre de connexion Microsoft ni à l'impression. */
(function () {
  try { if (window.top !== window || /^msal/i.test(window.name || '')) return; } catch (e) { return; }
  function demarre() {
    var a = document.querySelector('a.home,a.pfdHome,a.pfHome'); if (!a || document.getElementById('pfRetour')) return;
    var racine = a.href.replace(/index\.html$/, ''), sp = new URLSearchParams(location.search), q = sp.has('demo') ? '?demo' : sp.get('test') ? '?test=' + encodeURIComponent(sp.get('test')) : '';
    var nom = ''; try { nom = (new URLSearchParams(location.hash.slice(1)).get('defunt') || '').trim(); } catch (e) {}
    var surDossier = /\/dossier\.html$/.test(location.pathname);
    var b = document.createElement('div'); b.id = 'pfRetour';
    var R = window.PFNAV && PFNAV.lieu.retour();   // 21/12 23 h 06 : le même « ‹ » qu'en haut, avec le nom du lieu d'où l'on vient
    b.innerHTML = R ? '<a class="pfR" data-pfret="1" href="' + R.url.replace(/"/g, '%22') + '">‹ ' + R.nom.replace(/[<>&"]/g, '') + '</a>' : (nom && !surDossier ? '<a class="pfR" href="' + racine + 'dossier.html' + q + '#defunt=' + encodeURIComponent(nom) + '">‹ ' + nom.replace(/[<>&"]/g, '') + '</a>' : '');
    b.innerHTML += '<a class="pfR" href="' + a.getAttribute('href') + '"><span aria-hidden="true">🏠</span> Accueil</a>';
    var st = document.createElement('style');
    st.textContent = '#pfRetour{position:fixed;left:16px;bottom:16px;z-index:2147482000;display:flex;gap:8px;opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .2s,transform .2s}'
      + '#pfRetour.on{opacity:1;transform:none;pointer-events:auto}'
      + '#pfRetour a.pfR{display:inline-flex;align-items:center;gap:6px;min-height:48px;padding:10px 18px;border-radius:24px;background:#fff;color:#0058b9;border:1px solid #c6ddfa;box-shadow:0 6px 20px rgba(0,0,0,.12);font:700 16px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;text-decoration:none;white-space:nowrap;max-width:46vw;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box}'
      + '#pfRetour a.pfR:hover{background:#e8f1fd}@media print{#pfRetour{display:none!important}}';
    document.head.appendChild(st); document.body.appendChild(b);
    var maj = function () { b.classList.toggle('on', (window.scrollY || document.documentElement.scrollTop) > 250); };
    window.addEventListener('scroll', maj, { passive: true }); maj();
  }
  if (document.readyState === 'complete') setTimeout(demarre, 300); else window.addEventListener('load', function () { setTimeout(demarre, 300); });
})();

/* 16/12/2026 (l'agence : « ça bouge dans tous les sens » à l'ouverture de la Nécro) : la page est cachée par lib/style.css
   tant qu'elle se met en place. On la montre quand plus rien ne bouge depuis 0,18 s après le chargement (au plus 1,2 s). */
(function () {
  var R = document.documentElement, fini = false, dernier = 0;
  function montre() { if (fini) return; fini = true; R.classList.add('pf-pret'); }
  try { if (window.top !== window) { montre(); return; } } catch (e) { montre(); return; }
  function bouge() { dernier = performance.now(); }
  try { new PerformanceObserver(function (l) { if (l.getEntries().length) bouge(); }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
  function guette() { if (fini) return; if (performance.now() - dernier >= 180) montre(); else setTimeout(guette, 60); }
  function suit() { try { new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].type === 'childList') { bouge(); return; } }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.body) suit(); else document.addEventListener('DOMContentLoaded', suit);
  if (document.readyState === 'complete') setTimeout(guette, 120); else window.addEventListener('load', function () { bouge(); setTimeout(guette, 120); });
  setTimeout(montre, 1200);
})();
/* 20/12/2026 : dates, raccourcis, fin claire et « ‹ Retour », pareil sur toutes les pages (lib/partout.js) */
(function(){ try{ var me=document.currentScript||[].slice.call(document.scripts).filter(function(s){ return /lib\/style\.js/.test(s.src); })[0]; if(!me||window.PFPARTOUT) return;
  var s=document.createElement("script"); s.src=me.src.replace(/style\.js.*$/,"partout.js"); (document.head||document.documentElement).appendChild(s); }catch(e){} })();
