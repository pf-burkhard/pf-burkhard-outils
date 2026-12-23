/* 22/12/2026 (l'agence : « dès qu'il y a quelque chose qui ne va pas, que je sois au courant pour que je puisse reprendre derrière » ;
   carte « Sonne si c'est urgent, le reste attend ») : ce qui coince remonte en haut de « À faire aujourd'hui », sous « À reprendre ».
   Aucune nouvelle ligne : ce sont celles de l'accueil, remontées quand elles n'avancent plus. On suit le dossier, jamais la personne :
   aucun nom de collègue, aucun compte par personne, ni à l'écran ni dans l'alerte.
     Urgent (obsèques sous 2 jours) : mail jamais arrivé · nom faux au crématorium · heure changée, famille pas reprévenue ·
                                      papier de la mairie manquant et porteurs pas déclarés (la veille à partir de 16 h).
     Le reste attend sans bruit     : repoussé 2 fois · 2 appels sans réponse · crémation pas refacturée.
   « ✋ Je m'en occupe » : toute l'équipe lit « Sacha s'en occupe » sur la ligne, pendant 3 jours.
   « Rien ne coince » ne s'affiche que si toutes les lectures ont réussi il y a moins de 10 minutes ; sinon « Vérification incomplète ».
   L'alerte (SONNE) : un élément « alerte » dans la liste « Cache appli », sans aucun nom, qu'un flux de contact@ transforme en message Teams.
     Une fois par problème (clé « ale|… », rangée avec « Plus tard »), de 7 h à 21 h, jamais en ?demo ni ?test.
     Éteinte tant que le flux n'existe pas.
   PFCOINCE.raison(ligne, boîte, maintenant) → {type, txt, urgent, cle} ou null */
(function(){
 "use strict";
 if(window.PFCOINCE) return;
 var SONNE=false, FRAIS=10*6e4, DEPART=Date.now();
 var CA="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Cache appli")+"/items";
 var Q=new URLSearchParams(location.search), demo=Q.has("demo"), test=Q.has("test"), P=window.PFPLUS;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var moi=function(){ try{ return localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } }, pourMoi=function(){ return PFEQUIPE.est(moi(),"appli"); };   /* celui qui tient l'appli (lib/equipe.js) */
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
 /* un appel sans réponse est caché pour tout le monde jusqu'au rappel ; au 2e, il se montre quand même ici (sauf « Plus tard » choisi soi-même) */
 function montrer(x,b,r){ var e=tard()[P.cle(x,b)]||{}, q=e.moi&&e.moi[moi()]; return !!r&&pourMoi()&&!(q&&Date.parse(q)>Date.now()); }

 /* ---------- sur la ligne ---------- */
 function decorer(x,b,r){ var z=x.querySelector("div:not(.ac)"), s=x.querySelector(".pfcoT"), e=tard()[P.cle(x,b)]||{}, pris=e.pris&&Date.parse(e.pris.le)>Date.now()-3*864e5?e.pris.par:"", h="";
  if(!z) return; x.classList.toggle("pfco",!!r); x.classList.toggle("pfco-u",!!(r&&r.urgent));
  if(r) h='<em>'+esc(r.txt)+'</em>'+(pris?'<u>✋ '+(pris===moi()?"Vous vous en occupez":esc(PFEQUIPE.dit(pris))+" s'en occupe")+'</u>':'<button type="button" class="pfcoP">✋ Je m\'en occupe</button>');
  else if(pris) h='<u>✋ '+(pris===moi()?"Vous vous en occupez":esc(PFEQUIPE.dit(pris))+" s'en occupe")+'</u>';
  if(!h){ if(s) s.remove(); return; }
  if(!s){ s=document.createElement("small"); s.className="pfcoT"; z.appendChild(s); }
  if(s._h===h) return; s._h=h; s.innerHTML=h; var p=s.querySelector(".pfcoP"); if(!p) return;
  p.addEventListener("click",function(ev){ ev.preventDefault(); ev.stopPropagation(); p.disabled=true;
   P.noter(P.cle(x,b),function(e){ e.pris={par:moi(),le:new Date().toISOString()}; }).then(function(){ if(window.PFCONFIRME) PFCONFIRME.toast("✓ L'équipe voit que vous vous en occupez"); })
    .catch(function(err){ p.disabled=false; if(window.PFCONFIRME) PFCONFIRME.toast("⚠️ Pas noté : "+(window.PFLU?PFLU.dire(err):err&&err.message||err)); }); }); }

 /* ---------- en haut de la liste : le titre, ou « Rien ne coince », puis les obsèques d'aujourd'hui et de demain ---------- */
 function panne(){ return !!(window.PFLU&&PFLU.etat().ko); }   /* une liste pas lue (lib/etat-lecture.js) : « Réessayer » est déjà affiché, jamais « Rien ne coince » */
 function verifie(){ if(demo) return Date.now(); if(panne()) return 0; var L=window.PFVERIF||{}, T=["obs","refus","oubli","mairie","tard"].map(function(k){ return L[k]||0; }), m=Math.min.apply(null,T); return Date.now()-m<FRAIS?m:0; }
 function entete(n){ if(!pourMoi()) return ""; var v=verifie(), d=new Date(v), R=window.PFOBS&&PFOBS.proches||{}, qs=demo?"?demo=1":test?"?test="+encodeURIComponent(Q.get("test")||"1"):"";
  var h=!n&&panne()?"":n?'<div class="pfco-h" style="order:3"><b>À reprendre · '+n+'</b>'+(v||panne()||Date.now()-DEPART<45e3?"":'<span>Vérification incomplète</span>')+'</div>'
   :'<div class="pfco-h" style="order:3">'+(v?'<b class="ok">✓ Rien ne coince</b><span>Vérifié à '+d.getHours()+' h '+String(d.getMinutes()).padStart(2,"0")+'</span>':Date.now()-DEPART<45e3?'<span>Vérification en cours…</span>':'<b>Vérification incomplète</b><span>Rechargez la page dans une minute</span>')+'</div>';
  var J=Object.keys(R).map(function(c){ return R[c]; }).filter(function(p){ return p.n<=1; }).sort(function(a,b){ return a.q-b.q; });
  if(J.length) h+='<div class="pfco-d" style="order:'+(4+n)+'">'+J.map(function(p){ return '<a href="dossier.html'+qs+'#defunt='+encodeURIComponent(p.nom)+'&obs=1"><b>'+(p.n?"Demain":"Aujourd'hui")+' · '+esc(p.nom)+'</b><span'+(p.manques.length?"":' class="ok"')+'>'+(p.manques.length?esc(PFOBS.resume(p.manques)):"✓ Prêt")+'</span></a>'; }).join("")+'</div>';
  return h; }

 /* ---------- l'alerte ---------- */
 var encours=false;
 async function alerter(L,now){ now=now||new Date(); var h=now.getHours(); if(!SONNE||demo||test||encours||h<7||h>=21) return; var T=tard(), N=L.filter(function(r){ return r.urgent&&!T["ale|"+r.cle]; }); if(!N.length) return;
  encours=true;
  try{ for(var i=0;i<N.length;i++) await (async function(r){ var k="ale|"+r.cle, premier=false;
    await PFRAPPELS.tardNoter(function(T){ premier=!T[k]; if(premier) T[k]={le:new Date().toISOString()}; }); if(!premier) return;   /* un autre poste l'a déjà dit */
    try{ var t=await PFRAPPELS.jeton(["Sites.ReadWrite.All"]), x=await fetch(CA,{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({fields:{Title:"alerte",Json:JSON.stringify({txt:MOT[r.type]})}})}); if(!x.ok) throw new Error("Microsoft "+x.status); }
    catch(e){ await PFRAPPELS.tardNoter(function(T){ delete T[k]; }); throw e; } })(N[i]); }
  catch(e){ console.warn("alerte",e); } encours=false; }

 var st=document.createElement("style"); st.textContent=".fb>div.pfco-h{background:none!important;border:0!important;box-shadow:none!important;display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 12px;padding:12px 6px 4px!important}.fb>div.pfco-h b{font-size:20px!important;color:#1f2f4d!important}.fb>div.pfco-h b.ok,.fb .pfco-d span.ok{color:#187a33!important}"
  +".afN .fb>div.pfco-h{padding:12px 16px 6px!important}.fb>div.pfco{border-left-color:#ff9f0a!important}.fb>div.pfco-u{border-left-color:#d70015!important}"
  /* 23/12 : la carte de l'ordinateur partage sa hauteur (104 px au plus par ligne) : une ligne à reprendre garde la sienne, sans chevaucher */
  +"@media(min-width:1180px){.afN .fb>div.pfco:not(.pfg-sub){flex:none!important;max-height:none!important}.afN .fb .pfcoT .pfcoP{min-height:30px!important}.afN .fb>div.pfco-h,.afN .fb>div.pfco-d{flex:none!important;max-height:none!important;min-height:0!important}}"
  +"@media(max-width:700px){.fb>div.pfco-h.pfco-h.pfco-h{display:flex!important}.fb>div.pfco-d.pfco-d.pfco-d{display:block!important}}"
  +".fb .pfcoT{display:flex;flex-wrap:wrap;align-items:center;gap:0 12px;font-size:14px;line-height:1.35}.fb .pfcoT em{font-style:normal;font-weight:600;color:#8a5a00}.fb .pfco-u .pfcoT em{color:#b3000f}.fb .pfcoT u{text-decoration:none;font-weight:600;color:#187a33;padding:4px 0}.fb .pfcoT .pfcoP{font-size:14px!important;font-weight:650;padding:0!important;min-height:44px;color:#0071e3!important;background:none!important}"
  +".fb>div.pfco-d{display:block;padding:4px 20px}.afN .fb>div.pfco-d{padding:4px 16px}.fb .pfco-d a{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 12px;min-height:48px;text-decoration:none;color:inherit}.fb .pfco-d a+a{border-top:1px solid #eef0f3}.fb .pfco-d b{font-size:16px!important;color:#1f2f4d!important}"; document.head.appendChild(st);
 window.PFCOINCE={raison:raison,rang:rang,montrer:montrer,decorer:decorer,entete:entete,alerter:alerter,pourMoi:pourMoi,verifie:verifie};
})();
