/* lib/scans-source.js — 16/12/2026 : d'où viennent les scans de l'imprimante.
   Le geste au scanner ne change pas : il envoie le PDF à contact@ (objet « SCAN »).
   Le flux Power Automate « Appli - Scan reçu → OneDrive » (compte contact@) dépose aussitôt chaque PDF dans
     OneDrive contact@ › 11 - APPLI BURKHARD/Scans/📥 À ranger/AAAA-MM-JJ HHhMM – scan.pdf
   Les pages « Scans à ranger » et « Écrire à la mairie » lisent CE dossier : tous les scans pas encore rangés,
   sans limite de jours. Ranger = renommer + déplacer le fichier (Scans/AAAA/MM - mois/…). « Pas à garder » =
   déplacer dans Scans/Pas à garder. Rien n'est jamais supprimé.
   Les mails SCAN reçus AVANT la mise en route du flux (FLUX_DEPUIS) restent lus dans Outlook, comme avant.
   Après : le flux marque le mail « lu » une fois copié ; un mail encore NON LU 15 min plus tard est montré
   aussi (le flux n'est pas passé) : pas de doublon, et rien ne disparaît si le flux tombe en panne. */
(function(){
"use strict";
var GR="https://graph.microsoft.com/v1.0/";
var A_RANGER="11 - APPLI BURKHARD/Scans/📥 À ranger";
var PAS_GARDER="11 - APPLI BURKHARD/Scans/Pas à garder";
// Heure de mise en route du flux (heure universelle). null = flux pas encore en route : seuls les mails sont lus.
var FLUX_DEPUIS="2026-12-16T09:28:00Z"; // flux « Appli - Scan reçu → OneDrive » activé le 16/12/2026 vers 10 h 26-10 h 28 (heure de Paris) : le scan de 10 h 26 min 11 s n'a pas été copié, il reste lu dans Outlook
var ICI=(document.currentScript&&document.currentScript.src)||location.href;
var enc=function(p){ return p.split("/").map(encodeURIComponent).join("/"); };
async function g(m,u,t,body,plus){
  var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},body?{"Content-Type":"application/json"}:{},plus||{}),body:body?JSON.stringify(body):undefined});
  if(r.status===404&&m==="GET") return null;
  if(!r.ok){ var d=""; try{ d=(await r.text()).slice(0,140); }catch(x){} var e=new Error("Microsoft "+r.status+(d?" "+d:"")); e.status=r.status; throw e; }
  return r.status===204?null:r.json().catch(function(){ return null; }); }
// Le flux nomme le fichier « AAAA-MM-JJ HHhMM – scan… » à l'heure de Paris : c'est l'heure du scan.
function recuDe(it){ var m=/^(\d{4})-(\d\d)-(\d\d) (\d\d)h(\d\d)/.exec(it.name||"");
  if(m) return new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]).toISOString();
  return it.createdDateTime||new Date().toISOString(); }
async function lister(t,o){ var GRP=!!(o&&o.grouper), IMG=GRP||!!(o&&o.images);   /* 21/12 : le scanner envoie parfois des pages en .jpg : montrées là où on sait les ranger */ var L=[], u=GR+"me/drive/root:/"+enc(A_RANGER)+":/children?$select=id,name,size,createdDateTime,file,eTag&$top=200";
  while(u){ var j=await g("GET",u,t); if(!j) break;
    (j.value||[]).forEach(function(it){ var ext=(/\.([a-z0-9]+)$/i.exec(it.name||"")||[])[1]; ext=ext?ext.toLowerCase():""; if(it.file&&(ext==="pdf"||IMG&&/^(jpe?g|png)$/.test(ext))) L.push({src:"od",id:it.id,att:"",nom:it.name,taille:it.size,recu:recuDe(it),etag:it.eTag||"",ext:ext}); });
    u=j["@odata.nextLink"]; }
  if(GRP) L=grouper(L);
  return L.sort(function(a,b){ return String(b.recu).localeCompare(String(a.recu)); }); }
/* 22/12/2026 : le scanner envoie souvent UNE image par page (doc…_001.jpg, _002.jpg…). Vu à la mairie : un seul scan, un seul PDF. */
function grouper(L){ var G={}, out=[];
  L.forEach(function(x){ if(x.ext==="pdf"){ out.push(x); return; } var m=/^(.*?)[_-](\d{2,4})\.[a-z]+$/i.exec(x.nom), k=m?m[1]:x.nom;
    if(!G[k]) out.push(G[k]={src:"od",id:"g:"+k,att:"",nom:k+".pdf",taille:0,recu:x.recu,etag:"",ext:"pdf",pages:[]}); G[k].pages.push(x); G[k].taille+=x.taille||0; });
  out.forEach(function(g){ if(g.pages) g.pages.sort(function(a,b){ return a.nom.localeCompare(b.nom,"fr",{numeric:true}); }); });
  return out; }
/* des images → un PDF, sans perte (l'image JPEG est posée telle quelle, une par page) */
function tailleJpg(b){ for(var i=2;i<b.length-9;){ if(b[i]!==0xFF){ i++; continue; } var m=b[i+1]; if(m===0xFF){ i++; continue; } if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC) return {h:b[i+5]*256+b[i+6],w:b[i+7]*256+b[i+8],n:b[i+9]}; if(m===0xD8||m===1||(m>=0xD0&&m<=0xD7)){ i+=2; continue; } i+=2+b[i+2]*256+b[i+3]; } return null; }
async function enPdf(L){ var E=new TextEncoder(), P=[], pos=0, X=[], add=function(x){ var u=typeof x==="string"?E.encode(x):x; P.push(u); pos+=u.length; }, obj=function(n,x){ X[n]=pos; add(n+" 0 obj\n"+x); };
  add("%PDF-1.4\n"); obj(1,"<</Type/Catalog/Pages 2 0 R>>\nendobj\n"); obj(2,"<</Type/Pages/Count "+L.length+"/Kids["+L.map(function(_,i){ return (3+i*3)+" 0 R"; }).join(" ")+"]>>\nendobj\n");
  for(var i=0;i<L.length;i++){ var b=L[i], d=b[0]===0xFF&&b[1]===0xD8?tailleJpg(b):null;
    if(!d||d.n===4){ var c=await enImage(b), bl=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.9); }); b=new Uint8Array(await bl.arrayBuffer()); d=tailleJpg(b); }
    var k=3+i*3, w=d.w>d.h?842:595, h=Math.round(w*d.h/d.w*100)/100, q="q "+w+" 0 0 "+h+" 0 0 cm /I Do Q";
    obj(k,"<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+w+" "+h+"]/Resources<</XObject<</I "+(k+1)+" 0 R>>>>/Contents "+(k+2)+" 0 R>>\nendobj\n");
    obj(k+1,"<</Type/XObject/Subtype/Image/Width "+d.w+"/Height "+d.h+"/ColorSpace/Device"+(d.n===1?"Gray":"RGB")+"/BitsPerComponent 8/Filter/DCTDecode/Length "+b.length+">>\nstream\n"); add(b); add("\nendstream\nendobj\n");
    obj(k+2,"<</Length "+q.length+">>\nstream\n"+q+"\nendstream\nendobj\n"); }
  var x0=pos, N=3+L.length*3; add("xref\n0 "+N+"\n0000000000 65535 f \n"); for(var j=1;j<N;j++) add(String(X[j]).padStart(10,"0")+" 00000 n \n");
  add("trailer\n<</Size "+N+"/Root 1 0 R>>\nstartxref\n"+x0+"\n%%EOF\n");
  var R=new Uint8Array(pos), o=0; P.forEach(function(u){ R.set(u,o); o+=u.length; }); return R; }
async function octets(s,t){ if(s.pages){ var B=[]; for(var i=0;i<s.pages.length;i++) B.push(await octets(s.pages[i],t)); return enPdf(B); }
  var r=await fetch(GR+"me/drive/items/"+encodeURIComponent(s.id)+"/content",{headers:{Authorization:"Bearer "+t}});
  if(!r.ok) throw new Error("scan illisible ("+r.status+")"); return new Uint8Array(await r.arrayBuffer()); }
var FAITS={};
async function dossier(t,chemin){ // crée chaque niveau qui manque, rend l'id du dernier
  if(FAITS[chemin]) return FAITS[chemin];
  var parent="", id=null, parts=chemin.split("/");
  for(var i=0;i<parts.length;i++){ var n=parts[i], p=parent?parent+"/"+n:n;
    var ex=await g("GET",GR+"me/drive/root:/"+enc(p)+"?$select=id",t);
    if(!ex){ var u=parent?GR+"me/drive/root:/"+enc(parent)+":/children":GR+"me/drive/root/children";
      try{ ex=await g("POST",u,t,{name:n,folder:{},"@microsoft.graph.conflictBehavior":"fail"}); }
      catch(e){ if(e.status!==409) throw e; ex=await g("GET",GR+"me/drive/root:/"+enc(p)+"?$select=id",t); } }
    id=ex&&ex.id; parent=p; }
  FAITS[chemin]=id; return id; }
// Ranger : le fichier change de nom et de dossier (un nom déjà pris reçoit « 1 », « 2 »…). Rend l'élément OneDrive (name, webUrl).
var REUNIES="11 - APPLI BURKHARD/Scans/Pages réunies en PDF";
async function deplacer(s,chemin,t){ if(s.pages) return deplacerPages(s,chemin,t); var i=chemin.lastIndexOf("/"), dir=chemin.slice(0,i), nom=chemin.slice(i+1);
  var pid=await dossier(t,dir), m=/^(.*?)(\.[^.]+)?$/.exec(nom), essai=nom;
  // If-Match : un scan déjà rangé depuis un autre poste a changé de version → Microsoft répond 412, on ne le range pas une 2e fois.
  // Nom déjà pris (409) : Microsoft ne documente pas « conflictBehavior » pour un déplacement → on essaie nous-mêmes « 2 », « 3 »…
  // Sur 412, on RELIT le fichier. Toujours dans « À ranger » = sa version a changé pour une autre raison
  // (Microsoft, antivirus, aperçu…) : on reprend sa version et on range, une seule fois. Parti ailleurs ou introuvable = déjà rangé.
  var relu=false;
  for(var k=1;k<=9;k++){ try{ return await g("PATCH",GR+"me/drive/items/"+encodeURIComponent(s.id)+"?@microsoft.graph.conflictBehavior=rename",t,{name:essai,parentReference:{id:pid}},s.etag?{"If-Match":s.etag}:null); }
    catch(e){
      if(e.status===412){
        var cur=null, ici=null; try{ cur=await g("GET",GR+"me/drive/items/"+encodeURIComponent(s.id)+"?$select=id,name,eTag,parentReference",t); ici=await dossier(t,A_RANGER); }catch(x){}
        if(!relu&&cur&&cur.parentReference&&ici&&cur.parentReference.id===ici){ relu=true; s.etag=cur.eTag||""; k--; continue; }
        e.dejaRange=true; throw e; }
      if(e.status!==409||k===9) throw e; essai=m[1]+" "+(k+1)+(m[2]||""); } } }
/* plusieurs images = un PDF au nom du défunt ; les images d'origine vont dans « Pages réunies en PDF » (rien n'est supprimé) */
async function deplacerPages(s,chemin,t){ var ici=await dossier(t,A_RANGER), un=await g("GET",GR+"me/drive/items/"+encodeURIComponent(s.pages[0].id)+"?$select=id,parentReference",t);
  if(!un||!un.parentReference||un.parentReference.id!==ici){ var e=new Error("déjà rangé"); e.dejaRange=true; throw e; }
  var b=await octets(s,t); await dossier(t,chemin.slice(0,chemin.lastIndexOf("/")));
  var r=await fetch(GR+"me/drive/root:/"+enc(chemin)+":/content?@microsoft.graph.conflictBehavior=rename",{method:"PUT",headers:{Authorization:"Bearer "+t,"Content-Type":"application/pdf"},body:b}); if(!r.ok) throw new Error("Microsoft "+r.status);
  var it=await r.json(); for(var i=0;i<s.pages.length;i++){ try{ await deplacer(s.pages[i],REUNIES+"/"+s.pages[i].nom,t); }catch(x){ console.warn("page déjà réunie",x); } } return it; }
async function deCote(s,t){ if(s.pages){ for(var i=0;i<s.pages.length;i++) await deCote(s.pages[i],t); return; } return deplacer(s,PAS_GARDER+"/"+s.nom,t); }

// ⤢ Voir un scan en grand (toutes les pages), au-dessus de la page. Échap ou « Fermer » pour revenir.
var pdfjs=null;
/* une image (scan en .jpg/.png) : dessinée sur un canevas, comme une page de PDF */
function estPdf(b){ return b&&b[0]===0x25&&b[1]===0x50&&b[2]===0x44&&b[3]===0x46; }
function enImage(b,largeur){ return new Promise(function(ok,ko){ var u=URL.createObjectURL(new Blob([b])), im=new Image();
  im.onload=function(){ var r=largeur?largeur/im.naturalWidth:1, c=document.createElement("canvas"); c.width=Math.round(im.naturalWidth*r); c.height=Math.round(im.naturalHeight*r); c.getContext("2d").drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); ok(c); };
  im.onerror=function(){ URL.revokeObjectURL(u); ko(new Error("image illisible")); }; im.src=u; }); }
async function libs(){ if(pdfjs) return pdfjs; pdfjs=await import(new URL("pdfjs/pdf.min.mjs",ICI).href);
  pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs/pdf.worker.min.mjs",ICI).href; return pdfjs; }
function boite(){ var z=document.getElementById("pfsZoom"); if(z) return z;
  var st=document.createElement("style");
  st.textContent="#pfsZoom{position:fixed;inset:0;z-index:2147483000;background:rgba(245,245,247,.9);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:auto;padding:18px}"
   +"#pfsZoom .bx{max-width:980px;margin:0 auto;background:#fff;border-radius:18px;padding:14px;box-shadow:0 20px 60px rgba(0,0,0,.18)}"
   +"#pfsZoom .h{display:flex;align-items:center;gap:10px;margin-bottom:10px;font:600 17px -apple-system,system-ui,sans-serif;color:#1d1d1f;position:sticky;top:-14px;background:#fff;padding:6px 0}"
   +"#pfsZoom .h button{margin-left:auto;border:0;border-radius:999px;background:#0071e3;color:#fff;font:600 15px -apple-system,system-ui,sans-serif;padding:9px 18px;cursor:pointer}"
   +"#pfsZoom .h button.sec{background:#e8f0fb;color:#0062c4}#pfsZo{position:sticky;bottom:0;display:block;width:100%;min-height:58px;border:0;border-radius:16px;background:#0071e3;color:#fff;font:600 18px -apple-system,system-ui,sans-serif;padding:10px 16px;cursor:pointer;box-shadow:0 -8px 20px rgba(255,255,255,.9)}#pfsZo[hidden]{display:none}#pfsZo:disabled{opacity:.45}"
   +"#pfsZoom canvas{display:block;width:100%;height:auto;border:1px solid #e5e5ea;border-radius:8px;margin:0 0 10px}"
   +"#pfsZoom .att{padding:40px;text-align:center;color:#6e6e73;font:16px -apple-system,system-ui,sans-serif}";
  document.head.appendChild(st);
  z=document.createElement("div"); z.id="pfsZoom"; z.hidden=true; z.setAttribute("role","dialog"); z.setAttribute("aria-modal","true");
  z.innerHTML='<div class="bx"><div class="h"><span id="pfsZt">Scan</span><button type="button" id="pfsZx">✕ Fermer</button></div><div id="pfsZp"></div><button type="button" id="pfsZo" hidden></button></div>';
  document.body.appendChild(z);
  var fermer=function(){ z.hidden=true; document.getElementById("pfsZp").innerHTML=""; };
  document.getElementById("pfsZx").onclick=fermer;
  z.addEventListener("click",function(e){ if(e.target===z) fermer(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!z.hidden) fermer(); });
  return z; }
/* o = {txt, faire} : un bouton sous le scan, on décide en l'ayant sous les yeux (page du défunt, 29/12/2026) */
async function zoom(lireOctets,titre,o){ var z=boite(), P=document.getElementById("pfsZp"), B=document.getElementById("pfsZo"), X=document.getElementById("pfsZx");
  B.hidden=!o; X.className=o?"sec":""; B.disabled=true; B.textContent=o?o.txt:""; B.onclick=o?function(){ z.hidden=true; P.innerHTML=""; o.faire(); }:null; var vu=function(){ B.disabled=false; };
  document.getElementById("pfsZt").textContent=titre||"Scan"; P.innerHTML='<div class="att">Ouverture du scan…</div>'; z.hidden=false;
  try{ var b=await lireOctets(); if(!estPdf(b)){ var im=await enImage(b); P.innerHTML=""; P.appendChild(im); vu(); return; }
    var L=await libs(), doc=await L.getDocument({data:b.slice(0),isEvalSupported:false}).promise; P.innerHTML="";
    for(var p=1;p<=doc.numPages;p++){ var pg=await doc.getPage(p), v1=pg.getViewport({scale:1}), v=pg.getViewport({scale:1800/v1.width});
      var c=document.createElement("canvas"); c.width=Math.round(v.width); c.height=Math.round(v.height); P.appendChild(c);
      await pg.render({canvasContext:c.getContext("2d"),viewport:v}).promise; vu(); } }
  catch(x){ console.warn("zoom",x); P.innerHTML='<div class="att">Aperçu indisponible.</div>'; } }

// Mail SCAN à montrer dans la liste : reçu avant le flux (comme avant), OU reçu après mais
// toujours NON LU 15 min plus tard. Le flux marque le mail « lu » une fois le scan copié dans le OneDrive :
// un mail resté non lu = le flux n'est pas passé (panne, retard) → le scan reste visible, rien ne se perd.
function mailAMontrer(m){ var r=String(m.receivedDateTime||"");
  if(!FLUX_DEPUIS||r<FLUX_DEPUIS) return true;
  return m.isRead===false && Date.parse(r) < Date.now()-15*60000; }
window.PFSCANS={A_RANGER:A_RANGER,PAS_GARDER:PAS_GARDER,FLUX_DEPUIS:FLUX_DEPUIS,mailAMontrer:mailAMontrer,lister:lister,octets:octets,estPdf:estPdf,enImage:enImage,grouper:grouper,enPdf:enPdf,deplacer:deplacer,deCote:deCote,zoom:zoom};
})();
