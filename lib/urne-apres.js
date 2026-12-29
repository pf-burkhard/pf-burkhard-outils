/* 28/12/2026 (l'agence : « je sais déjà que c'est une dispersion, est-ce qu'on peut le notifier ? ») : après la crémation, l'urne ?
   Dit une fois (Info de dossier, ou coché sur le bon du crématorium), repris partout : feuille et mail de la famille, bon de Saint-Avold, tableau des urnes.
   Facultatif : rien de dit = rien ne change. Rangé dans Notes, sans nouvelle colonne : « Après la crémation : Dispersion | Jardin du souvenir | 12/01/2027 ».
   PFURNEAP.CHOIX · lire(notes) → {q, ou, le} · ecrire({q,ou,le}) → la ligne · famille({q,ou,leTxt}) → {titre, texte} pour la famille
   · destination(q) → le mot du tableau des urnes · poste(nom[, o]) → ce qui vient d'être coché sur le bon, sur ce poste (20 jours).
   Textes relus par « PF - Réglementation » le 28/12/2026 : dispersion au jardin du souvenir = autorisation de la mairie (CGCT R. 2213-39) ; pleine nature = déclaration à la mairie
   de naissance ; une urne ne se garde pas à la maison (service-public.gouv.fr F1558), donc pas de choix « remise à la famille ».
   On ne propose jamais une date à la famille, et on n'écrit jamais où se trouve l'urne. */
(function(){ if(window.PFURNEAP) return;
 var CHOIX=["Pas encore décidé","Dans une tombe","Columbarium","Scellée sur un monument","Dispersion","Dispersion en pleine nature"], LIB="Après la crémation";
 var T=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); }, P=function(v){ return T(v).replace(/\s*\|\s*/g," "); };
 var esc=function(x){ return T(x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 function valeur(v){ var p=T(v).split(/\s*\|\s*/); return CHOIX.indexOf(p[0])<0?{q:"",ou:"",le:""}:{q:p[0],ou:p[1]||"",le:p[2]||""}; }
 function lire(notes){ var m=/(?:^|\n| · )\s*Après la crémation : ([^\n]+?)(?= · (?:N° AVA|Recueil de la famille|Lieu de) |\n|$)/.exec(String(notes||"")); return valeur(m?m[1]:""); }
 function ecrire(o){ if(!o||CHOIX.indexOf(o.q)<0) return ""; var L=[o.q,P(o.ou),P(o.le)]; while(L.length>1&&!L[L.length-1]) L.pop(); return LIB+" : "+L.join(" | "); }
 function lieuDe(q){ return CHOIX.indexOf(q)>0; }
 function famille(o){ var q=o&&o.q||"", ou=T(o&&o.ou), le=T(o&&o.leTxt), nat=/nature/.test(q), D=/^Dispersion/.test(q);
  if(!q||q===CHOIX[0]) return {titre:"Après la crémation : l'urne",texte:"Nous vous prévenons dès que l'urne est disponible, en général quelques jours après la crémation. "+(/sarre?br/i.test(o&&o.crema||"")?"Il vaut mieux choisir sa destination avant la crémation. ":"")
    +"Dites-nous ce que vous souhaitez : <b>une tombe ou un caveau, un columbarium, un scellement sur le monument, le jardin du souvenir ou la pleine nature</b>. L'urne ne peut pas être gardée à la maison. Nous nous occupons des demandes à la mairie."};
  var L=[]; if(ou) L.push("Lieu : <b>"+esc(ou)+"</b>"); if(le) L.push("Jour : <b>"+esc(le)+"</b>");
  if(nat) L.push((le?"":"Le jour se choisit ensemble. ")+"Après la dispersion, vous déclarez la date et le lieu à la mairie de naissance du défunt. Nous vous aidons.");
  else if(D) L.push("Nous demandons l'autorisation à la mairie et nous procédons à la dispersion."+(le?"":" Le jour se choisit ensemble, une fois l'autorisation reçue."));
  else L.push("Nous nous occupons des demandes à la mairie."+(le?"":" Le jour se choisit ensemble, selon vos convenances."));
  return {titre:"Après la crémation : "+{"Dans une tombe":"l'urne dans la tombe","Columbarium":"l'urne au columbarium","Scellée sur un monument":"l'urne scellée sur le monument","Dispersion":"la dispersion des cendres","Dispersion en pleine nature":"la dispersion en pleine nature"}[q],texte:L.join("<br>")}; }
 function destination(q){ return {"Dans une tombe":"Inhumation dans une sépulture","Columbarium":"Inhumation en columbarium","Scellée sur un monument":"Scellement sur monument","Dispersion":"Dispersion","Dispersion en pleine nature":"Dispersion"}[q]||""; }
 function poste(nom,o){ var k="pfb_urne:"+T(nom).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").sort().join(" "); if(k==="pfb_urne:") return null;
  try{ if(o===undefined){ var x=JSON.parse(localStorage.getItem(k)||"null"); return x&&Date.now()-x.t<20*864e5?x.o:null; } if(!o) localStorage.removeItem(k); else localStorage.setItem(k,JSON.stringify({o:o,t:Date.now()})); }catch(e){} return null; }
 window.PFURNEAP={CHOIX:CHOIX,lieuDe:lieuDe,valeur:valeur,lire:lire,ecrire:ecrire,famille:famille,destination:destination,poste:poste};
})();
