/* 29/12/2026 (la direction : « qu'on puisse revérifier si tout est calculé, combien d'heures a fait chacun ») — LES HEURES DES PORTEURS, le calcul seul.
   Chargé par heures.html (page réservée) et par controle/heures.js, après lib/creneau.js : les durées ne sont écrites que là, les mêmes pour toute l'appli. Rien n'est lu, écrit ni envoyé ici. Aucun nom (dépôt public).
   Règles : on compare à la durée habituelle du TYPE de mission, jamais à une autre personne ; l'heure réelle notée par le porteur est celle qui compte ;
   une heure oubliée se signale comme une heure en trop. Tout est en minutes.
     PFHEURES.lire("2h30" | "2,5" | "2:30" | "14h-16h30") → 150 (null si illisible) · PFHEURES.txt(150) → "2 h 30"
     PFHEURES.lundi(date) · PFHEURES.semaine(date) → "2026.32" (la semaine ISO, écrite comme sur la facture)
     PFHEURES.prevoir(missions, lundi, {trouver, agence, office, now, tous}) → {porteurs:{clé:[{id,j,type,m,h,d,nom,lieu,dossier}]}, attente:[…], inconnus:[noms]}
        d = l'heure où le porteur commence (1 h avant une cérémonie)
        mission = {id, title, type, lieu, sar, start:Date, statut, q:[noms]} · trouver(nom) → clé du porteur ou "" · agence(nom) → vrai : pas un intérimaire · tous = même pas encore faites (feuille à imprimer)
     PFHEURES.total(lignes, saisie) → minutes ; saisie = {mod:{id:minutes}, plus:[{t,m}]}
     PFHEURES.facture(lignes de texte) → {gens:[{nom, sem:{"2026.32":min}}], total, ecrit}   · PFHEURES.comparer(facture, semaines contrôlées, gens) */
(function(PFG){
 "use strict";
 if(PFG.PFHEURES) return;
 var SUITE=["Cérémonie","Inhumation","Convoi"];
 var norm=function(s){ return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim(); };
 var lettres=function(s){ return norm(s).replace(/[^a-z]/g,""); };
 var pad=function(n){ return String(n).padStart(2,"0"); }, iso=function(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 /* « 14h-16h30 », « 14 h à 16 h 30 » : le début et la fin lus sur la feuille ; après minuit compris */
 function lire(t){ var b=String(t==null?"":t).split(/\s*(?:[-–—]|à)\s*/); if(b.length===2){ var x=lire(b[0]), y=lire(b[1]); return x==null||y==null||x>1440||y>1440||x===y?null:(y-x+1440)%1440; }
  var m=/^(\d{1,3})(?:(?:[.,](\d{1,2}))|(?:\s*[h:]\s*(\d{1,2})?))?\s*$/i.exec(String(t==null?"":t).trim()); if(!m) return null;
  if(m[3]&&+m[3]>59) return null; return +m[1]*60+(m[2]?Math.round(parseFloat("0."+m[2])*60):+(m[3]||0)); }
 function txt(m){ var s=m<0?"−":""; m=Math.abs(m); return s+Math.floor(m/60)+"\u00a0h"+(m%60?"\u00a0"+pad(m%60):""); }
 function lundi(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7); }
 function semaine(d){ var j=lundi(d); j.setDate(j.getDate()+3); var y=j.getFullYear(), p=lundi(new Date(y,0,4)); return y+"."+pad(1+Math.round((lundi(d)-p)/6048e5)); }
 function lundiDe(s){ var p=s.split("."), d=lundi(new Date(+p[0],0,4)); d.setDate(d.getDate()+7*(+p[1]-1)); return d; }

 /* nos missions, au format de lib/creneau.js */
 function creneaux(L){ var C=PFG.PFCRENEAU, X=L.map(function(l){ return {l:l,id:l.id,nom:l.title,type:l.type,quand:l.start,lieu:l.lieu,qui:l.q,statut:l.statut}; });
  return {duree:function(l){ return Math.round(C.duree(X[L.indexOf(l)],X)*60); }, debut:function(l){ return +C.creneau(X[L.indexOf(l)],X)[0]; }}; }

 function prevoir(L,lun,o){ var fin=new Date(lun.getFullYear(),lun.getMonth(),lun.getDate()+7), now=o.now||new Date(), R={porteurs:{},attente:[],inconnus:[]}, M={}, C=creneaux(L);
  L.forEach(function(l){ if(!l.start||l.statut==="Annulé"||l.start<lun||l.start>=fin||(l.start>now&&!o.tous)) return;
   var k=SUITE.indexOf(l.type)>=0?norm(l.title)+"|"+iso(l.start):"l"+l.id; (M[k]=M[k]||[]).push(l); });
  var G=Object.keys(M).map(function(k){ return M[k].sort(function(a,b){ return a.start-b.start; }); }).sort(function(a,b){ return a[0].start-b[0].start; });
  G.forEach(function(g){ var c=g.filter(function(l){ return l.type==="Cérémonie"; })[0]||g[0], P={}, seul=c.type==="Crémation"&&!c.sar;
   /* cérémonie puis cimetière : la même mission, faite dès qu'une des deux est confirmée */
   var fait=o.tous||g.some(function(l){ return l.statut==="Fait"||(o.office&&o.office(l)); }), notes=g.some(function(l){ return l.q.length; });
   if(!fait||!notes){ if(!(seul&&!notes)) R.attente.push({title:c.title,type:c.type,start:c.start,quoi:fait?"nom":"fait"}); return; }
   g.forEach(function(l){ l.q.forEach(function(n){ var k=o.trouver(n); if(k) P[k]=1; else if(!(o.agence&&o.agence(n))&&R.inconnus.indexOf(n)<0) R.inconnus.push(n); }); });
   Object.keys(P).forEach(function(k){ (R.porteurs[k]=R.porteurs[k]||[]).push({id:String(c.id),j:iso(c.start),type:c.type,m:C.duree(c),d:C.debut(c),t:norm(c.title),h:+c.start,nom:c.title,lieu:c.lieu||"",dossier:c.dossier||""}); }); });
  /* mise en bière suivie, le même jour, du transfert ou de la crémation sans cérémonie : 4 h en tout (règle du Planning), jamais comptées deux fois */
  Object.keys(R.porteurs).forEach(function(k){ var P=R.porteurs[k];
   P.filter(function(x){ return (x.type==="Mise en bière"||x.type==="Sortie de corps")&&x.m===240; }).forEach(function(x){ x.suite=1; P=P.filter(function(y){ return y===x||!(y.t===x.t&&y.j===x.j&&y.h>=x.h&&(y.type==="Transfert"||y.type==="Crémation")); }); });
   R.porteurs[k]=P.map(function(x){ return {id:x.id,j:x.j,type:x.type,m:x.m,suite:!!x.suite,h:x.h,d:x.d,nom:x.nom,lieu:x.lieu,dossier:x.dossier}; }); });
  return R; }

 function total(P,s){ s=s||{}; return (P||[]).reduce(function(a,x){ var v=(s.mod||{})[x.id]; return a+(v==null?x.m:v); },0)+(s.plus||[]).reduce(function(a,x){ return a+(x.m||0); },0); }

 /* ---------- la facture de PRESTIM (texte du PDF, ligne par ligne) ----------
    « NOM PRÉNOM : QUALIFICATION  Semaine 2026.32 » (la fin parfois à la ligne suivante), des lignes d'heures, puis « Semaine 2026.32  35,00  789,60 ».
    Les lettres sont parfois écartées : on lit sans les espaces. */
 function facture(T){ var S=T.map(function(x){ return String(x).replace(/[\s\u00a0\u202f]+/g,""); }), G=[], g=null, F={gens:G,total:0,ecrit:null}, H=/Semaine(\d{4})\.?(\d\d)$/i;
  var num=function(v){ return Math.round(parseFloat(v.replace(",","."))*60); };
  S.forEach(function(s,i){ var m;
   if((m=/^(?:Total)?Semaine(\d{4})\.(\d\d)(\d+,\d\d)(\d[\d.]*,\d\d)?€?$/i.exec(s))){ if(g){ var k=m[1]+"."+m[2], v=num(m[3]); g.sem[k]=(g.sem[k]||0)+v; F.total+=v; } return; }
   if((m=/Nb\.?Heures:?(\d+,\d\d)/i.exec(s))){ F.ecrit=num(m[1]); return; }
   m=/^([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’-]{3,}):/.exec(s); if(!m||!(H.test(s)||(!/\d,\d\d/.test(s)&&H.test(S[i+1]||"")))) return;
   var nom=String(T[i]).split(":")[0].replace(/\s+/g," ").trim(), c=lettres(nom);
   g=G.filter(function(x){ return x.c===c; })[0]; if(!g) G.push(g={nom:nom,c:c,sem:{}}); });
  F.gens=G.filter(function(x){ return Object.keys(x.sem).length; }); return F; }
 /* le même nom, prénom d'abord ou nom d'abord, avec ou sans accents ; au moindre doute "" */
 function qui(c,gens){ var L=gens.filter(function(x){ return x.noms.some(function(n){ var p=norm(n).split(/[\s-]+/).map(lettres).filter(Boolean); for(var i=0;i<p.length;i++) if(p.slice(i).concat(p.slice(0,i)).join("")===c) return true; return false; }); }); return L.length===1?L[0].k:""; }
 /* semaines = {"2026.32":{clé:minutes}} (contrôlées seulement) ; gens = [{k, n, noms:[…]}]
    → {ecarts:[{n, s, a:contrôlé, b:facturé, cheval}], absentes:[semaines pas contrôlées], justes:n} */
 function comparer(F,semaines,gens){ var W={}, V={}, R={ecarts:[],absentes:[],justes:0};
  F.gens.forEach(function(g){ var k=qui(g.c,gens)||"?"+g.nom; Object.keys(g.sem).forEach(function(s){ var x=W[s]=W[s]||{}; x[k]=(x[k]||0)+g.sem[s]; }); });
  gens.forEach(function(x){ V[x.k]=x.n; });
  Object.keys(W).sort().forEach(function(s){ var a=semaines[s], b=W[s]; if(!a){ R.absentes.push(s); return; }
   var l=lundiDe(s), d=new Date(l.getFullYear(),l.getMonth(),l.getDate()+6), ch=l.getMonth()!==d.getMonth(), K=Object.keys(b); Object.keys(a).forEach(function(k){ if(a[k]&&K.indexOf(k)<0) K.push(k); });
   K.forEach(function(k){ var x=a[k]||0, y=b[k]||0; if(x===y){ R.justes++; return; } R.ecarts.push({k:k,n:V[k]||k.replace(/^\?/,""),s:s,a:x,b:y,cheval:ch}); }); });
  R.ecarts.sort(function(x,y){ return x.s<y.s?-1:x.s>y.s?1:x.n.localeCompare(y.n,"fr"); }); return R; }
 PFG.PFHEURES={lire:lire,txt:txt,lundi:lundi,semaine:semaine,lundiDe:lundiDe,prevoir:prevoir,total:total,facture:facture,comparer:comparer,iso:iso};
})(window);
