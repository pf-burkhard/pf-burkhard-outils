/* 23/12/2026 (l'agence, cartes « Ta vue d'ensemble » puis « Qui peut voir ta partie ? ») — LE VERROU des pages réservées (vue.html).
   Toute l'appli s'ouvre avec le compte de l'agence. Une page réservée s'ouvre, elle, avec le compte Microsoft de la personne :
   un bouton caché ne protège rien. Qui a le droit : PFEQUIPE.comptes() (lib/equipe.js), rangé chez Microsoft, aucun nom ici.

   ⚠️ Les autres pages prennent le PREMIER compte de localStorage (getAllAccounts()[0]). Le compte de la personne n'y entre donc JAMAIS :
      il vit dans sessionStorage, le temps de l'onglet, et on n'utilise jamais loginRedirect (la page de retour le rangerait dans localStorage).
   Ce que le verrou ferme vraiment : ce qui est lu avec PFVERROU.jeton(), dans un espace que Microsoft n'ouvre qu'à ces comptes.
      Ce que la page lit avec le compte de l'agence (Planning, Journal…) reste visible de toute l'équipe, comme avant.
   27/12/2026 (l'agence : « un code et tout ce qui s'ensuit ») : Microsoft vérifie, jamais la page, car un code tapé ici se contournerait.
   28/12/2026 (la direction : « un code à 4 chiffres ») : « à moi seul » = un code choisi sur cet appareil après Microsoft (lib/code.js, chargé avant).
   - Partout, sauf sur un appareil où un code a été choisi : le mot de passe est redemandé à CHAQUE ouverture (prompt=login), même si Microsoft
     connaît déjà la personne ; l'espace se referme dès qu'on quitte la page, ou après 5 minutes sans y toucher. Le prénom choisi n'ouvre rien.
   - Appareil avec un code : les 4 chiffres suffisent, 30 minutes au plus, 5 erreurs au plus. Au téléphone, le code est proposé dès la 1re ouverture.
   - Au téléphone, pas de petite fenêtre : aller-retour en page entière (PFTEL, lib/equipe.js).
   - « Fermer » ferme aussi son compte chez Microsoft dans ce navigateur (sinon sa boîte mail resterait ouverte à côté), et oublie son prénom.

   PFVERROU.ouvrir({box, titre, accueil, acces, ouvert:function(personne){…}})   personne = {k, n, porte}
      acces:true = ouverte aussi aux comptes de « acces » (la vue d'ensemble) ; sans lui, la personne au rôle « appli » seulement (les statistiques)
   PFVERROU.jeton(portées) → le jeton du compte de la personne, jamais celui de l'agence · PFVERROU.qui() → {k, n, porte} ou null
   PFVERROU.droit(portées, muet) → 29/12/2026 (heures.html) : à appeler DANS le clic. Le même jeton, en ouvrant Microsoft s'il le faut (avec le code, il n'a pas
      encore été ouvert) ; muet = jamais de fenêtre. Au téléphone la page part puis revient : elle note avant ce qu'elle veut retrouver.
   PFVERROU.pret() → prépare Microsoft d'avance, sinon le navigateur bloque la fenêtre
   PFVERROU.bouton() → le bouton 🔒 de l'en-tête (data-verrou) : fermer, ou dire que l'appareil est à soi
   PFVERROU.msal() → la bibliothèque Microsoft prête (avec un code, le verrou s'ouvre sans l'avoir chargée)
   ?demo : aucun appel ; ouvert si la personne choisie sur l'accueil y a droit (?demo&acces=2 : la 2e personne autorisée). */
(function(){
 "use strict";
 if(window.PFVERROU) return;
 var CID="4a3e408f-1ab1-4027-9433-86e355b7007c", SC=["openid","profile"], ATTENTE=4000;
 var Q=new URLSearchParams(location.search), demo=Q.has("demo"), O=null, APP=null, MOI=null, ETAT="", OCC=false, REFERME=false, CALME=5*60e3, TOUCHE=0, MENU=null;
 var S=function(v){ return String(v==null?"":v).trim(); }, bas=function(v){ return S(v).toLowerCase(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var profil=function(){ try{ return localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 var comptes=function(){ return PFEQUIPE.comptes(!!O&&O.acces===true); };
 var CODE=window.PFCODE, RETOUR=null, mien=function(k){ return !demo&&CODE.a(k); };
 function relie(){ try{ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; }catch(e){} return false; }
 /* le compte Microsoft → la personne autorisée, ou null */
 function de(a){ var c=a&&a.idTokenClaims||{}, m=[a&&a.username,c.email,c.upn].map(bas).filter(Boolean); return comptes().filter(function(x){ return m.indexOf(bas(x.mail))>=0; })[0]||null; }
 function compte(){ return (APP?APP.getAllAccounts():[]).filter(de)[0]||null; }

 function msalPret(){ return new Promise(function(ok,ko){ if(window.msal){ ok(); return; } var s=document.querySelector('script[src*="msal-browser"]'), rate=function(){ if(s&&!window.msal) s.remove(); ko(new Error("Microsoft injoignable")); };   /* retiré : « Réessayer » le redemande */
   if(!s){ s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; document.head.appendChild(s); }
   s.addEventListener("load",function(){ window.msal?ok():rate(); }); s.addEventListener("error",rate); setTimeout(function(){ window.msal?ok():rate(); },15000); }); }
 async function appli(){ if(APP) return APP; await msalPret();
  var a=new msal.PublicClientApplication({auth:{clientId:CID,authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:location.origin+"/pf-burkhard-outils/necro/"},cache:{cacheLocation:"sessionStorage"}});
  if(a.initialize) await a.initialize(); APP=a;
  if(window.PFTEL&&PFTEL.perso) RETOUR=await PFTEL.perso(a); return a; }             /* au téléphone : on revient de Microsoft */
 /* rien du compte de la personne ne reste dans cet onglet (le compte de l'agence est dans localStorage : pas touché) */
 function oublier(){ MOI=null; try{ Object.keys(sessionStorage).forEach(function(k){ if(/login\.windows\.net|login\.microsoftonline/.test(k)||/^msal\./.test(k)||k.indexOf(CID)>=0) sessionStorage.removeItem(k); }); }catch(e){} }

 function entre(p){ var q=profil(); MOI=p; ETAT="ouvert"; O.box.hidden=true; O.box.innerHTML=""; REFERME=!demo&&!mien(p.k); TOUCHE=Date.now();
  if(!demo&&(!q||q===p.k)) try{ localStorage.setItem("pfb_par",p.k); localStorage.setItem("pfb_qui_t",String(Date.now())); sessionStorage.setItem("pfb_qui_vu","1"); }catch(e){}   /* lib/qui.js */
  O.ouvert({k:p.k,n:p.n,porte:!!p.porte}); }
 async function ouvrir(o){ if(o) O=o; css();
  if(demo){ var d=comptes(), m=d[+Q.get("acces")-1]||d.filter(function(x){ return x.k===profil(); })[0]||(!profil()&&d[0]); if(m) entre(m); else dire("refus"); return; }
  dire("attente"); while(window.PFTEL&&PFTEL.agence&&PFTEL.agence()) await new Promise(function(ok){ setTimeout(ok,200); });   /* le compte de l'agence revient de Microsoft : on ne touche à rien */
  if(!relie()){ dire("relier"); return; }
  var EQ=PFEQUIPE; if(!EQ.pret()||!comptes().length) await EQ.charger();
  if(!EQ.pret()){ dire(EQ.etat()==="non"?"relier":"equipe"); return; }
  if(!comptes().length){ dire("adresse"); return; }
  var q=profil(), moi=comptes().filter(function(x){ return x.k===q; })[0];
  if(moi&&mien(moi.k)&&!(window.PFTEL&&PFTEL.enRoute&&PFTEL.enRoute())){ var v=await CODE.demander(moi.k); if(v===true){ entre(moi); return; } if(v===false){ location.replace(O.accueil||"./"); return; } CODE.oublier(); }
  try{ await appli(); }catch(e){ console.warn("verrou",e); dire(/cancel|access_denied/.test(String(e&&e.errorCode||""))?"compte":"panne"); return; }
  if(RETOUR&&RETOUR.account){ var R=RETOUR.account, pr=de(R); RETOUR=null; if(!pr){ await EQ.charger(); pr=de(R); } if(pr){ entre(pr); proposer(pr); return; } oublier(); dire("autre",R.username); return; }
  var c=compte();
  if(c) oublier(); if(!moi){ dire(q?"refus":"compte"); return; }      /* refus : l'appareil de quelqu'un d'autre */
  dire("compte"); }                                                  /* jamais sans le mot de passe ou le code */

 /* sur son téléphone, le code est proposé tout de suite ; sur ordinateur, ou sur le téléphone d'une autre personne, par le bouton 🔒 */
 function proposer(p){ if(window.PFTEL&&PFTEL.oui&&profil()===p.k&&!mien(p.k)) CODE.creer(p.k).then(function(v){ if(v){ REFERME=false; boutons(); } }); }
 function boutons(){ [].forEach.call(document.querySelectorAll("[data-verrou]"),function(x){ x.outerHTML=bouton(); }); }

 /* au clic : la fenêtre Microsoft s'ouvre tout de suite (APP est déjà prêt), sinon le navigateur la bloque */
 function connecter(autre){ if(!APP||OCC) return; OCC=true; occupe(); var moi=comptes().filter(function(x){ return x.k===profil(); })[0], rq={scopes:SC};
  if(moi&&autre!==true) rq.loginHint=moi.mail;
  if(!moi||!mien(moi.k)) rq.prompt="login"; else if(autre===true) rq.prompt="select_account";   /* login : le mot de passe, même si Microsoft se souvient d'elle */
  APP.loginPopup(rq).then(async function(r){ var a=r&&r.account, p=de(a); if(!p){ await PFEQUIPE.charger(); p=de(a); }   /* la liste de cet appareil date peut-être d'avant son ajout */
    OCC=false; if(p){ entre(p); return; } oublier(); dire("autre",a&&a.username); },
   function(e){ OCC=false; var c=String(e&&e.errorCode||""); console.warn("verrou",c||e);
    if(/interaction_in_progress/.test(c)) oublier();                   /* une fenêtre précédente s'est mal fermée : on repart de zéro */
    dire(/user_cancelled/.test(c)?(moi||!profil()?"compte":"refus"):/popup_window_error|empty_window_error|monitor_window_timeout|interaction_in_progress/.test(c)?"bloque":"panne"); }); }

 var MOTS={
  attente:{t:"Un instant…"},
  relier:{i:"🔗",t:"Cet appareil n'est pas encore relié à l'agence",p:"Ça se fait une seule fois, depuis l'accueil."},
  equipe:{i:"⚠️",t:"La liste de l'équipe n'a pas pu être lue",b:"Réessayer",f:function(){ ouvrir(); }},
  adresse:{i:"🔒",t:"Aucun compte n'ouvre encore cette page",p:"Il reste à le noter dans la liste de l'équipe."},
  refus:{i:"🔒",t:"Cette page ne s'ouvre pas avec le compte de l'agence",l:"Ouvrir avec mon compte",f:function(){ connecter(); }},
  compte:{i:"🔒",t:"",p:"Microsoft demande votre mot de passe.",b:"Ouvrir avec mon compte",f:function(){ connecter(); }},
  autre:{i:"🔒",t:"Ce compte n'ouvre pas cette page",b:"Choisir un autre compte",f:function(){ connecter(true); }},
  bloque:{i:"🔒",t:"La fenêtre Microsoft ne s'est pas ouverte",p:"Autorisez les fenêtres pour cette page, puis réessayez.",b:"Réessayer",f:function(){ connecter(); }},
  panne:{i:"⚠️",t:"Microsoft ne répond pas",b:"Réessayer",f:function(){ APP?connecter():ouvrir(); }}};
 function dire(e,detail){ ETAT=e; var m=MOTS[e]; O.box.hidden=false;
  O.box.innerHTML='<div class="ve ve-'+e+' no-pf" role="status">'+(m.i?'<span aria-hidden="true">'+m.i+'</span>':'')+'<div class="vt" role="heading" aria-level="1">'+esc(m.t||O.titre||"Vue d'ensemble")+'</div>'+(detail||m.p?'<p>'+esc(detail||m.p)+'</p>':'')
   +(m.b?'<button type="button" class="b" data-ve>'+esc(m.b)+'</button>':'')+(e==="attente"?"":'<a class="a'+(m.b?"":" s")+'" href="'+esc(O.accueil||"./")+'">‹ Accueil</a>')+(m.l?'<button type="button" class="l" data-ve>'+esc(m.l)+'</button>':'')+'</div>';
  var b=O.box.querySelector("[data-ve]"); if(b) b.onclick=m.f; }
 function occupe(){ var b=O.box.querySelector("[data-ve]"); if(b){ b.disabled=true; b.setAttribute("aria-busy","true"); b.textContent="Fenêtre Microsoft ouverte…"; } }
 function css(){ if(document.getElementById("pfveS")) return; var s=document.createElement("style"); s.id="pfveS";
  s.textContent=".ve{min-height:72vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:20px}.ve>span{font-size:44px;width:92px;height:92px;border-radius:28px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 2px rgba(29,43,74,.05),0 6px 22px rgba(29,43,74,.06)}"
   +".ve .vt:not(#pf):not(#pf_){font-weight:700;letter-spacing:-.02em;color:#1d1d1f;font-size:27px!important;line-height:1.2!important;max-width:460px;margin:4px 0 0;text-wrap:balance}.ve-attente .vt:not(#pf):not(#pf_){font-size:19px!important;font-weight:600!important;color:#596377!important}.ve p{margin:-4px 0 4px;color:#596377;font-size:17px;max-width:420px;overflow-wrap:anywhere}"
   +".ve .b{min-height:54px;padding:0 28px;border:0;border-radius:15px;background:#0071e3;color:#fff;font-size:18px;font-weight:650;cursor:pointer}.ve .b:disabled{opacity:.6;cursor:progress}.ve .a{display:inline-flex;align-items:center;min-height:46px;padding:0 18px;border-radius:13px;font-size:16.5px;font-weight:600;color:#0062c4;text-decoration:none}.ve .a.s{background:#e8f1fd}"
   +".ve .l{min-height:44px;border:0;background:none;color:#596377;font-size:15.5px;font-weight:600;cursor:pointer;padding:0 12px}.veB{min-height:44px;margin:0 -10px 0 0;padding:0 10px;border:0;border-radius:12px;background:none;color:#596377;font:inherit;font-weight:600;cursor:pointer;text-align:right}.veB:hover{background:#e8f1fd;color:#0062c4}"
   +".veM{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(245,245,247,.86);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}.veM>div{width:100%;max-width:400px;background:#fff;border-radius:26px;padding:26px 22px 14px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.12)}.veM h2{margin:0 0 8px;font-size:23px;line-height:1.2;color:#1d2b4a}.veM p{margin:0 0 18px;color:#596377;font-size:17px;line-height:1.4}"
   +".veM button{display:block;width:100%;min-height:50px;border:0;border-radius:15px;font:inherit;font-size:17px;font-weight:650;cursor:pointer}.veM .b{background:#0071e3;color:#fff}.veM .b:disabled{opacity:.6}.veM .l{background:none;color:#0062c4}@media print{.veM{display:none}}"
   +".ve :focus-visible,.veB:focus-visible,.veM :focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}"; document.head.appendChild(s); }

 /* ---------- fermer ---------- */
 function cache(){ document.documentElement.style.visibility="hidden"; }
 function referme(){ cache(); oublier(); location.reload(); }
 /* le compte Microsoft se ferme aussi (sa fenêtre peut demander lequel) ; quoi qu'il réponde, l'espace, lui, est fermé */
 async function fermer(){ var c=!demo&&compte(), k=MOI&&MOI.k; try{ if(mien(k)) CODE.fermer(); if(profil()===k&&!demo){ localStorage.removeItem("pfb_par"); localStorage.removeItem("pfb_qui_t"); sessionStorage.removeItem("pfb_qui_vu"); } }catch(e){}
  try{ if(c) await APP.logoutPopup({account:c,postLogoutRedirectUri:location.origin+"/pf-burkhard-outils/necro/"}); }catch(e){ console.warn("verrou",e&&e.errorCode||e); }
  cache(); oublier(); location.replace(O.accueil||"./"); }
 function bouton(){ return '<button type="button" class="veB" data-verrou aria-haspopup="dialog">🔒 '+esc(MOI&&MOI.n)+(!mien(MOI&&MOI.k)?' · Fermer':'')+'</button>'; }
 function menu(sur){ if(!MOI) return; if(MENU) MENU.remove(); var de0=document.activeElement, d=MENU=document.createElement("div"), m=mien(MOI.k); d.className="veM no-pf"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label","Votre espace");
  d.innerHTML='<div><h2>'+(sur?"Personne d'autre ne s'en sert ?":"Votre espace")+'</h2><p>'+(sur?"Vos 4 chiffres suffiront ici. Jamais sur un ordinateur de l'agence.":m?"Sur cet appareil, vos 4 chiffres suffisent.":"Il se ferme dès que vous quittez cette page, ou après 5 minutes sans y toucher.")+'</p>'
   +(sur?'<button type="button" class="b" data-m="mien">Oui, choisir mon code</button><button type="button" class="l" data-m="non">Non</button>'
    :'<button type="button" class="b" data-m="fermer">Fermer maintenant</button>'+(demo?"":'<button type="button" class="l" data-m="'+(m?"mien":"sur")+'">'+(m?"Changer mon code":"Choisir un code à 4 chiffres")+'</button>')+'<button type="button" class="l" data-m="non">Annuler</button>')+'</div>';
  var ote=function(){ d.remove(); MENU=null; var b=document.querySelector("[data-verrou]"); if(b) b.focus({preventScroll:true}); else if(de0&&de0.focus) de0.focus(); };
  d.onclick=function(e){ var b=e.target.closest("button"), a=b?b.dataset.m:e.target===d?"non":""; if(!a) return;
   if(a==="non") ote(); else if(a==="sur") menu(true); else if(a==="fermer"){ b.disabled=true; b.textContent="Fermeture…"; fermer(); }
   else { ote(); CODE.creer(MOI.k).then(function(v){ if(v){ REFERME=false; boutons(); } }); } };
  d.onkeydown=function(e){ var B=d.querySelectorAll("button"); if(e.key==="Escape"){ e.stopPropagation(); ote(); } else if(e.key==="Tab"){ var i=[].indexOf.call(B,document.activeElement); e.preventDefault(); B[(i+(e.shiftKey?B.length-1:1))%B.length].focus(); } };
  document.body.appendChild(d); d.querySelector("button").focus({preventScroll:true}); }
 document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest("[data-verrou]")){ e.preventDefault(); menu(); } });

 /* 5 minutes sans y toucher : l'espace se ferme tout seul (vérifié aussi au retour : un onglet endormi ne compte pas le temps) */
 ["pointerdown","keydown","wheel","touchmove"].forEach(function(t){ addEventListener(t,function(){ if(!trop()) TOUCHE=Date.now(); },{capture:true,passive:true}); });
 function trop(){ if(ETAT!=="ouvert"||!REFERME||Date.now()-TOUCHE<CALME) return false; ETAT="ferme"; referme(); return true; }
 setInterval(trop,15e3); document.addEventListener("visibilitychange",function(){ if(!document.hidden) trop(); });

 addEventListener("pagehide",function(){ if(REFERME){ cache(); if(!(window.PFTEL&&PFTEL.agence&&(PFTEL.agence()||PFTEL.enRoute()))) oublier(); } });   /* en route chez Microsoft (droit) : sinon le retour serait perdu */
 /* un autre prénom : l'espace se referme ; le sien : il se rouvre à la bonne porte */
 document.addEventListener("pfqui",function(e){ var k=e.detail&&e.detail.qui; if(!O) return; if(ETAT==="ouvert"){ if(MOI&&k!==MOI.k){ CODE.fermer(); referme(); } } else if(ETAT!=="attente"&&!OCC) ouvrir(); });
 addEventListener("pageshow",function(e){ if(e.persisted&&!demo&&(REFERME||ETAT==="ouvert"&&!compte())) location.reload(); });
 /* le compte de la personne qui a ouvert la page, et aucun autre */
 async function droit(sc,muet){ if(!MOI||demo) throw new Error("compte fermé"); await appli(); var k=MOI.k, c=compte(), a=c&&de(c).k===k?c:null, m=comptes().filter(function(x){ return x.k===k; })[0];
  if(a) try{ return (await APP.acquireTokenSilent({scopes:sc,account:a})).accessToken; }catch(e){ if(muet||!/interaction|login|consent|no_tokens|no_account|token_expired|invalid_grant|refresh_token|timed_out|window_timeout/i.test(String(e&&(e.errorCode||e.name)||""))) throw e; }
  if(muet) throw new Error("compte fermé");
  var r=await APP.acquireTokenPopup({scopes:SC.concat(sc),loginHint:m&&m.mail,prompt:a?undefined:mien(k)?undefined:"login"}), p=de(r&&r.account);
  if(!p||p.k!==k){ var moi=MOI; oublier(); MOI=moi; throw new Error("autre compte"); }
  return r.accessToken; }
 window.PFVERROU={ouvrir:ouvrir,droit:droit,pret:function(){ return demo?Promise.resolve():appli(); },bouton:bouton,msal:msalPret,qui:function(){ return MOI&&{k:MOI.k,n:MOI.n,porte:!!MOI.porte}; },
  jeton:async function(sc){ var c=compte(); if(!c) throw new Error("compte fermé"); return (await APP.acquireTokenSilent({scopes:sc,account:c})).accessToken; }};
})();
