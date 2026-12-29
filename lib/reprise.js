/* Reprise des réglages et brouillons après le changement d'adresse (16/12/2026).
   L'ancienne adresse du site renvoie ici avec #reprise=… :
   on recopie une seule fois les clés pfb_… / burkhard-… absentes, sans rien écraser. */
(function(){try{
  var h=location.hash;if(h.indexOf("#reprise=")!==0)return;
  var d=JSON.parse(decodeURIComponent(escape(atob(h.slice(9)))));
  for(var k in d){if(/^(pfb_|burkhard-)/.test(k)&&typeof d[k]==="string"&&localStorage.getItem(k)===null)localStorage.setItem(k,d[k]);}
  history.replaceState(null,"",location.pathname+location.search);
}catch(e){}})();
/* 29/12/2026 (avis de PF - Réglementation : jamais le nom d'un défunt dans l'adresse, elle reste dans l'historique du poste) :
   une page ouverte par la case de l'accueil (lib/que-faire.js) reçoit « #dos=<numéro du dossier> ». Le nom se retrouve ici, sans jamais être
   écrit dans l'adresse : dans la mémoire de cet onglet (effacée quand on le ferme), sinon dans la liste des dossiers déjà gardée sur ce poste
   (lib/liste-gardee.js). Les pages continuent de lire « defunt » comme avant ; elles chargent toutes ce fichier en premier.
   Numéro inconnu (lien copié sur un autre poste) : la page s'ouvre sans défunt. */
(function(){try{
  if(window.PFDOSNUM)return;
  var P=URLSearchParams.prototype,G=P.get,A=P.has,K="pfb_dos_onglet";
  var lire=function(){try{return JSON.parse(sessionStorage.getItem(K)||"{}")||{}}catch(e){return {}}};
  var nom=function(n){var m=lire()[n];if(m)return m;
    try{var L=(JSON.parse(localStorage.getItem("pfb_liste_dossiers")||"null")||{}).l||[];for(var i=0;i<L.length;i++)if(String(L[i].id)===n)return L[i].fields.Defunt||""}catch(e){}return ""};
  var venu=function(s){var h=new URLSearchParams(location.hash.slice(1)),n=G.call(h,"dos");if(!n||G.call(h,"defunt"))return "";
    var t=String(s);return t===String(h)||t===String(new URLSearchParams(location.search))?nom(n):""};
  P.get=function(k){var v=G.apply(this,arguments);return v===null&&k==="defunt"?venu(this)||null:v};
  P.has=function(k){return A.apply(this,arguments)||k==="defunt"&&!!venu(this)};
  window.PFDOSNUM={garder:function(n,v){var m=lire();delete m[n];m[n]=v;var c=Object.keys(m);while(c.length>20)delete m[c.shift()];try{sessionStorage.setItem(K,JSON.stringify(m))}catch(e){}}};
}catch(e){}})();
