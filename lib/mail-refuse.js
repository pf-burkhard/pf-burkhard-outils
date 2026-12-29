/* 22/12/2026 (l'agence : « que tout se confirme par écrit ») : 📭 un mail « Non remis » (adresse fausse) revient dans « À faire aujourd'hui ».
   Avant, l'avis était rangé dans « 8 - NOTIFS » par la règle Outlook et personne ne le voyait. On lit TOUS les dossiers de contact@
   (« Non remis… »), on retrouve la famille par son adresse au Journal, et la ligne reste jusqu'à ce que le mail reparte.
     Corriger → la bonne adresse, « Renvoyer » : le même mail, avec ses pièces jointes ; la nouvelle adresse est gardée au Journal.
     Plus de ligne : le même objet est reparti après l'avis (appli ou Outlook), ou « refus=… » est noté au Journal.
     23/12 (l'agence : « il n'y a rien pour les supprimer ») : « ✓ Réglé » sur chaque ligne = « refus=<avis>;refusee=<adresse> » au Journal (qui, quand) :
     elle part pour toute l'équipe, seulement pour cet avis-là ; un nouveau mail refusé fait une nouvelle ligne. « Annuler » = « refus=<avis>;annule=1 »,
     la dernière des deux compte. L'adresse refusée n'est plus proposée pour les mails suivants (PFMAILSFAM.adresse).
   Limite : une adresse qui existe mais qui est celle de quelqu'un d'autre ne revient jamais → on la fait épeler.
   Lecture : Mail.ReadWrite, comme lib/rappels.js ; pas encore accordé sur ce poste = rien ne s'affiche, rien ne se demande.
   Rien n'est supprimé ni déplacé dans la boîte. ?demo : une ligne inventée. ?test : seulement les défunts « SUPPRIMER TEST … ». */
(function(){
 "use strict";
 if(window.PFREFUS) return;
 var M="https://graph.microsoft.com/v1.0/me/", BOITE="contact@pf-burkhard.fr", DEBUT=Date.parse("2026-12-20T00:00:00+01:00"), JOURS=14;
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 async function gx(m,u,t,b){ var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},b?{"Content-Type":"application/json"}:{}),body:b?JSON.stringify(b):undefined});
  if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,160)); if(r.status===202||r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tous(u,t){ var L=[],n=0; while(u&&n++<10){ var j=await gx("GET",u,t); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 var objet=function(s){ return S(s).replace(/^(non remis|undeliverable|undelivered)\s*:?\s*/i,"").replace(/\s+/g," "); };
 /* la première adresse de l'avis = celle qui a refusé (accents compris : c'est parfois la cause) ; jamais la nôtre */
 function adresse(t){ return (S(t).match(/[^\s<>()\[\]:;,"«»]+@[^\s<>()\[\]:;,"«»]+/g)||[]).map(function(x){ return x.replace(/\.+$/,"").toLowerCase(); }).filter(function(x){ return !/@pf-burkhard\.fr$/.test(x); })[0]||""; }
 var destis=function(m){ return (m.toRecipients||[]).concat(m.ccRecipients||[]).map(function(r){ return S(r.emailAddress&&r.emailAddress.address).toLowerCase(); }); };
 /* av = avis « Non remis », env = mails envoyés, J = Journal (fields) → les refus qui restent à régler (simple calcul, testable) */
 function calculer(a){ var av=a.avis||[], env=a.envoyes||[], J=a.jou||[], mo=window.PFMAILSFAM.motif, cle=window.PFMAILSFAM.cle, vu={}, out=[];
  av.map(function(m){ return {m:m,t:Date.parse(m.receivedDateTime),ob:objet(m.subject),a:adresse(m.bodyPreview)||adresse((m.body||{}).content)||destis(m).filter(function(x){ return !/@pf-burkhard\.fr$/.test(x); })[0]||""}; })
   .filter(function(x){ return x.a&&x.t>=DEBUT; }).sort(function(x,y){ return y.t-x.t; }).forEach(function(x){
    var k=(x.a+"|"+x.ob).toLowerCase(); if(vu[k]) return; vu[k]=1;
    var id=x.t.toString(36);
    var R=J.filter(function(f){ return mo(f.Motif,"refus")===id; }).sort(function(u,v){ return Date.parse(u.Quand)-Date.parse(v.Quand); }).pop();
    if(R&&!mo(R.Motif,"annule")) return;
    /* reparti depuis : même objet, envoyé après l'avis, et pas refusé à son tour (un nouvel avis fait sa propre ligne, plus récente) */
    if(env.some(function(e){ return objet(e.subject)===x.ob&&Date.parse(e.sentDateTime)>x.t; })) return;
    var f=J.filter(function(f){ return mo(f.Motif,"mail").toLowerCase()===x.a; }).sort(function(u,v){ return Date.parse(v.Quand)-Date.parse(u.Quand); })[0];
    /* une autre adresse a servi pour cette famille depuis l'avis : c'est réglé */
    if(f&&J.some(function(g){ return cle(g.Title)===cle(f.Title)&&mo(g.Motif,"mail")&&mo(g.Motif,"mail").toLowerCase()!==x.a&&Date.parse(g.Quand)>x.t; })) return;
    var o=env.filter(function(e){ return objet(e.subject)===x.ob&&destis(e).indexOf(x.a)>=0&&Date.parse(e.sentDateTime)<=x.t+6e4; }).sort(function(u,v){ return Date.parse(v.sentDateTime)-Date.parse(u.sentDateTime); })[0];
    out.push({k:"ref:"+id,type:"refus",ico:"📭",titre:"Mail pas arrivé",id:id,adresse:x.a,objet:x.ob,lien:x.m.webLink||"",envoi:o?o.id:"",nom:f?S(f.Title):"",sous:x.ob}); });
  return out; }
 async function lire(o,J,fiche){ var A; if(window.PFJOURNAL&&PFJOURNAL.attente) J=J.concat(PFJOURNAL.attente().map(function(y){ return y.f||{}; }));   /* « Réglé » noté sans réseau : la trace attend sur ce poste, elle compte déjà ici */
  if(o.demo) A=JOUE?[]:[{k:"ref:demo",type:"refus",ico:"📭",titre:"Mail pas arrivé",id:"demo",adresse:"famille.modele@exmple.fr",objet:"Crémation de Madame Claire MODÈLE : jeudi à 15 h",sous:"Crémation : jeudi à 15 h",nom:"Claire MODÈLE",envoi:"demo"}];
  else { var t=await o.jeton(["Mail.ReadWrite"]), me=await gx("GET",M.slice(0,-1)+"?$select=mail,userPrincipalName",t); if([me.mail,me.userPrincipalName].map(function(x){ return S(x).toLowerCase(); }).indexOf(BOITE)<0) return [];
   var de=new Date(Math.max(DEBUT,Date.now()-JOURS*864e5)).toISOString();
   var av=await PFPRIVE.suite({get:function(u){ return gx("GET",u,t); },url:M+"messages?$filter="+encodeURIComponent("receivedDateTime ge "+de+" and startswith(subject,'Non remis')")+"&$top=50",sel:"id,subject,receivedDateTime,bodyPreview,body,toRecipients,webLink,parentFolderId",max:20});   /* 27/12 : « personnel », « privé » : seul l'objet est lu */
   if(!av.length){ (window.PFVERIF=window.PFVERIF||{}).refus=Date.now(); return []; }
   var env=await PFPRIVE.periode({get:function(u){ return gx("GET",u,t); },base:"me/mailFolders/sentitems/messages",champ:"sentDateTime",de:Date.parse(de)-2*864e5,max:20,sel:"id,subject,sentDateTime,toRecipients,ccRecipients,parentFolderId"});
   A=calculer({avis:av,envoyes:env,jou:J}); (window.PFVERIF=window.PFVERIF||{}).refus=Date.now(); }
  return A.map(function(l){ if(l.nom) fiche(l,l.nom); else { l.defunt=l.adresse; l.sansNom=true; } l.mail=""; return l; })
   .filter(function(l){ return o.test?/SUPPRIMER/i.test(l.nomDossier||""):!/SUPPRIMER/i.test(l.nomDossier||""); }); }
 var JOUE=false;
 /* le corps du mail d'origine, sans la signature (elle est remise par la fenêtre ou par la lettre) */
 function sansSignature(h){ var d=new DOMParser().parseFromString(S(h),"text/html"); [].forEach.call(d.querySelectorAll("script,style,meta,link,title"),function(x){ x.remove(); });
  var w=d.createTreeWalker(d.body,4), n; while((n=w.nextNode())) if(/bien cordialement/i.test(n.nodeValue)){ var r=d.createRange(); r.setStartBefore(n); r.setEndAfter(d.body.lastChild); r.deleteContents(); break; }
  [].forEach.call(d.querySelectorAll("*"),function(x){ [].slice.call(x.attributes).forEach(function(a){ if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }); });
  return d.body.innerHTML; }
 function noter(l,o,lib,mo){ return PFJOURNAL.noter({nom:l.nomDossier||l.adresse,etape:"MAIL",libelle:lib,etat:"Fait",par:(window.PFQUI&&PFQUI.get())||o.qui||"",motif:mo},o).then(function(r){ if(o.demo) JOUE=!/annule=1/.test(mo); return r; }); }
 function regle(l,o){ return noter(l,o,"Mail pas arrivé, réglé","refus="+l.id+";refusee="+l.adresse); }
 function annuler(l,o){ return noter(l,o,"Mail pas arrivé, alerte remise","refus="+l.id+";annule=1"); }
 /* « ✓ Alerte retirée · Annuler », 10 secondes ; ensuite la trace reste au Journal */
 function barre(l,o,remise){ var v=document.getElementById("pfRefBarre"); if(v) v.remove(); var d=document.createElement("div"); d.id="pfRefBarre"; d.setAttribute("role","status");
  d.style.cssText="position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:6px;background:#fff;color:#1f2f4d;border-radius:16px;padding:6px 8px 6px 18px;font:600 16px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;z-index:10001;box-shadow:0 8px 30px rgba(29,43,74,.25);white-space:nowrap";
  d.innerHTML='<style>#pfgToast{display:none!important}</style><span>✓ Alerte retirée</span><button type="button" style="font:inherit;color:#0071e3;background:none;border:0;min-height:44px;padding:0 12px;cursor:pointer">Annuler</button>';
  document.body.appendChild(d); var fin=setTimeout(function(){ d.remove(); },10000);
  d.querySelector("button").addEventListener("click",function(){ var b=this; clearTimeout(fin); b.disabled=true; annuler(l,o).then(function(){ d.remove(); remise(); }).catch(function(e){ b.disabled=false; window.PFCONFIRME.toast("⚠️ Pas annulé : "+(window.PFLU?PFLU.dire(e):"réessayez")); }); }); }
 async function ouvrir(l,o,fini){ var C=window.PFCONFIRME, html="", pj=[];
  try{ if(o.demo) html="<p>Bonjour "+esc(l.salut)+",</p><p>La crémation de <b>"+esc(l.qui)+"</b> aura lieu <b>jeudi à 15 h</b>, au <b>crématorium de Sarrebruck</b>.</p><p>Prenez soin de vous.</p>";
   else if(l.envoi){ var t=await o.jeton(["Mail.ReadWrite"]), m=await gx("GET",M+"messages/"+l.envoi+"?$select=body",t); html=sansSignature(m.body&&m.body.content);
    pj=(await gx("GET",M+"messages/"+l.envoi+"/attachments",t)).value.filter(function(a){ return a["@odata.type"]==="#microsoft.graph.fileAttachment"&&a.contentId!=="logo-pfb"; })
     .map(function(a){ return {"@odata.type":a["@odata.type"],name:a.name,contentType:a.contentType,contentBytes:a.contentBytes,isInline:!!a.isInline,...(a.contentId?{contentId:a.contentId}:{})}; }); } }
  catch(e){ console.warn("mail refusé",e); }
  if(!html){ C.toast("⚠️ Le mail d'origine n'est pas retrouvé : il s'ouvre dans Outlook."); if(l.lien) window.open(l.lien,"_blank"); return; }
  C.ouvrir(Object.assign({},l,{type:"renvoi",html:html,pj:pj,mail:"",refuse:l.adresse,titreF:"📭 Mail pas arrivé",ico:""}),{demo:o.demo,test:o.test,jeton:o.jeton,qui:o.qui,
   noter:async function(c){ await noter(l,o,c.voie==="mail"?"Mail renvoyé à la famille":"Lettre à la famille : "+l.objet,c.motif+";refus="+l.id); fini(); }}); }
 window.PFREFUS={lire:lire,calculer:calculer,ouvrir:ouvrir,regle:regle,annuler:annuler,barre:barre,adresse:adresse,objet:objet,sansSignature:sansSignature};
})();
