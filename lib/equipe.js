/* 23/12/2026 (demande de l'agence : « retire les noms dans le code qui est public ») : aucun vrai nom dans ce dépôt.
   Les personnes de l'équipe sont rangées dans l'espace de l'agence et lues après connexion (lecture seule) :
   liste SharePoint « Cache appli », ligne Titre « equipe », colonne Json =
     {"v":1,
      "p":[{"k":clé écrite dans les tableaux (« Par »),"n":"Prénom NOM","r":rôle,"porte":1 (fait aussi des missions),
            "signe":0 (exception : ses mails restent signés « L'équipe »),"dit":autre façon de l'écrire,"mail":adresse}],
      "alias":{"prénom en minuscules":"prénom à écrire"},"premier":porteur proposé en premier,"anciens":["Prénom NOM"],
      "tiers":{"gravure":prénom du graveur, qu'on salue par son prénom dans les mails},
      "acces":[{"k":clé,"n":"Prénom NOM","mail":adresse}] : les autres comptes Microsoft qui ouvrent la vue d'ensemble (vue.html), en plus
            de la personne au rôle « appli ». Reconnus partout, mais jamais proposés dans « Qui êtes-vous ? »}
   Rôles : conseil (dossiers, Behren) · forbach (agence de Forbach) · appli (tient l'appli) · fleurs (fleuriste).
   Les prénoms des porteurs viennent de la ligne « contacts » de la même liste.
   Le dernier résultat lu reste sur l'appareil (localStorage « pfb_equipe »), comme le prénom choisi : les pages l'ont tout de suite.
   Lecture impossible : rien n'est bloqué, « Qui êtes-vous ? » (lib/qui.js) le dit et laisse continuer sans nom.
   ?demo : si l'appareil n'a jamais lu l'équipe, des personnes inventées. À charger AVANT les autres scripts de la page. */
/* 28/12/2026 (la direction : « que moi je puisse l'utiliser de mon téléphone aussi ») — SE CONNECTER AU TÉLÉPHONE.
   La petite fenêtre Microsoft (popup) se bloque ou se perd dans Safari et dans l'appli posée sur l'écran d'accueil : Microsoft la
   déconseille au téléphone. Ici, et pour TOUTES les pages (ce fichier est chargé avant elles) : au téléphone, acquireTokenPopup et
   loginPopup deviennent un aller-retour en page entière, puis retour à la page de départ, rechargée une fois connectée.
   Sur ordinateur, rien ne change. Le retour de Microsoft passe toujours par necro/ (seule adresse déclarée), qui renvoie à la page de départ.
   sessionStorage « pfb_retour » = un aller-retour est en route : "agence" (compte commun, localStorage) ou "perso" (compte gardé dans
   l'onglet : la page qui l'a demandé traite elle-même le retour).
   Safari oublie la connexion après 24 h (limite de Microsoft) : PFTEL.reprendre() la refait seule, sans mot de passe si Microsoft s'en souvient. */
(function(){
 if(window.PFTEL) return;
 var U=navigator.userAgent||"", seul=false; try{ seul=navigator.standalone===true; }catch(e){}
 var TEL=/iPhone|iPad|iPod|Android/i.test(U)||(/Macintosh/.test(U)&&navigator.maxTouchPoints>1)||seul, M="pfb_retour", COMMUN=null, TAPE=false;
 var lire=function(){ try{ return sessionStorage.getItem(M)||""; }catch(e){ return ""; } }, noter=function(v){ try{ v?sessionStorage.setItem(M,v):sessionStorage.removeItem(M); }catch(e){} };
 var reponse=function(){ return /(^|[#&])(code|error)=/.test(location.hash)&&/(^|[#&])state=/.test(location.hash); };
 var perso=function(a){ try{ return a.config.cache.cacheLocation==="sessionStorage"; }catch(e){ return false; } };
 /* ce qui est tapé ne se perd pas pendant l'aller-retour : les cases touchées sont gardées dans l'onglet, puis remises si la page revient vide */
 var CASES={}, GS="pfb_retour_saisie", ici=function(){ return location.pathname+location.search; };
 var texte=function(t){ return !!t&&(t.tagName==="TEXTAREA"||t.tagName==="SELECT"||(t.tagName==="INPUT"&&!/^(password|file|checkbox|radio|button|submit|hidden)$/.test(t.type))); };
 document.addEventListener("input",function(e){ TAPE=true; var t=e.target; if(TEL&&texte(t)&&t.id) CASES[t.id]=1; },true);
 function garder(){ var o={}; Object.keys(CASES).forEach(function(k){ var t=document.getElementById(k); if(texte(t)&&t.value) o[k]=t.value; }); try{ if(Object.keys(o).length) sessionStorage.setItem(GS,JSON.stringify({u:ici(),t:Date.now(),v:o})); }catch(e){} }
 function remettre(){ var o=null; try{ if(lire()) return; o=JSON.parse(sessionStorage.getItem(GS)||"null"); if(o) sessionStorage.removeItem(GS); }catch(e){} if(!o||o.u!==ici()||Date.now()-o.t>9e5) return;
  Object.keys(o.v).forEach(function(k){ var t=document.getElementById(k); if(!texte(t)||t.value) return; t.value=o.v[k]; ["input","change"].forEach(function(n){ t.dispatchEvent(new Event(n,{bubbles:true})); }); }); }
 if(TEL) addEventListener("load",function(){ setTimeout(remettre,900); });
 function partir(app,rq){ noter(perso(app)?"perso":"agence"); var r=Object.assign({redirectStartPage:location.href},rq), go=function(){ return app.acquireTokenRedirect(r); };
  garder();                                              /* 0,9 s si on tapait : le brouillon de la page a le temps de s'écrire */
  return new Promise(function(ok){ setTimeout(ok,TAPE?900:0); }).then(go).catch(function(e){ if(!/interaction_in_progress/.test(String(e&&e.errorCode||""))) throw e;   /* une fenêtre d'avant s'est mal fermée : on repart de zéro */
    try{ Object.keys(sessionStorage).forEach(function(k){ if(/interaction\.status/.test(k)) sessionStorage.removeItem(k); }); }catch(x){} return go(); })
   .then(function(){ return new Promise(function(){}); },function(e){ noter(""); throw e; }); }
 function adapter(){ var P=window.msal&&msal.PublicClientApplication&&msal.PublicClientApplication.prototype; if(!P||P.pfTel) return; P.pfTel=true;
  if(TEL) P.acquireTokenPopup=P.loginPopup=function(rq){ return partir(this,rq); };
  /* et jamais de cadre caché : Safari le refuse toujours. Connexion périmée = dit tout de suite « à refaire » */
  if(TEL){ var muet=P.acquireTokenSilent; P.acquireTokenSilent=function(rq){ return muet.call(this,Object.assign({cacheLookupPolicy:2},rq)).catch(function(e){
    if(/invalid_grant|no_tokens_found|token_expired|refresh_token/.test(String(e&&e.errorCode||""))&&msal.InteractionRequiredAuthError) throw new msal.InteractionRequiredAuthError("interaction_required","login à refaire"); throw e; }); }; }
  /* le retour ne se lit qu'une fois : les scripts d'une même page se le partagent */
  var lireRetour=P.handleRedirectPromise; P.handleRedirectPromise=function(h){ var v=lire(); if(perso(this)||!v||(v==="perso"&&reponse())) return lireRetour.call(this,h);
   if(v==="perso") return Promise.resolve(null); return COMMUN||(COMMUN=lireRetour.call(this,h)); }; }
 /* juste après le chargement de la bibliothèque Microsoft, avant le code des pages qui l'attend */
 document.addEventListener("load",function(e){ var t=e.target; if(t&&t.tagName==="SCRIPT"&&/msal-browser/.test(t.src||"")) adapter(); },true);

 var BOITE=null;
 function dire(t,p,bouton){ if(!BOITE){ BOITE=document.createElement("div"); BOITE.setAttribute("role","status"); BOITE.style.cssText="position:fixed;inset:0;z-index:2147483640;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;background:#f5f5f7;color:#1d1d1f;text-align:center;font:17px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif"; document.documentElement.appendChild(BOITE); }
  BOITE.textContent=""; var a=function(b,s,x){ var n=document.createElement(b); n.style.cssText=s; n.textContent=x; BOITE.appendChild(n); return n; };
  a("b","font-size:22px",t); if(p) a("span","color:#6e6e73;max-width:420px;overflow-wrap:anywhere",p);
  if(bouton) a("button","margin-top:10px;min-height:52px;padding:0 28px;border:0;border-radius:14px;background:#0071e3;color:#fff;font:600 17px -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif",bouton).onclick=function(){ BOITE.remove(); BOITE=null; }; }
 function msalPret(){ return new Promise(function(ok,ko){ if(window.msal&&msal.PublicClientApplication){ ok(); return; } var s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js";
  s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; s.onload=function(){ ok(); }; s.onerror=function(){ ko(new Error("Microsoft injoignable")); }; document.head.appendChild(s); }); }
 async function retour(){ var v=lire(), rep=reponse(); if(!v||(v==="perso"&&!rep)) return;
  dire("Connexion en cours…");
  try{ await msalPret(); adapter(); var a=new msal.PublicClientApplication({auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",redirectUri:location.origin+"/pf-burkhard-outils/necro/"},cache:{cacheLocation:"localStorage"}});
   if(a.initialize) await a.initialize(); var r=await a.handleRedirectPromise(); noter("");
   if(r&&r.account){ location.reload(); return; } BOITE.remove(); BOITE=null; }                    /* revenu en arrière sans se connecter : la page, comme avant */
  catch(e){ noter(""); console.warn("retour Microsoft",e); var c=String(e&&(e.errorMessage||e.message)||""), n=/AADSTS\d+/.exec(c); dire("La connexion n'a pas abouti",/access_denied|cancel/i.test(String(e&&e.errorCode||""))&&!n?"Elle a été annulée.":"Code à transmettre : "+(n?n[0]:e&&e.errorCode||"Microsoft injoignable"),"Continuer"); } }
 var cadre=true; try{ cadre=window.top!==window||/^msal/i.test(window.name||""); }catch(e){}
 if(!cadre) retour();
 /* retour en arrière depuis Microsoft : Safari remontre la page figée, bouton gris compris */
 addEventListener("pageshow",function(e){ if(e.persisted&&lire()) location.reload(); });

 window.PFTEL={ oui:TEL, enRoute:function(){ return lire()==="perso"; }, agence:function(){ return lire()==="agence"; },
  /* la page réservée (lib/verrou.js) lit elle-même son retour, avec son compte gardé dans l'onglet */
  perso:async function(app){ if(lire()!=="perso"||reponse()) return null; try{ return await app.handleRedirectPromise(); } finally{ noter(""); } }, lieu:TEL?"Ce téléphone":"Cet ordinateur",
  /* connexion périmée : refaite sans rien toucher, une fois par quart d'heure au plus, jamais si quelqu'un tape déjà */
  reprendre:function(app,rq){ if(!TEL||cadre||TAPE||perso(app)) return false; try{ if(Date.now()-(+localStorage.getItem("pfb_repris_t")||0)<9e5) return false; localStorage.setItem("pfb_repris_t",String(Date.now())); }catch(e){ return false; }
   dire("Connexion en cours…"); partir(app,rq).catch(function(e){ console.warn("reprise",e); if(BOITE){ BOITE.remove(); BOITE=null; } }); return true; } };
})();

/* ---------- L'ÉQUIPE ---------- */
(function(){
 if(window.PFEQUIPE) return;
 var K="pfb_equipe", VIEUX=6*3600e3, SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", ETAT="attente", APP=null, MANQUE=false;
 var S=function(v){ return String(v==null?"":v).trim(); };
 var bas=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); };
 var EX={p:[{k:"Alix",n:"Alix EXEMPLE",r:"conseil",porte:1,signe:1},{k:"M. Modèle",n:"Louis MODÈLE",r:"forbach",signe:1},{k:"Sacha",n:"Sacha DÉMO",r:"appli",porte:1},{k:"Rose",n:"Rose SPÉCIMEN",r:"fleurs"}],acces:[{k:"Camille",n:"Camille ESSAI"}]};
 var demo=false; try{ demo=new URLSearchParams(location.search).has("demo")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){}
 function valable(o){ return !!(o&&Array.isArray(o.p)&&o.p.length&&o.p.every(function(x){ return x&&S(x.k)&&S(x.n); })); }
 var D=null; try{ D=JSON.parse(localStorage.getItem(K)||"null"); }catch(e){} if(!valable(D)) D=null;
 function L(){ return D?D.p:demo?EX.p:[]; }
 function A(){ var a=D?D.acces:demo?EX.acces:null; return Array.isArray(a)?a.filter(function(x){ return x&&S(x.k)&&S(x.n); }):[]; }
 function un(k){ k=S(k); return L().concat(A(),EX.p,EX.acces).find(function(x){ return x.k===k; })||null; }
 function connu(){ if(!D&&!demo) MANQUE=true; return L(); }                 /* la page a demandé l'équipe avant qu'elle soit lue */
 function role(k){ connu(); return (un(k)||{}).r||""; }
 function de(r){ return connu().find(function(x){ return x.r===r; })||null; }
 /* 28/12/2026 : qui ouvre les pages réservées, avec son compte Microsoft (lib/verrou.js) : la personne au rôle « appli » → [{k, n, mail, porte}].
    Sans adresse notée dans la liste : prénom@ le domaine de l'agence.
    comptes(true) : avec les comptes de « acces » (23/12/2026), pour la vue d'ensemble seulement ; les statistiques restent à la personne au rôle « appli ». */
 function comptes(aussi){ return connu().filter(function(x){ return x.r==="appli"; }).map(function(x){ return Object.assign({},x,{mail:S(x.mail)||bas(x.n).split(/\s+/)[0]+"@pf-burkhard.fr"}); })
   .concat(aussi===true?A().filter(function(x){ return demo||S(x.mail); }):[]); }
 /* les chiffres posés dans une page de l'équipe : seulement pour cette personne, sur un appareil où elle a choisi son code (lib/code.js) */
 function chiffres(){ var k=""; try{ k=localStorage.getItem("pfb_par")||""; if(role(k)!=="appli") return false; if(demo) return true; var o=JSON.parse(localStorage.getItem("pfb_code")||"null"); return !!o&&o.k===k; }catch(e){ return false; } }
 function ecrit(n){ var a=D&&D.alias||{}, w=bas(n).split(/\s+/)[0]; return Object.prototype.hasOwnProperty.call(a,w)?a[w]:S(n); }
 function prenoms(){ var vu={}, porte=connu().filter(function(x){ return x.porte; }).map(function(x){ return x.k; });
  return ((D&&D.porteurs)||[]).concat(porte).map(ecrit).filter(function(n){ var k=bas(n); if(!k||vu[k]) return false; vu[k]=1; return true; }); }

 /* ---------- lecture chez Microsoft ---------- */
 var CONF={auth:{clientId:"4a3e408f-1ab1-4027-9433-86e355b7007c",authority:"https://login.microsoftonline.com/4116a500-a5b1-4f83-8074-fb2462f505b4",
  redirectUri:/\.github\.io$/.test(location.hostname)?location.origin+"/pf-burkhard-outils/necro/":location.origin+location.pathname},cache:{cacheLocation:"localStorage"}};
 function relie(){ try{ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; }catch(e){} return false; }
 function msalPret(){ return new Promise(function(ok,ko){ if(window.msal){ ok(); return; } var s=document.createElement("script"); s.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js";
   s.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; s.crossOrigin="anonymous"; s.onload=function(){ ok(); }; s.onerror=function(){ ko(new Error("Microsoft injoignable")); }; document.head.appendChild(s); }); }
 async function appli(){ if(APP) return APP; await msalPret(); var a=new msal.PublicClientApplication(CONF); if(a.initialize) await a.initialize(); return APP=a; }
 function jsonDe(it){ var f=it&&it.fields||{}, k=Object.keys(f).find(function(x){ return /^json$/i.test(x); }); return k?JSON.parse(f[k]||"null"):null; }
 /* les lignes de « Cache appli » → l'équipe, gardée sur l'appareil ; rend true si elle est lisible */
 function ranger(items){ var t=function(n){ return (items||[]).find(function(it){ return bas((it.fields||{}).Title)===n; }); }, o=null, c=null;
  try{ o=jsonDe(t("equipe")); }catch(e){} if(!valable(o)) return false;
  try{ c=jsonDe(t("contacts")); }catch(e){}
  o.porteurs=Array.isArray(c)?c.filter(function(x){ return x&&x.g==="Porteurs"&&x.n; }).map(function(x){ return S(x.n).split(/\s+/)[0]; }):(D&&D.porteurs)||[];
  o.t=Date.now(); D=o; try{ localStorage.setItem(K,JSON.stringify(o)); }catch(e){} return true; }
 function dire(e){ ETAT=e; try{ document.dispatchEvent(new CustomEvent("pfequipe",{detail:{etat:e}})); }catch(x){} }
 async function telecharger(jeton){ var u="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/"+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200", T=[];
  while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+jeton},cache:"no-store"}); if(!r.ok) throw new Error("Cache appli "+r.status); var j=await r.json(); T=T.concat(j.value||[]); u=j["@odata.nextLink"]; }
  if(!ranger(T)) throw new Error("ligne « equipe » absente ou illisible"); }
 var COURS=null;
 function charger(){ if(demo) return Promise.resolve(false); if(COURS) return COURS;
  return COURS=(async function(){ var neuf=!D;
   try{ if(!relie()){ dire(D?"ok":"non"); return false; }
    var a=await appli(), c=a.getAllAccounts()[0]; if(!c){ dire(D?"ok":"non"); return false; }
    var t; try{ t=(await a.acquireTokenSilent({scopes:["Sites.Read.All"],account:c})).accessToken; }catch(e){ dire(D?"ok":"non"); return false; }
    await telecharger(t); dire("ok"); if(neuf) relire(); return true; }
   catch(e){ console.warn("équipe",e); dire(D?"ok":"ko"); return false; }
   finally{ COURS=null; } })(); }
 /* première lecture sur cet appareil : la page s'est dessinée sans les noms. On la rouvre une fois, sauf si quelqu'un a déjà tapé. */
 var TAPE=false; document.addEventListener("input",function(){ TAPE=true; },true);
 function relire(){ if(!MANQUE||TAPE) return; try{ if(sessionStorage.getItem("pfb_equipe_relu")) return; sessionStorage.setItem("pfb_equipe_relu","1"); }catch(e){ return; } location.reload(); }
 /* au clic : la fenêtre Microsoft s'ouvre tout de suite si preparer() a déjà été appelé */
 function preparer(){ appli().catch(function(){}); }
 async function connecter(){ var rq={scopes:["Sites.Read.All"],loginHint:"contact@pf-burkhard.fr"}, a=await appli();
  try{ await a.acquireTokenPopup(rq); }
  catch(e){ if(/popup_window_error|empty_window_error|monitor_window_timeout/.test(String(e&&e.errorCode||""))){ await a.acquireTokenRedirect(Object.assign({redirectStartPage:location.href},rq)); return; } throw e; }
  location.reload(); }

 window.PFEQUIPE={
  pret:function(){ return !!D||demo; }, etat:function(){ return ETAT; }, charger:charger, preparer:preparer, connecter:connecter, ranger:ranger,
  cles:function(){ return connu().map(function(x){ return x.k; }); },
  connait:function(k){ return L().concat(A()).some(function(x){ return x.k===S(k); }); },
  exemple:function(k){ return EX.p.concat(EX.acces).some(function(x){ return x.k===S(k); }); },
  nom:function(k){ return (un(k)||{}).n||S(k); },
  noms:function(){ return connu().map(function(x){ return x.n; }); },
  dit:function(k){ var x=un(k)||{}; return x.dit||x.k||S(k); },
  comptes:comptes, acces:function(k){ k=S(k); return !!k&&comptes(true).some(function(x){ return x.k===k; }); }, chiffres:chiffres, role:role, est:function(k){ var r=role(k); return !!r&&[].slice.call(arguments,1).indexOf(r)>=0; },
  cle:function(r){ return (de(r)||{}).k||""; }, mail:function(r){ return (de(r)||{}).mail||""; },
  /* 28/12/2026 (la direction : « une signature personnalisée pour chaque personne qui s'identifie ») : tout le monde signe de son nom, sauf "signe":0 */
  signe:function(k){ var x=un(k); return !!x&&x.signe!==0&&/\S\s+\S/.test(S(x.n)); },
  /* un mail (HTML ou texte simple) signé « L'équipe… » passe au nom de cette personne ; lib/qui.js, et vue.html où le compte Microsoft dit déjà qui c'est */
  signer:function(x,k){ if(!this.signe(k)) return x; var n=this.nom(k);
   return String(x).replace(/<b>L(?:&#39;|')équipe des Pompes Funèbres BURKHARD<\/b>/g,"<b>"+n+"</b><br>Pompes Funèbres BURKHARD").replace(/^L'équipe des Pompes Funèbres BURKHARD$/gm,n+"\nPompes Funèbres BURKHARD"); },
  membre:function(n){ n=S(n); return L().some(function(x){ return x.n===n; })||!!(D&&D.anciens||[]).length&&D.anciens.indexOf(n)>=0; },
  salut:function(t){ var p=S(D&&D.tiers&&D.tiers[t]); return p?"Salut "+p+",":"Bonjour,"; },
  prenoms:prenoms, ecrit:ecrit, premier:function(n){ return !!(D&&D.premier)&&bas(n).indexOf(bas(D.premier))>=0; } };

 var fenetre=false; try{ fenetre=/^msal/i.test(window.name||"")||(/(^|[#&])(code|error)=/.test(location.hash)&&/(^|[#&])state=/.test(location.hash)); }catch(e){}
 if(fenetre) return;                                                        /* jamais dans une fenêtre de connexion Microsoft */
 if(D) ETAT="ok";
 if(!D||Date.now()-(D.t||0)>VIEUX) window.addEventListener("load",function(){ setTimeout(charger,D?1500:0); });
})();
