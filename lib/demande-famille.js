/* lib/demande-famille.js — 27/12/2026 (l'agence : « les familles d'abord », « toujours un clic »), EN ESSAI :
   une famille écrit à contact@ → sa demande est reconnue, la réponse est écrite, la bonne pièce est jointe. Une personne relit et touche « Envoyer ».
   Des règles fixes, aucune IA, aucun service extérieur. L'écran et l'envoi sont dans lib/mails-dossier.js.

   LA RÈGLE : au moindre doute, rien de tout prêt, le mail se lit normalement.
     · chaque question du mail doit être comprise, et parler de la même chose ; un mail long ou qui annonce un changement n'est pas préparé ;
     · une plainte, une relance, un litige, un souci d'argent = « délicat » : aucune phrase toute prête, même à la demande ;
     · jamais une date proposée (seulement celle que la famille a déjà reçue par écrit), jamais dit où est l'urne.
   LA PIÈCE (avis réglementaire du 27/12/2026, à valider) :
     · jointe seulement si le mail vient, à la lettre près, de l'adresse notée au dossier. Sinon on appelle le numéro du DOSSIER, jamais celui du mail ;
     · cherchée dans son dossier OneDrive, puis dans les mails déjà partis à cette même adresse pour ce même défunt ;
     · deux pièces possibles : on demande laquelle. Aucune : on le dit, et on l'ajoute à la main (les factures sont dans AVA, que l'appli ne lit pas) ;
     · jamais jointes : pièce d'identité, livret de famille, RIB, certificat de décès du médecin.
     PFDEMANDE.lire(texte, objet, {pj, image}) → {k, papiers, quoi, jour}   k = papier · heure · urne · nouvelles · photo · recu · accord · merci · jamais · delicat · "" (pas sûr)
     PFDEMANDE.texte(dem, x) · .titre(dem) · .suite(dem) · .dejaDit(lignes du Journal) · .correspond(papier, titre) · await .chercher(papier, a) */
(function(){
 "use strict";
 if(window.PFDEMANDE) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var norm=function(s){ return " "+String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9?]+/g," ").replace(/\?/g," ? ").replace(/\s+/g," ").trim()+" "; };

 /* ---------- ce que la personne a écrit elle-même ---------- */
 function sien(t){ var L=String(t||"").replace(/\r/g,"").split("\n"), R=[];
  for(var i=0;i<L.length;i++){ var l=L[i].trim(); if(/^(-{4,}|_{4,}|De\s*:|From\s*:|Von\s*:)/i.test(l)||/^(Le|On|Am)\s.{4,160}(a écrit|wrote|schrieb)\s*:?$/i.test(l)||(/^(Le|On)\s.{4,120}$/i.test(l)&&/^.{0,120}(a écrit|wrote)\s*:?$/i.test((L[i+1]||"").trim()))) break;
   if(/^>/.test(l)||/^(Envoyé (de|depuis|à partir)|Sent from|Obtenir Outlook|Télécharger Outlook|Sans virus|Provenance\s*:)/i.test(l)) continue; R.push(l); }
  return R.join("\n").trim(); }
 /* une phrase coupée au milieu par un retour à la ligne est recollée */
 function phrases(t){ return t.replace(/\n(?=[a-zà-ÿ])/g," ").replace(/([.!?…])(?=\s|$)/g,"$1\n").split("\n").map(norm).filter(function(x){ return x.trim().length>1; }); }
 /* politesses : elles ressemblent à une demande sans en être une */
 var POLI=/ (merci|remercie|remercions|remerciant)( beaucoup| bien| infiniment)?( d avance| par avance| de votre| pour votre| pour vos| de vos| pour tout| pour le| pour la)?( retour| reponse| aide| comprehension| gentillesse| temps)?|(dans l |en l )?attente de (votre|vos) (retour|reponse)s?|(pas de|sans|aucun) (probleme|souci|erreur)s?|n hesitez pas[^?]*|si (besoin|necessaire)|veuillez (agreer|recevoir|croire|accepter)[^?]*|(je|nous) (reste|restons) a votre disposition[^?]*/g;

 var DELICAT=/ (toujours (pas|rien|aucune?|en attente)|attends? toujours|attendons toujours|pas (eu |recu |encore recu |encore eu )?(de |d |votre |une |la moindre )?(reponse|nouvelles?|retour|information)|sans (reponse|nouvelles?|retour)|relance|encore une fois|a plusieurs reprises|plusieurs (appels|mails|messages)|inadmissible|inacceptable|scandal\w*|honte\w*|decus?|decues?|deception|mecontent\w*|pas contente?s?|insatisf\w*|reclamation|plainte|avocate?|tribunal|huissier|police|gendarme\w*|juge|justice|litige|conteste\w*|desaccord|conflit|rembours\w*|erreurs?|trompee?s?|fautes?|problemes?|soucis?|abimee?s?|cassee?s?|retard|pas (normal|correct|conforme|propre|serieux)\w*|ne (comprends?|comprenons) pas|surprise?s?|etonne\w*|choque\w*|en colere|trop cher|plusieurs fois|echeancier|echelonn\w*|delai de paiement|difficultes?|ne (peux|pouvons|peut) pas (payer|regler)|suicide|autopsie|heritiers?|mise en demeure) /;
 var AUTRE=/ (par ailleurs|au fait|d autre part|changements?|a change|ont change|nouvelle adresse|demenag\w*|corriger|corrigez|correction|rectifi\w*|modifi\w*|annul\w*|reporter?|plutot) /;
 var DEMANDE=/ (\?|pouvez|pourriez|peux tu|pourrais|pourrait|puis je|peut on|pouvons nous|serait il|est il|est ce|merci de|merci d|je voudrais|je souhaite\w*|nous souhait\w*|j aimerais|nous aimerions|nous voudrions|besoin|j attends|nous attendons|quand|combien|comment|il (me|nous|lui) (faut|faudrait|manque)|envoyez|renvoyez|transmettez|adressez|veuillez (?!trouver)[a-z]+|dites|dire si|demande) /;
 var ENVOI=/ (envoy\w*|renvoy\w*|transmett\w*|transmission|parvenir|adresser|recevoir|avoir|obtenir|besoin|copies?|duplicatas?|fournir|remettre|joindre|il (me|nous) (faut|faudrait|manque)|demande) /;
 var INVERSE=/ (dois|devons|devrais|faut il|puis|peut on|pouvons|pourrais|peux|est ce que (je|nous|j)|je vais|nous allons|je vous|nous vous) .*(envo\w*|transm\w*|parvenir|remett\w*|remis|apport\w*|depos\w*)| pas (besoin|encore besoin)| inutile | (recu|recue|regle|reglee|paye|payee) (la|le|votre|une|cette) /;

 var PAPIERS=[["Facture acquittée",/ (factures? (acquitt\w*|payees?|regl\w*)|(justificatifs?|recus?|attestations?|preuves?) (de |du |d )?(mon |notre |votre |son )?(paiement|reglement)s?) /],["Facture",/ factures? /],["Acte de décès",/ actes? de deces /],["Certificat de crémation",/ (certificat|attestation)s? de (la )?cremation /],["Devis",/ devis /]];
 var JAMAIS=/ (rib|iban|releves? d identite bancaire|coordonnees bancaires|numero de compte|livrets? de famille|pieces? d identite|cartes? d identite|cni|passeport|certificats? (de|du) (deces|medecin)|certificat medical|compte rendu|dossier medical) /;
 var VAGUE=/ (papiers?|documents?|attestations?|justificatifs?|certificats?) /;
 var OBS=/ (ceremonie|cremation|enterrement|inhumation|obseques|mise en biere|mise en terre|messe|celebration) /, HEURE=/ (quelle heure|quel jour|quelle date|l heure|heures?|horaires?|quand|ou a lieu|ou aura lieu|la date) /;
 var URNE=/ (urnes?|cendres) /, URNE2=/ (recuper\w*|chercher|prendre|remise|retirer|disponible|prete|quand|rendez vous|deposer|dispers\w*|columbarium|venir|passer) /, JOURS=/ (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|\d{1,2} (janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)) /;
 var TRAV=/ (gravures?|graver|medaillons?|plaques?|monument|pierre tombale|lettres) /, TRAV2=/ (quand|nouvelles?|avance\w*|en est|en sont|en etes|delais?|prete?s?|terminee?s?|posee?s?|poser|pose|finie?s?|faite?s?) /;
 var QUALITE=/ (convient|conviennent|qualite|assez (nette|grande|claire)|ca va|c est bon|est bonne|bien recue?s?|bonne reception|suffit|suffisante?) /;

 function lire(t,objet,o){ o=o||{}; var corps=sien(t), re=/^\s*((re|aw)\s*:)/i.test(objet||""), ob=re?" ":norm(String(objet||"").replace(/^\s*((tr|fw|fwd)\s*:\s*)+/i,"")), tout=norm(corps).replace(POLI," "), rien={k:"",papiers:[]};
  tout=" "+tout.trim()+" "; if(DELICAT.test(tout)||DELICAT.test(ob)) return {k:"delicat",papiers:[]};
  if(corps.length>900||AUTRE.test(tout)) return rien;
  var P=[], K={}, nd=0, flou=false, quoi="", jour=false;
  phrases(corps).forEach(function(p0){ var p=" "+p0.replace(POLI," ").replace(/\s+/g," ").trim()+" ", q=/ \? /.test(p0)||DEMANDE.test(/ merci (de|d) (?!avance|votre|vos)/.test(p0)?p0:p); if(!q) return; nd++;
   var k=genre(p,p0); if(!k&&!/ (facture|devis|acte|certificat|urne|cendres|gravure|medaillon|plaque|ceremonie|cremation) /.test(p)&&ob.trim()) k=genre(" "+p.trim()+" "+ob.trim()+" ",p0);
   if(!k){ flou=true; return; } K[k]=1; });
  function genre(p,p0){ if(JAMAIS.test(p)) return "jamais";
   if(ENVOI.test(p)||/ merci (de|d) (m |me |nous )/.test(p0)){ if(INVERSE.test(p)) return ""; var L=[], r=p; PAPIERS.forEach(function(x){ if(x[1].test(r)&&!(x[0]==="Facture"&&L.length&&!/ et (de )?(la|une|l) facture /.test(r))){ L.push(x[0]); r=r.replace(new RegExp(x[1].source,"g")," "); } });
    if(L.length){ if(VAGUE.test(r)&&/ (autres?|les|tous les|des) (papiers|documents|attestations|certificats) /.test(r)) return ""; L.forEach(function(x){ if(P.indexOf(x)<0) P.push(x); }); return "papier"; }
    if(VAGUE.test(r)&&!URNE.test(r)&&!TRAV.test(r)) return "papier"; }
   if(URNE.test(p)) return URNE2.test(p)?(jour=jour||JOURS.test(p),"urne"):"";
   if(TRAV.test(p)) return TRAV2.test(p)?(quoi=quoi||/ (gravures?|graver|lettres) /.test(p)&&"la gravure"||/ medaillons? /.test(p)&&"le médaillon"||/ plaques? /.test(p)&&"la plaque"||"le monument","nouvelles"):"";
   if(OBS.test(p)&&HEURE.test(p)&&!/ (arriver|venir|etre la|presents?|entrer|musiques?|fleurs?) /.test(p)) return "heure";
   if(o.image&&QUALITE.test(p)) return "photo"; if(o.pj&&/ (bien recue?s?|bonne reception) /.test(p)) return "recu"; return ""; }
  var L=Object.keys(K); if(flou||L.length>1) return rien; if(L.length) return {k:L[0],papiers:P,quoi:quoi,jour:jour};
  /* aucune question */
  var dit=tout.trim()?tout+ob:ob, plein=norm(corps);
  if(o.image&&/ (photos?|portrait|image) /.test(dit+plein)||o.image&&!corps) return {k:"photo",papiers:[]};
  if(/ (bon pour accord|(notre|mon) accord|devis (signe|accepte|valide)\w*|j accepte|je valide|nous validons|nous acceptons) /.test(dit)) return {k:"accord",papiers:[]};
  if(o.pj&&(!corps||/ (ci joints?|ci jointe?s?|pieces? jointes?|voici|trouver\w*|je vous (envoie|transmets|adresse|joins)|nous vous (envoyons|transmettons|adressons|joignons)|en pj|comme (convenu|demande)) /.test(plein))) return {k:"recu",papiers:[]};
  if(!o.pj&&corps.length<700&&/ (merci|remerci\w*|reconnaissan\w*|gratitude) /.test(plein)&&!/ (je vous|nous vous) (appelle|rappelle|envoie|transmets|envoyons|rappelons)|passerai|passerons|je passe|nous passons|reviens|reviendrai|demain| choisi/.test(plein)) return {k:"merci",papiers:[]};
  return rien; }

 var dit=function(p){ return window.PFPAPIERS?PFPAPIERS.dit(p):p; }, liste=function(L){ return L.length<2?L.join(""):L.slice(0,-1).join(", ")+" et "+L[L.length-1]; };
 /* « Demande : la facture », en haut de la réponse préparée */
 function titre(d){ return d.k==="papier"?d.papiers.length?liste(d.papiers.map(dit)):"un papier":{heure:"le jour et l'heure",urne:"l'urne",nouvelles:"des nouvelles pour "+d.quoi,photo:"photo reçue",recu:"papier reçu",accord:"accord reçu",merci:"un merci"}[d.k]||""; }
 /* la réponse ne règle pas tout : le mail reste à suivre */
 function suite(d){ return d.k==="nouvelles"||d.k==="urne"&&d.jour; }
 /* x = {salut (déjà vérifié), qui, papiers (vraiment joints), autre (ce n'est pas la personne du dossier), code, heures} */
 function texte(d,x){ var qui=x.qui||"votre proche", de=/^[aeiouyhéèêàâôîû]/i.test(qui)?"d'":"de ", c="";
  if(d.k==="papier"&&x.autre) c=d.papiers.length===1&&d.papiers[0]==="Acte de décès"?"L'acte de décès se demande gratuitement à la mairie du lieu du décès, ou sur le site officiel :\nhttps://www.service-public.gouv.fr/particuliers/vosdroits/F1444":"Pour protéger la famille, nous envoyons "+(d.papiers.length>1?"ces documents":"ce document")+" seulement à la personne qui a organisé les obsèques.\n\nElle peut nous le demander, ou nous écrire qu'elle est d'accord pour que nous vous l'envoyions.";
  else if(d.k==="papier"){ var L=x.papiers||[]; c="Vous trouverez ci-joint "+(liste(L.map(dit))||"…")+" pour "+qui+", comme demandé."+(x.code?"\n\nLe document s'ouvre avec un mot de passe. Nous vous le donnons par téléphone.":""); }
  else if(d.k==="heure") c="Voici ce qui est prévu pour "+qui+" :\n"+x.heures;
  else if(d.k==="urne") c=d.jour?"Merci pour votre mail. Nous avons bien noté votre souhait pour l'urne "+de+qui+". Nous regardons ce qui est possible et nous revenons vers vous pour vous le confirmer.":"Merci pour votre mail. Pour l'urne "+de+qui+", dites-nous simplement ce que vous souhaitez, et le jour qui vous arrangerait.\n\nPrenez le temps qu'il vous faut : nous organisons la suite avec vous.";
  else if(d.k==="nouvelles") c="Merci pour votre mail. Nous nous renseignons pour "+d.quoi+" et nous revenons vers vous.";
  else if(d.k==="photo") c="Nous avons bien reçu la photo, merci beaucoup. S'il nous en faut une autre, nous vous le dirons.";
  else if(d.k==="recu") c="Nous avons bien reçu votre mail et sa pièce jointe, merci beaucoup.";
  else if(d.k==="accord") c="Nous avons bien reçu votre accord, merci. Nous nous en occupons.";
  else if(d.k==="merci") c="Merci beaucoup pour votre message, il nous touche. Nous le transmettons à toute l'équipe.";
  return "Bonjour"+(x.salut?" "+x.salut:"")+",\n\n"+c+"\n\nPrenez soin de vous."; }

 /* la famille a-t-elle déjà ces dates par écrit ? (récap parti, et aucune heure changée depuis) — mêmes traces que lib/prevenir-familles.js */
 function dejaDit(J){ var tps=function(re){ return (J||[]).reduce(function(n,f){ return re.test(S(f.Libelle))&&!/annul/i.test(S(f.Etat))?Math.max(n,Date.parse(f.Quand)||0):n; },0); }, r=tps(/^Récap envoyé à la famille$/); if(r) r=Math.max(r,tps(/^(Mail|Lettre) à la famille : heure changée$/)); return r>0&&r>=tps(/^(Heure|Lieu) changée?/); }

 /* ---------- la pièce ---------- */
 function correspond(p,t){ var n=norm(String(t||"").replace(/\.[^.]+$/,"").replace(/_/g," ")), acq=/ (acquitt\w*|payee|reglee|justificatifs? (de |du )?(paiement|reglement)|recu (de |du )?(paiement|reglement)) /.test(n);
  if(p==="Facture acquittée") return acq; if(p==="Facture") return !acq&&/ factures? /.test(n)&&!/ (pro forma|fournisseur) /.test(n); if(p==="Devis") return / devis /.test(n);
  return n.indexOf(norm(p))>=0; }
 var LISIBLE=/\.(pdf|jpe?g|png|webp)$/i;
 /* à montrer quand la demande est vague : ce que son dossier contient, sans ce qui ne part jamais */
 function montrables(L){ return L.filter(function(f){ return (f.demo||LISIBLE.test(f.nomF||""))&&!JAMAIS.test(norm(f.t))&&!/ (pouvoir|proces verbal|laissez passer|info de dossier|fiche de mission|bon |commande|note|photo) /.test(norm(f.t)); }); }
 /* a = {dossier: async () → les fichiers de son dossier, envoyes: async () → les pièces déjà parties à cette adresse pour ce défunt} → les pièces possibles, la plus récente d'abord */
 async function chercher(p,a){ var L=(await a.dossier()).filter(function(f){ return (f.demo||LISIBLE.test(f.nomF||""))&&correspond(p,f.t); }); if(L.length) return L;
  var v={}; return (await a.envoyes()).filter(function(f){ var k=S(f.nomF).toLowerCase()+"|"+f.taille; if(!LISIBLE.test(f.nomF||"")||v[k]||!(correspond(p,f.nomF)||f.seule&&correspond(p,f.objet))) return false; v[k]=1; return true; }).map(function(f){ return Object.assign({},f,{t:p}); }); }

 /* qui écrit ? « connu » = l'adresse notée au dossier, « autre » = une adresse personnelle inconnue, « » = pas une famille.
    Les mairies ont les leurs (lib/demande-mairie.js) ; crématoriums et graveurs s'inscriront à côté, avec les mêmes fonctions, sans toucher à l'écran. */
 function pour(a,x,perso){ return a&&S(x.mail).toLowerCase()===a?"connu":perso(a)?"autre":""; }

 window.PFDEMANDE={outils:{norm:norm,phrases:phrases,POLI:POLI,liste:liste},pour:pour,lire:lire,sien:sien,texte:texte,titre:titre,suite:suite,dejaDit:dejaDit,correspond:correspond,montrables:montrables,chercher:chercher};
 (window.PFDEMANDES=window.PFDEMANDES||[]).push(window.PFDEMANDE);
})();
