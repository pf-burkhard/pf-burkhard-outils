/* 16/12/2026 (retour de l'agence, 10 h) : UNE seule règle pour retrouver un défunt, sur toutes les cases de recherche.
   Avant, chaque case avait la sienne : la liste toute faite du navigateur (bons Gravure, Médaillon, Urne, Keskastel,
   Nécro, crémas) ne retrouvait un nom que s'il était tapé dans l'ordre « NOM Prénom » et avec les accents ; le nom de
   naissance (« née MULLER ») n'était cherché nulle part sur l'accueil ; « d'Angelo » tapé « dangelo » ne sortait pas.
   Ici : sans accents ni majuscules, dans n'importe quel ordre, sur le nom d'usage ET le nom de naissance,
   « du », « de la », « van der », « d' » compris, mots collés ou séparés.
     PFNOM.norm(texte)        → « JEAN DU CARRE »
     PFNOM.ok(tapé, texte)    → vrai si chaque mot tapé se retrouve dans le texte (début d'un mot, ou morceau d'un nom collé)
     PFNOM.sansNee(texte)     → « DURAND NÉE EXEMPLE Marie » → « DURAND Marie » (contrôle : controle/noms.js)
     PFNOM.cle(texte)         → la clé du défunt, « DURAND MARIE »
     PFNOM.garde(fonction)    → la même fonction « texte → texte », qui retient ses réponses (pour les listes d'un an)
     PFNOM.beau(texte)        → « alix EXEMPLE » → « Alix EXEMPLE » : la majuscule oubliée au prénom, rien d'autre ne bouge
     PFNOM.lieu(texte)        → « chambre funéraire de X · X » → « chambre funéraire de X » : la ville déjà dans le nom du lieu n'est pas répétée
                                (pour l'écran, le papier et les mails ; dans les listes, « lieu · ville » reste : la Nécro s'en sert)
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
 /* 28/12/2026 : le nom de naissance écrit AU MILIEU (« DURAND NÉE EXEMPLE Marie », « Marie NÉE EXEMPLE DURAND »). Tout ce qui suit « née »
    était coupé : deux défuntes au même nom d'épouse devenaient le même dossier (« DURAND »), et en supprimer un annulait les deux.
    Seul le nom de naissance s'en va, le reste garde ses accents et ses majuscules :
      · nom déjà complet avant « née » (« Marie DURAND née EXEMPLE ») : tout ce qui suit s'en va, comme avant ;
      · sinon : ce qui est entre parenthèses, ou le mot qui suit « née » avec sa particule (« DE LA FONTAINE ») ;
      · il ne resterait qu'un prénom (« NÉE EXEMPLE Marie ») : elle porte son nom de naissance, « EXEMPLE Marie ». */
 var PART=/^(du|de|des|la|le|les|van|von|der|den|di|da|del|della|dos|el|al|ben|d'|d’)$/i;
 function haut(w){ return w.length>1&&w===w.toUpperCase()&&/[A-ZÀ-Ý]/.test(w); }
 function bas(w){ return !haut(w); }
 function sansNee(s){
   var t=String(s==null?"":s).normalize("NFC").replace(/\s+/g," ").trim().replace(/^(monsieur|madame|mademoiselle|mme\.?|mlle\.?|m\.)\s+/i,"").replace(/\s\(?n[ée]e?$/i,""),
       m=/(^|\s)(\(?)n[ée]e?\s*:?\s+(?=\S)/i.exec(t); if(!m) return t;
   var avant=t.slice(0,m.index).split(" ").filter(Boolean), suite=t.slice(m.index+m[0].length), f=m[2]?suite.indexOf(")"):-1,
       mots=(f<0?suite:suite.slice(f+1)).split(" ").filter(Boolean), vrais=avant.filter(function(w){ return !PART.test(w); }), nom=vrais.some(haut), i=0;
   if(f<0){ while(i<mots.length-1&&PART.test(mots[i])) i++; i++;
     if(nom&&mots.slice(i).some(bas)) while(i<mots.length&&haut(mots[i])) i++; }   // « DURAND NÉE MODÈLE EXEMPLE Marie » : son nom de naissance a deux mots
   var nee=f<0?mots.slice(0,i):[suite.slice(0,f).trim()], apres=mots.slice(i);
   if(vrais.length>1&&(nom?vrais.some(bas)||!apres.some(bas):!apres.some(haut))) return avant.join(" ");
   if(avant.length+apres.length<2&&(!avant.length||(!nom&&nee.some(haut)))) avant=avant.concat(nee);
   return avant.concat(apres).join(" "); }
 /* 21/12/2026 (audit, lot béton) : LA clé d'un défunt, la même sur toutes les pages qui relient Planning, Info de dossier,
    missions et Journal. « DUPONT Marie-Thérèse née MARTIN », « Marie Thérèse dupont », « Mme DUPONT Marie-Thérèse » → même clé.
    Sans accents, Œ = OE, tiret = espace, sans civilité, sans le nom de naissance (sansNee), mots triés.
    Nom vide → "" : deux lignes sans nom ne sont JAMAIS le même défunt (voir meme). */
 var CIV={M:1,MR:1,MME:1,MLLE:1,MONSIEUR:1,MADAME:1,MADEMOISELLE:1};
 /* 29/12/2026 : le Planning demande la même clé des milliers de fois à chaque dessin (100 missions : plus d'une seconde ; un an de missions : plus de 30). Une clé déjà calculée est gardée, le résultat ne change pas. */
 /* 30/12/2026 (un an de dossiers : l'accueil figé 5 secondes sur un ordinateur lent) : « garde » retient ce qu'une fonction « texte → texte » a déjà répondu.
    Une dizaine de fichiers ont leur propre clé : chacun garde la sienne, au mot près, elle n'est plus calculée qu'une fois par nom. */
 function garde(f){ var M=new Map(); return function(s){ var r=M.get(s); if(r===undefined){ r=f(s); if(M.size>=20000) M.clear(); M.set(s,r); } return r; }; }
 var cle=garde(clef);
 function clef(s){ var w=norm(sansNee(s)).split(" ").filter(function(x){ return x&&!CIV[x]; }), i=w.findIndex(function(x,j){ return j>1&&(x==="EPOUSE"||x==="EP"||x==="VEUVE"||x==="VVE"); });
   if(i>0) w=w.slice(0,i); return w.sort().join(" "); }
 function meme(a,b){ var x=cle(a); return !!x&&x===cle(b); }
 /* 29/12/2026 (fiche de mise en bière affichée au tableau) : un mot tout en minuscules prend sa majuscule, sauf les particules et « née », « épouse »… */
 var PETITS=/^(du|de|des|la|le|les|van|von|der|den|di|da|del|della|dos|el|al|ben|et|n[ée]e?|épouse|ep|ép|veuve|vve|dite?)\.?$/;
 function beau(s){ return String(s==null?"":s).split(/(\s+)/).map(function(w){ return !/\p{L}/u.test(w)||w!==w.toLowerCase()||PETITS.test(w.replace(/[()]/g,""))||/@/.test(w)?w
   :w.replace(/(^|[(\-'’])(\p{L})/gu,function(m,a,b){ return a+b.toUpperCase(); }); }).join(""); }
 /* la ville n'est retirée que si elle est déjà écrite en entier dans le nom du lieu, et pas comme nom de rue (« 3 rue de X, X » reste) */
 function lieu(s){ s=String(s==null?"":s).replace(/^(\s*)([Ee])glise\b/,function(_,b,e){ return b+(e==="E"?"É":"é")+"glise"; });   /* 29/12/2026 : « Eglise … » de l'Annuaire s'affiche avec son accent, la donnée ne change pas */
  var m=/^([\s\S]*\S)\s*(?:·|,)\s*([^·,\n]+)$/.exec(s); if(!m) return s; var l=" "+norm(m[1])+" ", c=norm(m[2]), i=c?l.lastIndexOf(" "+c+" "):-1;
   return i<0||/ (RUE|AVENUE|ROUTE|PLACE|BOULEVARD|CHEMIN|IMPASSE|ALLEE|FAUBOURG|PORTE)( (DE|DU|D|LA|L|DES|LE))*$/.test(l.slice(0,i))?s:m[1]; }
 window.PFNOM={beau:beau,lieu:lieu,norm:norm,ok:ok,mots:motsTapes,sansNee:sansNee,cle:cle,meme:meme,garde:garde};
})();
