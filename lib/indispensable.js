/* 29/12/2026 (l'agence : « mettre une obligation avant de continuer pour pas qu'il y ait un manquement dans les informations ») :
   quatre réponses sans lesquelles la suite coince, demandées une seule fois, au moment d'enregistrer l'Info de dossier.
     la date du décès (sans elle, l'appli ne peut pas compter le délai légal) · où repose le défunt (la bonne mairie, les porteurs)
     · crémation ou inhumation (tout le parcours) · le téléphone de la famille (une heure qui change).
   Une seule fenêtre, seulement ce qui manque, et toujours une sortie : « Je ne sais pas encore » enregistre en un toucher.
   La réponse est rangée avec les autres « Pas encore connue » (Notes, ligne « À confirmer : … », sans nouvelle colonne) ; l'accueil et la page
   du défunt la redemandent. Seuls les dossiers où quelqu'un l'a répondu sont rappelés : rien ne tombe d'un coup sur les anciens.
     PFINDIS.reste({deces, repos, type, tel, notes}) → [{id, l, et}] ce qui a été remis à plus tard et manque toujours
     PFINDIS.demander({ids, defunt, repos:[choix], v:{déjà tapé}, date(v) → {txt} ou false}) → null (retour) ou {v:{id: valeur}, plusTard:[ids]} */
(function(){
 "use strict";
 if(window.PFINDIS) return;
 var S=function(v){ return String(v==null?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 /* mot = ce qui est écrit dans « À confirmer : … » ; et = le bloc de « Modifier » où ça se complète */
 var Q={deces:{mot:"date du décès",l:"Date du décès",et:"repos",re:/date du d[ée]c[èe]s/i},repos:{mot:"lieu de repos",l:"Lieu de repos",et:"repos",re:/lieu de repos/i},
  type:{mot:"choix des obsèques",l:"Crémation ou inhumation",et:"ensuite",re:/choix des obs[èe]ques/i},tel:{mot:"téléphone de la famille",l:"Téléphone de la famille",et:"pouvoir",re:/t[ée]l[ée]phone de la famille/i}};
 var IDS=["deces","repos","type","tel"];
 function reste(k){ var m=/^\s*À confirmer\s*:\s*(.+?)\s*$/im.exec(S(k&&k.notes)); return m?IDS.filter(function(i){ return Q[i].re.test(m[1])&&!S(k[i]); }).map(function(i){ return {id:i,l:Q[i].l,et:Q[i].et}; }):[]; }

 function style(){ if(document.getElementById("pfIndisCss")) return; var s=document.createElement("style"); s.id="pfIndisCss";
  s.textContent="#pfIndis{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.36);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}"
  +"#pfIndis .c{background:#fff;color:#1d1d1f;border-radius:24px;padding:26px;width:100%;max-width:480px;max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.25);position:relative}"
  +"#pfIndis h3{font-size:24px;line-height:1.2;margin:0 48px 4px 0}#pfIndis .n{font-size:17px;color:#6e6e73;margin:0}"
  +"#pfIndis .q{margin-top:20px}#pfIndis .q>label{display:block;font-size:17px;font-weight:650;margin:0 0 8px}"
  +"#pfIndis input{width:100%;box-sizing:border-box;font:inherit;font-size:19px;min-height:54px;padding:12px 16px;border:1.5px solid #d2d2d7;border-radius:12px;background:#fff;color:inherit}#pfIndis input:focus{outline:3px solid rgba(0,113,227,.35);border-color:#0071e3}"
  +"#pfIndis .s{display:flex;flex-wrap:wrap;gap:8px}#pfIndis .s button{flex:1 1 auto;font:inherit;font-size:17px;font-weight:600;min-height:50px;padding:10px 14px;border:1.5px solid #d2d2d7;border-radius:12px;background:#fff;color:#1d1d1f;cursor:pointer}#pfIndis .s button[aria-pressed=true]{border-color:#0071e3;background:#e8f2fe;color:#0058b8}"
  +"#pfIndis .q .er{display:none;color:#b3261e;font-size:16px;font-weight:600;margin-top:6px}#pfIndis .q.ko .er{display:block}#pfIndis .q.ko input,#pfIndis .q.ko .s button{border-color:#d93025}"
  +"#pfIndis .p{display:flex;flex-direction:column;gap:8px;margin-top:24px}#pfIndis .p button{font:inherit;font-size:18px;font-weight:650;min-height:54px;border:0;border-radius:14px;cursor:pointer;width:100%}#pfIndis .oui{background:#0071e3;color:#fff}#pfIndis .pas{background:#f0f0f3;color:#1d1d1f}"
  +"#pfIndis .x{position:absolute;top:16px;right:16px;width:44px;height:44px;border:0;border-radius:50%;background:#f0f0f3;color:#1d1d1f;font:inherit;font-size:20px;cursor:pointer}"
  +"@media(max-width:560px){#pfIndis{align-items:flex-end;padding:0}#pfIndis .c{border-radius:24px 24px 0 0;padding:20px 18px 0;max-height:92dvh}#pfIndis h3{font-size:22px}#pfIndis .q{margin-top:14px}#pfIndis .q>label{margin-bottom:6px}"
  +"#pfIndis .p{position:sticky;bottom:0;flex-direction:row-reverse;margin:16px -18px 0;padding:10px 18px calc(12px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e5e5ea}#pfIndis .p button{flex:1;font-size:17px;padding:6px 8px}}";
  document.head.appendChild(s); }

 function demander(o){ var ids=IDS.filter(function(i){ return (o.ids||[]).indexOf(i)>=0; }); if(!ids.length) return Promise.resolve({v:{},plusTard:[]});
  if(document.getElementById("pfIndis")) return Promise.resolve(null);   /* deux touchers de suite : une seule fenêtre */
  style(); var V={}, av=o.v||{}, avant=document.activeElement;
  var chx=function(i,L){ return '<div class="s" role="group" aria-label="'+esc(Q[i].l)+'">'+L.map(function(x){ return '<button type="button" data-c="'+i+'" data-v="'+esc(x)+'" aria-pressed="false">'+esc(x)+'</button>'; }).join("")+'</div>'; };
  var cas={deces:function(){ return '<label for="pfiD">Date du décès</label><input id="pfiD" data-i="deces" inputmode="numeric" autocomplete="off" value="'+esc(av.deces)+'"><div class="er">Cette date n\'est pas comprise</div>'; },
   repos:function(){ return '<label for="pfiR">Où repose le défunt ?</label>'+chx("repos",o.repos||[])+'<input id="pfiR" data-i="repos" autocomplete="off" aria-label="Autre lieu" placeholder="Autre lieu" style="margin-top:8px"><div class="er">À choisir</div>'; },
   type:function(){ return '<label>Crémation ou inhumation ?</label>'+chx("type",["Crémation","Inhumation"])+'<div class="er">À choisir</div>'; },
   tel:function(){ return '<label for="pfiT">Téléphone de la famille</label><input id="pfiT" data-i="tel" type="tel" inputmode="tel" autocomplete="off" value="'+esc(av.tel)+'"><div class="er">Ce numéro n\'est pas complet</div>'; }};
  var b=document.createElement("div"); b.id="pfIndis"; b.className="no-pf no-garde"; b.setAttribute("role","dialog"); b.setAttribute("aria-modal","true"); b.setAttribute("aria-labelledby","pfiH");
  b.innerHTML='<div class="c"><h3 id="pfiH">'+(ids.length>1?"Il manque "+ids.length+" réponses":"Il manque une réponse")+'</h3><p class="n">'+esc(o.defunt)+'</p><button type="button" class="x" aria-label="Retour">✕</button>'
   +ids.map(function(i){ return '<div class="q" data-q="'+i+'">'+cas[i]()+'</div>'; }).join("")
   +'<div class="p"><button type="button" class="oui">Enregistrer</button><button type="button" class="pas">Je ne sais pas encore</button></div></div>';
  document.body.appendChild(b);
  var $=function(s){ return b.querySelector(s); }, iD=$('[data-i="deces"]'); if(iD&&window.PFMASK) PFMASK.date(iD);
  /* la réponse d'une question : une valeur, "" (rien), ou false (tapé, pas compris) */
  function lire(i){ if(i==="type") return V.type||""; var x=S($('[data-i="'+i+'"]').value); if(i==="repos") return x||V.repos||""; if(!x) return "";
   if(i==="deces"){ var d=o.date?o.date(x):{txt:x}; return d?d.txt:false; }
   return !window.PFTELFAM||PFTELFAM.complet(x)?x:false; }
  return new Promise(function(ok){
   var fin=function(r){ b.remove(); document.removeEventListener("keydown",clav,true); try{ if(avant&&avant.focus) avant.focus({preventScroll:true}); }catch(e){} ok(r); };
   /* toutes = « Enregistrer » : chaque case attend sa réponse. Sinon « Je ne sais pas encore » : ce qui est tapé est gardé, le reste est remis à plus tard. */
   function valider(toutes){ var R={v:{},plusTard:[]}, ko=null; ids.forEach(function(i){ var x=lire(i), q=$('[data-q="'+i+'"]'), mal=x===false||toutes&&!x; q.classList.toggle("ko",mal);
      var er=q.querySelector(".er"); if(er&&(i==="deces"||i==="tel")) er.textContent=x===false?(i==="deces"?"Cette date n'est pas comprise":"Ce numéro n'est pas complet"):"À remplir";
      if(mal){ ko=ko||q; return; } if(x) R.v[i]=x; else R.plusTard.push(i); });
     if(ko){ var f=ko.querySelector("input,button"); ko.scrollIntoView({block:"nearest"}); if(f) f.focus(); return; } fin(R); }
   function clav(e){ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); fin(null); return; }
     if(e.key==="Enter"&&e.target.tagName==="INPUT"&&b.contains(e.target)){ e.preventDefault(); var L=[].slice.call(b.querySelectorAll("input")), n=L[L.indexOf(e.target)+1]; e.target.blur(); if(n) n.focus(); else b.querySelector(".oui").focus(); return; }   /* 29/12/2026 : Entrée ne valide plus tout seul, elle amène au bouton */
     if(e.key==="Tab"){ var T=[].slice.call(b.querySelectorAll("button,input")), a=document.activeElement; if(!b.contains(a)||e.shiftKey&&a===T[0]||!e.shiftKey&&a===T[T.length-1]){ e.preventDefault(); T[e.shiftKey?T.length-1:0].focus(); } } }
   document.addEventListener("keydown",clav,true);
   b.addEventListener("input",function(e){ var q=e.target.closest(".q"); if(q) q.classList.remove("ko"); if(e.target.dataset.i==="repos"&&S(e.target.value)){ V.repos=""; q.querySelectorAll("[data-c]").forEach(function(x){ x.setAttribute("aria-pressed","false"); }); } });
   b.addEventListener("click",function(e){ var c=e.target.closest("[data-c]");
    if(c){ var i=c.dataset.c, on=c.getAttribute("aria-pressed")!=="true", q=c.closest(".q"); q.querySelectorAll("[data-c]").forEach(function(x){ x.setAttribute("aria-pressed",String(x===c&&on)); }); V[i]=on?c.dataset.v:""; q.classList.remove("ko"); if(i==="repos") $('[data-i="repos"]').value=""; return; }
    if(e.target.closest(".oui")) valider(true); else if(e.target.closest(".pas")) valider(false); else if(e.target.closest(".x")||e.target===b) fin(null); });
   /* au doigt, le clavier ne s'ouvre pas tout seul : il cacherait « Je ne sais pas encore » */
   var doigt=window.matchMedia&&matchMedia("(pointer:coarse)").matches, f=$(doigt?".c":".q input,.q button"); if(doigt) f.tabIndex=-1; if(f){ if(doigt) f.style.outline="none"; f.focus({preventScroll:true}); } }); }
 window.PFINDIS={style:style,IDS:IDS,Q:Q,reste:reste,demander:demander};
})();
