/* lib/laissez-papier.js — 29/12/2026 (l'agence : « trouve une solution aussi pour les laissez-passer mortuaires, facile ») : LA DEMANDE À SIGNER, ET LE PAPIER REÇU.
   Le laissez-passer, c'est le préfet qui le signe : l'appli ne le fait pas, elle prépare la demande et range la réponse. L'étape, les règles et le mail restent dans lib/laissez-passer.js.
     1. la demande : la lettre que l'agence écrivait à la main (celles de 2025 ont été acceptées), déjà remplie. On l'imprime, on la signe, on la scanne.
        AVA sait faire une demande aussi : celle-ci évite de ressaisir. Ce qu'on ne sait pas reste en pointillés, à remplir au stylo. Jamais la cause du décès (avis réglementaire du 29/12/2026).
     2. la réponse : le mail de la préfecture (moselle.gouv.fr) reçu depuis la demande, qui parle d'un laissez-passer ET porte le nom du défunt. Une personne regarde le papier,
        puis il se range dans son dossier et « reçu » se note. Rangé d'abord, noté ensuite. Jamais rien tout seul. Le texte du mail n'est gardé nulle part.
     PFLPAPIER.lignes(x) → ce qui s'imprime · .feuille(x) → la demande en PDF      x = {qui, civ, nee, ne, decesTxt, lieuDeces, depart, le, dest, crem, passage, vehicule, agence, hab}
     PFLPAPIER.trier(mails, {nom, prenom, depuis}) → le bon mail, ou null (simple calcul)
     PFLPAPIER.chercher({nom, prenom, depuis, demande, jeton, demo}) → {id, quand, dit, pj:[{id, nom}]} ou null
     PFLPAPIER.ouvrir(mail, {defunt, nom, jeton, demo, test, noter}) → la fenêtre « regarder et ranger » */
(function(){
"use strict";
if(typeof window==="undefined"||window.PFLPAPIER) return;
var GR="https://graph.microsoft.com/v1.0/", BASE=(function(){ try{ return new URL("../",document.currentScript.src).href; }catch(e){ return ""; } })();
var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
var norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim(); };
var p2=function(n){ return String(n).padStart(2,"0"); };
var AGENCES={Behren:["15 rue d'Etzling","57460 Behren-lès-Forbach"],Forbach:["35 rue Sainte-Croix","57600 Forbach"]};

/* ===================== 1. la demande ===================== */
function lignes(x){ var f=x.civ==="Madame", m=x.civ==="Monsieur", e=f?"e":m?"":"(e)";
 return [["Nom et prénom",x.qui]].concat(x.nee?[["Nom de naissance",x.nee]]:[]).concat([["Né"+e+" le",x.ne],["Décédé"+e+" le",x.decesTxt],["À",x.lieuDeces],["Fermeture du cercueil le",x.fermeLe],["Transport le",x.le],["Au départ de",x.depart],["À destination de",x.dest],["Pour",x.crem?"la crémation du corps":"l'inhumation du corps"],["Passage de la frontière",x.passage],["Par la route, véhicule immatriculé",x.vehicule]]).concat(x.pieces&&x.pieces.length?[["Pièces jointes",x.pieces.join(", ")]]:[]); }
async function feuille(x){ var c=document.createElement("canvas"), W=1654, H=2339, G=150, D=W-150; c.width=W; c.height=H; var k=c.getContext("2d"), y=170, A=AGENCES[x.agence]||AGENCES.Behren;
 k.fillStyle="#fff"; k.fillRect(0,0,W,H); k.fillStyle="#000"; k.strokeStyle="#000"; k.lineWidth=2;
 var police=function(t,g){ k.font=(g?"700 ":"400 ")+t+"px Arial, Helvetica, sans-serif"; };
 var couper=function(t,l){ var R=[], a=""; S(t).split(" ").forEach(function(m){ var b=a?a+" "+m:m; if(k.measureText(b).width>l&&a){ R.push(a); a=m; } else a=b; }); R.push(a); return R; };
 var trait=function(a,b,h){ k.save(); k.setLineDash([3,7]); k.beginPath(); k.moveTo(a,h); k.lineTo(b,h); k.stroke(); k.restore(); };
 var texte=function(t,h){ couper(t,D-G).forEach(function(l){ k.fillText(l,G,y); y+=h; }); };
 police(40,1); k.fillText("Pompes Funèbres BURKHARD",G,y); police(31); A.concat(x.hab?["Habilitation n° "+x.hab]:[]).forEach(function(l){ y+=44; k.fillText(l,G,y); });
 y+=90; police(35); /* le préfet du département où le cercueil est FERMÉ : pour Behren et Forbach, c'est la sous-préfecture (arrêté préfectoral du 13/08/2026) ; ailleurs, à écrire à la main */
 if(/behren|forbach/i.test(S(x.depart))) k.fillText("Sous-préfecture de Forbach-Boulay-Moselle",815,y); else { k.fillText("Préfecture ou sous-préfecture de",850,y); y+=62; trait(850,D,y+6); } y+=100;
 k.fillText("À",G,y); trait(G+45,G+640,y+6); k.fillText("le",G+665,y); trait(G+710,D,y+6); y+=100;
 police(40,1); k.fillText("Demande de laissez-passer mortuaire",G,y); y+=44; police(28); k.fillText("Code général des collectivités territoriales, article R. 2213-22",G,y); y+=88;
 police(35); k.fillText("Madame, Monsieur,",G,y); y+=66; texte("Nous avons l'honneur de vous demander de bien vouloir autoriser le transport, hors de France, du corps de :",50); y+=36;
 lignes(x).forEach(function(l){ police(35); k.fillText(l[0]+" :",G,y); var x0=G+k.measureText(l[0]+" : ").width+8;
  if(S(l[1])){ police(37,1); couper(l[1],D-x0).forEach(function(t,i){ if(i) y+=48; k.fillText(t,x0,y); }); } else trait(x0,D,y+6); y+=74; });
 y+=24; police(35); texte("Avec nos remerciements, veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.",50);
 y=Math.max(y+60,H-400); k.fillText("Nom, signature et cachet :",850,y);
 var b=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.92); }); return PFSCANS.enPdf([new Uint8Array(await b.arrayBuffer())]); }

/* ===================== 2. la réponse ===================== */
var gouv=function(m){ return /@([a-z0-9-]+\.)*moselle\.gouv\.fr$/i.test(S(m.from&&m.from.emailAddress&&m.from.emailAddress.address)); };
/* le nom entier et le premier prénom, écrits en entier : « MARTIN » ne se lit pas dans « MARTINEZ » */
function trier(L,o){ var nom=norm(o.nom), pre=norm(o.prenom).split(" ")[0], d=Date.parse(o.depuis)||0; if(!nom) return null;
 return (L||[]).filter(function(m){ var t=" "+norm(m.subject+" "+m.bodyPreview)+" "; return !m.isDraft&&gouv(m)&&Date.parse(m.receivedDateTime)>d&&/laiss\w* ?pass/.test(t)&&t.indexOf(" "+nom+" ")>=0&&(!pre||t.indexOf(" "+pre+" ")>=0); })
  .sort(function(a,b){ return String(b.receivedDateTime).localeCompare(String(a.receivedDateTime)); }); }
async function lire(u,t){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Microsoft "+r.status); return r.json(); }
var EXEMPLE={id:"demo",quand:"",dit:"",pj:[{id:"demo",nom:"Laissez-passer.pdf"}]};
async function chercher(o){ if(o.demo) return Object.assign({},EXEMPLE,{quand:new Date().toISOString()});
 var t=await o.jeton(["Mail.ReadWrite"]), r=await lire(GR+"me/messages?$search="+encodeURIComponent('"from:moselle.gouv.fr"')+"&$select=id,subject,from,receivedDateTime,bodyPreview,isDraft,hasAttachments&$top=50",t), L=trier(r.value,o)||[], sec=null;
 for(var i=0;i<L.length&&i<5;i++){ var m=L[i], P=[]; if(m.hasAttachments) P=((await lire(GR+"me/messages/"+encodeURIComponent(m.id)+"/attachments?$select=id,name,contentType,size,isInline",t)).value||[]).filter(function(p){ return !p.isInline&&(/pdf/i.test(p.contentType||"")||/\.pdf$/i.test(p.name||"")); }).map(function(p){ return {id:p.id,nom:S(p.name)}; });
  if(P.length) return {id:m.id,quand:m.receivedDateTime,dit:"",pj:P};
  /* une réponse sans papier (« il manque… ») ne compte que si elle suit la dernière demande */
  if(!sec&&Date.parse(m.receivedDateTime)>(Date.parse(o.demande||o.depuis)||0)) sec={id:m.id,quand:m.receivedDateTime,dit:S(m.bodyPreview).slice(0,140),pj:[]}; }
 return sec; }

function style(){ if(document.getElementById("pflpS")) return; var s=document.createElement("style"); s.id="pflpS"; s.textContent=
 "#pflp{border:0;padding:0;margin:auto;width:min(760px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);border-radius:24px;background:#f5f5f7;color:#1d1d1f;overflow:hidden;font:17px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;text-align:left}#pflp[open]{display:flex;flex-direction:column}#pflp::backdrop{background:rgba(120,128,145,.45)}"
 +"#pflp .h{display:flex;gap:12px;align-items:flex-start;padding:20px 22px 12px}#pflp h2{flex:1;margin:0!important;font-size:25px!important;line-height:1.2}#pflp h2 small{display:block;margin-top:3px;font-size:16px;font-weight:500;color:#6e6e73}#pflp .x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:#e8e8ed;color:#424245;font-size:17px;cursor:pointer}"
 +"#pflp .c{flex:1;min-height:180px;overflow:auto;padding:4px 22px 12px}#pflp canvas,#pflp img{display:block;width:100%;height:auto;margin:0 0 12px;background:#fff;border-radius:8px;box-shadow:0 1px 5px rgba(0,0,0,.14)}#pflp .c p{color:#6e6e73}"
 +"#pflp .p{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 22px calc(18px + env(safe-area-inset-bottom));background:#fff}#pflp .p span{flex:1 0 100%;font-weight:600;color:#8a4b00}#pflp .p span:empty{display:none}#pflp .b{flex:1;min-height:52px;padding:0 18px;border:1.5px solid #dcdce1;border-radius:14px;background:#fff;color:#0060c0;font:inherit;font-weight:650;cursor:pointer}#pflp .b.go{flex:2;border-color:#0071e3;background:#0071e3;color:#fff}#pflp .b:disabled{border-color:#e4e5ea;background:#e4e5ea;color:#6b7080;cursor:default}#pflp button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}";
 document.head.appendChild(s); }
var pdfjs=null;
async function montrer(z,b,w){ if(!pdfjs){ pdfjs=await import(BASE+"lib/pdfjs/pdf.min.mjs"); pdfjs.GlobalWorkerOptions.workerSrc=BASE+"lib/pdfjs/pdf.worker.min.mjs"; }
 var doc=await pdfjs.getDocument({data:b.slice(0),isEvalSupported:false}).promise, l=Math.max(300,z.clientWidth-44)*Math.min(2,window.devicePixelRatio||1);
 for(var n=1;n<=doc.numPages&&w.isConnected;n++){ var pg=await doc.getPage(n), v=pg.getViewport({scale:l/pg.getViewport({scale:1}).width}), c=document.createElement("canvas"); c.width=v.width; c.height=v.height; c.setAttribute("role","img"); c.setAttribute("aria-label","Page "+n+" sur "+doc.numPages); await pg.render({canvasContext:c.getContext("2d"),viewport:v}).promise; z.appendChild(c); }
 doc.destroy(); }
async function faux(q){ var c=document.createElement("canvas"); c.width=827; c.height=1169; var k=c.getContext("2d"); k.fillStyle="#fff"; k.fillRect(0,0,827,1169); k.fillStyle="#1d1d1f"; k.textAlign="center"; k.font="700 34px Arial"; k.fillText("EXEMPLE DE LAISSEZ-PASSER",413,170); k.font="26px Arial"; k.fillText(q,413,250); k.fillStyle="#e5e5ea"; for(var i=0;i<12;i++) k.fillRect(100,350+i*52,i%4===3?380:627,12);
 var b=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.85); }); return PFSCANS.enPdf([new Uint8Array(await b.arrayBuffer())]); }

function ouvrir(m,o){ style(); var v=document.getElementById("pflp"); if(v) v.remove(); var w=document.createElement("dialog"), q=new Date(m.quand), F=[], occ=false, un=m.pj.length<2; w.id="pflp"; w.setAttribute("aria-labelledby","pflpT");
 w.innerHTML='<div class="h"><h2 id="pflpT">Le laissez-passer de '+esc(o.defunt)+' ?<small>Reçu de la préfecture le '+p2(q.getDate())+"/"+p2(q.getMonth()+1)+" à "+q.getHours()+" h "+p2(q.getMinutes())+'. Vérifiez le nom et la date. Si la cause du décès y est écrite, imprimez-le sans le ranger.</small></h2><button type="button" class="x" aria-label="Fermer">✕</button></div><div class="c" tabindex="0" aria-label="Le papier reçu"><p>Ouverture…</p></div><div class="p"><span role="alert"></span><button type="button" class="b im" disabled>🖨️ Imprimer</button><button type="button" class="b go" disabled>C\'est le bon, ranger</button></div>';
 document.body.appendChild(w); w.showModal(); var $=function(s){ return w.querySelector(s); }, go=$(".go"), im=$(".im"), z=$(".c"), dire=function(t){ $(".p span").textContent=t||""; }, fermer=function(){ if(!occ) w.remove(); };
 w.addEventListener("cancel",function(e){ e.preventDefault(); fermer(); }); $(".x").onclick=fermer;
 (async function(){ try{ var t=o.demo?"":await o.jeton(["Mail.ReadWrite"]); for(var i=0;i<m.pj.length;i++){ var b; if(o.demo) b=await faux(o.defunt); else { var r=await fetch(GR+"me/messages/"+encodeURIComponent(m.id)+"/attachments/"+encodeURIComponent(m.pj[i].id)+"/$value",{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Pièce "+r.status); b=new Uint8Array(await r.arrayBuffer()); } if(!w.isConnected) return; if(!i) z.innerHTML=""; await montrer(z,b,w); F.push({b:b}); }
   go.disabled=im.disabled=false; }catch(e){ console.warn("laissez-passer",e); if(w.isConnected) z.innerHTML="<p>Le papier ne s'affiche pas. Ouvrez le mail de la préfecture dans Outlook.</p>"; } })();
 im.onclick=function(){ F.forEach(function(f,i){ var t="Laissez-passer – "+o.defunt+(un?"":" "+(i+1)), f0=PFPRINT.ouvrir(t); if(!PFPRINT.pdf(f0,f.b,t)) PFPRINT.telecharger(new Blob([f.b],{type:"application/pdf"}),t+".pdf"); }); };
 go.onclick=async function(){ if(occ) return; occ=true; go.disabled=true; go.textContent="Rangement…"; dire("");
  try{ if(o.demo) await new Promise(function(r){ setTimeout(r,400); }); else { var t=await o.jeton(["Files.ReadWrite"]), dos=(o.test?"11 - APPLI BURKHARD/Scans/⚠ SUPPRIMER - essais/"+PFDOSSIER.nomDossier(o.nom):PFDOSSIER.dossier(o.nom)), n=q.getFullYear()+"-"+p2(q.getMonth()+1)+"-"+p2(q.getDate())+" – Laissez-passer";
    for(var i=0;i<F.length;i++) if(!F[i].ok){ var r=await fetch(GR+"me/drive/root:/"+(dos+"/"+n+(i?" "+(i+1):"")+".pdf").split("/").map(encodeURIComponent).join("/")+":/content?@microsoft.graph.conflictBehavior=rename",{method:"PUT",headers:{Authorization:"Bearer "+t,"Content-Type":"application/pdf"},body:new Blob([F[i].b],{type:"application/pdf"})}); if(!r.ok) throw new Error("OneDrive "+r.status); F[i].ok=true; } } }
  catch(e){ console.warn("rangement",e); occ=false; go.disabled=false; go.textContent="C'est le bon, ranger"; dire("Pas rangé : vérifiez la connexion et réessayez."); return; }
  occ=false; w.remove(); o.noter(); }; }

window.PFLPAPIER={lignes:lignes,feuille:feuille,trier:trier,chercher:chercher,ouvrir:ouvrir};
})();
