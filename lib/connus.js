/* 29/12/2026 (la direction : « comment nous avez-vous connus, il faut le mettre dans l'appli, et trouver un moyen de faire les stats »).
   « Comment nous avez-vous connus ? » : 3 réponses, une touche, facultatif, à la dernière étape d'un nouveau dossier (info-dossier/).
   UN COMPTEUR, JAMAIS UNE RÉPONSE DANS UN DOSSIER : un seul fichier dans le OneDrive de contact@, avec des totaux par mois,
   par agence et par réponse : {"2027-01":{"Behren":{"connu":2,"conseil":1,"net":3}}}. Aucun nom, numéro de dossier, commune, jour ni auteur.
   Le dossier commencé ne retient que « déjà noté » (d._connu), jamais la réponse ; effacé dès que le dossier est enregistré.
   L'HISTORIQUE S'EFFACE CHAQUE MOIS (avis RGPD du 29/12) : OneDrive garde l'heure de chaque version, qui se rapprocherait d'un dossier.
   Donc un fichier par mois, qui reprend tous les totaux ; dès que celui du mois existe, l'ancien est effacé pour de bon, historique compris.
   À tout moment un fichier complet existe : une coupure au milieu ne perd aucun total.
   Pas de texte libre, et on ne demande jamais « par qui ». Lu par stats/ (réservée à la direction).
   Deux postes en même temps : l'écriture porte la version lue (If-Match) ; si elle a changé, on relit et on recommence.
   ?demo et ?test : rien n'est lu ni écrit.

   PFCONNUS.CHOIX                        [[clé, texte, dessin]]
   PFCONNUS.noter(plus, moins, ou)       +1 sur « plus », -1 sur « moins » (une clé ou "") ; → {mois, ag} (à redonner dans « ou » pour corriger au même endroit)
   PFCONNUS.menage()                     le mois fini : totaux repris, ancien fichier effacé avec son historique
   PFCONNUS.lire()                       le fichier ({} s'il n'existe pas encore) ; erreur si illisible
   PFCONNUS.total(fichier, debut, fin)   → {n, connu, conseil, net, ag:{Behren:{…}, Forbach:{…}}} pour les mois de la période */
(function(){
 "use strict";
 if(window.PFCONNUS) return;
 var CHOIX=[["connu","On nous connaît déjà","🏠"],["conseil","Conseillés par quelqu'un","💬"],["net","Internet ou Facebook","🔎"]];
 var ME="https://graph.microsoft.com/v1.0/me/drive/", DOS=ME+"root:/"+encodeURIComponent("1 - OBSÈQUES"), NOM="Comment les familles nous connaissent – ne pas modifier";
 var url=function(m){ return DOS+"/"+encodeURIComponent(NOM+" – "+m+".json"); };
 var moisDe=function(j,n){ var x=new Date(j.getFullYear(),j.getMonth()-(n||0),1); return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2); };
 var Q=new URLSearchParams(location.search);
 function blanc(){ try{ return Q.has("demo")||Q.has("test")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return Q.has("demo")||Q.has("test"); } }
 function dejaCo(){ try{ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; }catch(e){} return false; }
 var appP=null;
 function app(){ if(appP) return appP;
   appP=(async function(){
     if(!window.msal) await new Promise(function(ok,ko){ var s=document.querySelector('script[src*="msal-browser"]'), n=0;
       if(!s){ s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; document.head.appendChild(s); }
       var iv=setInterval(function(){ if(window.msal){ clearInterval(iv); ok(); } else if(++n>80){ clearInterval(iv); ko(new Error("msal")); } },100); });
     var a=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",
       redirectUri:/\.github\.io$/.test(location.hostname)?location.origin+"/pf-burkhard-outils/necro/":location.origin+location.pathname},cache:{cacheLocation:"localStorage"}});
     if(a.initialize) await a.initialize(); return a; })();
   appP.catch(function(){ appP=null; }); return appP; }
 async function jeton(){ if(!dejaCo()) throw new Error("pas connecté");
   var a=await app(), c=a.getAllAccounts().find(function(x){ return /^contact@/i.test(x.username||""); });
   if(!c) throw new Error("pas connecté");   // jamais dans le OneDrive d'une autre personne : le compteur est celui de l'agence
   return (await a.acquireTokenSilent({scopes:["Files.ReadWrite"],account:c})).accessToken; }
 function bon(o){ return !!o&&typeof o==="object"&&!Array.isArray(o); }
 async function contenu(H,m){ var r=await fetch(url(m)+":/content",{headers:H,cache:"no-store"}); if(r.status===404) return null; if(!r.ok) throw new Error("OneDrive "+r.status);
   var o=await r.json(); if(!bon(o)) throw new Error("compteur illisible"); return o; }
 async function fiche(H,m){ var r=await fetch(url(m)+"?$select=id,eTag",{headers:H,cache:"no-store"}); if(r.status===404) return null; if(!r.ok) throw new Error("OneDrive "+r.status); return r.json(); }
 /* le fichier le plus récent : celui du mois, sinon les mois d'avant (2 ans au plus) */
 async function dernier(H,de){ for(var n=de||0;n<24;n++){ var m=moisDe(new Date(),n), f=await fiche(H,m); if(f) return {m:m,f:f,n:n}; } return null; }
 async function lire(){ if(blanc()) return {}; var H={Authorization:"Bearer "+await jeton()}, x=await dernier(H); return x&&await contenu(H,x.m)||{}; }
 async function poser(H,m,o,v){ var W={Authorization:H.Authorization,"Content-Type":"application/json"}; if(v) W["If-Match"]=v;
   return fetch(url(m)+":/content"+(v?"":"?@microsoft.graph.conflictBehavior=fail"),{method:"PUT",headers:W,body:JSON.stringify(o),keepalive:true}); }
 /* mois terminé : ses totaux passent dans le fichier du mois, puis l'ancien fichier est effacé avec son historique */
 async function menage(){ if(blanc()) return;
   var H={Authorization:"Bearer "+await jeton()}, m=moisDe(new Date()), ici=await fiche(H,m), x=await dernier(H,1); if(!x) return;
   if(!ici){ var o=await contenu(H,x.m); if(!o) return; var w=await poser(H,m,o,null); if(!w.ok) return; }   // déjà posé par un autre poste (409) : il s'occupe de la suite
   else { var a=await contenu(H,x.m), b=await contenu(H,m); if(!a||!b) return;   // ménage interrompu la fois d'avant : on n'efface que si tout a bien été repris
     if(Object.keys(a).some(function(k){ return Object.keys(a[k]||{}).some(function(g){ return Object.keys(a[k][g]||{}).some(function(c){ return !(b[k]&&b[k][g]&&c in b[k][g]); }); }); })) return; }
   var p=await fetch(ME+"items/"+encodeURIComponent(x.f.id)+"/permanentDelete",{method:"POST",headers:H});
   if(!p.ok&&p.status!==404) throw new Error("effacement "+p.status); }
 /* l'agence du poste, là où la famille est reçue (et pas le lieu de repos) */
 function agence(){ try{ return localStorage.getItem("pfb_agence")==="Forbach"?"Forbach":"Behren"; }catch(e){ return "Behren"; } }
 async function noter(plus,moins,ou){
   ou=ou||{mois:moisDe(new Date()),ag:agence()};
   if(blanc()) return ou;
   try{ await menage(); }catch(x){ console.warn("connus : ménage",x); }   // jamais bloquant ; retenté à la réponse suivante
   for(var essai=0;essai<4;essai++){
     var H={Authorization:"Bearer "+await jeton()}, m=moisDe(new Date()), f=await fiche(H,m);
     if(!f&&await dernier(H,1)) throw new Error("mois d'avant pas repris");   // jamais un fichier neuf qui oublierait les totaux d'avant
     var o=f?await contenu(H,m):{};
     if(!o) continue;
     var M=bon(o[ou.mois])?o[ou.mois]:(o[ou.mois]={}), A=bon(M[ou.ag])?M[ou.ag]:(M[ou.ag]={});
     if(plus) A[plus]=(+A[plus]||0)+1;
     if(moins) A[moins]=Math.max(0,(+A[moins]||0)-1);
     var w=await poser(H,m,o,f&&f.eTag);
     if(w.ok) return ou;
     if(w.status!==412&&w.status!==409) throw new Error("OneDrive "+w.status);
     await new Promise(function(k){ setTimeout(k,150+Math.random()*350); });
   }
   throw new Error("compteur occupé"); }
 function total(o,deb,fin){ var z=function(){ return {n:0,connu:0,conseil:0,net:0}; }, T=z(); T.ag={Behren:z(),Forbach:z()};
   Object.keys(o||{}).forEach(function(k){ var x=/^(\d{4})-(\d\d)$/.exec(k); if(!x) return; var d=new Date(+x[1],+x[2]-1,1); if(d<deb||d>=fin) return;
     Object.keys(T.ag).forEach(function(a){ CHOIX.forEach(function(c){ var n=+((o[k]||{})[a]||{})[c[0]]||0; T[c[0]]+=n; T.n+=n; T.ag[a][c[0]]+=n; T.ag[a].n+=n; }); }); });
   return T; }
 window.PFCONNUS={CHOIX:CHOIX,noter:noter,menage:menage,lire:lire,total:total};
})();
