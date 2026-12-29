/* 29/12/2026 (l'agence : « mettre si c'est la fille, si c'est l'époux ») : le lien de la personne qui a le pouvoir avec le défunt.
   Il se range avec son nom, dans la case « Famille » qui existait déjà : « Mme Claire EXEMPLE, fille ». Aucune nouvelle donnée ailleurs.
   Facultatif, dit par la personne elle-même : jamais deviné, jamais réclamé (avis réglementation, 29/12).
   Il se lit à l'écran et sur les bons qui le demandent. JAMAIS sur une fiche de mission, au Planning, dans un mail ni dans les statistiques : là, PFLIEN.nom(…).
     PFLIEN.couper("Mme Claire EXEMPLE, fille") → {nom, lien} · joindre(nom, lien) → la case · nom(case) → sans le lien
     choix(nom) → {deux:[…], autres:[…]} accordés avec Mme ou M. · accorder(lien, nom) → « fille » devient « fils » si Mme devient M. · ecrit(lien) → le papier à demander */
(function(){
 var S=function(x){ return String(x==null?"":x).trim(); };
 /* [avec Mme, avec M., sans civilité] */
 var DEUX=[["épouse","époux","conjoint"],["fille","fils","enfant"]];
 var AUTRES=[["partenaire de PACS"],["concubine","concubin","concubin"],["mère","père","père ou mère"],["sœur","frère","frère ou sœur"],["petite-fille","petit-fils","petit-enfant"],["autre famille"],
  ["amie","ami","ami ou proche"],["personne désignée par le défunt"],["mandataire de la famille"],["ancienne tutrice","ancien tuteur","ancien tuteur"],["établissement"],["commune"],["association"]];
 function civ(n){ return /^(mme|madame|mlle|mademoiselle)\b/i.test(S(n))?0:/^(mr|m|monsieur)\b/i.test(S(n))?1:2; }
 function mot(L,c){ return L.length>1?L[c]:L[0]; }
 function propre(l){ l=S(l).replace(/[,;()\d]+/g," ").replace(/\s+/g," ").replace(/^\s*(son|sa)\s+/i,"").trim().slice(0,40).trim(); return l.replace(/^\p{Lu}(?=\p{Ll}|$)/u,function(x){ return x.toLowerCase(); }); }
 /* un lien commence par une minuscule ; « Mme A, M. B », « , 3 rue… » ou deux personnes ne sont pas des liens */
 function estLien(l){ return /^\p{Ll}[^,;()\d]{1,43}$/u.test(l)&&!/(^|\s)(m\.|mr|mme|mlle|monsieur|madame)(\s|$)/i.test(l)&&!/^(née?|veuve|vve|ép\.?|dite?)\s/i.test(l); }
 function couper(t){ var s=S(t), m=s.match(/^([^,()]+?)\s*,\s*([^,()]+)$/)||s.match(/^([^,()]+?)\s*\(([^()]+)\)$/); if(m&&estLien(S(m[2]))) return {nom:S(m[1]),lien:propre(m[2])}; return {nom:s,lien:""}; }
 function possible(n){ n=S(n); return n.length>1&&!/[,()]/.test(n); }
 function joindre(n,l){ l=propre(l); return l&&possible(n)?S(n)+", "+l:String(n==null?"":n); }
 function choix(n){ var c=civ(n), f=function(L){ return mot(L,c); }; return {deux:DEUX.map(f),autres:AUTRES.map(f)}; }
 function accorder(l,n){ var c=civ(n); if(c===2) return l; var L=DEUX.concat(AUTRES).filter(function(x){ return x.length>1&&x.slice(0,2).indexOf(l)>=0; })[0]; return L?L[c]:l; }
 function ecrit(l){ return l==="personne désignée par le défunt"?"Demander l'écrit du défunt":l==="mandataire de la famille"?"Demander le pouvoir écrit":""; }
 window.PFLIEN={couper:couper,joindre:joindre,nom:function(t){ return couper(t).nom; },possible:possible,choix:choix,accorder:accorder,ecrit:ecrit};
})();
