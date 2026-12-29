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
   PFCRENEAU.pris(x, "prénom", L, {meme}) → la première mission qui prend cette personne pendant x, ou null */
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
 window.PFCRENEAU={duree:duree,creneau:creneau,suite:suite,chocs:chocs,pris:pris,sarre:sarre,norm:norm};
})();
