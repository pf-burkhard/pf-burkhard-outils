/* 25/12/2026 (essai) : LES OBSÈQUES POSÉES D'UN COUP. On donne le jour et l'heure de la cérémonie, l'appli propose le reste, une personne
   corrige et pose tout d'un geste. C'est la carte « Jours et heures » du chemin (lib/etapes.js), pas un autre chemin.

   Ce fichier CALCULE et ne lit ni n'écrit rien (il s'essaie dans Node : controle/poser-obseques.js). Les durées et « qui est déjà pris » viennent de lib/creneau.js, à charger avant :
     mise en bière 2 h (4 h si la crémation suit le même jour, sans cérémonie) · cérémonie : porteurs 1 h avant, 2 h après · inhumation « à la suite » = 1 h après
     le début de la cérémonie (la même règle que l'Info de dossier).
   Donc : la mise en bière finit quand les porteurs partent = 3 h avant la cérémonie. Avant 8 h, c'est le dernier jour ouvert, et l'heure reste à taper.
   L'heure de la crémation ne se devine JAMAIS : c'est le crématorium qui la donne.
   Un jour passé est accepté : c'est déjà fait, donc rien à confirmer ni personne à prévenir. L'appli, elle, ne propose jamais une heure passée.

   PFPOSER.plan(o) → {pret, main:{id,q}, L:[{id, n, quand, fixe, j, h, s, conf, avec}], alertes:[{t, b:{l,ch,v}}], bloc, pris:{prénom:"…"}, ferme}
     o = {R:{meb,cer,cre,inh : {quand, avecH, st}}, cer (il y a une cérémonie), crem, crema, recueil, nous (cérémonie dans une de nos salles), sc, pf, cadre (PFREGLES.cadre),
          accord (le préfet a dit oui), autres:[{nom, type, quand, lieu, statut, qui:[]}], siens (ses autres missions déjà posées, comptées pour le repos), gens:[], sel:[], val:{jour, heure, mebJ, mebH, creJ, creH, inhJ, inhH, ok_cer, ok_cre, ok_inh}, now}
     Une case de val absente = pas touchée, l'appli propose ; vide = la personne ne veut pas la poser maintenant.
   PFPOSER.dates(p) → les missions à poser, [{id, q, conf}]        PFPOSER.CONF : ce qui s'écrit dans les remarques du Planning */
(function(){
 "use strict";
 if(typeof window==="undefined"||window.PFPOSER) return;
 var H=36e5, OUVRE=8, FERME=18, CONF="⏳ À confirmer par téléphone";
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); }, z=function(n){ return String(n).padStart(2,"0"); };
 var NOM={meb:"Mise en bière",cer:"Cérémonie",cre:"Crémation",inh:"Inhumation"}, LA={meb:"la mise en bière",cer:"la cérémonie",cre:"la crémation",inh:"l'inhumation"};
 var plus=function(q,h){ return new Date(+q+h*H); }, minuit=function(q){ return new Date(q.getFullYear(),q.getMonth(),q.getDate()); }, meme=function(a,b){ return +minuit(a)===+minuit(b); };
 var heure=function(q){ return q.getHours()+" h"+(q.getMinutes()?" "+z(q.getMinutes()):""); }, jj=function(q){ return z(q.getDate())+"/"+z(q.getMonth()+1)+"/"+q.getFullYear(); };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], jour=function(q){ return JOURS[q.getDay()]+" "+(q.getDate()===1?"1er":q.getDate()); };

 /* « 08/01/2027 », « 8/1 » ; « 14 h 30 », « 14:30 », « 9 » → null si ce n'est pas fini d'être tapé */
 function lireJ(v,now){ var m=/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d\d))?$/.exec(S(v)); if(!m) return null; var a=m[3]?(m[3].length<3?2000+ +m[3]:+m[3]):now.getFullYear(), d=new Date(a,m[2]-1,+m[1]);
  if(!m[3]&&d<new Date(now.getFullYear(),now.getMonth(),now.getDate()-60)) d=new Date(a+1,m[2]-1,+m[1]); return d.getMonth()===m[2]-1&&d.getDate()===+m[1]?d:null; }
 function lireH(v){ var m=/^(\d{1,2})\s*(?:h|:)\s*(\d\d)$/i.exec(S(v))||/^(\d{1,2})\s*h$/i.exec(S(v)); return m&&+m[1]<24&&+(m[2]||0)<60?[+m[1],+(m[2]||0)]:null; }
 function quand(j,h){ return j&&h?new Date(j.getFullYear(),j.getMonth(),j.getDate(),h[0],h[1]):null; }

 /* le dernier jour ouvert avant : ni dimanche, ni samedi, ni férié de Moselle */
 function veille(q){ var d=minuit(q); do{ d=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1); }while(!(d.getDay()%6)||window.PFFERIE&&window.PFFERIE.nom(d)); return d; }

 var EQUIPE=/^(Mise en bière|Sortie de corps|Cérémonie|Convoi|Inhumation|Transfert)$/;

 function plan(o){
  var now=o.now||new Date(), R=o.R||{}, V=o.val||{}, sel=o.sel||[], fin=o.crem?"cre":"inh", ids=["meb"].concat(o.cer?["cer"]:[]).concat(fin), id0=o.cer?"cer":fin, A=[], bloc="";
  var su=function(i){ var r=R[i]; return r&&r.quand&&(r.avecH||r.suite)?new Date(r.quand):null; }, main=su(id0), P={pret:false,main:{id:id0,q:null,su:!!main},L:[],alertes:A,bloc:"",pris:{},ferme:""};
  if(!main) main=quand(lireJ(V.jour,now),lireH(V.heure)); P.main.q=main; if(!main) return P; P.pret=true;
  var libres=o.autres||[];

  /* ce que l'appli propose pour une ligne qui n'est pas connue : {j, h} (h vide = à taper) */
  function propose(i,C){ var r=R[i]||{}, j=r.quand?minuit(r.quand):null;
   if(i==="meb"&&o.cer){ var m=plus(C,-3); if(!j&&m.getHours()>=OUVRE&&meme(m,C)||j&&meme(j,m)&&m.getHours()>=OUVRE) return m>now?{j:minuit(m),h:m}:{j:null,h:null}; if(j) return {j:j,h:null}; var v=veille(C); return {j:v>=minuit(now)?v:null,h:null}; }
   if(i==="inh"&&o.cer) return j&&!meme(j,C)?{j:j,h:null}:{j:minuit(C),h:plus(C,1)};
   if(i==="cre"&&o.cer) return {j:j||(o.cadre&&o.cadre.min&&minuit(C)<o.cadre.min?null:minuit(C)),h:null};
   return {j:j,h:null}; }
  /* toute la journée pour une heure de cérémonie donnée ; ce que la personne a tapé reste */
  function journee(C,sansSaisie){ var Q={}; ids.forEach(function(i){ var k=su(i); if(i===id0){ Q[i]={q:C,j:minuit(C),fixe:P.main.su}; return; } if(k){ Q[i]={q:k,j:minuit(k),fixe:true}; return; }
    var p=propose(i,C), tj=V[i+"J"], th=V[i+"H"], j=tj===undefined||sansSaisie?p.j:lireJ(tj,now), h=th===undefined||sansSaisie?(p.h?[p.h.getHours(),p.h.getMinutes()]:null):lireH(th);
    Q[i]={q:quand(j,h),j:j,h:h,tj:tj!==undefined,th:th!==undefined,mal:!sansSaisie&&(S(tj)&&!j||S(th)&&!h),p:p}; }); return Q; }
  /* nos créneaux à nous : une inhumation à la suite fait partie de la cérémonie */
  function creneaux(Q){ var L=ids.filter(function(i){ return i!=="cre"&&Q[i].q; }).map(function(i){ return {id:i,nom:"",type:NOM[i],quand:Q[i].q}; }); if(Q.cre&&Q.cre.q) L.push({id:"cre",nom:"",type:"Crémation",quand:Q.cre.q,lieu:o.crema});
   return L.filter(function(x){ return x.id!=="cre"&&x.quand>=now&&!(x.id==="inh"&&o.cer&&Q.cer.q&&meme(Q.cer.q,x.quand)&&x.quand>=Q.cer.q&&x.quand-Q.cer.q<=3*H); }).map(function(x){ return {id:x.id,c:window.PFCRENEAU.creneau(x,L)}; }); }
  /* nos missions à venir où les porteurs choisis seront */
  function aVenir(Q){ return ids.filter(function(i){ return i!=="cre"&&!Q[i].fixe&&Q[i].q&&Q[i].q>=now; }).map(function(i){ return {id:i,nom:"",type:NOM[i],quand:Q[i].q}; }); }
  /* le reste, pour compter juste : ses missions déjà posées, celles d'un jour passé qu'on note faites, la crémation (sans porteur ; elle allonge la mise en bière) */
  function autour(Q){ var L=(o.siens||[]).filter(function(x){ return !ids.some(function(i){ return NOM[i]===x.type&&!Q[i].fixe; }); }).map(function(x){ return Object.assign({},x,{nom:""}); });
   return libres.concat(L,ids.filter(function(i){ return !Q[i].fixe&&Q[i].q&&(i==="cre"||Q[i].q<now); }).map(function(i){ return {id:i,nom:"",type:NOM[i],quand:Q[i].q,lieu:i==="cre"?S(o.crema):"",qui:i==="cre"?[]:sel}; })); }
  /* avec des porteurs choisis : eux seuls comptent ; sans porteurs : les autres missions à la même heure */
  /* « déjà pris » attend la note aux porteurs, au même interrupteur que le Planning (NOTE_REMISE, lib/attention.js) : d'ici là on dit seulement qu'une autre mission tombe à la même heure, sans nom de porteur */
  var AVEC=!window.PFATTENTION||window.PFATTENTION.PRIS!==false, qp=AVEC?sel:[];
  function pbs(Q,qui){ var out=[]; creneaux(Q).forEach(function(x){ if(qui.length) qui.forEach(function(n){ window.PFCRENEAU.chocs(x.c,libres,{qui:n}).slice(0,1).forEach(function(y){ out.push({id:x.id,n:n,y:y,c:x.c}); }); });
    else window.PFCRENEAU.chocs(x.c,libres,{types:EQUIPE}).slice(0,1).forEach(function(y){ out.push({id:x.id,y:y,c:x.c}); }); }); return out; }

  var Q=journee(main), nomRepos=null;
  ids.forEach(function(i){ var x=Q[i], l={id:i,n:NOM[i],fixe:!!x.fixe||i===id0,su:!!x.fixe,quand:x.q,j:x.j?jj(x.j):"",h:x.h?x.h[0]+" h "+z(x.h[1]):"",tj:x.tj,th:x.th,s:"",avec:"",conf:false};
   if(i==="cer"&&!o.nous) l.avec="l'église"; if(i==="cre") l.avec="le crématorium"; if(i==="inh") l.avec="le cimetière"; l.fait=!!x.q&&x.q<now&&!x.fixe; l.conf=!!l.avec&&!l.fait&&!x.fixe&&V["ok_"+i]!=="1";
   P.L.push(l); });
  var par=function(i){ return P.L.filter(function(l){ return l.id===i; })[0]; }, M=Q.meb.q, F=Q[fin].q;

  /* ---------- les petites phrases ---------- */
  P.L.forEach(function(l){ if(l.fait) l.s="Déjà passé : noté fait"; }); if(!M&&!Q.meb.mal) par("meb").s="L'heure est à choisir";
  if(fin==="inh"&&o.cer){ if(F&&+F===+plus(main,1)) par("inh").s=par("inh").fait?par("inh").s:"À la suite de la cérémonie"; par("inh").suite=!!(F&&+F===+plus(main,1)); }
  /* Saint-Avold (règle la plus récente du registre) : départ le jour même, sur place 2 h avant le recueil, ou 2 h avant la flamme sans recueil */
  var avold=fin==="cre"&&/saint.?avold/i.test(S(o.crema)); P.sur=avold&&F?plus(F,o.recueil==="Non"?-2:-8/3):null;
  if(fin==="cre"){ var c=par("cre"), T=[]; if(!F){ if(!Q.cre.mal) T.push("C'est le crématorium qui donne l'heure"); }
   else { if(o.recueil==="Oui") T.push("Famille à "+heure(plus(F,-2/3))); if(avold) T.push("Sur place à "+heure(P.sur)); if(o.cer&&F>main&&F-main>3*H) T.push("Retour à Behren entre les deux"); } if(!c.fait) c.s=T.join(". "); }
  P.scelles=o.sc?{q:M&&S(o.pf)==="Oui"?plus(M,1):null}:null; P.depart=o.cer&&main?plus(main,-1):null;

  /* ---------- impossible : on le dit et on ne pose pas ---------- */
  ids.forEach(function(i){ if(bloc||Q[i].fixe) return; var x=Q[i]; if(x.mal) bloc=(Q[i].tj&&S(V[i+"J"])&&!x.j?"Quel jour pour ":"Quelle heure pour ")+LA[i]+" ?"; else if(x.h&&!x.j) bloc="Quel jour pour "+LA[i]+" ?"; });
  if(!bloc&&M&&(o.cer&&M>=main||F&&M>=F)) bloc="La mise en bière se fait avant "+(o.cer&&M>=main?LA.cer:LA[fin])+".";
  if(!bloc&&F&&!Q[fin].fixe&&o.cadre&&window.PFREGLES){ var j=window.PFREGLES.juger(F,o.cadre); if(o.cadre.attend==="procureur") bloc="Il faut d'abord l'accord du procureur."; else if(j&&j.n==="tot") bloc=j.t+"."; else if(j&&j.n==="tard"&&!o.accord) bloc=j.t+"."; else if(j&&j.n==="juste") A.push({t:j.t+"."}); }
  P.bloc=bloc;

  /* ---------- à voir : on le dit, la personne décide ---------- */
  if(!bloc){
   if(o.cer&&F&&F<main) A.push({t:"La crémation est avant la cérémonie."});
   if(M&&o.cer&&plus(M,2)>plus(main,-1)&&M<main){ var p0=Q.meb.p&&Q.meb.p.h; A.push({t:"La mise en bière dure 2 h : elle finit après le départ des porteurs ("+heure(plus(main,-1))+").",b:p0&&!Q.meb.fixe?{l:"Plutôt "+heure(p0),ch:"mebH",v:p0.getHours()+" h "+z(p0.getMinutes())}:null}); }
   if(P.sur&&o.cer&&F>main&&P.sur<plus(main,1)&&meme(F,main)) A.push({t:"Il faut être à Saint-Avold à "+heure(P.sur)+" : trop tôt après la cérémonie."});
   var D={}; ids.forEach(function(i){ var q=Q[i].q; if(!q||q<now||Q[i].fixe||!window.PFREGLES) return; var t=window.PFREGLES.repos(q); if(t&&!D[t]){ D[t]=1; A.push({t:t+"."}); } if(t) nomRepos=true; });
   if(nomRepos) P.ferme="Dimanche ou jour férié : les porteurs se choisissent un par un, après."; }

  /* ---------- quelqu'un est pris, ou une autre mission tombe à la même heure ---------- */
  if(AVEC) (o.gens||[]).forEach(function(n){ var x=pbs(Q,[n])[0]; if(x) P.pris[n]=dejaPris(x); });
  var X=bloc?[]:pbs(Q,qp);
  if(X.length){ var x=X[0], b=null; if(x.id==="meb"&&!Q.meb.fixe&&o.cer) b=autreMeb(); else if(!P.main.su) b=autreMain();
   A.push({t:x.n?x.n+" est déjà pris"+". "+dejaPris(x).replace(/^./,function(c){ return c.toUpperCase(); })+".":"À la même heure que "+LA[x.id]+" : "+x.y.type.toLowerCase()+" de "+x.y.nom+" à "+heure(x.y.quand)+".",
    b:b,s:b?"":P.main.su?"":"Aucune autre heure libre ce jour-là."});
   if(X.length>1) A[A.length-1].n=X.length-1; }
  /* repos de 11 h, 10 h par jour, 13 h du début à la fin, 35 h par semaine : on le dit, la personne décide et dit pourquoi (P.motif ; il ne vaut que pour cette alerte-là) */
  if(!bloc&&!P.ferme){ var K=window.PFCRENEAU, nous=aVenir(Q), ici=autour(Q), N=[], vu={}, mal="", voit=function(n){ return K.repos(n,ici,{plus:nous}); };
   sel.forEach(function(n){ voit(n).forEach(function(y){ vu[y.k]=1; if(y.k!=="inconnu"&&!mal) mal=n; N.push(n+" : "+y.t+" ("+y.d+")."); }); });
   if(N.length){ var al=N.join(" ")+(mal?" "+(vu.max||!(vu.repos||vu.jour||vu.amplitude)?K.GESTE_SEM:K.GESTE):""), autre=mal&&(o.gens||[]).filter(function(n){ return sel.indexOf(n)<0&&!P.pris[n]&&!voit(n).length; })[0];
    /* plus de 48 h : pas de motif possible, il faut quelqu'un d'autre */
    A.push({t:al,s:vu.semaine||vu.max||vu.inconnu?K.LIMITE_SEM:K.LIMITE,motifs:mal&&!vu.max?K.MOTIFS:[],r:!!vu.max,autre:autre?{l:"Plutôt "+autre,de:mal,v:autre}:null});
    P.motif=mal&&!vu.max&&V.motifDe===al&&K.MOTIFS.indexOf(V.motif)>=0?V.motif:""; P.motifKo=!!mal&&!P.motif; P.max=!!vu.max; } }
  return P;

  function dejaPris(x){ var c=window.PFCRENEAU.creneau(x.y,libres); return x.y.type.toLowerCase()+" de "+x.y.nom+", "+heure(c[0])+" à "+heure(c[1]); }
  function essaie(q){ var W=journee(q); return !pbs(W,qp).length&&(!W.meb.q||W.meb.fixe||W.meb.q>now&&(!o.cer||plus(W.meb.q,2)<=plus(q,-1))); }
  /* la mise en bière la plus proche, finie avant le départ des porteurs */
  function autreMeb(){ var d=minuit(M), L=[]; for(var t=OUVRE*2;t<=(FERME-2)*2;t++){ var q=new Date(d.getFullYear(),d.getMonth(),d.getDate(),t>>1,t%2*30); if(q>now&&plus(q,2)<=plus(main,-1)) L.push(q); }
   L.sort(function(a,b){ return Math.abs(a-M)-Math.abs(b-M); }); for(var i=0;i<L.length;i++){ var W=journee(main); W.meb.q=L[i]; if(!pbs(W,qp).some(function(y){ return y.id==="meb"; })) return {l:"Plutôt "+heure(L[i]),ch:"mebH",v:L[i].getHours()+" h "+z(L[i].getMinutes())}; } return !P.main.su?autreMain():null; }
  /* l'heure de cérémonie la plus proche où toute la journée passe */
  function autreMain(){ var L=[], d=minuit(main), av=o.cer?1:0; for(var t=(OUVRE+av)*2;t<=(FERME-1)*2;t++){ var q=new Date(d.getFullYear(),d.getMonth(),d.getDate(),t>>1,t%2*30); if(q>now&&+q!==+main) L.push(q); }
   L.sort(function(a,b){ return Math.abs(a-main)-Math.abs(b-main)||b-a; }); for(var i=0;i<L.length;i++) if(essaie(L[i])) return {l:(o.cer?"Cérémonie à ":"Plutôt ")+heure(L[i]),ch:"heure",v:L[i].getHours()+" h "+z(L[i].getMinutes())}; return null; }
 }
 function dates(P){ return P.L.filter(function(l){ return !l.su&&l.quand; }).map(function(l){ return {id:l.id,q:l.quand,conf:l.conf,suite:!!l.suite}; }); }
 /* la remarque du Planning : posée, puis enlevée quand quelqu'un a téléphoné */
 function marquer(rem,oui){ var r=S(String(rem||"").split(CONF).join("")).replace(/^·\s*|\s*·$/g,"").replace(/\s*·\s*·\s*/g," · ").trim(); return oui?(CONF+(r?" · "+r:"")):r; }
 window.PFPOSER={plan:plan,dates:dates,marquer:marquer,aConfirmer:function(rem){ return String(rem||"").indexOf(CONF)>=0; },veille:veille,heure:heure,jour:jour,CONF:CONF,NOM:NOM,LA:LA};
})();
