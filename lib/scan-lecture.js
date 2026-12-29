/* lib/scan-lecture.js — 22/12/2026 (l'agence, carte « Oui, en essai » 8 h 11) : lire un scan pour savoir À QUI il est et CE QU'IL CONTIENT.
   - Tout se fait dans l'appareil (tesseract.js rangé dans lib/tesseract, français) : aucun service extérieur, rien ne sort.
   - Sûr sur nos demandes tapées (nom + titre). L'écriture à la main se lit mal : une page pas reconnue est dite « pas lue », jamais devinée.
   - Le résultat est une AIDE : il prévient (« pas vu », « autre défunt »), il ne bloque et ne range rien tout seul.
   API : window.PFLECTURE
     .comprendre(textes, defunts)  → {n, pages:[{papier,noms,qui}], papiers:[…], nonLues:[n° de page], qui:{prenom,nom}|null, tape (le nom était tapé : sûr), autre:{prenom,nom}|null, alertes:[…]}
     .lire(cle, octets, defunts)   → la même chose, à partir du fichier (PDF ou image) ; texte gardé en mémoire de la page seulement
     .dejaLu(cle) · .garder(cles)  → résultat gardé sur ce poste (papiers + nom, jamais le texte), effacé dès que le scan est rangé
     .oublier(debut) → retire ces clés de la mémoire et du poste · .fermer() → arrête le lecteur et rend la mémoire (accueil, 23/12)
     .attendus(demandes, {avm, pf}) · .selonCas(demandes, {avm, pf}) · .demandes(texte) → les papiers à joindre ; ceux qui dépendent du cas ; ceux que la mairie réclame dans sa réponse */
(function(){
"use strict";
if(window.PFLECTURE) return;
var ICI=(document.currentScript&&document.currentScript.src)||location.href;
var maj=function(s){ return String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[’`´]/g,"'"); };
var mots=function(s){ return maj(s).split(/[^A-Z]+/).filter(function(x){ return x.length>1; }); };

/* ---------- les papiers : le TITRE de la page décide (la 1re ligne qui en est un), jamais un mot perdu dans le texte ---------- */
var PAPIERS=[
 ["Demande de fermeture du cercueil",/DEMANDE.{0,6}AUTORISATION DE F[A-Z]{3,5}TURE\b/],   /* « FERMFTURE » : une lettre mal lue */
 ["Demande pour l'urne",/^(?!.*CREMATION)\W*DEMANDE.{0,40}(\bURNE|CINERAIRE)/],   /* 29/12/2026 : inhumation, dépôt ou scellement d'une urne */
 ["Demande d'inhumation",/DEMANDE.{0,6}AUTORISATION D.{0,2}INHUM/],
 ["Demande de crémation",/DEMANDE.{0,6}AUTORISATION DE CREMATION/],
 ["Réservation du crématorium",/RESERVATION DE CREMATION/],
 ["Attestation de retrait de pile",/ATTESTATION.{0,40}(\bPILE|PACEMAKER|STIMULATEUR|PROTHESE)/],
 ["Attestation de présence",/ATTESTATION.{0,12}PRESENCE/],
 ["Déclaration de transport",/DECLARATION.{0,20}TRANSPORT(?!.{0,12}APRES)/],   /* avant mise en bière */
 ["Déclaration de décès",/DECLARATION DE DECES/],
 ["Pouvoir",/BON POUR POUVOIR|^\W*POUVOIR\W*$/],
 ["Certificat de crémation",/CERTIFICAT DE CREMATION|ATTESTATION DE CREMATION/],
 ["Certificat de décès",/CERTIFICAT DE DECES|VOLET ADMINISTRATIF|OBSTACLE MEDICO/],
 ["Livret de famille",/LIVRET DE FAMILLE|(EXTRAIT|COPIE).{0,20}ACTE DE (MARIAGE|NAISSANCE)|ACTE DE MARIAGE N/],
 ["Acte de décès",/ACTE DE DECES|^\W*DECES N/],
 ["Pièce d'identité",/CARTE NATIONALE|PASSEPORT|TITRE DE SEJOUR|REPUBLIQUE FRANCAISE.{0,10}IDENTITE/],
 ["Fiche bijoux",/FICHE BIJOUX/],
 ["Pointage",/POINTAGE D.{0,2}HEURES/],
 ["Devis",/^\W*DEVIS\b/],["Facture",/^\W*FACTURE\b/]];
/* un scan « pour la mairie » contient au moins un de ceux-là */
var MAIRIE=["Demande de fermeture du cercueil","Demande d'inhumation","Demande de crémation","Demande pour l'urne","Attestation de présence","Déclaration de transport","Déclaration de décès","Certificat de décès"];
function papier(t){ var L=String(t||"").split("\n"); for(var i=0;i<L.length;i++){ var l=maj(L[i]).trim(); if(l.length<5||l.length>110) continue;
    var s=/^DEMANDE/.test(l)&&L[i+1]?l+" "+maj(L[i+1]).trim():"";   /* titre coupé sur deux lignes */
    for(var j=0;j<PAPIERS.length;j++) if(PAPIERS[j][1].test(l)||(s&&PAPIERS[j][1].test(s))) return PAPIERS[j][0]; }
  /* 24/12 : la réponse de la mairie. Seulement si le mot « demande » n'est nulle part : sinon c'est NOTRE demande, mal lue */
  if(!/DEMANDE/.test(maj(t))&&L.some(function(l){ return /^\W*(AUTORISATION D|PERMIS D.{0,2}INHUM)/.test(maj(l).trim()); })) return "Autorisation de la mairie"; return ""; }

/* ---------- les noms ---------- */
/* nos demandes tapées : « Mme NOM Prénom » seul sur sa ligne (jamais la ligne « Je soussigné », qui est la famille) */
function nomsTapes(t){ var out=[]; String(t||"").split("\n").forEach(function(l){ if(/soussign/i.test(l)) return;
    var m=/^\W{0,3}(M\.?|Mme|Mlle|Monsieur|Madame|Mademoiselle)\s+((?:[A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ'’\-]+\s+)+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ][\wÀ-ÿ\-]*)/.exec(l.trim());
    if(m) out.push({nom:m[2].trim().replace(/\s+/g," "),prenom:m[3]}); }); return out; }
function ecart(a,b,max){ if(Math.abs(a.length-b.length)>max) return max+1; var p=[],i,j; for(j=0;j<=b.length;j++) p[j]=j;
  for(i=1;i<=a.length;i++){ var h=p[0]; p[0]=i; for(j=1;j<=b.length;j++){ var x=p[j]; p[j]=Math.min(p[j]+1,p[j-1]+1,h+(a[i-1]===b[j-1]?0:1)); h=x; } } return p[b.length]; }
/* un mot du nom retrouvé dans la page : une lettre fausse admise à partir de 6 lettres, deux à partir de 9 */
function vu(m,M){ var tol=m.length>=9?2:m.length>=6?1:0; return M.some(function(x){ return x===m||(tol&&ecart(x,m,tol)<=tol); }); }
var memeMot=function(a,b){ var A=mots(a),B=mots(b); return A.length&&B.length&&A.some(function(x){ return vu(x,B); }); };
function meme(a,b){ return memeMot(a.nom,b.nom)&&memeMot(String(a.prenom).split(/[\s\-]/)[0],String(b.prenom).split(/[\s\-]/)[0]); }

/* 28/12/2026 : la partie médicale du certificat de décès (les causes) est secrète. Dès qu'on la reconnaît, on s'arrête : rien de lu n'est gardé, une personne regarde le papier.
   Le volet administratif, lui, parle du « volet médical » sans en montrer le contenu : ce mot seul ne suffit pas. */
var MEDICAL=/AFFECTIONS?\W{0,4}(?:\w{1,2}\W{0,3})?MORBIDE|PROCESSUS MORBIDE|CAUSES? (?:IMMEDIATE |INITIALE )?(?:DU|DE) (?:DECES|LA MORT)|CAUSE INITIALE/, medical=function(t){ return MEDICAL.test(maj(t).replace(/\s+/g," ")); };
var DIT_MED="Partie médicale visible sur ce scan : elle est confidentielle. Regardez le papier avant de le garder ou de l'envoyer.";
function comprendre(T,D){ if((T||[]).some(medical)) return {n:T.length,commune:"",pages:[],papiers:[],nonLues:T.map(function(t,i){ return i+1; }),qui:null,tape:false,autre:null,alertes:[DIT_MED],mairie:false,medical:true}; D=(D||[]).filter(function(d){ return d&&d.nom&&d.prenom; }); T=T||[];
  var pages=T.map(function(t){ var M=mots(t), P=papier(t), N=nomsTapes(t), q=null;
      if(N.length){ q=D.find(function(d){ return N.some(function(n){ return meme(n,d); }); })||N[0]; }
      else { var S=D.filter(function(d){ var a=mots(d.nom), p=mots(String(d.prenom).split(/[\s\-]/)[0]); return a.length&&p.length&&a.every(function(x){ return vu(x,M); })&&p.every(function(x){ return vu(x,M); }); }); if(S.length===1) q=S[0]; }
      return {papier:P,noms:N,qui:q?{prenom:q.prenom,nom:q.nom,o:D.indexOf(q)>=0?q:null}:null,tape:!!N.length}; });
  /* à qui est le scan : le nom le plus vu ; un nom tapé compte double. Un 2e nom tapé, différent = deux défunts mélangés. */
  var C=[]; pages.forEach(function(p){ if(!p.qui) return; var c=C.find(function(x){ return meme(x.q,p.qui); }); if(!c) C.push(c={q:p.qui,s:0,t:0}); c.s+=p.tape?2:1; if(p.tape) c.t++; if(!c.q.o&&p.qui.o) c.q=p.qui; });
  C.sort(function(a,b){ return b.s-a.s; });
  var papiers=[]; pages.forEach(function(p){ if(p.papier&&papiers.indexOf(p.papier)<0) papiers.push(p.papier); });
  var autre=C.slice(1).find(function(c){ return c.t; }), al=[];
  /* la profession du défunt vide sur la déclaration : la mairie la redemande (vu en décembre 2026) */
  T.forEach(function(t,i){ if(pages[i].papier!=="Déclaration de décès") return; var av=String(t).split(/filiation/i)[0]; if(/^\W*Profession\s*[:;.]?\s*$/im.test(av)) al.push("La profession n'est pas remplie sur la déclaration de décès."); });
  /* « À la mairie de … », « À Monsieur le Maire de … » : la commune, si elle est tapée */
  var co="", CO=T.map(function(t){ var m=/(?:la mairie|le maire) de ([A-ZÀ-Þ][A-ZÀ-Þ' \-]{2,40})\s*$/im.exec(String(t)); return m&&m[1]===m[1].toUpperCase()?m[1].trim():""; });
  T.forEach(function(t,i){ if(CO[i]&&(!co||pages[i].papier==="Déclaration de décès")) co=CO[i]; });
  return {n:T.length,commune:co,pages:pages,papiers:papiers,nonLues:pages.map(function(p,i){ return p.papier?0:i+1; }).filter(Boolean),qui:C[0]?C[0].q:null,tape:!!(C[0]&&C[0].t),autre:autre?autre.q:null,alertes:al,mairie:papiers.some(function(p){ return MAIRIE.indexOf(p)>=0; })}; }

/* ---------- ce qu'il faut joindre (relevé dans les réponses des mairies, décembre 2026 + CGCT) ---------- */
/* 29/12/2026 (audit des mails : ce que les mairies redemandent et que l'appli ne réclamait pas). Deux papiers ne servent que dans certains cas :
     Déclaration de transport   le corps a été transporté avant la mise en bière (CGCT, R. 2213-7 : déclarée avant le départ au maire du lieu de dépôt, celui qui autorise la fermeture)
     Attestation de présence    un proche est présent à la fermeture (L. 2213-14)
   x = {avm, pf} : « Oui », « Non » ou "" (pas dans l'Info de dossier). Oui = attendu ; Non = rien ; pas su = dit avec son « si », jamais « manque ». Rien ne bloque. */
var CAS=[["Déclaration de transport","avm","si transporté avant la mise en bière"],["Attestation de présence","pf","si la famille est là"]];
var cas=function(L,x,v){ return (L||[]).indexOf("fermeture du cercueil")<0?[]:CAS.filter(function(c){ return String(x&&x[c[1]]||"")===v; }); };
function selonCas(L,x){ return cas(L,x,"").map(function(c){ return {p:c[0],si:c[2]}; }); }
function attendus(L,x){ L=L||[]; var a=function(k){ return L.indexOf(k)>=0; }, R=[], add=function(x){ if(R.indexOf(x)<0) R.push(x); };
  if(a("acte de décès")){ add("Certificat de décès"); add("Déclaration de décès"); add("Pouvoir"); }
  if(a("fermeture du cercueil")){ add("Certificat de décès"); add("Demande de fermeture du cercueil"); }
  if(a("crémation")){ add("Certificat de décès"); add("Demande de crémation"); add("Pouvoir"); }
  /* 29/12/2026 (avis réglementaire) : chaque mairie reçoit seulement ce qu'il lui faut. Celle du cimetière : l'acte et l'autorisation déjà donnée, jamais le certificat de décès. */
  if(a("inhumation")){ add("Demande d'inhumation"); if(!a("fermeture du cercueil")){ if(!a("acte de décès")) add("Acte de décès"); add("Autorisation de la mairie"); } }
  if(a("urne")){ add("Demande pour l'urne"); add("Certificat de crémation"); add("Acte de décès"); }   /* CGCT, R. 2213-39 : l'autorisation du maire se demande, signée et datée */
  cas(L,x,"Oui").forEach(function(c){ add(c[0]); });
  return R; }
/* utiles seulement s'ils existent : joints s'ils sont rangés, jamais dits manquants */
function siRange(L,x){ return ((L||[]).indexOf("crémation")>=0?["Attestation de retrait de pile"]:[]).concat(selonCas(L,x).map(function(c){ return c.p; })); }
/* ce que la mairie réclame dans sa réponse, avec ses mots (« projet de décès » = notre déclaration) */
var MOTS=[["Certificat de décès",/certificat(?! de cr[ée]mation)/i],["Certificat de crémation",/certificat de cr[ée]mation/i],["Acte de décès",/acte de d[ée]c[èe]s/i],["Déclaration de décès",/projet de d[ée]c[èe]s|d[ée]claration de d[ée]c[èe]s/i],["Déclaration de transport",/d[ée]claration[^.]{0,30}transport|transport (?:de corps )?avant (?:la )?mise en bi/i],["Demande pour l'urne",/demande[^.]{0,40}\burne/i],["Pouvoir",/\bpouvoir\b(?!s)(?!\s+(?:vous|nous|le|la|les|\w+er\b))/i],["Livret de famille",/livret|acte de mariage/i],["Attestation de présence",/attestation(?!s? (?:de |d['’])(?:retrait|cr[ée]mation|pile|assurance))|pr[ée]sence de la famille/i],["Pièce d'identité",/pi[èe]ce d.identit|carte d.identit/i],["Demande de fermeture du cercueil",/demande[^.]{0,30}fermeture/i],["Demande de crémation",/demande[^.]{0,30}cr[ée]mation/i],["Demande d'inhumation",/demande[^.]{0,30}inhumation/i]];
/* « pour établir l'acte de décès » : l'acte est à eux, pas demandé */
function demandes(t){ t=String(t||"").replace(/(?:pour|[ée]tabl\w+|dresse\w*|r[ée]dige\w*|enregistre\w*|transcri\w+)\s+(?:l['’]|un )acte de d[ée]c[èe]s/gi," "); return MOTS.filter(function(m){ return m[1].test(t||""); }).map(function(m){ return m[0]; }); }
/* un fichier déjà rangé : son nom dit ce que c'est */
function duNom(n){ var k=maj(n), P=PAPIERS.map(function(p){ return p[0]; }); return P.filter(function(p){ return k.indexOf(maj(p))>=0; }); }
/* le mail demande une crémation, le scan contient une demande d'inhumation (ou l'inverse) */
function contraire(L,P){ L=L||[]; P=P||[]; var c=L.indexOf("crémation")>=0, i=L.indexOf("inhumation")>=0, pc=P.indexOf("Demande de crémation")>=0, pi=P.indexOf("Demande d'inhumation")>=0;
  if(c&&!i&&pi&&!pc) return "Le mail demande une crémation, mais le scan contient une demande d'inhumation.";
  if(i&&!c&&pc&&!pi) return "Le mail demande une inhumation, mais le scan contient une demande de crémation."; return ""; }

/* ---------- la lecture (tesseract + pdf.js du site) ---------- */
var W=null, file=Promise.resolve(), TX={}, pdfjs=null, MAX=15;
function script(u){ return new Promise(function(ok,ko){ var s=document.createElement("script"); s.src=u; s.onload=ok; s.onerror=function(){ ko(new Error("lecture indisponible")); }; document.head.appendChild(s); }); }
function ouvrier(){ if(!W){ W=(async function(){ if(!window.Tesseract) await script(new URL("tesseract/tesseract.min.js",ICI).href);
      return Tesseract.createWorker("fra",1,{workerPath:new URL("tesseract/worker.min.js",ICI).href,corePath:new URL("tesseract/tesseract-core-simd-lstm.wasm.js",ICI).href,langPath:new URL("tesseract",ICI).href,workerBlobURL:false,gzip:true}); })();
    W.catch(function(){ W=null; }); } return W; }
function tourner(c,deg){ var r=document.createElement("canvas"), d=deg===90||deg===270; r.width=d?c.height:c.width; r.height=d?c.width:c.height; var x=r.getContext("2d"); x.translate(r.width/2,r.height/2); x.rotate(deg*Math.PI/180); x.drawImage(c,-c.width/2,-c.height/2); return r; }
/* une page couchée : on la tourne jusqu'à reconnaître un titre */
async function page(c){ var w=await ouvrier(), D=[0,90,270], best={c:-1,t:""};
  for(var i=0;i<D.length;i++){ var d=(await w.recognize(D[i]?tourner(c,D[i]):c)).data; if(papier(d.text)) return d.text; if(d.confidence>best.c) best={c:d.confidence,t:d.text}; if(!i&&d.confidence>=75) break; }
  return best.t; }
async function toile(im,l){ var c=document.createElement("canvas"); c.width=l; c.height=Math.round(im.height*l/im.width); c.getContext("2d").drawImage(im,0,0,c.width,c.height); return c; }
async function textes(b,suite){ var T=[];
  if(window.PFSCANS&&!PFSCANS.estPdf(b)){ T.push(await page(await toile(await PFSCANS.enImage(b),1240))); return T; }
  if(!pdfjs){ pdfjs=await import(new URL("pdfjs/pdf.min.mjs",ICI).href); pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs/pdf.worker.min.mjs",ICI).href; }
  var doc=await pdfjs.getDocument({data:b.slice(0),isEvalSupported:false}).promise, n=Math.min(doc.numPages,MAX);
  for(var p=1;p<=n;p++){ if(suite) suite(p,n); var pg=await doc.getPage(p), v1=pg.getViewport({scale:1}), v=pg.getViewport({scale:(v1.width>v1.height?1754:1240)/v1.width}), c=document.createElement("canvas"); c.width=Math.round(v.width); c.height=Math.round(v.height);
    await pg.render({canvasContext:c.getContext("2d"),viewport:v}).promise; var t=await page(c); T.push(t); if(medical(t)) break;
    if(p===1&&/^(Pointage|Fiche bijoux|Facture|Devis)$/.test(papier(t))) break; }   /* pas pour la mairie : inutile de lire la suite */
  try{ doc.destroy(); }catch(e){} return T; }
var KL="burkhard-scans-lus", lusL=function(){ try{ return JSON.parse(localStorage.getItem(KL)||"{}"); }catch(e){ return {}; } }, ecrL=function(o){ try{ localStorage.setItem(KL,JSON.stringify(o)); }catch(e){} };
function dejaLu(k){ return lusL()[k]||null; }
function garder(K){ var o=lusL(), n={}; K.forEach(function(k){ if(o[k]) n[k]=o[k]; }); ecrL(n); }
/* un seul scan lu à la fois (l'ordinateur reste rapide) */
function lire(cle,b,D,suite){ if(!TX[cle]){ TX[cle]=file.then(async function(){ return textes(typeof b==="function"?await b():b,suite); }); file=TX[cle].catch(function(){}); TX[cle].catch(function(){ delete TX[cle]; }); }
  return TX[cle].then(function(T){ var r=comprendre(T,D), s=function(q){ return q?{prenom:q.prenom,nom:q.nom}:null; }, o=lusL();
    r={n:r.n,commune:r.commune,papiers:r.papiers,nonLues:r.nonLues,qui:s(r.qui),tape:r.tape,autre:s(r.autre),alertes:r.alertes,mairie:r.mairie,medical:!!r.medical}; if(r.medical) delete TX[cle]; o[cle]=r; ecrL(o); return r; }); }
function oublier(debut){ var o=lusL(); Object.keys(o).forEach(function(k){ if(k.indexOf(debut)===0) delete o[k]; }); ecrL(o); Object.keys(TX).forEach(function(k){ if(k.indexOf(debut)===0) delete TX[k]; }); }
function fermer(){ var w=W; W=null; if(w) w.then(function(x){ return x.terminate(); }).catch(function(){}); }
window.PFLECTURE={comprendre:comprendre,lire:lire,oublier:oublier,fermer:fermer,attendus:attendus,selonCas:selonCas,siRange:siRange,demandes:demandes,duNom:duNom,dejaLu:dejaLu,garder:garder,contraire:contraire,meme:meme,papier:papier,MAIRIE:MAIRIE};
})();
