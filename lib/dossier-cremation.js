/* 29/12/2026 (l'agence : « quand il y a une crémation, il faut préparer le dossier crémation, il y a des papiers à mettre ») : LE DOSSIER DE CRÉMATION.
   Pas d'écran en plus : UNE étape dans le chemin du défunt (lib/etapes.js), et la fenêtre « Envoyer des papiers » (lib/papiers-envoi.js) déjà réglée pour
   le crématorium : ce qui est dans son dossier est coché, ce qui manque est dit, « Imprimer » sort tout d'un coup, « Envoyer » prépare le mail. Rien ne bloque.

   Les papiers, d'après ce que l'agence envoie déjà et les textes (relu le 29/12/2026) :
     Saint-Avold   les deux accords de la mairie : fermeture du cercueil (CGCT, R. 2213-17) et crémation (R. 2213-34), et la demande de crémation signée
     Sarrebruck    les mêmes, plus le pouvoir et l'acte de décès (international) ; jamais la déclaration de décès
   Le bon a déjà son étape, le laissez-passer aussi (lib/laissez-passer.js). La liste exacte des crématoriums n'a pas été confirmée par écrit : la fenêtre le dit.
   Le certificat de décès n'est jamais coché ni réclamé ici : sa partie médicale est confidentielle.

   PFCREMA.pieces(sar)            les papiers : n = à l'écran, t = le nom du scan, k = l'accord de la mairie
   PFCREMA.etape(o)               l'étape, pour pose() de lib/etapes.js
   PFCREMA.mail(x)                {objet, html} ; liste(titres, dit) : les papiers du mail
   PFCREMA.a(titre, t)            ce scan contient-il ce papier ? (« Pouvoir + Demande de crémation »)
   PFCREMA.unSeulPdf(liste)       plusieurs papiers (PDF ou photos) en un seul PDF à imprimer  (PFSCANS et pdf.js, déjà dans le site) */
(function(){
 "use strict";
 if(typeof window==="undefined"||window.PFCREMA&&window.PFCREMA.pieces) return;
 var ICI=(function(){ try{ return document.currentScript.src; }catch(e){ return ""; } })();
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9+]+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var MAIRIE="Autorisation de la mairie", ADR={sta:"saint-avold@crematoriums.fr",sar:"krematorium-saarbruecken@feuerbestattung-saar.de"};   /* les adresses publiques, déjà celles des bons (formulaires.html) */

 function pieces(sar){ var L=[{n:"Fermeture du cercueil",t:MAIRIE,k:"fermeture du cercueil"},{n:"Autorisation de crémation",t:MAIRIE,k:"crémation"}];
  if(sar) L.push({n:"Acte de décès",t:"Acte de décès",k:"acte de décès"},{n:"Pouvoir",t:"Pouvoir"});
  return L.concat({n:"Demande de crémation signée",t:"Demande de crémation"}); }
 function adresse(crema){ return /avold/i.test(S(crema))?ADR.sta:/sarre?br|saarbr/i.test(S(crema))?ADR.sar:""; }
 function a(titre,t){ var v=norm(t); return norm(titre).split(/\s*\+\s*/).some(function(x){ return x===v||x.indexOf(v+" ")===0&&/^\d+$/.test(x.slice(v.length+1)); }); }
 var combien=function(D,t){ return (D||[]).filter(function(x){ return a(x,t); }).length; };

 /* o = {sar, bon, recu:[la mairie], docs:[titres rangés] ou null (pas lu), trace, dit(trace), quand, veille, s} */
 function etape(o){ var P=[{n:"Bon du crématorium",ok:!!o.bon}].concat(pieces(o.sar).map(function(p){ var deux=p.t===MAIRIE&&combien(o.docs,MAIRIE)>=2;
    return {n:p.n,ok:!!p.k&&o.recu.indexOf(p.k)>=0||deux||p.t!==MAIRIE&&combien(o.docs,p.t)>0}; }));
  if(o.docs) P.forEach(function(p){ p.man=!p.ok; });   /* pas encore lu : on ne dit jamais « il manque » */
  if(o.trace) return {st:"fait",mot:o.dit(o.trace),b:null,go:null};
  var accords=P[1].ok&&(o.sar||P[2].ok), tot=!accords&&!o.veille;
  /* 29/12/2026 (l'agence : « on le prépare en papier ; juste demander une validation, soit en papier, soit par mail ») : un toucher suffit, la liste n'est qu'une aide */
  return {t:"Le dossier de crémation est prêt ?",s:o.s||"",pieces:P,urg:0,st:tot?"jour":"dispo",mot:tot?"Quand la mairie a répondu":"",
   b:{l:"Oui, en papier",a:"obs",q:"dcr"},alt:[{l:"Envoyer par mail",a:"dcr"},{l:"Pas encore",a:"plus"}]}; }

 /* dans le mail : un papier par ligne, même quand un scan en contient deux ou que la mairie en a rendu deux */
 function liste(P,dit){ var U=[], n={}; P.forEach(function(p){ S(p).split(/\s*\+\s*/).forEach(function(t){ if(!t) return; if(!n[t]) U.push(t); n[t]=(n[t]||0)+1; }); });
  return "<ul>"+(U.length?U:["…"]).map(function(t){ var d=t==="…"?t:t===MAIRIE&&n[t]>1?"les "+n[t]+" autorisations de la mairie":dit(t).replace(/^« (.*) »$/,"$1"); return "<li><b>"+esc(d.charAt(0).toUpperCase()+d.slice(1))+"</b></li>"; }).join("")+"</ul>"; }

 function mail(x){ return {objet:"Dossier de crémation – "+S(x.defunt||x.qui),
  html:"<p>Bonjour,</p><p>Ci-joint le dossier pour la crémation de <b>"+esc(x.qui)+"</b>"+(x.quand?", prévue <b>"+esc(x.quand)+"</b>":"")+" :</p>"+x.liste+"<p>S'il vous manque une pièce, dites-le-nous.</p>"}; }

 var pdfjs=null;
 async function libs(){ if(!pdfjs){ pdfjs=await import(new URL("pdfjs/pdf.min.mjs",ICI).href); pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs/pdf.worker.min.mjs",ICI).href; } return pdfjs; }
 async function unSeulPdf(L){ var J=[];
  for(var i=0;i<L.length;i++){ if(!PFSCANS.estPdf(L[i])){ J.push(L[i]); continue; }
   var doc=await (await libs()).getDocument({data:L[i].slice(0),isEvalSupported:false}).promise;
   for(var p=1;p<=doc.numPages;p++){ var pg=await doc.getPage(p), v=pg.getViewport({scale:1}), v2=pg.getViewport({scale:1654/Math.min(v.width,v.height)}), c=document.createElement("canvas");
    c.width=Math.round(v2.width); c.height=Math.round(v2.height); await pg.render({canvasContext:c.getContext("2d"),viewport:v2}).promise;
    var b=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.88); }); J.push(new Uint8Array(await b.arrayBuffer())); c.width=c.height=0; }
   await doc.destroy(); }
  return PFSCANS.enPdf(J); }

 window.PFCREMA=Object.assign(window.PFCREMA||{},{pieces:pieces,adresse:adresse,a:a,etape:etape,mail:mail,liste:liste,unSeulPdf:unSeulPdf,MAIRIE:MAIRIE});   // 29/12 : lib/crema-trajet.js partage ce nom, les deux s'ajoutent
})();
