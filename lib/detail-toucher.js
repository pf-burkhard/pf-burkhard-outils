/* 21/12/2026 (règle de l'agence, 12 h 21 : l'essentiel au premier regard, le détail « en appuyant »).
   Tout élément qui porte data-detail="…" (qui l'a fait, quand) : à la souris, le détail s'affiche au survol (attribut title) ;
   au doigt (iPhone, tablette) ou au clic, une petite bulle s'ouvre sous l'élément avec ce détail, et se referme au toucher suivant
   ou après 4 s. Un bouton ou un lien dans l'élément garde son action : la bulle ne s'ouvre pas dessus. */
(function(){
  "use strict";
  var bulle=null, minuterie=0;
  function fermer(){ if(bulle){ bulle.remove(); bulle=null; } clearTimeout(minuterie); }
  function ouvrir(el){ fermer();
    bulle=document.createElement("div"); bulle.className="pfDetail"; bulle.setAttribute("role","status"); bulle.textContent=el.getAttribute("data-detail");
    bulle.style.cssText="position:absolute;z-index:9997;max-width:min(360px,calc(100vw - 24px));background:#fff;color:#1d2b4a;border:1px solid #d9dfe9;font:500 15px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;padding:9px 13px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.18)";
    document.body.appendChild(bulle);
    var r=el.getBoundingClientRect(), l=Math.max(12,Math.min(r.left+window.scrollX,window.scrollX+document.documentElement.clientWidth-bulle.offsetWidth-12));
    bulle.style.left=l+"px"; bulle.style.top=(r.bottom+window.scrollY+6)+"px";
    minuterie=setTimeout(fermer,4000); }
  document.addEventListener("click",function(e){
    var el=e.target.closest&&e.target.closest("[data-detail]");
    if(!el||e.target.closest("a,button,input,select,textarea,summary")){ fermer(); return; }
    if(!el.getAttribute("data-detail")) return;
    if(bulle&&bulle._de===el){ fermer(); return; }
    ouvrir(el); bulle._de=el; },true);
  document.addEventListener("keydown",function(e){ var el=e.target.closest&&e.target.closest("[data-detail]"); if(el&&(e.key==="Enter"||e.key===" ")&&el===e.target){ e.preventDefault(); ouvrir(el); bulle._de=el; } if(e.key==="Escape") fermer(); });
  window.addEventListener("scroll",fermer,{passive:true});
})();
