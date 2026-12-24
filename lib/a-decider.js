/* 24/12/2026 (l'agence : « je ne sais pas où trouver mes validations ») — « À DÉCIDER » : les questions de tous les projets au même endroit.
   Une page de la vue d'ensemble (vue.html#decider). Une ligne = une question, 2 à 4 réponses dont une conseillée. Un toucher répond, la suivante s'ouvre.
   Seulement ce qui attend un CHOIX. Une chose à faire reste une tâche, ailleurs. Une question close passe dans « Décidé ».

   ⚠️ EN ESSAI, exemples seulement : hors ?demo, rien n'existe, la source n'est pas encore choisie. Ce qui est proposé :
     un dossier privé, UN FICHIER PAR QUESTION, nommé par son numéro (« 0012.json ») : deux questions ne peuvent pas prendre le même numéro.
     Il se lira avec PFVERROU.jeton(), jamais avec le compte de l'agence : toute l'équipe lirait les questions. Relire le fichier avant d'écrire (If-Match).
   Un fichier :
     {"v":1,"n":numéro,"sujet":clé du sujet (même sujet = même question, on la complète au lieu d'en ajouter une),
      "projet":nom,"q":question (12 mots au plus),"info":une ligne si elle aide à choisir,
      "choix":[{"t":réponse,"c":1 si conseillée}] (2 à 4, une seule conseillée),"limite":"AAAA-MM-JJ" ou absent,"lien":adresse du détail,"depose":ISO,
      "rep":{"i":rang du choix,"par":clé,"n":nom,"le":ISO}        écrit par la page, au toucher
      "tard":{clé de la personne:ISO}                             « Plus tard » : elle revient à cette heure, pour cette personne seulement
      "fait":{"le":ISO}}                                          écrit par le projet quand il a agi : le choix ne se change plus ici
   JAMAIS ICI : un montant (il reste sur la page du projet, ouverte par le lien), une question sur un salaire, une personne ou une famille.
   UN CHOIX N'AGIT PAS : il ne paie, n'envoie et ne supprime rien. Le projet lit la réponse, et redemande un oui avant un geste sans retour.

   PFDECIDER.valable(q) → "" ou ce qui ne va pas · .ouvertes(L,qui) → à décider, la plus urgente d'abord · .closes(L) → décidées, la dernière d'abord
   .porte(E) et .page(E) → le HTML · .exemples(o) → une source d'exemples {lire(), changer(n,fn) → de quoi annuler} */
(function(){
 "use strict";
 if(window.PFDECIDER) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var MAX=5, GARDE=30, ICO={"Compta":"💶","Achats":"🛒","Marketing":"📣","Contrats obsèques":"🕊️","Agences":"🏢"};
 var JS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var jour=function(v){ var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(S(v)), d=m?new Date(+m[1],m[2]-1,+m[3]):new Date(v); d.setHours(0,0,0,0); return d; }, dans=function(v){ return Math.round((jour(v)-jour(Date.now()))/864e5); };
 var mot=function(v){ var n=dans(v), d=jour(v); return n===0?"aujourd'hui":n===1?"demain":n===-1?"hier":n>1&&n<7?JS[d.getDay()]:(n<-1?"le ":JS[d.getDay()]+" ")+(d.getDate()===1?"1er":d.getDate())+" "+MS[d.getMonth()]; };
 var heure=function(v){ var d=new Date(v); return d.getHours()+" h "+String(d.getMinutes()).padStart(2,"0"); };

 function valable(q){ if(!q||!(q.n>0)) return "pas de numéro"; if(!S(q.projet)) return "pas de projet"; if(!S(q.q)) return "pas de question";
  if(S(q.q).split(" ").filter(function(m){ return /[\wÀ-ÿ]/.test(m); }).length>12) return "question trop longue"; if(/€|\beuros?\b/i.test([q.q,q.info].concat((q.choix||[]).map(function(c){ return c.t; })).join(" "))) return "un montant";
  var C=q.choix||[]; if(C.length<2||C.length>4||!C.every(function(c){ return S(c&&c.t); })) return "2 à 4 réponses"; if(C.filter(function(c){ return c.c; }).length!==1) return "une seule réponse conseillée"; return ""; }
 var rang=function(q){ return q.limite?dans(q.limite):9999; };
 function ouvertes(L,qui){ return (L||[]).filter(function(q){ return !q.rep&&!valable(q)&&!(q.tard&&Date.parse(q.tard[qui])>Date.now()); }).sort(function(a,b){ return rang(a)-rang(b)||a.n-b.n; }); }
 function closes(L){ return (L||[]).filter(function(q){ return q.rep&&(!q.fait||Date.now()-Date.parse(q.fait.le)<GARDE*864e5); }).sort(function(a,b){ return Date.parse(b.rep.le)-Date.parse(a.rep.le); }); }
 /* « Plus tard » : demain 8 h, jamais après la date limite (le dernier jour, elle ne se remet plus) */
 function demain(){ var d=new Date(); d.setDate(d.getDate()+1); d.setHours(8,0,0,0); return d; }
 var remet=function(q){ return !q.limite||dans(q.limite)>0; };

 var quand=function(q){ if(!q.limite) return ""; var n=dans(q.limite); return n<0?"En retard depuis "+mot(q.limite):n===0?"Dernier jour":"Pour "+mot(q.limite); };
 var PANNE='<div class="pb"><span>⚠️ Les questions n\'ont pas pu être lues</span><button type="button" class="k d" data-k="dre" data-a="drelire">Réessayer</button></div>';

 /* la ligne en haut de la vue : elle n'existe que s'il y a quelque chose à décider, ou une réponse pas encore reprise par son projet */
 function porte(E){ if(E.e==="ko") return '<section class="c">'+PANNE+'</section>'; if(E.e!=="ok") return "";
  var L=ouvertes(E.L,E.qui), A=closes(E.L).filter(function(q){ return !q.fait; }), q=L[0], u=q&&q.limite&&dans(q.limite)<2; if(!q&&!A.length) return "";
  return '<a class="c lb pdec'+(u?" urg":"")+'" data-k="dec" data-a="agence" href="#decider"><span class="ic" aria-hidden="true">'+(q?"❓":"✓")+'</span><span class="tx"><span class="nm">'+(q?L.length+" chose"+(L.length>1?"s":"")+" à décider":"Tout est décidé")+'</span><span class="qu">'
   +(q?(q.limite?esc(quand(q))+" : ":"")+esc(q.q):A.length+" réponse"+(A.length>1?"s":"")+" pas encore faite"+(A.length>1?"s":""))+'</span></span><span class="ch" aria-hidden="true">›</span></a>'; }

 function ligne(q,E){ var o=E.ouv===q.n, w=quand(q), u=q.limite&&dans(q.limite)<2, l=E.lien(q);
  return '<li class="l'+(u?" urg":"")+'"><button type="button" class="lb" data-k="dq'+q.n+'" data-a="dq" data-v="'+q.n+'" aria-expanded="'+o+'"><span class="ic" aria-hidden="true">'+(ICO[q.projet]||"📌")+'</span><span class="tx"><span class="nm">'+esc(q.q)+'</span><span class="dt">'+esc(q.projet)+(w?' · <span class="li">'+esc(w)+'</span>':'')+'</span></span><span class="ch" aria-hidden="true">›</span></button>'
   +(o?'<div class="dc">'+(q.info?'<p>'+esc(q.info)+'</p>':'')+'<div class="cx">'+q.choix.map(function(c,i){ return '<button type="button" class="k'+(c.c?" pl":"")+'" data-k="dr'+i+'" data-a="drep" data-n="'+q.n+'" data-v="'+i+'"'+(E.occ?" disabled":"")+'><span>'+esc(c.t)+'</span>'+(c.c?'<em>Conseillé</em>':'')+'</button>'; }).join("")+'</div>'
    +'<div class="dl">'+(remet(q)?'<button type="button" class="t" data-k="dt" data-a="dtard" data-n="'+q.n+'"'+(E.occ?" disabled":"")+'>Plus tard</button>':'')+(l?'<a class="t" data-k="dd" href="'+esc(l)+'"'+(/^https:/.test(l)?' target="_blank" rel="noopener"':'')+'>Voir le détail ›</a>':'')+'</div></div>':'')+'</li>'; }
 function close(q){ var c=q.choix[q.rep.i]||{t:"?"};
  return '<li class="l dz"><div class="lb"><span class="tx"><span class="dt">'+esc(q.q)+'</span><span class="nm">'+esc(c.t)+'</span><span class="dt">'+esc(q.rep.n)+', '+mot(q.rep.le)+' à '+heure(q.rep.le)+'</span></span>'
   +(q.fait?'<span class="p v">✓ Fait</span>':'<button type="button" class="k d" data-k="dx'+q.n+'" data-a="dchange" data-n="'+q.n+'" aria-label="Changer la réponse : '+esc(q.q)+'">Changer</button>')+'</div></li>'; }
 function page(E){ if(E.e==="ko") return '<section class="c rep">'+PANNE+'</section>'; if(E.e!=="ok") return '<section class="c rep"><p class="rien" style="color:var(--gris)">Lecture des questions…</p></section>';
  var L=ouvertes(E.L,E.qui), C=closes(E.L), T=E.L.filter(function(q){ return !q.rep&&!valable(q); }).length-L.length, tout=E.tout||L.slice(MAX).some(function(q){ return q.n===E.ouv; });
  return '<div class="dg"><div><section class="c rep">'+(L.length?'<ul>'+(tout?L:L.slice(0,MAX)).map(function(q){ return ligne(q,E); }).join("")+'</ul>':'<p class="rien">✓ Plus rien à décider'+(T?'<small>'+T+' question'+(T>1?"s reviennent":" revient")+' demain matin.</small>':'')+'</p>')
   +(L.length>MAX?'<button type="button" class="lig" data-k="dtout" data-a="dtout" aria-expanded="'+tout+'"><span>'+(tout?"Replier":"Encore "+(L.length-MAX))+'</span><span class="ch" aria-hidden="true">›</span></button>':'')+'</section>'
   +'<p class="dn">Choisir ici ne paie, n\'envoie et ne supprime rien.</p></div>'
   +(C.length?'<section class="c rep dd"><button type="button" class="lig" data-k="dfin" data-a="dfin" aria-expanded="'+!!E.fin+'"><span>Décidé</span><span class="ch" aria-hidden="true">›</span></button>'+(E.fin?'<ul>'+C.map(close).join("")+'</ul>':'')+'</section>':'')+'</div>'; }

 /* exemples : gardés le temps de la visite, rien n'est lu ni écrit ailleurs */
 function exemples(L){ var K="pfb_demo_decider", M=null, lire=function(){ if(!M){ try{ M=JSON.parse(sessionStorage.getItem(K)||"null"); }catch(e){} if(!Array.isArray(M)) M=JSON.parse(JSON.stringify(L)); } return M; }, garder=function(){ try{ sessionStorage.setItem(K,JSON.stringify(M)); }catch(e){} };
  return {lire:async function(){ return lire(); },changer:async function(n,fn){ var i=lire().findIndex(function(q){ return q.n===n; }), avant=JSON.stringify(M[i]); if(M[i].fait) throw new Error("le projet a déjà agi"); fn(M[i]); garder(); return async function(){ M[i]=JSON.parse(avant); garder(); }; }}; }

 window.PFDECIDER={valable:valable,ouvertes:ouvertes,closes:closes,demain:demain,porte:porte,page:page,exemples:exemples};
})();
