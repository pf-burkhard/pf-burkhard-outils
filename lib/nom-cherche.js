/* 16/12/2026 (retour de Nathan, 10 h) : UNE seule règle pour retrouver un défunt, sur toutes les cases de recherche.
   Avant, chaque case avait la sienne : la liste toute faite du navigateur (bons Gravure, Médaillon, Urne, Keskastel,
   Nécro, crémas) ne retrouvait un nom que s'il était tapé dans l'ordre « NOM Prénom » et avec les accents ; le nom de
   naissance (« née MULLER ») n'était cherché nulle part sur l'accueil ; « d'Angelo » tapé « dangelo » ne sortait pas.
   Ici : sans accents ni majuscules, dans n'importe quel ordre, sur le nom d'usage ET le nom de naissance,
   « du », « de la », « van der », « d' » compris, mots collés ou séparés.
     PFNOM.norm(texte)        → « JEAN DU CARRE »
     PFNOM.ok(tapé, texte)    → vrai si chaque mot tapé se retrouve dans le texte (début d'un mot, ou morceau d'un nom collé)
   Aucune lecture, aucune écriture : un simple calcul. */
(function(){
 if(window.PFNOM) return;
 var VIDES={NEE:1,NE:1,EPOUSE:1,EP:1,VEUVE:1,VVE:1,DITE:1,DIT:1,M:1,MR:1,MME:1,MLLE:1,MONSIEUR:1,MADAME:1,MADEMOISELLE:1};
 function norm(s){ return String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/œ/gi,"oe").replace(/æ/gi,"ae").replace(/ß/g,"ss")
   .toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); }
 /* les mots tapés, sans « née », « Madame »… (sauf s'il ne reste qu'eux) */
 function motsTapes(q){ var w=norm(q).split(" ").filter(Boolean), u=w.filter(function(x){ return !VIDES[x]; }); return u.length?u:w; }
 function ok(q,texte){ var m=motsTapes(q); if(!m.length) return false;
   var w=norm(texte).split(" ").filter(Boolean), colle=w.join("");
   return m.every(function(x){ return w.some(function(y){ return y.indexOf(x)===0; })||(x.length>=3&&colle.indexOf(x)>=0); }); }
 window.PFNOM={norm:norm,ok:ok,mots:motsTapes};
})();
