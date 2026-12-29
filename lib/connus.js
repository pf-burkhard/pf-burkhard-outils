/* 29/12/2026 (la direction : « comment nous avez-vous connus, il faut le mettre dans l'appli, et trouver un moyen de faire les stats »).
   « Comment nous avez-vous connus ? » : 3 réponses, une touche, facultatif, à la dernière étape d'un nouveau dossier (info-dossier/).
   UN COMPTEUR, JAMAIS UNE RÉPONSE DANS UN DOSSIER : un seul fichier dans le OneDrive de contact@, avec des totaux par mois,
   par agence et par réponse : {"2027-01":{"Behren":{"connu":2,"conseil":1,"net":3}}}. Aucun nom, numéro de dossier, commune, jour ni auteur.
   Le dossier commencé ne retient que « question posée » (d._connu), que la famille ait répondu ou non, jamais la réponse ; effacé à l'enregistrement.
   L'HISTORIQUE S'EFFACE CHAQUE MOIS (avis RGPD du 29/12) : OneDrive garde l'heure de chaque version, qui se rapprocherait d'un dossier.
   Un dossier à part, un fichier par mois (« 2027-02.json ») qui commence par reprendre TOUS les totaux d'avant, en une seule fois ;
   ensuite seulement l'ancien fichier est effacé pour de bon, historique compris. Une coupure au milieu ne perd donc aucun total.
   Le ménage part de l'accueil (une fois par mois et par poste), donc aussi sans nouveau dossier, et à la fin d'un nouveau dossier.
   Pas de texte libre, et on ne demande jamais « par qui ». Lu par stats/ (réservée à la direction).
   Deux postes en même temps : l'écriture porte la version lue (If-Match) ; si elle a changé, on relit et on recommence.
   OUVERT = false : ni question ni chiffres pour personne (sauf ?demo), tant que l'effacement n'est pas vérifié sur le vrai OneDrive
   (stats/?effacement, chiffres fictifs) et que la phrase n'est pas dans la notice « vos données » remise aux familles. Puis passer à true.
   ?demo et ?test : rien n'est lu ni écrit.

   PFCONNUS.CHOIX                        [[clé, texte, dessin]]
   PFCONNUS.noter(plus, moins, ou)       +1 sur « plus », -1 sur « moins » (une clé ou "") ; → {mois, ag} (à redonner dans « ou » pour corriger au même endroit)
   PFCONNUS.menage()                     les mois finis : totaux repris, anciens fichiers effacés avec leur historique
   PFCONNUS.verifier()                   → [[ce qui est vérifié, vrai/faux/null = à regarder à la main]], avec des chiffres fictifs dans un dossier de test
   PFCONNUS.lire()                       le fichier ({} s'il n'existe pas encore) ; erreur si illisible
   PFCONNUS.total(fichier, debut, fin)   → {n, connu, conseil, net, ag:{Behren:{…}, Forbach:{…}}} pour les mois de la période */
(function(){
 "use strict";
 if(window.PFCONNUS) return;
 var OUVERT=false;
 var CHOIX=[["connu","On nous connaît déjà","🏠"],["conseil","Conseillés par quelqu'un","💬"],["net","Internet ou Facebook","🔎"]];
 var ME="https://graph.microsoft.com/v1.0/me/drive/", DOS="1 - OBSÈQUES/Comment les familles nous connaissent – ne pas modifier";
 var url=function(dos,m){ return ME+"root:/"+(dos+(m?"/"+m+".json":"")).split("/").map(encodeURIComponent).join("/"); };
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
 async function contenu(H,dos,m){ var r=await fetch(url(dos,m)+":/content",{headers:H,cache:"no-store"}); if(r.status===404) return null; if(!r.ok) throw new Error("OneDrive "+r.status);
   var o=await r.json(); if(!bon(o)) throw new Error("compteur illisible"); return o; }
 /* les fichiers du compteur, le plus récent d'abord : [{m, id, eTag}] */
 async function liste(H,dos){ var u=url(dos)+":/children?$select=id,name,eTag&$top=200", L=[];
   while(u){ var r=await fetch(u,{headers:H,cache:"no-store"}); if(r.status===404) return []; if(!r.ok) throw new Error("OneDrive "+r.status);
     var j=await r.json(); (j.value||[]).forEach(function(f){ var x=/^(\d{4}-\d\d)\.json$/.exec(f.name||""); if(x) L.push({m:x[1],id:f.id,eTag:f.eTag}); }); u=j["@odata.nextLink"]; }
   return L.sort(function(a,b){ return a.m<b.m?1:-1; }); }
 async function lire(){ if(blanc()) return {}; var H={Authorization:"Bearer "+await jeton()}, L=await liste(H,DOS); return L[0]&&await contenu(H,DOS,L[0].m)||{}; }
 async function poser(H,dos,m,o,v){ var W={Authorization:H.Authorization,"Content-Type":"application/json"}; if(v) W["If-Match"]=v;
   return fetch(url(dos,m)+":/content"+(v?"":"?@microsoft.graph.conflictBehavior=fail"),{method:"PUT",headers:W,body:JSON.stringify(o),keepalive:true}); }
 /* tout ce que « a » compte se retrouve dans « b » (sinon on n'efface pas) */
 function repris(a,b){ return Object.keys(a).every(function(k){ return Object.keys(a[k]||{}).every(function(g){ return Object.keys(a[k][g]||{}).every(function(c){ return !!(b[k]&&b[k][g]&&c in b[k][g]); }); }); }); }
 /* un mois commence : ses totaux d'avant passent d'un coup dans son fichier, puis les anciens fichiers sont effacés avec leur historique */
 async function menage(dos){ if(blanc()) return; dos=dos||DOS;
   var H={Authorization:"Bearer "+await jeton()}, m=moisDe(new Date()), L=await liste(H,dos), vieux=L.filter(function(f){ return f.m<m; }); if(!vieux.length) return;
   if(!L.some(function(f){ return f.m===m; })){ var o=await contenu(H,dos,vieux[0].m); if(!o) return; var w=await poser(H,dos,m,o,null); if(!w.ok&&w.status!==409) throw new Error("OneDrive "+w.status); }
   var b=await contenu(H,dos,m); if(!b) throw new Error("mois pas repris");
   for(var i=0;i<vieux.length;i++){ var a=await contenu(H,dos,vieux[i].m); if(!a) continue;   // déjà effacé par un autre poste
     if(!repris(a,b)) throw new Error("totaux pas tous repris");
     var p=await fetch(ME+"items/"+encodeURIComponent(vieux[i].id)+"/permanentDelete",{method:"POST",headers:H});
     if(!p.ok&&p.status!==404) throw new Error("effacement "+p.status); } }
 /* l'agence du poste, là où la famille est reçue (et pas le lieu de repos) */
 function agence(){ try{ return localStorage.getItem("pfb_agence")==="Forbach"?"Forbach":"Behren"; }catch(e){ return "Behren"; } }
 async function noter(plus,moins,ou){
   ou=ou||{mois:moisDe(new Date()),ag:agence()};
   if(blanc()) return ou;
   try{ await menage(); }catch(x){ console.warn("connus : ménage",x); }   // jamais bloquant ; retenté à la réponse suivante
   for(var essai=0;essai<4;essai++){
     var H={Authorization:"Bearer "+await jeton()}, m=moisDe(new Date()), L=await liste(H,DOS), f=L.filter(function(x){ return x.m===m; })[0];
     if(!f&&L.length) throw new Error("mois d'avant pas repris");   // jamais un fichier neuf qui oublierait les totaux d'avant
     var o=f?await contenu(H,DOS,m):{};
     if(!o) continue;
     var M=bon(o[ou.mois])?o[ou.mois]:(o[ou.mois]={}), A=bon(M[ou.ag])?M[ou.ag]:(M[ou.ag]={});
     if(plus) A[plus]=(+A[plus]||0)+1;
     if(moins) A[moins]=Math.max(0,(+A[moins]||0)-1);
     var w=await poser(H,DOS,m,o,f&&f.eTag);
     if(w.ok) return ou;
     if(w.status!==412&&w.status!==409) throw new Error("OneDrive "+w.status);
     await new Promise(function(k){ setTimeout(k,150+Math.random()*350); });
   }
   throw new Error("compteur occupé"); }
 function total(o,deb,fin){ var z=function(){ return {n:0,connu:0,conseil:0,net:0}; }, T=z(); T.ag={Behren:z(),Forbach:z()};
   Object.keys(o||{}).forEach(function(k){ var x=/^(\d{4})-(\d\d)$/.exec(k); if(!x) return; var d=new Date(+x[1],+x[2]-1,1); if(d<deb||d>=fin) return;
     Object.keys(T.ag).forEach(function(a){ CHOIX.forEach(function(c){ var n=+((o[k]||{})[a]||{})[c[0]]||0; T[c[0]]+=n; T.n+=n; T.ag[a][c[0]]+=n; T.ag[a].n+=n; }); }); });
   return T; }
 /* vérification sur le vrai OneDrive, chiffres fictifs, dans un dossier de test à part (le vrai compteur n'est jamais touché) */
 async function verifier(){ if(blanc()) throw new Error("exemple");
   var T="⚠️ SUPPRIMER - TEST – Comment les familles nous connaissent", H={Authorization:"Bearer "+await jeton()}, m=moisDe(new Date()), av=moisDe(new Date(),1), R=[], F={};
   F[av]={Behren:{connu:2,conseil:1,net:3}};
   var reste=await liste(H,T); for(var i=0;i<reste.length;i++) await fetch(ME+"items/"+encodeURIComponent(reste[i].id)+"/permanentDelete",{method:"POST",headers:H});
   var a=await poser(H,T,av,{},null); R.push(["Fichier fictif du mois dernier créé",a.ok]); if(!a.ok) return R;
   var j=await a.json(), b=await poser(H,T,av,F,j.eTag); R.push(["2e version écrite (il y a donc un historique)",b.ok]);
   try{ await menage(T); R.push(["Effacement accepté par Microsoft",true]); }catch(e){ R.push(["Effacement accepté par Microsoft ("+e.message+")",false]); }
   var L=await liste(H,T), n=await contenu(H,T,m); R.push(["Totaux repris dans le nouveau mois",!!n&&JSON.stringify(n)===JSON.stringify(F)]);
   R.push(["Ancien fichier disparu",!L.some(function(f){ return f.m===av; })]);
   var g=await fetch(ME+"items/"+encodeURIComponent(j.id)+"/versions",{headers:H,cache:"no-store"}); R.push(["Son historique ne s'ouvre plus",g.status===404||g.status===410]);
   R.push(["Corbeille du OneDrive : aucun « "+av+".json »",null]);
   for(i=0;i<L.length;i++) await fetch(ME+"items/"+encodeURIComponent(L[i].id)+"/permanentDelete",{method:"POST",headers:H});
   var d=await fetch(url(T)+"?$select=id",{headers:H}); if(d.ok) await fetch(ME+"items/"+encodeURIComponent((await d.json()).id)+"/permanentDelete",{method:"POST",headers:H});
   return R; }
 window.PFCONNUS={CHOIX:CHOIX,ouvert:function(){ return OUVERT||blanc(); },noter:noter,menage:menage,verifier:verifier,lire:lire,total:total};
 /* accueil : <script src="lib/connus.js" data-menage> ; en silence, une fois par mois et par poste, bien après l'ouverture */
 if(OUVERT&&document.currentScript&&document.currentScript.hasAttribute("data-menage")&&!blanc()) setTimeout(function(){
   try{ if(localStorage.getItem("pfb_connus_menage")===moisDe(new Date())) return; }catch(e){}
   menage().then(function(){ try{ localStorage.setItem("pfb_connus_menage",moisDe(new Date())); }catch(e){} }).catch(function(e){ console.warn("connus : ménage",e); }); },12000);
})();
