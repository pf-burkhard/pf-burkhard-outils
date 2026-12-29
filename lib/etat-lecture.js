/* 23/12/2026 (l'agence : « qu'on rende cet outil impeccable ») : « À faire aujourd'hui » sait si ses listes ont été lues.
   Avant : pendant le chargement ou une panne, l'accueil affichait « ✓ Tout est fait. On est tranquille. » (faux vert).
   Chaque boîte de l'accueil dit ok(id) quand elle est lue, ko(id) quand elle ne l'est pas ; lib/a-faire-jeu.js choisit quoi afficher.
   dire(erreur) : la phrase à montrer quand une lecture ou un enregistrement échoue, jamais un code technique.
   29/12/2026 : la même phrase sur toutes les pages (chargé en tête de page), vérifiée par controle/messages.js. Un code (503, 423), un texte anglais
   ou du JSON devient [ce qui se passe, quoi faire] ; une phrase déjà en français reste telle quelle. dire(e,1) : seulement ce qui se passe,
   quand la page dit elle-même quoi faire (« Rien n'est parti (Microsoft ne répond pas). Réessayez. ») ou quand il ne faut surtout pas recommencer (mail déjà parti).
   Une phrase préparée par la page (erreur.dit : « le Planning vient de changer… ») est dite en entier, telle quelle.
   mail(erreur) : la phrase entière quand un mail n'a pas pu partir. Si la connexion a coupé PENDANT l'envoi (erreur.doute), personne ne sait s'il est parti :
   on dit de regarder les « Éléments envoyés » avant de renvoyer, pour qu'une famille ne reçoive jamais deux fois le même mail. */
(function(){
 "use strict";
 if(window.PFLU) return;
 var E={}, LONG=20000;
 function ranger(){ if(window.PFJEU) window.PFJEU.ranger(true); }
 function debut(L){ L.forEach(function(id){ E[id]={s:"attente",t:Date.now()}; }); setTimeout(ranger,LONG+200); }
 function mettre(id,s){ if(!E[id]) return; var change=E[id].s!==s; E[id]={s:s,t:Date.now()}; if(change) setTimeout(ranger,0); }
 /* une lecture qui n'a rien répondu en 20 secondes compte comme une panne */
 function etat(){ var r={attente:0,ko:0}; Object.keys(E).forEach(function(id){ var x=E[id]; if(x.s==="ko"||x.s==="attente"&&Date.now()-x.t>LONG) r.ko++; else if(x.s==="attente") r.attente++; }); return r; }
 function cause(e){ var m=String(e&&e.message||e||"").trim(), t=m+" "+String(e&&e.errorCode||""), n=+(e&&e.status)||+((/(?:^|[ (:])([45]\d\d)(?!\d| ?€)/.exec(m)||[])[1]||0);
  if(e&&e.doute) return ["la connexion a coupé pendant l'envoi","regardez les « Éléments envoyés » d'Outlook avant de renvoyer"];
  if(e&&e.attente) return ["cet ordinateur n'est pas relié à contact@","ce sera noté dès qu'il le sera"];
  if(!navigator.onLine||/failed to fetch|networkerror|network_error|load failed|internet connection/i.test(t)) return ["pas de connexion","réessayez"];
  if(/cancell?ed/i.test(t)) return ["la fenêtre Microsoft s'est fermée","réessayez"];
  if(/popup|empty_window/i.test(t)) return ["la fenêtre Microsoft est bloquée","autorisez-la puis réessayez"];
  if(n===401||/AADSTS|(interaction|login|consent)_required|no_account|no_tokens|token_renewal|invalid_grant|^jeton :/i.test(t)) return ["la connexion a expiré","rechargez la page"];
  if(/^(pas connecté|poste non connecté|pas relié|msal|connexion Microsoft indisponible)$/i.test(m)) return ["ce poste n'est pas connecté à Microsoft","rechargez la page"];
  if(n===403) return ["ce compte n'y a pas accès","passez sur contact@"];
  if(n===404||n===410) return ["introuvable, peut-être supprimé ou déplacé",""];
  if(n===409||n===412) return ["quelqu'un vient de le modifier","rechargez la page"];
  if(n===413) return ["c'est trop lourd",""];
  if(n===423) return ["le fichier est ouvert ailleurs","fermez-le puis réessayez"];
  if(n===507) return ["il n'y a plus de place sur le OneDrive",""];
  if(n===400||n===405||n===406||n===415||n===422) return ["Microsoft l'a refusé","rechargez la page puis réessayez"];
  if(n||!m||m==="attente"||/\bHTTP\b|[{}]|_error|timed[_ ]?out|timeout|abort/i.test(t)) return ["Microsoft ne répond pas","réessayez"];
  if(/^(Type|Reference|Syntax|Range|Quota\w*)Error$/.test(String(e&&e.name||""))||/\b(the|is not|cannot|can't|undefined|null|unexpected|invalid|denied|failed|error)\b/i.test(m)) return ["un souci dans la page","rechargez-la"];
  var f=/^(.*?)\s*[:,]\s*(réessayez)$/i.exec(m.replace(/[\s.]+$/,"")); return f?[f[1],"réessayez"]:[m.replace(/[\s.]+$/,""),""]; }
 function dire(e,seul){ if(e&&e.dit) return String(e.dit).trim().replace(/[\s.]+$/,""); var c=cause(e); return (c[1]&&!seul?c[0]+", "+c[1]:c[0]).slice(0,120); }
 function mail(e){ var c=cause(e); return e&&e.doute?"La connexion a coupé pendant l'envoi : "+c[1]+".":"Le mail n'est pas parti : "+dire(e)+"."; }
 window.PFLU={mail:mail,debut:debut,ok:function(id){ mettre(id,"ok"); },ko:function(id){ mettre(id,"ko"); },etat:etat,dire:dire};

 /* les boîtes que ce poste va lire, selon la personne (mêmes règles que les boîtes elles-mêmes) */
 var relie=false; try{ for(var i=0;i<localStorage.length;i++){ if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))){ relie=true; break; } } }catch(e){}
 if(!relie||new URLSearchParams(location.search).has("demo")) return;
 var qui=""; try{ qui=localStorage.getItem("pfb_par")||""; }catch(e){}
 var L=["fp","fb","fbDbl","fbRap","fbMot","fbFam"]; if(!PFEQUIPE.est(qui,"fleurs")) L.push("fbOub"); if(!PFEQUIPE.est(qui,"fleurs","forbach")) L.push("fbMai","fbSbr","fbBon","fbDem");
 debut(L.filter(function(id){ return document.getElementById(id); }));
})();
