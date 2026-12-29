/* 29/12/2026 : QUI EST DÉJÀ PRIS. Le seul calcul des créneaux et des chevauchements, le même au Planning et quand on pose des obsèques.
   Avant de recopier une durée ou un « déjà pris » dans une page, se servir d'ici.

   DURÉES (l'agence, 15 et 21/12/2026) : cérémonie : les porteurs viennent 1 h avant, puis 2 h (3 h en tout) · mise en bière et sortie de corps 2 h, ou 4 h si un transfert
     ou une crémation suit le même jour sans cérémonie · urne, transfert et accompagnement à Sarrebruck 1 h 30 · le reste 1 h.
   PRIS (l'agence, 26/12/2026) : AUCUNE MARGE et aucun trajet compté. Une personne est prise seulement si ses deux missions se chevauchent : l'une finit à 11 h 30, l'autre
     commence à 11 h 30, elle est libre.
   L'inhumation du même défunt, le même jour, dans les 3 h après la cérémonie, fait partie de la cérémonie : ni comptée deux fois, ni un conflit avec elle.
   Une mission annulée, déjà faite ou sans heure (rangée à minuit) ne prend personne.

   Rien n'est lu ni écrit ici (s'essaie dans Node : controle/creneau.js). Une mission x = {id, nom (le défunt), type, quand:Date, lieu, qui:[prénoms], statut}, L = toutes les missions.
   PFCRENEAU.creneau(x, L) → [début, fin]        .duree(x, L) → heures        .suite(x, L) → la cérémonie dont cette inhumation fait partie, ou null
   PFCRENEAU.chocs([début, fin], L, {sauf:[x…], qui:"prénom", meme:(a,b)=>…, types:/…/}) → les missions qui chevauchent, par heure. Sans « qui » : toutes ; « meme » compare deux noms
     (par défaut : sans accents ni majuscules ; au Planning, la fonction qui connaît les noms de PRESTIM)
   PFCRENEAU.pris(x, "prénom", L, {meme}) → la première mission qui prend cette personne pendant x, ou null
   PFCRENEAU.repos("prénom", L, {plus:[x…], meme}) → ce qui dépasse à cause des missions « plus » qu'on ajoute, [{k, a:Date, b:Date, t, d, sur:[missions]}] (t : la règle, d : les heures en cause).
     Vide veut dire « rien vu », jamais « repos respecté » : ne pas l'écrire à l'écran. Avec l'alerte, dire aussi PFCRENEAU.GESTE et PFCRENEAU.LIMITE, et demander un des PFCRENEAU.MOTIFS pour maintenir.

   REPOS ET DURÉE DU JOUR (29/12/2026, seuils et textes vus avec les juristes), un avertissement, JAMAIS un blocage, mais il faut dire pourquoi on maintient :
     k « repos » : moins de 11 h d'affilée entre deux journées (C. trav. L. 3131-1) · k « jour » : plus de 10 h de travail, pauses non comptées (C. trav. L. 3121-18 ; accord des pompes funèbres du 16/02/2000, 4.2)
     k « amplitude » : plus de 13 h entre le premier début et la dernière fin (même accord, 4.3). Pareil pour un intérimaire, et c'est nous qui en répondons (C. trav. L. 1251-21). Aucune exception d'office.
   Une journée suit les heures, pas la date : elle s'arrête quand la pause dure 11 h, ou couvre au moins 3 h entre minuit et 5 h. Une mission qui passe minuit reste donc dans sa journée.
   Astreinte (convention, art. 320) : l'intervention va de l'appel au retour au domicile. L'appli ne connaît pas l'heure du retour : elle part de la fin prévue de la mission, donc le vrai repos peut être plus court.
   Ici une mission faite compte, à la différence de « pris ». Les heures sont celles prévues au Planning, avec les durées d'ici : ni le bureau, ni le trajet, ni ce que la personne fait ailleurs.
     L'alerte n'est jamais gardée, seulement le motif, 1 an, sans nom de porteur ; aucun total d'heures d'une personne ne s'affiche. */
(function(){
 "use strict";
 if(typeof window==="undefined"||window.PFCRENEAU) return;
 var H=36e5, AVANT=1;
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); }, norm=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); };
 var plus=function(q,h){ return new Date(+q+h*H); }, meme=function(a,b){ return a.toDateString()===b.toDateString(); }, egal=function(a,b){ return norm(a)===norm(b); };
 var sarre=function(x){ return x.type==="Crémation"&&/sarre?br|saarbr/i.test(S(x.lieu)); }, vit=function(x){ return !!x.quand&&x.statut!=="Annulé"; }, heure=function(x){ return x.quand.getHours()||x.quand.getMinutes(); };
 var jour=function(x,L){ return (L||[]).filter(function(y){ return y!==x&&vit(y)&&egal(y.nom,x.nom)&&meme(y.quand,x.quand); }); };

 function duree(x,L){ var t=x.type; if(t==="Cérémonie") return AVANT+2;
  if(t==="Mise en bière"||t==="Sortie de corps"){ var J=jour(x,L); return J.some(function(y){ return /^(Transfert|Crémation)$/.test(y.type)&&y.quand>=x.quand; })&&!J.some(function(y){ return y.type==="Cérémonie"; })?4:2; }
  return /^(Inhumation d'urne|Columbarium|Dispersion|Scellement sur monument|Transfert)$/.test(t)||sarre(x)?1.5:1; }
 function creneau(x,L){ var a=x.type==="Cérémonie"?plus(x.quand,-AVANT):x.quand; return [a,plus(a,duree(x,L))]; }
 function suite(x,L){ return x.type==="Inhumation"&&x.quand&&jour(x,L).filter(function(y){ return y.type==="Cérémonie"&&x.quand>=y.quand&&x.quand-y.quand<=3*H; })[0]||null; }
 function chocs(c,L,o){ o=o||{}; var m=o.meme||egal, sauf=o.sauf||[];
  return (L||[]).filter(function(y){ if(sauf.indexOf(y)>=0||!vit(y)||y.statut==="Fait"||!heure(y)||o.types&&!o.types.test(y.type)||suite(y,L)) return false;
   if(o.qui&&!(y.qui||[]).some(function(n){ return m(n,o.qui); })) return false; var b=creneau(y,L); return b[0]<c[1]&&b[1]>c[0]; }).sort(function(a,b){ return a.quand-b.quand; }); }
 function pris(x,qui,L,o){ if(!x.quand||!heure(x)) return null; var s=suite(x,L), t=s||x; return chocs(creneau(t,L),L,{qui:qui,meme:o&&o.meme,sauf:[x,t]})[0]||null; }
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], dit=function(q){ return JOURS[q.getDay()]; };
 var hm=function(n){ var m=Math.round(n*60); return (m/60|0)+" h"+(m%60?" "+String(m%60).padStart(2,"0"):""); }, hq=function(q){ return hm(q.getHours()+q.getMinutes()/60); };
 /* la pause de a à b est une nuit : au moins 3 h entre minuit et 5 h */
 function nuit(a,b){ var z=new Date(b.getFullYear(),b.getMonth(),b.getDate()); return Math.min(+b,+z+5*H)-Math.max(+a,+z)>=3*H; }
 /* les journées d'une personne : {a: début, b: fin, h: heures de travail, L: missions}, deux missions en même temps ne comptent qu'une fois */
 function journees(qui,L,m){ var J=[]; (L||[]).filter(function(y){ return vit(y)&&heure(y)&&(y.qui||[]).some(function(n){ return m(n,qui); }); }).map(function(y){ return {x:y,c:creneau(y,L)}; }).sort(function(x,y){ return x.c[0]-y.c[0]; }).forEach(function(z){
   var c=z.c, d=J[J.length-1]; if(!d||c[0]-d.b>=11*H||c[0]>d.b&&nuit(d.b,c[0])){ J.push({a:c[0],b:c[1],h:(c[1]-c[0])/H,L:[z.x]}); return; } d.L.push(z.x); d.h+=Math.max(0,(c[1]-Math.max(c[0],d.b))/H); if(c[1]>d.b) d.b=c[1]; }); return J; }
 function trop(qui,L,m){ var R=[], de=function(a,b,x,y){ return x+" "+dit(a)+" à "+hq(a)+", "+y+" "+(meme(a,b)?"":dit(b)+" ")+"à "+hq(b); }; journees(qui,L,m).forEach(function(d,i,J){ var p=J[i-1];
   if(p&&d.a-p.b<11*H) R.push({k:"repos",v:(d.a-p.b)/H,a:p.b,b:d.a,sur:p.L.concat(d.L),t:"moins de 11 h de repos entre deux de nos missions",d:de(p.b,d.a,"fin","reprise")});
   if(d.h>10) R.push({k:"jour",v:d.h,a:d.a,b:d.b,sur:d.L,t:"plus de 10 h de travail prévues ce jour-là",d:dit(d.a)});
   if(d.b-d.a>13*H) R.push({k:"amplitude",v:(d.b-d.a)/H,a:d.a,b:d.b,sur:d.L,t:"plus de 13 h entre le début et la fin de la journée",d:de(d.a,d.b,"début","fin")}); }); return R; }
 function repos(qui,L,o){ o=o||{}; var m=o.meme||egal, plus=(o.plus||[]).map(function(x){ return Object.assign({},x,{qui:[qui]}); }), avant=trop(qui,L,m);
  return trop(qui,(L||[]).concat(plus),m).filter(function(x){ return !avant.some(function(y){ return y.k===x.k&&+y.a===+x.a&&+y.b===+x.b&&y.v===x.v; }); }).map(function(x){ return {k:x.k,a:x.a,b:x.b,sur:x.sur,t:x.t,d:x.d}; }); }
 window.PFCRENEAU={duree:duree,creneau:creneau,suite:suite,chocs:chocs,pris:pris,repos:repos,GESTE:"Changez l'heure ou le porteur.",LIMITE:"Calculé sur nos missions seulement. A-t-il travaillé ailleurs ?",
  MOTIFS:["Heure corrigée après vérification","Exception validée par la gérante"],sarre:sarre,norm:norm};
})();
