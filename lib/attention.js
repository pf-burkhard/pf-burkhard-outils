/* 29/12/2026 (l'agence : « rendre l'application intelligente quand on planifie… dire attention, le porteur là il est déjà occupé, attention, il y a déjà ça qui est
   prévu, attention au niveau des horaires ») : L'APPLI PRÉVIENT AU MOMENT OÙ L'ON PLANIFIE. Avant, deux missions en même temps pour la même personne s'affichaient avec un ✓ vert.
   Principes :
     - muette quand tout va bien ; une seule chose à la fois, la plus grave d'abord, avec sa solution en un toucher ;
     - elle prévient, elle ne bloque jamais. « C'est voulu » la fait taire pour toute l'équipe, jusqu'à ce que l'heure, le jour ou les personnes changent ;
     - rien n'est recalculé ici : durées et « déjà pris » = lib/creneau.js (aucun trajet compté, choix du 26/12) ; délais, dimanches et fériés = lib/regles.js ;
     - on propose des personnes libres dans l'ordre de la liste donnée, jamais une comparaison entre personnes ; un dimanche ou un jour férié, on ne propose personne ;
     - une autre heure n'est proposée que pour ce que l'agence décide seule (mise en bière, sortie de corps) : l'église, le cimetière et le crématorium ne bougent pas d'ici.
   Calcul seulement : rien n'est lu, rien n'est écrit, aucune IA. Contrôle : node controle/attention.js. À charger après lib/creneau.js (et lib/feries.js, lib/regles.js).

   Une mission : {id, nom, type, quand:Date, lieu, qui:[prénoms], statut} (comme lib/creneau.js), et si besoin aff (le nom à l'écran, quand « nom » est une clé) et
     sans:true (crémation sans recueil) ; L = toutes les missions, les mêmes objets.
   PFATTENTION.tout(L, o)          → [alerte…], la plus grave d'abord : {k, cle, sur:[missions], qui:[prénoms], n}
     o = {now, meme:(a,b)=>…, gens:[prénoms qu'on peut proposer] ou x=>[…], cadre:x=>PFREGLES.cadre ou null, accord:x=>le préfet a dit oui, vus:{clé:1} (« C'est voulu »),
          ecrit:nom=>comment l'écrire à l'écran, sauf:{k:1} (ce que la page dit déjà autrement), sansNom:true (l'écran peut être vu d'une autre famille : pas de nom d'un autre défunt)}
   PFATTENTION.de(x, A)            → celle à montrer sur cette mission, ou null
   PFATTENTION.dire(a, x, L, o)    → {court, titre, dit, qui:[prénoms en cause], autre:id de l'autre mission, choix:[{t, id, quand|qui|ouvre}], voulu:true|false}, vu depuis la mission x
   PFATTENTION.essai(x, change, L, o) → la même chose si on changeait le jour, l'heure ou les personnes de x (avant d'enregistrer) : {a, …} ou null
   PFATTENTION.enMemeTemps(x, L)   → les autres missions à la même heure (une information, pas une alerte)
   PFATTENTION.autreHeure(x, L, o) → l'heure libre la plus proche, ou null
   PFATTENTION.lignes(items, {cle, qui}) → les missions, depuis les lignes du Planning telles que Microsoft les rend ({id, fields}) ; cle:nom=>la clé du défunt, qui:nom=>comment la page écrit
     cette personne. La même lecture pour la page du défunt et l'Info de dossier. En plus {autour:[dates], moi:clé} : seulement ce défunt et les missions voisines de ces dates-là
     (six semaines avant, pour savoir qui fait ce genre de mission ; deux semaines après) : la réponse reste immédiate avec un an de Planning
   PFATTENTION.habitues(x, L, o)   → qui proposer : ceux qui ont fait ce genre de mission depuis 45 jours, l'équipe de la dernière en premier
   PFATTENTION.insec(texte)        → le même texte, « 9 h 30 » ne se coupe pas en fin de ligne
   PFATTENTION.voulus(journal)     → les « C'est voulu » de l'équipe : {clé de l'alerte : sa ligne du Journal, ou null si annulé}
   PFATTENTION.geler()             → à appeler quand « Plutôt … » est touché : l'alerte s'en va et la page remonte, le deuxième toucher d'un double toucher tombait sur ce qui
     arrivait dessous (« Enregistrer » sur un téléphone). Pendant une demi-seconde, un toucher au même endroit ne compte pas */
(function(){
 "use strict";
 if(typeof window==="undefined"||window.PFATTENTION) return;
 /* « Déjà pris » parle des porteurs : ils reçoivent d'abord la note qui les en informe (29/12/2026). Une fois la note remise : true ici, rien d'autre à changer : lib/poser-obseques.js lit la même réponse (PFATTENTION.PRIS).
    En exemples (?demo) et dans les contrôles, on le voit déjà. */
 var NOTE_REMISE=false, PRIS=NOTE_REMISE||typeof location==="undefined"||/[?&]demo\b/.test(location.search||"");
 var H=36e5, OUVRE=8, DERNIERE=16;   // une mise en bière commence entre 8 h et 16 h (la même règle que lib/poser-obseques.js)
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); }, norm=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/gi,"oe").toLowerCase(); };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var plus=function(q,h){ return new Date(+q+h*H); }, minuit=function(q){ return new Date(q.getFullYear(),q.getMonth(),q.getDate()); }, memeJ=function(a,b){ return a.toDateString()===b.toDateString(); };
 var hh=function(q){ return q.getHours()+" h"+(q.getMinutes()?" "+String(q.getMinutes()).padStart(2,"0"):""); }, jj=function(q){ return JOURS[q.getDay()]+" "+(q.getDate()===1?"1er":q.getDate()); };
 var ecart=function(a,b){ return Math.round((minuit(a)-minuit(b))/864e5); };
 var maj=function(t){ return t.charAt(0).toUpperCase()+t.slice(1); }, aH=function(x){ return x.quand.getHours()||x.quand.getMinutes(); };
 var liste=function(N){ return N.length<2?N[0]||"":N.slice(0,-1).join(", ")+" et "+N[N.length-1]; };
 var LA={"Mise en bière":"la mise en bière","Cérémonie":"la cérémonie","Crémation":"la crémation","Inhumation":"l'inhumation","Sortie de corps":"la sortie de corps","Inhumation d'urne":"l'inhumation de l'urne","Columbarium":"l'urne","Dispersion":"la dispersion","Scellement sur monument":"l'urne"};
 var la=function(x){ return LA[x.type]||x.type.toLowerCase(); }, URNE=/^(Inhumation d'urne|Columbarium|Dispersion|Scellement sur monument)$/, BOUGE=/^(Mise en bière|Sortie de corps)$/, UNIQUE=/^(Mise en bière|Cérémonie|Crémation|Inhumation)$/;
 var egal=function(a,b){ return norm(a)===norm(b); }, C=function(){ return window.PFCRENEAU; };
 var vit=function(x){ return !!x&&!!x.quand&&!isNaN(x.quand)&&x.statut!=="Annulé"&&x.statut!=="Fait"; };
 /* le défunt : la clé commune des noms quand elle est là (« née », civilité, ordre des mots) */
 var cle=function(x){ return x._d||(x._d=window.PFNOM&&window.PFNOM.cle?window.PFNOM.cle(x.nom):norm(x.nom)); };
 var repos=function(q){ return q.getDay()===0?"Dimanche":window.PFFERIE&&window.PFFERIE.nom(q)||""; };
 var code=function(t){ var h=5381; for(var i=0;i<t.length;i++) h=(h*33^t.charCodeAt(i))>>>0; return h.toString(36); };

 /* « Église Saint-Rémi, Forbach » et « église st Rémi Forbach » : le même endroit. Une commune toute seule ne dit pas quelle église : rien à comparer. */
 function lieu(x){ var t=norm(x.lieu).replace(/\bst(e?)\b\.?/g,"saint$1"), M=t.replace(/behren[\s-]+les[\s-]+forbach/g,"behren").replace(/[^a-z0-9]+/g," ").split(" ").filter(function(m){ return m&&!/^(de|du|des|d|la|le|les|l|a|au|en|et|eglise)$/.test(m); });
  return M.length>1&&/eglise|chapelle|temple|basilique|salle|crematorium|mosquee|saint|notre|sacre/.test(t)?M.sort().join(" "):""; }

 /* Saint-Avold : sur place 2 h avant le recueil, donc 2 h 40 avant la flamme, 2 h sans recueil (la même règle que lib/poser-obseques.js) */
 var avold=function(x){ return x.type==="Crémation"&&/avold/i.test(S(x.lieu)); }, surPlace=function(x){ return plus(x.quand,x.sans?-2:-8/3); };
 /* l'heure où la mise en bière doit être finie, au plus tard : la cérémonie qui commence, ou le moment d'être à Saint-Avold */
 var limite=function(M,y){ return avold(y)&&memeJ(M.quand,y.quand)?surPlace(y):y.quand; };
 var JOURNUIT=/^(Sortie de corps|Transfert|Autre)$/;   // ce qui se fait 24 h sur 24

 /* deux crémations au même crématorium : la même personne accompagne les deux familles sur place (« 3 dossiers à Sarrebruck demain »), ce n'est pas un conflit */
 var ensemble=function(x,y){ return x.type==="Crémation"&&y.type==="Crémation"&&(avold(x)&&avold(y)||C().sarre(x)&&C().sarre(y)); };

 function tout(L,o){ o=o||{}; var K=C(), now=o.now||new Date(), m=o.meme||egal, A=[], vus=o.vus||{};
  /* ce qui compte encore : à venir, ou commencé aujourd'hui. Une mission passée n'est jamais réclamée ici. */
  var V=(L||[]).filter(function(x){ return vit(x)&&+x.quand>=+minuit(now); }), G={}, J={};
  V.forEach(function(x){ var d=cle(x); (G[d]=G[d]||[]).push(x); var j=x.quand.toDateString(); (J[j]=J[j]||[]).push(x); });
  var futur=function(x){ return aH(x)?x.quand>now:minuit(x.quand)>=minuit(now); };
  var dit=function(k,g,sur,x){ var c=k+":"+sur.map(function(y){ return y.id; }).sort().join("-")+":"+code(sur.map(function(y){ return y.id+"@"+(+y.quand); }).sort().join("|")+"|"+((x&&x.qui)||[]).map(norm).sort().join(",")); if(!vus[c]||k==="delai") A.push(Object.assign({k:k,g:g,cle:c,sur:sur,qui:[]},x||{})); };
  var suite=function(x){ return K.suite(x,G[cle(x)]||[]); };

  V.forEach(function(x){ if(!futur(x)) return;
   /* « 2 h » tapé pour « 14 h » */
   if(aH(x)&&(x.quand.getHours()<7||x.quand.getHours()>=20)&&!JOURNUIT.test(x.type)) dit("nuit",1,[x]);
   /* les délais de la loi : lib/regles.js, avec la date du décès du dossier */
   if(/^(Crémation|Inhumation)$/.test(x.type)&&o.cadre&&window.PFREGLES){ var c=o.cadre(x), v=c&&window.PFREGLES.juger(x.quand,c); if(v&&v.n!=="juste"&&!(v.n==="tard"&&o.accord&&o.accord(x))) dit("delai",3,[x],{n:v.n,t:v.t}); } });
  /* un dimanche ou un jour férié : dit une seule fois par défunt */
  var RP={}; V.forEach(function(x){ if(futur(x)&&repos(x.quand)&&!JOURNUIT.test(x.type)&&!suite(x)){ var c=cle(x)+x.quand.toDateString(); (RP[c]=RP[c]||[]).push(x); } }); Object.keys(RP).forEach(function(c){ dit("repos",7,RP[c]); });

  /* les étapes d'un même défunt : dans l'ordre, et la mise en bière finie à temps. On ne parle que si c'est sûr : finir pendant l'heure des porteurs n'est pas une faute. */
  Object.keys(G).forEach(function(d){ var g=G[d], un=function(t){ var X=g.filter(function(y){ return y.type===t; }); return X.length===1?X[0]:null; }, M=un("Mise en bière"), E=un("Cérémonie"), R=un("Crémation"), I=un("Inhumation"), F=R||I;
   Object.keys(LA).filter(function(t){ return UNIQUE.test(t); }).forEach(function(t){ var X=g.filter(function(y){ return y.type===t; }); if(X.length>1&&X.some(futur)) dit("double",4,X.slice(0,2).sort(function(a,b){ return a.quand-b.quand; })); });
   var ap=[E,F].filter(function(y){ return y&&aH(y); }).sort(function(a,b){ return a.quand-b.quand; })[0];   // la mise en bière passe avant la première des étapes qui suivent
   if(M&&ap&&aH(M)&&(futur(M)||futur(ap))){ if(M.quand>=ap.quand) dit("ordre",2,[M,ap],{n:"apres"}); else if(plus(M.quand,2)>limite(M,ap)) dit("ordre",2,[M,ap],{n:"long"}); }
   if(E&&F&&aH(E)&&aH(F)&&futur(F)){ if(F.quand<E.quand) dit("ordre",2,[F,E],{n:"avant"});
    /* la cérémonie au crématorium même : personne ne se déplace */
    else if(avold(F)&&memeJ(E.quand,F.quand)&&surPlace(F)<plus(E.quand,1)&&!/cr[ée]mato|avold/i.test(S(E.lieu))) dit("ordre",2,[F,E],{n:"tot"}); }
   if(R) g.filter(function(y){ return URNE.test(y.type)&&y.quand<R.quand&&!memeJ(y.quand,R.quand)&&futur(R); }).forEach(function(y){ dit("ordre",2,[y,R],{n:"avant"}); }); });

  /* la même personne à deux endroits, ou deux cérémonies au même endroit : jour par jour */
  Object.keys(J).forEach(function(j){ var D=J[j].filter(function(x){ return aH(x)&&!suite(x); });
   var Q=D.map(function(x){ var s=J[j].filter(function(y){ return suite(y)===x; })[0], q=(x.qui||[]).slice(); (s&&s.qui||[]).forEach(function(n){ if(!q.some(function(p){ return m(p,n); })) q.push(n); }); return {x:x,q:q,c:K.creneau(x,G[cle(x)])}; });
   for(var a=0;a<Q.length;a++) for(var b=a+1;b<Q.length;b++){ var X=Q[a], Y=Q[b]; if(cle(X.x)===cle(Y.x)||!futur(X.x)&&!futur(Y.x)) continue;
     if(PRIS&&X.c[0]<Y.c[1]&&X.c[1]>Y.c[0]&&!ensemble(X.x,Y.x)){ var P=X.q.filter(function(n){ return Y.q.some(function(p){ return m(p,n); }); }); if(P.length) dit("pris",5,[X.x,Y.x],{qui:P}); }
     if(X.x.type==="Cérémonie"&&Y.x.type==="Cérémonie"&&Math.abs(X.x.quand-Y.x.quand)<H&&lieu(X.x)&&lieu(X.x)===lieu(Y.x)) dit("lieu",6,[X.x,Y.x]); } });
  return A.sort(function(p,q){ return p.g-q.g||Math.min.apply(null,p.sur.map(function(x){ return +x.quand; }))-Math.min.apply(null,q.sur.map(function(x){ return +x.quand; })); }); }

 var de=function(x,A){ return (A||[]).filter(function(a){ return a.sur.some(function(y){ return y===x||y.id===x.id; }); })[0]||null; };

 /* ---------- la solution ---------- */
 /* pour PROPOSER, on est plus prudent que pour prévenir : une crémation à Saint-Avold prend la personne dès l'heure d'être sur place, pas seulement à l'heure de la flamme */
 var large=function(x,L){ var c=C().creneau(x,L); return avold(x)&&aH(x)?[surPlace(x),c[1]]:c; };
 function occupe(n,c,L,o){ var m=o.meme||egal, V=C().chocs(c,L,{qui:n,meme:o.meme}); return V.concat(L.filter(function(y){ return V.indexOf(y)<0&&avold(y)&&vit(y)&&aH(y)&&(y.qui||[]).some(function(p){ return m(p,n); })&&surPlace(y)<c[1]&&large(y,L)[1]>c[0]; })); }
 /* les autres missions qui prennent quelqu'un de x entre ces deux heures ; celles du même défunt sont jugées par l'ordre des étapes */
 function gene(x,c,L,o){ return (x.qui||[]).some(function(n){ return occupe(n,c,L,o).some(function(y){ return y!==x&&y.id!==x.id&&cle(y)!==cle(x); }); }); }
 function autreHeure(x,L,o){ o=o||{}; if(!BOUGE.test(x.type)||!aH(x)) return null; var now=o.now||new Date(), d=C().duree(x,L), biere=x.type==="Mise en bière";
  var g=L.filter(function(y){ return vit(y)&&y.id!==x.id&&cle(y)===cle(x)&&aH(y); }).sort(function(a,b){ return a.quand-b.quand; });
  /* finie avant ce qui suit (le départ des porteurs, l'heure d'être à Saint-Avold, la crémation ou l'inhumation), et pas avant la fin de la sortie de corps */
  var S0=g.filter(function(y){ return /^(Cérémonie|Crémation|Inhumation)$/.test(y.type)||y.quand>x.quand&&(y.type==="Transfert"||!biere&&y.type==="Mise en bière"); })[0]||null, fin=S0?avold(S0)?surPlace(S0):C().creneau(S0,L)[0]:null;
  var av=biere?g.filter(function(y){ return y.type==="Sortie de corps"&&y.quand<=x.quand; }).pop():null, deb=av?plus(av.quand,2):null;
  var jour=function(j){ var R=[]; for(var t=OUVRE*2;t<=DERNIERE*2;t++){ var q=new Date(j.getFullYear(),j.getMonth(),j.getDate(),t>>1,t%2*30); if(q>now&&+q!==+x.quand&&!(deb&&q<deb)&&!(fin&&plus(q,2)>fin)&&!gene(x,[q,plus(q,d)],L,o)) R.push(q); } return R; };
  /* le même jour d'abord, au plus près ; sinon le jour de l'étape suivante, puis le dernier jour ouvert avant (ni samedi, ni dimanche, ni férié, comme lib/poser-obseques.js) */
  var R=repos(x.quand)&&fin?[]:jour(x.quand); if(R.length) return R.sort(function(a,b){ return Math.abs(a-x.quand)-Math.abs(b-x.quand)||a-b; })[0];
  if(!fin) return null; var v=minuit(fin); for(var i=0;i<8;i++){ if(v<minuit(now)) return null; if(!repos(v)&&(!i||v.getDay()!==6)&&!memeJ(v,x.quand)){ R=jour(v); if(R.length) return R[R.length-1]; } v=new Date(v.getFullYear(),v.getMonth(),v.getDate()-1); } return null; }
 /* d'autres personnes, libres à cette heure : autant qu'il en manque, sinon rien */
 function autres(x,P,L,o){ if(repos(x.quand)||!o.gens) return null; var m=o.meme||egal, N=(typeof o.gens==="function"?o.gens(x):o.gens).filter(function(n){ return !(x.qui||[]).some(function(p){ return m(p,n); })&&!occupe(n,large(x,L),L,o).some(function(y){ return y!==x&&y.id!==x.id; }); }).slice(0,P.length);
  return N.length<P.length?null:{noms:N,qui:(x.qui||[]).filter(function(p){ return !P.some(function(n){ return m(n,p); }); }).concat(N)}; }
 var plutot=function(q,x){ return memeJ(q,x.quand)?"à "+hh(q):jj(q)+" à "+hh(q); };
 function deplacer(y,x,L,o){ var q=autreHeure(y,L,o); return q?{t:y===x?"Plutôt "+plutot(q,y):"Décaler "+la(y)+" "+plutot(q,y),id:y.id,quand:q}:null; }

 function dire(a,x,L,o){ o=o||{}; var y=a.sur[0]===x||a.sur[0].id===x.id?a.sur[1]:a.sur[0], R={k:a.k,cle:a.cle,qui:a.qui||[],court:"",titre:"",dit:"",choix:[],voulu:true}, met=function(c){ if(c) R.choix.push(c); }, cr=function(z){ return C().creneau(z,L).map(hh); }, ec=function(n){ return o.ecrit?o.ecrit(n):n; }, nm=function(z){ return z.aff||z.nom; }, du=function(z){ return o.sansNom?"":" de "+nm(z); }; if(y) R.autre=y.id;
  var ou=function(z){ return memeJ(z.quand,x.quand)?"":jj(z.quand)+" "; }, jour={t:"Changer le jour",id:x.id,ouvre:"j"}, heure={t:"Changer l'heure",id:x.id,ouvre:"h"};
  if(a.k==="pris"){ var W=a.qui.map(ec), n=W.length, c=cr(y); R.court=(n<3?W.join(", "):n+" porteurs")+" déjà pris"; R.titre=liste(W)+(n>1?" sont déjà pris":" est déjà pris"); R.dit=maj(y.type)+du(y)+(y.type==="Cérémonie"?" à "+hh(y.quand)+", porteurs de ":", de ")+c[0]+" à "+c[1]+".";
   var r=autres(x,a.qui,L,o); if(r) met({t:"Mettre "+liste(r.noms.map(ec)),id:x.id,qui:r.qui}); met(deplacer(x,x,L,o)); if(R.choix.length<2&&!BOUGE.test(x.type)) met((function(z){ return z&&{t:z.t.replace(la(y),o.sansNom?"l'autre "+la(y).replace(/^(la |l')/,""):la(y)+du(y)),id:z.id,quand:z.quand}; })(deplacer(y,x,L,o))); if(!R.choix.length) met({t:"Choisir l'équipe",id:x.id,ouvre:"eq"}); }
  else if(a.k==="ordre"){ var M=a.sur[0], E=a.sur[1];
   if(a.n==="long"){ var d=limite(M,E); R.court=M===x?"Finit trop tard":"Mise en bière trop tard"; R.titre="La mise en bière finit trop tard"; R.dit="De "+hh(M.quand)+" à "+hh(plus(M.quand,2))+". "+(+d!==+E.quand?"Il faut être à Saint-Avold à "+hh(d)+".":maj(la(E))+" est à "+hh(E.quand)+"."); met(deplacer(M,x,L,o)); }
   else if(a.n==="apres"){ R.court=M===x?"Après "+la(E):"Avant la mise en bière"; R.titre="La mise en bière est après "+la(E); R.dit="Mise en bière "+(memeJ(M.quand,E.quand)?"":jj(M.quand)+" ")+"à "+hh(M.quand)+", "+la(E).replace(/^(la |l')/,"")+" "+(memeJ(M.quand,E.quand)?"":jj(E.quand)+" ")+"à "+hh(E.quand)+"."; met(deplacer(M,x,L,o)); }
   else if(a.n==="tot"){ R.court="Trop tôt après la cérémonie"; R.titre="La crémation est trop tôt après la cérémonie"; R.dit="Il faut être à Saint-Avold à "+hh(surPlace(M))+", et la cérémonie est à "+hh(E.quand)+"."; }
   else { R.court=M===x?"Avant "+la(E):"Après "+la(M); R.titre=maj(la(M))+" est avant "+la(E); R.dit=maj(jj(M.quand))+(aH(M)?" à "+hh(M.quand):"")+", et "+la(E)+" "+(memeJ(M.quand,E.quand)?"":jj(E.quand)+" ")+"à "+hh(E.quand)+"."; }
   if(!R.choix.length) met(memeJ(M.quand,E.quand)?heure:jour); }
  else if(a.k==="delai"){ R.court=a.n==="tard"?"Hors délai":"Trop tôt"; R.titre=a.t.split(" : ")[0]+" pour "+la(x); if(/sarrebruck/i.test(a.t)) R.titre="Trop tôt pour Sarrebruck"; R.dit=maj(a.t.split(" : ")[1]||"")+(a.n==="tard"?". Après, il faut l'accord du préfet.":"."); R.voulu=false; met(jour); if(a.n==="tard") met({t:"Demander un délai au préfet",id:x.id,ouvre:"page"}); }
  else if(a.k==="double"){ R.court="En double ?"; R.titre="Deux "+la(x).replace(/^(la |l')/,"").replace(/^\S+/,"$&s")+" pour "+nm(x); R.dit="L'autre : "+jj(y.quand)+(aH(y)?" à "+hh(y.quand):"")+"."; met({t:"Voir l'autre",id:y.id,ouvre:"mission"}); }
  else if(a.k==="lieu"){ R.court="Lieu déjà pris"; R.titre="Une autre cérémonie est au même endroit"; R.dit=o.sansNom?"À "+hh(y.quand)+".":nm(y)+", à "+hh(y.quand)+"."; met(heure); }
  else if(a.k==="nuit"){ var h=x.quand.getHours(); R.court=hh(x.quand)+" ?"; R.titre=hh(x.quand)+(h<7?" du matin ?":" ?"); R.dit="L'heure est peut-être mal tapée."; if(h&&h<8){ var q=plus(x.quand,12); met({t:"Plutôt "+hh(q),id:x.id,quand:q}); } else met(heure); }
  else if(a.k==="repos"){ var f=repos(x.quand); R.court=f==="Dimanche"?"Dimanche":"Jour férié"; R.titre=f==="Dimanche"?"C'est un dimanche":"C'est un jour férié : "+f; R.dit="À voir avec l'équipe et sur place avant de confirmer."; met(jour); }
  return R; }

 /* avant d'enregistrer : ce que l'appli dirait si on mettait ce jour, cette heure ou ces personnes */
 function essai(x,ch,L,o){ var z=Object.assign({},x,ch||{}); z._d=x._d; var M=(L||[]).map(function(y){ return y===x||y.id===x.id?z:y; }); if(M.indexOf(z)<0) M.push(z); var A=tout(M,o).filter(function(a){ return !(o&&o.sauf&&o.sauf[a.k]); }), a=de(z,A), v=z;
  if(!a) M.forEach(function(y){ if(!a&&C().suite(y,M)===z&&(a=de(y,A))) v=y; });   // rien sur la cérémonie, mais l'inhumation à la suite part avec elle (plus de 14 jours…)
  if(!a) return null; var r=dire(a,v,M,o); r.a=a; return r; }
 function enMemeTemps(x,L){ if(!x.quand||!aH(x)) return []; return C().chocs(C().creneau(x,L),L,{sauf:[x]}).filter(function(y){ return y.id!==x.id&&cle(y)!==cle(x); }); }

 function lignes(I,o){ o=o||{}; var D=window.PFDEF&&window.PFDEF.qui?window.PFDEF:null, N=o.autour&&o.autour.filter(Boolean); return (I||[]).map(function(it){ var f=it.fields||{}, q=f.Quand?new Date(f.Quand):null; if(!q||isNaN(q)||f.Statut==="Annulé") return null;
   if(N&&!N.some(function(n){ return q-n>-46*24*H&&q-n<16*24*H; })&&(!o.cle||o.cle(S(f.Title))!==o.moi)) return null;
   var x={id:it.id,aff:S(f.Title),type:S(f.TypeInter),quand:q,lieu:S(f.Lieu),statut:f.Statut||"Prévu",sans:f.TypeInter==="Crémation"&&/sans recueil|recueil de la famille\s*:\s*non/i.test(S(f.Remarques))};
   x.nom=x._d=o.cle?o.cle(x.aff):norm(x.aff); x.qui=(D?D.qui(f):S(C().sarre(x)?f.Accompagnant:f.PorteursNoms).split(/[;,]/).map(S).filter(Boolean)).map(function(n){ return o.qui?o.qui(n):n; }); return x; }).filter(Boolean); }
 var genre=function(x){ return URNE.test(x.type)?"urne":x.type==="Crémation"?C().sarre(x)?"sarre":"cre":"por"; };
 function habitues(x,L,o){ var m=o&&o.meme||egal, V=[]; (L||[]).filter(function(y){ return y.id!==x.id&&y.quand&&y.statut!=="Annulé"&&y.quand<=x.quand&&x.quand-y.quand<45*864e5&&genre(y)===genre(x); }).sort(function(a,b){ return b.quand-a.quand; })
  .forEach(function(y){ (y.qui||[]).forEach(function(n){ if(!V.some(function(v){ return m(v,n); })) V.push(n); }); }); return V; }
 function voulus(J){ var V={}; (J||[]).forEach(function(f){ var k=f.Etape==="CONSEIL"&&/(?:^|;)cs=planning:([^;]+)/.exec(f.Motif||""); if(!k) return; if(!/annul/i.test(f.Etat||"")) V[k[1]]=V[k[1]]||f; else if(!(k[1] in V)) V[k[1]]=null; }); return V; }

 var insec=function(t){ return S(t).replace(/(\d) h( \d\d)?(?!\w)/g,function(m){ return m.replace(/ /g,"\u00a0"); }); };

 var gel=-1e3, gx=0, gy=0; function geler(){ gel=performance.now(); }
 if(typeof document!=="undefined") document.addEventListener("click",function(e){ if(performance.now()-gel<450&&Math.abs(e.clientX-gx)<40&&Math.abs(e.clientY-gy)<40){ e.preventDefault(); e.stopImmediatePropagation(); return; } gx=e.clientX; gy=e.clientY; },true);

 window.PFATTENTION={PRIS:PRIS,geler:geler,insec:insec,lignes:lignes,habitues:habitues,voulus:voulus,tout:tout,de:de,dire:dire,essai:essai,enMemeTemps:enMemeTemps,autreHeure:autreHeure,heure:hh,jour:jj,la:la};
})();
