/* 23/12/2026 (l'agence) : 📩 la photo que la famille a envoyée par mail est proposée là où on la dépose (Nécro & avis).
   Avant : ouvrir Outlook, retrouver le mail, enregistrer la photo, revenir, la rechercher sur l'ordinateur. Maintenant : « Utiliser cette photo ».
   - Lecture seule de contact@ (rien n'est écrit, déplacé ni marqué lu) et rien n'est gardé, sauf la photo choisie, rangée comme avant par lib/photo-defunt.js.
   - On regarde les mails reçus depuis la veille du décès (14 jours sans date, 30 au plus). Un iPhone met la photo DANS le texte du mail :
     Microsoft répond alors « pas de pièce jointe » (hasAttachments faux). On demande donc les pièces jointes de chaque mail possible, sans s'y fier.
   - Proposée d'office : le nom (ou le prénom, d'une adresse personnelle) est dans l'objet, le début du texte, le nom de la photo ou l'expéditeur,
     ou la même adresse a échangé avec l'agence un mail au nom du défunt. Les autres : seulement en touchant « Voir les autres photos reçues ».
   - Jamais posée toute seule : une erreur de visage paraîtrait dans le journal. « Annuler » 10 s, la photo n'est rangée au dossier qu'ensuite.
   S'accroche à la case #drop (ou au choix « Avec photo ») de l'étape affichée ; ne touche à rien d'autre dans la page.
   API : window.PFPHMAIL = { trier(mails, qui), image(piece, sure) } (calculs seuls, testables) */
(function(){
 "use strict";
 if(window.PFPHMAIL) return;
 var G="https://graph.microsoft.com/v1.0/", BOITE="contact@pf-burkhard.fr", J=864e5;
 var PERSO=/@(gmail|googlemail|orange|wanadoo|hotmail|outlook|live|msn|icloud|me|mac|yahoo|ymail|free|sfr|neuf|numericable|laposte|bbox|aol|gmx|web|t-online|proton|protonmail|pm)\.(com|fr|de|net|me|lu|be)$/i;
 var S=function(v){ return String(v==null?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var plat=function(x){ return " "+S(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim()+" "; };
 var a=function(texte,mot){ var m=plat(mot); return m.trim().length>=3&&plat(texte).indexOf(m)>=0; };
 var adr=function(r){ return S(r&&r.emailAddress&&r.emailAddress.address).toLowerCase(); };
 var notre=function(x){ return /@pf-burkhard\.fr$/.test(x); };
 function demo(){ try{ return /[?&]demo/.test(location.search)||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return /[?&]demo/.test(location.search); } }

 /* ---------- calculs ---------- */
 /* de quel défunt parle ce texte ou cette adresse ? */
 function nomme(q,texte,adresse){ return [q.nom,q.naiss].some(function(n){ if(!n) return false; if(a(texte,n)) return true;
   var c=plat(n).replace(/ /g,""); return c.length>=5&&plat(adresse).replace(/ /g,"").indexOf(c)>=0; }); }
 /* mails reçus et envoyés → ceux qui peuvent porter la photo ; sur = pour ce défunt */
 function trier(L,q){ var lies={};
  L.forEach(function(m){ if(!nomme(q,S(m.subject)+" "+S(m.bodyPreview),"")) return;
   var de=adr(m.from); (notre(de)?(m.toRecipients||[]).map(adr):[de]).forEach(function(x){ if(PERSO.test(x)) lies[x]=1; }); });
  return L.filter(function(m){ return !m.isDraft&&adr(m.from)&&!notre(adr(m.from)); }).map(function(m){ var de=adr(m.from), perso=PERSO.test(de), t=S(m.subject)+" "+S(m.bodyPreview);
   return {m:m,perso:perso,sur:nomme(q,t+" "+S(m.from.emailAddress.name),de)||!!lies[de]||(perso&&a(m.subject,q.prenom))}; })
   .filter(function(x){ return x.sur||x.perso; })
   .sort(function(x,y){ return (y.sur-x.sur)||(Date.parse(y.m.receivedDateTime)-Date.parse(x.m.receivedDateTime)); }); }
 /* une pièce jointe qui peut être une photo (ni logo, ni petite image de signature) */
 function image(p,sure){ var n=S(p.name); if(!/^image\//i.test(S(p.contentType))&&!/\.(jpe?g|png|webp|heic|heif)$/i.test(n)) return false;
  if(/svg|gif/i.test(S(p.contentType))||/logo|signature|^outlook-|^image0\d\d\.(png|gif)$/i.test(n)) return false;
  return (+p.size||0)>=(sure?8000:15000); }
 function quand(d){ d=new Date(d); var z=function(x){ x=new Date(x); x.setHours(0,0,0,0); return +x; }, n=Math.round((z(Date.now())-z(d))/J), h=d.getHours()+" h "+String(d.getMinutes()).padStart(2,"0");
  return (n===0?"aujourd'hui":n===1?"hier":d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}))+" à\u00a0"+h.replace(/ /g,"\u00a0"); }

 /* ---------- lecture ---------- */
 async function jeton(){ for(var i=0;i<60&&!window.PFPHOTO;i++) await new Promise(function(ok){ setTimeout(ok,100); });   /* chargé après la page, par lib/defunt-bloc.js */
  if(!window.PFPHOTO||!PFPHOTO.jeton) throw new Error("pas connecté"); return PFPHOTO.jeton(["Mail.ReadWrite"]); }
 async function gx(u,t,b){ var r=await fetch(u,{method:b?"POST":"GET",headers:Object.assign({Authorization:"Bearer "+t},b?{"Content-Type":"application/json"}:{}),body:b?JSON.stringify(b):undefined}); if(!r.ok) throw new Error("Mails "+r.status); return r.json(); }
 async function chercher(q){ if(demo()) return exemples(q);
  var t=await jeton(), me=await gx(G+"me?$select=mail,userPrincipalName",t);
  if([me.mail,me.userPrincipalName].map(function(x){ return S(x).toLowerCase(); }).indexOf(BOITE)<0) throw new Error("pas connecté");   /* jamais la boîte de quelqu'un */
  var dd=Date.parse(q.deces), de=Math.max(isNaN(dd)?Date.now()-14*J:Math.min(dd-J,Date.now()-J),Date.now()-30*J);
  var jetes=(await Promise.all(["deleteditems","junkemail"].map(function(f){ return gx(G+"me/mailFolders/"+f+"?$select=id",t).then(function(x){ return x.id; }).catch(function(){ return ""; }); }))).filter(Boolean);
  var L=[], n=0, u=G+"me/messages?$filter="+encodeURIComponent("receivedDateTime ge "+new Date(de).toISOString())+"&$orderby="+encodeURIComponent("receivedDateTime desc")+"&$select=id,subject,bodyPreview,from,toRecipients,receivedDateTime,isDraft,parentFolderId,webLink&$top=250";
  while(u&&n++<8){ var j=await gx(u,t); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; }
  var C=trier(L.filter(function(m){ return jetes.indexOf(m.parentFolderId)<0; }),q).slice(0,80), out=[];
  for(var i=0;i<C.length;i+=20){ var lot=C.slice(i,i+20), R=await gx(G+"$batch",t,{requests:lot.map(function(x,k){ return {id:String(k),method:"GET",url:"/me/messages/"+encodeURIComponent(x.m.id)+"/attachments?$select=id,name,contentType,size,isInline"}; })});
   var rates=0; (R.responses||[]).forEach(function(r){ var x=lot[+r.id]; if(r.status!==200){ rates++; return; }
    ((r.body&&r.body.value)||[]).forEach(function(p){ var sur=x.sur||(x.perso&&nomme(q,p.name,""))||(x.perso&&a(p.name,q.prenom)); if(image(p,sur)) out.push({sur:sur,de:S(x.m.from.emailAddress.name)||adr(x.m.from),objet:S(x.m.subject),t:Date.parse(x.m.receivedDateTime),lien:S(x.m.webLink),nom:S(p.name),type:S(p.contentType),
     lire:function(){ return octets(x.m.id,p.id); }}); }); });
   if(rates) throw new Error("Mails : "+rates+" illisibles"); }   /* une lecture à moitié ratée ne se fait pas passer pour « aucune photo » */
  return out.sort(function(x,y){ return y.t-x.t; }); }
 async function octets(m,p){ var t=await jeton(), r=await fetch(G+"me/messages/"+encodeURIComponent(m)+"/attachments/"+encodeURIComponent(p)+"/$value",{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Photo "+r.status); return r.blob(); }
 /* télécharge et vérifie : c'est une vraie photo (pas une bannière) que ce navigateur sait montrer */
 async function charger(x){ if(x.url||x.non||x.muet) return x; var b=await x.lire(), ty=/^image\//i.test(x.type)?x.type:/png$/i.test(x.nom)?"image/png":/webp$/i.test(x.nom)?"image/webp":/hei[cf]$/i.test(x.nom)?"image/heic":"image/jpeg";
  b=new Blob([b],{type:ty}); var u=URL.createObjectURL(b), im=new Image(); im.src=u;
  try{ await im.decode(); }catch(e){ URL.revokeObjectURL(u); if(/hei[cf]/i.test(ty)) x.muet=true; else x.non=true; return x; }   /* format iPhone que Windows n'affiche pas : on le dit, avec le mail */
  var w=im.naturalWidth, h=im.naturalHeight; if(Math.min(w,h)<120||Math.max(w,h)/Math.min(w,h)>3){ URL.revokeObjectURL(u); x.non=true; return x; }
  x.blob=b; x.url=u; return x; }

 /* ---------- exemples inventés (?demo) ---------- */
 function dessin(fond,habit){ return function(){ return new Promise(function(ok){ var c=document.createElement("canvas"); c.width=480; c.height=600; var x=c.getContext("2d"); x.fillStyle=fond; x.fillRect(0,0,480,600);
   x.fillStyle=habit; x.beginPath(); x.ellipse(240,600,190,210,0,0,7); x.fill(); x.fillStyle="#e8c4a6"; x.fillRect(205,330,70,80); x.beginPath(); x.ellipse(240,250,88,112,0,0,7); x.fill();
   x.fillStyle="#d9d9de"; x.beginPath(); x.ellipse(240,175,98,62,0,Math.PI,0); x.fill(); x.fillStyle="#4a3b32"; [208,272].forEach(function(p){ x.beginPath(); x.arc(p,245,6,0,7); x.fill(); });
   x.strokeStyle="#a5644e"; x.lineWidth=5; x.lineCap="round"; x.beginPath(); x.arc(240,280,34,.35,Math.PI-.35); x.stroke(); c.toBlob(ok,"image/jpeg",.9); }); }; }
 function exemples(q){ var L=[], h=36e5, T=Date.now(); if(q.nom) L.push({sur:true,de:"Claire MODÈLE",objet:"Photo de "+q.prenom+" "+q.nom,t:T-2*h,nom:"photo.jpg",type:"image/jpeg",lire:dessin("#b9cfe0","#3f5673")},{sur:true,de:"Claire MODÈLE",objet:"Une autre si vous préférez",t:T-1.8*h,nom:"photo2.jpg",type:"image/jpeg",lire:dessin("#d8d2bd","#6d4f63")});
  L.push({sur:false,de:"Hugo SPÉCIMEN",objet:"photo",t:T-26*h,nom:"IMG_0001.jpg",type:"image/jpeg",lire:dessin("#cfe0cf","#4d6b4f")});
  return new Promise(function(ok){ setTimeout(function(){ ok(L); },500); }); }

 /* ---------- à l'écran ---------- */
 var st=document.createElement("style");
 st.textContent='.pfPm{margin-top:14px;font-size:16px;color:var(--pf-encre,#1d2b4a)}.pfPm[hidden]{display:none}.pfPmC{display:flex;gap:18px;align-items:center;background:var(--pf-bleu-clair,#eef5ff);border-radius:16px;padding:16px}'
  +'.pfPmC>img{width:132px;height:165px;object-fit:cover;border-radius:12px;background:#e5e7eb;flex:none}.pfPmT{flex:1;min-width:0}.pfPmT b{display:block;font-size:18px}.pfPmT span{display:block;color:#5b6b85;margin:3px 0;overflow-wrap:anywhere}'
  +'.pfPmT button{margin-top:10px}.pfPmV{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.pfPmV button{padding:0!important;width:64px;height:80px;min-height:0!important;border:3px solid transparent!important;border-radius:12px!important;overflow:hidden;background:#e5e7eb!important;cursor:pointer}'
  +'.pfPmV button[aria-pressed=true]{border-color:var(--pf-bleu,#0071e3)!important}.pfPmV img{width:100%;height:100%;object-fit:cover;display:block}.pfPmL{display:flex;align-items:center;gap:4px 12px;flex-wrap:wrap;color:#5b6b85;min-height:44px}'
  +'.pfPm .pfPmA{font:600 16px/1.2 var(--pf-police,inherit);color:var(--pf-bleu,#0071e3);background:none;border:0;min-height:44px;padding:0 4px;cursor:pointer;text-align:left}'
  +'@media(max-width:480px){.pfPmC{gap:14px;padding:12px}.pfPmC>img{width:108px;height:135px}.pfPmT button.go{width:100%;padding:0 8px!important;text-align:center;justify-content:center}}@media print{.pfPm{display:none!important}}';
 document.head.appendChild(st);
 var P=document.createElement("div"); P.className="pfPm"; P.setAttribute("aria-live","polite");
 var E={cle:null,etat:"",L:[],tout:false,ix:0,t:0}, pose=null, tour=0;
 function qui(){ return {prenom:S(d.prenom),nom:S(d.nom),naiss:S(d.nomNaiss),deces:S(d.dod)}; }
 var cleDe=function(q){ return [plat(q.prenom),plat(q.nom),plat(q.naiss),q.deces].join("|"); };
 var vues=function(){ return E.L.filter(function(x){ return !x.non&&(x.sur||E.tout); }).sort(function(x,y){ return (y.sur-x.sur)||(!!y.url-!!x.url)||(y.t-x.t); }).slice(0,12); };
 async function lancer(){ var q=qui(), moi=++tour; if(E.cle!==cleDe(q)){ E.L.forEach(function(x){ if(x.url&&x!==(pose&&pose.x)) URL.revokeObjectURL(x.url); }); E={cle:cleDe(q),etat:"",L:[],tout:false,ix:0,t:0}; }
  E.etat="cherche"; E.t=Date.now(); dessiner();
  try{ var L=await chercher(q); if(moi!==tour) return; await Promise.all(L.filter(function(x){ return x.sur; }).slice(0,8).map(charger)); if(moi!==tour) return; E.L=L; E.ix=0; E.etat="ok"; if(E.tout) await autres(); }
  catch(e){ if(moi!==tour) return; console.warn("photo par mail",e); E.etat=/pas connecté|interaction|consent|login_required/i.test(S(e.message)+" "+S(e.errorCode))?"muet":"panne"; }
  dessiner(); }
 async function autres(){ E.tout=true; var moi=E, L=E.L.filter(function(x){ return !x.sur; }).slice(0,8); await Promise.all(L.map(charger)); if(E===moi) E.L=E.L.filter(function(x){ return x.sur||L.indexOf(x)>=0; }); }
 function bouton(t,f,c){ var b=document.createElement("button"); b.type="button"; b.className=c||"pfPmA"; b.textContent=t; b.onclick=f; return b; }
 function ligne(t){ var l=document.createElement("div"); l.className="pfPmL"; if(t){ var s=document.createElement("span"); s.textContent=t; l.appendChild(s); } for(var i=1;i<arguments.length;i++) if(arguments[i]) l.appendChild(arguments[i]); return l; }
 function dessiner(){ P.textContent=""; P.hidden=d.photo==="0"&&!pose; if(P.hidden) return;
  if(pose){ P.appendChild(ligne("✓ Photo reçue de "+pose.x.de,bouton("Annuler",annuler))); return; }
  if(E.etat==="muet"){ P.hidden=true; return; }
  if(E.etat==="cherche"){ if(!photoURL) P.appendChild(ligne("⏳ Recherche de la photo dans les mails…")); return; }
  if(E.etat==="panne"){ if(!photoURL) P.appendChild(ligne("⚠️ Les mails n'ont pas répondu.",bouton("Réessayer",lancer))); return; }
  var ouvrir=function(){ E.ouvert=true; dessiner(); }, V=vues(), plus=!E.tout&&E.L.some(function(x){ return !x.sur&&!x.non; });
  if(photoURL&&!E.ouvert){ if(V.length||plus) P.appendChild(ligne("",bouton("📩 Changer pour une photo reçue par mail",ouvrir))); return; }   /* déjà une photo : on ne la remplace que si on le demande */
  var voir=plus?bouton("Voir les autres photos reçues",async function(){ var b=this; b.disabled=true; b.textContent="⏳ Les photos arrivent…"; try{ await autres(); }catch(e){ console.warn(e); E.tout=false; E.etat="panne"; } dessiner(); }):null;
  if(!V.length){ P.appendChild(ligne(E.tout?"Aucune photo reçue par mail.":S(d.nom)?"Pas de photo reçue par mail à ce nom.":"",voir)); return; }
  var x=V[E.ix]||V[0], c=document.createElement("div"); c.className="pfPmC";
  c.innerHTML=(x.url?'<img alt="Photo reçue de '+esc(x.de)+'">':"")+'<div class="pfPmT"><b>📩 Reçue par mail</b><span>'+esc(x.de)+", "+esc(quand(x.t))+"</span>"+(x.objet?"<span>« "+esc(x.objet)+" »</span>":"")+"</div>";
  var T=c.querySelector(".pfPmT"); if(x.url){ c.querySelector("img").src=x.url; T.appendChild(bouton("Utiliser cette photo",function(){ utiliser(x); },"btn go")); }
  else { var s=document.createElement("span"); s.textContent="Format iPhone : cet ordinateur ne peut pas l'afficher."; T.appendChild(s); if(/^https:/.test(x.lien)) T.appendChild(bouton("Ouvrir le mail",function(){ window.open(x.lien,"_blank","noopener"); })); }
  P.appendChild(c);
  if(V.length>1){ var r=document.createElement("div"); r.className="pfPmV"; V.forEach(function(y,i){ var b=bouton(y.url?"":"📷",function(){ E.ix=i; dessiner(); },"no-pf"); b.setAttribute("aria-label","Photo "+(i+1)+", de "+y.de); b.setAttribute("aria-pressed",String(y===x)); if(y.url){ var im=new Image(); im.alt=""; im.src=y.url; b.appendChild(im); } r.appendChild(b); }); P.appendChild(r); }
  if(voir) P.appendChild(ligne("",voir)); }
 /* ---------- choisir, annuler ---------- */
 var retenir=function(b){ var n=S(d.prenom)&&S(d.nom)?PFPHOTO.cle(clean(cap(d.prenom))+" "+up(clean(d.nom))):""; phRange={k:n,b:b}; phRepris=n; };   /* la page range la photo au dossier toute seule : on la fait patienter */
 function utiliser(x){ if(pose||!x.blob) return;
  var stop=function(e){ if(e.target.closest&&e.target.closest("#drop")){ e.preventDefault(); e.stopPropagation(); } }; document.addEventListener("click",stop,true); setTimeout(function(){ document.removeEventListener("click",stop,true); },600);   /* double clic : la case de dépôt remonte sous le doigt */
  var av={blob:photoBlob,photo:d.photo,range:phRange,cle:E.cle}; pose={x:x,av:av};
  d.photo="1"; retenir(x.blob); pose.fin=setTimeout(finir,10000); E.ouvert=false; setPhoto(x.blob); save(); }
 function finir(){ if(!pose) return; clearTimeout(pose.fin); var b=pose.x.blob; pose=null; if(photoBlob===b) phRange={k:"",b:null}; dessiner(); }
 function annuler(){ if(!pose) return; clearTimeout(pose.fin); var p=pose; pose=null; if(photoBlob!==p.x.blob){ dessiner(); return; }   /* changée à la main entre-temps : on n'y touche pas */
  d.photo=p.av.photo; if(p.av.blob){ setPhoto(p.av.blob); phRange=p.av.range; } else { if(photoURL) URL.revokeObjectURL(photoURL); photoURL=""; photoBlob=null; try{ localStorage.removeItem(PKEY); }catch(e){} retenir(null); renderStep(); }
  save(); toast("↩ Photo retirée"); }
 /* ---------- accroche ---------- */
 var attente=0;
 function poser(){ var B=document.getElementById("stepBox"); if(!B||typeof d==="undefined") return; var z=B.querySelector("#drop"), k=B.querySelector('.pick[data-k="photo"]'); k=k&&(k.closest(".picks")||k.parentNode); if(!z&&!k) return;
  if(pose&&(photoBlob!==pose.x.blob||pose.av.cle!==cleDe(qui()))) finir();
  if(z?z.previousSibling!==P:k.nextSibling!==P){ if(z) z.parentNode.insertBefore(P,z); else k.parentNode.insertBefore(P,k.nextSibling); }
  clearTimeout(attente); if(d.photo!=="0"&&E.cle!==cleDe(qui())) attente=setTimeout(lancer,E.cle===null?0:700);   /* nom en cours de frappe : on attend qu'il soit fini */
  dessiner(); }
 function debut(){ var B=document.getElementById("stepBox"); if(!B) return; var rq=0; new MutationObserver(function(L){ if(rq||L.every(function(m){ return P.contains(m.target); })) return; rq=setTimeout(function(){ rq=0; poser(); },0); }).observe(B,{childList:true,subtree:true}); poser();
  /* la famille envoie la photo pendant qu'on remplit : au retour sur la page, on regarde de nouveau */
  document.addEventListener("visibilitychange",function(){ if(!document.hidden&&P.isConnected&&!pose&&!photoURL&&d.photo!=="0"&&E.etat!=="cherche"&&Date.now()-E.t>30000) lancer(); }); }
 window.PFPHMAIL={trier:trier,image:image};
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",debut); else debut();
})();
