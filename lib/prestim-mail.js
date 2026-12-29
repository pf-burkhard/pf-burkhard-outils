/* 29/12/2026 (l'agence : « valider faits, déclarer les porteurs, attitrer des personnes : c'est trop compliqué ») :
   LE mail de déclaration à PRESTIM, le même depuis le Planning et depuis la page Porteurs (il était écrit dans porteurs.html, texte inchangé).
   PRESTIM ne sait que le jour, l'heure et les noms, jamais pourquoi. Rien ne part sans qu'une personne appuie sur « Envoyer ».
     PFPRESTIM.dest()                                → l'adresse ; avec ?test=…@pf-burkhard.fr celle-ci ; ?test sans adresse : "" (rien ne peut partir)
     PFPRESTIM.liste(lignes de « Cache appli »)      → {etat: "ok" | "absente" | "illisible", L: [[Prénom, NOM, complet?]…]}
     PFPRESTIM.trouver(L, nom) · PFPRESTIM.plein(x)  → le porteur de la liste (ou null) · son nom entier
     PFPRESTIM.contenu({jour: Date, heure: "HH:MM", noms, remplace}) → {sujet, corps} ; remplace = une liste déjà envoyée a changé
     PFPRESTIM.envoyer({sujet, corps}, jeton)        → brouillon dans contact@ (signature, logo), puis envoi ; {pieces:[{nom, b:octets d'un PDF}]} = joint ces PDF, boite = la boîte d'où il part, si ce n'est pas contact@ (heures.html) ; jeton = async (portées) → jeton
     PFPRESTIM.noter({jour: Date, noms, heure, titres}, options de PFJOURNAL.noter) → une ligne « Fait » au Journal de chaque défunt du jour ; rend ces lignes
   Aucun nom de personne ici (dépôt public). */
(function(){
 "use strict";
 if(window.PFPRESTIM) return;
 var Q=new URLSearchParams(location.search), ENTEST=Q.has("test"), TEST=(Q.get("test")||"").trim(), GR="https://graph.microsoft.com/v1.0/";
 var ROOT=(function(){ var s=document.currentScript&&document.currentScript.src||""; return s.replace(/lib\/prestim-mail\.js.*$/,""); })();
 var pad=function(n){ return String(n).padStart(2,"0"); }, iso=function(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 var norm=function(s){ return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim(); };
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 /* en test : seulement une adresse de test @pf-burkhard.fr, sinon AUCUN destinataire (jamais la vraie adresse de PRESTIM) */
 function dest(){ return ENTEST?(/^[^@\s]+@pf-burkhard\.fr$/i.test(TEST)?TEST:""):"prestim@orange.fr"; }
 function plein(x){ return x[2]||(x[0]+" "+x[1]); }
 function trouver(L,n){ var k=norm(n); return (L||[]).find(function(x){ return [x[0],plein(x),x[0]+" "+x[1],x[1]].some(function(v){ return norm(v)===k; }); })||null; }
 function liste(ca){ var it=(ca||[]).find(function(x){ return norm((x.fields||{}).Title)==="prestim"; }); if(!it) return {etat:"absente",L:[]};
  try{ var f=it.fields, k=Object.keys(f).find(function(x){ return /^json$/i.test(x); }), L=JSON.parse(f[k]||"[]");
   L=(Array.isArray(L)?L:[]).filter(function(x){ return Array.isArray(x)&&String(x[0]==null?"":x[0]).trim()&&String(x[1]==null?"":x[1]).trim(); }).map(function(x){ return x.slice(0,3).map(function(v){ return String(v==null?"":v).trim(); }); });
   return {etat:L.length?"ok":"illisible",L:L}; }catch(e){ return {etat:"illisible",L:[]}; } }
 function contenu(o){ var jour=o.jour.toLocaleDateString("fr-FR",{weekday:"long",day:"2-digit",month:"2-digit"});
  return {sujet:(ENTEST?"TEST ":"")+"PRESTIM – "+iso(new Date())+" – Déclaration porteurs Pompes Funèbres BURKHARD – "+jour,
   corps:"Bonjour,\n\n"+(o.remplace?"Un changement : cette liste remplace la précédente.\n\n":"")+"Pourriez-vous déclarer ces porteurs pour les Pompes Funèbres BURKHARD, le "+jour+" à partir de "+String(o.heure||"").replace(":","h")+" ?\n"
    +o.noms.map(function(x){ return "- "+x; }).join("\n")+"\n\nMerci beaucoup et belle journée !\nBien cordialement,"}; }

 var SIGN='<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt"><br>Bien cordialement,<br><br><b>L&#39;équipe des Pompes Funèbres BURKHARD</b><br><br></div><table style="border-collapse:collapse;font-family:Arial,sans-serif"><tbody><tr><td style="padding:0 14px 0 0;vertical-align:middle"><img src="cid:logo-pfb" width="170" alt="PF BURKHARD" style="display:block;border:0"></td><td style="border-left:2px solid #7C693E;padding:0 0 0 14px;vertical-align:middle"><div style="font-size:13px;font-weight:bold;color:#7C693E;line-height:18px">Permanence 24h/24 · 7j/7</div><div style="font-size:20px;font-weight:bold;color:#000;line-height:26px"><a href="tel:+33387870021" style="color:#000;text-decoration:none">03 87 87 00 21</a></div><div style="font-size:13px;color:#555;line-height:18px">Forbach – Behren</div></td></tr></tbody></table>';
 function b64(blob){ return new Promise(function(ok,ko){ var r=new FileReader(); r.onload=function(){ ok(String(r.result).split(",")[1]); }; r.onerror=ko; r.readAsDataURL(blob); }); }
 async function logo(){ try{ var b=await (await fetch(ROOT+"logo-signature.png",{cache:"force-cache"})).blob(); return [{"@odata.type":"#microsoft.graph.fileAttachment",name:"logo.png",contentType:"image/png",contentBytes:await b64(b),isInline:true,contentId:"logo-pfb"}]; }catch(e){ console.warn("logo",e); return []; } }
 async function post(u,t,body){ var r=await fetch(GR+u,{method:"POST",headers:Object.assign({Authorization:"Bearer "+t},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
  if(!r.ok){ var d=""; try{ d=(await r.text()).slice(0,120); }catch(x){} throw new Error("Microsoft "+r.status+(d?" "+d:"")); }
  return r.status===202||r.status===204?null:r.json().catch(function(){ return null; }); }
 /* un PDF : d'un coup sous 3 Mo, sinon par morceaux (règle de Microsoft) */
 async function joindre(u,p,t){ var bl=new Blob([p.b],{type:"application/pdf"}), n=p.b.length, PAS=3*1024*1024;
  if(n<PAS){ await post(u+"/attachments",t,{"@odata.type":"#microsoft.graph.fileAttachment",name:p.nom,contentType:"application/pdf",contentBytes:await b64(bl)}); return; }
  var s=await post(u+"/attachments/createUploadSession",t,{AttachmentItem:{attachmentType:"file",name:p.nom,size:n}});
  for(var d=0;d<n;d+=PAS){ var f=Math.min(n,d+PAS), r=await fetch(s.uploadUrl,{method:"PUT",headers:{"Content-Type":"application/octet-stream","Content-Range":"bytes "+d+"-"+(f-1)+"/"+n},body:bl.slice(d,f)}); if(!r.ok) throw new Error("pièce jointe "+r.status); } }
 async function envoyer(c,jeton){ var a=dest(); if(!a) throw new Error("Essai sans adresse @pf-burkhard.fr : rien n'est parti");
  var t=await jeton(["Mail.ReadWrite"]), html=esc(c.corps.replace(/\n*Bien cordialement,\s*$/,"")).replace(/\n/g,"<br>");
  var j=await post("me/messages",t,{subject:c.sujet,body:{contentType:"HTML",content:'<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt">'+html+"</div>"+(window.PFQUI&&PFQUI.signe?PFQUI.signe(SIGN):SIGN)},toRecipients:[{emailAddress:{address:a}}],attachments:await logo()});
  if(c.pieces) try{ for(var i=0;i<c.pieces.length;i++) await joindre("me/messages/"+encodeURIComponent(j.id),c.pieces[i],t); }
  catch(x){ console.warn("pièce",x); try{ await fetch(GR+"me/messages/"+encodeURIComponent(j.id),{method:"DELETE",headers:{Authorization:"Bearer "+t}}); }catch(y){} throw new Error("La feuille n'a pas pu être jointe : rien n'est parti"); }
  try{ await post("me/messages/"+encodeURIComponent(j.id)+"/send",await jeton(["Mail.Send"])); }
  catch(x){ console.warn("envoi",x); throw new Error("Envoi direct refusé : le mail est gardé dans "+(c.boite||"contact@")+" › Brouillons, envoyez-le de là"); }
  return true; }
 function noter(o,opt){ if(!window.PFJOURNAL) return []; var vus={}, L=[];
  (o.titres||[]).forEach(function(n){ var k=norm(n); if(!k||vus[k]) return; vus[k]=1;
   var x={nom:n,etape:"PORT",libelle:"Déclaration des porteurs envoyée à PRESTIM pour le "+pad(o.jour.getDate())+"/"+pad(o.jour.getMonth()+1),etat:"Fait",motif:"jour="+iso(o.jour)+";porteurs="+o.noms.map(function(v){ return v.replace(/[;,=]/g," "); }).join(","),preuve:o.heure?"base="+o.heure:""};
   L.push({Title:n,Etape:x.etape,Libelle:x.libelle,Etat:x.etat,Motif:x.motif,Preuve:x.preuve,Par:window.PFQUI&&PFQUI.get?PFQUI.get():"",Quand:new Date().toISOString()});
   PFJOURNAL.noter(x,opt).catch(function(e){ console.warn("journal",e); }); });
  return L; }
 window.PFPRESTIM={dest:dest,liste:liste,trouver:trouver,plein:plein,contenu:contenu,envoyer:envoyer,noter:noter};
})();
