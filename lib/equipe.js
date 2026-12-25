/* 23/12/2026 (demande de l'agence : « retire les noms dans le code qui est public ») : aucun vrai nom dans ce dépôt.
   Les personnes de l'équipe sont rangées dans l'espace de l'agence et lues après connexion (lecture seule) :
   liste SharePoint « Cache appli », ligne Titre « equipe », colonne Json =
     {"v":1,
      "p":[{"k":clé écrite dans les tableaux (« Par »),"n":"Prénom NOM","r":rôle,"porte":1 (fait aussi des missions),
            "signe":1 (ses mails portent son nom),"dit":autre façon de l'écrire,"mail":adresse}],
      "alias":{"prénom en minuscules":"prénom à écrire"},"premier":porteur proposé en premier,"anciens":["Prénom NOM"],
      "tiers":{"gravure":prénom du graveur, qu'on salue par son prénom dans les mails},
      "acces":[{"k":clé,"n":"Prénom NOM","mail":adresse}] : les autres comptes Microsoft qui ouvrent la vue d'ensemble (vue.html), en plus
            de la personne au rôle « appli ». Reconnus partout, mais jamais proposés dans « Qui êtes-vous ? »}
   Rôles : conseil (dossiers, Behren) · forbach (agence de Forbach) · appli (tient l'appli) · fleurs (fleuriste).
   Les prénoms des porteurs viennent de la ligne « contacts » de la même liste.
   Le dernier résultat lu reste sur l'appareil (localStorage « pfb_equipe »), comme le prénom choisi : les pages l'ont tout de suite.
   Lecture impossible : rien n'est bloqué, « Qui êtes-vous ? » (lib/qui.js) le dit et laisse continuer sans nom.
   ?demo : si l'appareil n'a jamais lu l'équipe, des personnes inventées. À charger AVANT les autres scripts de la page. */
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
 /* 23/12/2026 : qui ouvre la vue d'ensemble, chacun avec son compte Microsoft (lib/verrou.js) : [{k, n, mail, porte}] */
 function comptes(){ return connu().filter(function(x){ return x.r==="appli"; }).concat(A()).filter(function(x){ return demo||S(x.mail); }); }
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

 /* 25/12/2026 : un jeton pour une page qui n'en a pas (lib/gene.js) ; une fenêtre Microsoft seulement si on vient de toucher un bouton */
 async function jeton(sc){ var a=await appli(), c=a.getAllAccounts()[0]; if(!c) throw new Error("appareil pas relié à l'agence");
  try{ return (await a.acquireTokenSilent({scopes:sc,account:c})).accessToken; }catch(e){ return (await a.acquireTokenPopup({scopes:sc,account:c})).accessToken; } }

 window.PFEQUIPE={ jeton:jeton,
  pret:function(){ return !!D||demo; }, etat:function(){ return ETAT; }, charger:charger, preparer:preparer, connecter:connecter, ranger:ranger,
  cles:function(){ return connu().map(function(x){ return x.k; }); },
  connait:function(k){ return L().concat(A()).some(function(x){ return x.k===S(k); }); },
  exemple:function(k){ return EX.p.concat(EX.acces).some(function(x){ return x.k===S(k); }); },
  nom:function(k){ return (un(k)||{}).n||S(k); },
  noms:function(){ return connu().map(function(x){ return x.n; }); },
  dit:function(k){ var x=un(k)||{}; return x.dit||x.k||S(k); },
  role:role, est:function(k){ var r=role(k); return !!r&&[].slice.call(arguments,1).indexOf(r)>=0; },
  comptes:comptes, acces:function(k){ k=S(k); return !!k&&comptes().some(function(x){ return x.k===k; }); },
  cle:function(r){ return (de(r)||{}).k||""; }, mail:function(r){ return (de(r)||{}).mail||""; },
  signe:function(k){ return !!(un(k)||{}).signe; },
  membre:function(n){ n=S(n); return L().some(function(x){ return x.n===n; })||!!(D&&D.anciens||[]).length&&D.anciens.indexOf(n)>=0; },
  salut:function(t){ var p=S(D&&D.tiers&&D.tiers[t]); return p?"Salut "+p+",":"Bonjour,"; },
  prenoms:prenoms, ecrit:ecrit, premier:function(n){ return !!(D&&D.premier)&&bas(n).indexOf(bas(D.premier))>=0; } };

 var fenetre=false; try{ fenetre=/^msal/i.test(window.name||"")||(/(^|[#&])(code|error)=/.test(location.hash)&&/(^|[#&])state=/.test(location.hash)); }catch(e){}
 if(fenetre) return;                                                        /* jamais dans une fenêtre de connexion Microsoft */
 if(D) ETAT="ok";
 if(!D||Date.now()-(D.t||0)>VIEUX) window.addEventListener("load",function(){ setTimeout(charger,D?1500:0); });
})();
