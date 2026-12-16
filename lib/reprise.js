/* Reprise des réglages et brouillons après le changement d'adresse (16/12/2026).
   L'ancienne adresse (nathanpetermann.github.io) renvoie ici avec #reprise=… :
   on recopie une seule fois les clés pfb_… / burkhard-… absentes, sans rien écraser. */
(function(){try{
  var h=location.hash;if(h.indexOf("#reprise=")!==0)return;
  var d=JSON.parse(decodeURIComponent(escape(atob(h.slice(9)))));
  for(var k in d){if(/^(pfb_|burkhard-)/.test(k)&&typeof d[k]==="string"&&localStorage.getItem(k)===null)localStorage.setItem(k,d[k]);}
  history.replaceState(null,"",location.pathname+location.search);
}catch(e){}})();
