/* 29/12/2026 (l'agence) : « Fond neutre » derrière la photo de l'avis de décès. La photo RESTE SUR LE POSTE (lib/detourage/moteur.js).
   Couleur unie seulement, jamais de décor ; le visage, les cheveux et les vêtements ne sont pas retouchés ; la photo déposée n'est jamais modifiée.
   La photo au fond neutre n'est ni rangée ni gardée : elle est refaite à partir de l'original, à chaque ouverture.
   PFFOND.faire(adresse de la photo) → Promise de l'adresse de la photo au fond neutre ; refusée si la personne ne se détache pas du fond
   PFFOND.pret(adresse) : son adresse si elle est déjà faite, sinon ""     PFFOND.chauffer() : prépare le moteur pendant que la personne répond
   Se sert de loadImg de necro/index.html. */
(function(){
 "use strict";
 if(window.PFFOND) return;
 var BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,""), FOND=[236,231,222], GRAND=1600;   /* FOND : le beige très clair de l'affiche */
 var W=null, num=0, attente={}, fait={k:"",u:""}, cours={k:"",p:null};
 function moteur(){ if(W) return W; W=new Worker(BASE+"detourage/moteur.js");
  W.onmessage=function(e){ var a=attente[e.data.n]; if(!a) return; delete attente[e.data.n]; clearTimeout(a.t); e.data.erreur?a.ko(new Error(e.data.erreur)):a.ok(e.data); };
  W.onerror=function(e){ e.preventDefault&&e.preventDefault(); arreter(new Error("moteur du fond neutre : "+(e.message||"absent"))); }; return W; }
 function arreter(x){ if(W) W.terminate(); W=null; var A=attente; attente={}; Object.keys(A).forEach(function(n){ clearTimeout(A[n].t); A[n].ko(x); }); }
 function demander(q,port){ return new Promise(function(ok,ko){ var n=++num; q.n=n; attente[n]={ok:ok,ko:ko,t:setTimeout(function(){ arreter(new Error("fond neutre trop long")); },90000)}; moteur().postMessage(q,port||[]); }); }
 function pixels(i,L,H){ var c=document.createElement("canvas"); c.width=L; c.height=H; var x=c.getContext("2d",{willReadFrequently:true}); x.imageSmoothingQuality="high"; x.drawImage(i,0,0,L,H); return {c:c,x:x,d:x.getImageData(0,0,L,H)}; }
 async function calcul(adr){ var i=await loadImg("ph:"+adr,adr); if(!i) throw new Error("photo illisible");
  var L0=i.naturalWidth, H0=i.naturalHeight, k=Math.min(1,GRAND/Math.max(L0,H0)), L=Math.round(L0*k), H=Math.round(H0*k), p=512/Math.min(L0,H0), cote=function(v){ return Math.min(1024,Math.max(32,Math.round(v*p/32)*32)); };
  var g=pixels(i,L,H), s=pixels(i,cote(L0),cote(H0)), r=await demander({petit:s.d.data,l:s.c.width,h:s.c.height,grand:g.d.data,L:L,H:H,fond:FOND},[s.d.data.buffer,g.d.data.buffer]);
  if(!(r.part>.04&&r.part<.97)) throw new Error("personne pas trouvée");
  g.x.putImageData(new ImageData(r.grand,L,H),0,0); var b=await new Promise(function(ok){ g.c.toBlob(ok,"image/jpeg",.94); }); if(!b) throw new Error("image vide"); return URL.createObjectURL(b); }
 function pret(adr){ return adr&&fait.k===adr?fait.u:""; }
 function faire(adr){ if(pret(adr)) return Promise.resolve(fait.u); if(cours.k===adr&&cours.p) return cours.p;
  var p=calcul(adr).then(function(u){ if(cours.p===p) cours={k:"",p:null}; if(fait.u) URL.revokeObjectURL(fait.u); fait={k:adr,u:u}; return u; },function(x){ if(cours.p===p) cours={k:"",p:null}; throw x; }); cours={k:adr,p:p}; return p; }
 window.PFFOND={faire:faire,pret:pret,chauffer:function(){ demander({chauffer:1}).catch(function(){}); }};
})();
