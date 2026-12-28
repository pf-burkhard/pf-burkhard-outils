/* 22/12/2026 (l'agence : « dès qu'il y a quelque chose qui ne va pas, que je sois au courant pour que je puisse reprendre derrière » ;
   carte « Sonne si c'est urgent, le reste attend ») : LA règle qui dit ce qui coince, une seule pour toute l'appli.
   23/12/2026 : « Ce qui coince » est dans la vue d'ensemble (vue.html), pas sur l'accueil, qui reste le même pour toute l'équipe.
   Aucune nouvelle ligne : ce sont celles de l'accueil, quand elles n'avancent plus. On suit le dossier, jamais la personne :
   aucun compte par personne, ni à l'écran ni dans l'alerte.
     Urgent (obsèques sous 2 jours) : mail jamais arrivé · nom faux au crématorium · heure changée, famille pas reprévenue ·
                                      papier de la mairie manquant et porteurs pas déclarés (la veille à partir de 16 h).
     Le reste attend sans bruit     : repoussé 2 fois · 2 appels sans réponse · crémation pas refacturée.
   « ✋ Je m'en occupe » (dans la vue) : toute l'équipe lit « ✋ Sacha s'en occupe » sur la ligne de l'accueil, pendant 3 jours.
   L'alerte (SONNE) : un élément « alerte » dans la liste « Cache appli », sans aucun nom, qu'un flux de contact@ transforme en message Teams.
     Une fois par problème (clé « ale|… », rangée avec « Plus tard »), de 7 h à 21 h, jamais en ?demo ni ?test.
     Éteinte tant que le flux n'existe pas.
   PFCOINCE.raison(ligne, boîte, maintenant) → {type, txt, urgent, cle} ou null · .rang(r) · .dit(ligne, boîte) → « ✋ … s'en occupe » ou "" · .decorer(ligne, boîte) · .alerter(raisons)
   PFCOINCE.verifie() → l'heure de la dernière lecture complète (moins de 10 minutes), ou 0 : jamais « rien ne coince » sans elle */
(function(){
 "use strict";
 if(window.PFCOINCE) return;
 var SONNE=false, FRAIS=10*6e4;
 var CA="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Cache appli")+"/items";
 var Q=new URLSearchParams(location.search), demo=Q.has("demo"), test=Q.has("test"), P=window.PFPLUS;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var moi=function(){ try{ return localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 var tard=function(){ return (window.PFRAPPELS&&PFRAPPELS.tard())||{}; };
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], jour=function(d){ d=new Date(d); return isNaN(d)?"":JC[d.getDay()]+" "+d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0"); };
 /* le mot de l'alerte : ce qui coince, jamais pour qui */
 var MOT={mail:"Un mail à une famille n'est jamais arrivé",nom:"Un nom est faux au crématorium",heure:"Une heure a changé, la famille n'est pas reprévenue",mairie:"Il manque un papier de la mairie",port:"Les porteurs ne sont pas prêts"};

 /* les obsèques sous 2 jours (lib/obseques-controle.js) dont le nom est dans la ligne */
 function proche(x){ var O=window.PFOBS, R=O&&O.proches||{}, t=x.dataset.def||x.dataset.pfgT||(x.querySelector("b")||{}).textContent, m=O?O.norm(t).split(" "):[];
  var c=Object.keys(R).filter(function(c){ return c.split(" ").every(function(w){ return m.indexOf(w)>=0; }); })[0]; return c?Object.assign({c:c},R[c]):null; }
 function raison(x,b,now){ now=now||new Date(); var k=x.getAttribute("data-k")||"", id=x.getAttribute("data-id")||"", e=tard()[P.cle(x,b)]||{}, soir=now.getHours()>=16, pr, r=null;
  if(e.tous===P.TOUJOURS) return null;
  if(k.indexOf("ref:")===0){ pr=proche(x); var q=k==="ref:demo"?+now-864e5:parseInt(k.slice(4),36); r={type:"mail",txt:"Jamais arrivé"+(q?", depuis "+jour(q):""),urgent:!!pr,cle:k}; }
  else if(id.indexOf("sbr-faux")===0){ pr=proche(x); r={type:"nom",txt:"À corriger avant la crémation",urgent:!!pr,cle:id}; }
  else if(k.indexOf("obs:")===0){ pr=(window.PFOBS&&PFOBS.proches||{})[k.slice(4)]; if(pr&&pr.manques.indexOf("récap à renvoyer")>=0) r={type:"heure",txt:"L'heure a changé, la famille n'est pas reprévenue",urgent:true,cle:k}; }
  else if(x.dataset.veille!=null) r={type:"mairie",txt:"Papier manquant, c'est "+(x.dataset.veille==="0"?"aujourd'hui":"demain"),urgent:true,cle:x.dataset.cle};
  else if(k.indexOf("port:")===0&&(soir||new Date(x.dataset.lim).toDateString()===now.toDateString())) r={type:"port",txt:"Toujours pas réglé",urgent:true,cle:k.split(":").slice(0,2).join(":")};
  else if(k.indexOf("enc:")===0) r={type:"enc",txt:"Toujours pas refacturée",cle:k};
  if(r) return r;
  var n=Math.max.apply(null,[0].concat(Object.keys(e.n||{}).map(function(p){ return e.n[p]; })));
  if((e.ra||0)>=2) return {type:"appel",txt:e.ra+" appels sans réponse",cle:P.cle(x,b)};
  if(n>=2) return {type:"report",txt:"Repoussé "+n+" fois"+(e.d?" depuis "+jour(e.d):"")+(e.pq?" · "+e.pq:""),cle:P.cle(x,b)};
  return null; }
 var ORDRE=["nom","heure","mail","mairie","port","appel","report","enc"], rang=function(r){ return (r.urgent?0:10)+ORDRE.indexOf(r.type); };   /* l'urgent d'abord */
 /* qui s'en occupe : { par, le } depuis moins de 3 jours, sinon null */
 function pris(x,b){ var e=tard()[P.cle(x,b)]||{}; return e.pris&&Date.parse(e.pris.le)>Date.now()-3*864e5?e.pris:null; }

 /* ---------- sur la ligne de l'accueil : « ✋ Sacha s'en occupe » (et dans le résumé du défunt, quand il a plusieurs choses : lib/a-faire-jeu.js) ---------- */
 function dit(x,b){ var q=pris(x,b); return q?"✋ "+(q.par===moi()?"Vous vous en occupez":PFEQUIPE.dit(q.par)+" s'en occupe"):""; }
 function decorer(x,b){ var z=x.querySelector("div:not(.ac)"), s=x.querySelector(".pfcoT"), h=dit(x,b);
  if(!z) return; if(!h){ if(s) s.remove(); return; } if(!s){ s=document.createElement("small"); s.className="pfcoT"; z.appendChild(s); } if(s.textContent!==h) s.textContent=h; }

 function panne(){ return !!(window.PFLU&&PFLU.etat().ko); }   /* une liste pas lue (lib/etat-lecture.js) */
 function verifie(){ if(demo) return Date.now(); if(panne()) return 0; var L=window.PFVERIF||{}, T=["obs","refus","oubli","mairie","tard"].map(function(k){ return L[k]||0; }), m=Math.min.apply(null,T); return Date.now()-m<FRAIS?m:0; }

 /* ---------- l'alerte ---------- */
 var encours=false;
 async function alerter(L,now){ now=now||new Date(); var h=now.getHours(); if(!SONNE||demo||test||encours||h<7||h>=21) return; var T=tard(), N=L.filter(function(r){ return r.urgent&&!T["ale|"+r.cle]; }); if(!N.length) return;
  encours=true;
  try{ for(var i=0;i<N.length;i++) await (async function(r){ var k="ale|"+r.cle, premier=false;
    await PFRAPPELS.tardNoter(function(T){ premier=!T[k]; if(premier) T[k]={le:new Date().toISOString()}; }); if(!premier) return;   /* un autre poste l'a déjà dit */
    try{ var t=await PFRAPPELS.jeton(["Sites.ReadWrite.All"]), x=await fetch(CA,{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({fields:{Title:"alerte",Json:JSON.stringify({txt:MOT[r.type]})}})}); if(!x.ok) throw new Error("Microsoft "+x.status); }
    catch(e){ await PFRAPPELS.tardNoter(function(T){ delete T[k]; }); throw e; } })(N[i]); }
  catch(e){ console.warn("alerte",e); } encours=false; }

 var st=document.createElement("style"); st.textContent=".fb .pfcoT{display:block;font-size:14px;line-height:1.35;font-weight:600;color:#187a33;padding:2px 0}.fb .pfg-t .pfcoT{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fb .pfg-t .pfcoT.m{color:#0b5f78}@media(max-width:700px){.fb>.pfg-t:has(.pfcoT)>div:not(.ac){display:contents}.fb>.pfg-t:has(.pfcoT)>.pfg-av{grid-area:1/1}.fb>.pfg-t:has(.pfcoT)>div>b{grid-area:1/2;align-self:center}.fb>.pfg-t:has(.pfcoT)>.ac{grid-area:1/3}.fb .pfg-t .pfcoT{grid-column:2/-1;margin-top:-8px}}"; document.head.appendChild(st);
 window.PFCOINCE={raison:raison,rang:rang,pris:pris,dit:dit,decorer:decorer,alerter:alerter,verifie:verifie};
})();
