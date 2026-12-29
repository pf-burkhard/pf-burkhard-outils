/* 24/12/2026 (l'agence : développer les contrats obsèques) : « Y a-t-il un contrat obsèques ? » sur la page du défunt.
   Pourquoi : un tiers des obsèques en France sont payées par un contrat (DGCCRF, 7/12/2026), et les familles l'ignorent souvent.
   1) La famille répond : Oui · Non · Elle ne sait pas ;
   2) elle ne sait pas → on cherche chez AGIRA (gratuit, ouvert aux entreprises funéraires, avec l'accord de la famille et l'acte de décès) :
      la carte montre ce qu'il faut recopier, rien n'est envoyé d'ici ;
   3) les assureurs répondent sous 3 jours ouvrés, au bénéficiaire : la carte dit jusqu'à quand on attend, puis « Trouvé » ou « Aucun ».
   Ce n'est pas une vente : aucune offre, aucun prix, aucun mot sur un nouveau contrat à une famille en deuil.
   Rangé au « Journal dossiers » (Etape CTR), aucune colonne ni liste créée :
     Motif « rep=oui » · « rep=non » · « agira=1 » · « chez=<assureur> » · « rep=annule » (Corriger). Jamais de numéro de contrat ni de montant.
   Demandée seulement pour un décès de moins de 30 jours ; une réponse déjà donnée reste visible.
   28/12/2026 (l'agence, deux fois : « le contrat obsèques, il n'a pas besoin de prendre autant de place ») : la question tient en une petite ligne sans cadre ;
   répondu = une mention discrète sous le nom, on la touche pour corriger.
   PFCONTRAT.lire(lignes) → {rep, chez, agira, q} · PFCONTRAT.limite(date) → le 3e jour ouvré · PFCONTRAT.carte(élément, o) */
(function(){
 "use strict";
 if(window.PFCONTRAT) return;
 var AGIRA="https://formulaireobseques.agira.asso.fr/", JOURS=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], OUVERT={}, FAIT=0;   // FAIT : un double toucher ne doit pas tomber sur le bouton qui vient d'apparaître au même endroit
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var motif=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 var z=function(n){ return String(n).padStart(2,"0"); }, court=function(d){ return JOURS[d.getDay()]+" "+z(d.getDate())+"/"+z(d.getMonth()+1); };
 function quand(q){ var d=new Date(q.quand); if(isNaN(d)) return ""; return d.toDateString()===new Date().toDateString()?"aujourd'hui":"le "+court(d); }
 function limite(d){ var j=new Date(d.getFullYear(),d.getMonth(),d.getDate()), n=0;
   while(n<3){ j=new Date(j.getFullYear(),j.getMonth(),j.getDate()+1); if(j.getDay()>0&&j.getDay()<6&&!(window.PFFERIE&&PFFERIE.nom(j))) n++; } return j; }
 function lire(L){ var R={rep:"",chez:"",agira:null,q:null};
   (L||[]).filter(function(f){ return f&&f.Etape==="CTR"; }).slice().sort(function(a,b){ return String(a.Quand).localeCompare(String(b.Quand)); }).forEach(function(f){
     var q={quand:f.Quand,par:S(f.Par)}, r=motif(f.Motif,"rep"), c=motif(f.Motif,"chez");
     if(r==="annule"){ R={rep:"",chez:"",agira:null,q:null}; return; }
     if(motif(f.Motif,"agira")) R.agira=q;
     if(r){ R.rep=r; R.q=q; } if(c){ R.rep="oui"; R.chez=c; R.q=R.q||q; } });
   return R; }
 async function noter(x,o){ var r=await PFJOURNAL.noter(Object.assign({nom:o.nom,dossierId:o.dossierId,etape:"CTR",etat:"Fait"},x),{jeton:o.jeton}); if(r&&r.attente){ var e=new Error("attente"); e.attente=true; throw e; } return r; }
 function css(){ if(document.getElementById("pfctS")) return; var s=document.createElement("style"); s.id="pfctS";
  s.textContent=".pfct{padding:18px 22px;margin:14px 0}.pfct h2{margin:0}.pfct>p{margin:4px 0 0;color:#5b6b85;font-size:16px}.pfctB{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center}"
   +".pfct button,.pfct a.b{font:inherit;font-weight:650;font-size:16px;min-height:48px;border-radius:12px;padding:0 18px;cursor:pointer;border:1.5px solid #d2d2d7;background:#fff;color:#0071e3;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}.pfct a.b.p{background:#0071e3;border-color:#0071e3;color:#fff}.pfct button:disabled{opacity:.5}.pfct .an{border-color:transparent;background:none;color:#5b6b85;font-weight:500;padding:0 10px}"
   +".pfctL{display:flex;align-items:center;gap:12px;min-height:56px;border-top:1px solid #f0f0f2}.pfctL:first-of-type{margin-top:12px}.pfctL span{width:104px;flex:none;color:#5b6b85;font-size:15px}.pfctL b{flex:1;min-width:0;font-size:17px;font-weight:650;overflow-wrap:anywhere}.pfctL b.v{color:#8a4b00;font-weight:500}"
   +".pfct input{font:inherit;font-size:17px;min-height:48px;border:1px solid #d2d2d7;border-radius:12px;padding:0 14px;flex:1;min-width:180px;max-width:360px;color:inherit;background:#fff}.pfct label{display:block;margin-top:14px;font-weight:600;font-size:15px;color:#5b6b85}.pfct label+.pfctB{margin-top:6px}"
   +".pfctM{color:#b25000!important;font-weight:600}.pfctM:empty{display:none}.pfct.un{display:flex;flex-wrap:wrap;align-items:center;gap:0 6px;padding:0 6px;margin:4px 0 -6px;background:none!important;box-shadow:none!important;border:0!important}.pfctQ{font-size:15px;font-weight:500;color:#5b6b85}.pfct.un .pfctB{margin:0;gap:0;flex-wrap:nowrap}.pfct.un button{flex:none!important;border-color:transparent;background:none;font-size:15px;min-height:44px;padding:0 9px}.pfctP{display:inline-flex;align-items:center;font:inherit;font-size:15px;font-weight:500;color:#5b6b85;background:none;border:0;padding:0;margin:0;min-height:44px;cursor:pointer;text-align:left}.pfctP u{color:#0071e3;text-decoration:none;margin-left:6px}@media (max-width:640px){.pfctB>button:not(.an),.pfctB>a.b{flex:1 1 auto}}";
  document.head.appendChild(s); }
 var B=function(k,t,c){ return '<button type="button" data-ct="'+k+'"'+(c?' class="'+c+'"':"")+'>'+t+'</button>'; };
 function vue(o,R){ var N=o.nomDe||S, qui=function(q){ return q?[quand(q),N(q.par)].filter(Boolean).join(" · "):""; }, H=function(t,p){ return '<h2>'+t+'</h2>'+(p?'<p>'+p+'</p>':""); }, corr=B("corriger","Corriger","an");
   if(R.rep==="oui") return H("📄 "+(R.chez?"Contrat obsèques chez "+esc(R.chez):"Il y a un contrat obsèques"),R.chez?"Appeler l'assureur avant de finir le devis : il dit ce qui est prévu et ce qu'il paie.":esc(qui(R.q)))
     +(R.chez?'<div class="pfctB">'+corr+B("fermer","Fermer","an")+'</div>':'<label for="pfctC">Chez qui ?</label><div class="pfctB"><input id="pfctC" autocomplete="off" maxlength="60" placeholder="ex. JPV, une banque, un assureur">'+B("chez","Noter")+corr+'</div>');
   if(R.rep==="non") return H("📄 Pas de contrat obsèques","")+'<div class="pfctB">'+corr+B("fermer","Fermer","an")+'</div>';
   if(R.agira){ var l=limite(new Date(R.agira.quand)), tard=new Date()>new Date(l.getFullYear(),l.getMonth(),l.getDate()+1);
     return H("📄 Contrat obsèques : on cherche",tard?"La réponse devait arriver "+esc(court(l))+" au plus tard. Demander à la famille.":"Demandé à AGIRA "+esc(qui(R.agira))+". L'assureur répond à la famille, "+esc(court(l))+" au plus tard.")
      +'<div class="pfctB">'+B("oui","Contrat trouvé")+B("non","Aucun contrat")+corr+'</div>'; }
   if(OUVERT[o.nom]) return H("📄 Chercher son contrat","Gratuit. Il faut l'accord de la famille et l'acte de décès.")
     +[["Nom",o.def.nom],["Prénom",o.def.prenom]].concat(o.def.nee?[["Nom de naissance",o.def.nee]]:[],[["Décès",o.def.dd],["Naissance",o.def.dn],["Né(e) à",""]]).map(function(x){ return '<div class="pfctL"><span>'+x[0]+'</span>'+(x[1]?'<b>'+esc(x[1])+'</b><button type="button" data-cp="'+esc(x[1])+'" aria-label="Copier : '+x[0]+'">Copier</button>':'<b class="v">à demander à la famille</b>')+'</div>'; }).join("")
     +'<div class="pfctB"><a class="b p" href="'+AGIRA+'" target="_blank" rel="noopener">Ouvrir AGIRA ↗</a>'+B("agira","✓ Demande faite")+B("fermer","Annuler","an")+'</div>';
   return '<span class="pfctQ">Contrat obsèques\u00a0?</span>'+'<div class="pfctB">'+B("oui","Oui")+B("non","Non")+B("chercher","Ne sait pas")+'</div>'; }
 /* répondu : la mention sous le nom (o.sous = la ligne sous le nom) */
 function mention(o,R,el){ if(!o.sous) return; var m=document.getElementById("pfctP"), t=R.rep==="non"?"Pas de contrat obsèques":R.rep==="oui"&&R.chez?"Contrat obsèques : "+R.chez:"";
   if(!t){ if(m) m.remove(); return; } if(!m){ m=document.createElement("button"); m.type="button"; m.id="pfctP"; m.className="pfctP no-pf"; } if(m.previousElementSibling!==o.sous) o.sous.after(m);
   m.innerHTML=esc(t)+"<u>Corriger</u>"; m.onclick=function(){ if(Date.now()-FAIT<600) return; OUVERT[o.nom]=1; carte(el,o); var D=el.closest("details"); if(D) D.open=true; el.scrollIntoView({block:"center",behavior:"smooth"}); }; }
 /* o = {nom, dossierId, jou (null = pas lu), nomDe, jeton, apres, def:{nom,prenom,nee,dd,dn}, deces:Date|null, obs:Date|null} */
 function carte(el,o){ if(!el) return; var R=lire(o.jou), t=o.deces||o.obs, vieux=t&&Date.now()-t>30*864e5;
   if(!o.jou||(vieux&&!R.rep&&!R.agira)){ el.hidden=true; el.innerHTML=""; mention(o,{},el); return; }
   css(); mention(o,R,el); var clos=(R.rep==="non"||R.rep==="oui"&&R.chez)&&!OUVERT[o.nom]; if(clos){ el.hidden=true; el.innerHTML=""; return; }
   el.hidden=false; el.className="pfct no-pf"+(!R.rep&&!R.agira&&!OUVERT[o.nom]?" un":" card");
   var c=el.querySelector("#pfctC"), garde=c?c.value:"", actif=c&&document.activeElement===c;
   el.innerHTML=vue(o,R)+'<p class="pfctM" role="status"></p>';
   c=el.querySelector("#pfctC"); if(c&&garde){ c.value=garde; if(actif) c.focus(); }
   var dire=function(x){ el.querySelector(".pfctM").textContent=x; };
   var LIB={oui:["Contrat obsèques : oui","rep=oui"],non:["Contrat obsèques : aucun","rep=non"],agira:["Contrat obsèques : recherche demandée à AGIRA","agira=1"],corriger:["Contrat obsèques : réponse corrigée","rep=annule"]};
   async function faire(k){ if(el.dataset.occ) return; var x=LIB[k];
     if(k==="chez"){ var v=S(el.querySelector("#pfctC").value).replace(/[;=]/g," "); if(!v){ dire("Écrivez le nom de l'assureur ou de la banque."); el.querySelector("#pfctC").focus(); return; } x=["Contrat obsèques chez "+v,"chez="+v]; }
     el.dataset.occ="1"; el.querySelectorAll("button").forEach(function(b){ b.disabled=true; });
     try{ await noter({libelle:x[0],motif:x[1]},o); FAIT=Date.now(); delete OUVERT[o.nom]; var i=el.querySelector("#pfctC"); if(i) i.value=""; delete el.dataset.occ; if(o.apres) await o.apres(); }
     catch(e){ delete el.dataset.occ; el.querySelectorAll("button").forEach(function(b){ b.disabled=false; });
       dire(e&&e.attente?"⚠️ Pas encore enregistré : cet ordinateur n'est pas relié à contact@. Ce sera fait dès qu'il sera relié.":"⚠️ Pas enregistré : réessayez."); } }
   el.onclick=async function(e){ var b=e.target.closest("button"); if(!b||b.disabled||Date.now()-FAIT<600) return;
     if(b.dataset.cp){ try{ await navigator.clipboard.writeText(b.dataset.cp); b.textContent="✓ Copié"; }catch(x){ dire("La copie n'a pas marché : à recopier à la main."); } return; }
     var k=b.dataset.ct; if(k==="chercher"||k==="fermer"){ if(k==="fermer") delete OUVERT[o.nom]; else OUVERT[o.nom]=1; carte(el,o); return; } faire(k); };
   el.onkeydown=function(e){ if(e.key==="Enter"&&e.target.id==="pfctC"){ e.preventDefault(); faire("chez"); } }; }
 window.PFCONTRAT={lire:lire,limite:limite,carte:carte};
})();
