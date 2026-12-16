/* 16/12/2026 (besoins 5 et 6, ⭐ A « Relancer en 1 geste », choix du directeur à confirmer par Nathan).
   Une gravure, un médaillon ou un travail de marbrerie « traîne » (carte « Ça traîne » d'À faire, onglet « En retard » de Suivis) :
     1) « ✉️ Préparer la relance » : l'aperçu du mail, déjà rempli, au bon fournisseur (rien à retaper) ;
     2) « Créer le brouillon » : le mail est CRÉÉ EN BROUILLON dans la boîte contact@ (Microsoft Graph, POST
        /users/contact@…/messages = « createDraft »). Il n'est JAMAIS envoyé par la page : on le relit dans Outlook, puis Envoyer.
        DT Céramic n'a pas de mail (registre : commande sur leur site) : « Ouvrir le site DT » puis « Relance faite ✓ ».
     3) une ligne au Journal dossiers (même liste et même écriture que lib/appels.js) : Etape « REL », Libelle « Relance fournisseur ».
        C'est elle qui fait taire la carte 7 jours dans « À faire » (relue au Journal, jamais gardée sur le poste) ; elle n'est
        jamais comptée comme « fait » ni montrée en vert.
   Adresses : celles déjà dans le dépôt (gravure.html CFG.graveurTo, keskastel.html), jamais inventées.
   Ton (registre) : Joël = tutoiement, « Salut Joël, » ; Keskastel = « Bonjour, » (aucune formule écrite au registre) ;
   « nous souhaitons… », « pourriez-vous… » ; « Bien cordialement, L'équipe des Pompes Funèbres BURKHARD ».
   Objet normé (flux « Suivi des envois ») : « Destinataire – AAAA-MM-JJ – Relance – NOM Prénom ».
   ?demo / version d'essai : aperçu seulement, « (exemple : rien n'est créé) » ; la relance d'exemple est gardée pour la
   session du navigateur (sessionStorage) afin de pouvoir passer d'À faire à Suivis. */
(function(){
 if(window.PFRELANCE) return;
 var BOX="contact@pf-burkhard.fr";
 var G="https://graph.microsoft.com/v1.0/";
 var JOU=G+"sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var SC={mail:["Mail.ReadWrite"],journal:["Sites.ReadWrite.All"],lire:["Sites.Read.All"]};
 var JOURS7=7*864e5;
 var LOGO=(function(){ try{ return new URL("../logo-signature.png",document.currentScript.src).href; }catch(e){ return "../logo-signature.png"; } })();
 var F={
  js:{nom:"JS Gravure",to:"jsgravure057@gmail.com",objet:"JS Gravure",salut:"Salut Joël,",tu:true},          // gravure.html (CFG.graveurTo)
  kes:{nom:"Keskastel",to:"contact@lamarbreriedekeskastel.fr",objet:"Keskastel",salut:"Bonjour,",tu:false},  // keskastel.html
  dt:{nom:"DT Céramic",site:"https://dtceramic.fr/commande.asp"}};                                           // medaillon.html (pas de mail)
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var cle=function(s){ return norm(s).split(" ").filter(Boolean).sort().join(" "); };
 var pad=function(n){ return String(n).padStart(2,"0"); };
 var iso=function(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 var jjmm=function(d){ return pad(d.getDate())+"/"+pad(d.getMonth()+1); };
 var esc=function(s){ return S(s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

 /* qui relancer : gravure → JS ; médaillon → DT ; marbrerie → Keskastel seulement pour un travail de Keskastel
    (ouverture-fermeture, monument « à poser »). Un monument encore chez la famille (devis…) : personne (jamais de mail à une famille). */
 function fournisseur(t,o){ o=o||{};
  if(t==="g") return "js"; if(t==="m") return "dt";
  if(t==="k") return o.of||/à poser|keskastel/i.test(S(o.etape)+" "+S(o.action))?"kes":null;
  return null; }
 /* « Henri EXEMPLE » → « EXEMPLE Henri » (NOM en majuscules d'abord, comme les autres objets normés) */
 function nomPrenom(n){ var w=S(n).split(/\s+/).filter(Boolean), N=[], P=[];
  w.forEach(function(x){ (x.length>1&&x===x.toUpperCase()&&/[A-ZÀ-Ý]/.test(x)?N:P).push(x); });
  if(!N.length&&P.length) N=[P.pop().toUpperCase()]; return N.concat(P).join(" "); }

 /* le mail, déjà rempli. l = {t, nom, f, cimetiere, depuis (jj/mm/aaaa), prestation, objectif} */
 function mail(l){ var f=F[l.f]; if(!f||!f.to) return null;
  var ci=l.cimetiere?", cimetière de "+l.cimetiere:"", txt;
  if(l.f==="js"){
   txt="Nous souhaitons savoir où en est la gravure pour "+l.nom+ci+(l.depuis?", commandée le "+l.depuis:"")+".\n"
    +"Pourrais-tu nous dire quand elle pourra être faite ? La famille attend de nos nouvelles, nous voulons pouvoir la tenir au courant.\n\n"
    +"Merci beaucoup pour ton aide !"; }
  else{
   var quoi=l.prestation?l.prestation.toLowerCase():l.t==="k"&&!l.of?"la pose du monument":"les travaux";
   txt="Nous souhaitons savoir où en est "+(/^(ouverture|caveau)/i.test(quoi)?"le chantier « "+l.prestation+" »":quoi)+" pour "+l.nom+ci
    +(l.depuis?(l.of?", ouverture le "+l.depuis:", depuis le "+l.depuis):"")+(l.objectif?" (objectif de fermeture : le "+l.objectif+")":"")+".\n"
    +"Pourriez-vous nous dire quand ce sera terminé ? La famille attend de nos nouvelles, nous voulons pouvoir la tenir au courant.\n\n"
    +"Merci beaucoup pour votre aide !"; }
  return {to:f.to,de:BOX,objet:f.objet+" – "+iso(new Date())+" – Relance – "+nomPrenom(l.nom),
   texte:f.salut+"\n\n"+txt+"\n\nBien cordialement,\nL'équipe des Pompes Funèbres BURKHARD"}; }

 /* ---------- Microsoft Graph ---------- */
 async function gx(m,u,t,body){
  var r=await fetch(u,{method:m,headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},cache:"no-store",body:body?JSON.stringify(body):undefined});
  if(!r.ok){ var e=new Error(r.status+" "+(await r.text()).slice(0,160)); e.status=r.status; throw e; }
  if(r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function logo(){ try{ var b=new Uint8Array(await (await fetch(LOGO,{cache:"force-cache"})).arrayBuffer()), s="";
   for(var i=0;i<b.length;i++) s+=String.fromCharCode(b[i]);
   return [{"@odata.type":"#microsoft.graph.fileAttachment",name:"logo.png",contentType:"image/png",contentBytes:btoa(s),isInline:true,contentId:"logo-pfb"}]; }catch(e){ return []; } }
 function html(texte){ var corps=texte.replace(/\n*Bien cordialement,\nL'équipe des Pompes Funèbres BURKHARD\s*$/,"");
  return '<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt">'+esc(corps).replace(/\n/g,"<br>")+"</div>"
   +'<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt"><br>Bien cordialement,<br><br><b>L&#39;équipe des Pompes Funèbres BURKHARD</b><br><br></div>'
   +'<table style="border-collapse:collapse;font-family:Arial,sans-serif"><tbody><tr><td style="padding:0 14px 0 0;vertical-align:middle"><img src="cid:logo-pfb" width="170" alt="Pompes Funèbres BURKHARD" style="display:block;border:0"></td><td style="border-left:2px solid #7C693E;padding:0 0 0 14px;vertical-align:middle"><div style="font-size:13px;font-weight:bold;color:#7C693E;line-height:18px">Permanence 24h/24 · 7j/7</div><div style="font-size:20px;font-weight:bold;color:#000;line-height:26px"><a href="tel:+33387870021" style="color:#000;text-decoration:none">03 87 87 00 21</a></div><div style="font-size:13px;color:#555;line-height:18px">Forbach – Behren</div></td></tr></tbody></table>'; }
 /* « createDraft » : le brouillon dans la boîte contact@ (jamais d’envoi : aucun appel d’envoi dans ce fichier) */
 async function createDraft(m,t){
  var msg={subject:m.objet,body:{contentType:"HTML",content:html(m.texte)},toRecipients:[{emailAddress:{address:m.to}}],attachments:await logo()};
  return gx("POST",G+"users/"+BOX+"/messages",t,msg); }

 /* ---------- le Journal ---------- */
 var DKEY="pfb_demo_rel";
 var demoJ=function(){ try{ return JSON.parse(sessionStorage.getItem(DKEY)||"[]"); }catch(e){ return []; } };
 function motif(l,brouillon){ var f=F[l.f]; return f.nom+" · "+({g:"gravure",m:"médaillon",k:l.of?(l.prestation||"ouverture-fermeture"):"monument"}[l.t]||"suivi")+(brouillon?" · brouillon créé dans contact@":l.f==="dt"?" · sur le site DT":""); }
 function ligneJ(l,o,brouillon){ return {Title:l.nom,DossierID:0,Etape:"REL",Libelle:"Relance fournisseur",Motif:motif(l,brouillon),Etat:"Info",Par:o.qui||"",Quand:new Date().toISOString(),Origine:"Appli"}; }
 /* les relances notées (Etape REL) : [{cle, f (nom du fournisseur), quand, par}] ; o.demo : celles de la session */
 async function lire(o){ o=o||{}; var L;
  if(o.demo) L=demoJ();
  else{ var t=await o.jeton(SC.lire), u=JOU+"?$expand=fields($select=Title,Etape,Libelle,Motif,Par,Quand)&$filter="+encodeURIComponent("fields/Etape eq 'REL'")+"&$top=999";
   L=[]; while(u){ var j=await fetch(u,{headers:{Authorization:"Bearer "+t,Prefer:"HonorNonIndexedQueriesWarningMayFailRandomly"},cache:"no-store"});
    if(!j.ok) throw new Error("Journal "+j.status); j=await j.json(); L=L.concat((j.value||[]).map(function(x){ return x.fields||{}; })); u=j["@odata.nextLink"]; } }
  return L.filter(function(f){ return f.Etape==="REL"&&f.Quand; }).map(function(f){ return {cle:cle(f.Title),motif:S(f.Motif),quand:new Date(f.Quand),par:S(f.Par)}; }); }
 /* la dernière relance de ce suivi (même défunt, même fournisseur) depuis moins de 7 jours, ou null */
 function recente(R,l){ var f=F[l.f]; if(!R||!f) return null; var c=cle(l.nom), mini=Date.now()-JOURS7;
  return R.filter(function(x){ return x.cle===c&&x.motif.indexOf(f.nom)===0&&+x.quand>=mini; }).sort(function(a,b){ return b.quand-a.quand; })[0]||null; }
 function texteRel(r){ var rev=new Date(+r.quand+JOURS7); return "Relance notée le "+jjmm(r.quand)+(r.par?" par "+r.par:"")+" : la carte revient le "+jjmm(rev)+" si rien ne bouge"; }

 /* ---------- le 2e geste : « Créer le brouillon » (ou « Relance faite ✓ » pour DT) ----------
    o = {demo, qui, jeton(scopes, interactif)}. Le jeton est demandé DANS le clic (fenêtre Microsoft permise).
    Rend {ok, msg, rel:{quand,par}, lien, fil:false si le Journal a refusé}. Un refus de Microsoft = rien n'est noté. */
 async function faire(l,o){ o=o||{}; var f=F[l.f]; if(!f) return {ok:false,msg:"Pas de fournisseur à relancer pour ce suivi."};
  var m=f.to?mail(l):null, quand=new Date();
  if(o.demo){ var D=demoJ(); D.push(ligneJ(l,o,!!m)); try{ sessionStorage.setItem(DKEY,JSON.stringify(D)); }catch(e){}
   return {ok:true,demo:true,rel:{quand:quand,par:o.qui||""},msg:(m?"Brouillon prêt pour "+f.nom:"Relance notée")+" (exemple : rien n'est créé)"}; }
  var t;
  try{ t=await o.jeton(m?SC.mail.concat(SC.journal):SC.journal,true); }
  catch(e){ return {ok:false,msg:"La fenêtre Microsoft s'est fermée ou a été bloquée : rien n'est créé, rien n'est noté. Réessayez, et autorisez la fenêtre si on vous le demande."}; }
  var lien="";
  if(m){ try{ var d=await createDraft(m,t); lien=d&&d.webLink||""; }
   catch(e){ return {ok:false,msg:(e.status===401||e.status===403||e.status===404?"Microsoft a refusé de créer le brouillon dans contact@ (ce poste est-il bien connecté avec contact@pf-burkhard.fr ?)."
     :"Outlook ne répond pas pour l'instant.")+" Rien n'est créé, rien n'est noté : la carte reste là."}; } }
  var fil=true; try{ await gx("POST",JOU,t,{fields:ligneJ(l,o,!!m)}); }catch(e){ fil=false; }
  return {ok:true,fil:fil,lien:lien,rel:fil?{quand:quand,par:o.qui||""}:null,
   msg:(m?"Brouillon créé dans contact@ › Brouillons : relisez-le dans Outlook, puis touchez Envoyer.":"Relance notée.")
    +(fil?"":" ⚠️ La relance n'a pas pu être notée au Journal : la carte reviendra demain.")}; }

 /* ---------- l'écran de la relance (une question : « on crée ce brouillon ? ») ----------
    ouvrir(l, o, fin) : o comme faire() ; fin(res) quand c'est fait (la fenêtre se ferme toute seule). */
 var CSS=".pfrel{position:fixed;inset:0;z-index:60;background:rgba(245,245,247,.92);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px 70px}"
  +".pfrel .bx{background:#fff;border-radius:24px;box-shadow:0 14px 40px rgba(0,0,0,.12);width:100%;max-width:640px;padding:26px 28px;font:17px/1.45 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f}"
  +".pfrel .ey{color:#86868b;font-weight:600;font-size:14px;margin:0 0 2px}.pfrel h2{font-size:30px;line-height:1.15;margin:0 0 8px;letter-spacing:-.01em}"
  +".pfrel p{margin:0 0 12px;color:#3a3a3c;font-size:18px}.pfrel .ml{background:#f5f5f7;border-radius:16px;padding:14px 16px;margin:12px 0}"
  +".pfrel .ml div{display:grid;grid-template-columns:62px 1fr;gap:4px 10px;font-size:16px}.pfrel .ml b{color:#6e6e73;font-weight:600}"
  +".pfrel .ml span{overflow-wrap:anywhere}.pfrel pre{white-space:pre-wrap;font:inherit;font-size:17px;margin:12px 0 0;color:#1d1d1f}"
  +".pfrel .ac{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}.pfrel button,.pfrel a.b{border:0;border-radius:16px;padding:15px 24px;font:inherit;font-weight:700;font-size:19px;min-height:56px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}"
  +".pfrel .go{background:#0071e3;color:#fff;flex:1 1 260px}.pfrel .go:disabled{opacity:.5;cursor:default}.pfrel .no{background:#f2f2f7;color:#1d1d1f;flex:0 1 160px}"
  +".pfrel a.b{background:#eaf3ff;color:#0b4a8f;flex:1 1 100%}.pfrel .er{background:#fff4e5;color:#8a4b00;border-radius:14px;padding:12px 16px;font-weight:600;margin-top:14px}"
  +".pfrel .nt{color:#6e6e73;font-size:15px;margin:10px 0 0}@media(max-width:600px){.pfrel{padding:10px 8px 60px}.pfrel .bx{padding:20px 18px;border-radius:20px}.pfrel h2{font-size:25px}.pfrel .no{flex:1 1 100%}}";
 function ouvrir(l,o,fin){ var f=F[l.f]; if(!f) return;
  if(!document.getElementById("pfrelCss")){ var st=document.createElement("style"); st.id="pfrelCss"; st.textContent=CSS; document.head.appendChild(st); }
  var m=f.to?mail(l):null, el=document.createElement("div"); el.className="pfrel"; el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true");
  var quoi={g:"la gravure",m:"le médaillon",k:l.of?"les travaux au cimetière":"le monument"}[l.t]||"le suivi";
  el.innerHTML='<div class="bx"><p class="ey">Relance · '+esc(quoi)+" de "+esc(l.nom)+"</p>"
   +(m?"<h2>On prépare ce mail pour "+esc(f.nom)+" ?</h2><p>Tout est déjà rempli. Il sera créé en <b>brouillon</b> dans contact@ : vous le relisez dans Outlook, puis vous l'envoyez.</p>"
      +'<div class="ml"><div><b>À</b><span>'+esc(m.to)+"</span><b>De</b><span>"+esc(m.de)+"</span><b>Objet</b><span>"+esc(m.objet)+"</span></div><pre>"+esc(m.texte)+"</pre></div>"
      +'<div class="ac"><button class="go" data-r="go">Créer le brouillon</button><button class="no" data-r="no">Retour</button></div>'
      +(o.demo?'<p class="nt">Version d\'essai : rien n\'est créé, rien ne part.</p>':'<p class="nt">Rien ne part tout seul : le mail attend dans les Brouillons de contact@.</p>')
    :"<h2>On relance "+esc(f.nom)+" sur leur site ?</h2><p>DT Céramic n'a pas de mail : la relance se fait sur leur site. Ouvrez-le, puis revenez ici noter la relance.</p>"
      +'<div class="ac"><a class="b" href="'+esc(f.site)+'" target="_blank" rel="noopener">🖼️ Ouvrir le site DT Céramic ↗</a><button class="go" data-r="go">Relance faite ✓</button><button class="no" data-r="no">Retour</button></div>'
      +(o.demo?'<p class="nt">Version d\'essai : rien n\'est noté pour de vrai.</p>':""))
   +'<div class="er" role="alert" hidden></div></div>';
  var fermer=function(){ el.remove(); document.removeEventListener("keydown",esc1); }, esc1=function(e){ if(e.key==="Escape") fermer(); };
  document.addEventListener("keydown",esc1);
  el.addEventListener("click",async function(e){ if(e.target===el) return fermer(); var b=e.target.closest("[data-r]"); if(!b) return;
   if(b.dataset.r==="no") return fermer();
   var er=el.querySelector(".er"); er.hidden=true; b.disabled=true; var avant=b.textContent; b.textContent="Un instant…";
   var r; try{ r=await faire(l,o); }catch(x){ r={ok:false,msg:"Rien n'est créé, rien n'est noté : réessayez dans un instant."}; }
   if(!r.ok){ b.disabled=false; b.textContent=avant; er.textContent="⚠️ "+r.msg; er.hidden=false; return; }
   fermer(); if(fin) fin(r); });
  document.body.appendChild(el); var g=el.querySelector(".go"); if(g) try{ g.focus({preventScroll:true}); }catch(x){} }

 window.PFRELANCE={F:F,SC:SC,fournisseur:fournisseur,mail:mail,lire:lire,recente:recente,texteRel:texteRel,faire:faire,ouvrir:ouvrir,createDraft:createDraft,BOX:BOX};
})();
