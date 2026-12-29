/* lib/scans-defunt.js — 16/12/2026 soir (l'agence, « Go, comme la maquette ») : sur la page du défunt, un petit bouton
   « 📎 Scans » + « 📁 Son dossier ».
   - Reçus du scanner, pas encore rangés (OneDrive › 11 - APPLI BURKHARD › Scans › 📥 À ranger) : ⤢ pour voir en grand,
     « C'est à lui › » puis, si on veut, ce que c'est (boutons ou texte libre, FACULTATIF) → « ✓ Ranger » : le scan part dans
     le dossier du défunt (Défunts › NOM Prénom) et disparaît de la liste.
   - Dans son dossier : tout ce que l'appli a gardé sur lui (avis, nécro, bons, scans, photo), un clic pour l'ouvrir.
   Rien n'est supprimé. ?demo = exemples inventés, rien ne bouge ; ?test = rangé dans « Scans › ⚠ SUPPRIMER - essais ».
   API : window.PFSCANSDEF.voir({nom, prenom} ou "Prénom NOM", token(scopes, interactive)) */
(function(){
"use strict";
if(window.PFSCANSDEF) return;
var GR="https://graph.microsoft.com/v1.0/";
var Q=new URLSearchParams(location.search), DEMO=Q.has("demo")||(function(){ try{ return sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return false; } })(), TEST=Q.has("test");
var TYPES=["Acte de décès","Certificat de décès","Déclaration de décès","Pouvoir","Pièce d'identité","Livret de famille","Autorisation de la mairie","Devis signé","Facture"];
var MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
var p2=function(n){ return String(n).padStart(2,"0"); };
var propre=function(s){ return String(s||"").replace(/[\\/:*?"<>|#%]/g," ").replace(/\s+/g," ").trim(); };
var enc=function(p){ return p.split("/").map(encodeURIComponent).join("/"); };
function quand(iso){ var d=new Date(iso), a=new Date(), ec=Math.round((new Date(a.getFullYear(),a.getMonth(),a.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  return (ec===0?"Aujourd'hui":ec===1?"Hier":"Le "+d.getDate()+" "+MOIS[d.getMonth()])+" à "+d.getHours()+" h "+p2(d.getMinutes()); }

var ETAT={nom:null,tok:null,scans:[],docs:[],url:null,ouvert:null,type:"",autre:"",err:""};
function dossierDe(){ return TEST?"11 - APPLI BURKHARD/Scans/⚠ SUPPRIMER - essais/"+PFDOSSIER.nomDossier(ETAT.nom):PFDOSSIER.dossier(ETAT.nom); }
function chemin(s){ var x=new Date(s.recu), t=propre(ETAT.type||ETAT.autre);
  return dossierDe()+"/"+x.getFullYear()+"-"+p2(x.getMonth()+1)+"-"+p2(x.getDate())+" – Scan"+(t?" – "+t:"")+"."+(s.ext||"pdf"); }

/* ---------- styles + emplacement ---------- */
function styles(){ if(document.getElementById("pfsdSt")) return; var st=document.createElement("style"); st.id="pfsdSt";
  st.textContent=".pfsdBar{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 4px}"
   +".pfsdBar button,.pfsdBar a{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:10px 18px;font:600 16px -apple-system,system-ui,sans-serif;color:#1d1d1f;text-decoration:none;cursor:pointer;min-height:44px}"
   +".pfsdBar button:hover,.pfsdBar a:hover{box-shadow:0 0 0 2px #0071e3}"
   +".pfsdBar .n{background:#fff4e5;color:#8a4b00;border-radius:999px;padding:2px 9px;font-size:13px}"
   +"dialog#pfsd{border:0;border-radius:26px;padding:28px 30px;width:min(820px,calc(100vw - 24px));max-height:calc(100vh - 40px);box-shadow:0 20px 60px rgba(0,0,0,.18);color:#1d1d1f;font:16px/1.4 -apple-system,system-ui,sans-serif}"
   +"dialog#pfsd::backdrop{background:rgba(245,245,247,.75);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}"
   +"#pfsd h2{margin:0 0 4px;font-size:28px;letter-spacing:-.3px}#pfsd .sub{color:#6e6e73;margin:0 0 16px}"
   +"#pfsd .lab{font-size:13px;font-weight:700;color:#6e6e73;text-transform:uppercase;letter-spacing:.04em;margin:18px 0 6px}"
   +"#pfsd .row{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #f0f0f2;flex-wrap:wrap}#pfsd .row:first-of-type{border-top:0}"
   +"#pfsd .t{flex:1;min-width:180px}#pfsd .t b{display:block}#pfsd .t span{color:#6e6e73;font-size:14px}"
   +"#pfsd .b{border:0;border-radius:999px;padding:9px 16px;font:600 15px -apple-system,system-ui,sans-serif;background:#e8e8ed;color:#1d1d1f;cursor:pointer;min-height:44px}"
   +"#pfsd .b.p{background:#0071e3;color:#fff}#pfsd .b:disabled{opacity:.5;cursor:default}"
   +"#pfsd .ch{flex-basis:100%;background:#f5f5f7;border-radius:16px;padding:14px;margin-top:4px}"
   +"#pfsd .pk{border:1px solid #d2d2d7;background:#fff;border-radius:999px;padding:7px 13px;margin:0 6px 6px 0;font:500 15px -apple-system,system-ui,sans-serif;cursor:pointer}#pfsd .pk.on{background:#0071e3;border-color:#0071e3;color:#fff}"
   +"#pfsd input[type=text]{font:inherit;width:100%;box-sizing:border-box;border:1px solid #d2d2d7;border-radius:12px;padding:10px 13px;min-height:46px;margin:4px 0 10px}"
   +"#pfsd .ok{background:#e3f6e8;color:#1a7f37;border-radius:999px;padding:2px 10px;font-size:13px;font-weight:600}"
   +"#pfsd .vide{color:#6e6e73;padding:8px 0}#pfsd .err{color:#9f1239}#pfsd .fx{float:right}#pfsd a.lien{color:#0071e3;font-weight:600;text-decoration:none}";
  document.head.appendChild(st); }
function barre(){ var b=document.getElementById("pfsdBar"); if(b) return b;
  var ap=document.getElementById("dG6"); if(!ap) return null;
  b=document.createElement("div"); b.id="pfsdBar"; b.className="pfsdBar no-pf";
  b.innerHTML='<button type="button" id="pfsdScan">📎 Scans <span class="n" id="pfsdN" hidden></span></button><a id="pfsdDos" href="#" target="_blank" rel="noopener" hidden>📁 Son dossier</a>';
  ap.appendChild(b);   /* 25/12 : dans la même rangée que les autres gestes */
  document.getElementById("pfsdScan").onclick=ouvrir; return b; }
function boite(){ var d=document.getElementById("pfsd"); if(d) return d;
  d=document.createElement("dialog"); d.id="pfsd"; d.setAttribute("aria-labelledby","pfsdT"); document.body.appendChild(d);
  d.addEventListener("click",clic); d.addEventListener("input",function(e){ if(e.target.dataset.a==="autre"){ ETAT.autre=e.target.value; if(ETAT.autre.trim()) ETAT.type=""; d.querySelectorAll(".pk.on").forEach(function(x){ x.classList.remove("on"); }); } });
  return d; }

/* ---------- lecture ---------- */
async function lireDocs(t){ var j=null;
  try{ var r=await fetch(GR+"me/drive/root:/"+enc(dossierDe())+":/children?$select=id,name,webUrl,file,lastModifiedDateTime&$top=200",{headers:{Authorization:"Bearer "+t}});
    if(r.ok) j=await r.json(); }catch(e){}
  ETAT.docs=(j&&j.value||[]).filter(function(x){ return x.file; }).sort(function(a,b){ return String(b.name).localeCompare(String(a.name)); });
  try{ var r2=await fetch(GR+"me/drive/root:/"+enc(dossierDe())+"?$select=webUrl",{headers:{Authorization:"Bearer "+t}}); ETAT.url=r2.ok?(await r2.json()).webUrl:null; }catch(e){ ETAT.url=null; } }
function demoScans(){ var h=Date.now(); return [{id:"d1",recu:new Date(h-20*60000).toISOString(),demo:1},{id:"d2",recu:new Date(h-95*60000).toISOString(),demo:1}]; }
async function charger(){ ETAT.err="";
  if(DEMO){ ETAT.scans=ETAT.scans.length?ETAT.scans:demoScans(); ETAT.docs=ETAT.docs.length?ETAT.docs:[{name:"2026-12-15 – Avis de décès.docx"},{name:"2026-12-15 – Scan – Acte de décès.pdf"}]; ETAT.url=null; return; }
  var t=await ETAT.tok(["Files.ReadWrite"],false);
  ETAT.scans=window.PFSCANS?await PFSCANS.lister(t,{images:true}):[]; await lireDocs(t); }
function compter(){ var n=document.getElementById("pfsdN"), a=document.getElementById("pfsdDos"); if(!n) return;
  n.hidden=!ETAT.scans.length; n.textContent=ETAT.scans.length+" à ranger";
  if(a){ a.hidden=!ETAT.url; if(ETAT.url) a.href=ETAT.url; } }

/* ---------- affichage ---------- */
function nomVu(){ return PFDOSSIER.nomDossier(ETAT.nom); }
function dessiner(){ var d=boite();
  var sc=ETAT.scans.map(function(s,i){ var o=ETAT.ouvert===s.id;
    return '<div class="row"><div class="t"><b>'+esc(quand(s.recu))+'</b><span>Scan pas encore rangé</span></div>'
      +'<button class="b" data-a="zoom" data-i="'+i+'" title="Voir en grand">⤢ Voir</button>'
      +(o?'':'<button class="b p" data-a="lui" data-i="'+i+'">C\'est à lui ›</button>')
      +(o?'<div class="ch"><div class="lab" style="margin-top:0">Qu\'est-ce que c\'est ? (facultatif)</div>'
        +TYPES.map(function(t){ return '<button class="pk'+(ETAT.type===t?" on":"")+'" data-a="type" data-t="'+esc(t)+'">'+esc(t)+'</button>'; }).join("")
        +'<input type="text" data-a="autre" placeholder="✏️ Ou tapez-le vous-même" value="'+esc(ETAT.autre)+'">'
        +'<button class="b p" data-a="ranger" data-i="'+i+'">✓ Ranger dans son dossier</button> <button class="b" data-a="annuler">Annuler</button></div>':'')
      +'</div>'; }).join("");
  var dc=ETAT.docs.map(function(f){ var n=String(f.name).replace(/\.[^.]+$/,"").replace(/^(\d{4})-(\d\d)-(\d\d) – /,function(m,y,mo,j){ return j+"/"+mo+" · "; });
    return '<div class="row"><div class="t"><b>'+esc(n)+'</b></div>'+(f.webUrl?'<a class="lien" href="'+esc(f.webUrl)+'" target="_blank" rel="noopener">Ouvrir ›</a>':'<span class="ok">✓ rangé</span>')+'</div>'; }).join("");
  d.innerHTML='<form method="dialog"><button class="b fx">Fermer</button></form><h2 id="pfsdT">📎 Scans</h2>'
   +'<p class="sub">Pour '+esc(nomVu())+(DEMO?" · exemples, rien ne bouge":TEST?" · essai : rangé dans « ⚠ SUPPRIMER - essais »":"")+'</p>'
   +(ETAT.err?'<p class="err">'+esc(ETAT.err)+'</p>':'')
   +'<div class="lab">Reçus du scanner, pas encore rangés</div>'+(sc||'<div class="vide">Aucun scan en attente. 👍</div>')
   +'<div class="lab">Dans son dossier</div>'+(dc||'<div class="vide">Rien encore.</div>')
   +(ETAT.url?'<p style="margin:16px 0 0"><a class="lien" href="'+esc(ETAT.url)+'" target="_blank" rel="noopener">📁 Ouvrir son dossier dans OneDrive ›</a></p>':''); }

/* ---------- gestes ---------- */
async function ouvrir(){ var d=boite(); ETAT.ouvert=null; ETAT.type=""; ETAT.autre="";
  d.innerHTML='<p class="sub">Chargement…</p>'; if(!d.open) d.showModal();
  if(!DEMO){ try{ var t=await ETAT.tok(["Files.ReadWrite"],true); ETAT.scans=window.PFSCANS?await PFSCANS.lister(t,{images:true}):[]; await lireDocs(t); }
    catch(e){ ETAT.err="⚠️ OneDrive pas lu ("+String(e&&e.message||e).slice(0,70)+")."; } }
  else await charger();
  compter(); dessiner(); }
async function clic(ev){ var b=ev.target.closest("[data-a]"); if(!b) return; var a=b.dataset.a, s=ETAT.scans[+b.dataset.i];
  if(a==="zoom"&&s){ if(s.demo) return; return PFSCANS.zoom(async function(){ return PFSCANS.octets(s,await ETAT.tok(["Files.ReadWrite"],true)); },quand(s.recu)); }
  if(a==="lui"&&s){ ETAT.ouvert=s.id; ETAT.type=""; ETAT.autre=""; return dessiner(); }
  if(a==="annuler"){ ETAT.ouvert=null; return dessiner(); }
  if(a==="type"){ ETAT.type=ETAT.type===b.dataset.t?"":b.dataset.t; ETAT.autre=""; return dessiner(); }
  if(a==="ranger"&&s){ var ch=chemin(s); b.disabled=true; b.textContent="Rangement…";
    try{ var it=null;
      if(!DEMO) it=await PFSCANS.deplacer(s,ch,await ETAT.tok(["Files.ReadWrite"],true));
      ETAT.scans=ETAT.scans.filter(function(x){ return x.id!==s.id; }); ETAT.ouvert=null;
      ETAT.docs.unshift({name:it&&it.name||ch.split("/").pop(),webUrl:it&&it.webUrl||""});
      if(!DEMO&&!ETAT.url){ try{ await lireDocs(await ETAT.tok(["Files.ReadWrite"],false)); }catch(e){} }
      ETAT.err=""; compter(); dessiner(); }
    catch(x){ ETAT.err=x&&x.dejaRange?"ℹ️ Ce scan vient d'être rangé depuis un autre poste.":"⚠️ Pas pu ranger ("+String(x&&x.message||x).slice(0,80)+") : rien n'a bougé.";
      if(x&&x.dejaRange) ETAT.scans=ETAT.scans.filter(function(y){ return y.id!==s.id; }); dessiner(); } } }

/* appelé par la page du défunt à chaque affichage */
async function voir(nom,tok){ if(!window.PFDOSSIER) return; styles(); if(!barre()) return;
  var cle=JSON.stringify(nom); if(ETAT.cle!==cle){ ETAT.cle=cle; ETAT.scans=[]; ETAT.docs=[]; ETAT.url=null; }
  ETAT.nom=nom; ETAT.tok=tok;
  try{ await charger(); }catch(e){ /* pas connecté : le bouton reste, il demandera au clic */ }
  compter(); var sg=ETAT.cle+ETAT.scans.map(function(s){ return s.id; }).join(); if(ETAT.sg!==sg){ ETAT.sg=sg; document.dispatchEvent(new Event("pfscans")); } }   /* seulement si la liste a changé : la page se redessine et repasse ici */

/* ---------- 29/12/2026 : le papier de la mairie, depuis l'étape « L'accord de la mairie est arrivé ? » (lib/chemin-dossier.js) ----------
   recents(depuis) : les 3 derniers scans pas rangés ; regarder(s,o) : en grand, avec le bouton pour décider ; ranger(s,type), apercu(fichier,o) : la photo en grand, avant de décider ; photo(aperçu,type) : au dossier du défunt.
   Rien ne se range ni ne se note sans un toucher. nom = pour qui la page est ouverte : jamais dans le dossier d'un autre. */
function pour(nom){ if(!ETAT.nom||JSON.stringify(ETAT.nom)!==JSON.stringify(nom)) throw new Error("un autre défunt est ouvert"); }
function recents(depuis){ var d=depuis?Date.parse(depuis):NaN; return (window.PFSCANS?PFSCANS.grouper(ETAT.scans.slice()).map(function(s){ return s.pages&&s.pages.length===1?s.pages[0]:s; }):ETAT.scans).filter(function(s){ return isNaN(d)||Date.parse(s.recu)>=d; }).sort(function(a,b){ return String(b.recu).localeCompare(String(a.recu)); }).slice(0,3).map(function(s){ return {s:s,quand:quand(s.recu)}; }); }
function exemple(){ var c=document.createElement("canvas"), x=c.getContext("2d"); c.width=900; c.height=1200; x.fillStyle="#fff"; x.fillRect(0,0,900,1200); x.fillStyle="#1d1d1f"; x.font="600 44px sans-serif"; x.fillText("Mairie d'Exempleville",80,150); x.font="34px sans-serif"; x.fillText("Autorisation (exemple inventé)",80,220); x.fillStyle="#d2d2d7"; for(var i=0;i<9;i++) x.fillRect(80,320+i*70,i%3===2?480:740,14);
  return new Promise(function(ok){ c.toBlob(function(b){ b.arrayBuffer().then(function(y){ ok(new Uint8Array(y)); }); },"image/png"); }); }
function regarder(s,o){ return PFSCANS.zoom(async function(){ return s.demo?exemple():PFSCANS.octets(s,await ETAT.tok(["Files.ReadWrite"],true)); },quand(s.recu),o); }
function range(it,ch){ ETAT.docs.unshift({name:it&&it.name||ch.split("/").pop(),webUrl:it&&it.webUrl||""}); compter(); }
async function rangerComme(nom,s,type){ pour(nom); var ids=(s.pages||[s]).map(function(x){ return x.id; }), av=ETAT.type, ch; ETAT.type=type; try{ ch=chemin(s); }finally{ ETAT.type=av; }
  var it=null; try{ if(!DEMO) it=await PFSCANS.deplacer(s,ch,await ETAT.tok(["Files.ReadWrite"],true)); }
  catch(e){ if(e&&e.dejaRange) ETAT.scans=ETAT.scans.filter(function(x){ return ids.indexOf(x.id)<0; }); throw e; }
  var pris=ETAT.scans.filter(function(x){ return ids.indexOf(x.id)>=0; }); ETAT.scans=ETAT.scans.filter(function(x){ return ids.indexOf(x.id)<0; }); range(it,ch);
  /* annuler : le scan retourne « À ranger ». Des pages réunies en un PDF restent au dossier : rien n'est supprimé */
  return {defaire:s.pages?null:async function(){ if(!DEMO){ var r=await PFSCANS.deplacer({id:s.id,etag:it&&it.eTag||""},PFSCANS.A_RANGER+"/"+s.nom,await ETAT.tok(["Files.ReadWrite"],true)); s.etag=r&&r.eTag||""; }
    ETAT.scans=ETAT.scans.concat(pris); ETAT.docs=ETAT.docs.filter(function(x){ return x.name!==(it&&it.name||ch.split("/").pop()); }); compter(); }}; }
/* une photo : redessinée (droite, allégée, sans la position ni le modèle du téléphone), montrée, puis rangée en PDF si la personne confirme ; un PDF reste tel quel */
async function apercu(f,o){ if(f.size>40e6) throw {dit:"Fichier trop lourd : prenez plutôt une photo."}; var b=new Uint8Array(await f.arrayBuffer()), p=PFSCANS.estPdf(b);
  if(!p){ var c; try{ c=await PFSCANS.enImage(b); }catch(e){ throw {dit:"Ce fichier n'est ni une photo ni un PDF."}; } var r=Math.min(1,2200/Math.max(c.width,c.height));
    var k=document.createElement("canvas"); k.width=Math.round(c.width*r); k.height=Math.round(c.height*r); var x=k.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,k.width,k.height); x.drawImage(c,0,0,k.width,k.height);
    var j=await new Promise(function(ok){ k.toBlob(ok,"image/jpeg",.85); }); b=new Uint8Array(await j.arrayBuffer()); }
  return PFSCANS.zoom(async function(){ return b; },"Tout est lisible ?",{txt:o.txt,faire:function(){ o.faire({b:b,pdf:p}); }}); }
async function photo(nom,x,type){ pour(nom); var b=x.pdf?x.b:await PFSCANS.enPdf([x.b]);
  var d=new Date(), ch=dossierDe()+"/"+d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+" – "+propre(type)+".pdf", it=null;
  if(!DEMO){ var q=await fetch(GR+"me/drive/root:/"+enc(ch)+":/content?@microsoft.graph.conflictBehavior=rename",{method:"PUT",headers:{Authorization:"Bearer "+await ETAT.tok(["Files.ReadWrite"],true),"Content-Type":"application/pdf"},body:b}); if(!q.ok) throw new Error("Microsoft "+q.status); it=await q.json(); }
  range(it,ch); return {defaire:null}; }
window.PFSCANSDEF={voir:voir,recents:recents,regarder:regarder,ranger:rangerComme,apercu:apercu,photo:photo};
})();
