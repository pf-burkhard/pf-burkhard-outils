/* 28/12/2026 (l'agence : ni feuille à signer ni note à remettre, un écran dans l'appli) : « Les mails des familles, rangés par défunt ».
   Avant la première lecture, chaque personne de l'équipe voit une fois ce que l'appli fait des mails et touche « J'ai compris »
   (C. trav. L. 1222-4 : le salarié est informé avant). Les PC sont partagés : la réponse suit la personne (lib/qui.js), pas l'ordinateur.
   Gardé au Journal, une ligne par personne : Etape INFOMAILS, Title « Équipe », Par, Quand, Motif « texte=4 » (la version lue).
   La lecture s'ouvre quand TOUTE l'équipe a répondu (localStorage « pfb_mails_ouvert » = heure de la dernière réponse, relu toutes les 6 heures) ;
   une nouvelle personne dans l'équipe la referme jusqu'à sa réponse. Changer le texte sur le fond = augmenter TEXTE : l'écran revient pour tous.
   Fermé tant que DEPART est vide (lib/mails-prives.js). ?demo&information = voir l'écran avec des exemples, rien n'est écrit.
     PFINFOMAILS.lire() → le texte complet, à tout moment · PFINFOMAILS.attend() → qui n'a pas encore répondu, en une phrase */
(function(){
 "use strict";
 if(window.PFINFOMAILS) return;
 var TEXTE=4, ETAPE="INFOMAILS", KO="pfb_mails_ouvert", KL="pfb_mails_info", SIX=6*3600e3;
 var U="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var Q=new URLSearchParams(location.search), DEMO=Q.has("demo"), VOIR=DEMO&&Q.has("information"), TEST=Q.has("test");
 var S=function(v){ return String(v==null?"":v).trim(); }, esc=function(x){ return S(x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 var lireK=function(){ try{ return JSON.parse(localStorage.getItem(KL)||"null"); }catch(e){ return null; } };
 var LU=lireK()||null;                                   /* {t: relu à, v: texte, r: {personne: heure}} */
 if(LU&&LU.v!==TEXTE) LU=null;

 /* ---------- le texte ---------- */
 var COURT='<h2 id="pfiT">Les mails des familles, rangés par défunt</h2><ul>'
  +"<li>L'appli lit la boîte contact@ et range chaque mail avec son défunt. Si elle hésite, vous choisissez.</li>"
  +"<li>Quand une mairie répond, elle affiche ce que la mairie demande et prépare le papier.</li>"
  +"<li>Elle prépare la réponse. Une personne vérifie. Rien ne part sans votre clic.</li>"
  +"<li>Si un mail n'est pas arrivé, elle vous le signale. Au moindre doute, ne cliquez pas : appelez la mairie.</li>"   /* 30/12/2026 : lib/mail-refuse.js */
  +"<li>Quand vous rangez ou répondez, le dossier garde votre prénom et la date. C'est pour suivre le dossier, pas pour surveiller votre travail.</li></ul>";
 var LONG=[["Ce qu'elle regarde","Les mails reçus à contact@. Elle regarde aussi les mails envoyés depuis contact@ à une mairie, à un crématorium, au marbrier ou à un journal, pour noter dans le dossier que la demande est partie. Elle lit le destinataire, l'objet, l'heure et le nom du défunt. Elle note l'heure du mail, pas la personne qui l'a écrit. Pour une mairie seulement, elle lit aussi le début du texte et le papier scanné, envoyé ou reçu, pour trouver le bon dossier, sans les recopier. Si le papier est un volet médical, la lecture s'arrête dès qu'il est reconnu, rien n'est gardé, une personne regarde le papier ; une page illisible peut ne pas être reconnue. Pour un crématorium, y compris Sarrebruck, elle lit aussi le texte des confirmations reçues, pour y trouver le nom du défunt, le jour et l'heure. Elle ne recopie pas le reste. Rien ne change dans le dossier sans la validation d'une personne. Elle peut proposer la photo qu'une famille a envoyée. Pour certains rappels, l'accueil garde l'expéditeur, l'objet et la date."],
  ["Les réponses des mairies","Quand une mairie répond sur contact@, l'appli lit sa réponse avec des règles simples, sans intelligence artificielle. Elle affiche ce que la mairie demande et prépare le papier. Une personne vérifie, puis envoie. Cela ne sert pas à contrôler votre travail."],
  ["Les mails qui n'arrivent pas","L'appli repère aussi les avis automatiques qui disent qu'un mail n'est pas arrivé, ou qu'un clic est demandé pour le recevoir. Pour retrouver la bonne demande, elle lit l'avis, l'information technique sur son expéditeur et la conversation du mail concerné. Elle vous le signale et note au Journal l'état et la date, sans votre prénom. C'est vous qui ouvrez l'avis. Avant de cliquer, vérifiez l'adresse du lien. Au moindre doute, ne cliquez pas : appelez la mairie."],
  ["Ce qu'elle n'affiche pas","Les mails « Personnel », « Privé » ou « Confidentiel », dans l'objet ou le nom du dossier. Elle s'arrête à l'objet et à la date. Pour « Confidentiel », elle dit seulement qu'un mail est à ouvrir dans Outlook."],
  ["Ce qu'elle garde sur vous","Votre prénom et la date quand vous rangez, répondez ou touchez « Rien à répondre », et la date où vous avez touché « J'ai compris ». Aucun compte n'est fait par personne. Le compte contact@ est partagé : choisissez bien votre prénom."],
  ["Vos données","Responsable : PF BURKHARD, 15 rue d'Etzling, 57460 Behren-lès-Forbach. Raison : bien suivre les dossiers des familles (intérêt légitime de l'entreprise). Qui peut les voir : l'équipe qui utilise l'appli, la gérante, Microsoft, qui héberge les données, et le prestataire de nos comptes Microsoft (Wortmann, par SB Conception). Les pages de l'appli sont chez GitHub (États-Unis), sans donnée de famille ni prénom ; GitHub peut voir votre adresse de connexion. Durée : 5 ans après les obsèques. L'effacement est fait à la main."],
  ["Vos droits","Voir, corriger, effacer vos données ou en limiter l'usage, dans les cas prévus par la loi : contact@pf-burkhard.fr. Vous pouvez aussi vous plaindre à la CNIL (cnil.fr)."],
  ["Droit d'opposition","Vous pouvez à tout moment vous opposer à l'usage de votre prénom, pour une raison liée à votre situation : même adresse, réponse sous un mois. Si la demande est acceptée, « équipe » remplace votre prénom."]]
  .map(function(x){ return "<h3>"+x[0]+"</h3><p>"+x[1]+"</p>"; }).join("");

 /* ---------- l'écran ---------- */
 var st=document.createElement("style"); st.textContent='#pfi{position:fixed;inset:0;z-index:2147482000;display:flex;padding:16px;overflow:auto;overscroll-behavior:contain;background:rgba(245,245,247,.92);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font:17px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#1d1d1f}'
  +'#pfi>div{box-sizing:border-box;width:100%;max-width:600px;margin:auto;padding:30px 28px 22px;border-radius:26px;background:#fff;box-shadow:0 18px 50px rgba(0,0,0,.14);outline:none}#pfi h2{margin:0 0 16px!important;font-size:27px!important;line-height:1.16;letter-spacing:-.02em;color:#1d1d1f}#pfi h3{margin:16px 0 2px;font-size:17px}#pfi p{margin:0}'
  +'#pfi ul{list-style:none;margin:0 0 20px;padding:0}#pfi li{margin:0 0 12px;padding:0 0 0 18px;border-left:4px solid #cfe2fb}#pfi .er{color:#8a4b00;font-weight:600;margin:0 0 12px}#pfi .er:empty{display:none}'
  +'#pfi button{display:block;width:100%;min-height:54px;border:0;border-radius:14px;font:inherit;font-weight:700;cursor:pointer}#pfi .go{background:#0071e3!important;color:#fff!important;font-size:19px}#pfi .go:disabled{opacity:.6}#pfi .pl{margin-top:6px;background:none!important;color:#0060c0!important;font-weight:600}#pfi button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}'
  +'#pfi .lg{margin:0 0 18px;font-size:16px}@media(max-width:480px){#pfi{padding:10px}#pfi>div{padding:20px 18px 10px}#pfi h2{font-size:24px!important;margin-bottom:12px!important}#pfi ul{margin-bottom:14px}#pfi li{margin-bottom:9px;line-height:1.4}}@media print{#pfi{display:none!important}}'; document.head.appendChild(st);
 var V=null, LONGO=false, moi="", SEUL=false;
 function dessiner(err,part){ V.innerHTML='<div tabindex="-1">'+COURT+(LONGO?'<div class="lg">'+LONG+"</div>":"")+'<p class="er" role="status">'+esc(err)+'</p><button type="button" class="go"'+(part?" disabled":"")+">"+(SEUL?"Fermer":part?"Un instant…":"J'ai compris")+"</button>"+(LONGO?"":'<button type="button" class="pl">En savoir plus</button>')+"</div>"; }
 function ouvrir(){ if(V) return; V=document.createElement("div"); V.id="pfi"; V.className="no-pf"; V.setAttribute("role","dialog"); V.setAttribute("aria-modal","true"); V.setAttribute("aria-labelledby","pfiT"); dessiner(""); document.body.appendChild(V); try{ V.firstChild.focus({preventScroll:true}); }catch(e){}
  V.addEventListener("click",function(e){ if(e.target.closest(".pl")){ LONGO=true; dessiner(""); } else if(e.target.closest(".go")){ if(SEUL||DEMO) fermer(); else compris(); } }); }
 function fermer(){ if(V){ V.remove(); V=null; } LONGO=false; SEUL=false; }
 document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&SEUL) fermer(); });
 function lire(){ if(V) return; SEUL=true; LONGO=true; ouvrir(); }

 /* ---------- Microsoft : qui a répondu, et noter la réponse ---------- */
 var APP=null;
 async function jeton(sc){ if(!window.msal) await new Promise(function(ok,ko){ var s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; s.onload=ok; s.onerror=function(){ ko(new Error("Microsoft injoignable")); }; document.head.appendChild(s); });
  if(!APP){ APP=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:location.origin+"/pf-burkhard-outils/necro/"},cache:{cacheLocation:"localStorage"}}); if(APP.initialize) await APP.initialize(); }
  var a=APP.getAllAccounts()[0]; if(!a) throw new Error("pas connecté"); return (await APP.acquireTokenSilent({scopes:sc,account:a})).accessToken; }
 async function relire(){ var t=await jeton(["Sites.ReadWrite.All"]), u=U+"?$expand=fields($select=Etape,Par,Quand,Motif,Title)&$top=999", R={};
  while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("Journal "+r.status); var j=await r.json();
   (j.value||[]).forEach(function(i){ var f=i.fields||{}; if(f.Etape!==ETAPE||/SUPPRIMER/i.test(S(f.Title))||!new RegExp("(^|;)texte="+TEXTE+"(;|$)").test(S(f.Motif))) return; var q=Date.parse(f.Quand), p=S(f.Par); if(p&&q&&(!R[p]||q<R[p])) R[p]=q; }); u=j["@odata.nextLink"]; }
  ranger(R); }
 function ranger(R){ LU={t:Date.now(),v:TEXTE,r:R}; try{ localStorage.setItem(KL,JSON.stringify(LU)); }catch(e){} juger(); }
 function manquent(){ var R=LU&&LU.r||{}; return PFEQUIPE.cles().filter(function(k){ return !R[k]; }); }
 /* toute l'équipe a répondu ? la clé s'ouvre à l'heure de la dernière réponse ; sinon elle est retirée */
 function juger(){ if(!PFEQUIPE.pret()||!LU) return; var K=PFEQUIPE.cles(), av=PFPRIVE.ouvert(); try{ if(K.length&&!manquent().length) localStorage.setItem(KO,String(Math.max.apply(null,K.map(function(k){ return LU.r[k]; })))); else localStorage.removeItem(KO); }catch(e){}
  if(av!==PFPRIVE.ouvert()){ var x=document.getElementById("tMails"); if(x) x.hidden=!PFPRIVE.ouvert(); } }
 async function compris(){ var p=moi; dessiner("",true);
  try{ await PFJOURNAL.noter({nom:"Équipe",libelle:"Information sur les mails lue",etape:ETAPE,motif:"texte="+TEXTE,par:p},{jeton:jeton,direct:true}); var R=Object.assign({},LU&&LU.r); R[p]=Date.now(); ranger(R); fermer(); }
  catch(e){ console.warn("information",e); if(V) dessiner("Pas enregistré : Microsoft ne répond pas. Réessayez, ou plus tard : rien n'est lu en attendant."); var b=V&&document.createElement("button"); if(b){ b.type="button"; b.className="pl"; b.textContent="Plus tard"; b.onclick=function(){ TARD=true; fermer(); }; V.firstChild.appendChild(b); } } }
 var TARD=false, COURS=false;
 async function tour(){ if(DEMO||TEST||TARD||COURS||V||!(Date.now()>=PFPRIVE.depart())||!window.PFQUI||!PFEQUIPE.pret()) return; moi=PFQUI.get(); if(!moi||!PFEQUIPE.connait(moi)) return;
  COURS=true; try{ var vieux=!LU||Date.now()-LU.t>SIX||(!LU.r[moi]); if(vieux) await relire(); else juger(); if(LU&&!LU.r[moi]&&PFQUI.get()===moi&&!document.getElementById("pfqVeil")) ouvrir(); }
  catch(e){ console.warn("information",e); TARD=true; }          /* panne : on ne bloque personne, et rien de nouveau n'est lu */
  COURS=false; }
 function attend(){ if(DEMO||!(Date.now()>=PFPRIVE.depart())) return "En attendant, ils se lisent dans Outlook, comme avant."; var M=PFEQUIPE.pret()&&LU?manquent().map(PFEQUIPE.nom):[]; return M.length?"Il manque encore « J'ai compris » de "+esc(M.length>1?M.slice(0,-1).join(", ")+" et "+M[M.length-1]:M[0])+".":"Rouvrez cette page dans un instant."; }
 window.PFINFOMAILS={lire:lire,attend:attend};
 function debut(){ if(VOIR){ setTimeout(ouvrir,600); return; } setTimeout(tour,900); document.addEventListener("pfqui",function(){ TARD=false; setTimeout(tour,300); }); document.addEventListener("pfequipe",function(){ setTimeout(tour,300); }); }
 if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",debut); else debut();
})();
