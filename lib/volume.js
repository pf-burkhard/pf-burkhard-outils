/* Le design « en volume » (27/12/2026) : pose le paysage de l'heure à l'accueil, le lieu des obsèques derrière le nom du défunt,
   et l'objet du sujet à côté du titre des autres pages. Le style est dans lib/volume.css. Aucune donnée lue ni écrite.
   Dans l'application d'essai seulement : « Avant / Nouveau » et l'heure choisie (localStorage pfvol, pfvolh). */
(function(){
  var R=document.documentElement, S=document.currentScript, IM=new URL("../images/volume/",S.src).href, essai=!!window.PFMONDE, lire=function(k){ try{ return essai?localStorage.getItem(k):null; }catch(e){ return null; } };
  if(lire("pfvol")==="0") return;
  R.classList.add("vol");
  var url=function(n){ return 'url("'+IM+n+'.webp")'; };
  function ciel(c,m){ c.style.setProperty("--vp",url(m)); c.style.setProperty("--vg",url(m+"-large")); }
  function moment(){ var h=new Date().getHours(), f=lire("pfvolh"); return f||(h<11?"matin":h<17?"jour":"soir"); }
  function heure(){ var m=moment(); if(R.getAttribute("data-moment")!==m){ R.setAttribute("data-moment",m); var c=document.querySelector(".vCiel"); if(c) ciel(c,m); } }
  heure();
  /* le titre de la page → l'objet et la couleur du sujet */
  var TITRES={ dossier:["classeur","#8a45b8"], afaire:["telephone","#0071e3"], stock:["cercueil","#b87a3a"], annuaire:["telephone","#0071e3"], necro:["journal","#0885b0"], missions:["fourgon","#2f7fa8"], porteurs:["badge","#a07a48"], scans:["trombone","#d98a1e"], mails:["enveloppe","#0885b0"], mairie:["mairie","#3f7fd0"], stats:["presse","#4f4dc9"], encaissements:["classeur","#8a45b8"], commander:["urne","#4f4dc9"], keskastel:["monument","#8a6f58"], cercueils:["cercueil","#b87a3a"], contrats:["bougie","#c9702a"], "info-dossier":["bougie","#c98a3a"] };
  function poser(){
    var p=R.getAttribute("data-page"), T=TITRES[p], h=T&&(p==="dossier"?document.querySelector("#vA h1"):Array.prototype.find.call(document.querySelectorAll("h1"),function(x){ return x.offsetWidth; }));
    if(p==="accueil"&&!document.querySelector(".vCiel")){ var c=document.createElement("div"); c.className="vCiel"; c.setAttribute("aria-hidden","true"); ciel(c,moment()); document.body.prepend(c); }
    if(h&&!document.querySelector(".vTitre")){ h.classList.add("vTitre"); (p==="info-dossier"?h.closest(".top"):h).style.setProperty("--vo",url(T[0])); h.style.setProperty("--vc",T[1]); }
    var d=document.getElementById("dT"), s=document.getElementById("dS");
    if(d&&s){ var l=document.querySelector(".vLieu"); if(!l){ l=document.createElement("div"); l.className="vLieu"; l.setAttribute("aria-hidden","true"); l.appendChild(document.createElement("i")); d.before(l);
        var tailler=function(){ var a=d.getBoundingClientRect(), b=s.getBoundingClientRect(); if(a.height) l.style.setProperty("--vh",Math.round(b.bottom-l.getBoundingClientRect().top)+"px"); };
        var o=new ResizeObserver(tailler); o.observe(d); o.observe(s); addEventListener("resize",tailler); }
      var i=s.querySelector("[data-ic]"), k=i&&i.getAttribute("data-ic"), f=document.querySelector(".frise"), q=f?f.innerHTML:"", v="lieu-"+(k==="flamme"||/data-ic="flamme"/.test(q)?"crematorium":k==="tombe"||/data-ic="tombe"/.test(q)?"cimetiere":k==="eglise"||/data-ic="eglise"/.test(q)?"eglise":"eglise");
      if(l.getAttribute("data-lieu")!==v){ l.setAttribute("data-lieu",v); l.style.setProperty("--vp",url(v)); } }
  }
  function demarre(){ poser(); var t=0; new MutationObserver(function(){ if(!t) t=requestAnimationFrame(function(){ t=0; poser(); }); }).observe(document.body,{childList:true,subtree:true}); setInterval(heure,60000); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ setTimeout(demarre,0); }); else setTimeout(demarre,0);
})();
