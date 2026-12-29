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
   « #dos=<numéro du dossier> » à la place de « #defunt=NOM ». Le nom se retrouve ici, sans jamais être écrit dans l'adresse : dans la mémoire de
   cet onglet (effacée quand on le ferme), sinon dans la liste des dossiers déjà gardée sur ce poste (lib/liste-gardee.js), sinon quand la page a
   lu l'agence (PFDOSNUM.apprendre). Les pages continuent de lire « defunt » comme avant ; elles chargent toutes ce fichier en premier.
   Pas encore de dossier, ou deux défunts du même nom sans savoir lequel : un numéro au hasard (« t… »), valable dans cet onglet.
   1er lot : la page du défunt et les encaissements (PAGES). Tout lien vers elles est traduit au moment du clic ; une page qui change d'adresse
   elle-même passe par PFDOSNUM.adresse(url). Un ancien lien s'ouvre toujours, et son adresse est remplacée aussitôt.
     PFDOSNUM.garder(n, nom) · .adresse(url) → la même sans le nom · .apprendre(lignes « Dossiers ») · .numero() → 1234 ou "" */
(function(){try{
  if(window.PFDOSNUM)return;
  var P=URLSearchParams.prototype,G=P.get,A=P.has,K="pfb_dos_onglet",PS="pfb_dos_passage",PAGES=/(^|\/)(dossier\.html|encaissements\/(index\.html)?)$/;
  var json=function(o,k){try{return JSON.parse(o.getItem(k)||"{}")||{}}catch(e){return {}}};
  var lire=function(){return json(sessionStorage,K)};
  var cle=function(t){return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(" ").sort().join(" ")};
  var liste=function(){var q=new URLSearchParams(location.search);return A.call(q,"demo")||A.call(q,"test")?[]:json(localStorage,"pfb_liste_dossiers").l||[]};
  var garder=function(n,v){var m=lire();delete m[n];m[n]=v;var c=Object.keys(m);while(c.length>60)delete m[c.shift()];try{sessionStorage.setItem(K,JSON.stringify(m))}catch(e){}};
  var nom=function(n){var m=lire()[n];if(m)return m;var L=liste();for(var i=0;i<L.length;i++)if(String(L[i].id)===n)return (L[i].fields||{}).Defunt||"";return ""};
  var ici=function(){return G.call(new URLSearchParams(location.hash.slice(1)),"dos")||""};
  var venu=function(s){if(A.call(s,"defunt"))return "";var n=G.call(s,"dos");if(n)return nom(n);
    n=ici();return n&&String(s)===String(new URLSearchParams(location.search))?nom(n):""};
  P.get=function(k){var v=G.apply(this,arguments);return v===null&&k==="defunt"?venu(this)||null:v};
  P.has=function(k){return A.apply(this,arguments)||k==="defunt"&&!!venu(this)};
  var numero=function(v){var k=cle(v),L=liste().filter(function(x){return cle((x.fields||{}).Defunt)===k});if(L.length===1)return String(L[0].id);
    var m=lire();for(var n in m)if(n[0]==="t"&&cle(m[n])===k)return n;return "t"+Math.random().toString(36).slice(2,9)};
  var adresse=function(url){try{var u=new URL(url,location.href);if(u.origin!==location.origin||!PAGES.test(u.pathname))return url;
    var h=new URLSearchParams(u.hash.slice(1)),v=(G.call(h,"defunt")||"").trim();if(!v)return url;
    var id=G.call(h,"id"),n=/^[1-9]\d*$/.test(id||"")?id:numero(v);garder(n,v);
    u.hash="#"+u.hash.slice(1).split("&").map(function(x){return /^defunt=/.test(x)?"dos="+n:x}).join("&");return u.href}catch(e){return url}};
  /* un lien ouvert dans un autre onglet n'emporte pas la mémoire de celui-ci : le nom y passe une fois, deux minutes au plus */
  var passage=function(){var p=json(localStorage,PS),n=ici(),d=Date.now();if(n&&p[n]&&d-p[n].t<12e4&&!lire()[n])garder(n,p[n].v);
    var r={},c=0;for(var k in p)if(k!==n&&d-p[k].t<12e4){r[k]=p[k];c++}try{c?localStorage.setItem(PS,JSON.stringify(r)):localStorage.removeItem(PS)}catch(e){}};
  var arrivee=function(){var a=adresse(location.href);if(a!==location.href)history.replaceState(history.state,"",a)};
  passage();arrivee();
  addEventListener("hashchange",arrivee,true);
  ["click","auxclick","contextmenu"].forEach(function(t){addEventListener(t,function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
    var b=adresse(a.href);if(b!==a.href)a.href=b;
    if(t==="click"&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&a.target!=="_blank")return;
    var n=G.call(new URLSearchParams((a.hash||"").slice(1)),"dos"),v=n&&(a.dataset.dos===n&&a.dataset.nom||nom(n));if(!v)return;
    var p=json(localStorage,PS);p[n]={v:v,t:Date.now()};try{localStorage.setItem(PS,JSON.stringify(p))}catch(x){}},true)});
  window.PFDOSNUM={garder:garder,adresse:adresse,numero:function(){var n=ici();return /^\d+$/.test(n)?n:""},
    apprendre:function(L){var n=ici();if(!n||nom(n))return;(L||[]).forEach(function(x){if(String(x.id)===n&&(x.fields||{}).Defunt)garder(n,x.fields.Defunt)})}};
}catch(e){}})();
