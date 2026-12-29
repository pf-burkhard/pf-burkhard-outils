/* 23/12/2026 (l'agence : « qu'on rende cet outil impeccable ») : « À faire aujourd'hui » sait si ses listes ont été lues.
   Avant : pendant le chargement ou une panne, l'accueil affichait « ✓ Tout est fait. On est tranquille. » (faux vert).
   Chaque boîte de l'accueil dit ok(id) quand elle est lue, ko(id) quand elle ne l'est pas ; lib/a-faire-jeu.js choisit quoi afficher.
   dire(erreur) : la phrase à montrer quand un enregistrement échoue, jamais un code technique. */
(function(){
 "use strict";
 if(window.PFLU) return;
 var E={}, LONG=20000;
 function ranger(){ if(window.PFJEU) window.PFJEU.ranger(true); }
 function debut(L){ L.forEach(function(id){ E[id]={s:"attente",t:Date.now()}; }); setTimeout(ranger,LONG+200); }
 function mettre(id,s){ if(!E[id]) return; var change=E[id].s!==s; E[id]={s:s,t:Date.now()}; if(change) setTimeout(ranger,0); }
 /* une lecture qui n'a rien répondu en 20 secondes compte comme une panne */
 function etat(){ var r={attente:0,ko:0}; Object.keys(E).forEach(function(id){ var x=E[id]; if(x.s==="ko"||x.s==="attente"&&Date.now()-x.t>LONG) r.ko++; else if(x.s==="attente") r.attente++; }); return r; }
 function dire(e){ var m=String(e&&e.message||e||"").trim();
  if(!navigator.onLine||/failed to fetch|networkerror|load failed/i.test(m)) return "pas de connexion, réessayez";
  if(!m||/^\d{3}\b|\bHTTP\b|^(Microsoft|Journal|OneDrive|Info de dossier|lecture|Dossiers) \d|[{}]|_error|AADSTS/i.test(m)) return "Microsoft ne répond pas, réessayez";
  return m.slice(0,100); }
 window.PFLU={debut:debut,ok:function(id){ mettre(id,"ok"); },ko:function(id){ mettre(id,"ko"); },etat:etat,dire:dire};

 /* les boîtes que ce poste va lire, selon la personne (mêmes règles que les boîtes elles-mêmes) */
 var relie=false; try{ for(var i=0;i<localStorage.length;i++){ if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))){ relie=true; break; } } }catch(e){}
 if(!relie||new URLSearchParams(location.search).has("demo")) return;
 var qui=""; try{ qui=localStorage.getItem("pfb_par")||""; }catch(e){}
 var L=["fp","fb","fbDbl","fbRap","fbMot","fbFam"]; if(!PFEQUIPE.est(qui,"fleurs")) L.push("fbOub"); if(!PFEQUIPE.est(qui,"fleurs","forbach")) L.push("fbMai","fbSbr","fbBon","fbDem");
 debut(L.filter(function(id){ return document.getElementById(id); }));
})();
