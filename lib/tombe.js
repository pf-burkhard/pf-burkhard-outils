/* 21/12/2026 (l'agence : « reconfirmer à la famille que c'est bien la tombe là, avec la photo là, l'emplacement là » ;
   « que l'appli, à chaque chose qu'elle fait, reprenne toutes les connaissances ») : LA PHOTO DE LA TOMBE, gardée une fois.
   Rangée dans le dossier du défunt : OneDrive contact@ › 11 - APPLI BURKHARD › Défunts › NOM Prénom › Tombe.jpg
   (même dossier que Photo.jpg, lib/photo-defunt.js ; nom du dossier par lib/dossier-defunt.js).
   Prise dans le bon Keskastel ou dans l'Info de dossier (étape Inhumation), reprise ensuite dans le bon Keskastel,
   l'Info de dossier et le récap envoyé à la famille. RGPD : rien ne sort du Microsoft 365 de l'agence ; aucun nom dans ce code.
   ?demo : rien n'est lu ni écrit. ?test : le fichier est marqué « ⚠️ SUPPRIMER - TEST – ».
   API : window.PFTOMBE = { ranger(nom, blob) → Promise<bool>, blob(nom) → Promise<Blob|null> } */
(function(){
 "use strict";
 if(window.PFTOMBE) return;
 var Q=new URLSearchParams(location.search);
 function demo(){ try{ return Q.has("demo")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return Q.has("demo"); } }
 function test(){ return Q.has("test"); }
 var CIV=/^(m\.?|mme|mlle|monsieur|madame|mr)$/i;
 function propre(s){ return String(s||"").replace(/[\\/:*?"<>|#%]/g," ").replace(/\s+/g," ").trim(); }
 function dossier(n){ if(window.PFDOSSIER) return PFDOSSIER.dossier(n);
   var w=String(n||"").split(/\s+/).filter(function(x){ return x&&!CIV.test(x); }), N=w.filter(function(x){ return x===x.toUpperCase()&&/\p{Lu}/u.test(x); }), P=w.filter(function(x){ return N.indexOf(x)<0; });
   return "11 - APPLI BURKHARD/Défunts/"+propre(N.join(" ")+" "+P.join(" ")); }
 function chemin(n){ return (dossier(n)+"/"+(test()?"⚠️ SUPPRIMER - TEST – ":"")+"Tombe.jpg").split("/").map(encodeURIComponent).join("/"); }
 var G="https://graph.microsoft.com/v1.0/me/drive/root:/";
 var appP=null;
 function dejaCo(){ try{ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; }catch(e){} return false; }
 function msalPret(){ if(window.msal) return Promise.resolve();
   return new Promise(function(ok,ko){ var s=document.querySelector('script[src*="msal-browser"]');
     if(!s){ s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; document.head.appendChild(s); }
     var n=0, iv=setInterval(function(){ n++; if(window.msal){ clearInterval(iv); ok(); } else if(n>80){ clearInterval(iv); ko(new Error("msal")); } },100); }); }
 function app(){ if(appP) return appP;
   appP=msalPret().then(async function(){
     var redir=/\.github\.io$/.test(location.hostname)?location.origin+"/pf-burkhard-outils/necro/":location.origin+location.pathname;
     var a=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:redir},cache:{cacheLocation:"localStorage"}});
     if(a.initialize) await a.initialize(); return a; });
   appP.catch(function(){ appP=null; }); return appP; }
 async function jeton(){ if(demo()) throw new Error("demo"); if(!dejaCo()) throw new Error("pas connecté");
   var a=await app(), c=a.getAllAccounts(); if(!c.length) throw new Error("pas connecté");
   var acc=c.find(function(x){ return /^contact@/i.test(x.username||""); })||c[0];
   return (await a.acquireTokenSilent({scopes:["Files.ReadWrite"],account:acc})).accessToken; }
 function reduite(blob,max){ return new Promise(function(ok){ var u=URL.createObjectURL(blob), im=new Image();
   im.onload=function(){ var r=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(im.naturalWidth*r); c.height=Math.round(im.naturalHeight*r);
     var x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); c.toBlob(function(b){ ok(b||blob); },"image/jpeg",0.85); };
   im.onerror=function(){ URL.revokeObjectURL(u); ok(blob); }; im.src=u; }); }
 var CACHE={};
 async function ranger(nom,b){ if(!nom||!b||demo()) return false; var t=await jeton(), petite=await reduite(b,1400);
   var r=await fetch(G+chemin(nom)+":/content?@microsoft.graph.conflictBehavior=replace",{method:"PUT",headers:{Authorization:"Bearer "+t,"Content-Type":"image/jpeg"},body:petite});
   if(!r.ok) throw new Error("OneDrive "+r.status); CACHE[dossier(nom)]=petite; return true; }
 async function blob(nom){ if(!nom||demo()) return null; var k=dossier(nom); if(CACHE[k]!==undefined) return CACHE[k];
   try{ var t=await jeton(), r=await fetch(G+chemin(nom)+":/content",{headers:{Authorization:"Bearer "+t}}); CACHE[k]=r.ok?await r.blob():null; }catch(e){ return null; }
   return CACHE[k]; }
 window.PFTOMBE={ranger:ranger,blob:blob};
})();
