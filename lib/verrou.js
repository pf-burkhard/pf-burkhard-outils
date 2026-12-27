/* 23/12/2026 (l'agence, cartes « Ta vue d'ensemble » puis « Qui peut voir ta partie ? ») — LE VERROU des pages réservées (vue.html).
   Toute l'appli s'ouvre avec le compte de l'agence. Une page réservée s'ouvre, elle, avec le compte Microsoft de la personne :
   un bouton caché ne protège rien. Qui a le droit : PFEQUIPE.comptes() (lib/equipe.js), rangé chez Microsoft, aucun nom ici.

   ⚠️ Les autres pages prennent le PREMIER compte de localStorage (getAllAccounts()[0]). Le compte de la personne n'y entre donc JAMAIS :
      il vit dans sessionStorage, le temps de l'onglet, et on n'utilise jamais loginRedirect (la page de retour le rangerait dans localStorage).
   Ce que le verrou ferme vraiment : ce qui est lu avec PFVERROU.jeton(), dans un espace que Microsoft n'ouvre qu'à ces comptes.
      Ce que la page lit avec le compte de l'agence (Planning, Journal…) reste visible de toute l'équipe, comme avant.
   Sur son appareil (son prénom, ou aucun), l'accès tient le temps de l'onglet, et « Qui êtes-vous ? » n'est plus demandé : Microsoft l'a dit.
   Sur l'appareil d'une autre personne, il se referme dès qu'on quitte la page.

   PFVERROU.ouvrir({box, accueil, ouvert:function(personne){…}})   personne = {k, n, porte}
   PFVERROU.jeton(portées) → le jeton du compte de la personne, jamais celui de l'agence · PFVERROU.qui() → {k, n, porte} ou null
   ?demo : ouvert tout de suite, aucun appel, pour la personne choisie sur l'accueil (?demo&acces=2 : la 2e personne autorisée). */
(function(){
 "use strict";
 if(window.PFVERROU) return;
 var CID="4a3e408f-1ab1-4027-9433-86e355b7007c", SC=["openid","profile"], ATTENTE=4000;
 var Q=new URLSearchParams(location.search), demo=Q.has("demo"), O=null, APP=null, MOI=null, ETAT="", OCC=false, REFERME=false;
 var S=function(v){ return String(v==null?"":v).trim(); }, bas=function(v){ return S(v).toLowerCase(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var profil=function(){ try{ return localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 var comptes=function(){ return PFEQUIPE.comptes(); };
 function relie(){ try{ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; }catch(e){} return false; }
 /* le compte Microsoft → la personne autorisée, ou null */
 function de(a){ var c=a&&a.idTokenClaims||{}, m=[a&&a.username,c.email,c.upn].map(bas).filter(Boolean); return comptes().filter(function(x){ return m.indexOf(bas(x.mail))>=0; })[0]||null; }
 function compte(){ return (APP?APP.getAllAccounts():[]).filter(de)[0]||null; }

 function msalPret(){ return new Promise(function(ok,ko){ if(window.msal){ ok(); return; } var s=document.querySelector('script[src*="msal-browser"]'), rate=function(){ if(s&&!window.msal) s.remove(); ko(new Error("Microsoft injoignable")); };   /* retiré : « Réessayer » le redemande */
   if(!s){ s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; document.head.appendChild(s); }
   s.addEventListener("load",function(){ window.msal?ok():rate(); }); s.addEventListener("error",rate); setTimeout(function(){ window.msal?ok():rate(); },15000); }); }
 async function appli(){ if(APP) return APP; await msalPret();
  var a=new msal.PublicClientApplication({auth:{clientId:CID,authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:location.origin+"/pf-burkhard-outils/necro/"},cache:{cacheLocation:"sessionStorage"}});
  if(a.initialize) await a.initialize(); return APP=a; }
 /* rien du compte de la personne ne reste dans cet onglet (le compte de l'agence est dans localStorage : pas touché) */
 function oublier(){ MOI=null; try{ Object.keys(sessionStorage).forEach(function(k){ if(/login\.windows\.net|login\.microsoftonline/.test(k)||/^msal\./.test(k)||k.indexOf(CID)>=0) sessionStorage.removeItem(k); }); }catch(e){} }

 function entre(p){ var q=profil(); MOI=p; ETAT="ouvert"; O.box.hidden=true; O.box.innerHTML=""; REFERME=!demo&&!!q&&q!==p.k;
  if(!demo&&!REFERME) try{ localStorage.setItem("pfb_par",p.k); localStorage.setItem("pfb_qui_t",String(Date.now())); sessionStorage.setItem("pfb_qui_vu","1"); }catch(e){}   /* lib/qui.js */
  O.ouvert({k:p.k,n:p.n,porte:!!p.porte}); }
 async function ouvrir(o){ if(o) O=o; css();
  if(demo){ var d=comptes(); entre(d[+Q.get("acces")-1]||d.filter(function(x){ return x.k===profil(); })[0]||d[0]); return; }
  dire("attente"); if(!relie()){ dire("relier"); return; }
  var EQ=PFEQUIPE; if(!EQ.pret()||!comptes().length) await EQ.charger();
  if(!EQ.pret()){ dire(EQ.etat()==="non"?"relier":"equipe"); return; }
  if(!comptes().length){ dire("adresse"); return; }
  try{ await appli(); }catch(e){ console.warn("verrou",e); dire("panne"); return; }
  var q=profil(), c=compte(), p=c&&de(c), moi=comptes().filter(function(x){ return x.k===q; })[0];
  if(p&&(!q||p.k===q)){ entre(p); return; }
  if(c) oublier(); if(!moi){ dire(q?"refus":"compte"); return; }      /* refus : l'appareil de quelqu'un d'autre */
  /* sans clic, quand Microsoft connaît déjà la personne sur cet appareil */
  var r=await Promise.race([APP.ssoSilent({loginHint:moi.mail,scopes:SC}).catch(function(){ return null; }),new Promise(function(ok){ setTimeout(ok,ATTENTE); })]);
  if(ETAT!=="attente") return; p=r&&de(r.account); if(p){ entre(p); return; } dire("compte"); }

 /* au clic : la fenêtre Microsoft s'ouvre tout de suite (APP est déjà prêt), sinon le navigateur la bloque */
 function connecter(autre){ if(!APP||OCC) return; OCC=true; occupe(); var moi=comptes().filter(function(x){ return x.k===profil(); })[0], rq={scopes:SC};
  if(autre===true||!moi) rq.prompt="select_account"; else rq.loginHint=moi.mail;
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
  compte:{i:"🔒",t:"Vue d'ensemble",p:"Elle s'ouvre avec votre compte Microsoft.",b:"Ouvrir avec mon compte",f:function(){ connecter(); }},
  autre:{i:"🔒",t:"Ce compte n'ouvre pas cette page",b:"Choisir un autre compte",f:function(){ connecter(true); }},
  bloque:{i:"🔒",t:"La fenêtre Microsoft ne s'est pas ouverte",p:"Autorisez les fenêtres pour cette page, puis réessayez.",b:"Réessayer",f:function(){ connecter(); }},
  panne:{i:"⚠️",t:"Microsoft ne répond pas",b:"Réessayer",f:function(){ APP?connecter():ouvrir(); }}};
 function dire(e,detail){ ETAT=e; var m=MOTS[e]; O.box.hidden=false;
  O.box.innerHTML='<div class="ve ve-'+e+' no-pf" role="status">'+(m.i?'<span aria-hidden="true">'+m.i+'</span>':'')+'<h1>'+esc(m.t)+'</h1>'+(detail||m.p?'<p>'+esc(detail||m.p)+'</p>':'')
   +(m.b?'<button type="button" class="b" data-ve>'+esc(m.b)+'</button>':'')+(e==="attente"?"":'<a class="a'+(m.b?"":" s")+'" href="'+esc(O.accueil||"./")+'">‹ Accueil</a>')+(m.l?'<button type="button" class="l" data-ve>'+esc(m.l)+'</button>':'')+'</div>';
  var b=O.box.querySelector("[data-ve]"); if(b) b.onclick=m.f; }
 function occupe(){ var b=O.box.querySelector("[data-ve]"); if(b){ b.disabled=true; b.setAttribute("aria-busy","true"); b.textContent="Fenêtre Microsoft ouverte…"; } }
 function css(){ if(document.getElementById("pfveS")) return; var s=document.createElement("style"); s.id="pfveS";
  s.textContent=".ve{min-height:72vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:20px}.ve>span{font-size:44px;width:92px;height:92px;border-radius:28px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 2px rgba(29,43,74,.05),0 6px 22px rgba(29,43,74,.06)}"
   +".ve h1:not(#pf):not(#pf_){font-size:27px!important;line-height:1.2!important;max-width:460px;margin:4px 0 0;text-wrap:balance}.ve-attente h1:not(#pf):not(#pf_){font-size:19px!important;font-weight:600!important;color:#596377!important}.ve p{margin:-4px 0 4px;color:#596377;font-size:17px;max-width:420px;overflow-wrap:anywhere}"
   +".ve .b{min-height:54px;padding:0 28px;border:0;border-radius:15px;background:#0071e3;color:#fff;font-size:18px;font-weight:650;cursor:pointer}.ve .b:disabled{opacity:.6;cursor:progress}.ve .a{display:inline-flex;align-items:center;min-height:46px;padding:0 18px;border-radius:13px;font-size:16.5px;font-weight:600;color:#0062c4;text-decoration:none}.ve .a.s{background:#e8f1fd}"
   +".ve .l{min-height:44px;border:0;background:none;color:#596377;font-size:15.5px;font-weight:600;cursor:pointer;padding:0 12px}.ve :focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}"; document.head.appendChild(s); }

 addEventListener("pagehide",function(){ if(REFERME) oublier(); });
 addEventListener("pageshow",function(e){ if(e.persisted&&!demo&&ETAT==="ouvert"&&!compte()) location.reload(); });
 window.PFVERROU={ouvrir:ouvrir,qui:function(){ return MOI&&{k:MOI.k,n:MOI.n,porte:!!MOI.porte}; },
  jeton:async function(sc){ var c=compte(); if(!c) throw new Error("compte fermé"); return (await APP.acquireTokenSilent({scopes:sc,account:c})).accessToken; }};
})();
