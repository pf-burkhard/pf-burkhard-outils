/* lib/papiers-envoi.js — 24/12/2026 (l'agence : « des mails prédéfinis et adaptés ») : 📎 Envoyer des papiers, depuis la page du défunt.
   Avant : ouvrir Outlook, retrouver le mail « SCAN », « Transférer », taper l'adresse et le texte. Ici : on choisit À QUI, les papiers
   sont déjà dans son dossier (OneDrive › Défunts › NOM Prénom), le mail s'écrit tout seul selon la personne et les papiers cochés.
   Un papier qui sort juste du scanner se coche aussi : il part avec le mail, puis il est rangé dans le dossier du défunt.
   Rien ne part sans le clic « Envoyer ». Un papier qui manque est dit, jamais bloquant. Un scan au nom d'un AUTRE défunt n'est pas coché.
   Aucune IA, aucun service extérieur : des textes fixes, et la lecture du scan se fait dans l'appareil (lib/scan-lecture.js).
   PFPAPIERS.ouvrir(x, o)
   24/12 (le laissez-passer) : « La préfecture » n'est proposée que si le corps ou les cendres partent hors de France (x.prefecture, donné par lib/chemin-dossier.js ;
   les papiers attendus et le texte viennent de lib/laissez-passer.js ; l'adresse est la dernière qui a servi, jamais écrite dans le code).
     x = {defunt, nom:{prenom,nom}, qui (« Madame Alix EXEMPLE »), civ, deces (AAAA-MM-JJ), salut, mail, cimetiere, defunts:[{prenom,nom}], deja:[{pour,papiers,quand}], pour, tel}
     o = {demo, test, jeton(portées), noter: async ({pour, mail, libelle, motif}) }
   29/12 (la dérogation au délai de 14 jours, lib/derogation.js) : x.prefecture.cas = "delai". En plus : la raison (obligatoire), la demande à imprimer et à signer,
   et le Journal garde « Obsèques : délai demandé au préfet » quand le mail est parti.
   29/12 (l'agence : « regarde toutes les demandes qu'on fait par mail… et mets la chose en fonctionnement ») : l'hôpital, le notaire et la tutelle en plus,
   les adresses déjà utilisées dans les autres dossiers se touchent (x.vus = lireDeja de tout le Journal ; hôpital : aussi l'Annuaire), et un scan choisi dans
   « Scans à ranger » arrive déjà coché : x.coche = [{id, t, medical, on}] ; dans ce cas personne n'est
   choisi d'avance (un papier ne part pas chez la famille par habitude). Un seul geste : envoyé, rangé, noté.
   29/12 (le laissez-passer facile, lib/laissez-papier.js) : x.prefecture.lettre = la demande déjà remplie, à imprimer et à signer.
   PFPAPIERS.texte(x) → {objet, html} · PFPAPIERS.lireDeja(lignes du Journal) → x.deja */
(function(){
"use strict";
if(window.PFPAPIERS) return;
var BASE=(function(){ try{ return new URL("../",document.currentScript.src).href; }catch(e){ return ""; } })();
var GR="https://graph.microsoft.com/v1.0/", A_RANGER_MAX=8, LIMITE=20*1024*1024, LEGER=10*1024*1024, SIMPLE=2.9e6;
var S=function(v){ return String(v==null?"":v).trim(); };
var esc=function(s){ return S(s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
var norm=function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); };
var p2=function(n){ return String(n).padStart(2,"0"); };
var enc=function(p){ return p.split("/").map(encodeURIComponent).join("/"); };
var MAIL_OK=/^[^\s@;,]+@[^\s@;,]+\.[^\s@;,]+$/;
var PERSO=/@(gmail|googlemail|orange|wanadoo|laposte|free|sfr|neuf|numericable|bbox|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|mac|aol|gmx|web|t-online|proton|protonmail)\.[a-z.]+$/i;
/* avis réglementaire du 29/12 : le certificat de décès (partie médicale) n'est jamais coché d'office et se regarde avant ; pièce d'identité et livret (des proches
   vivants) ne partent pas d'ici tant que les pièces jointes n'ont pas de mot de passe. La préfecture garde ses règles (lib/laissez-passer.js). */
var CERTIF=function(p){ return /certificat de deces/.test(norm(p.t)); }, PROCHES=function(t){ return /piece d identite|carte d identite|\bcni\b|passeport|titre de sejour|livret/.test(norm(t)); };
var MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
var jourTxt=function(iso){ var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(S(iso)); return m?(+m[3]===1?"1er":+m[3])+" "+MOIS[+m[2]-1]+" "+m[1]:""; };
var heure=function(iso){ var d=new Date(iso), a=new Date(); return (d.toDateString()===a.toDateString()?"":"le "+p2(d.getDate())+"/"+p2(d.getMonth()+1)+" ")+"à "+d.getHours()+" h "+p2(d.getMinutes()); };

/* ---------- à qui, et ce qu'on lui envoie d'habitude ---------- */
var QUI=[
 {k:"famille",e:"👪",t:"La famille",ch:"Adresse mail de la famille",d:[]},
 {k:"assurance",e:"🛡️",t:"L'assurance",ch:"Adresse mail de l'assurance",d:["Acte de décès","Facture"]},
 {k:"hopital",e:"🏥",t:"L'hôpital",ch:"Adresse mail de l'hôpital",d:["Pouvoir"]},
 {k:"notaire",e:"⚖️",t:"Le notaire",ch:"Adresse mail du notaire",d:["Facture"]},
 {k:"tutelle",e:"🧑‍⚖️",t:"La tutelle",ch:"Adresse mail de la tutelle",d:[]},
 {k:"confrere",e:"🤝",t:"D'autres pompes funèbres",ch:"Leur adresse mail",d:["Demande d'inhumation","Autorisation de la mairie","Certificat de crémation"]},
 {k:"marbrier",e:"🪨",t:"Le marbrier",ch:"Adresse mail du marbrier",d:[],mail:"contact@lamarbreriedekeskastel.fr"},
 {k:"prefecture",e:"🏛️",t:"La préfecture",ch:"Adresse mail de la préfecture",d:[]},
 {k:"crema",e:"🔥",t:"Le crématorium",ch:"Adresse mail du crématorium",d:[]},   /* 29/12 : seulement depuis « Dossier de crémation » (x.crema, lib/dossier-cremation.js) */
 {k:"autre",e:"✏️",t:"Quelqu'un d'autre",ch:"Adresse mail",d:[]}];
/* les raisons qui reviennent ; elles se touchent, puis se complètent */
var RAISONS=function(crem){ return ["La famille n'a pas pu s'organiser plus tôt.","De la famille proche vient de loin.",crem?"Le crématorium n'avait pas de place plus tôt.":"Le cimetière n'était pas prêt plus tôt."]; };
var quiDe=function(k){ return QUI.find(function(q){ return q.k===k; })||QUI[0]; };
/* comment on le dit dans une phrase */
var DIT={"acte de deces":"l'acte de décès","certificat de deces":"le certificat de décès","certificat de cremation":"le certificat de crémation","declaration de deces":"la déclaration de décès","pouvoir":"le pouvoir",
 "piece d identite":"la pièce d'identité","livret de famille":"le livret de famille","autorisation de la mairie":"l'autorisation de la mairie","devis signe":"le devis signé","devis":"le devis","facture":"la facture","photo":"la photo",
 "avis de deces":"l'avis de décès","demande d inhumation":"la demande d'inhumation","demande de cremation":"la demande de crémation","demande de fermeture du cercueil":"la demande de fermeture du cercueil","attestation de presence":"l'attestation de présence",
 "demande de derogation":"la demande de dérogation","autorisation du procureur":"l'autorisation du procureur","demande de laissez passer":"la demande de laissez-passer","demande pour les cendres":"la demande d'autorisation","declaration de transport":"la déclaration de transport","certificat de non contagion":"le certificat de non-contagion","proces verbal de mise en biere":"le procès-verbal de mise en bière"};
var TYPES=["Acte de décès","Certificat de décès","Certificat de crémation","Déclaration de décès","Demande d'inhumation","Pouvoir","Pièce d'identité","Livret de famille","Autorisation de la mairie","Devis","Facture"];
var dit=function(n){ return DIT[norm(n)]||"« "+S(n)+" »"; };
/* « 2026-12-15 – Scan – Acte de décès 2.pdf » → « Acte de décès » */
function titre(n){ var t=S(n).replace(/\.[^.]+$/,"").replace(/^⚠️ SUPPRIMER - TEST – /,"").replace(/^\d{4}-\d\d-\d\d\s*[–-]\s*/,"").replace(/^Scan\s*[–-]\s*/i,"").replace(/\s+\d$/,""); return t||"Document"; }

/* ---------- le mail : la personne + les papiers cochés ---------- */
function texte(x){ var N=x.qui||x.defunt, q=esc(N), k=x.pour||"famille", P=(x.papiers||[]).map(S).filter(Boolean), D=(k==="prefecture"&&x.prefecture&&x.prefecture.cas==="delai"?PFDEROG.dits(P,x.prefecture.crem,dit):P.map(dit)), a=function(re){ return P.some(function(p){ return re.test(norm(p)); }); };
 var decede=x.civ==="Madame"?"décédée":x.civ==="Monsieur"?"décédé":"", jour=jourTxt(x.deces), cim=S(x.cimetiere)?(/^(cimeti|columb)/i.test(x.cimetiere)?S(x.cimetiere):"cimetière de "+S(x.cimetiere)):"";
 var liste="<ul>"+(D.length?D:["…"]).map(function(d){ return "<li><b>"+esc(d.charAt(0).toUpperCase()+d.slice(1))+"</b></li>"; }).join("")+"</ul>";
 var joint=function(suite){ return D.length===1?"<p>Ci-joint <b>"+esc(D[0])+"</b> pour "+q+suite+".</p>":"<p>Ci-joint, pour "+q+suite+" :</p>"+liste; };
 var maj=function(t){ return t.charAt(0).toUpperCase()+t.slice(1); }, ob, c, fin="<p>Merci beaucoup !</p>";
 if(k==="famille"){ ob=D.length===1?maj(D[0])+" pour "+N:"Les documents pour "+N;
  c="<p>"+(x.salut?"Bonjour "+esc(x.salut)+",":"Bonjour,")+"</p>"+joint(x.tel?", comme demandé au téléphone":"")
   +(a(/^devis$/)?"<p>Si tout vous convient, <b>renvoyez-nous le devis signé</b> : une photo bien lisible, en réponse à ce mail, suffit.</p>":"")
   +(a(/^(acte|certificat|livret|autorisation)/)?"<p>Gardez bien ce mail : vous pourrez réimprimer "+(D.length>1?"ces documents":"le document")+" quand vous en aurez besoin.</p>":"");
  fin="<p>Prenez soin de vous.</p>"; }
 else if(k==="assurance"){ ob="Obsèques de "+N+(S(x.contrat)?" – contrat n° "+S(x.contrat):"");
  c="<p>Bonjour,</p><p>Nous nous occupons des obsèques de <b>"+q+"</b>"+(jour&&decede?", "+decede+" le "+jour:"")+(S(x.contrat)||jour&&!decede?" ("+[jour&&!decede?"décès le "+jour:"",S(x.contrat)?"contrat n° <b>"+esc(x.contrat)+"</b>":""].filter(Boolean).join(", ")+")":"")+".</p><p>Ci-joint :</p>"+liste
   +"<p>Pourriez-vous nous dire si le dossier est complet, et le montant pris en charge ?</p>"; }
 else if(k==="hopital"){ ob="Départ du corps de "+N;
  c="<p>Bonjour,</p><p>La famille nous a confié les obsèques de <b>"+q+"</b>"+(jour&&decede?", "+decede+" le "+jour:"")+".</p><p>Ci-joint :</p>"+liste
   +"<p>Pourriez-vous nous dire <b>à partir de quand nous pouvons venir</b>, et s'il vous manque une pièce ?</p>"; }
 else if(k==="notaire"||k==="tutelle"){ ob="Obsèques de "+N;
  c="<p>Bonjour,</p><p>Nous nous occupons des obsèques de <b>"+q+"</b>"+(jour&&decede?", "+decede+" le "+jour:"")+".</p>"+(D.length?"<p>Ci-joint :</p>"+liste:"")
   /* la mission du tuteur s'arrête au décès (Code civil, art. 418) : on ne lui demande pas de régler */
   +(k==="tutelle"?"<p>Pouvez-vous nous indiquer <b>le notaire ou la personne qui s'occupe de la succession</b>, et nous dire si un <b>contrat obsèques</b> existe ?</p>"
    :a(/^facture/)?"<p>Pouvez-vous nous dire si la succession pourra <b>régler cette facture</b>, et vers quelle date ?</p>":"<p>S'il vous manque une pièce, dites-le-nous.</p>"); }
 else if(k==="confrere"){ ob="Documents pour "+N;
  c="<p>Bonjour,</p>"+joint("")+(a(/^demande d inhumation/)?"<p>Pourriez-vous nous donner <b>le jour et l'heure</b>, et nous dire s'il manque une pièce ?</p>":"<p>S'il vous manque une pièce, dites-le-nous.</p>"); }
 else if(k==="marbrier"){ ob=(D.length===1?maj(D[0]):"Documents")+" – "+x.defunt; c="<p>Salut,</p>"+joint(cim?" ("+esc(cim)+")":""); }
 else if(k==="prefecture"&&x.prefecture){ var pr=(x.prefecture.cas==="delai"?PFDEROG:PFPASSE).mail(Object.assign({},x.prefecture,{qui:N,civ:x.civ,decesTxt:jour,liste:liste,raison:x.raison})); ob=pr.objet; c=pr.html; }
 else if(k==="crema"&&x.crema){ var cr=PFCREMA.mail({qui:N,defunt:x.defunt,quand:x.crema.quand,liste:PFCREMA.liste(P,dit)}); ob=cr.objet; c=cr.html; }
 else { ob=D.length===1?maj(D[0])+" pour "+N:"Documents pour "+N; c="<p>Bonjour,</p>"+joint(""); }
 return {objet:ob,html:c+fin}; }

/* le Journal garde ce qui est parti : « papiers=Acte de décès, Facture » */
function lireDeja(L){ var m=function(t,k){ var r=new RegExp("(?:^|;)"+k+"=([^;]*)").exec(S(t)); return r?r[1]:""; };
 return (L||[]).filter(function(f){ return m(f.Motif,"papiers"); }).map(function(f){ return {pour:m(f.Motif,"pour")||"famille",papiers:m(f.Motif,"papiers").split(",").map(S),quand:f.Quand,a:m(f.Motif,"a"),cas:m(f.Motif,"cas"),contrat:m(f.Motif,"contrat")}; })
  .sort(function(a,b){ return String(b.quand).localeCompare(String(a.quand)); }); }

/* une adresse retirée à la main n'est plus proposée, sauf si quelqu'un l'utilise de nouveau ensuite : « oubli=1;pour=notaire;a=… » */
function lireOublis(L){ var m=function(t,k){ var r=new RegExp("(?:^|;)"+k+"=([^;]*)").exec(S(t)); return r?r[1]:""; };
 return (L||[]).filter(function(f){ return m(f.Motif,"oubli"); }).map(function(f){ return {pour:m(f.Motif,"pour"),a:m(f.Motif,"a"),quand:f.Quand}; }); }

/* ---------- Microsoft ---------- */
async function g(m,u,t,body){ var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
 if(!r.ok){ var e=new Error("Microsoft "+r.status); e.status=r.status; throw e; } if(r.status===202||r.status===204) return null; var x=await r.text(); return x?JSON.parse(x):null; }
function b64(b){ return new Promise(function(ok,ko){ var r=new FileReader(); r.onload=function(){ ok(String(r.result).split(",")[1]); }; r.onerror=ko; r.readAsDataURL(b); }); }
function charger(f,test){ return test()?Promise.resolve():new Promise(function(ok,ko){ var s=document.createElement("script"); s.src=BASE+f; s.onload=ok; s.onerror=function(){ ko(new Error("lecture indisponible")); }; document.head.appendChild(s); }); }
async function octets(p,o){ if(p.b) return p.b;
 if(p.fichier) return p.b=new Uint8Array(await p.fichier.arrayBuffer());
 if(p.demo) return p.b=await feuille(p.demo);
 var t=await o.jeton(["Files.ReadWrite"]);
 if(p.scan) return p.b=await PFSCANS.octets(p.scan,t);
 var r=await fetch(GR+"me/drive/items/"+encodeURIComponent(p.id)+"/content",{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("« "+p.t+" » n'a pas pu être lu ("+r.status+")"); return p.b=new Uint8Array(await r.arrayBuffer()); }
/* un faux papier, pour les exemples */
async function feuille(L){ var c=document.createElement("canvas"); c.width=827; c.height=1169; var x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,827,1169); x.fillStyle="#1d1d1f"; x.textAlign="center"; x.font="700 34px Arial"; x.fillText(L[0].toUpperCase(),413,170); x.font="26px Arial"; x.fillText(L[1],413,250);
 x.fillStyle="#e5e5ea"; for(var i=0;i<13;i++) x.fillRect(100,350+i*52,i%4===3?380:627,12);
 var b=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.85); }); return PFSCANS.enPdf([new Uint8Array(await b.arrayBuffer())]); }

/* 1) brouillon dans contact@, 2) les pièces une par une, 3) l'envoi. Une pièce qui échoue : le brouillon est retiré, rien n'est parti. */
async function partir(m,P,o){ if(o.demo){ await new Promise(function(r){ setTimeout(r,400); }); return; }
 var A=m.a; if(o.test){ A=S(new URLSearchParams(location.search).get("test")); if(!MAIL_OK.test(A)) throw new Error("essai sans adresse (?test=vous@exemple.fr)"); }
 var t=await o.jeton(["Mail.ReadWrite"]), ts=await o.jeton(["Mail.Send"]), sg=PFCONFIRME.signature(), j=null;
 try{ var L=[]; for(var i=0;i<P.length;i++) L.push(await octets(P[i],o));
  j=await g("POST",GR+"me/messages",t,{subject:(o.test?"TEST – ":"")+m.objet,body:{contentType:"HTML",content:'<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.45">'+m.html+"</div>"+sg},toRecipients:[{emailAddress:{address:A}}],attachments:await PFCONFIRME.logo()});
  var B=GR+"me/messages/"+encodeURIComponent(j.id), vus={};
  for(i=0;i<P.length;i++){ var b=L[i], pdf=PFSCANS.estPdf(b), ext=pdf?"pdf":(/\.([a-z0-9]+)$/i.exec(P[i].nomF||"")||[])[1]||"jpg", n=(P[i].t+" – "+m.defunt).replace(/[\\/:*?"<>|#%]/g," "); vus[n]=(vus[n]||0)+1; if(vus[n]>1) n+=" "+vus[n]; n+="."+ext;
   var bl=new Blob([b],{type:pdf?"application/pdf":P[i].mime||"application/octet-stream"});
   if(b.length<SIMPLE) await g("POST",B+"/attachments",t,{"@odata.type":"#microsoft.graph.fileAttachment",name:n,contentType:bl.type,contentBytes:await b64(bl)});
   else { var s=await g("POST",B+"/attachments/createUploadSession",t,{AttachmentItem:{attachmentType:"file",name:n,size:b.length}}), PAS=3*1024*1024;
    for(var d=0;d<b.length;d+=PAS){ var f=Math.min(b.length,d+PAS), r=await fetch(s.uploadUrl,{method:"PUT",headers:{"Content-Type":"application/octet-stream","Content-Range":"bytes "+d+"-"+(f-1)+"/"+b.length},body:bl.slice(d,f)}); if(!r.ok) throw new Error("pièce jointe "+r.status); } } } }
 catch(e){ if(j) try{ await g("DELETE",GR+"me/messages/"+encodeURIComponent(j.id),t); }catch(x){ console.warn("brouillon",x); } throw e; }
 try{ await g("POST",B+"/send",ts); }
 catch(e){ if(e.status){ try{ await g("DELETE",B,t); }catch(x){ console.warn("brouillon",x); } throw e; }
  var z=new Error("coupure"); z.doute=true; throw z; } }   /* la connexion a coupé pendant l'envoi : on ne sait pas, on le dit */

/* ---------- la fenêtre ---------- */
function style(){ if(document.getElementById("pfpaS")) return; var s=document.createElement("style"); s.id="pfpaS"; s.textContent=
 "#pfpa{position:fixed;inset:0;margin:auto;border:0;padding:0;background:#f5f5f7;border-radius:26px;width:min(1080px,calc(100vw - 32px));max-width:none;height:fit-content;max-height:calc(100dvh - 32px);overflow:hidden;color:#1d1d1f;font:17px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 30px 80px rgba(20,30,60,.28);text-align:left}"
 +"#pfpa[open]{display:flex;flex-direction:column}#pfpa::backdrop{background:rgba(120,128,145,.38);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#pfpa [hidden]{display:none!important}"
 +"#pfpa .hd{display:flex;align-items:center;gap:12px;padding:20px 24px 14px}#pfpa h2{flex:1;margin:0!important;font-size:26px!important;line-height:1.2;letter-spacing:-.02em}#pfpa h2 small{display:block;font-size:16px;font-weight:500;letter-spacing:0;color:#6e6e73;margin-top:2px}"
 +"#pfpa .x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:#e8e8ed;color:#424245;font-size:17px;cursor:pointer}"
 +"#pfpa .co{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 24px 6px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}"
 +"#pfpa #pfpaM{position:sticky;top:0}#pfpa .ca{background:#fff;border-radius:20px;padding:18px 20px;margin:0 0 14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}#pfpa .lb,#pfpa label.lb{display:block;margin:0 0 8px;font-size:15px;font-weight:600;color:#6e6e73}#pfpa .ch{margin-top:14px}"
 +"#pfpa .pu{display:flex;flex-wrap:wrap;gap:8px}#pfpa .pu button{min-height:46px;padding:0 14px;border:1.5px solid #dcdce1;border-radius:14px;background:#fff;color:inherit;font:inherit;font-size:16px;font-weight:600;cursor:pointer}#pfpa .pu a{display:inline-flex;align-items:center;min-height:46px;box-sizing:border-box;padding:0 14px;border-radius:14px;color:#0060c0;font-size:16px;font-weight:600;text-decoration:none}#pfpa .pu button[aria-pressed=true]{border-color:#0071e3;background:#eaf3ff;color:#0058b0}"
 +"#pfpa input[type=text],#pfpa input[type=email],#pfpa select{display:block;box-sizing:border-box;width:100%;min-height:50px;margin:0;padding:10px 14px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:inherit;font:inherit;font-size:17px}#pfpa .du{display:grid;grid-template-columns:1.4fr 1fr;gap:12px}"
 +"#pfpa textarea{display:block;box-sizing:border-box;width:100%;min-height:96px;margin:0;padding:12px 14px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:inherit;font:inherit;font-size:17px;resize:vertical}#pfpa textarea:disabled{background:#f5f5f7;color:#6e6e73}#pfpa .nt{display:block;margin-top:6px;font-size:15px;color:#6e6e73}#pfpa .sgn{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}#pfpa .sgn .b{min-height:46px;padding:0 14px;font-size:16px}"
 +"#pfpa .ra,#pfpa .ad{margin-top:10px}#pfpa .ra button{font-size:15px;text-align:left;padding:8px 14px}#pfpa .ad button{text-align:left;padding:8px 14px;max-width:100%}#pfpa .ad b{display:block;font-size:15px;overflow-wrap:anywhere}#pfpa .ad small{display:block;font-weight:500;font-size:14px;color:#6e6e73}"
 +"#pfpa .ouv{margin:0;padding:10px 24px 0;font-size:15px;line-height:1.35;color:#1d1d1f;text-align:right}#pfpa .pu .ou{min-width:46px;border-color:transparent;color:#6e6e73;padding:0 10px}#pfpa .li{display:flex;align-items:center;gap:12px;min-height:58px;border-top:1px solid #ececf0}#pfpa .li:first-of-type{border-top:0}#pfpa .li label{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:8px 0;cursor:pointer;font-weight:600;overflow-wrap:anywhere}#pfpa .li small{display:block;font-weight:500;font-size:14.5px;color:#6e6e73}#pfpa .li small.ok{color:#0b7a3b}#pfpa .li small.at{color:#8a4b00;font-weight:600}"
 +"#pfpa .li input[type=checkbox]{flex:none;width:24px;height:24px;margin:0;accent-color:#0071e3}#pfpa .vo,#pfpa .pl{min-height:44px;padding:0 12px;border:0;background:none;color:#0060c0;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap}#pfpa .pl{padding:0;margin-top:6px}"
 +"#pfpa .sgn .ch3{flex:1 0 100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 4px;align-items:end}#pfpa .sgn .ch3 .lb{margin-bottom:5px}"
 +"#pfpa .mq{margin:12px 0 0;padding:10px 14px;border-radius:12px;background:#fff4e5;color:#8a4b00;font-weight:600;font-size:16px}#pfpa .vi{color:#6e6e73;margin:4px 0}"
 +"#pfpa .ob{font-weight:700;font-size:18px;margin:0 0 12px;overflow-wrap:anywhere}#pfpa .tx{font-family:Calibri,Arial,sans-serif;font-size:17px;line-height:1.5;color:#000;overflow-wrap:anywhere;outline:none}#pfpa .tx p{margin:0 0 10px}#pfpa .tx ul{margin:0 0 10px;padding-left:22px}#pfpa .tx[contenteditable=true]{border:1.5px solid #0071e3;border-radius:12px;padding:12px 14px;margin-top:12px}#pfpa .sg{pointer-events:none;zoom:.9}"
 +"#pfpa .bt{display:flex;align-items:center;gap:10px;padding:14px 24px 20px}#pfpa .er{flex:1;color:#8a4b00;font-weight:600;font-size:16px}#pfpa .b{min-height:52px;padding:0 20px;border:1.5px solid #dcdce1;border-radius:14px;background:#fff;color:#0060c0;font:inherit;font-weight:650;cursor:pointer;white-space:nowrap}#pfpa .b.go{border-color:#0071e3;background:#0071e3;color:#fff;padding:0 28px}#pfpa .b:disabled{border-color:#e4e5ea;background:#e4e5ea;color:#6b7080;cursor:default}"
 +"#pfpa button:focus-visible,#pfpa input:focus-visible,#pfpa textarea:focus-visible,#pfpa select:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}"
 +"@media(max-width:820px){#pfpa .ouv{text-align:left;padding:10px 18px 0}#pfpa{width:100%;margin:auto 0 0;border-radius:26px 26px 0 0;max-height:94dvh}#pfpa .hd{padding:18px 18px 12px}#pfpa h2{font-size:23px!important}#pfpa .co{display:block;padding:0 14px 4px}#pfpa .ca{padding:16px}#pfpa .bt{flex-wrap:wrap;padding:10px 14px calc(14px + env(safe-area-inset-bottom))}#pfpa .er{flex:1 0 100%}#pfpa .er:empty{display:none}#pfpa .b{flex:1}#pfpa .b.go{flex:2;padding:0 12px}#pfpa .du,#pfpa .sgn .ch3{grid-template-columns:1fr}}";
 document.head.appendChild(s); }

function ouvrir(x,o){ style(); o=o||{}; var vieux=document.getElementById("pfpa"); if(vieux) vieux.remove();
 var E={pour:x.pour||(x.coche?"":"famille"),a:{},assur:"",contrat:"",P:[],etat:"lit",modif:false,objet:"",html:"",main:{},occ:false}, deja=x.deja||[], OUB=(x.oublis||[]).slice(), oublie=function(v){ return OUB.some(function(y){ return y.a===v.a&&y.pour===v.pour&&String(y.quand)>String(v.quand); }); };
 var delai=!!x.prefecture&&x.prefecture.cas==="delai", enDelai=function(){ return delai&&E.pour==="prefecture"; }, pareil=function(y){ return y.pour!=="prefecture"||(y.cas==="delai")===delai; };   /* le laissez-passer et la dérogation ne vont pas au même bureau */
 /* la raison reste dans cet onglet, le temps d'imprimer, signer et scanner ; elle s'efface une fois le mail parti */
 var CLE_R="pfb_raison:"+norm(x.defunt); E.raison=""; if(delai) try{ E.raison=sessionStorage.getItem(CLE_R)||""; }catch(e){}
 /* la demande de laissez-passer : le véhicule et la frontière se retiennent sur ce poste, la commune du décès dans cet onglet seulement */
 var LT=x.prefecture&&x.prefecture.lettre||null, enPasse=function(){ return !!LT&&E.pour==="prefecture"; }, CLE_D="pfb_lp_deces:"+norm(x.defunt), LP={d:"",f:"",v:""};
 if(LT) try{ var lt=JSON.parse(localStorage.getItem("pfb_lp_trajet")||"{}"); LP.v=S(lt.v); LP.f=S((lt.f||{})[x.prefecture.dest.pays]); LP.d=sessionStorage.getItem(CLE_D)||""; }catch(e){}
 var garderLP=function(){ try{ sessionStorage.setItem(CLE_D,LP.d); var y=JSON.parse(localStorage.getItem("pfb_lp_trajet")||"{}"); y.v=LP.v; y.f=y.f||{}; y.f[x.prefecture.dest.pays]=LP.f; localStorage.setItem("pfb_lp_trajet",JSON.stringify(y)); }catch(e){} };
 E.a.famille=S(x.mail); QUI.forEach(function(q){ if(q.mail) E.a[q.k]=q.mail; var d=deja.find(function(y){ return y.pour===q.k&&y.a&&pareil(y)&&!oublie(y); }); if(d) E.a[q.k]=d.a; });
 var CR=x.crema||null, enCrema=function(){ return !!CR&&E.pour==="crema"; }; if(CR) E.a.crema=S(CR.adresse)||E.a.crema;
 var PR=x.prefecture||null, attendus=function(){ return enCrema()?CR.pieces.map(function(p){ return p.t; }).filter(function(t,i,L){ return L.indexOf(t)===i; }):E.pour==="prefecture"&&PR?PR.pieces.map(function(p){ return p.t; }):quiDe(E.pour).d; }; if(PR&&!E.a.prefecture) E.a.prefecture=S(PR.adresse);
 var dA=deja.find(function(y){ return y.pour==="assurance"&&y.contrat; }); if(dA) E.contrat=dA.contrat;
 var w=document.createElement("dialog"); w.id="pfpa"; w.setAttribute("aria-labelledby","pfpaT");
 w.innerHTML='<div class="hd"><h2 id="pfpaT">'+(x.crema?"Dossier de crémation":"Envoyer des papiers")+'<small>'+esc(x.defunt)+'</small></h2><button type="button" class="x" data-a="x" aria-label="Fermer">✕</button></div><div class="co"><div><div class="ca" id="pfpaQ"></div><div class="ca" id="pfpaP" aria-live="polite"></div></div><div class="ca" id="pfpaM"></div></div><p class="ouv" hidden>Ouvrez chaque papier : aucun livret de famille ni pièce d\'identité ne doit partir d\'ici.</p><div class="bt"><span class="er" role="alert"></span>'+(x.crema?'<button type="button" class="b" data-a="impr">🖨️ Imprimer</button>':"")+'<button type="button" class="b" data-a="mod">Modifier</button><button type="button" class="b go" data-a="go">Envoyer</button></div>'
  +'<input type="file" id="pfpaF" multiple hidden>';
 document.body.appendChild(w); if(w.showModal) w.showModal(); else w.setAttribute("open","");
 var $=function(q){ return w.querySelector(q); }, go=$(".go"), dire=function(t){ $(".er").textContent=t||""; }, vivant=function(){ return w.isConnected; };
 var bloque=function(p){ return E.pour!=="prefecture"&&PROCHES(p.t); }, coches=function(){ return E.P.filter(function(p){ return p.on&&!bloque(p); }); }, prets=function(){ return coches().filter(function(p){ return p.t; }); };

 /* 29/12/2026 : les adresses de la préfecture et de la sous-préfecture déjà utilisées dans contact@, avec la date : on touche, on ne tape plus. Aucune n'est choisie toute seule. */
 /* les autres : les dernières adresses qui ont servi pour ce genre de destinataire, depuis 12 mois, tous dossiers confondus,
    sans dire de quel dossier. Jamais celles d'une famille, ni une boîte personnelle (un proche peut être tuteur). */
 var VUS={}; (x.vus||[]).forEach(function(v){ if(!/^(assurance|hopital|notaire|tutelle|confrere)$/.test(v.pour)||!MAIL_OK.test(v.a)||PERSO.test(v.a)||oublie(v)||!(Date.now()-Date.parse(v.quand)<365*864e5)) return; var L=VUS[v.pour]=VUS[v.pour]||[]; if(L.length<4&&!L.some(function(y){ return y.a===v.a; })) L.push({a:v.a,d:v.quand}); });
 function deja3(){ var L=(VUS[E.pour]||[]).concat(E.pour==="hopital"&&E.hop||[]).filter(function(v,i,T){ return T.findIndex(function(y){ return y.a===v.a; })===i; }).slice(0,4);
  return L.length?'<div class="pu ad">'+L.map(function(v){ return '<button type="button" data-ad="'+esc(v.a)+'" aria-pressed="'+(v.a===S(E.a[E.pour]))+'"><b>'+esc(v.a)+"</b><small>"+(v.n?esc(v.n):"dernier mail le "+esc(jourTxt(v.d)))+"</small></button>"+(v.n?"":'<button type="button" class="ou" data-ou="'+esc(v.a)+'" aria-label="Ne plus proposer '+esc(v.a)+'">'+(E.ou===v.a?"Ne plus proposer ?":"✕")+"</button>"); }).join("")+"</div>":""; }
 /* deux touchers : ✕, puis « Ne plus proposer ? ». L'ancien envoi reste écrit au Journal. */
 async function retirer(a){ if(E.ou!==a){ E.ou=a; dessinerQui(); var b=$(".ou[data-ou='"+a.replace(/['\\]/g,"\\$&")+"']"); if(b) b.focus(); return; } var k=E.pour; E.ou="";
  try{ if(o.retirer) await o.retirer({libelle:"Adresse retirée des propositions",motif:"oubli=1;pour="+k+";a="+a}); }catch(e){ console.warn("retrait",e); if(vivant()){ dessinerQui(); dire("L'adresse n'a pas pu être retirée. Réessayez."); } return; }
  OUB.push({pour:k,a:a,quand:new Date().toISOString()}); VUS[k]=(VUS[k]||[]).filter(function(v){ return v.a!==a; }); if(E.a[k]===a) E.a[k]=""; if(vivant()){ dessinerQui(); etat(); } }
 /* les hôpitaux de l'Annuaire qui ont une adresse mail ; celui où repose le défunt en premier. Pas lu : l'adresse se tape, comme avant. */
 async function chercherHopital(){ if(E.hop||E.pour!=="hopital") return; E.hop=[]; try{ var L=[];
   if(o.demo) L=[{n:"Chambre mortuaire, Exempleville",a:"chambre@hopital.example"}];
   else { var t=await o.jeton(["Sites.Read.All"]), u=GR+"sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Annuaire/items?$expand=fields($select=Title,TypeLieu,Commune,Mail)&$top=999";
    while(u){ var r=await g("GET",u,t); (r.value||[]).forEach(function(i){ var f=i.fields||{}, m=S(f.Mail).toLowerCase(); if(MAIL_OK.test(m)&&/hopital|chambre mortuaire|clinique/.test(norm(S(f.TypeLieu)+" "+S(f.Title)))) L.push({n:S(f.Title),a:m,c:norm(f.Commune)}); }); u=r["@odata.nextLink"]; } }
   var ici=norm(x.repos), pres=function(v){ return ici&&(v.c&&ici.indexOf(v.c)>=0||ici.indexOf(norm(v.n))>=0)?1:0; }; E.hop=L.sort(function(a,b){ return pres(b)-pres(a); });
   if(vivant()&&E.pour==="hopital"){ var z=w.querySelector("#pfpaA"), v=w.querySelector("#pfpaQ .ad"); if(v) v.remove(); if(z) z.insertAdjacentHTML("afterend",adresses()); } }catch(e){ E.hop=null; console.warn("annuaire",e); } }
 function adresses(){ return E.pour!=="prefecture"?deja3():!E.vues||!E.vues||!E.vues.length?"":'<div class="pu ad">'+E.vues.map(function(v){ return '<button type="button" data-ad="'+esc(v.a)+'" aria-pressed="'+(v.a===S(E.a.prefecture))+'"><b>'+esc(v.a)+"</b><small>"+(v.m?(delai?"dérogation":"laissez-passer")+" demandé"+(delai?"e":"")+" le ":"dernier mail le ")+esc(jourTxt(v.d))+"</small></button>"; }).join("")+"</div>"+(delai?'<span class="nt">Une dérogation se signe à la préfecture, à Metz. La sous-préfecture fait les laissez-passer.'+(ferme()?" Aujourd'hui elle est fermée : téléphonez, un sous-préfet est de permanence.":"")+"</span>":""); }
 /* arrêtés préfectoraux DCL 2026-A-43, 2026-A-31 et 2026-A-34 (avis réglementaire du 29/12/2026) : à relire deux fois par an */
 var bureau=function(a){ return /^sp-|@sous-/.test(a)?1:0; }, ferme=function(){ var d=new Date(); return !(d.getDay()%6)||!!(window.PFFERIE&&PFFERIE.nom(d)); };
 async function chercherAdresses(){ if(!PR||PR.hors) return; try{ var L;
   if(o.demo) L=[{a:"reglementation@sous-prefecture.example",d:"2026-06-10",m:delai},{a:"funeraire@prefecture.example",d:"2026-03-04",m:false}];
   else { var t=await o.jeton(["Mail.ReadWrite"]), r=await g("GET",GR+"me/messages?$search="+encodeURIComponent('"to:moselle.gouv.fr"')+"&$select=subject,from,toRecipients,sentDateTime&$top=100",t), M={}, re=delai?/d[ée]rog/i:/laiss/i;
    (r.value||[]).forEach(function(m){ if(/gouv\.fr$/i.test(S(m.from&&m.from.emailAddress&&m.from.emailAddress.address))) return; (m.toRecipients||[]).forEach(function(z){ var a=S(z.emailAddress&&z.emailAddress.address).toLowerCase(); if(!/^(sp-|pref-)[^@]*@moselle\.gouv\.fr$/.test(a)) return;
      var v={a:a,d:S(m.sentDateTime),m:re.test(S(m.subject))}, w0=M[a]; if(!w0||v.m&&!w0.m||v.m===w0.m&&v.d>w0.d) M[a]=v; }); });
    L=Object.keys(M).map(function(a){ return M[a]; }); }
   E.vues=L.sort(function(a,b){ return (delai?bureau(a.a)-bureau(b.a):0)||(b.m-a.m)||(a.d<b.d?1:-1); }).slice(0,3); if(vivant()&&E.pour==="prefecture"){ var c=w.querySelector("#pfpaA"); if(c) c.insertAdjacentHTML("afterend",adresses()); } }catch(e){ console.warn("adresses",e); } }
 function dessinerQui(){ var q=quiDe(E.pour);
  $("#pfpaQ").innerHTML=(CR?"":'<span class="lb">À qui ?</span><div class="pu">'+QUI.filter(function(y){ return y.k!=="crema"&&(y.k!=="prefecture"||PR); }).map(function(y){ return '<button type="button" data-q="'+y.k+'" aria-pressed="'+(y.k===E.pour)+'">'+y.e+" "+esc(y.t)+"</button>"; }).join("")+(x.mairie?'<a href="'+esc(x.mairie)+'">🏛️ La mairie ›</a>':"")+"</div>")
   +'<div class="ch"'+(E.pour?"":" hidden")+'><label class="lb" for="pfpaA">'+esc(q.ch)+'</label><input id="pfpaA" type="email" inputmode="email" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="nom@exemple.fr" value="'+esc(E.a[E.pour]||"")+'">'+adresses()+"</div>"
   +(E.pour==="assurance"?'<div class="ch"><label class="lb" for="pfpaC">N° de contrat</label><input id="pfpaC" type="text" autocomplete="off" value="'+esc(E.contrat)+'"></div>':"")
   +(E.pour==="notaire"?'<span class="nt">Le signataire est d\'accord pour l\'envoi de la facture au notaire ?</span>':"")
   +(enDelai()?(PR.note?'<span class="nt">'+esc(PR.note)+"</span>":"")+'<div class="ch"><label class="lb" for="pfpaR">La raison du retard (obligatoire)</label><textarea id="pfpaR" rows="3" aria-describedby="pfpaRn"'+(E.modif?" disabled":"")+">"+esc(E.raison)+'</textarea>'+(E.modif?"":'<div class="pu ra">'+RAISONS(PR.crem).map(function(t){ return '<button type="button" data-ra="'+esc(t)+'" aria-pressed="'+(E.raison.indexOf(t)>=0)+'">'+esc(t)+"</button>"; }).join("")+"</div>")+'<span class="nt" id="pfpaRn">Sans parler de santé ni de religion.</span></div>':""); }
 function ligne(p,i){ var d=deja.find(function(y){ return y.pour===E.pour&&pareil(y)&&y.papiers.some(function(z){ return norm(z)===norm(p.t); }); });
  var s=p.lit?"<small>Lecture du scan…</small>":bloque(p)?'<small class="at">Confidentiel : ne part pas d\'ici</small>':CERTIF(p)&&!p.vu&&!p.lit&&!p.medical?'<small class="at">À regarder avant de l\'envoyer</small>':p.medical?'<small class="at">⚠️ Partie médicale visible : confidentielle, regardez le papier avant de l\'envoyer</small>':p.autre?'<small class="at">Au nom de '+esc(p.autre)+" : à vérifier</small>":d?'<small class="ok">✓ déjà envoyé le '+new Date(d.quand).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})+"</small>":p.scan?"<small>Sorti du scanner "+esc(heure(p.scan.recu))+"</small>":p.fichier?"<small>Ajouté à la main</small>":p.date?"<small>"+esc(p.date)+"</small>":"";
  return '<div class="li"><label><input type="checkbox" data-i="'+i+'"'+(bloque(p)?" disabled":p.on?" checked":"")+"><span>"+esc(p.t||(p.lit?"Scan":"Scan, à nommer"))+s+'</span></label><button type="button" class="vo" data-v="'+i+'" aria-label="Voir '+esc(p.t||"le scan")+'">Voir</button></div>'
   +(p.scan&&p.on&&!p.lit&&(!bloque(p)||p.choix)&&(!p.lu||!p.t||p.choix)?'<select data-t="'+i+'" aria-label="Qu\'est-ce que c\'est ?"><option value="">Qu\'est-ce que c\'est ?</option>'+types(p).map(function(t){ return "<option"+(t===p.t?" selected":"")+">"+esc(t)+"</option>"; }).join("")+"</select>":""); }
 function types(p){ var L=E.pour==="prefecture"?attendus().filter(function(t){ return TYPES.indexOf(t)<0; }).concat(TYPES):TYPES; return L.concat(p.t&&L.indexOf(p.t)<0?[p.t]:[]); }
 /* le dossier de crémation : ce qui n'est pas dans ces papiers. Tant qu'il manque quelque chose, l'étape n'est jamais cochée toute seule */
 function manqueCrema(P){ P=P.filter(function(p){ return !p.autre; }); var nM=P.filter(function(p){ return PFCREMA.a(p.t,PFCREMA.MAIRIE); }).length,
   X=CR.pieces.filter(function(p){ return p.t===PFCREMA.MAIRIE?!nM:!P.some(function(z){ return PFCREMA.a(z.t,p.t); }); }).map(function(p){ return p.n.charAt(0).toLowerCase()+p.n.slice(1); });
  return (X.length?"Pas encore dans son dossier : "+X.join(", ")+".":"")+(nM===1?(X.length?" ":"")+"Un seul papier de la mairie : vérifiez qu'il y a la fermeture du cercueil et la crémation.":""); }
 function manque(){ if(E.etat!=="ok"||!/^(assurance|prefecture|hopital|notaire|crema)$/.test(E.pour)) return "";
  if(enCrema()) return manqueCrema(E.P);
  var M=attendus().filter(function(d){ return !(E.pour==="prefecture"&&PR.pieces.some(function(p){ return p.main&&p.t===d; }))&&!E.P.some(function(p){ return norm(p.t)===norm(d); }); }); var t=M.length?"Pas encore dans son dossier : "+M.map(dit).join(", ")+".":"";
  /* la fermeture et la crémation (ou l'inhumation) : deux accords de la mairie, qui portent le même nom de papier */
  if(enDelai()&&E.P.filter(function(p){ return norm(p.t)===norm(PFDEROG.MAIRIE); }).length===1) t+=(t?" ":"")+"Autorisation de la mairie : vérifiez qu'il y a la fermeture du cercueil et "+(PR.crem?"la crémation":"l'inhumation")+"."; return t; }
 function dessinerP(){ var D=E.P.map(function(p,i){ return [p,i]; }), L=D.filter(function(y){ return !y[0].scan; }), C=D.filter(function(y){ return y[0].scan; }), h='<span class="lb">Quels papiers ?</span>';
  if(E.etat==="lit") h+='<p class="vi">Lecture de son dossier…</p>';
  else { if(E.etat==="ko") h+='<p class="mq" style="margin:0 0 10px">Son dossier n\'a pas pu être lu.</p><button type="button" class="vo" data-a="relire" style="padding-left:0">Réessayer</button>';
   else if(!L.length) h+='<p class="vi">Rien encore dans son dossier.</p>';
   if(enDelai()&&!E.P.some(function(p){ return norm(p.t)===norm(PFDEROG.DEMANDE); })) h+='<div class="sgn"><button type="button" class="b" data-a="signer">🖨️ Imprimer la demande à signer</button><button type="button" class="b" data-a="relire">Elle est scannée</button></div>';
   if(enPasse()&&!E.P.some(function(p){ return norm(p.t)===norm(PFPASSE.DEMANDE); })) h+='<div class="sgn"><div class="ch3">'+[["d","Commune du décès",""],["f","Passage de la frontière",PR.dest.sar?"Ex. : la Brême d'Or":""],["v","Immatriculation","Ex. : AA-123-AA"]].map(function(c){ return '<div><label class="lb" for="pfpaL'+c[0]+'">'+c[1]+'</label><input id="pfpaL'+c[0]+'" data-l="'+c[0]+'" type="text" autocomplete="off" placeholder="'+esc(c[2])+'" value="'+esc(LP[c[0]])+'"></div>'; }).join("")+'</div><button type="button" class="b" data-a="signer">🖨️ Imprimer la demande à signer</button><button type="button" class="b" data-a="relire">Elle est scannée</button>'+(PR.dest.sar?"":'<span class="nt">Demandez au consulat s\'il veut d\'autres papiers.</span>')+'</div>';
   if(E.pour==="prefecture"&&manque()) h+='<p class="mq" style="margin:0 0 8px">'+esc(manque())+"</p>";
   var hL=L.map(function(y){ return ligne(y[0],y[1]); }).join(""), hC=C.map(function(y){ return ligne(y[0],y[1]); }).join(""), tt=function(t){ return '<span class="lb" style="margin:18px 0 2px">'+t+"</span>"; };
   h+=x.coche&&C.some(function(y){ return (x.coche.find(function(z){ return z.id===y[0].k; })||{}).on; })?hC+(hL?tt("Déjà dans son dossier")+hL:""):hL+(hC?tt("Pas encore rangés")+hC:"");
   var m=E.pour==="prefecture"?"":manque(); if(m) h+='<p class="mq">'+esc(m)+"</p>"; if(enCrema()) h+='<p class="nt" style="margin:8px 0 0">Liste à confirmer avec le crématorium.</p>'; }
  $("#pfpaP").innerHTML=h+'<button type="button" class="pl" data-a="plus">＋ Un autre fichier</button>'; }
 function mail(){ if(!E.pour){ E.objet=E.html=""; return; } if(!E.modif){ var m=texte({pour:E.pour,qui:x.qui,civ:x.civ,defunt:x.defunt,deces:x.deces,salut:x.salut,cimetiere:x.cimetiere,contrat:E.contrat,tel:x.tel,crema:CR,prefecture:PR,raison:E.raison,papiers:prets().map(function(p){ return p.t; })}); E.objet=m.objet; E.html=m.html; } }
 function dessinerM(){ mail(); $('[data-a="mod"]').disabled=!E.pour; if(!E.pour){ $("#pfpaM").innerHTML='<p class="vi">Touchez à qui l\'envoyer : le mail s\'écrit tout seul.</p>'; return etat(); } $("#pfpaM").innerHTML=(E.modif?'<label class="lb" for="pfpaO">Objet</label><input id="pfpaO" type="text" value="'+esc(E.objet)+'">':'<div class="ob">'+esc(E.objet)+"</div>")+'<div class="tx"'+(E.modif?' contenteditable="true" role="textbox" aria-multiline="true" aria-label="Le mail"':"")+">"+E.html+'</div><div class="sg">'+PFCONFIRME.signature().replace("cid:logo-pfb",BASE+"logo-signature.png")+"</div>"; $('[data-a="mod"]').textContent=E.modif?"Texte tout prêt":"Modifier"; etat(); }
 function etat(){ var n=coches(), r=n.filter(function(p){ return p.scan&&!p.demoFixe; }).length; go.disabled=E.occ||!MAIL_OK.test(S(E.a[E.pour]))||!n.length&&E.pour!=="tutelle"||enDelai()&&S(E.raison).length<5||n.some(function(p){ return p.lit||!p.t; });
  $(".ouv").hidden=!n.length||E.pour==="prefecture";
  go.textContent=E.occ?"Envoi…":r?"Envoyer et ranger":"Envoyer"; }
 function precocher(){ var d0=attendus(); E.P.forEach(function(p){ if(E.main[p.k]||CERTIF(p)&&!p.vu||p.scan&&!p.sien||p.fichier) return; if(enCrema()){ p.on=!p.autre&&!p.medical&&!CERTIF(p)&&d0.some(function(d){ return PFCREMA.a(p.t,d); }); return; }
  p.on=d0.some(function(d){ return norm(d)===norm(p.t); })&&!E.P.some(function(z){ return z!==p&&z.on&&norm(z.t)===norm(p.t)&&!(enDelai()&&norm(p.t)===norm(PFDEROG.MAIRIE)); }); }); }

 /* son dossier + ce qui sort du scanner */
 async function lire(){ E.etat="lit"; dessinerP(); etat(); var garde=E.P.filter(function(p){ return p.fichier; }), avant=E.P.filter(function(p){ return p.scan; }), L=[], C=[];
  var K=x.coche||[], choisi=function(id){ return K.find(function(y){ return y.id===id; }); };   /* venu de « Scans à ranger » : ce scan-là, page par page comme là-bas */
  if(o.demo){ var N=x.defunt; L=(x.exemples||["Acte de décès","Facture","Avis de décès"]).map(function(t,i){ return {k:"ex"+i,t:t,demo:[t,N],date:"Du 21/12"}; });
   C=[{k:"s1",t:"",scan:{recu:new Date(Date.now()-14*6e4).toISOString()},demo:[delai?PFDEROG.DEMANDE:"Certificat de crémation",N],lira:{t:delai?PFDEROG.DEMANDE:"Certificat de crémation"}},{k:"s2",t:"",scan:{recu:new Date(Date.now()-9e6).toISOString()},demo:["Pouvoir","Louis MODÈLE"],lira:{t:"Pouvoir",autre:"Louis MODÈLE"}}]; if(K.length){ C=K.filter(function(y){ return !y.range; }).map(function(y){ return {k:y.id,t:"",scan:{recu:y.recu},demo:[y.t||"Scan",N],lira:{t:y.t}}; }); K.forEach(function(y){ if(y.range) L.unshift({k:y.id,t:y.t||"Document",demo:[y.t||"Document",N],date:"Rangé à l'instant"}); }); } E.etat="ok"; }
  else { try{ var t=await o.jeton(["Files.ReadWrite"]), u=GR+"me/drive/root:/"+enc(PFDOSSIER.dossier(x.nom))+":/children?$select=id,name,size,file&$top=200", r=await fetch(u,{headers:{Authorization:"Bearer "+t}});
    if(!r.ok&&r.status!==404) throw new Error("OneDrive "+r.status);
    L=(r.status===404?[]:(await r.json()).value||[]).filter(function(f){ return f.file&&!/\.(json|url|lnk)$/i.test(f.name)&&!/^⚠️ SUPPRIM/.test(f.name); }).sort(function(a,b){ return String(b.name).localeCompare(String(a.name)); })
     .map(function(f){ var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(f.name); return {k:f.id,id:f.id,t:titre(f.name),nomF:f.name,mime:f.file.mimeType,taille:f.size||0,date:m?"Du "+m[3]+"/"+m[2]:""}; });
    E.etat="ok"; }catch(e){ console.warn("papiers",e); E.etat="ko"; }
   try{ var T=await PFSCANS.lister(await o.jeton(["Files.ReadWrite"]),K.length?{images:true}:{grouper:true}); C=T.filter(function(s){ return choisi(s.id); }).concat(T.filter(function(s){ return !choisi(s.id); })).slice(0,Math.max(A_RANGER_MAX,K.length)).map(function(s){ return {k:s.id,t:"",scan:s,taille:s.taille||0}; }); }catch(e){ console.warn("scans",e); } }
  if(!vivant()) return; var aLire=[]; if(!E.arrive) L.concat(C).forEach(function(p){ var y=choisi(p.k); if(!y) return; if(p.scan&&y.t){ p.t=y.t; p.sien=!y.medical; } if(y.medical) p.medical=true; if(!y.on) return; E.main[p.k]=true; if(!y.medical&&!CERTIF(p)){ p.on=true; if(p.scan) aLire.push(p); } });
  if(K.some(function(y){ return y.on; })&&!E.arrive&&E.etat==="ok"&&!L.concat(C).some(function(p){ return (choisi(p.k)||{}).on; })) dire("Ce scan n'est plus dans la liste : cherchez-le dans son dossier.");
  E.arrive=true;
  E.P=L.concat(garde,C.map(function(p){ return avant.find(function(y){ return y.k===p.k; })||p; })); precocher();   /* relu : un scan déjà coché le reste */ dessinerP(); dessinerM(); for(var i=0;i<aLire.length;i++) await lireScan(aLire[i]); }
 /* un scan coché : lu dans l'appareil, pour lui donner son nom et vérifier que c'est bien le bon défunt */
 async function lireScan(p){ if(p.lu||p.lit) return; p.lit=true; dessinerP(); dessinerM();
  try{ if(p.lira){ await new Promise(function(r){ setTimeout(r,700); }); p.t=p.t||p.lira.t; p.autre=p.lira.autre||""; }
   else { await charger("lib/scan-lecture.js",function(){ return !!window.PFLECTURE; });
    var moi=x.nom, D=(x.defunts||[]).filter(function(d){ return !PFLECTURE.meme(d,moi); }).concat([moi]), r=await PFLECTURE.lire(p.scan.id,function(){ return octets(p,o); },D);
    p.t=p.t||r.papiers.slice(0,3).join(" + "); var a=[r.qui,r.autre].find(function(y){ return y&&!PFLECTURE.meme(y,moi); }); p.autre=a?S(a.prenom)+" "+S(a.nom).toUpperCase():""; p.medical=!!r.medical; }
   p.lu=!!p.t; }catch(e){ console.warn("lecture",e); }
  p.lit=false; if(p.autre||p.medical||CERTIF(p)&&!p.vu) p.on=false; if(!p.t) p.choix=true; if(vivant()){ dessinerP(); dessinerM(); } }

 var REGARDER="Certificat de décès : touchez « Voir » avant de le cocher.";
 function fermer(){ if(E.occ) return; w.remove(); }
 w.addEventListener("cancel",function(e){ e.preventDefault(); if(grand){ grand=false; return; } fermer(); });
 var grand=false;   /* Échap ferme d'abord l'aperçu, puis la fenêtre */
 w.addEventListener("keydown",function(e){ if(e.key==="Escape"){ var z=document.getElementById("pfsZoom"); grand=!!z&&!z.hidden; } },true);
 w.addEventListener("input",function(e){ var i=e.target.id; dire("");
  if(e.target.dataset.l){ LP[e.target.dataset.l]=S(e.target.value); garderLP(); return; }
  if(i==="pfpaA"){ E.a[E.pour]=S(e.target.value).toLowerCase(); etat(); } else if(i==="pfpaR"){ E.raison=e.target.value; try{ sessionStorage.setItem(CLE_R,E.raison); }catch(x){} if(!E.modif) dessinerM(); }
  else if(i==="pfpaC"){ E.contrat=S(e.target.value).replace(/;/g," "); if(!E.modif) dessinerM(); }
  else if(i==="pfpaO") E.objet=S(e.target.value); else if(e.target.classList.contains("tx")) E.html=e.target.innerHTML; });
 w.addEventListener("change",function(e){ var t=e.target;
  if(t.id==="pfpaF"){ [].slice.call(t.files).forEach(function(f,i){ E.P.push({k:"f"+Date.now()+i,t:titre(f.name),nomF:f.name,fichier:f,taille:f.size,mime:f.type,on:true}); }); t.value=""; dessinerP(); dessinerM(); return; }
  if(t.dataset.t){ var q=E.P[+t.dataset.t]; q.t=t.value; q.choix=true; if(CERTIF(q)&&!q.vu){ q.on=false; dire(REGARDER); } dessinerP(); dessinerM(); return; }
  if(t.dataset.i){ var p=E.P[+t.dataset.i]; if(t.checked&&CERTIF(p)&&!p.vu){ t.checked=false; dire(REGARDER); return; } p.on=t.checked; E.main[p.k]=true; if(p.on&&p.scan&&!p.lu&&!p.t) return lireScan(p); dessinerP(); dessinerM(); var c=$('[data-i="'+t.dataset.i+'"]'); if(c) c.focus(); } });
 w.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; dire("");
  if(b.dataset.q){ E.pour=b.dataset.q; E.ou=""; E.modif=false; if(!/^(famille|autre|prefecture)$/.test(E.pour)){ var ot=E.P.filter(function(p){ return p.on&&CERTIF(p); }); ot.forEach(function(p){ p.on=false; }); if(ot.length) dire("Décoché : le certificat de décès. Cochez-le seulement si on vous le demande."); } precocher(); dessinerQui(); dessinerP(); dessinerM(); chercherHopital(); var y=$('[data-q="'+E.pour+'"]'); if(y) y.focus(); return; }
  if(b.dataset.ou) return void retirer(b.dataset.ou);
  if(b.dataset.ad){ var av=b.dataset.ad; E.a[E.pour]=av; dessinerQui(); etat(); var ba=[].slice.call(w.querySelectorAll("[data-ad]")).find(function(z){ return z.dataset.ad===av; }); if(ba) ba.focus(); return; }
  if(b.dataset.ra){ var rt=b.dataset.ra, rx=S(E.raison); E.raison=rx.indexOf(rt)>=0?S(rx.replace(rt,"").replace(/\s+/g," ")):S(rx+(rx&&!/[.!?]$/.test(rx)?". ":" ")+rt); try{ sessionStorage.setItem(CLE_R,E.raison); }catch(x){} dessinerQui(); dessinerM(); return; }
  if(b.dataset.v){ var p=E.P[+b.dataset.v]; if(/\.(docx?|xlsx?|odt)$/i.test(p.nomF||"")){ dire("Ce fichier s'ouvre dans Word, pas ici."); return; } p.vu=true; return voir(p); }
  var a=b.dataset.a; if(a==="x") return fermer(); if(a==="relire") return lire(); if(a==="plus") return $("#pfpaF").click();
  if(a==="mod"){ E.modif=!E.modif; if(enDelai()) dessinerQui(); dessinerM(); if(E.modif) $(".tx").focus(); return; }
  if(a==="signer") return signer();
  if(a==="impr") return imprimer();
  if(a==="go") return envoyer(); });
 /* la demande de la préfecture, déjà remplie : on l'imprime, on la signe, on la scanne */
 async function signerPasse(){ var t="Demande de laissez-passer – "+x.defunt, f=PFPRINT.ouvrir(t), d=PR.dest; try{ var b=await PFLPAPIER.feuille(Object.assign({},LT,{qui:x.qui||x.defunt,civ:x.civ,decesTxt:jourTxt(x.deces),lieuDeces:LP.d,le:d.sar?PR.depart:PR.tra||PR.depart,depart:PR.meb&&PR.meb.lieu,dest:d.sar?"Sarrebruck (Allemagne), au crématorium":PFPASSE.nomme(d),crem:d.crem,passage:LP.f,vehicule:LP.v.toUpperCase(),fermeLe:PR.meb&&PR.meb.txt,pieces:prets().map(function(p){ return p.t; }).filter(function(t,i,L){ return t!==PFPASSE.DEMANDE&&L.indexOf(t)===i; })})); if(!PFPRINT.pdf(f,b,t)) PFPRINT.telecharger(new Blob([b],{type:"application/pdf"}),t+".pdf"); }
  catch(e){ console.warn("demande",e); PFPRINT.fermer(f); dire("La demande n'a pas pu être préparée. Réessayez."); } }
 async function signer(){ if(enPasse()) return signerPasse(); if(S(E.raison).length<5){ dire("Écrivez d'abord la raison du retard."); var r=$("#pfpaR"); if(r) r.focus(); return; }
  var t="Demande de dérogation – "+x.defunt, f=PFPRINT.ouvrir(t); try{ var b=await PFDEROG.feuille(Object.assign({},PR,{qui:x.qui||x.defunt,civ:x.civ,decesTxt:jourTxt(x.deces),raison:E.raison})); if(!PFPRINT.pdf(f,b,t)) PFPRINT.telecharger(new Blob([b],{type:"application/pdf"}),t+".pdf"); }
  catch(e){ console.warn("demande",e); PFPRINT.fermer(f); dire("La demande n'a pas pu être préparée. Réessayez."); } }
 /* 29/12 : tous les papiers cochés, en une seule impression */
 async function imprimer(){ var P=prets(), t="Dossier de crémation – "+x.defunt; if(E.occ) return; if(!P.length){ dire("Cochez au moins un papier."); return; } if(coches().some(function(p){ return p.lit||!p.t; })){ dire("Un scan n'a pas encore de nom."); return; }
  var f=PFPRINT.ouvrir(t), L=[]; E.occ=true; etat(); try{ for(var i=0;i<P.length;i++){ if(/\.(docx?|xlsx?|odt)$/i.test(P[i].nomF||"")) throw {dit:"« "+P[i].t+" » s'ouvre dans Word : décochez-le."}; L.push(await octets(P[i],o)); }
   var b=await PFCREMA.unSeulPdf(L); if(!PFPRINT.pdf(f,b,t)) PFPRINT.telecharger(new Blob([b],{type:"application/pdf"}),t+".pdf"); E.occ=false; etat(); if(CR&&CR.imprime&&!E.note&&!manqueCrema(P)){ E.note=true; CR.imprime(); } }
  catch(e){ console.warn("impression",e); E.occ=false; etat(); PFPRINT.fermer(f); dire(e&&e.dit||"Les papiers n'ont pas pu être préparés. Réessayez."); } }
 /* l'aperçu en grand est fait pour la page : il passe dans la fenêtre, sinon il resterait derrière */
 function voir(p){ var r=PFSCANS.zoom(function(){ return octets(p,o); },p.t||"Scan"), z=document.getElementById("pfsZoom"); if(z&&z.parentNode!==w) w.appendChild(z); return r; }
 async function envoyer(){ if(go.disabled||E.occ) return; var P=prets(), q=quiDe(E.pour), A=S(E.a[E.pour]);
  if(P.reduce(function(n,p){ return n+(p.taille||0); },0)>(enDelai()?LEGER:LIMITE)){ dire("Trop lourd pour un seul mail : décochez un papier."); return; }
  E.occ=true; etat();
  try{ await partir({a:A,objet:E.objet,html:E.html,defunt:x.defunt},P,o); }
  catch(e){ E.occ=false; etat(); console.warn("envoi",e); dire(e.doute?"La connexion a coupé : regardez les « Éléments envoyés » d'Outlook avant de renvoyer.":"Rien n'est parti ("+S(e.message||e).slice(0,70)+"). Réessayez."); return; }
  var ko=[];
  /* le scan envoyé va dans le dossier du défunt */
  if(!o.demo) for(var i=0;i<P.length;i++) if(P[i].scan) try{ var d=new Date(P[i].scan.recu), base=o.test?"11 - APPLI BURKHARD/Scans/⚠ SUPPRIMER - essais/"+PFDOSSIER.nomDossier(x.nom):PFDOSSIER.dossier(x.nom);
    await PFSCANS.deplacer(P[i].scan,base+"/"+d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+" – Scan – "+P[i].t.replace(/[\\/:*?"<>|#%]/g," ")+"."+(P[i].scan.ext||"pdf"),await o.jeton(["Files.ReadWrite"])); }catch(e){ if(!e.dejaRange){ console.warn("rangement",e); ko.push("pas rangé"); } }
  var pap=P.map(function(p){ return p.t.replace(/[;,=]/g," "); }).join(", ");
  try{ await o.noter({pour:E.pour,mail:A,etape:enDelai()||enCrema()?"OBS":"",libelle:E.pour==="famille"?PFCONFIRME.libelle("doc","mail"):enCrema()?(manqueCrema(prets())?"Obsèques : papiers envoyés au crématorium":"Obsèques : dossier de crémation envoyé"):E.pour==="prefecture"?delai?"Obsèques : délai demandé au préfet":(PR.cas==="cendres"?"Autorisation pour les cendres demandée":"Laissez-passer demandé")+" à la préfecture":(P.length?"Papiers envoyés : ":"Mail envoyé : ")+({assurance:"assurance",hopital:"hôpital",notaire:"notaire",tutelle:"tutelle",confrere:"autres pompes funèbres",marbrier:"marbrier",autre:"autre"})[E.pour],
    motif:["pour="+E.pour,E.pour==="famille"?"mail="+A:"a="+A,E.pour==="prefecture"&&"cas="+PR.cas,enDelai()&&"jour="+PR.jour,enDelai()&&PR.hors&&"hors=1",E.pour==="assurance"&&E.contrat&&"contrat="+E.contrat.replace(/[;=]/g," "),x.tel&&"appel=1","papiers="+(pap||"aucun")].filter(Boolean).join(";")}); }catch(e){ console.warn("journal",e); ko.push("pas noté"); }
  if(enDelai()) try{ sessionStorage.removeItem(CLE_R); }catch(e){}
  E.occ=false; w.remove(); PFCONFIRME.toast(ko.length?"⚠️ Mail parti, mais "+ko.join(" et "):(o.demo?"Exemple, rien n'est parti · ":"")+"✓ "+(!P.length?"Mail envoyé":P.length>1?P.length+" papiers envoyés":"Papier envoyé")+(P.some(function(p){ return p.scan; })?P.length>1?P.filter(function(p){ return p.scan; }).length>1?", scans rangés":", scan rangé":" et rangé":"")); if(o.apres) o.apres(P,ko);
 }
 dessinerQui(); dessinerP(); dessinerM(); lire(); chercherAdresses(); }

window.PFPAPIERS={ouvrir:ouvrir,texte:texte,lireDeja:lireDeja,lireOublis:lireOublis,titre:titre,QUI:QUI};
})();
