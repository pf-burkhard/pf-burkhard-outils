/* Le nouveau design (27/12/2026), deux directions au choix. Le style est dans lib/volume.css. Aucune donnée lue ni écrite.
   1 « Lumière » : un mur de couleur au soleil, l'ombre d'un feuillage qui bouge, et une vraie nature morte par sujet.
   2 « Grand air » : un paysage plein écran qui suit l'heure, des cartes de verre posées dessus.
   Refusé par l'agence le 27/12 : l'église en fond (« glauque », et les familles ne sont pas toutes chrétiennes).
   Donc aucun signe religieux ni funèbre dans le décor : un lieu de culte ne s'écrit que dans l'information du dossier.
   Dans l'application d'essai seulement, le choix vient de localStorage : pfvol (0 avant, 1, 2) et pfvolh (l'heure). */
(function(){
  var R=document.documentElement, IM=new URL("../images/volume/",document.currentScript.src).href, essai=!!window.PFMONDE, lire=function(k){ try{ return essai?localStorage.getItem(k):null; }catch(e){ return null; } };
  var D=lire("pfvol")||"1"; if(D==="0") return;
  R.classList.add("vol"); R.setAttribute("data-dir",D);
  function heure(){ var h=new Date().getHours(), m=lire("pfvolh")||(h<11?"matin":h<17?"jour":"soir"); if(R.getAttribute("data-moment")!==m) R.setAttribute("data-moment",m); }
  heure();
  /* la page → la nature morte de son titre */
  var TITRES={ dossier:"dossiers", afaire:"telephone", stock:"stock", annuaire:"telephone", necro:"necro", missions:"mission", porteurs:"porteurs", scans:"scans", mails:"courrier", mairie:"mairie", stats:"suivis", encaissements:"carnet", commander:"urne", keskastel:"pierre", cercueils:"stock", contrats:"carnet", "info-dossier":"carnet" };
  function calque(c,n){ var d=document.createElement("div"); d.className=c; d.setAttribute("aria-hidden","true"); for(var i=0;i<n;i++) d.appendChild(document.createElement("i")); return d; }
  function poser(){
    var p=R.getAttribute("data-page"), T=TITRES[p], B=document.body;
    if(D==="2"&&!document.querySelector(".vFond")) B.prepend(calque("vFond",2));
    if(D==="1"&&p==="accueil"&&!document.querySelector(".vMur")) B.prepend(calque("vMur",3));
    var h=T&&(p==="dossier"?document.querySelector("#vA h1"):Array.prototype.find.call(document.querySelectorAll("h1"),function(x){ return x.offsetWidth; }));
    if(h&&!document.querySelector(".vTitre")){ h.classList.add("vTitre"); (p==="info-dossier"&&h.closest(".top")||h).setAttribute("data-nm",T); }
    var d=document.getElementById("dT"), s=document.getElementById("dS");
    if(d&&s&&!document.querySelector(".vLieu")){ var l=calque("vLieu",0), m=calque("vMur",3); l.appendChild(m); d.before(l);
      var tailler=function(){ var a=d.getBoundingClientRect(), b=s.getBoundingClientRect(); if(a.height) l.style.setProperty("--vh",Math.round(b.bottom-l.getBoundingClientRect().top)+"px"); };
      var o=new ResizeObserver(tailler); o.observe(d); o.observe(s); addEventListener("resize",tailler); }
  }
  function demarre(){ poser(); var t=0; new MutationObserver(function(){ if(!t) t=requestAnimationFrame(function(){ t=0; poser(); }); }).observe(document.body,{childList:true,subtree:true}); setInterval(heure,60000); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(demarre,0); }); else setTimeout(demarre,0);
})();
