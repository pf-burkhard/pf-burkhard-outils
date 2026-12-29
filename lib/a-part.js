/* 29/12/2026 (l'agence : « demande si on a prévu des gravures ou pas… les gravures, c'est toujours à part ») : gravure, médaillon, travaux.
   Demandé une fois dans l'Info de dossier, repris sur la feuille et le mail de la famille, et dans les choix de la famille (lib/etapes.js) pour ne pas le redemander.
   Relu par « PF - Réglementation » le 29/12/2026 : ouverture et fermeture du caveau, creusement et ce que l'urne demande sont DANS le devis des obsèques (arrêté du 23/08/2010) : ne jamais écrire
   « les travaux ne sont pas compris ». On note ce que la famille demande, on ne propose rien ; un « Aucun » ne déclenche aucune relance (CGCT L. 2223-33).
   Facultatif : rien de dit = rien n'est écrit. Rangé dans Notes, sans nouvelle colonne : « Gravure et travaux : Gravure, Médaillon » ou « Gravure et travaux : Aucun ».
   PFAPART.choix(urne) → les réponses à proposer · lire(notes) → « Gravure, Médaillon » · ecrire(v) → la ligne · basculer(v, mot) · famille(v) → {titre, texte} · veut(notes) → pour lib/etapes.js */
(function(){ if(window.PFAPART) return;
 var LIB="Gravure et travaux", RIEN="Aucun", TOUS=["Gravure","Médaillon","Travaux","Plaquette"];
 function choix(urne){ return /nature/.test(urne||"")?[]:/^Dispersion/.test(urne||"")?["Plaquette",RIEN]:["Gravure","Médaillon","Travaux",RIEN]; }
 function propre(v){ var L=String(v||"").split(/\s*,\s*/); return L.indexOf(RIEN)>=0?RIEN:TOUS.filter(function(x){ return L.indexOf(x)>=0; }).join(", "); }
 function lire(notes){ var m=/(?:^|\n| · )\s*Gravure et travaux : ([^\n·]+)/.exec(String(notes||"")); return propre(m?m[1].trim():""); }
 function ecrire(v){ v=propre(v); return v?LIB+" : "+v:""; }
 function basculer(v,mot){ var L=propre(v).split(", ").filter(Boolean), i=L.indexOf(mot); if(mot===RIEN) return i>=0?"":RIEN; if(i>=0) L.splice(i,1); else L.push(mot); return propre(L.filter(function(x){ return x!==RIEN; }).join(", ")); }
 function famille(v){ var L=propre(v).split(", ").filter(function(x){ return x&&x!==RIEN; }); var dem=L.length;
  if(!dem) L=["Gravure"]; /* touché dans le récap sans réponse dans le dossier : on informe, sans écrire que la famille a demandé */
  var fem=L.every(function(x){ return x==="Gravure"||x==="Plaquette"; }), plus=L.length>1||L[0]==="Travaux", m=L.map(function(x,i){ return i?x.toLowerCase():x; });
  var dit=plus?"Ils ne sont pas compris dans les obsèques, sauf s'ils sont écrits dans votre devis obsèques.":fem?"Elle n'est pas comprise dans les obsèques, sauf si elle est écrite dans votre devis obsèques.":"Il n'est pas compris dans les obsèques, sauf s'il est écrit dans votre devis obsèques.";
  return {titre:m.length>1?m.slice(0,-1).join(", ")+" et "+m[m.length-1]:m[0],texte:(dem?"Vous nous avez demandé un devis. ":"")+dit}; }
 function veut(notes){ var v=lire(notes); return !v?[]:v===RIEN?["medaillon","gravure","monument"].map(function(s){ return {s:s,v:"non",q:0}; })
  :v.split(", ").map(function(x){ return {s:{"Gravure":"gravure","Plaquette":"plaque","Médaillon":"medaillon","Travaux":"monument"}[x],v:"oui",q:0}; }); }
 window.PFAPART={LIB:LIB,RIEN:RIEN,choix:choix,lire:lire,ecrire:ecrire,basculer:basculer,famille:famille,veut:veut};
})();
