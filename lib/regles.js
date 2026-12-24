/* 24/12/2026 (l'agence : « qu'elle connaisse les réglementations… les 14 jours, les choses à porter… » et « il ne faut pas que l'appli se charge ») :
   LES RÈGLES QUE L'APPLI CONNAÎT. Elles travaillent en silence : rien à l'écran tant que tout va bien, une phrase quand il y a quelque chose à faire.
   Chaque règle garde sa source et le jour où elle a été relue (R). Une loi change : on corrige ici, une seule fois.

   Ce fichier CALCULE et ne lit ni n'écrit rien (il s'essaie dans Node : controle/regles.js). Jamais bloquant : une page prévient, l'équipe décide.
   L'heure du décès n'est pas demandée : le 1er jour possible est dit « pas avant l'heure du décès ».

   PFREGLES.lire(date)                 « 24/12/2026 », « 2026-12-24 », date SharePoint ou Date → minuit ce jour-là, ou null
   PFREGLES.depart(notes)              ce que dit l'Info de dossier : « Départ du délai : procureur|étranger [JJ/MM/AAAA] » → {k, le}
   PFREGLES.cadre({deces, depart, type, crema})   → {min, lim, sar, attend} ou null (on ne sait pas encore)
   PFREGLES.juger(jour, cadre)         → null si tout va bien, sinon {n:"tot"|"juste"|"tard", t}
   PFREGLES.repos(jour)                → "" ou « Dimanche… », « Jour férié… »
   PFREGLES.transfert(jour, deces)     → "" ou ce qu'il faut faire au-delà de 48 h
   PFREGLES.alerte({cadre, obs, now})  → null, ou {quoi:"date"|"tard"|"tot"|"depart", reste, grave, jour, lim}
   PFREGLES.suivi(lignes du Journal, alerte) → {ok (le préfet a dit oui pour ce jour), dem (demandé le…)}
   PFREGLES.prefet({…})                → la demande au préfet, prête à relire */
(function(){
 "use strict";
 if(typeof window==="undefined"||window.PFREGLES) return;
 var RELU="24/12/2026";
 var R={
  delai:{t:"Les obsèques ont lieu entre 24 heures et 14 jours après le décès. Au-delà, le préfet peut accorder un délai.",
   s:"CGCT, articles R. 2213-33 (inhumation) et R. 2213-35 (crémation), version du 26 novembre 2026. Relu le "+RELU+"."},
  sarre:{t:"À Sarrebruck, il faut attendre 48 heures après le décès.",
   s:"Loi funéraire de la Sarre (Bestattungsgesetz), § 29. Relu le "+RELU+" sur une copie non officielle."},
  sans:{t:"Un transfert sans cercueil se termine dans les 48 heures après le décès. Ensuite, la mise en bière se fait avant de partir.",
   s:"CGCT, article R. 2213-11. Relu le "+RELU+"."},
  lever:{t:"On lève à 2 au moins. À 3 dans un escalier, ou si le défunt est lourd.",
   s:"Règle de l'agence. Code du travail, article R. 4541-9 : pas plus de 55 kg par homme sans l'accord du médecin du travail, 25 kg par femme. Relu le "+RELU+"."}};
 /* préfecture de la Moselle : numéro officiel (annuaire de l'administration), relu le 24/12/2026 */
 var PREF={n:"Préfecture de la Moselle",tel:"03 87 34 87 34"};

 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 function minuit(q){ return new Date(q.getFullYear(),q.getMonth(),q.getDate()); }
 function plus(q,n){ return new Date(q.getFullYear(),q.getMonth(),q.getDate()+n); }
 function ecart(a,b){ return Math.round((minuit(a)-minuit(b))/864e5); }
 function dit(q){ return JOURS[q.getDay()]+" "+(q.getDate()===1?"1er":q.getDate())+" "+MOIS[q.getMonth()]; }
 function lire(v){ if(!v) return null; if(v instanceof Date) return isNaN(v)?null:minuit(v); var s=S(v), m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s), a=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s), x;
  if(m) x=[+m[3],+m[2],+m[1]]; else if(a) x=[+a[1],+a[2],+a[3]]; else if(/^\d{4}-\d\d-\d\dT/.test(s)){ x=new Date(s); return isNaN(x)?null:minuit(x); } else return null;
  var d=new Date(x[0],x[1]-1,x[2]); return d.getMonth()===x[1]-1&&d.getDate()===x[2]?d:null; }

 /* le délai ne part pas toujours du décès : accord du procureur (décès suspect ou accidentel), arrivée en France (décès à l'étranger) */
 function depart(notes){ var m=/(?:^|\n| · )\s*Départ du délai : (procureur|étranger)(?: (\d{1,2}\/\d{1,2}\/\d{4}))?/i.exec(String(notes||"")); return m?{k:/^p/i.test(m[1])?"procureur":"etranger",le:lire(m[2])}:null; }

 function cadre(o){ var dd=lire(o.deces), dep=o.depart||null, sar=/cr[ée]m/i.test(S(o.type))&&/sarre?br|saarbr/i.test(S(o.crema)), base=dep?dep.le:dd; if(!dd&&!base&&!dep) return null;
  /* 14 jours calendaires : le lendemain compte pour 1, jusqu'à minuit le 14e (décès le 23 septembre → 7 octobre) */
  return {min:dd&&!(dep&&dep.k==="etranger"&&!sar)?plus(dd,sar?2:1):null,lim:base?plus(base,14):null,sar:sar,attend:dep&&!dep.le?dep.k:""}; }
 function juger(q,c){ q=lire(q); if(!q||!c) return null;
  if(c.min&&q<c.min) return {n:"tot",t:(c.sar?"Trop tôt pour Sarrebruck":"Trop tôt")+" : pas avant "+dit(c.min)};
  if(c.lim&&q>c.lim) return {n:"tard",t:"Trop tard : le dernier jour est "+dit(c.lim)};
  if(c.min&&+q===+c.min) return {n:"juste",t:"Ce jour-là, pas avant l'heure du décès"};
  return null; }
 /* dimanches et jours fériés de Moselle : l'appli prévient, elle ne dit jamais « autorisé » (droit local, Code du travail L. 3134-2 à L. 3134-13) */
 function repos(q){ q=lire(q); if(!q) return ""; var f=window.PFFERIE?window.PFFERIE.nom(q):""; return f?"Jour férié ("+f+") : à voir avant de confirmer":q.getDay()===0?"Dimanche : à voir avant de confirmer":""; }
 function transfert(q,deces){ q=lire(q); var dd=lire(deces), n=q&&dd?ecart(q,dd):0; return n>2?"Plus de 48 h après le décès : mettre en bière avant de partir":n===2?"À finir avant l'heure du décès (48 h)":""; }

 /* 10 jours passés sans date : on le dit. Les 2 derniers jours : c'est grave. */
 function alerte(o){ var c=o.cadre, now=minuit(o.now||new Date()), q=lire(o.obs); if(!c) return null; if(q&&q<now) return null;
  if(c.attend) return {quoi:"depart",k:c.attend};
  var j=juger(q,c), r=c.lim?ecart(c.lim,now):null;
  if(j&&j.n!=="juste") return {quoi:j.n,t:j.t,jour:q,lim:c.lim,min:c.min,reste:r,grave:true};
  if(!q&&r!==null&&r<=4&&r>=-7) return {quoi:"date",jour:c.lim,lim:c.lim,reste:r,grave:r<=2};
  return null; }
 function reste(n){ return n<0?"Délai dépassé":n===0?"Dernier jour aujourd'hui":n===1?"Dernier jour demain":"Il reste "+n+" jours"; }

 /* au Journal : « cs=delai:<jour>;rep=fait » (il est d'accord) et « Obsèques : délai demandé au préfet », Motif « jour=… ».
    Un accord demandé sans date vaut pour la date choisie ensuite ; un accord pour un jour vaut aussi pour les jours d'avant. */
 function suivi(L,a){ var V={ok:false,dem:null}, D={}, mot=function(m,c){ var x=new RegExp("(?:^|;)\\s*"+c+"=([^;]*)").exec(S(m)); return x?S(x[1]):""; }; if(!a||!a.lim) return V;
  var vaut=function(j){ j=lire(j); return !!j&&(+j===+a.lim||a.quoi==="tard"&&a.jour<=j); };
  (L||[]).slice().sort(function(x,y){ return Date.parse(x.Quand)-Date.parse(y.Quand); }).forEach(function(f){ if(/annul/i.test(S(f.Etat))) return;
   if(f.Etape==="CONSEIL"){ var c=/^delai:(.+)$/.exec(mot(f.Motif,"cs")); if(c&&vaut(c[1])) D[c[1]]=mot(f.Motif,"rep")==="fait"; }
   else if(f.Etape==="OBS"&&/délai demandé au préfet/i.test(S(f.Libelle))&&vaut(mot(f.Motif,"jour"))) V.dem=f.Quand; });
  V.ok=Object.keys(D).some(function(c){ return D[c]; }); return V; }

 /* la demande au préfet : l'appli prépare, une personne complète la raison, relit et envoie */
 function prefet(o){ var cr=/cr[ée]m/i.test(S(o.type)), f=o.civ==="Madame"?"e":o.civ==="Monsieur"?"":"(e)", dd=lire(o.deces), q=lire(o.obs), l=lire(o.lim), an=function(x){ return dit(x)+" "+x.getFullYear(); }, dep=o.depart;
  return ["Bonjour,","","Est-ce que vous pouvez nous accorder un délai pour "+(cr?"la crémation":"l'inhumation")+" de "+[S(o.civ),S(o.nom)].filter(Boolean).join(" ")+(dd?", décédé"+f+" le "+an(dd):"")+" ?","",
   dep&&dep.le?(dep.k==="procureur"?"Accord du procureur : ":"Arrivée en France : ")+an(dep.le):"",l?"Les 14 jours se terminent le "+an(l)+".":"",q?"Date prévue : "+an(q)+".":"Date prévue : ","La raison : ","",
   "Texte : CGCT, article "+(cr?"R. 2213-35":"R. 2213-33")+".","","Bien cordialement,","L'équipe des Pompes Funèbres BURKHARD"].filter(function(x,i,L){ return x||L[i-1]; }).join("\n"); }

 window.PFREGLES={R:R,RELU:RELU,PREF:PREF,lire:lire,dit:dit,depart:depart,cadre:cadre,juger:juger,repos:repos,transfert:transfert,alerte:alerte,reste:reste,suivi:suivi,prefet:prefet,plus:plus,ecart:ecart};
})();
