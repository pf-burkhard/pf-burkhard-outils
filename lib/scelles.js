/* 16/12/2026 (retour de l'agence : « il n'y a pas besoin de faire des scellés de police quand c'est une inhumation »).
   Une seule règle, partagée par la page du défunt (dossier.html) et « Écrire à la mairie » (mairie.html) :
   la demande de scellés n'est PROPOSÉE que lorsqu'elle sert.

   Source officielle : CGCT, article L. 2213-14 (en vigueur depuis le 18/02/2015, vérifié sur legifrance.gouv.fr le 16/12/2026)
   et article R. 2213-45 (fermeture et scellement du cercueil) ; guide juridique DGCL 2026 de la législation funéraire :
   - crémation : fermeture et scellement TOUJOURS en présence du fonctionnaire de police (police d'État)
     ou du garde champêtre / agent de police municipale, qu'il y ait transport ou non, famille ou non ;
   - corps transporté hors de la commune de décès ou de dépôt : l'opérateur funéraire ferme et scelle en présence
     d'un membre de la famille ; à défaut seulement, en présence du fonctionnaire ;
   - inhumation dans la commune : pas de surveillance, donc pas de scellés à demander.
   Ici, « commune de dépôt » = la commune du lieu de repos (chambre / salon funéraire), « famille présente » = la case
   « Présence de la famille » de l'Info de dossier (mise en bière). Ce qu'on ne sait pas n'est jamais deviné :
   type inconnu = on propose ; inhumation dont on ne connaît pas les deux communes = on ne pousse pas, mais la demande
   reste toujours accessible derrière « Autre chose… » / « Autre demande » pour les cas particuliers.
   Aucun nom de personne ici (dépôt public). */
(function(){
 "use strict";
 if(window.PFSCEL) return;
 var norm=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 /* lieu de repos de l'Info de dossier → commune (Habsterdick est un quartier de Forbach) */
 var REPOS={BEHREN:"Behren-lès-Forbach",FORBACH:"Forbach",HABSTERDICK:"Forbach"};
 function communeRepos(r){ var k=norm(r).split(" ")[0]; return REPOS[k]||""; }
 /* « Cimetière de Behren-lès-Forbach », « Behren », « cimetière communal de Forbach » → la commune, écrite pour comparer */
 function cleCommune(c){ var t=norm(c).replace(/^CIMETIERE( COMMUNAL)?( DE| D| DU)? /,"").replace(/^SALON FUNERAIRE( DE| D)? /,"").replace(/^CHAMBRE FUNERAIRE( DE| D)? /,"");
   if(/^BEHREN/.test(t)) return "BEHREN LES FORBACH"; if(/^HABSTERDICK/.test(t)) return "FORBACH"; return t; }
 /* Crémation, Inhumation ou "" (pas encore connu). Ce qui est écrit dans l'Info de dossier passe avant le reste. */
 function type(x){ var t=String(x||"").trim().toLowerCase(); return /cr[ée]m/.test(t)?"Crémation":/inhum/.test(t)?"Inhumation":""; }
 /* o = {type, repos (lieu de repos de l'Info de dossier), cim (cimetière), pf ("Oui"/"Non"/"" : famille présente à la mise en bière)}
    → {utile:true|false, pourquoi:"…"} */
 function utile(o){ o=o||{}; var t=type(o.type);
   if(t==="Crémation") return {utile:true,pourquoi:"Crémation : scellés obligatoires (CGCT L. 2213-14)."};
   if(t!=="Inhumation") return {utile:true,pourquoi:"Type d'obsèques pas encore connu : la demande reste proposée."};
   var a=communeRepos(o.repos), b=cleCommune(o.cim);
   if(!a||!b) return {utile:false,pourquoi:"Inhumation : pas de scellés, sauf transport hors commune sans la famille."};
   if(cleCommune(a)===b) return {utile:false,pourquoi:"Inhumation dans la commune : pas de scellés (CGCT L. 2213-14)."};
   if(String(o.pf||"")==="Oui") return {utile:false,pourquoi:"Transport hors commune, famille présente : l'agence ferme et scelle, sans la police (CGCT L. 2213-14)."};
   return {utile:true,pourquoi:"Transport hors commune"+(o.pf==="Non"?" sans la famille":", présence de la famille pas notée")+" : scellés par la police (CGCT L. 2213-14)."}; }
 window.PFSCEL={utile:utile,type:type,communeRepos:communeRepos,cleCommune:cleCommune};
})();
