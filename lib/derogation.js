/* lib/derogation.js — 29/12/2026 (l'agence : « faire un mail direct à la préfecture via l'application quand on dépasse le délai légal ») :
   LA DÉROGATION AU DÉLAI DE 14 JOURS. Aucun écran en plus : l'étape du délai (lib/regles.js, lib/etapes.js) ouvre la fenêtre
   « Envoyer des papiers » (lib/papiers-envoi.js), déjà réglée. Une personne écrit la raison, relit et envoie : jamais rien tout seul.

   Les textes, relus le 29/12/2026 :
     crémation    préfet du département du décès OU de la crémation    CGCT, R. 2213-35 (version du 26/11/2026)
     inhumation   préfet du département du cimetière                   CGCT, R. 2213-33 (version du 26/11/2026)
   Les papiers et les mentions sont ceux que la préfecture de la Moselle a demandés à l'agence en 2024 : une demande datée et signée, le certificat
   et l'acte de décès, la fermeture du cercueil, l'accord d'inhumation ou de crémation, et l'accord du procureur s'il y en a eu un.
   Elle rappelle quand la raison manque : ici, elle est obligatoire. La raison reste dans le mail, elle ne va pas au Journal.
   Ce n'est PAS la même adresse que le laissez-passer (sous-préfecture) : « cas=delai » au Journal les sépare. Aucune adresse dans le code
   (dépôt public) : tapée une fois, le Journal la garde. Un cimetière d'ailleurs a sa préfecture : là, rien n'est proposé, et rien n'est retenu (« hors=1 »).

     PFDEROG.pieces({crem, procureur})   → les papiers, comme PFPASSE.pieces
     PFDEROG.mail(x) → {objet, html}     x = {qui, civ, decesTxt, crem, quand, lieu, limite, depart:{k, le}, raison, hab, liste}
     PFDEROG.adresse(lignes du Journal)  → la dernière adresse qui a servi pour une dérogation
     PFDEROG.lignes(x)                   → ce qui s'imprime ; PFDEROG.feuille(x) → la demande à signer, en PDF */
(function(){
"use strict";
if(typeof window==="undefined"||window.PFDEROG) return;
var S=function(v){ return String(v==null?"":v).replace(/[^\S\n]+/g," ").trim(); };
var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
var DEMANDE="Demande de dérogation", MAIRIE="Autorisation de la mairie", PROC="Autorisation du procureur";
/* habilitation funéraire de chaque agence (arrêtés publics de la préfecture) : à changer ici quand elle est renouvelée */
var HAB={Behren:"26-57-0057",Forbach:"26-57-0058"};
var ne=function(x){ return x.civ==="Madame"?"décédée":x.civ==="Monsieur"?"décédé":"décédé(e)"; };
var acte=function(x){ return x.crem?"crémation":"inhumation"; };

function pieces(o){ var L=[{n:"La demande signée",t:DEMANDE},{n:"Certificat de décès",t:"Certificat de décès"},{n:"Acte de décès",t:"Acte de décès"},{n:"Fermeture du cercueil et "+(o.crem?"crémation":"inhumation"),t:MAIRIE,plusieurs:1}];
 if(o.procureur) L.push({n:"Accord du procureur",t:PROC}); return L; }

function mail(x){ var a=acte(x), d=x.depart||{};
 var L=[(x.crem?"Crémation":"Inhumation")+" prévue : "+(x.quand?"<b>"+esc(x.quand)+"</b>":"la date n'est pas encore fixée")+(x.lieu?", "+esc(x.lieu):""),
  x.limite?"Dernier jour du délai : <b>"+esc(x.limite)+"</b>":"",d.le?(d.k==="procureur"?"Accord du procureur : ":"Arrivée en France : ")+"<b>"+esc(d.le)+"</b>":""].filter(Boolean);
 return {objet:"Demande de dérogation au délai "+(x.crem?"de crémation":"d'inhumation"),
  html:"<p>Bonjour,</p><p>Pourriez-vous nous accorder une dérogation au délai de 14 jours pour "+(x.crem?"la ":"l'")+a+" de <b>"+esc(x.qui)+"</b>"+(x.decesTxt?", "+ne(x)+" le "+esc(x.decesTxt):"")+" ?</p><p>"+L.join("<br>")+"</p>"
   +"<p>La raison : "+(S(x.raison)?esc(x.raison).replace(/\n+/g,"<br>"):"<b>…</b>")+"</p><p>La famille nous a confié cette demande"+(x.hab?" (habilitation n° "+esc(x.hab)+")":"")+". Ci-joint :</p>"+x.liste+"<p>S'il vous manque une pièce, dites-le-nous.</p>"}; }

/* dans le mail : deux accords de la mairie portent le même nom de papier, on dit lesquels, une seule fois */
function dits(P,crem,dit){ var n=P.filter(function(p){ return p===MAIRIE; }).length; return P.filter(function(p,i){ return P.indexOf(p)===i; }).map(function(p){ return p===MAIRIE&&n>1?"les autorisations de la mairie (fermeture du cercueil et "+(crem?"crémation":"inhumation")+")":dit(p); }); }

function adresse(J){ var m=function(f,c){ var r=new RegExp("(?:^|;)"+c+"=([^;]*)").exec(S(f.Motif)); return r?S(r[1]):""; };
 var L=(J||[]).filter(function(f){ return m(f,"pour")==="prefecture"&&m(f,"cas")==="delai"&&!m(f,"hors")&&m(f,"a"); }).sort(function(a,b){ return String(b.Quand).localeCompare(String(a.Quand)); }); return L[0]?m(L[0],"a"):""; }

/* les mentions du formulaire de la préfecture, dans le même ordre ; « » = à remplir à la main */
function lignes(x){ var a=acte(x), A=a.charAt(0).toUpperCase()+a.slice(1);
 return [["Je soussigné(e)",""],["Représentant l'entreprise","Pompes Funèbres BURKHARD"],["Habilitée sous le numéro",x.hab],["Mandaté(e) par","la famille"],["Demande une dérogation pour","une "+a],
  ["Nom et prénom du défunt",x.qui],["Décès le",x.decesTxt],["À",""],[A+" le",x.quand],["Lieu",x.lieu],["Dernier jour du délai de 14 jours",x.limite]]
  .concat(x.depart&&x.depart.le?[[x.depart.k==="procureur"?"Accord du procureur le":"Arrivée en France le",x.depart.le]]:[]); }

/* une page A4, noir sur blanc, dessinée dans l'appareil puis mise en PDF (lib/scans-source.js) */
async function feuille(x){ var c=document.createElement("canvas"), W=1654, H=2339, G=150, D=W-150; c.width=W; c.height=H; var k=c.getContext("2d"), y=190;
 k.fillStyle="#fff"; k.fillRect(0,0,W,H); k.fillStyle="#000"; k.strokeStyle="#000"; k.lineWidth=2; k.textBaseline="alphabetic";
 var police=function(t,g){ k.font=(g?"700 ":"400 ")+t+"px Arial, Helvetica, sans-serif"; };
 var couper=function(t,l){ var R=[]; S(t).split("\n").forEach(function(p){ var a=""; p.split(" ").forEach(function(m){ var b=a?a+" "+m:m; if(k.measureText(b).width>l&&a){ R.push(a); a=m; } else a=b; }); R.push(a); }); return R; };
 var trait=function(a,b,h){ k.save(); k.setLineDash([3,7]); k.beginPath(); k.moveTo(a,h); k.lineTo(b,h); k.stroke(); k.restore(); };
 police(50,1); k.fillText("Demande de dérogation aux délais",G,y); y+=62; k.fillText("d'inhumation et de crémation",G,y); y+=56;
 police(29); k.fillText("Code général des collectivités territoriales, article "+(x.crem?"R. 2213-35":"R. 2213-33"),G,y); y+=100;
 lignes(x).forEach(function(l){ police(37); k.fillText(l[0]+" :",G,y); var x0=G+k.measureText(l[0]+" : ").width+8;
  if(S(l[1])){ police(39,1); couper(l[1],D-x0).forEach(function(t,i){ if(i) y+=52; k.fillText(t,x0,y); }); } else trait(x0,D,y+6); y+=90; });
 y+=14; police(37); k.fillText("Motifs invoqués :",G,y); y+=64; police(37,1);
 /* une raison très longue rétrécit : la place de la signature reste */
 var t=37, R=couper(x.raison,D-G), bas=H-430; while(R.length*(t*1.42)>bas-y&&t>16){ t-=1; police(t,1); R=couper(x.raison,D-G); }
 if(S(x.raison)) R.forEach(function(r){ k.fillText(r,G,y); y+=t*1.42; }); else for(var i=0;i<4;i++){ trait(G,D,y+6); y+=62; }
 y=H-340; police(37); k.fillText("Fait à :",G,y); trait(G+130,G+620,y+6); k.fillText("Le :",G+680,y); trait(G+755,D,y+6); y+=80; k.fillText("Signature et cachet :",G,y);
 var b=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.92); }); return PFSCANS.enPdf([new Uint8Array(await b.arrayBuffer())]); }

window.PFDEROG={pieces:pieces,mail:mail,adresse:adresse,lignes:lignes,dits:dits,feuille:feuille,HAB:HAB,DEMANDE:DEMANDE,MAIRIE:MAIRIE};
})();
