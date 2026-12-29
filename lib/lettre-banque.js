/* 29/12/2026 (l'agence : « tout simplifier », la lettre à la banque choisie pour commencer) : LA LETTRE À LA BANQUE, depuis la page d'un défunt.
   La banque peut régler les obsèques avec les comptes du défunt : la personne qui les organise le demande, sans être forcément héritière
   (Code monétaire et financier, L. 312-1-4). La lettre est déjà écrite avec ce que le dossier sait ; la famille la complète et la signe.
   - Rien à taper : pas de montant (c'est celui de la facture jointe, faite dans AVA), et ce que le dossier ne sait pas devient une ligne à remplir à la main.
   - Deux pages : la lettre, puis ce que la famille fait avec. L'aperçu est la feuille elle-même ; une question, « Pas encore » ou « Oui, imprimer ».
   - Rien n'est promis : certaines banques paient l'entreprise, d'autres remboursent une facture déjà réglée. Rien n'est envoyé.
   - La facture seule compte pour la banque (ni devis, ni bon de commande) : on n'imprime qu'une fois la commande signée et la facture faite. AVA seul le sait, la question se pose donc au moment d'imprimer.
   - Le plafond (arrêté du 3 décembre 2024, article 1, modifié par l'arrêté du 24 décembre 2025) change chaque année : PLAFOND porte son année. Une autre année, la feuille renvoie à la banque au lieu d'un chiffre périmé.
   - Journal dossiers : UNE ligne par défunt, Etape BANQUE, sans nom de la famille ni montant.
   Se charge après le script de dossier.html et se sert de ses fonctions (sait, jouDe, scJournal, peindre…).
   PFBANQUE.tuile(d) l'état sous la tuile (appelé par voir()) · PFBANQUE.ouvrir(d) · PFBANQUE.html(x) la feuille */
(function(){
 "use strict";
 if(window.PFBANQUE) return;
 const PLAFOND={an:2026,texte:"5 965 €"};                       // à changer ici chaque début d'année (Légifrance, JORFTEXT000050731072)
 const T=v=>String(v??"").replace(/\s+/g," ").trim(), e=v=>T(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 let D=null, W=null, occupe=false;

 /* ---------- ce que le dossier sait ---------- */
 const jour=(...l)=>{ for(const v of l){ const s=T(v); if(!s) continue; const x=typeof s==="string"&&pJour(s)||null, q=x&&!isNaN(x)?x:new Date(/^\d{4}-/.test(s)?s:NaN); if(!isNaN(q)) return (q.getDate()===1?"1er":q.getDate())+" "+q.toLocaleDateString("fr-FR",{month:"long",year:"numeric"}); } return ""; };
 function lu(d){ const k=sait(d).k||{}, i=d.inf||{}, s=d.sais&&d.sais.d||{}, l=d.loc||{};
  return {qui:nomDe(d),deces:jour(d.dd,i.Deces,s.deces,l.deces),fam:T(k.fam||s.fam||l.fam).replace(/\s*[,(].*$/,""),tel:T(k.famTel||s.famTel||l.famTel||(window.PFTELFAM?PFTELFAM.lire(nomDe(d)):"")),base:new URL("./",location.href.split("#")[0]).href,an:new Date().getFullYear()}; }

 /* ---------- la feuille : A4, noir et blanc, sans aplat ---------- */
 function html(x){ const trou=mm=>'<u style="width:'+mm+'mm"></u>', ou=(v,mm)=>v?"<b>"+e(v)+"</b>":trou(mm), tel=v=>window.PFTELP?PFTELP.papier(v):v,
   cases=L=>'<ul>'+L.map(t=>"<li>"+t+"</li>").join("")+"</ul>";
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=794"><title>Lettre à la banque – '+e(x.qui)+"</title><style>"
   +"@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#000}body{font:13.5pt/1.5 'Helvetica Neue',Helvetica,Arial,sans-serif}"
   +".p{width:210mm;height:296mm;padding:17mm 20mm 14mm;display:flex;flex-direction:column;gap:7mm;overflow:hidden;break-after:page}.p:last-child{break-after:auto;gap:5mm;padding-top:14mm}"
   +"p,h1,h2,ul,ol{margin:0}u{display:inline-block;max-width:100%;height:8mm;border-bottom:.3mm solid #000;text-decoration:none;vertical-align:baseline}.l{line-height:1.75}.r{margin-left:85mm}"
   +"ul{list-style:none;padding:0}ul li{margin:1.6mm 0}ul li:before{content:'';display:inline-block;width:4.4mm;height:4.4mm;border:.35mm solid #000;margin-right:3mm;vertical-align:-.7mm}"
   +".si{margin-left:85mm;height:30mm}.bas{margin-top:auto}h2{font-size:16pt;margin-bottom:2mm}.lo{display:block;width:72mm;margin:0 auto}h1{font:400 27pt/1.15 Georgia,'Times New Roman',serif;text-align:center}"
   +"ol{padding-left:7mm}ol li{margin:2.5mm 0;padding-left:1mm}.ca{border:.4mm solid #000;border-radius:3mm;padding:4.5mm 6mm}.ag{border-top:.35mm solid #000;padding-top:4mm;display:flex;justify-content:space-between}.ag b{display:block}.ag .t{font-size:15pt}"
   +"@media screen{.p+.p{border-top:1px solid #ccc}}</style></head><body>"
   +'<section class="p"><p class="l">'+ou(x.fam,95)+"<br>Adresse : "+trou(140)+"<br>"+trou(163)+"<br>Téléphone : "+(x.tel?e(tel(x.tel)):trou(60))+"</p>"
   +'<p class="l r">Banque : '+trou(62)+"<br>Le "+trou(45)+"</p>"
   +"<p><b>Objet : règlement des frais d’obsèques</b></p><p>Madame, Monsieur,</p>"
   +"<p>J’organise les obsèques de "+ou(x.qui,90)+", dont le décès est survenu le <span style='white-space:nowrap'>"+ou(x.deces,45)+".</span></p>"
   +"<p>Je vous demande de régler la facture jointe des Pompes Funèbres BURKHARD avec les comptes ouverts à son nom, dans la limite d’un montant fixé par l’État et de l’argent disponible sur le compte (article L. 312‑1‑4 du Code monétaire et financier).</p>"
   +"<p>Merci de verser cette somme directement aux Pompes Funèbres BURKHARD ou, si ce n’est pas possible, de me la rembourser sur mon compte.</p>"
   +"<p>Je vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.</p><p class=\"si\">Signature</p>"
   +'<div class="bas"><b>Pièces jointes</b>'+cases(["La facture des obsèques","L’acte de décès","La copie de ma pièce d’identité","Le RIB des Pompes Funèbres BURKHARD, s’il n’est pas sur la facture"])+"</div></section>"
   +'<section class="p"><img class="lo" src="'+e(x.base||"")+'logo-feuille.png" alt="Pompes Funèbres BURKHARD"><h1>La banque peut régler les obsèques avec les comptes du défunt</h1>'
   +"<p>Vous n’avez pas toujours besoin d’avancer cet argent, même si les comptes sont bloqués. Il n’est pas obligatoire d’être de la famille ou héritier. Il faut être la personne qui a qualité pour organiser les obsèques, en général la plus proche du défunt. La banque peut demander un justificatif.</p>"
   +'<div class="ca"><h2>'+(x.an===PLAFOND.an?"Jusqu’à "+PLAFOND.texte+" en "+PLAFOND.an:"Jusqu’à un montant fixé par l’État")+"</h2><p>"+(x.an===PLAFOND.an?"":"Il change chaque année : la banque vous dira le montant. ")+"Il faut assez d’argent sur les comptes.</p></div>"
   +"<div><h2>Comment faire</h2><ol><li>Complétez la lettre, datez-la et signez-la.</li><li>Appelez la banque <b>avant de régler la facture</b> : « Pouvez-vous payer directement les pompes funèbres ? »</li><li>Remettez-lui la lettre et les pièces jointes, jamais le certificat médical de décès.</li><li>Dites-nous sa réponse.</li></ol></div>"
   +'<p class="ca">Certaines banques nous paient directement. D’autres demandent une facture déjà réglée, puis vous remboursent : joignez alors votre RIB.</p><p>Ce modèle est gratuit et facultatif. <b>La banque décide</b> selon les pièces, le solde du compte et le plafond légal. Si elle ne paie pas tout, la personne qui a signé la commande reste redevable du reste.</p>'
   +'<div class="ag bas"><span><b>Behren-lès-Forbach</b><b class="t">03-87-87-00-21</b></span><span style="text-align:right"><b>Forbach</b><b class="t">03-87-88-29-64</b></span></div></section></body></html>'; }

 /* ---------- la fenêtre : la feuille, et un bouton ---------- */
 function fenetre(){ if(W) return; const s=document.createElement("style");
  s.textContent="#pBq{width:min(620px,calc(100vw - 24px));max-width:none;height:min(920px,calc(100dvh - 24px));max-height:none;padding:0;border:0;border-radius:24px;background:#f5f5f7;color:#1d1d1f;overflow:hidden}#pBq[open]{display:flex;flex-direction:column}#pBq::backdrop{background:rgba(0,0,0,.35)}"
   +"#pBq .bqH{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 12px 10px 22px}#pBq h2{margin:0;font-size:20px}#pBq .bqX{width:44px;height:44px;border:0;border-radius:50%;background:#e8e8ed;color:#1d1d1f;font-size:17px;cursor:pointer}"
   +"#pBq .bqV{flex:1;min-height:0;overflow:auto;padding:0 16px;-webkit-overflow-scrolling:touch}#pBq .bqP{position:relative;overflow:hidden;margin:0 auto;background:#fff;border-radius:6px;box-shadow:0 1px 8px rgba(0,0,0,.14)}#pBq iframe{border:0;width:794px;height:2240px;transform-origin:0 0;display:block;background:#fff;pointer-events:none}"
   +"#pBq .bqB{padding:14px 16px calc(14px + env(safe-area-inset-bottom))}#pBq .bqQ{margin:0 0 10px;text-align:center;font-size:18px;font-weight:600}#pBq .bqR{display:flex;gap:10px}#pBq .bqNo{flex:1;min-height:52px;border:0;border-radius:14px;background:#e8e8ed;color:#1d1d1f;font-family:inherit;font-size:18px;font-weight:600;cursor:pointer}#pBq .bqGo{flex:1.4;min-height:52px;border:0;border-radius:14px;background:#0071e3;color:#fff;font-family:inherit;font-size:18px;font-weight:600;cursor:pointer}#pBq .bqGo:disabled{opacity:.6}#pBq button:focus-visible{outline:3px solid rgba(0,113,227,.45);outline-offset:2px}#pBq .bqE{margin:0;font-size:15px;color:#b3261e;text-align:center}#pBq .bqE:not(:empty){margin-top:10px}"
   +"@media print{#pBq{display:none!important}}";
  document.head.appendChild(s); W=document.createElement("dialog"); W.id="pBq"; W.className="no-pf"; W.setAttribute("aria-labelledby","pBqT");
  W.innerHTML='<div class="bqH"><h2 id="pBqT">Lettre à la banque</h2><button type="button" class="bqX" aria-label="Fermer">✕</button></div><div class="bqV" tabindex="0" aria-label="Aperçu"><div class="bqP"><iframe title="Aperçu de la lettre" tabindex="-1"></iframe></div></div><div class="bqB"><p class="bqQ">Commande signée et facture faite ?</p><div class="bqR"><button type="button" class="bqNo">Pas encore</button><button type="button" class="bqGo">Oui, imprimer</button></div><p class="bqE" role="alert"></p></div>';
  document.body.appendChild(W); W.querySelector(".bqX").onclick=()=>W.close(); W.querySelector(".bqNo").onclick=()=>W.close(); W.querySelector(".bqGo").onclick=imprimer; W.addEventListener("click",ev=>{ if(ev.target===W) W.close(); });
  addEventListener("resize",()=>{ if(W.open) taille(); }); }
 function taille(){ const v=W.querySelector(".bqV"), c=getComputedStyle(v), z=Math.min(1,(v.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight))/794), p=W.querySelector(".bqP"), f=W.querySelector("iframe"); f.style.transform="scale("+z+")"; p.style.width=Math.floor(794*z)+"px"; p.style.height=Math.floor(2240*z)+"px"; }
 function ouvrir(d){ fenetre(); D=d; W.querySelector(".bqE").textContent=""; W.querySelector("iframe").srcdoc=html(lu(d)); if(!W.open) W.showModal(); taille(); W.querySelector(".bqV").scrollTop=0; W.querySelector(".bqGo").focus({preventScroll:true}); }

 async function imprimer(){ if(occupe||!D) return; const d=D, b=W.querySelector(".bqGo"), er=W.querySelector(".bqE"); occupe=true; b.disabled=true; er.textContent="";
  const page=html(lu(d)).replace("</body>","<script>onload=()=>setTimeout(()=>print(),150)<\/script></body>"); let w=null;
  try{ w=window.open("","_blank"); }catch(x){}                                                    // tout de suite, dans le clic : sinon le navigateur bloque l'onglet
  if(w){ w.document.write(page); w.document.close(); }
  else { const f=document.createElement("iframe"); f.title="Lettre à imprimer"; f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden"; document.body.appendChild(f); f.contentDocument.open(); f.contentDocument.write(page); f.contentDocument.close(); setTimeout(()=>f.remove(),120000); }
  try{ await noter(d); }catch(x){ console.warn("lettre à la banque : journal",x); er.textContent="La lettre s'ouvre, mais ce n'est pas noté dans le dossier : vérifiez la connexion."; }
  finally{ setTimeout(()=>{ occupe=false; b.disabled=false; },1500); } }

 /* ---------- le Journal : une seule ligne par défunt, remise à jour ---------- */
 const ligne=d=>PLUS.jou?jouDe(d).filter(f=>f.Etape==="BANQUE"&&f.Etat!=="Annulé").sort((a,b)=>Date.parse(b.Quand)-Date.parse(a.Quand))[0]||null:null;
 async function noter(d){ if(!DEMO&&CONN!=="ok") throw new Error("pas connecté"); const P=ligne(d), f={Libelle:"Lettre à la banque imprimée",Etat:"Fait",Par:(()=>{ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(x){ return ""; } })(),Quand:new Date().toISOString()};
  if(P&&P._id){ await scJournal(f,P._id); Object.assign(P,f); }
  else { const g={Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etape:"BANQUE",Origine:"Appli",...f}, id=await scJournal(g); g._id=id; if(PLUS.jou&&!PLUS.jou.some(x=>x._id===id)) PLUS.jou.unshift(g); }
  peindre(); }

 function tuile(d){ const s=$("sBq"); if(s) s.textContent=ligne(d)?"✓ Imprimée":""; }
 { const t=$("tBq"); if(t){ t.addEventListener("click",ev=>{ ev.preventDefault(); if(CUR) ouvrir(CUR); }); t.addEventListener("keydown",ev=>{ if(ev.key===" "){ ev.preventDefault(); t.click(); } }); } }
 addEventListener("hashchange",()=>{ if(W&&W.open) W.close(); });
 window.PFBANQUE={tuile,ouvrir,html};
 if(CUR) tuile(CUR);
})();
