/* 22/12/2026 : deux aides autour de la page Nécro & avis. La page elle-même ne change pas (l'agence 8 h 14 : « le responsable de Forbach est habitué,
   il faut juste l'améliorer ») : mêmes étapes, même ordre, mêmes boutons, depuis l'accueil comme depuis un défunt.
   1) la barre du bas dit CE QUI manque (« photo, réseaux »), plus « 1 correction » (PFNECMANQUE) ;
   2) « ✏️ Corriger » sur la page du défunt (corriger=1), quand la nécro est déjà partie : l'heure, le lieu, ce qui change est surligné,
      « Renvoyer » avec la mention RECTIFICATION. « Autre chose à corriger » ouvre les étapes habituelles.
   Chargé à la fin de necro/index.html (utilise d, cur, STEPS, MODE, state, build, avis, renderStep, renderSide, goStep de la page). */
(function(){
 "use strict";
 if(window.PFNECRAP) return;
 var A_NEC=MODE!=="avis"&&MODE!=="mort", A_AV=MODE!=="necro"&&MODE!=="mort";
 var NOMS=Object.assign({},MISSLAB,{photo:"photo",photoDrop:"photo à déposer",parCommune:"commune de parution",parDate:"date de parution",sexe:"Monsieur ou Madame",dob:"naissance",repose:"lieu de repos",ceremType:"type d'obsèques",cerDate:"date des obsèques",cerHeure:"heure des obsèques",cerLieu:"lieu des obsèques",cerCommune:"commune des obsèques",suite:"inhumation ou crémation",cimetiere:"cimetière",dod:"date du décès",nom:"NOM",prenom:"prénom",mDate:"date de parution",mPhoto:"avec ou sans photo",mFeuille:"feuille de la famille",mAg:"agence"});
 function manques(){ var L=[], n=0; blocking(state().C).forEach(function(c){ if(isMiss(c)||c.f.indexOf("photoDrop")>=0) c.f.forEach(function(k){ var x=NOMS[k]||k; if(!L.some(function(y){ return y.t===x; })) L.push({k:k,t:x}); }); else if(c.f.indexOf("parDate")>=0) L.push({k:"parDate",t:"une autre date de parution"}); else { n++; L.push({k:c.f[0],t:"",m:c.m}); } });
   if(n){ var p=L.find(function(x){ return x.m; }); L=L.filter(function(x){ return !x.m; }); L.push({k:p.k,t:n+" correction"+(n>1?"s":"")}); }
   if(A_AV&&!reseauxOk()) L.push({k:"reseaux",t:"réseaux"});
   if(A_AV&&!d.repose&&!L.some(function(x){ return x.k==="repose"; })) L.push({k:"repose",t:"lieu de repos"});
   if(A_AV&&d.repose&&!publicOk()&&(d._doneAv||!window.PFNECRAP)) L.push({k:publicManque(d).k,t:"à partir du"});   /* corriger la nécro seule (avis pas encore parti) : l'avis ne la retient pas */
   return L; }
 window.PFNECMANQUE=function(){ return manques().map(function(x){ return x.t; }); };

 /* la barre suit aussi ce que la page remplit toute seule (reprise du dossier) */
 var cote=renderSide; renderSide=function(){ cote(); document.dispatchEvent(new Event("pfnav-maj")); };

 var H=new URLSearchParams(location.hash.slice(1)), Q=new URLSearchParams(location.search);
 if(H.get("corriger")!=="1"||!(H.get("defunt")||Q.get("defunt"))) return;
 var DEMO=!!(window.PFJOURNAL&&PFJOURNAL.demo()), RAP=true, AUTRE={}, ONG="n", ENVOI=false;
 var iS=function(id){ return STEPS.findIndex(function(s){ return s.id===id; }); };
 var AV=iS("avis"), idG=function(id){ var i=iS(id); return i<0?0:i; };
 var vieux={renderStep:renderStep,goStep:goStep,renderSide:renderSide};

 /* ---------- présentation ---------- */
 var st=document.createElement("style"); st.textContent=
   "body.nRap .nlBtns,body.nRap .nlCap,body.nRap .nlHint,body.nRap .nlTop .dosbar,body.nRap .prog,body.nRap #score,body.nRap #hlBox{display:none!important}body.nl.nRap #modes{display:none!important}"
  +"body.nRap .nlTop h1{margin-bottom:14px}#nrRet{display:none}body.nPlein #nrRet{display:inline-flex}"
  +".nrC{background:#fff;border-radius:18px;padding:20px 22px;margin:0 0 16px}.nrC .lb,.nrC label{display:block;font-size:17px!important;font-weight:650!important;color:#1d2b4a!important;margin:22px 0 10px!important}.nrC .lb:first-child,.nrC>label:first-child{margin-top:0!important}"
  +".nrP{display:flex;flex-wrap:wrap;gap:10px}.nrP button{flex:1 1 auto;min-height:52px;border:1.5px solid #d2d2d7;background:#fff;color:#1d2b4a;border-radius:14px;padding:0 18px;font:inherit;font-weight:650;font-size:17px;cursor:pointer}.nrP button.on{border-color:#0071e3;background:#e8f1fd;color:#0071e3}.nrP button.on:before{content:'✓ '}"
  +".nrC input[type=text],.nrC input[type=time],.nrC input:not([type]),.nrC input[data-dk]{width:100%!important;max-width:none!important;min-height:54px;border:1.5px solid #d2d2d7!important;background:#fff!important;border-radius:14px!important;font-size:18px!important;padding:0 16px!important;box-sizing:border-box}.nrC .dwrap{max-width:none}.nrX{margin-top:10px}.nrX>label{display:none!important}"
  +".nrB,#nrRet{font:inherit;font-weight:650;font-size:16px;min-height:46px;border-radius:12px;padding:0 16px;cursor:pointer;border:1.5px solid #d2d2d7;background:#fff;color:#0071e3;align-items:center}.nrT{display:flex;gap:8px;margin:0 0 12px}.nrT button{flex:1;min-height:44px;border:0;border-radius:12px;background:#f2f2f7;color:#1d2b4a;font:inherit;font-weight:650;font-size:16px;cursor:pointer}.nrT button.on{background:#e8f1fd;color:#0071e3}"
  +".nrTag{display:inline-block;background:#fff4e5;color:#8a4b00;border-radius:8px;padding:5px 12px;font-weight:700;font-size:14px;letter-spacing:.04em;margin-bottom:10px}.nrS{margin:-8px 0 14px;color:#5b6b85;font-size:16px}"
  +"body.nRap #paper mark.v{background:none}body.nRap #paper mark.v.chg{background:#ffe08a;border-radius:4px;padding:0 3px}body.nRap .step{display:block}body.nRap .step>h2{display:none!important}"
  +"@media (max-width:820px){.nrC{padding:18px 16px}.nlTop{padding-top:16px}}";
 document.head.appendChild(st);
 var ret=document.createElement("button"); ret.type="button"; ret.id="nrRet"; ret.textContent="‹ La correction"; ret.onclick=function(){ retour(); };
 function poserRet(){ var c=document.querySelector(".nlCol"); if(!c){ setTimeout(poserRet,150); return; } var h=c.querySelector("h1"); if(!ret.parentNode) h.insertAdjacentElement("afterend",ret); titre(); }
 function titre(){ var h=document.querySelector(".nlCol h1"); if(!h) return; var c=RAP; h.innerHTML=c?(MODE==="avis"?"Corriger l'avis":"Corriger la nécro"):MODE==="both"?"Nécro &amp; avis":MODE==="necro"?"Nécro":"Avis de décès";
   var B=document.querySelector("#pfNav .ev"); if(B){ B.dataset.t=B.dataset.t||B.innerHTML; if(c) B.textContent="Renvoyer"; else if(B.textContent==="Renvoyer") B.innerHTML=B.dataset.t; }
   var s=document.getElementById("nrS"); if(!s){ s=document.createElement("p"); s.id="nrS"; s.className="nrS"; h.insertAdjacentElement("afterend",s); } var t=c?Math.max(+d._doneNec||0,+d._doneAv||0):0; s.textContent=t?"Envoyée "+quand(t):""; s.style.display=t?"":"none"; }
 function quand(t){ var x=new Date(t), a=x.toDateString()===new Date().toDateString(); return (a?(x.getHours()<12?"ce matin":"aujourd'hui"):"le "+x.getDate()+"/"+String(x.getMonth()+1).padStart(2,"0"))+" à "+hhmm(t); }

 /* ---------- ce qui est parti, ce qui manque ---------- */
 var parti=function(){ return A_NEC&&!!d._doneNec||A_AV&&!!d._doneAv; };

 /* ---------- la correction : ce qui a changé depuis l'envoi ---------- */
 var nu=function(x){ var o={}; for(var k in x) if(k.charAt(0)!=="_"&&k!=="rectif") o[k]=x[k]; return JSON.parse(JSON.stringify(o)); };
 function avant(){ if(!d._avant){ d._avant=nu(d); save(); } return d._avant; }
 var texteN=function(x){ var y=Object.assign({},x,{rectif:"0",parDate:""}), o=applyOverride(build(y)); return o.texte+"|"+o.obsBloc; };
 var texteA=function(x){ var a=avis(x); return JSON.stringify([a.nom,a.sous,a.deces,a.cer,a.suite,a.repose,PFAVIS.localites(x)]); };
 function change(){ var a=avant(); return {n:A_NEC&&!!d._doneNec&&texteN(a)!==texteN(d),a:A_AV&&!!d._doneAv&&texteA(a)!==texteA(d)}; }
 function surligner(){ var P=document.getElementById("paper"); if(!P||!parti()) return; var o=build(avant()), S={}; (o.paras.concat([o.who,o.parCommune,o.parDate,o.obsBloc]).join(" ").match(/⟦[^⟧]*⟧/g)||[]).forEach(function(x){ S[x.slice(1,-1).trim()]=1; });
   P.querySelectorAll("mark.v").forEach(function(m){ if(!S[m.textContent.trim()]) m.classList.add("chg"); });
   if(!P.querySelector(".nrTag")){ var t=document.createElement("span"); t.className="nrTag"; t.textContent="RECTIFICATION"; P.insertBefore(t,P.firstChild); } P.classList.remove("nohl"); }

 /* ---------- les morceaux ---------- */
 var bt=function(a,t,l){ return '<button type="button" class="nrB" data-nr="'+a+'"'+(l?' aria-label="'+l+'"':'')+'>'+t+'</button>'; };
 var pil=function(k,L,v){ return '<div class="nrP" data-q="'+k+'">'+L.map(function(x){ return '<button type="button" data-nq="'+k+'" data-nv="'+esc(x[0])+'" aria-pressed="'+(x[0]===v)+'"'+(x[0]===v?' class="on"':'')+'>'+esc(x[1])+'</button>'; }).join("")+'</div>'; };
 function jours(){ var n=new Date(), b=n.getHours()*60+n.getMinutes()>=16*60+30?2:1; return [b,b+1].map(function(k){ var x=new Date(); x.setDate(x.getDate()+k); return [plus(k),k===1?"Demain":JOURS[x.getDay()].slice(0,3).replace(/^./,function(c){ return c.toUpperCase(); })+". "+x.getDate()]; }); }
 function qParution(t){ var J=jours(), dans=J.some(function(x){ return x[0]===d.parDate; }), aut=AUTRE.date||(d.parDate&&!dans);
   return '<span class="lb">📅 '+(t||"Parution")+'</span>'+pil("parDate",J.concat([["autre","Autre jour"]]),aut?"autre":d.parDate)+(aut?'<div class="nrX">'+dateIn("parDate","Date")+'</div>':''); }
 function correction(){ var a=avant(), cer=d.ceremType&&["none","intim"].indexOf(d.ceremType)<0, bl=blocking(state().C).some(function(c){ return c.f.indexOf("parDate")>=0; });
   return '<div class="nrC">'+(cer?'<label for="nrH">🕐 Heure de la cérémonie</label><input id="nrH" data-k="cerHeure" type="time" value="'+esc(d.cerHeure)+'">'+inp("cerLieu","⛪ Lieu","")+inp("cerCommune","📍 Commune",""):'<span class="lb">Que faut-il corriger ?</span>')
    +(A_NEC&&(bl||AUTRE.date)?qParution("La nécro reparaît le"):'')
    +'<p style="margin:18px 0 0">'+bt("defunt","Autre chose à corriger")+'</p></div>'; }
 function onglets(){ var a=document.querySelector("aside.right"), t=document.getElementById("nrT"); if(!a) return; if(!t){ t=document.createElement("div"); t.id="nrT"; t.className="nrT"; a.insertBefore(t,a.firstChild); }
   t.style.display=RAP&&MODE==="both"?"":"none"; t.innerHTML='<button type="button" data-no="n" class="'+(ONG==="n"?"on":"")+'" aria-pressed="'+(ONG==="n")+'">📰 La nécro</button><button type="button" data-no="a" class="'+(ONG==="a"?"on":"")+'" aria-pressed="'+(ONG==="a")+'">🪧 L\'avis</button>'; }

 /* ---------- branchement sur la page ---------- */
 function dessiner(k){ document.body.classList.add("nRap"); document.body.classList.remove("nPlein"); titre();
   cur=A_AV&&(ONG==="a"||!A_NEC)&&AV>=0?AV:0; var y=window.scrollY, F=document.activeElement, fk=k||(F&&F.dataset&&F.dataset.k);
   $("stepBox").innerHTML='<div class="step"><div class="body">'+(!d.nom&&!d.prenom?'<div class="nrC"><p style="margin:0">Le dossier s\'ouvre…</p></div>':!parti()?'<div class="nrC"><p style="margin:0">Le texte envoyé s\'ouvre…</p></div>':correction())+'</div></div>';
   bind(); onglets(); var f=fk&&$("stepBox").querySelector('[data-k="'+fk+'"]'); if(f&&F!==document.body){ f.focus({preventScroll:true}); if(f.type==="text"&&f.setSelectionRange) f.setSelectionRange(f.value.length,f.value.length); }
   window.scrollTo(0,y); renderSide(); }
 function plein(i,k){ RAP=false; document.body.classList.remove("nRap"); document.body.classList.add("nPlein"); onglets(); titre(); vieux.goStep(i); if(k) setTimeout(function(){ var e=$("stepBox").querySelector('[data-k="'+k+'"],[data-dk="'+k+'"]'); if(e){ e.scrollIntoView({block:"center"}); try{ e.focus({preventScroll:true}); }catch(x){} } },250); }
 function retour(){ RAP=true; dessiner(); window.scrollTo({top:0}); }
 renderStep=function(k){ if(RAP) dessiner(k); else vieux.renderStep(k); };
 goStep=function(i){ if(RAP) dessiner(); else vieux.goStep(i); };
 renderSide=function(){ vieux.renderSide(); if(RAP){ surligner(); var F=$("fixBox"); F.querySelectorAll("[data-fixk]").forEach(function(x){ var z=x.closest(".blk,#fixR"); if(z) z.style.display="none"; }); if(F.querySelector(".blk.done")) F.innerHTML=""; } };
 var refresh=refreshVars; refreshVars=function(){ if(!RAP) refresh(); };
 function versQuoi(k){ var q=document.querySelector('[data-q="'+k+'"]'); if(q) q.scrollIntoView({block:"center",behavior:"smooth"}); else plein((k==="repose"||k==="reseaux")&&AV>=0?AV:stepOf(k),k); }
 document.addEventListener("click",function(e){ var T=e.target.closest?e.target:null; if(!T) return;
   var o=T.closest("[data-no]"); if(o){ ONG=o.dataset.no; dessiner(); return; }
   if(!RAP) return;
   var q=T.closest("[data-nq]"); if(q){ var k=q.dataset.nq, v=q.dataset.nv; AUTRE.date=v==="autre"; if(v!=="autre") d[k]=v; save(); dessiner(); if(v==="autre"){ var i=$("stepBox").querySelector('[data-dk="parDate"]'); if(i) i.focus(); } return; }
   if(T.closest("[data-nr]")){ plein(idG("g_defunt")); return; }
   var x=T.closest("#fixBox [data-fix],#paper [data-gof]"); if(x){ e.stopImmediatePropagation(); if(x.dataset.gof) versQuoi(x.dataset.gof); else plein(+x.dataset.fix); } },true);

 /* ---------- la barre Annuler · Enregistrer · Envoyer / Renvoyer (appelée par necro/index.html) ---------- */
 async function renvoyer(){ if(ENVOI) return; var c=change(), t0=Date.now(); ENVOI=true; window._quiet=true; d.rectif="1"; d._cor=1; save();
   try{ if(c.n) await necEnvoi.rl(); if(c.a&&(!c.n||d._doneNec>=t0)) await necEnvoi.avis(); }
   finally{ window._quiet=false; ENVOI=false; d._cor=0; }
   var ok=(!c.n||d._doneNec>=t0)&&(!c.a||d._doneAv>=t0);
   if(ok){ d._avant=nu(d); save(); try{ window.PFSAISIE&&await PFSAISIE.maintenant(true); }catch(e){} var n=[cap(d.prenom||""),(d.nom||"").toUpperCase()].filter(Boolean).join(" "); PFNAV.fait(PFNAV.profil(n,PFNAV.meme(PFNAV.defunt().nom,n)?PFNAV.defunt().id:0),"Retour à la page "+PFNAV.de(n),null,"✅ Correction envoyée"); }
   else { d._ref=d._avant; save(); } }   /* 28/12 : une moitié seulement est repartie : la page du défunt continue de le dire */
 window.PFNECRAP={actif:function(){ return RAP; },
   manque:function(){ if(ENVOI) return []; if(!parti()) return ["le texte envoyé"]; var c=change(); return (c.n||c.a?[]:["ce qui change"]).concat(PFNECMANQUE()); },
   montrer:function(){ var m=manques()[0], h=$("nrH"); if(m) versQuoi(m.k); else if(h) h.focus(); },
   faire:function(){ renvoyer().catch(function(e){ console.warn("envoi",e); toast("⚠️ Rien n'est parti : réessayez"); }); return false; }};

 /* exemples : la nécro de Jean DUPONT partie ce matin, pour essayer « Corriger » */
 function exemple(){ if(!DEMO||parti()||!d.nom) return; var t=new Date(); t.setHours(9,20,0,0); if(t>new Date()) t=new Date(Date.now()-36e5);
   Object.assign(d,{sexe:"M",dob:"1944-03-11",pob:"Forbach",dod:d.dod||plus(-3),parCommune:"Forbach",parDate:plus(1),photo:"0",site:"oui",sitePh:"0",reseaux:"oui",domicile:"Forbach",repose:"behren",reposeQuand:"non",ceremType:"rel",cerDate:d.cerDate||plus(2),cerHeure:"10:00",cerLieu:"église Saint-Rémi",cerCommune:"Forbach",suite:"inh",cimetiere:"Behren-lès-Forbach",_doneNec:+t,_doneAv:+t}); save(); dessiner(); }
 setTimeout(function(){ exemple(); if(RAP) dessiner(); },3800);
 /* envoyée depuis un autre poste, texte pas retrouvé : la page habituelle, avec un avertissement, jamais une fausse correction */
 setTimeout(function(){ if(RAP&&!parti()){ plein(0); ret.remove(); toast("⚠️ Le texte envoyé n'a pas été retrouvé : vérifiez bien tout avant de renvoyer",9000); } },11000);
 poserRet(); dessiner();
})();
