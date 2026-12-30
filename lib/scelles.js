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
   Ici, « commune de dépôt » = la commune où le cercueil est fermé (lieu de la mise en bière, sinon lieu de repos), « famille présente » = la case
   « Présence de la famille » de l'Info de dossier (mise en bière). Ce qu'on ne sait pas n'est jamais deviné :
   type inconnu = on propose ; inhumation dont on ne connaît pas les deux communes = on ne pousse pas, mais la demande
   reste toujours accessible derrière « Autre chose… » / « Autre demande » pour les cas particuliers.
   30/12/2026 : LA COMMUNE D'UN LIEU, une seule fois pour toute l'appli : les scellés (change-t-on de commune ?), la mairie à qui écrire, le laissez-passer.
   Le Habsterdick est à STIRING-WENDEL, pas à Forbach : site de la Ville (stiring-wendel.fr, « Numéros utiles » et « Services annexes » : chambre funéraire
   et cimetière de l'Est, allée de la Source), Base adresse nationale et carte IGN (57660). Avant : repos au Habsterdick puis inhumation à Forbach sans la famille
   = « pas de scellés », et la fermeture du cercueil se demandait à la mairie de Forbach.
   PFSCEL.commune(lieu, connue) → le nom de la commune, "" dès qu'on n'en est pas sûr : une mauvaise commune est pire que « pas su », on demande. connue = ce que l'Annuaire connaît en plus
   PFSCEL.cimetiere(texte, connue) → pareil pour la case « Cimetière » · PFSCEL.cleCommune(lieu), PFSCEL.cleCim(texte) → la même, écrite pour comparer (à défaut le texte lui-même)
   PFSCEL.lieu(f) → où le cercueil sera fermé, d'après l'Info de dossier : {ou, commune} · {quoi:"lieu"} on demande · {quoi:"hors"} hors de France · {quoi:"main"} cas à part
   Contrôle : node controle/scelles.js. Aucun nom de personne ici (dépôt public). */
(function(){
 "use strict";
 if(window.PFSCEL) return;
 var S=function(s){ return String(s==null?"":s).replace(/\s+/g," ").trim(); };
 var norm=function(s){ return String(s||"").replace(/œ/gi,"oe").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").replace(/\bST(E?)\b/g,"SAINT$1").trim(); };   /* « St-Avold » = « Saint-Avold » */
 /* nos trois chambres funéraires → leur commune */
 var REPOS={BEHREN:"Behren-lès-Forbach",FORBACH:"Forbach",HABSTERDICK:"Stiring-Wendel"};
 function communeRepos(r){ var k=norm(r).split(" ")[0]; return REPOS[k]||""; }
 /* les quartiers et villages qu'on écrit à la place de leur commune, vérifiés un par un sur la carte IGN (30/12/2026).
    Un nom porté par deux communes du secteur n'y est pas (Bellevue, Diefenbach, Holbach, Sainte-Fontaine) : rien n'est deviné. */
 var QUARTIERS={HABSTERDICK:"Stiring-Wendel","VERRERIE SOPHIE":"Stiring-Wendel",MARIENAU:"Forbach",WIESBERG:"Forbach",CREUTZBERG:"Forbach",PAX:"Forbach",GAUBIVING:"Folkling",CADENBRONN:"Nousseviller-Saint-Nabor",
  MERLEBACH:"Freyming-Merlebach",HOCHWALD:"Freyming-Merlebach","PETIT EBERSVILLER":"Macheren",WELFERDING:"Sarreguemines",NEUNKIRCH:"Sarreguemines",FOLPERSVILLER:"Sarreguemines",
  MARIENTHAL:"Barst",VALETTE:"Hoste",DIEDING:"Zetting","CITE DES CHENES":"Hombourg-Haut"};
 var L=null; function liste(){ var C=window.PFCIM?PFCIM.liste:[]; if(!L||L.n!==C.length){ L=C.concat(["Behren-lès-Forbach","Forbach","Stiring-Wendel"]).map(function(c){ return {c:c,k:norm(c)}; }); L.n=C.length; MEM={}; } return L; }
 /* un début de nom n'est complété que si aucune autre commune de France ne commence pareil. Dans la case du cimetière, où l'agence n'écrit que les siens, un seul début suffit
    (« Puttelange »), sauf Rémering et Lixing : une autre commune du secteur s'appelle ou commence ainsi */
 var COURT={STIRING:1,FREYMING:1,BENING:1,BERVILLER:1,DIFFEMBACH:1,WOELFLING:1}, DOUTE={REMERING:1,LIXING:1,"LIXING LES":1};
 function une(x,connue,cim){ x=S(x).replace(/^\d{5}\s+/,"").replace(/[\s).]+$/,""); var k=norm(x), T=liste(), c; if(!k) return ""; if(/^BEHREN( LES FORBACH)?$/.test(k)) return REPOS.BEHREN; if(QUARTIERS[k]) return QUARTIERS[k];
  c=T.filter(function(y){ return y.k===k; })[0]; if(c) return c.c; c=connue&&connue(x); if(c) return S(c.commune||c.c||x);
  if(cim?k.length<3||DOUTE[k]:!COURT[k]) return ""; c=T.filter(function(y,i){ return y.k.indexOf(k+" ")===0&&T.findIndex(function(z){ return z.k===y.k; })===i; }); return c.length===1?c[0].c:""; }
 var CIM=/^cimeti[èe]re( communal)?( de | d['’]| du )?/i, ETAB=/^(?:chambre (?:fun[ée]raire|mortuaire)|salon fun[ée]raire|fun[ée]rarium|morgue|h[ôo]pital|centre hospitalier|clinique|ehpad)(?![a-zà-ÿ-])( municipale?| communale?)?( de | d['’]| du )?/i;
 var RUE=/(^|[^a-zà-ÿ])(rue|route|avenue|av|boulevard|bd|place|impasse|chemin|all[ée]e|quai|square|cit[ée]|r[ée]sidence|lotissement)(?![a-zà-ÿ])/i, MEM={};
 function commune(l,connue){ var t=S(l); if(!t) return ""; liste(); if(!connue&&MEM[t]!==undefined) return MEM[t]; var r=chercher(t,connue); if(!connue) MEM[t]=r; return r; }
 function chercher(t,connue){ var c=window.PFAVANT&&PFAVANT.chambre(t), cim=CIM.test(t), s=S(t.replace(CIM,"").replace(ETAB,"")), T=[s], m, k; if(c) return REPOS[norm(c)];
  if((m=/^(.+?)\s+[—–-]\s+/.exec(s))) T.push(m[1]);                                              /* « Forbach — Pax » */
  if((m=/.*[,·(]\s*(.+)$/.exec(s))) T.push(m[1]);                                                 /* « …, 57600 Forbach », « … (Forbach) » */
  if(!RUE.test(s)&&(m=/^.+ (?:de |d['’]|à )(.+)$/i.exec(s))) T.push(m[1]);                       /* « l'église de Forbach », jamais « rue de Forbach » */
  for(var i=0;i<T.length;i++){ if(!cim&&/^l['’]h[ôo]pital$/.test(S(T[i]))) continue; c=une(T[i],connue,cim); if(c) return c; }   /* « de l'hôpital » n'est pas la commune de L'Hôpital */
  k=norm(s)+" "; if(/^BEHREN /.test(k)) return REPOS.BEHREN; c=liste().filter(function(y){ return y.k!=="L HOPITAL"&&k.indexOf(y.k+" ")===0; }).sort(function(a,b){ return b.k.length-a.k.length; })[0]; if(c) return c.c;   /* « Forbach Pax » */
  if(!cim&&ETAB.test(t)){ if((m=/,\s*([A-ZÀ-ÖØ-ÞŒ][^,\d(]*)$/.exec(t))) return S(m[1]);         /* « Chambre mortuaire de Hautepierre (HUS), Strasbourg » : l'Annuaire écrit le lieu, puis sa commune */
   if(/^(chambre fun[ée]raire|salon fun[ée]raire|fun[ée]rarium|morgue) (de |d['’])/i.test(t)&&/^(?!l[ae]s? |l['’])[^,\d(·]+$/i.test(s)) return s; }
  return ""; }
 /* la case « Cimetière » : « Habsterdick », « Cimetière de l'Est, Stiring-Wendel » → la commune, celle dont la mairie autorise l'inhumation */
 function cimetiere(c,connue){ c=S(c); return c?commune(CIM.test(c)?c:"Cimetière "+c,connue):""; }
 function cleCommune(c){ return norm(commune(c)||S(c).replace(CIM,"").replace(ETAB,"")); }
 function cleCim(c){ return norm(cimetiere(c)||S(c).replace(CIM,"")); }
 /* où le cercueil sera fermé : le lieu de mise en bière noté, sinon l'arrivée du transfert, sinon là où la personne repose (lib/avant-meb.js) */
 var LM=/(?:^|\n| · )\s*Lieu de mise en bi[eè]re\s*:\s*([^\n·]+)/i, SAR=/sarrebr|saarbr/i;
 function endroit(f){ var n=String(f.Notes||""), v=window.PFAVANT?PFAVANT.lire({notes:n,repos:f.Repos,plan:f.plan}):{etat:"repos"}, l=(LM.exec(n)||[])[1], ou=S(l)||(v.etat==="oui"?v.a:v.etat==="non"?S(f.Repos):""); if(SAR.test(ou)) return {quoi:"hors"}; if(/domicile|propri[ée]t[ée]/i.test(ou)) return {quoi:"main"};
  if(S(l)&&v.etat==="oui"&&v.a&&!PFAVANT.meme(v.a,l)) return {quoi:"lieu"};   /* deux lieux différents notés : on demande */
  return ou?{ou:ou,commune:commune(ou)}:{quoi:"lieu"}; }
 function lieu(f){ return /D[ée]part du d[ée]lai\s*:\s*(procureur|[ée]tranger)/i.test(String(f.Notes||""))?{quoi:"main"}:endroit(f); }
 /* Crémation, Inhumation ou "" (pas encore connu). Ce qui est écrit dans l'Info de dossier passe avant le reste. */
 function type(x){ var t=String(x||"").trim().toLowerCase(); return /cr[ée]m/.test(t)?"Crémation":/inhum/.test(t)?"Inhumation":""; }
 /* o = {type, repos, notes (lieu de repos et Notes de l'Info de dossier), plan (lieu de la mise en bière au Planning), cim (cimetière), pf ("Oui"/"Non"/"" : famille présente à la mise en bière)}
    → {utile:true|false, pourquoi:"…"} */
 function utile(o){ o=o||{}; var t=type(o.type);
   if(t==="Crémation") return {utile:true,pourquoi:"Crémation : scellés obligatoires (CGCT L. 2213-14)."};
   if(t!=="Inhumation") return {utile:true,pourquoi:"Type d'obsèques pas encore connu : la demande reste proposée."};
   var a=o.notes===undefined?communeRepos(o.repos):endroit({Notes:o.notes,Repos:o.repos,plan:o.plan}).commune||"", b=cleCim(o.cim);
   if(!a||!b) return {utile:false,pourquoi:"Inhumation : pas de scellés, sauf transport hors commune sans la famille."};
   if(cleCommune(a)===b) return {utile:false,pourquoi:"Inhumation dans la commune : pas de scellés (CGCT L. 2213-14)."};
   if(String(o.pf||"")==="Oui") return {utile:false,pourquoi:"Transport hors commune, famille présente : l'agence ferme et scelle, sans la police (CGCT L. 2213-14)."};
   return {utile:true,pourquoi:"Transport hors commune"+(o.pf==="Non"?" sans la famille":", présence de la famille pas notée")+" : scellés par la police (CGCT L. 2213-14)."}; }
 window.PFSCEL={utile:utile,type:type,norm:norm,commune:commune,cimetiere:cimetiere,lieu:lieu,communeRepos:communeRepos,cleCommune:cleCommune,cleCim:cleCim};
})();
