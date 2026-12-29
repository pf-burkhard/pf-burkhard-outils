/* 29/12/2026 (l'agence : « à Forbach on ne voit pas la même chose que nous ») : une page de consultation laissée ouverte se remet à jour toute seule.
   Les données se relisaient déjà ; la page, elle, restait celle du jour où on l'avait ouverte : ancien écran, ancienne semaine.
   Chargé par l'accueil et le Planning, jamais par un formulaire. Rien à l'écran, rien à toucher.
   Quand : une nouvelle version est en ligne, ou le jour a changé. La page se rouvre au même endroit (semaine, filtre, mission, hauteur) ; un nouveau jour, sur aujourd'hui.
   ⛔ JAMAIS pendant une saisie : il faut 2 minutes sans y toucher, aucune fenêtre ouverte, aucun mot tapé, rien en route vers Microsoft,
   et que la page ne dise pas « occupée » (window.PFOCCUPE, facultatif). Un volet qu'on lit seulement et que la page sait rouvrir (data-consulte) ne compte pas comme une fenêtre. Au moindre doute, ou sans réseau : on ne fait rien, on réessaie plus tard. */
(function(){
 if(window.PFVERSION) return;
 try{ if(window.top!==window||/^msal/i.test(window.name||"")||new URLSearchParams(location.search).has("demo")) return; }catch(e){ return; }
 var CALME=120000, VERIF=300000, ENCORE=900000, CLE="pfb_version";
 var touche=Date.now(), vu=Date.now(), neuve=0, part=false, ecrit=0, tape=new Set(), jour=new Date().toDateString();
 var ICI=location.href.split("#")[0], MOI=Date.parse(document.lastModified)||0;   // la date de la version ouverte, donnée par le site
 ["pointerdown","touchstart","keydown","wheel","input","change"].forEach(function(n){ addEventListener(n,function(e){ if(!e.isTrusted) return; touche=Date.now();
   if(n==="input"||n==="change"){ var x=e.composedPath?e.composedPath()[0]:e.target; if(x&&x.nodeType===1) tape.add(x); } },{capture:true,passive:true}); });
 /* une écriture en route (liste, mail, fichier) : on attend qu'elle soit finie */
 if(window.fetch) (function(f){ window.fetch=function(u,o){ var m=String(o&&o.method||u&&u.method||"GET").toUpperCase(), p=f.apply(this,arguments); if(m==="GET"||m==="HEAD") return p;
   ecrit++; var fin=function(){ ecrit--; touche=Date.now(); }; p.then(fin,fin); return p; }; })(window.fetch);
 function visible(x){ return !!(x.offsetWidth||x.offsetHeight||x.getClientRects().length); }
 function fenetre(){ if([].some.call(document.querySelectorAll('dialog[open],[aria-modal="true"],[role="dialog"]'),visible)) return true;
   for(var x=document.elementFromPoint(innerWidth/2,innerHeight/2);x&&x!==document.body;x=x.parentElement) if(x.hasAttribute("data-consulte")) return false; else if(getComputedStyle(x).position==="fixed"&&x.offsetWidth>innerWidth*.6&&x.offsetHeight>innerHeight*.6) return true;
   return false; }
 function saisie(){ var oui=false; tape.forEach(function(x){ if(!x.isConnected) tape.delete(x);
   else if(/^(checkbox|radio|file)$/.test(x.type)||x.tagName==="SELECT"||String(x.isContentEditable?x.textContent:x.value||"").trim()) oui=true; }); return oui; }
 function connexion(){ return [sessionStorage,localStorage].some(function(s){ return Object.keys(s).some(function(k){ return /^msal\..*interaction\.status$/.test(k)&&s.getItem(k); }); })||/[#&](code|error|state)=/.test(location.hash); }
 function libre(){ try{ return document.visibilityState==="visible"&&navigator.onLine!==false&&Date.now()-touche>=CALME&&!ecrit&&!saisie()&&!fenetre()&&!connexion()&&!(window.PFOCCUPE&&window.PFOCCUPE()); }catch(e){ return false; } }
 /* le serveur a-t-il plus récent que ce qui est ouvert ? (0 = non, ou on ne sait pas ; un écart d'heures rondes = un appareil réglé sur un autre fuseau, pas une nouveauté) */
 function chercher(){ vu=Date.now(); return fetch(ICI,{method:"HEAD",cache:"no-store"}).then(function(r){ var d=r.ok?Date.parse(r.headers.get("last-modified")||"")||0:0; neuve=MOI&&d>MOI+1000&&(d-MOI)%36e5?d:0; }).catch(function(){}); }
 /* même version déjà tentée il y a peu : on n'insiste pas, jamais de rechargement en boucle */
 function deja(v){ try{ var x=JSON.parse(sessionStorage.getItem(CLE)||"null"); return !!x&&x.v===v&&Date.now()-x.t<ENCORE; }catch(e){ return true; } }
 function rouvrir(v){ part=true; var autre=new Date().toDateString()!==jour;
   /* les fichiers de la page restent 10 minutes dans le navigateur : on prend d'abord les neufs, sinon la page neuve tournerait avec les anciens */
   var F=[].map.call(document.querySelectorAll("script[src],link[rel~=stylesheet][href]"),function(x){ return x.src||x.href; }).filter(function(u,i,L){ return u.indexOf(location.origin+"/")===0&&L.indexOf(u)===i; });
   var tard=new Promise(function(ok,ko){ setTimeout(function(){ ko(new Error("réseau lent")); },20000); });
   return Promise.race([tard,Promise.all([ICI].concat(F).map(function(u){ return fetch(u,{cache:"reload"}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.blob(); }); }))]).then(function(){
     if(!libre()){ part=false; return; }
     sessionStorage.setItem(CLE,JSON.stringify({v:v,t:Date.now()}));
     var h=new URLSearchParams(location.hash.slice(1));
     if(autre) history.replaceState(history.state,"",ICI);
     else { if(/=/.test(location.hash)){ ["mission","fiche","qui","nouvelle","nouveau","pre","recap","rappel","etape"].forEach(function(k){ h.delete(k); }); history.replaceState(history.state,"",ICI+(String(h)?"#"+String(h).replace(/\+/g,"%20"):"")); }   // un geste déjà fait ne se rejoue pas
       var L=window.PFNAV&&PFNAV.lieu, i=L&&L.ici&&L.ici(); if(i&&L.revient) L.revient(i.k); }
     location.reload();
   }).catch(function(){ part=false; }); }
 function tour(){ if(part||!libre()) return Promise.resolve();
   var j=new Date().toDateString(); if(j!==jour&&!deja(j)) return rouvrir(j);
   return (Date.now()-vu>=VERIF?chercher():Promise.resolve()).then(function(){ if(neuve&&!part&&!deja(neuve)&&libre()) return rouvrir(neuve); }); }
 setInterval(tour,30000);
 /* on revient sur la page (téléphone rallumé, onglet retrouvé) : tout de suite, avant que la personne commence */
 function retour(){ if(document.visibilityState==="visible") setTimeout(function(){ vu=0; tour(); },800); }
 document.addEventListener("visibilitychange",retour); addEventListener("pageshow",function(e){ if(e.persisted) retour(); }); addEventListener("online",retour);
 window.PFVERSION={tour:tour,libre:libre};
})();
