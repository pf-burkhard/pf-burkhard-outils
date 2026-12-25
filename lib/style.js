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
  var s=document.createElement("script"); s.src=me.src.replace(/style\.js.*$/,"partout.js"); (document.head||document.documentElement).appendChild(s);
  var n=document.createElement("script"); n.src=me.src.replace(/style\.js.*$/,"anime.js"); (document.head||document.documentElement).appendChild(n);
  if(!window.PFGENE){ var g=document.createElement("script"); g.src=me.src.replace(/style\.js.*$/,"gene.js"); (document.head||document.documentElement).appendChild(g); }   /* 25/12, essai : « Ça m'a gêné », en bas de chaque page */ }catch(e){} })();
/* 24/12/2026 (l'agence : « l'accueil est assez fade », puis « pousse sur toutes les pages ») : LES ICÔNES DE COULEUR, partout les mêmes.
   Un repère emoji seul (tuile, ligne, étape, titre de carte) est redessiné en icône : un dessin et une couleur par sujet, sur toutes les pages.
   Le texte de la page n'est pas changé (les scripts et le lecteur d'écran lisent toujours l'emoji) : on pose seulement data-ic.
   La forme et la place : lib/couleur.css. Rouge et vert ne servent jamais ici : ils disent un état. À l'impression, rien ne change.
   Ajouter une icône : un dessin 24 × 24 au trait dans D, puis ses emojis dans E. */
(function () {
  if (window.PFICONES) return;
  var D = {
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/>',
    suivi: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.6"/><path d="M9 4.5V3h6v1.5M8.6 11l1.2 1.2 2-2.2M8.6 16l1.2 1.2 2-2.2M14.2 11.2h1.6M14.2 16.2h1.6"/>',
    necro: '<path d="M4 5h13v13.500a1.8 1.8 0 0 0 3.6 0V9H17M4 5v13a2.4 2.4 0 0 0 2.4 2.400h12.400M7.2 8.600h6.400v3.600H7.200zM7.2 15.200h6.400M7.2 17.600h4"/>',
    scan: '<path d="M19.6 11.4l-7.8 7.8a5 5 0 0 1-7-7l8.2-8.200a3.3 3.3 0 0 1 4.7 4.700l-8.1 8.100a1.6 1.6 0 0 1-2.3-2.300l7.2-7.2"/>',
    equipe: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c0-3.6 2.7-6 6.2-6s6.2 2.4 6.2 6M15.4 4.900a3.4 3.4 0 0 1 0 6.200M17.4 14.500c2.3.8 3.8 2.8 3.8 5.5"/>',
    famille: '<circle cx="7.5" cy="8" r="2.9"/><circle cx="16.5" cy="8" r="2.9"/><path d="M2.5 19c0-3.2 2-5.3 5-5.3 1.9 0 3.5.9 4.5 2.4 1-1.5 2.6-2.4 4.5-2.4 3 0 5 2.1 5 5.3"/>',
    dossier: '<path d="M3.2 18V6.400a1.9 1.9 0 0 1 1.9-1.900h4.100l2.2 2.700h7.500a1.9 1.9 0 0 1 1.9 1.900V18a1.9 1.9 0 0 1-1.9 1.900H5.100A1.9 1.9 0 0 1 3.2 18zM3.2 11h17.6"/>',
    tel: '<path d="M8.6 3.800l1.8 4.2-2.2 1.700a13 13 0 0 0 6.1 6.100l1.7-2.2 4.2 1.800v3.200a1.9 1.9 0 0 1-2.1 1.900C10.3 19.8 4.2 13.7 3.5 5.900a1.9 1.9 0 0 1 1.9-2.100z"/>',
    mail: '<rect x="3" y="5.2" width="18" height="13.8" rx="2.6"/><path d="M3.8 7.200l8.2 6.2 8.2-6.2"/>',
    panier: '<path d="M2.8 4h2.600l2.3 10.800h9.900l2.2-7.900H6.1"/><circle cx="9" cy="19" r="1.5"/><circle cx="16.4" cy="19" r="1.5"/>',
    imprimer: '<path d="M7 9V3.800h10V9M7 17.500H5.200A1.9 1.9 0 0 1 3.3 15.600v-4.700A1.9 1.9 0 0 1 5.2 9h13.600a1.9 1.9 0 0 1 1.9 1.900v4.700a1.9 1.9 0 0 1-1.9 1.900H17"/><path d="M7 14.200h10v6.200H7z"/>',
    vehicule: '<path d="M3 16.800V7.600a1.7 1.7 0 0 1 1.7-1.700h9.200v10.900M13.9 9.200h3.600l3.5 3.900v3.700h-1.600M9.4 16.800h5.200M3 16.800h1.8"/><circle cx="7.1" cy="17.2" r="2.1"/><circle cx="17" cy="17.2" r="2.1"/>',
    repos: '<path d="M3 5.500v13M3 15.500h18M21 18.500v-5a3 3 0 0 0-3-3h-7.200v5"/><circle cx="6.9" cy="11.6" r="1.9"/>',
    cercueil: '<path d="M9 3h6l3.5 5.500L15.6 21H8.400L5.5 8.500z"/><path d="M12 7v7M9.8 9.500h4.4"/>',
    eglise: '<path d="M12 2.500v5M10 4.600h4M7 20.500v-8.300l5-4.2 5 4.200v8.300M3 20.500v-5.600l4-1.900M21 20.500v-5.600l-4-1.900M3 20.500h18M10.2 20.500v-3.200a1.8 1.8 0 0 1 3.6 0v3.2"/>',
    tombe: '<path d="M6 19V9.500a6 6 0 0 1 12 0V19M3.5 20.500h17M12 8v6M9.8 10h4.4"/>',
    flamme: '<path d="M12 3c.6 3.4 5.8 5.6 5.8 11a5.8 5.8 0 0 1-11.6 0c0-2.2 1-3.7 2.2-5 .3 1.5 1 2.3 1.9 2.700C10 8.6 10.6 5.2 12 3z"/>',
    urne: '<path d="M9 3.500h6M10 3.500v2.200M14 3.500v2.200M8 8.200a2.5 2.5 0 0 1 2.5-2.500h3A2.5 2.5 0 0 1 16 8.200M7.2 8.200h9.600c1.6 4 .6 7.6-2.3 10.300h-5C6.6 15.8 5.6 12.2 7.2 8.200zM8.8 20.700h6.4"/>',
    pierre: '<path d="M3.5 8.500L8 4.500h12.500L16 8.500zM3.5 8.500V19H16V8.500M16 19l4.5-4V4.500M7 13h5.5"/>',
    portrait: '<ellipse cx="12" cy="12" rx="7.3" ry="9"/><circle cx="12" cy="10" r="2.7"/><path d="M7.6 18.200c.6-2.5 2.2-3.8 4.4-3.800s3.8 1.3 4.4 3.8"/>',
    mairie: '<path d="M3 9.500L12 4l9 5.500zM5 9.500V18M9.7 9.500V18M14.3 9.500V18M19 9.500V18M3 20.500h18M4 18h16"/>',
    photo: '<path d="M3 18V8.700a1.9 1.9 0 0 1 1.9-1.900h2.500L9 4.500h6l1.6 2.300h2.500A1.9 1.9 0 0 1 21 8.700V18a1.9 1.9 0 0 1-1.9 1.900H4.900A1.9 1.9 0 0 1 3 18z"/><circle cx="12" cy="13" r="3.6"/>',
    cloche: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.5 1.500h-15zM10 20.500h4"/>',
    mot: '<path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.500v9A1.5 1.5 0 0 1 20 17h-8l-4.5 3.500V17H4a1.5 1.5 0 0 1-1.5-1.500v-9A1.5 1.5 0 0 1 4 5zM7.5 9.300h9M7.5 12.700h5.5"/>',
    heure: '<circle cx="12" cy="12" r="8.7"/><path d="M12 7v5.200l3.4 2"/>',
    bougie: '<path d="M8.5 11h7v9.500h-7zM12 11V8.700M12 2.800c1.3 1.5 1.9 2.5 1.9 3.700a1.9 1.9 0 0 1-3.8 0c0-1.2.6-2.2 1.9-3.700zM6 20.500h12"/>',
    euro: '<path d="M17.5 6.300A7 7 0 1 0 17.5 17.700M4 10.300h9M4 13.700h8"/>',
    double: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.4"/><path d="M15.5 8.500V5.900a2.4 2.4 0 0 0-2.4-2.400H5.900a2.4 2.4 0 0 0-2.4 2.400v7.200a2.4 2.4 0 0 0 2.4 2.400h2.6"/>',
    bouclier: '<path d="M12 3l7.5 2.800v5.400c0 4.6-3 8-7.5 9.8-4.5-1.8-7.5-5.2-7.5-9.800V5.800zM8.8 12l2.3 2.3 4.2-4.5"/>',
    attention: '<path d="M12 4l9 15.500H3zM12 10v4.300M12 16.900v.1"/>',
    malette: '<rect x="3" y="8" width="18" height="11.5" rx="2.2"/><path d="M8.5 8V5.700a1.5 1.5 0 0 1 1.5-1.500h4a1.5 1.5 0 0 1 1.5 1.500V8M3 12.800h18"/>',
    outil: '<path d="M14.5 6.500a4.2 4.2 0 0 1 5-2.700l-2.7 2.7.7 2 2 .7 1-1a4.5 4.5 0 0 1-6.2 4.800L7.6 19.700a2 2 0 0 1-2.9-2.900l6.7-6.700a4.4 4.4 0 0 1 3.1-3.600z"/>',
    crayon: '<path d="M4 20l1-4.500L16.5 4a2 2 0 0 1 3 3L8.5 19zM14.5 6l3.5 3.5"/>',
    epingle: '<path d="M9 3.500h6l-.8 6 3 3.200H6.800l3-3.200zM12 12.700V20.5"/>',
    habit: '<path d="M8.5 3.500L3.5 7l2 4 2-1v10.500h9V10l2 1 2-4-5-3.500a3.6 3.6 0 0 1-7 0z"/>',
    papier: '<path d="M6 3.500h8l4.5 4.500v12.500H6zM14 3.500V8h4.500M9 12.500h6.500M9 16h6.5"/>',
    stats: '<path d="M4 20.500V4M4 20.500h16.500M8.5 17v-5M12.7 17V7.500M17 17v-7"/>',
    livre: '<path d="M5 4.900A1.9 1.9 0 0 1 6.9 3H19v14.500H6.900A1.9 1.9 0 0 0 5 19.400zM5 19.400A1.6 1.6 0 0 0 6.6 21H19v-3.500M9 7.500h6"/>',
    boite: '<path d="M3.5 7.500L12 3l8.5 4.500v9L12 21l-8.5-4.500zM3.5 7.500L12 12l8.5-4.500M12 12v9"/>',
    recherche: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="M15.8 15.800l4.7 4.7"/>',
    colombe: '<path d="M3 13.500c3.5.3 5.5-.4 7.2-2.300L8 4c4.5.7 7.3 2.7 8.2 5.700l1.6-.7a2 2 0 0 1 2.7 1l1 .8-1.9.7c-.6 5-4 8-8.8 8L7 21l.6-3.300C5.5 17 4 15.5 3 13.500z"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7 5.4-5.7"/>',
    attente: '<circle cx="12" cy="12" r="9" stroke-dasharray="3.2 3.2"/><path d="M12 7.500v4.800l3 1.7"/>',
    cadenas: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/>',
    feuille: '<path d="M5 19c0-9 5-14 15-15 0 10-5 15-13 15M5 21c1-5 4-8.5 8-11"/>',
    salon: '<path d="M5.5 11V8a2.5 2.5 0 0 1 2.5-2.500h8A2.5 2.5 0 0 1 18.5 8v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5.500H3zM5.5 18.500v2M18.5 18.500v2"/>',
    hopital: '<rect x="4.5" y="4" width="15" height="16.5" rx="2.5"/><path d="M12 7.500v6M9 10.500h6M10 20.500V17h4v3.5"/>',
    recu: '<path d="M6 3.500h12v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.500zM9 8h6M9 12h6"/>',
    nouveau: '<path d="M12 3l2 5.6 5.6 2-5.6 2L12 18.200l-2-5.6-5.6-2 5.6-2zM19 16.500v4M17 18.500h4"/>',
    balance: '<path d="M12 4v16.500M7 20.500h10M4 7.500l8-2 8 2M4 7.500L1.8 13.500a2.6 2.6 0 0 0 4.8 0zM20 7.500l-2.4 6a2.6 2.6 0 0 0 4.8 0z"/>',
    cible: '<circle cx="12" cy="12" r="8.7"/><circle cx="12" cy="12" r="4.7"/><circle cx="12" cy="12" r=".9"/>',
    porte: '<path d="M6 20.500V5a1.5 1.5 0 0 1 1.5-1.500h9A1.5 1.5 0 0 1 18 5v15.500M3.5 20.500h17M14.5 12v.8"/>',
    interdit: '<circle cx="12" cy="12" r="8.7"/><path d="M6 6l12 12"/>',
    corbeille: '<path d="M4.5 6.500h15M9.5 6.500V4h5v2.500M6.5 6.500l.9 14h9.200l.9-14M10.3 10.500v6M13.7 10.500v6"/>',
    affiche: '<rect x="4" y="3.5" width="16" height="11.5" rx="2"/><path d="M12 15v6M8 7.500h8M8 11h5"/>',
    surligner: '<path d="M14.5 4.500l5 5-8.5 8.500H6v-5zM12 7l5 5M3.5 21h17"/>',
    robe: '<path d="M8.5 3v4L7 10.5 4.5 20.500h15L17 10.5 15.5 7V3M8.5 7h7M7.5 10.500h9"/>',
    maison: '<path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.700V15H9.700v5.500H5a1 1 0 0 1-1-1z"/>',
    agence: '<path d="M4.5 20.500V5.400a1.9 1.9 0 0 1 1.9-1.900h6.700A1.9 1.9 0 0 1 15 5.400v15.100M15 10h2.600a1.9 1.9 0 0 1 1.9 1.900v8.600M2.8 20.500h18.4M8 7.800h3.500M8 11.800h3.500M8 15.800h3.500"/>',
    annonce: '<path d="M4.900 9.200h3.500L17 4.600v14l-8.600-4.600H4.900A1.6 1.6 0 0 1 3.3 12.400v-1.600a1.6 1.6 0 0 1 1.6-1.600zM8.4 9.200V14M7 14l1.300 5.500h2.500L9.700 14.700M20.2 9.700v3.800"/>',
    scelle: '<path d="M12 3.200l1.900 1.500 2.400-.2.700 2.300 2 1.400-.9 2.200.9 2.200-2 1.400-.7 2.300-2.400-.2L12 17.600l-1.900-1.500-2.400.2-.7-2.300-2-1.400.9-2.200L5 8.200l2-1.400.7-2.300 2.400.2zM9.400 10.500l1.800 1.800 3.400-3.600M8.600 16.300L7.400 21.200l4.600-1.900 4.600 1.900-1.200-4.900"/>',
    idee: '<path d="M9.3 17.500h5.4M10.3 20.500h3.400M9.3 17.500v-.9c0-.9-.5-1.500-1.200-2.200a6 6 0 1 1 7.800 0c-.7.7-1.200 1.300-1.200 2.200v.9"/>'
  };
  /* emojis → dessin ; la couleur vient du sujet (B bleu, I indigo, C cyan, A ambre, S sable, V violet, G ardoise) */
  var E = {
    cal: ['B', '📅 🗓'], suivi: ['I', '📋 ✅'], necro: ['C', '📰 🗞'], scan: ['A', '📎'], equipe: ['S', '👷 🦺 👤 👥 ✋'], famille: ['V', '👪 👨‍👩‍👧'], dossier: ['V', '📂 📁 🗂'],
    tel: ['A', '👉 📞 📲 ☎'], mail: ['C', '✉ 📨 📬 📭 📧 💌 📤 📥'], panier: ['A', '🛒'], imprimer: ['B', '🖨'], vehicule: ['S', '🚑 🚐 🚗'], repos: ['V', '🛏'],
    cercueil: ['I', '⚰'], eglise: ['A', '⛪'], tombe: ['I', '🪦'], flamme: ['A', '🔥'], urne: ['C', '⚱ 🏺'], pierre: ['G', '🪨 🧱'], portrait: ['V', '🖼'], mairie: ['B', '🏛 🏦'],
    photo: ['G', '📷 📸'], cloche: ['A', '🔔'], mot: ['C', '💬'], heure: ['G', '🕐 ⏳ ⏰ 🕒'], bougie: ['A', '🕯'], euro: ['S', '💶 💰'], double: ['V', '🔁 🔗 ♻ 🔄'], bouclier: ['I', '🛡'],
    attention: ['A', '⚠'], malette: ['I', '🧰'], outil: ['G', '🔧 🛠 🏗'], crayon: ['B', '✏ ✍'], epingle: ['A', '📌 📍'], habit: ['S', '👔'], papier: ['G', '📄 📝 📜'], stats: ['I', '📊'],
    livre: ['A', '📒 📖 📇'], boite: ['S', '📦'], recherche: ['G', '🔎 🔍'], colombe: ['V', '🕊'], maison: ['B', '🏠'], ok: ['K', ''], attente: ['O', ''], robe: ['S', '👗'], cadenas: ['V', '🔒 🔐'], feuille: ['C', '🌿'], salon: ['S', '🛋'], hopital: ['C', '🏥'], recu: ['G', '🧾'], nouveau: ['B', '🆕 ✨'], balance: ['I', '⚖'], cible: ['B', '🎯'], affiche: ['V', '🪧'], surligner: ['A', '🖍'], porte: ['S', '🚪'], interdit: ['G', '🚫'], corbeille: ['G', '🗑'],
    agence: ['B', '🏢'], annonce: ['V', '📣'], idee: ['A', '💡'], scelle: ['A', '🔏']
  };
  var C = { B: '#0071e3', I: '#4f4dc9', C: '#0885b0', A: '#c96f00', S: '#806440', V: '#8a45b8', G: '#53637d', K: '#1f9d55', O: '#c76a00' };
  var QUI = {}, css = '';
  Object.keys(E).forEach(function (k) {
    E[k][1].split(' ').forEach(function (e) { if (e) QUI[e] = k; });
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + D[k] + '</svg>';
    var u = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")', fin = 'url("data:image/svg+xml,' + encodeURIComponent(svg.replace('1.8', '1.1')) + '")';
    css += '[data-ic=' + k + ']{--ic:' + u + ';--co:' + C[E[k][0]] + '}[data-motif=' + k + ']{--mi:' + fin + ';--mc:' + C[E[k][0]] + '}';
  });
  var VS = /\ufe0f/g, TETE = /^\s*((?:\p{Extended_Pictographic}\ufe0f?(?:\u200d\p{Extended_Pictographic}\ufe0f?)*))\s*/u;
  function cle(t) { return QUI[String(t || '').replace(VS, '').trim()] || ''; }
  /* les repères seuls : la case ne contient que l'emoji */
  var SEULS = '.grid a.t>i,.fb>div>i,.fb>a>i,#petit .l>i,#petit i.e,.ets .ic,.tile>.e,.bon>.e,.obsL>i,.cmL>i,.se,.sr .l>span:first-child,.home>span:first-child,.porte .pqI,.rlI,.fl>i,.pick>span.e,[data-page=stats] div>i';
  /* les titres et libellés qui commencent par un emoji : l'emoji est mis dans sa propre case, le texte ne change pas */
  var TITRES = 'h1,h2,h3,label.l,.chips>button,.mini>a';
  var LIGNES = 'button,a,summary,label,#dS,.fr6,.etD,.pfmaL>i,#pqC,#pqA,.scT,.avP,.st,.m.no-pf,.kpi,.encSt,.c>.l,.tag,.loupe,.daDate,.grp,.score,.tt>p,.pfdSeul>span,.pfdH,.hd>i.ic,.al>i,.ci,[role=dialog],dialog,.w,.step>.ico,.ptitle,.meta>span,.dhint,.issue,.actions>b,.box>p,#pTitle,.tg,.qu,.obsN,.obsL>.v,#reg p,.modal p,h2>i,.hd>span.q,.choisi,.mAide,.pfepL>i,.who,.pfcoT', EMOJI = /(\p{Extended_Pictographic}\ufe0f?(?:\u200d\p{Extended_Pictographic}\ufe0f?)*)[ \u00a0]?/gu, ETATS = { '✅': 'ok', '⏳': 'attente' };
  function poser() {
    if (!document.body || document.body.classList.contains('fiche-a4')) return;
    document.querySelectorAll(SEULS).forEach(function (el) { if (el.closest('.page')) return; var k = cle(el.textContent);
      if ((el.getAttribute('data-ic') || '') !== k) { if (k) el.setAttribute('data-ic', k); else el.removeAttribute('data-ic'); }
      var p = el.parentElement; if (k && p.matches('a.t,.tile') && p.getAttribute('data-motif') !== k) p.setAttribute('data-motif', k); });
    document.querySelectorAll(TITRES).forEach(function (el) {
      if (el.closest('.page,[contenteditable]')) return; var n = el.firstChild; while (n && n.nodeType === 3 && !n.data.trim()) n = n.nextSibling;
      if (!n || n.nodeType !== 3) return; var m = TETE.exec(n.data), k = m && cle(m[1]); if (!k) return;
      var s = document.createElement('span'); s.className = 'pfIc'; s.setAttribute('data-ic', k); s.textContent = m[0]; n.data = n.data.slice(m[0].length);
      el.insertBefore(s, n);
      if (el.parentElement.matches('.chips')) { var t = document.createElement('span'); t.className = 'pfTx'; t.textContent = n.data; el.replaceChild(t, n); } });
    /* « Crémation » / « Inhumation » en étiquette de couleur (les couleurs des fiches de mission) */
    document.querySelectorAll('#pqC a.pr>span,#pqA a.pr>span').forEach(function (el) { var n = el.firstChild; if (!n || n.nodeType !== 3) return;
      var m = /^(?:🔥|🪦) (Crémation|Inhumation)(?: · )?/u.exec(n.data); if (!m) return;
      var s = document.createElement('span'); s.className = 'pfTy ' + (m[1] === 'Crémation' ? 'c' : 'i'); s.textContent = m[1]; n.data = n.data.slice(m[0].length); el.insertBefore(s, n); });
    /* les emojis dans un bouton, un lien ou une ligne : le même dessin, à la taille et de la couleur du texte */
    document.querySelectorAll(LIGNES).forEach(function (el) {
      if (el.closest('.page,[contenteditable],[data-ic]')) return;
      var w = document.createTreeWalker(el, 4), n, L = []; while ((n = w.nextNode())) if ((EMOJI.lastIndex = 0, EMOJI.test(n.data)) && !n.parentElement.closest('[data-ic],textarea,select,script,style')) L.push(n);
      L.forEach(function (n) { var r = n, L2 = [], m; EMOJI.lastIndex = 0;
        while ((m = EMOJI.exec(n.data))) { var k = ETATS[m[1].replace(VS, '')] || cle(m[1]); if (k) L2.push([m.index, m[0].length, k]); }   /* emoji sans dessin : on ne touche à rien (sinon la page se relit sans fin) */
        var fait = 0; L2.forEach(function (x) { var e = r.splitText(x[0] - fait); r = e.splitText(x[1]); fait = x[0] + x[1];
          var s = document.createElement('span'), p = e.parentNode; s.className = 'pfIn'; s.setAttribute('data-ic', x[2]); s.textContent = e.data;
          if (p.textContent.trim() === e.data.trim()) s.setAttribute('data-seul', p === el && el.matches('button') ? '' : 'c'); var g = p.closest('.boite,.kpi,.c'); p.replaceChild(s, e); if (g && !g.hasAttribute('data-motif')) g.setAttribute('data-motif', x[2]); }); }); });
    /* les initiales : toujours la même couleur pour le même défunt */
    document.querySelectorAll('.pfg-av,.pfPh').forEach(function (el) { if (el.hasAttribute('data-av')) return; var l = el.closest('[data-pfg]'), t = l ? l.getAttribute('data-pfg') : el.dataset.k || el.textContent;
      var x = 0; t.toUpperCase().split(/\s+/).sort().join(' ').split('').forEach(function (c) { x = (x * 31 + c.charCodeAt(0)) >>> 0; }); el.setAttribute('data-av', x % 6); });
  }
  window.PFICONES = { poser: poser, cle: cle, dessin: function (k) { return D[k] || ''; }, couleur: function (k) { return E[k] ? C[E[k][0]] : ''; } };   // dessin, couleur : pour lib/chemin.js
  function demarre() {
    var st = document.createElement('style'); st.textContent = '@media screen{' + css + '}'; document.head.appendChild(st);
    var p = location.pathname.replace(/index\.html$/, '').replace(/\/$/, '').split('/').pop().replace(/\.html$/, '');
    document.documentElement.setAttribute('data-page', document.getElementById('jour') ? 'accueil' : p);
    poser(); var t = 0; new MutationObserver(function () { if (!t) t = requestAnimationFrame(function () { t = 0; poser(); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarre); else demarre();
})();
