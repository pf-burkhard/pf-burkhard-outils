/* Le design « Lumière » (28/12/2026) : le style est dans lib/volume.css. Aucune donnée lue ni écrite, aucun texte changé.
   Pose le mur de l'accueil et de la page du défunt, l'image du titre des pages, et la lumière du moment (matin, jour, soir). */
(function(){
  var R=document.documentElement; R.classList.add("vol");
  function heure(){ var h=new Date().getHours(), m=h<11?"matin":h<17?"jour":"soir"; if(R.getAttribute("data-moment")!==m) R.setAttribute("data-moment",m); }
  heure();
  /* la page → l'objet de son titre */
  var TITRES={ dossier:"dossiers", afaire:"telephone", stock:"stock", annuaire:"telephone", necro:"necro", missions:"mission", porteurs:"porteurs", scans:"scans", mails:"courrier", mairie:"mairie", stats:"suivis", encaissements:"carnet", commander:"urne", keskastel:"pierre", cercueils:"stock", contrats:"carnet", "info-dossier":"carnet" };
  function calque(c,n){ var d=document.createElement("div"); d.className=c; d.setAttribute("aria-hidden","true"); for(var i=0;i<n;i++) d.appendChild(document.createElement("i")); return d; }
  function poser(){
    var p=R.getAttribute("data-page"), T=TITRES[p];
    if(p==="accueil"&&!document.querySelector(".vMur")) document.body.prepend(calque("vMur",3));
    var h=T&&(p==="dossier"?document.querySelector("#vA h1"):Array.prototype.find.call(document.querySelectorAll("h1"),function(x){ return x.offsetWidth; }));
    var v=document.querySelector(".vTitre");   /* le titre peut être remplacé après coup (Nécro) : l'image suit celui qui se voit */
    if(h&&h!==v){ if(v){ v.classList.remove("vTitre"); v.removeAttribute("data-nm"); } h.classList.add("vTitre"); (p==="info-dossier"&&h.closest(".top")||h).setAttribute("data-nm",T); }
    var d=document.getElementById("dT"), s=document.getElementById("dS");
    if(d&&s&&!document.querySelector(".vLieu")){ var l=calque("vLieu",0); l.appendChild(calque("vMur",3)); d.before(l);
      var tailler=function(){ var a=d.getBoundingClientRect(), b=s.getBoundingClientRect(); if(a.height) l.style.setProperty("--vh",Math.round(b.bottom-l.getBoundingClientRect().top)+"px"); };
      if(window.ResizeObserver){ var o=new ResizeObserver(tailler); o.observe(d); o.observe(s); } addEventListener("resize",tailler); }
  }
  function demarre(){ poser(); var t=0; new MutationObserver(function(){ if(!t) t=requestAnimationFrame(function(){ t=0; poser(); }); }).observe(document.body,{childList:true,subtree:true}); setInterval(heure,60000); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(demarre,0); }); else setTimeout(demarre,0);
})();
