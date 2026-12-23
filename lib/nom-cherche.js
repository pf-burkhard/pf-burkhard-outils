/* 16/12/2026 (retour de l'agence, 10 h) : UNE seule règle pour retrouver un défunt, sur toutes les cases de recherche.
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
 /* 21/12/2026 (audit, lot béton) : LA clé d'un défunt, la même sur toutes les pages qui relient Planning, Info de dossier,
    missions et Journal. « DUPONT Marie-Thérèse née MARTIN », « Marie Thérèse dupont », « Mme DUPONT Marie-Thérèse » → même clé.
    Sans accents, Œ = OE, tiret = espace, sans civilité, sans le nom de naissance (tout ce qui suit « née »), mots triés.
    Nom vide → "" : deux lignes sans nom ne sont JAMAIS le même défunt (voir meme). */
 var CIV={M:1,MR:1,MME:1,MLLE:1,MONSIEUR:1,MADAME:1,MADEMOISELLE:1};
 function cle(s){ var w=norm(s).split(" ").filter(Boolean), i=w.findIndex(function(x,j){ return j>0&&(x==="NEE"||x==="NE"||x==="EPOUSE"||x==="EP"||x==="VEUVE"||x==="VVE"); });
   if(i>0) w=w.slice(0,i); w=w.filter(function(x){ return !CIV[x]; }); return w.sort().join(" "); }
 function meme(a,b){ var x=cle(a); return !!x&&x===cle(b); }
 window.PFNOM={norm:norm,ok:ok,mots:motsTapes,cle:cle,meme:meme};
})();
