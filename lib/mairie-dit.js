/* 29/12/2026 (l'agence : « pas une boîte mail… petit à petit, trouver des solutions », peu de mots) : la réponse d'une mairie, dite en une action.
   « La mairie demande le certificat de décès » → le papier est déjà joint, une personne relit et envoie (mairie.html).
   « La mairie a envoyé l'autorisation de fermeture » → « Reçu » se touche, rien n'est coché tout seul.
   Des règles, sans IA. Au moindre doute (un nom faux, une question, un papier à corriger, un mail coupé) : null, et la ligne montre les mots de la mairie, comme avant.
   29/12, avis réglementation (CGCT R. 2213-1-4, Code pénal 226-13) : le certificat de décès est préparé DÉCOCHÉ, et seulement pour la mairie qui en a besoin (certificat()).
   Fermé tant que l'équipe n'est pas informée (lib/mails-prives.js, même « J'ai compris » que les autres mails) : la réponse se lit alors comme avant. ?demo = ouvert.
   Rien de plus n'est lu : le début de la réponse, que l'accueil lisait déjà (lib/mairie-suivi.js). Rien n'en est gardé.
     PFMAIDIT.lire(texte, {pj: une pièce jointe, attendus: [ce qui est demandé à cette mairie]}) → {t:"demande", papiers} · {t:"recu", actes} · null
     PFMAIDIT.phrase(ce que lire a rendu) → « demande le certificat de décès »   · PFMAIDIT.parMail(papiers) → ceux qui peuvent partir par mail
   Contrôle : controle/mairie-dit.js. Demande lib/scan-lecture.js (PFLECTURE.demandes, .attendus). */
(function(){
 "use strict";
 if(window.PFMAIDIT) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 /* notre propre mail, repris sous la réponse, réclame lui aussi des papiers : on s'arrête avant */
 var CITE=/(?:^|\n)\s*(?:>|_{5,}|-{3,}|(?:De|From|Von|Envoyé|Sent)\s*:)|\bLe [^\n]{4,80}a écrit\s*:/i;
 var DEM=/\bmanqu|\bil (?:me |nous )?faut|\bil (?:me |nous )?faudrait|(?:pourriez|pouvez|pourrais|peux|voudriez)[ -](?:vous|tu)|merci de (?:bien vouloir )?(?:me |nous |m['’])?(?:l['’]|le |la |les )?(?:transmettre|envoyer|joindre|fournir|faire (?:parvenir|passer)|adresser|renvoyer|retourner)|\b(?:ai|avons|aurais|aurions) besoin|en attente d|n['’](?:ai|avons) pas (?:re[çc]u|eu)?|veuillez (?:me |nous |m['’])?(?:transmettre|envoyer|joindre|fournir|faire parvenir|adresser)|je n['’]ai pas|nous n['’]avons pas/i;
 var DON=/ci[ -]?joint|veuillez trouver|(?:vous )?trouverez|en pi[èe]ces? jointes?|\bvoici\b|je vous (?:envoie|transmets|adresse|fais parvenir)|nous vous (?:envoyons|transmettons|adressons)/i;
 var DOUTE=/erreur|erron|\bfaux\b|fausse|incorrect|corrig|rectifi|modifi|illisible|autre (?:d[ée]funt|personne|dossier)|pas (?:le bon|la bonne|besoin|n[ée]cessaire|conforme|valable|sign[ée]|dat[ée]|rempli|complet)|inutile|manque (?:rien|plus|pas)|pas possible|impossible|refus|annul|attention|sauf|\bmais\b/i;
 var LES={"Certificat de décès":"le certificat de décès","Certificat de crémation":"le certificat de crémation","Déclaration de décès":"la déclaration de décès","Déclaration de transport":"la déclaration de transport","Demande pour l'urne":"la demande pour l'urne","Pouvoir":"le pouvoir","Livret de famille":"le livret de famille","Attestation de présence":"l'attestation de présence","Pièce d'identité":"la pièce d'identité","Demande de fermeture du cercueil":"la demande de fermeture","Demande de crémation":"la demande de crémation","Demande d'inhumation":"la demande d'inhumation","Acte de décès":"l'acte de décès"};
 var ACTES=[["acte de décès",/\bactes? de d[ée]c[èe]s/i,"l'acte de décès"],["fermeture du cercueil",/(?:autorisation|permis)[^.\n]{0,40}fermeture/i,"l'autorisation de fermeture"],["crémation",/(?:autorisation|permis)[^.\n]{0,60}cr[ée]mation/i,"l'autorisation de crémation"],["inhumation",/(?:autorisation|permis)[^.\n]{0,60}inhum/i,"l'autorisation d'inhumation"]];
 var suite=function(L){ return L.length>1?L.slice(0,-1).join(", ")+" et "+L[L.length-1]:L[0]||""; };
 function lire(texte,o){ o=o||{}; var t=String(texte||"").replace(/\r\n?/g,"\n"), c=CITE.exec(t), coupe=!c&&t.length>=250&&o.debut; if(c) t=t.slice(0,c.index); if(!S(t)||DOUTE.test(t)||!window.PFLECTURE) return null;
   var P=t.split(/[.!?;]+(?=\s|$)|\n\s*\n/).map(S).filter(Boolean), D=P.filter(function(p){ return DEM.test(p); }), R=P.filter(function(p){ return DON.test(p); });
   if(D.length){ if(R.length) return null; var L=PFLECTURE.demandes(D.join("\n")); return L.length?{t:"demande",papiers:L}:null; }
   if(!R.length||!o.pj||coupe||/\?/.test(t)) return null; var r=R.join("\n"), A=ACTES.filter(function(a){ return a[1].test(r)&&(o.attendus||[]).indexOf(a[0])>=0; }).map(function(a){ return a[0]; }); return A.length?{t:"recu",actes:A}:null; }
 function phrase(d){ if(!d) return ""; if(d.t==="recu") return "a envoyé "+suite(d.actes.map(function(k){ return ACTES.filter(function(a){ return a[0]===k; })[0][2]; }));
   return "demande "+(d.papiers.length>2?d.papiers.length+" papiers":suite(d.papiers.map(function(p){ return LES[p]||p.toLowerCase(); }))); }
 /* le livret et la pièce d'identité ne se joignent jamais tout seuls (avis réglementaire du 27/12/2026) */
 function parMail(P,L){ return P.filter(function(p){ return p!=="Livret de famille"&&p!=="Pièce d'identité"&&!(L&&p==="Certificat de décès"&&certificat(L)!=="oui"); }); }
 /* le certificat de décès, selon ce qu'on a demandé à CETTE mairie : "oui" = elle en a besoin (acte, dépôt du corps, fermeture avant crémation) ·
    "cim" = mairie du cimetière : l'autorisation de fermeture à la place · "" = on ne sait pas, une personne choisit */
 function certificat(L){ L=L||[]; var a=function(k){ return L.indexOf(k)>=0; }; if(a("acte de décès")||a("acte international")||a("admission en chambre funéraire")||a("fermeture du cercueil")&&a("crémation")) return "oui";
   return a("inhumation")&&!a("fermeture du cercueil")&&!a("crémation")?"cim":""; }
 function ouvert(recu){ if(new URLSearchParams(location.search).has("demo")) return true; return !!window.PFPRIVE&&PFPRIVE.ouvert()&&Date.parse(recu)>=PFPRIVE.depuis(); }
 window.PFMAIDIT={certificat:certificat,ouvert:ouvert,lire:lire,phrase:phrase,parMail:parMail,LES:LES};
})();
