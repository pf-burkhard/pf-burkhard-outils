/* 30/12/2026 (contrôle de toute l'appli) : jusqu'au 29/12 à 23 h 27, une fiche pouvait être réécrite avec des cases vides, et une ancienne heure revenir au Planning.
   Microsoft garde les anciennes versions : ce fichier les compare et dit ce qui a disparu. De simples calculs : il ne lit rien et n'écrit rien lui-même.
     PFHISTO.pertes(V)        V = les versions d'une fiche « InfoDossier », de la plus ancienne à la plus récente : [{le, f:{colonnes}}]
        → [{le, d, q:[{k, l, v}]}] : à ce moment-là, d réponses ont disparu d'un coup ; q = celles qui manquent encore aujourd'hui
        Une réponse retirée parce qu'une autre a été changée (« Inhumation » devenue « Crémation », « Pas de cérémonie ») n'est pas une perte.
     PFHISTO.retours(V)       V = les versions d'une ligne du Planning → [{k, l, la, avant, le}] : changé de « la » à « avant », puis l'ancien est revenu et y est toujours
     PFHISTO.annulee(V)       → le moment où la ligne est passée à « Annulé », ou null
     PFHISTO.partis(A, B, N)  la liste commune des défunts, avant, après, aujourd'hui → les noms partis, et qui manquent encore */
(function(){
 "use strict";
 if(window.PFHISTO) return;
 var S=function(v){ return String(v==null?"":v).replace(/[ \t\u00a0]+/g," ").trim(); };
 var plat=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); };
 var LIB={Civilite:"Civilité",NeeNom:"Nom de naissance",Naissance:"Naissance",Deces:"Décès",Famille:"Famille",FamilleTel:"Téléphone",Repos:"Repose à",MEBDate:"Mise en bière, jour",MEBHeure:"Mise en bière, heure",PresenceFamille:"Famille à la mise en bière",FamilleArrive:"La famille arrive",
  Cercueil:"Cercueil",Capiton:"Capiton",Embleme:"Emblème",Soins:"Soins",Habillage:"Habillage",Habits:"Habits",Options:"Accessoires",TransportApresMEB:"Après la mise en bière",Ceremonie:"Cérémonie",CeremonieLieu:"Cérémonie, lieu",CeremonieLe:"Cérémonie, jour",CeremonieA:"Cérémonie, heure",BoiteDons:"Boîte à dons",
  Obseques:"Obsèques",Cimetiere:"Cimetière",Concession:"Concession",CroixRemarque:"Croix de remarque",InhumLe:"Inhumation, jour",InhumA:"Inhumation, heure",Crema:"Crématorium",CremaLe:"Crémation, jour",CremaA:"Crémation, heure",UrneModele:"Urne",UrneCendrier:"Cendrier",Papiers:"Papiers",Emplacement:"Emplacement",Marbrier:"Marbrier"};
 /* une réponse qui dépend d'une autre : si l'autre a changé pour une vraie réponse, celle-ci est partie exprès */
 var SUIT={NeeNom:["Civilite"],FamilleArrive:["PresenceFamille"],Habits:["Habillage"],UrneCendrier:["Obseques","Crema"]};
 ["CeremonieLieu","CeremonieLe","CeremonieA","BoiteDons"].forEach(function(k){ SUIT[k]=["Ceremonie"]; });
 ["Cimetiere","Concession","CroixRemarque","InhumLe","InhumA","Emplacement","Marbrier","Crema","CremaLe","CremaA","UrneModele"].forEach(function(k){ SUIT[k]=["Obseques"]; });
 var expres=function(k,av,ap){ return (SUIT[k]||[]).some(function(p){ return S(ap[p])&&plat(ap[p])!==plat(av[p]); }); };
 /* Notes : une réponse par ligne, « Mot : réponse » */
 var lignes=function(n){ return String(n==null?"":n).split(/\r?\n/).map(S).filter(Boolean).map(function(t){ var i=t.indexOf(" : "); return {t:t,c:plat(i>0?t.slice(0,i):t),l:i>0?t.slice(0,i):"Remarque",v:i>0?t.slice(i+3):t}; }); };
 function pertes(V){ if(!V||V.length<2) return []; var N=V[V.length-1].f||{}, nN=lignes(N.Notes), R=[], vu={};
  for(var i=V.length-1;i>0;i--){ var av=V[i-1].f||{}, ap=V[i].f||{}, d=0, q=[];
   for(var k in LIB){ if(!S(av[k])||S(ap[k])||expres(k,av,ap)) continue; d++; if(!S(N[k])&&!vu[k]&&!expres(k,av,N)){ vu[k]=1; q.push({k:k,l:LIB[k],v:S(av[k]).replace(/^;|;$/g,"").replace(/;/g,", ")}); } }
   var nP=lignes(ap.Notes); lignes(av.Notes).forEach(function(x){ if(nP.some(function(y){ return y.c===x.c; })) return; d++; if(!nN.some(function(y){ return y.c===x.c; })&&!vu["n:"+x.c]){ vu["n:"+x.c]=1; q.push({k:"Notes",l:x.l,v:x.v}); } });
   if(q.length) R.push({le:V[i].le,d:d,q:q}); }
  return R; }
 var minute=function(v){ var t=Date.parse(v||""); return isNaN(t)?"":String(Math.floor(t/6e4)); }, gens=function(v){ return S(v).split(/\s*[,;+]\s*/).map(plat).filter(Boolean).sort().join("+"); };
 var SUR={Quand:["heure",minute],Lieu:["lieu",plat],PorteursNoms:["porteurs",gens]};
 /* « Annuler » remet l'ancienne valeur dans la minute : ce n'est pas une perte. Deux minutes et plus : une page restée ouverte a pu la remettre */
 function retours(V){ var R=[]; if(!V||V.length<3) return R;
  for(var k in SUR){ var L=[], f=SUR[k][1]; V.forEach(function(v){ var x=f((v.f||{})[k]); if(!L.length||L[L.length-1].x!==x) L.push({x:x,v:(v.f||{})[k],le:v.le}); });
   var n=L.length; if(n<3) continue; var a=L[n-3], b=L[n-2], c=L[n-1]; if(!b.x||!c.x||a.x!==c.x||Date.parse(c.le)-Date.parse(b.le)<12e4||n>3&&L[n-4].x===b.x) continue;   /* 10, 11, 10, 11 : quelqu'un l'a déjà remise */
    R.push({k:k,l:SUR[k][0],la:c.v,avant:b.v,le:c.le}); }
  return R; }
 function annulee(V){ for(var i=(V||[]).length-1;i>0;i--) if(S((V[i].f||{}).Statut)==="Annulé"&&S((V[i-1].f||{}).Statut)!=="Annulé") return V[i].le; return null; }
 var qui=function(x){ return plat([x.prenom,x.nom].join(" ")).split(" ").sort().join(" "); };
 function partis(A,B,N){ var la=function(L){ var s={}; (L||[]).forEach(function(x){ s[qui(x)]=1; (x.alias||[]).forEach(function(a){ s[plat(a).split(" ").sort().join(" ")]=1; }); }); return s; }, b=la(B), n=la(N);
  return (A||[]).filter(function(x){ var k=qui(x); return k&&!b[k]&&!n[k]; }).map(function(x){ return S([x.prenom,S(x.nom).toUpperCase()].join(" ")); }); }
 window.PFHISTO={pertes:pertes,retours:retours,annulee:annulee,partis:partis,LIB:LIB};
})();
