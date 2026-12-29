/* 28/12/2026 (l'agence : « je sais déjà que c'est une dispersion, est-ce qu'on peut le notifier ? ») : après la crémation, l'urne ?
   Dit une fois (Info de dossier, ou coché sur le bon du crématorium), repris partout : feuille et mail de la famille, bon de Saint-Avold, tableau des urnes.
   Facultatif : rien de dit = rien ne change. Rangé dans Notes, sans nouvelle colonne : « Après la crémation : Dispersion | Jardin du souvenir | 12/01/2027 ».
   PFURNEAP.CHOIX · lire(notes) → {q, ou, le} · ecrire({q,ou,le}) → la ligne · famille({q,ou,leTxt}) → {ligne} si on sait, {titre, texte} sinon
   · destination(q) → le mot du tableau des urnes · poste(nom[, o]) → ce qui vient d'être coché sur le bon, sur ce poste (20 jours).
   Textes relus par « PF - Réglementation » le 28/12/2026 : dispersion au jardin du souvenir = autorisation de la mairie (CGCT R. 2213-39) ; pleine nature = déclaration à la mairie
   de naissance ; une urne ne se garde pas à la maison (service-public.gouv.fr F1558), donc pas de choix « remise à la famille ».
   On ne propose jamais une date à la famille, et on n'écrit jamais où se trouve l'urne. */
(function(){ if(window.PFURNEAP) return;
 var CHOIX=["Pas encore décidé","Dans une tombe","Columbarium","Scellée sur un monument","Dispersion","Dispersion en pleine nature"], LIB="Après la crémation";
 var T=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); }, P=function(v){ return T(v).replace(/\s*\|\s*/g," "); };
 var esc=function(x){ return T(x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 function valeur(v){ var p=T(v).split(/\s*\|\s*/); return CHOIX.indexOf(p[0])<0?{q:"",ou:"",le:""}:{q:p[0],ou:p[1]||"",le:p[2]||""}; }
 function lire(notes){ var m=/(?:^|\n| · )\s*Après la crémation : ([^\n]+?)(?= · (?:N° AVA|Recueil de la famille|Lieu de|Gravure et travaux) |\n|$)/.exec(String(notes||"")); return valeur(m?m[1]:""); }
 function ecrire(o){ if(!o||CHOIX.indexOf(o.q)<0) return ""; var L=[o.q,P(o.ou),P(o.le)]; while(L.length>1&&!L[L.length-1]) L.pop(); return LIB+" : "+L.join(" | "); }
 function lieuDe(q){ return CHOIX.indexOf(q)>0; }
 /* 29/12/2026 (l'agence : « c'est trop long, et des fois on le sait déjà ») : on sait = une étape comme les autres (ligne) ; on ne sait pas = une phrase */
 function famille(o){ var q=o&&o.q||"", ou=T(o&&o.ou), le=T(o&&o.leTxt);
  if(!lieuDe(q)) return {titre:"L'urne",texte:/sarre?br/i.test(o&&o.crema||"")?"Le crématorium nous confie l'urne. Il vaut mieux choisir sa destination avant la crémation.":"Nous vous prévenons dès qu'elle est disponible. Vous choisissez sa destination, nous vous aidons."};
  var r={ligne:[{"Dans une tombe":"Inhumation de l'urne","Columbarium":"Urne au columbarium","Scellée sur un monument":"Urne scellée sur le monument","Dispersion":"Dispersion des cendres","Dispersion en pleine nature":"Dispersion en pleine nature"}[q],ou||(/nature/.test(q)?"":"Nous faisons la demande à la mairie"),le||"Jour à convenir",""]};
  if(/nature/.test(q)){ r.titre="Après la dispersion"; r.texte="Vous déclarez la date et le lieu à la mairie de naissance. Nous vous aidons."; }
  return r; }
 /* la ligne dans Notes, changée seule : le reste ne bouge pas */
 function poser(notes,o){ var l=ecrire(o), s=String(notes||""), re=/(^|\n| · )\s*Après la crémation : [^\n]+?(?= · (?:N° AVA|Recueil de la famille|Lieu de|Gravure et travaux) |\n|$)/;
  if(re.test(s)) return s.replace(re,function(_,a){ return l?a+l:""; }).replace(/^\n/,""); if(!l) return s; var i=s.search(/(^|\n)N° AVA : /); return i<0?(s?s+"\n":"")+l:i===0?l+"\n"+s:s.slice(0,i)+"\n"+l+s.slice(i); }
 function destination(q){ return {"Dans une tombe":"Inhumation dans une sépulture","Columbarium":"Inhumation en columbarium","Scellée sur un monument":"Scellement sur monument","Dispersion":"Dispersion","Dispersion en pleine nature":"Dispersion"}[q]||""; }
 function poste(nom,o){ var k="pfb_urne:"+T(nom).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").sort().join(" "); if(k==="pfb_urne:") return null;
  try{ if(o===undefined){ var x=JSON.parse(localStorage.getItem(k)||"null"); return x&&Date.now()-x.t<20*864e5?x.o:null; } if(!o) localStorage.removeItem(k); else localStorage.setItem(k,JSON.stringify({o:o,t:Date.now()})); }catch(e){} return null; }
 window.PFURNEAP={CHOIX:CHOIX,lieuDe:lieuDe,valeur:valeur,lire:lire,ecrire:ecrire,poser:poser,famille:famille,destination:destination,poste:poste};
})();
