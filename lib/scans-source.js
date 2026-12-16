/* lib/scans-source.js — 16/12/2026 : d'où viennent les scans de l'imprimante.
   Le geste au scanner ne change pas : il envoie le PDF à contact@ (objet « SCAN »).
   Le flux Power Automate « Appli - Scan reçu → OneDrive » (compte contact@) dépose aussitôt chaque PDF dans
     OneDrive contact@ › 11 - APPLI BURKHARD/Scans/📥 À ranger/AAAA-MM-JJ HHhMM – scan.pdf
   Les pages « Scans à ranger » et « Écrire à la mairie » lisent CE dossier : tous les scans pas encore rangés,
   sans limite de jours. Ranger = renommer + déplacer le fichier (Scans/AAAA/MM - mois/…). « Pas à garder » =
   déplacer dans Scans/Pas à garder. Rien n'est jamais supprimé.
   Les mails SCAN reçus AVANT la mise en route du flux (FLUX_DEPUIS) restent lus dans Outlook, comme avant :
   pas de doublon (après cette heure-là, seul le fichier OneDrive compte). */
(function(){
"use strict";
var GR="https://graph.microsoft.com/v1.0/";
var A_RANGER="11 - APPLI BURKHARD/Scans/📥 À ranger";
var PAS_GARDER="11 - APPLI BURKHARD/Scans/Pas à garder";
// Heure de mise en route du flux (heure universelle). null = flux pas encore en route : seuls les mails sont lus.
var FLUX_DEPUIS="2026-12-16T09:33:00Z"; // flux « Appli - Scan reçu → OneDrive » enregistré et activé le 16/12/2026 à 10 h 33 (heure de Paris)
var ICI=(document.currentScript&&document.currentScript.src)||location.href;
var enc=function(p){ return p.split("/").map(encodeURIComponent).join("/"); };
async function g(m,u,t,body){
  var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
  if(r.status===404&&m==="GET") return null;
  if(!r.ok){ var d=""; try{ d=(await r.text()).slice(0,140); }catch(x){} var e=new Error("Microsoft "+r.status+(d?" "+d:"")); e.status=r.status; throw e; }
  return r.status===204?null:r.json().catch(function(){ return null; }); }
// Le flux nomme le fichier « AAAA-MM-JJ HHhMM – scan… » à l'heure de Paris : c'est l'heure du scan.
function recuDe(it){ var m=/^(\d{4})-(\d\d)-(\d\d) (\d\d)h(\d\d)/.exec(it.name||"");
  if(m) return new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]).toISOString();
  return it.createdDateTime||new Date().toISOString(); }
async function lister(t){ var L=[], u=GR+"me/drive/root:/"+enc(A_RANGER)+":/children?$select=id,name,size,createdDateTime,file&$top=200";
  while(u){ var j=await g("GET",u,t); if(!j) break;
    (j.value||[]).forEach(function(it){ if(it.file&&/\.pdf$/i.test(it.name||"")) L.push({src:"od",id:it.id,att:"",nom:it.name,taille:it.size,recu:recuDe(it)}); });
    u=j["@odata.nextLink"]; }
  return L.sort(function(a,b){ return String(b.recu).localeCompare(String(a.recu)); }); }
async function octets(s,t){ var r=await fetch(GR+"me/drive/items/"+encodeURIComponent(s.id)+"/content",{headers:{Authorization:"Bearer "+t}});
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
async function deplacer(s,chemin,t){ var i=chemin.lastIndexOf("/"), dir=chemin.slice(0,i), nom=chemin.slice(i+1);
  var pid=await dossier(t,dir);
  return g("PATCH",GR+"me/drive/items/"+encodeURIComponent(s.id)+"?@microsoft.graph.conflictBehavior=rename",t,{name:nom,parentReference:{id:pid}}); }
async function deCote(s,t){ return deplacer(s,PAS_GARDER+"/"+s.nom,t); }

// ⤢ Voir un scan en grand (toutes les pages), au-dessus de la page. Échap ou « Fermer » pour revenir.
var pdfjs=null;
async function libs(){ if(pdfjs) return pdfjs; pdfjs=await import(new URL("pdfjs/pdf.min.mjs",ICI).href);
  pdfjs.GlobalWorkerOptions.workerSrc=new URL("pdfjs/pdf.worker.min.mjs",ICI).href; return pdfjs; }
function boite(){ var z=document.getElementById("pfsZoom"); if(z) return z;
  var st=document.createElement("style");
  st.textContent="#pfsZoom{position:fixed;inset:0;z-index:9998;background:rgba(245,245,247,.9);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:auto;padding:18px}"
   +"#pfsZoom .bx{max-width:980px;margin:0 auto;background:#fff;border-radius:18px;padding:14px;box-shadow:0 20px 60px rgba(0,0,0,.18)}"
   +"#pfsZoom .h{display:flex;align-items:center;gap:10px;margin-bottom:10px;font:600 17px -apple-system,system-ui,sans-serif;color:#1d1d1f;position:sticky;top:-14px;background:#fff;padding:6px 0}"
   +"#pfsZoom .h button{margin-left:auto;border:0;border-radius:999px;background:#0071e3;color:#fff;font:600 15px -apple-system,system-ui,sans-serif;padding:9px 18px;cursor:pointer}"
   +"#pfsZoom canvas{display:block;width:100%;height:auto;border:1px solid #e5e5ea;border-radius:8px;margin:0 0 10px}"
   +"#pfsZoom .att{padding:40px;text-align:center;color:#6e6e73;font:16px -apple-system,system-ui,sans-serif}";
  document.head.appendChild(st);
  z=document.createElement("div"); z.id="pfsZoom"; z.hidden=true; z.setAttribute("role","dialog"); z.setAttribute("aria-modal","true");
  z.innerHTML='<div class="bx"><div class="h"><span id="pfsZt">Scan</span><button type="button" id="pfsZx">✕ Fermer</button></div><div id="pfsZp"></div></div>';
  document.body.appendChild(z);
  var fermer=function(){ z.hidden=true; document.getElementById("pfsZp").innerHTML=""; };
  document.getElementById("pfsZx").onclick=fermer;
  z.addEventListener("click",function(e){ if(e.target===z) fermer(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!z.hidden) fermer(); });
  return z; }
async function zoom(lireOctets,titre){ var z=boite(), P=document.getElementById("pfsZp");
  document.getElementById("pfsZt").textContent=titre||"Scan"; P.innerHTML='<div class="att">Ouverture du scan…</div>'; z.hidden=false;
  try{ var b=await lireOctets(), L=await libs(), doc=await L.getDocument({data:b.slice(0),isEvalSupported:false}).promise; P.innerHTML="";
    for(var p=1;p<=doc.numPages;p++){ var pg=await doc.getPage(p), v1=pg.getViewport({scale:1}), v=pg.getViewport({scale:1800/v1.width});
      var c=document.createElement("canvas"); c.width=Math.round(v.width); c.height=Math.round(v.height); P.appendChild(c);
      await pg.render({canvasContext:c.getContext("2d"),viewport:v}).promise; } }
  catch(x){ console.warn("zoom",x); P.innerHTML='<div class="att">Aperçu indisponible.</div>'; } }

window.PFSCANS={A_RANGER:A_RANGER,PAS_GARDER:PAS_GARDER,FLUX_DEPUIS:FLUX_DEPUIS,lister:lister,octets:octets,deplacer:deplacer,deCote:deCote,zoom:zoom};
})();
