/* 29/12/2026 (l'agence) : la famille relit l'AVIS DE DÉCÈS avant qu'il parte (la nécrologie avait déjà sa relecture, pas l'avis).
   L'appli prépare le mail, une personne le relit et l'envoie. La réponse arrive par mail ou de vive voix : une personne touche « La famille a dit oui ».
   29/12/2026, le soir (l'agence : « en général, on le fait nous, sans l'envoyer à la famille ») : c'est un petit lien FACULTATIF, jamais une étape, et l'envoi n'attend jamais cette réponse.
   Seul cas à part, un FOND NEUTRE derrière la photo (lib/avis-fond.js) : une seule vérification avant que l'avis sorte (envoi, impression, partage), un toucher (PF - Réglementation, 29/12/2026) :
   la famille est d'accord avec la photo, et ce n'est pas celle d'un photographe professionnel (il garde ses droits, l'accord de la famille ne remplace pas le sien : CPI L. 121-1 et L. 122-4).
   C'est noté au journal du dossier (qui, quand, pour quoi). Redemandé si la photo, son fond ou son cadrage change, ou si l'avis va sur Facebook ou le site alors que ce n'était pas prévu ; pas pour une heure ou un lieu changé.
     d._phOk = { t: quand, v: le fond et le cadrage acceptés, u: où l'avis devait paraître } ; une autre photo l'efface (lib/avis-photo.js)
     d._famAv = quand le mail est parti à la famille     d._famOk = { t: quand, v: l'avis accepté }
   PFAVISFAM = { html(), accord() → Promise<true si l'avis peut sortir>, valable(), photoOk(), marque(x) }
   Se sert de d, avis, cap, up, esc, save, toast, inp, hhmm, renderStep, refreshAvis, manqueAvis, goField, PFAVIS, PFCADRE, necEnvoi de necro/index.html. */
(function(){
 "use strict";
 if(window.PFAVISFAM) return;
 var ouvert=null, enCours=false, demande=false;   /* ouvert = le défunt pour qui la case est dépliée */
 /* ce que la famille a sous les yeux : les lignes, les communes et la photo (cadrage et fond) */
 function marque(x){ var a=avis(x), t=JSON.stringify([a.nom,a.sous,a.deces,a.cer,a.suite,a.repose,PFAVIS.localites(x),PFCADRE.marque(x),x.photo==="1"]), h=5381; for(var i=0;i<t.length;i++) h=(h*33^t.charCodeAt(i))>>>0; return h.toString(36); }
 function valable(){ return !!(d._famOk&&d._famOk.v===marque(d)); }
 function quand(t){ var x=new Date(t), a=x.toDateString()===new Date().toDateString(); return (a?"aujourd'hui":"le "+x.getDate()+"/"+String(x.getMonth()+1).padStart(2,"0"))+" à "+hhmm(t); }
 var neutre=function(){ return d.photo==="1"&&d.phFond==="1"; };
 var ou=function(){ return ["papier"].concat(d.reseaux==="oui"?["Facebook"]:[],PFAVIS.siteOuvert()&&d.site==="oui"?["site"]:[]); };
 function photoOk(){ var o=d._phOk; return !!o&&o.v===PFCADRE.marque(d)&&ou().every(function(x){ return o.u.indexOf(x)>=0; }); }
 var famille=function(){ return d.famNom&&d.famNom.trim()?d.famCiv+" "+up(d.famNom.trim()):""; };
 var B=function(k,t,plein){ return '<button type="button" class="no-pf afB'+(plein?" ok":"")+'" data-af="'+k+'">'+t+'</button>'; }, L=function(k,t){ return '<button type="button" class="no-pf afL" data-af="'+k+'">'+t+'</button>'; };
 var CSS=".afB{display:block;width:100%;min-height:52px;margin:10px 0 0;padding:8px 14px;border:2px solid #0071e3;border-radius:14px;background:#fff;color:#0071e3;font:600 17px/1.25 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}.afB.ok{background:#0071e3;color:#fff}.afB:disabled{opacity:.55;cursor:default}.afL{min-height:44px;margin:2px 0 0;padding:0 4px;border:0;background:none;color:#0060c0;font:500 16px/1.2 Inter,Arial,sans-serif;cursor:pointer;box-shadow:none}.afS{margin:12px 0 0;padding:12px 14px;border-radius:12px;background:#f5f5f7;color:#1d1d1f;font-size:17px;line-height:1.4}.afS b{font-weight:600}.afS.bon{background:#e3f6e8}.afG{display:grid;grid-template-columns:120px 1fr;gap:0 10px}.afG>div:last-child{grid-column:1/-1}"
  +"dialog.afD{border:0;padding:24px;border-radius:22px;background:#fff;color:#1d1d1f;width:min(420px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.3)}dialog.afD::backdrop{background:rgba(0,0,0,.45)}.afD h2{margin:0 0 6px;font-size:22px;line-height:1.25;font-weight:700}.afD p{margin:0 0 6px;font-size:16px;line-height:1.45;color:#424245}.afD .afN{margin:8px 0 0;font-size:15px;text-align:center;color:#6e6e73}.afP{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}.afP figure{margin:0;text-align:center;font-size:15px;color:#6e6e73}.afP img{display:block;width:100%;height:min(210px,30dvh);object-fit:contain;margin:0 0 6px;border-radius:10px;background:#f5f5f7}";
 function style(){ if(document.getElementById("afCss")) return; var s=document.createElement("style"); s.id="afCss"; s.textContent=CSS; document.head.appendChild(s); }

 /* ---------- sur l'étape de l'avis ---------- */
 function dedans(){ style(); var v=valable(), change=d._famOk&&!v, form=ouvert===d;
  if(v) return '<div class="afS bon" role="status"><b>✅ La famille est d\'accord</b><br>'+quand(d._famOk.t)+'</div>'+L("annuler","Annuler");
  return (neutre()&&d._phOk&&photoOk()&&!d._doneAv?L("photo","✓ Photo acceptée par la famille : annuler")+"<br>":"")+(change?'<div class="afS" role="status"><b>L\'avis a changé</b> depuis l\'accord de la famille.</div>':d._famAv?'<div class="afS" role="status"><b>📩 Envoyé à la famille</b> '+quand(d._famAv)+'</div>':"")
   +(d._famAv||change?L("oui","✓ La famille a dit oui")+" ":"")
   +(form?'<div class="afG" style="margin-top:12px"><div><label>Civilité</label><select data-k="famCiv"><option'+(d.famCiv==="Madame"?" selected":"")+'>Madame</option><option'+(d.famCiv==="Monsieur"?" selected":"")+'>Monsieur</option></select></div><div>'+inp("famNom","Nom","DURAND")+'</div><div>'+inp("famMail","Mail de la famille","famille@exemple.fr","email")+'</div></div>'+B("mail","✉️ Préparer le mail")+L("fermer","Annuler")
    :d._famAv||change?L("ouvrir","Renvoyer l'avis à la famille"):L("ouvrir","👨‍👩‍👧 Faire relire à la famille (facultatif)")); }
 function html(){ return '<div id="avFam">'+dedans()+'</div>'; }
 function redire(){ if(document.getElementById("avFam")) renderStep(); }
 function noterOui(){ d._famOk={t:Date.now(),v:marque(d)}; save(); necEnvoi.noter("Avis de décès : la famille est d'accord","Fait",[famille(),"version "+d._famOk.v].filter(Boolean).join(" · ")); }
 function noterPhoto(){ d._phOk={t:Date.now(),v:PFCADRE.marque(d),u:ou()}; save(); necEnvoi.noter("Photo de l'avis de décès : la famille est d'accord","Fait",[famille(),"fond neutre derrière la photo","pas une photo de professionnel","pour : "+ou().join(", ")].filter(Boolean).join(" · ")); }
 document.addEventListener("click",function(ev){ var b=ev.target.closest?ev.target.closest("#avFam [data-af]"):null; if(!b) return; var a=b.dataset.af;
  if(a==="ouvrir"){ ouvert=d; redire(); var i=document.querySelector('#avFam [data-k="'+(d.famNom?"famMail":"famNom")+'"]'); if(i) i.focus({preventScroll:true}); }
  else if(a==="fermer"){ ouvert=null; redire(); }
  else if(a==="oui"){ var v=marque(d), bl=d; accord().then(function(ok){ if(!ok||d!==bl||marque(d)!==v) return; noterOui(); toast("✅ Accord de la famille noté"); redire(); }); }   /* fond neutre : la photo d'abord */
  else if(a==="photo"){ delete d._phOk; save(); necEnvoi.noter("Photo de l'avis de décès : accord de la famille annulé","Info"); toast("Accord retiré"); redire(); }
  else if(a==="annuler"){ delete d._famOk; save(); necEnvoi.noter("Avis de décès : accord de la famille annulé","Info"); toast("Accord retiré"); redire(); }
  else if(a==="mail") envoyer(b); });

 /* ---------- le mail à la famille ---------- */
 function qui(){ return (d.sexe==="F"?"Madame":"Monsieur")+" "+[cap(d.prenom),up(d.nom)].filter(Boolean).join(" "); }
 function textes(){ var n=(d.famNom||"").trim(); return {
   objet:"Avis de décès de "+qui()+" – à relire",
   avant:"Bonjour "+(d.famCiv||"Madame")+(n?" "+up(n):"")+",\n\nVoici l'avis de décès de "+qui()+".\n\nPouvez-vous bien vérifier les noms, les dates, les heures et les lieux ? Répondez-nous « OK » si tout vous convient, ou dites-nous ce qu'il faut corriger."
    +(neutre()?"\n\nNous avons mis un fond neutre derrière la photo. Le visage n'a pas été modifié. Cela vous convient-il ? Sinon, nous gardons la photo d'origine.":""),
   apres:"Merci beaucoup, et nous pensons bien à vous."}; }
 async function envoyer(b){ if(enCours) return; var m=(d.famMail||"").trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){ toast("✉️ Tapez d'abord le mail de la famille"); var i=document.querySelector('#avFam [data-k="famMail"]'); if(i) i.focus(); return; }
  var M=manqueAvis().filter(function(x){ return x[1]!=="reseaux"; })[0]; if(M){ toast("🔴 Il manque : "+M[0],7000); goField(M[1]); return; }
  enCours=true; b.disabled=true; b.textContent="⏳ Un instant…"; var t=textes(), v=marque(d), bl=d;
  try{ var ok=await necEnvoi.avisFamille({to:m,objet:t.objet,avant:t.avant,apres:t.apres}); if(ok===true&&d===bl){ d._famAv=Date.now(); if(d._famOk&&d._famOk.v!==v) delete d._famOk; ouvert=null; save(); } }
  catch(x){ console.warn("relecture de l'avis",x); toast("⚠️ Rien n'est parti : réessayez",9000); }
  finally{ enCours=false; redire(); } }

 /* ---------- avant que l'avis sorte ---------- */
 async function accord(){ if(!neutre()||photoOk()) return true; if(demande) return false; demande=true; try{ return await verifier(); }finally{ demande=false; } }
 async function verifier(){ style(); var b0=d; if(!PFFOND.pret(photoURL)) toast("⏳ La photo se prépare…"); await PFCADRE.prete(); if(d!==b0) return false; if(!neutre()) return true;   /* le fond n'a pas pu se faire : rien à demander */
  return new Promise(function(fin){ var D=document.createElement("dialog"), bl=d; D.className="afD no-pf"; D.setAttribute("aria-labelledby","afT");
   D.innerHTML='<h2 id="afT">La famille est d\'accord avec cette photo ?</h2><div class="afP"><figure><img src="'+photoURL+'" alt=""><figcaption>Photo reçue</figcaption></figure><figure><img src="'+(PFFOND.pret(photoURL)||photoURL)+'" alt=""><figcaption>Sur l\'avis</figcaption></figure></div>'
    +B("oui","Oui, et ce n'est pas une photo de professionnel",true)+B("fond","Garder le fond d'origine")+'<p class="afN">Photo d\'un professionnel : la famille doit avoir son accord pour la publier.</p>'+'<div style="text-align:center">'+L("non","Pas encore")+'</div>';
   document.body.appendChild(D); var clore=function(r){ D.close(); D.remove(); fin(r&&d===bl); if(r) redire(); };
   D.oncancel=function(e){ e.preventDefault(); clore(false); }; D.onkeydown=function(e){ e.stopPropagation(); };
   D.onclick=function(e){ var b=e.target.closest("[data-af]"); if(!b) return; e.stopPropagation(); var a=b.dataset.af; if(a==="non") return clore(false); if(a==="oui") noterPhoto(); if(a==="fond"){ d.phFond="0"; save(); refreshAvis(); } clore(true); };
   D.showModal(); }); }
 window.PFAVISFAM={html:html,accord:accord,valable:valable,photoOk:photoOk,marque:marque,textes:textes};
})();
