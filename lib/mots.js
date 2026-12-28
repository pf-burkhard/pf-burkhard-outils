/* 22/12/2026 (l'agence, maquette validée 7 h 19) : « 💬 Un mot » entre Behren et Forbach, sur la page du défunt.
   On écrit une phrase → elle arrive dans « À faire aujourd'hui » de l'autre agence → « ✓ Vu » ou « Répondre » → celui qui a écrit
   voit « ✓ Vu par … · heure » sur la page du défunt. Pas de mail, pas de message téléphone, rien ne sort de l'agence.
   Rangé au « Journal dossiers » (Etape MOT), aucune colonne ni liste créée :
     le mot      Libelle « Mot pour Behren : … »   Motif « id=…;pour=Behren » (et « ;haut=1 » s'il vient de la vue d'ensemble ou de « Écrire à l'équipe »,
                 « ;qui=clé|clé » pour ces personnes seulement, « ;faire=1 » si c'est une demande : lib/ecrire.js)
     la réponse  Libelle « Réponse : … »           Motif « id=…;rep=<id du mot> »
     la lecture  Libelle « Mot lu »                 Motif « vu=<id> »
   Forbach = le profil du responsable de Forbach (même règle que lib/transmis.js) ; Behren = les autres. Une réponse va à celui qui a écrit.
   ?demo : exemples inventés, gardés seulement le temps de la visite. ?test : seulement les « SUPPRIMER TEST ».
   PFMOTS.lire(champs du Journal) · .carte(el,{nom,dossierId,jou,nomDe,jeton,apres}) · .monter({box,demo,test,jeton,nomDe}) */
(function(){
 "use strict";
 if(window.PFMOTS) return;
 var J="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var MAX=200, JOURS=14;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var moi=function(){ try{ return (window.PFQUI&&PFQUI.get&&PFQUI.get())||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 var agence=function(k){ return PFEQUIPE.est(k,"forbach")?"Forbach":"Behren"; }, autre=function(k){ return agence(k)==="Forbach"?"Behren":"Forbach"; };
 var sansTest=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); };
 function motif(m){ var o={}; String(m||"").split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[x.slice(0,i).trim()]=x.slice(i+1).trim(); }); return o; }
 function quand(iso){ var d=new Date(iso); if(isNaN(d)) return ""; return (d.toDateString()===new Date().toDateString()?"":d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0")+" · ")+d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""); }
 /* les lignes du Journal → les mots, chacun avec sa lecture et ses réponses (le plus récent d'abord) */
 function lire(L){ var M=[], P={}, V=[]; (L||[]).forEach(function(f){ if(!f||f.Etape!=="MOT"||/^Annul/i.test(S(f.Etat))) return;   /* 23/12 : un mot repris tout de suite n'est jamais arrivé */ var m=motif(f.Motif);
    if(m.vu){ V.push({id:m.vu,par:S(f.Par),quand:f.Quand}); return; } if(!m.id||P[m.id]) return;
    var x={id:m.id,rep:m.rep||"",pour:m.pour||"",haut:!!m.haut,qui:m.qui?m.qui.split("|"):null,faire:!!m.faire,lus:[],nom:S(f.Title),dossierId:+f.DossierID||0,par:S(f.Par),quand:f.Quand,txt:S(f.Libelle).replace(/^(Mot pour \S+|Réponse) : /,""),vu:null,reps:[]}; P[x.id]=x; M.push(x); });
   V.sort(function(a,b){ return String(a.quand).localeCompare(String(b.quand)); }).forEach(function(v){ var x=P[v.id]; if(x){ x.lus.push(v.par); if(!x.vu) x.vu=v; } });
   M.forEach(function(x){ var p=P[x.rep]; if(p){ p.reps.push(x); p.lus.push(x.par); if(!p.vu) p.vu={par:x.par,quand:x.quand}; } });   /* répondre, c'est avoir lu */
   M.forEach(function(x){ x.reps.sort(function(a,b){ return String(a.quand).localeCompare(String(b.quand)); }); });
   return M.filter(function(x){ return !x.rep; }).sort(function(a,b){ return String(b.quand).localeCompare(String(a.quand)); }); }
 /* ce qui attend la personne de ce poste : les mots pour son agence, et les réponses à SES mots */
 function attend(M,k){ if(!k) return []; var fl=PFEQUIPE.est(k,"fleurs"), lim=Date.now()-JOURS*864e5, out=[];
   M.forEach(function(x){ if((x.qui?x.qui.indexOf(k)>=0&&x.lus.indexOf(k)<0&&!(x.faire&&x.vu&&!x.reps.some(function(r){ return r.par===x.vu.par; })):!fl&&!x.vu&&x.pour===agence(k))&&x.par!==k&&Date.parse(x.quand)>lim) out.push(x);
     x.reps.forEach(function(r){ if(!r.vu&&x.par===k&&r.par!==k&&Date.parse(r.quand)>lim) out.push(Object.assign({de:x},r)); }); });
   return out.sort(function(a,b){ return b.haut-a.haut; }); }
 async function noter(x,o){ var r=await PFJOURNAL.noter(Object.assign({etape:"MOT",etat:"Info"},x),{jeton:o.jeton}); if(r&&r.attente){ var e=new Error("attente"); e.attente=true; throw e; } return r; }
 var ident=function(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); };
 /* 23/12 (vue d'ensemble) : o.pour = l'agence visée (sinon l'autre agence), o.par = qui écrit (sinon la personne de ce poste), o.haut = une ligne passée à l'agence : en premier sur son accueil jusqu'à « ✓ Vu » */
 var envoyer=function(nom,id,txt,o){ var a=o&&o.pour||autre(moi()), x={nom:nom,dossierId:id,libelle:"Mot pour "+a+" : "+S(txt).slice(0,MAX),motif:"id="+ident()+";pour="+a+(o&&o.haut?";haut=1":"")+(o&&o.qui?";qui="+o.qui.join("|"):"")+(o&&o.faire?";faire=1":"")}; if(o&&o.par) x.par=o.par; return noter(x,o); };
 var repondre=function(x,txt,o){ return noter({nom:x.nom,dossierId:x.dossierId,libelle:"Réponse : "+S(txt).slice(0,MAX),motif:"id="+ident()+";rep="+(x.rep||x.id)},o); };
 var vu=function(x,o){ return noter({nom:x.nom,dossierId:x.dossierId,libelle:"Mot lu",motif:"vu="+x.id},o); };
 var ERR=function(e){ return e&&e.attente?"⚠️ Pas encore parti : cet ordinateur n'est pas relié à contact@. Il partira tout seul dès qu'il sera relié.":"⚠️ Pas envoyé : réessayez."; };
 function css(){ if(document.getElementById("pfmoS")) return; var s=document.createElement("style"); s.id="pfmoS";
  s.textContent=".pfmo{padding:18px 22px;margin:14px 0}.pfmo h2{margin:0 0 12px}.pfmoE{display:flex;gap:10px}.pfmoE input{flex:1;min-width:0;font:inherit;font-size:17px;min-height:48px;border:1.5px solid #d2d2d7;border-radius:12px;padding:0 14px;background:#fff;color:inherit}.pfmoE input:focus{outline:0;border-color:#0071e3;box-shadow:0 0 0 3px rgba(0,113,227,.15)}"
   +".pfmoE button{flex:none;font:inherit;font-weight:650;font-size:16px;min-height:48px;border-radius:12px;padding:0 20px;cursor:pointer;border:1.5px solid #0071e3;background:#0071e3;color:#fff}.pfmoE button:disabled{opacity:.4;cursor:default}"
   +".pfmoB{background:#e8f1fd;border-radius:16px;padding:12px 16px;margin:0 0 10px;max-width:640px;overflow-wrap:anywhere}.pfmoB small{display:block;font-size:14px;color:#5b6b85}.pfmoB b{font-size:17px;font-weight:600}.pfmoB .v{color:#187a33;font-weight:650;margin-top:4px}.pfmoB.r{background:#f5f5f7;margin-left:32px}"
   +".pfmoM{margin:8px 0 0;font-weight:600;color:#8a5a00}.pfmoM:empty{display:none}.fb .pfmoR{flex-basis:100%;width:100%}.fb>div:has(.pfmoR){flex-wrap:wrap!important}.fb .pfmoR button{background:#0071e3!important;color:#fff!important;padding:0 18px}@media(max-width:600px){.pfmo{padding:16px}.pfmoB.r{margin-left:16px}}";
  document.head.appendChild(s); }
 var bulle=function(x,N,r){ return '<div class="pfmoB'+(r?" r":"")+'"><small>'+esc(N(x.par)||"Quelqu'un")+" · "+esc(quand(x.quand))+'</small><b>'+esc(x.txt)+'</b>'+(x.vu&&!x.reps.length?'<small class="v">✓ '+(x.faire?"Fait":"Vu")+' par '+esc(N(x.vu.par)||"l'autre agence")+" · "+esc(quand(x.vu.quand))+'</small>':"")+'</div>'; };
 /* la carte de la page du défunt */
 function carte(el,o){ if(!el) return; css(); var N=o.nomDe||S, M=lire(o.jou), a=autre(moi()), tape=el.querySelector("input"), garde=tape&&tape.dataset.k===o.nom?tape.value:"", foc=tape&&document.activeElement===tape;
   el.className="card pfmo"; el.hidden=false;
   el.innerHTML='<h2>💬 Un mot pour '+a+'</h2>'+M.slice(0,3).reverse().map(function(x){ return bulle(x,N)+x.reps.map(function(r){ return bulle(r,N,1); }).join(""); }).join("")
    +'<form class="pfmoE"><input type="text" maxlength="'+MAX+'" autocomplete="off" enterkeyhint="send" aria-label="Votre mot pour '+a+'" placeholder="Votre mot…"><button disabled>Envoyer</button></form><p class="pfmoM" role="status"></p>';
   var f=el.querySelector("form"), i=f.querySelector("input"), b=f.querySelector("button"); i.dataset.k=o.nom; i.value=garde; b.disabled=!S(garde); if(foc) i.focus();
   i.oninput=function(){ b.disabled=!S(i.value); };
   f.onsubmit=async function(e){ e.preventDefault(); if(!S(i.value)||b.disabled) return; b.disabled=true; b.textContent="…";
     try{ await envoyer(o.nom,o.dossierId,i.value,o); i.value=""; if(o.apres) await o.apres(); el.querySelector(".pfmoM").textContent=""; }
     catch(x){ var m=el.querySelector(".pfmoM"); m.textContent=ERR(x); if(x&&x.attente) i.value=""; }
     var b2=el.querySelector("form button"); b2.textContent="Envoyer"; b2.disabled=!S(el.querySelector("input").value); }; }
 /* l'accueil : « À faire aujourd'hui » */
 function monter(o){ var box=o.box, L=[]; if(!box||!window.PFJOURNAL) return null; css(); var N=o.nomDe||S, page=function(n){ return "dossier.html"+(o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"")+"#defunt="+encodeURIComponent(sansTest(n)); };
   function dessiner(){ if(box.querySelector(".pfmoR input:focus")) return;
     box.innerHTML=L.slice(0,4).map(function(x,i){ return '<div data-id="mot-'+esc(x.id)+'"'+(x.haut?" data-haut":"")+' data-i="'+i+'"><i>💬</i><div><b><a class="trN" href="'+esc(page(x.nom))+'">'+esc(sansTest(x.nom))+'</a> : '+esc(x.txt)+'</b><span>'+esc(N(x.par)||"L'autre agence")+(x.de?" vous répond":"")+" · "+esc(quand(x.quand))+'</span></div>'
      +'<div class="ac"><button class="trP" data-mo="vu">'+(x.faire&&!x.de?"✓ C\'est fait":"✓ Vu")+'</button><button data-mo="rep">Répondre</button></div></div>'; }).join(""); }
   async function charger(){ var F; try{
      if(o.demo) F=exemples().concat(PFJOURNAL.demoLignes?PFJOURNAL.demoLignes():[]);
      else { var t=await o.jeton(["Sites.Read.All"]), u=J+"?$expand=fields($select=Title,DossierID,Etape,Libelle,Motif,Etat,Par,Quand)&$top=999"; F=[];
        while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); (j.value||[]).forEach(function(it){ F.push(it.fields||{}); }); u=j["@odata.nextLink"]; }
        F=F.filter(function(f){ return o.test?/SUPPRIMER/i.test(S(f.Title)):!/SUPPRIMER/i.test(S(f.Title)); }); }
      L=attend(lire(F),moi()); dessiner(); if(window.PFLU) PFLU.ok(box.id); }catch(e){ console.warn("mots",e); if(window.PFLU) PFLU.ko(box.id); } }
   box.addEventListener("click",async function(e){ var b=e.target.closest("[data-mo]"); if(!b) return; var l=b.closest("[data-i]"), x=L[+l.dataset.i]; if(!x) return;
     if(b.dataset.mo==="rep"){ if(l.querySelector(".pfmoR")) return; var f=document.createElement("form"); f.className="pfmoE pfmoR"; f.innerHTML='<input type="text" maxlength="'+MAX+'" autocomplete="off" enterkeyhint="send" aria-label="Votre réponse" placeholder="Votre réponse…"><button>Envoyer</button>'; l.appendChild(f); f.querySelector("input").focus();
       f.onsubmit=async function(ev){ ev.preventDefault(); var i=f.querySelector("input"), bb=f.querySelector("button"); if(!S(i.value)||bb.disabled) return; bb.disabled=true; await agir(l,x,function(){ return repondre(x,i.value,o); },"✅ Réponse envoyée",N(x.par)+" la voit sur son accueil."); bb.disabled=false; }; return; }
     b.disabled=true; await agir(l,x,function(){ return vu(x,o); },"✅ C'est vu",(N(x.par)||"L'autre agence")+" le sait."); b.disabled=false; });
   async function agir(l,x,fn,titre,sous){ try{ await fn(); L=L.filter(function(y){ return y!==x; }); if(document.activeElement&&l.contains(document.activeElement)) document.activeElement.blur(); dessiner(); if(window.PFNAV) PFNAV.fait(null,sous,null,titre); }
     catch(e){ l.querySelector("span").textContent=ERR(e); } }
   charger(); return {charger:charger}; }
 /* exemples inventés : un mot de l'autre agence sur Jean DUPONT */
 function exemples(){ var k=moi(), q=new Date(Date.now()-42*6e4).toISOString(), de=agence(k)==="Forbach"?"Alix":"M. Modèle";
   return [{Title:"Jean DUPONT",DossierID:1,Etape:"MOT",Libelle:"Mot pour "+agence(k)+" : la famille apporte le costume demain à 14 h",Motif:"id=demo1;pour="+agence(k),Etat:"Info",Par:de,Quand:q,Origine:"Appli"}]; }
 window.PFMOTS={agence:agence,envoyer:envoyer,lire:lire,attend:attend,carte:carte,monter:monter,exemples:exemples,vuLigne:function(f){ return f&&f.Etape==="MOT"&&/^vu=/.test(f.Motif||""); }};
})();
