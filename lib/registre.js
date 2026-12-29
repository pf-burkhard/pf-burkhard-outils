/* 29/12/2026 : LE REGISTRE COMMUN DES DÉFUNTS, écrit d'une seule façon par toutes les pages.
   Fichier : OneDrive contact@ › 1 - OBSÈQUES › « Dossiers des outils – ne pas modifier.json » (naissance, nom de naissance, anciens noms,
   outils déjà faits, réponses qui attendent l'Info de dossier).
     PFREGISTRE.lire(jeton)         → { l:[…], e:version }. Pas encore de fichier = liste vide. Pas lu ou illisible = une erreur, jamais une liste vide.
     PFREGISTRE.changer(jeton, fn)  → relit, fn(liste) la change sur place (ou en rend une autre ; false = rien à écrire), puis écrit.
                                      Quelqu'un a écrit entre les deux : on relit et on refait, 4 fois au plus. Rend la liste écrite, ou null.
   jeton = le texte, ou une fonction qui le donne (droit Files.ReadWrite). fn peut donc être appelée plusieurs fois : elle part toujours de la liste reçue. */
(function(){
 "use strict";
 if(window.PFREGISTRE) return;
 var FILE="1 - OBSÈQUES/Dossiers des outils – ne pas modifier.json", MAX=5000;
 var U="https://graph.microsoft.com/v1.0/me/drive/root:/"+FILE.split("/").map(encodeURIComponent).join("/");
 async function lire(jeton){ var H={Authorization:"Bearer "+(typeof jeton==="function"?await jeton():jeton)};
  var m=await fetch(U+"?$select=id,eTag,size",{headers:H,cache:"no-store"}); if(m.status===404) return {l:[],e:null}; if(!m.ok) throw new Error("registre "+m.status);
  var i=await m.json(), e=i.eTag||null; if(i.size===0) return {l:[],e:e}; var r=await fetch(U+":/content",{headers:H,cache:"no-store"}); if(!r.ok) throw new Error("registre "+r.status);
  var l=await r.json(); if(!Array.isArray(l)) throw new Error("registre illisible"); return {l:l,e:e}; }
 async function changer(jeton,fn){ for(var n=0;n<4;n++){ var x=await lire(jeton), r=fn(x.l); if(r===false) return null; var L=(Array.isArray(r)?r:x.l).slice(0,MAX);
   var H={Authorization:"Bearer "+(typeof jeton==="function"?await jeton():jeton),"Content-Type":"application/json"}; if(x.e) H["If-Match"]=x.e;
   var w=await fetch(U+":/content"+(x.e?"":"?@microsoft.graph.conflictBehavior=fail"),{method:"PUT",headers:H,body:JSON.stringify(L)});
   if(w.ok) return L; if(w.status!==412&&w.status!==409) throw new Error("registre "+w.status); }
  throw new Error("registre occupé"); }
 window.PFREGISTRE={FILE:FILE,lire:lire,changer:changer};
})();
