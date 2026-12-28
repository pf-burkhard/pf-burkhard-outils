/* 28/12/2026 (l'agence : « je viens de noter le numéro de la famille une fois, pourquoi je dois le renoter ? ») :
   le téléphone de la famille, tapé une fois, revient sur toutes les pages. L'Info de dossier et la liste « Dossiers » restent la source ;
   ici, seulement ce qui vient d'être tapé sur CE poste et n'y est pas encore (fiche pas encore enregistrée, Info de dossier en brouillon).
   PFTELFAM.lire(nom) → le numéro ou "" · PFTELFAM.garder(nom,numero) : un numéro complet est gardé, vide = oublié, un numéro en cours de frappe ne change rien.
   Gardé 20 jours comme les brouillons, jamais envoyé, jamais dans l'adresse d'une page. */
(function(){ if(window.PFTELFAM) return;
 var J20=20*864e5;
 function cle(n){ return "pfb_tel:"+String(n||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/^\s*(MONSIEUR|MADAME|MME|M)\.?\s+/,"").replace(/\s+NEE?\s+.*$/,"").replace(/[^A-Z0-9]+/g," ").trim().split(" ").sort().join(" "); }
 function complet(t){ var n=String(t||"").replace(/\D/g,"").length; return n>=8&&n<=15; }
 function lire(nom){ var k=cle(nom); if(k==="pfb_tel:") return ""; try{ var x=JSON.parse(localStorage.getItem(k)||"null"); return x&&Date.now()-x.t<J20?x.n:""; }catch(e){ return ""; } }
 function garder(nom,t){ var k=cle(nom); t=String(t||"").trim(); if(k==="pfb_tel:") return; try{ if(!t) localStorage.removeItem(k); else if(complet(t)) localStorage.setItem(k,JSON.stringify({n:t,t:Date.now()})); }catch(e){} }
 window.PFTELFAM={lire:lire,garder:garder,complet:complet};
})();
