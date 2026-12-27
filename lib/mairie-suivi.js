/* 22/12/2026 (l'agence, maquette validée 7 h 19) : la mairie, du mail prêt jusqu'au dernier papier reçu.
   1) « À faire aujourd'hui » : « 🏛️ Paul MODÈLE : 5 demandes à la mairie » → « Relire et envoyer » (mairie.html, déjà rempli) ;
   2) à l'envoi, mairie.html note UNE ligne au Journal (Etape MAI) avec ce qui est demandé ;
   3) la page du défunt montre « 🏛️ Mairie » : ✅ reçu / ⏳ attendu, « ✓ Reçu » se coche à la main, « Relancer pour le reste » ;
   4) 2 jours après, s'il manque encore quelque chose, la ligne revient dans « À faire aujourd'hui ».
   Rangé au « Journal dossiers », aucune colonne ni liste créée :
     demandé  Motif « ou=<commune>;dem=acte de décès,inhumation »  Preuve « conv=<conversationId du mail> » (pour retrouver la réponse plus tard)
     reçu     Motif « recu=inhumation » (Etat « Annulé » = décoché)
     relance  Motif « ou=…;relance=inhumation »
     déjà fait autrement (téléphone, guichet)  Motif « fait=1 »
     réponse de la mairie lue et réglée  Motif « vu=1 »
   22/12 8 h 11 (carte « Oui, en essai ») : 📎 un scan reçu pour la mairie se lit tout seul (lib/scan-lecture.js, dans l'appareil) et arrive ici au nom
   (23/12 : ces scans ne sont plus dans « À faire » ; ils restent dans « Scans à ranger » et sur la page mairie)
   du défunt ; la réponse de la mairie revient ici aussi, retrouvée par le fil du mail (conversationId).
   Rien n'est coché « reçu » tout seul. Rien ne part sans clic. */
(function(){
 "use strict";
 if(window.PFMAIRIE) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var DEBUT=Date.UTC(2026,11,22);   /* jamais réclamé pour ce qui a été rentré avant */
 var NOMS={"acte de décès":"Acte de décès","acte international":"Acte de décès international","fermeture du cercueil":"Autorisation de fermeture du cercueil","inhumation":"Autorisation d'inhumation","crémation":"Autorisation de crémation",
   "scellés":"Rendez-vous pour les scellés","emplacement de l'urne":"Emplacement de l'urne","transport après mise en bière":"Déclaration de transport enregistrée","admission en chambre funéraire":"Admission en chambre funéraire enregistrée"};
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var cle=function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/^SUPPRIMER TEST\s+/,"").replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean).sort().join(" "); };
 var sansTest=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); };
 function motif(m){ var o={}; String(m||"").split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[x.slice(0,i).trim()]=x.slice(i+1).trim(); }); return o; }
 var liste=function(t){ return String(t||"").split(",").map(S).filter(Boolean); };
 function quand(iso,court){ var d=new Date(iso); if(isNaN(d)) return ""; var j=d.toDateString()===new Date().toDateString()?"aujourd'hui":"le "+d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0"); return court?j:j+" à "+d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""); }
 /* les lignes du Journal d'UN défunt → {ou, quand, par, items:[{k,l,recu}], reste:[k], relance} ou null */
 function lire(L){ var A=(L||[]).filter(function(f){ return f&&f.Etape==="MAI"; }).sort(function(a,b){ return String(a.Quand).localeCompare(String(b.Quand)); }), R={ou:"",quand:"",par:"",items:[],relance:null}, I={};
   R.convs=[]; R.vu="";
   A.forEach(function(f){ var m=motif(f.Motif), cv=/^conv=(.+)$/.exec(S(f.Preuve)); if(cv&&R.convs.indexOf(cv[1])<0) R.convs.push(cv[1]);
     if(m.vu){ R.vu=f.Quand; return; }
     if(m.dem){ if(f.Etat==="Annulé") return; R.ou=m.ou||R.ou; R.quand=f.Quand; R.par=S(f.Par); liste(m.dem).forEach(function(k){ if(!I[k]) R.items.push(I[k]={k:k,l:NOMS[k]||k,recu:null}); else I[k].recu=null; }); }
     else if(m.recu){ liste(m.recu).forEach(function(k){ if(I[k]) I[k].recu=f.Etat==="Annulé"?null:{par:S(f.Par),quand:f.Quand}; }); }
     else if(m.relance) R.relance={par:S(f.Par),quand:f.Quand}; });
   if(!R.items.length) return null; R.reste=R.items.filter(function(x){ return !x.recu; }).map(function(x){ return x.k; }); return R; }
 async function noter(x,o){ var r=await PFJOURNAL.noter(Object.assign({etape:"MAI",etat:"Fait"},x),{jeton:o.jeton}); if(r&&r.attente){ var e=new Error("attente"); e.attente=true; throw e; } return r; }
 function envoye(x,o){ var L=(x.L||[]).join(","); return noter(x.relance?{nom:x.nom,dossierId:x.dossierId,libelle:"Mairie relancée : "+(x.L||[]).join(", "),motif:"ou="+S(x.ou)+";relance="+L,preuve:x.conv?"conv="+x.conv:""}
   :{nom:x.nom,dossierId:x.dossierId,libelle:"Demandé à la mairie"+(x.ou?" ("+x.ou+")":"")+" : "+(x.L||[]).join(", "),motif:"ou="+S(x.ou)+";dem="+L,preuve:x.conv?"conv="+x.conv:""},o); }
 function css(){ if(document.getElementById("pfmaS")) return; var s=document.createElement("style"); s.id="pfmaS";
  s.textContent=".pfma{padding:18px 22px;margin:14px 0}.pfma h2{margin:0}.pfma>p{margin:2px 0 8px;color:#5b6b85;font-size:15px}.pfmaL{display:flex;align-items:center;gap:14px;min-height:56px;border-top:1px solid #f0f0f2}.pfmaL i{font-style:normal;font-size:22px;width:28px;text-align:center}.pfmaL b{flex:1;min-width:0;font-size:17px;font-weight:600}.pfmaL b small{display:block;font-weight:400;font-size:14px;color:#5b6b85}"
   +".pfma button,.pfma a.rl{font:inherit;font-weight:650;font-size:16px;min-height:44px;border-radius:12px;padding:0 16px;cursor:pointer;border:1.5px solid #d2d2d7;background:#fff;color:#0071e3;text-decoration:none;display:inline-flex;align-items:center}.pfma .an{border:0;color:#5b6b85;font-weight:500;padding:0 8px}.pfma a.rl{margin-top:12px;border-color:#0071e3}.pfma .tt{color:#187a33;font-weight:700;margin:12px 0 0;font-size:17px}.pfmaM{color:#8a5a00!important;font-weight:600}.pfmaM:empty{display:none}@media(max-width:600px){.pfma{padding:16px}}";
  document.head.appendChild(s); }
 /* la carte de la page du défunt ; o = {nom, dossierId, jou, nomDe, jeton, lien (mairie.html déjà rempli), apres} */
 function carte(el,o){ if(!el) return; var R=lire(o.jou), N=o.nomDe||S; if(!R){ el.hidden=true; el.innerHTML=""; return; } css(); el.hidden=false; el.className="card pfma";
   el.innerHTML='<h2>🏛️ Mairie'+(R.ou?" "+(/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(R.ou)?"d'":"de ")+esc(R.ou):"")+'</h2><p>Envoyé '+esc([quand(R.quand),N(R.par)].filter(Boolean).join(" · "))+(R.relance?"<br>Relancée "+esc([quand(R.relance.quand),N(R.relance.par)].filter(Boolean).join(" · ")):"")+'</p>'
    +R.items.map(function(x){ return '<div class="pfmaL"><i>'+(x.recu?"✅":"⏳")+'</i><b>'+esc(x.l)+'<small>'+(x.recu?"reçu "+esc(quand(x.recu.quand,1))+(N(x.recu.par)?" · "+esc(N(x.recu.par)):""):"attendu")+'</small></b>'+(x.recu?'<button type="button" class="an" data-ma="non" data-k="'+esc(x.k)+'" aria-label="Annuler « reçu » : '+esc(x.l)+'">Annuler</button>':'<button type="button" data-ma="oui" data-k="'+esc(x.k)+'" aria-label="Reçu : '+esc(x.l)+'">✓ Reçu</button>')+'</div>'; }).join("")
    +(R.reste.length?(o.lien?'<a class="rl" href="'+esc(o.lien+"&relance="+encodeURIComponent(R.reste.join(","))+(R.ou?"&ou="+encodeURIComponent(R.ou):"")+(R.reste.length<R.items.length?"&recu="+encodeURIComponent(R.items.filter(function(x){ return x.recu; }).map(function(x){ return x.k; }).join(",")):""))+'">Relancer pour le reste</a>':""):'<p class="tt">✓ La mairie a tout envoyé</p>')+'<p class="pfmaM" role="status"></p>';
   el.onclick=async function(e){ var b=e.target.closest("[data-ma]"); if(!b||b.disabled) return; b.disabled=true; var oui=b.dataset.ma==="oui", k=b.dataset.k;
     try{ await noter({nom:o.nom,dossierId:o.dossierId,libelle:(oui?"Reçu de la mairie : ":"Pas encore reçu de la mairie : ")+k,motif:"recu="+k,etat:oui?"Fait":"Annulé"},o); if(o.apres) await o.apres(); }
     catch(x){ b.disabled=false; el.querySelector(".pfmaM").textContent=x&&x.attente?"⚠️ Pas encore enregistré : cet ordinateur n'est pas relié à contact@. Ce sera fait dès qu'il sera relié.":"⚠️ Pas enregistré : réessayez."; } }; }

 /* ---------- l'accueil ---------- */
 function pJ(s){ return window.PFOBS?PFOBS.pJ(s):null; }
 /* ce qu'on demande d'habitude (même règle que mairie.html, ttDef) */
 function defaut(ty,sc){ var L=["acte de décès","acte international","fermeture du cercueil"]; if(ty==="Crémation"){ L.push("crémation"); if(sc) L.push("scellés"); } else if(ty==="Inhumation") L.push("inhumation"); return L; }
 function aFaire(D){ var auj=new Date(); auj.setHours(0,0,0,0); var J={}, vus={}, out=[];
   D.jou.forEach(function(f){ var c=cle(f.Title); (J[c]=J[c]||[]).push(f); });
   D.info.slice().reverse().forEach(function(f){ var c=cle(f.Title); if(!c||vus[c]) return; vus[c]=1; var jl=J[c]||[], R=lire(jl), nom=sansTest(f.Title);
     var ds=["MEBDate","CeremonieLe","InhumLe","CremaLe"].map(function(k){ return pJ(f[k]); }).filter(Boolean), fin=ds.length?Math.max.apply(null,ds):0;
     var ty=/cr[ée]m/i.test(f.Obseques||"")?"Crémation":/inhum/i.test(f.Obseques||"")?"Inhumation":"";
     if(R){ if(!R.reste.length) return; var der=Date.parse(R.relance?R.relance.quand:R.quand); if(!der||Date.now()-der>30*864e5) return;
       /* 22/12 : la veille à partir de 16 h et le jour même, on n'attend plus les 2 jours. 23/12 : dans la vue d'ensemble seulement (o.veille) ; l'accueil ne bouge pas */
       var pd=ds.filter(function(d){ return d>=auj; }), dem=new Date(auj); dem.setDate(dem.getDate()+1); var p1=pd.length?Math.min.apply(null,pd):0, v=!D.veille||!p1||p1>+dem?null:p1<+dem?0:new Date().getHours()>=16?1:null;
       if(v===null&&Date.now()-der<2*864e5) return;
       out.push({k:"rel",nom:nom,f:f,R:R,ty:ty,veille:v,quand:p1||0}); return; }
     if(!ty||!fin||fin<auj||(D.depuis&&D.depuis(f)<DEBUT)) return;
     if(jl.some(function(x){ return !/annul/i.test(S(x.Etat))&&(x.Etape==="MAI"||/^E1[012]$/.test(S(x.Etape))||/mairie/i.test(S(x.Libelle)+" "+S(x.Motif))); })) return;   /* déjà demandé, dans l'appli ou par un mail de contact@ */
     var sc=window.PFSCEL?PFSCEL.utile({type:ty,repos:f.Repos,cim:f.Cimetiere,pf:f.PresenceFamille}).utile:ty==="Crémation";
     out.push({k:"env",nom:nom,f:f,ty:ty,sc:sc,L:defaut(ty,sc),quand:Math.min.apply(null,ds.filter(function(d){ return d>=auj; }))}); });
   return out.sort(function(a,b){ return (a.k==="rel"?0:1)-(b.k==="rel"?0:1)||(a.quand||0)-(b.quand||0); }); }
 async function tout(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 function exemples(){ var j=function(n){ var d=new Date(); d.setDate(d.getDate()+n); return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear(); };
   return {info:[{Title:"Paul MODÈLE",Civilite:"Monsieur",Obseques:"Crémation",Crema:"Sarrebruck",CremaLe:j(3),MEBDate:j(2),Repos:"Behren",PresenceFamille:"Non"}],jou:[]}; }
 var BOITE="contact@pf-burkhard.fr", GR="https://graph.microsoft.com/v1.0/";
 /* ---------- 📬 la réponse de la mairie ---------- */
 var debut=function(t){ return S(String(t||"").replace(/^\s*(bonjour|bonsoir|madame|monsieur|mesdames|messieurs|cher[es]*|,|\/|\s)+/i,"")).replace(/^./,function(c){ return c.toUpperCase(); }).slice(0,110); };
 async function lireReponses(o,D){ var J={}, C=[]; D.jou.forEach(function(f){ if(f.Etape==="MAI"){ var c=cle(f.Title); (J[c]=J[c]||[]).push(f); } });
   Object.keys(J).forEach(function(c){ var R=lire(J[c]); if(R&&R.convs.length&&Date.now()-Date.parse(R.relance?R.relance.quand:R.quand)<30*864e5) C.push({nom:sansTest(J[c][0].Title),id:J[c][0].DossierID,R:R}); });
   if(!C.length) return []; var t=await o.jeton(["Mail.ReadWrite"]), out=[];
   for(var i=0;i<C.length&&i<15;i++){ try{ var M=[]; for(var k=0;k<C[i].R.convs.length;k++) M=M.concat(await tout(GR+"me/messages?$filter="+encodeURIComponent("conversationId eq '"+C[i].R.convs[k].replace(/'/g,"''")+"'")+"&$select=id,from,receivedDateTime,bodyPreview,hasAttachments,isDraft&$top=50",t));
       M=M.filter(function(m){ return !m.isDraft&&m.from&&m.from.emailAddress; }).sort(function(a,b){ return String(b.receivedDateTime).localeCompare(String(a.receivedDateTime)); });
       var m=M[0]; if(!m||(!o.test&&String(m.from.emailAddress.address).toLowerCase()===BOITE)||Date.parse(m.receivedDateTime)<=Date.parse(C[i].R.quand)+(o.test?6e4:0)||(C[i].R.vu&&Date.parse(m.receivedDateTime)<=Date.parse(C[i].R.vu))) continue;   /* le dernier mot est à nous, ou déjà réglé */
       out.push({k:"rep",nom:C[i].nom,f:{DossierID:C[i].id},R:C[i].R,id:m.id,dit:debut(m.bodyPreview),pj:m.hasAttachments}); }catch(e){ console.warn("réponse mairie",e); } }
   return out; }
 function exReponse(J){ return J.some(function(f){ return f.Etape==="MAI"&&/vu=1/.test(f.Motif)&&/EXEMPLE/.test(f.Title); })?[]:[{k:"rep",nom:"Jeanne EXEMPLE",f:{},R:{ou:"Exempleville"},id:"demo",dit:"Il manque le certificat de décès."}]; }

 /* o = {box, demo, test, jeton, veille} */
 function monter(o){ var box=o.box, L=[], V=[], RP=[]; if(!box||!window.PFJOURNAL) return null; var qs=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"", h=function(P){ return "#"+P.filter(function(x){ return x[1]; }).map(function(x){ return x[0]+"="+encodeURIComponent(x[1]); }).join("&"); };
   function dessiner(){ var a=function(x,y){ return cle(x.nom)===cle(y.nom); };
      /* une seule ligne « mairie » par défunt : sa réponse d'abord, puis le mail prêt.
         23/12 (l'agence : « les scans, t'as pas besoin de les mettre dedans ») : les scans restent dans « Scans à ranger » et sur la page mairie */
      V=RP.concat(L.filter(function(x){ return !RP.some(function(y){ return a(x,y); }); }).slice(0,3));   /* 23/12 : comparé à l'écran d'avant, le 2e passage effaçait toutes les lignes */
      box.innerHTML=V.map(function(x,i){
      if(x.k==="rep") return '<div data-id="mai-r'+i+'" data-cle="rep:'+esc(x.id)+'"><i>🏛️</i><div><b>'+esc(x.nom)+' : la mairie'+(x.R.ou?(/^[aeiouyéèê]/i.test(x.R.ou)?" d'":" de ")+esc(x.R.ou):"")+' a répondu</b><span>'+esc(x.dit||"")+(x.pj?" 📎":"")+'</span></div><div class="ac"><a class="pr" href="mairie.html'+qs+h([["defunt",x.nom],["rep",x.id],["ou",x.R.ou]])+'">Répondre</a><button data-fin data-comment="Rien à répondre" data-mad="'+i+'">Réglé</button></div></div>';
      if(x.k==="rel") return '<div data-id="mai-'+i+'" data-cle="'+x.k+':'+esc(cle(x.nom))+'"'+(x.veille!=null?' data-veille="'+x.veille+'" data-lim="'+new Date(x.quand+8*36e5).toISOString()+'"':'')+'><i>🏛️</i><div><b>'+esc(x.nom)+' : la mairie n\'a pas tout envoyé</b><span>Attendu : '+esc(x.R.reste.slice(0,2).join(", "))+(x.R.reste.length>2?" +"+(x.R.reste.length-2):"")+'</span></div><div class="ac"><a class="pr" href="dossier.html'+qs+h([["defunt",x.nom],["mairie","1"]])+'">Ouvrir</a></div></div>';
      var c=x.ty==="Inhumation"?S(x.f.Cimetiere):"";
      return '<div data-id="mai-'+i+'" data-cle="'+x.k+':'+esc(cle(x.nom))+'"><i>🏛️</i><div><b>'+esc(x.nom)+' : mail à la mairie</b><span>'+x.L.length+' demandes prêtes</span></div><div class="ac"><a class="pr" href="mairie.html'+qs+h([["defunt",x.nom],["type",x.ty],["scel",x.sc?"1":"0"],["demande","tt"],["cim",c]])+'">Relire et envoyer</a><button data-fin data-mad="'+i+'">Déjà fait</button></div></div>'; }).join(""); }
   var occupe=false;
   async function charger(){ var D; try{
      if(o.demo){ D=exemples(); D.jou=PFJOURNAL.demoLignes?PFJOURNAL.demoLignes():[]; RP=exReponse(D.jou); }
      else { var t=await o.jeton(["Sites.Read.All"]), R=await Promise.all([tout(G+"InfoDossier/items?$expand=fields&$top=999",t),tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,DossierID,Etape,Libelle,Etat,Motif,Preuve,Par,Quand)&$top=999",t)]);
        var f=function(L){ return L.map(function(x){ var y=x.fields||{}; y._cree=x.createdDateTime; return y; }).filter(function(y){ return o.test?/SUPPRIMER/i.test(S(y.Title)):!/SUPPRIMER/i.test(S(y.Title)); }); };
        D={info:f(R[0]),jou:f(R[1]),depuis:function(y){ return Date.parse(y._cree)||0; }}; }
      D.veille=!!o.veille; L=aFaire(D); dessiner(); (window.PFVERIF=window.PFVERIF||{}).mairie=Date.now(); if(window.PFLU) PFLU.ok(box.id); if(o.demo||occupe) return; occupe=true;
      var rec=D.info.filter(function(y){ return Date.now()-Date.parse(y._cree)<120*864e5; });
      try{ RP=await lireReponses(o,D); dessiner(); }catch(e){ console.warn("réponses mairie",e); }
      occupe=false; }catch(e){ occupe=false; console.warn("mairie",e); if(window.PFLU) PFLU.ko(box.id); } }
   box.addEventListener("click",async function(e){ var b=e.target.closest("[data-mad]"); if(!b) return; var x=V[+b.dataset.mad]; b.disabled=true;
     try{ await noter({nom:x.nom,dossierId:+x.f.DossierID||0,libelle:x.k==="rep"?"Réponse de la mairie : réglé":"Mairie : déjà demandé",motif:(x.k==="rep"?"vu=1":"fait=1")+(b.dataset.dit?";comment="+b.dataset.dit:"")},o); L=L.filter(function(y){ return y!==x; }); RP=RP.filter(function(y){ return y!==x; }); dessiner(); if(window.PFNAV) PFNAV.fait(null,"",null,"✅ C'est noté"); }
     catch(y){ b.disabled=false; b.closest("[data-id]").querySelector("span").textContent=y&&y.attente?"⚠️ Cet ordinateur n'est pas relié à contact@ : ce sera noté dès qu'il sera relié.":"⚠️ Pas noté : réessayez"; } });
   charger(); return {charger:charger}; }
 window.PFMAIRIE={NOMS:NOMS,lire:lire,envoye:envoye,carte:carte,aFaire:aFaire,monter:monter};
})();
