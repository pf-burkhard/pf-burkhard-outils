/* lib/demande-mairie.js — 27/12/2026, EN ESSAI, la suite de lib/demande-famille.js : une mairie réclame un papier à contact@
   → sa demande est reconnue, la réponse est écrite, le papier est joint. Une personne relit et touche « Envoyer ». L'écran et l'envoi sont dans lib/mails-dossier.js.
   Relevé dans contact@ en décembre 2026 : plus d'une demande par jour ouvré, et plus de la moitié pour un papier oublié.

   LA RÈGLE : au moindre doute, rien de tout prêt. Une erreur à corriger, une relance, un formulaire à remplir, une question (profession, heure…),
     plusieurs défunts : le mail se lit normalement.
   LE PAPIER (avis réglementaire du 27/12/2026, à valider : CGCT R. 2213-1-4, guide du ministère de mars 2025, CNIL) :
     · seulement à l'adresse de la mairie dans l'Annuaire. Sinon on appelle le numéro de l'ANNUAIRE, jamais celui du mail ;
     · seulement s'il sert à l'acte que cette mairie signe. L'acte est lu dans son mail, sinon dans ce qu'on lui a demandé (Journal). Pas sûr : on demande ;
     · le certificat de décès ne part pas à la mairie du cimetière ; la partie médicale ne part jamais ;
     · pièce d'identité et livret de famille : pas joints ici, il faudrait un mot de passe ;
     · un papier demandé = un papier joint : un scan qui en contient plusieurs n'est pas proposé.
   AU JOURNAL : étape MAI, « Répondu à la mairie », motif « vu=1;pour=mairie;acte=…;a=…;papiers=… » (vu=1 : lib/mairie-suivi.js). Rien n'est coché « reçu » tout seul.
     Adresse vérifiée par téléphone : étape MAI, motif « adok=… » (« adnon=… » : annulé).
     PFDEMAIRIE.lire(texte, objet, {pj, nom:[prénom, nom, nom de naissance]}) → {k, papiers, acte}   k = papier · recu · secret · jamais · delicat · "" (pas sûr) */
(function(){
 "use strict";
 if(window.PFDEMAIRIE||!window.PFDEMANDE) return;
 var U=PFDEMANDE.outils, norm=U.norm, liste=U.liste, S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); }, dit=function(p){ return window.PFPAPIERS?PFPAPIERS.dit(p):p; }, maj=function(t){ return t.charAt(0).toUpperCase()+t.slice(1); };
 var GR="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";

 /* ---------- les papiers et les actes ---------- */
 var ACTES=[["acte","L'acte de décès","l'acte de décès"],["fermeture","La fermeture du cercueil","la fermeture du cercueil"],["cremation","La crémation","la crémation"],["cimetiere","L'inhumation ou l'urne","le cimetière"]];
 /* [papier, ses mots dans un mail, ses mots dans le nom d'un fichier, les actes auxquels il sert] ; l'ordre compte : le plus précis d'abord */
 var PAPIERS=[
  ["Certificat de crémation",/ (certificat|attestation) de (la )?cremation /,0,["cimetiere"]],
  ["Demande de fermeture du cercueil",/ demande (d autorisation )?(de )?(la )?fermeture( d[eu] cercueil)? /,0,["fermeture"]],
  ["Demande de crémation",/ demande (d autorisation )?(de )?(la )?cremation /,0,["cremation"]],
  ["Demande d'inhumation",/ demande (d autorisation )?(d )?(l )?inhumation( d( une| l)? urne| de l urne)? /,0,["cimetiere"]],
  ["Attestation de présence",/ attestation de presence( de la famille)? /,0,["fermeture","cremation"]],
  ["Déclaration de décès",/ (declaration de deces|projet de deces|projet d acte( de deces)?|projet de declaration( de deces)?) /,0,["acte"]],
  ["Acte de décès",/ acte de deces /,0,["fermeture","cremation","cimetiere"]],
  ["Certificat de décès",/ (certificat (medical )?(de|du) (deces|constat de deces|medecin)|volet administratif( du certificat( de deces)?)?|certificat) /,/ (certificat (medical )?(de|du) deces|volet administratif) /,["acte","fermeture","cremation"]],
  ["Pouvoir",/ pouvoir (?!((vous|nous|le|la|les|l|en|y|me|m|se|s) )?\w+(er|ir|re) )/,/ pouvoir /,["acte","cremation","cimetiere"]]];
 var fiche=function(p){ return PAPIERS.filter(function(x){ return x[0]===p; })[0]; }, sert=function(p,a){ var x=fiche(p); return !!x&&x[3].indexOf(a)>=0; };
 var nomActe=function(a){ return (ACTES.filter(function(x){ return x[0]===a; })[0]||[])[2]||""; };

 /* ---------- lire le mail ---------- */
 var FIN=/(^|[\s.,!;])((bien|tr[èe]s)\s+)?(cordialement|cordiales? salutations|sinc[èe]res salutations|salutations|respectueusement|bien [àa] vous|cdt|cdlt)(?![a-zà-ÿ])/i;
 var DELICAT=/ (erreurs?|erronee?s?|errone|faux|fausse|rectifi\w*|corrig\w*|correction|modifi\w*|change\w*|incoheren\w*|contradict\w*|ne correspond\w*|differ\w+|pas (la|le) meme|ne compren\w*|pas compris|toujours (rien|pas|en attente)|relance|rappel|refus\w*|non conforme|pas conforme|illisibles?|(pas|peu|plus) lisible|incomplet\w*|(pas|non) (signe|date|rempli)\w*|doit etre|doivent etre|procureur|gendarmerie|police|parquet|obstacle|autopsie|enquete|judiciaire|plainte|inadmissible|inacceptable|probleme|souci|annul\w*|report\w*|avocate?|litige) /;
 var FAIRE=/ (formulaires?|cerfa|(a|de|merci de|bien vouloir) (nous |me |le |la |les |l )*(signer|completer|remplir|retourner|renseigner|imprimer|confirmer|valider|verifier)|travaux|factures?|rib|taxes?|tarifs?|paiement|reglement|vacations?|scelles?|originaux|originale?s?|premiere page|seconde page|deuxieme page|recto|verso|nouveau|nouvelle|nouvel|datee?s?|date|heure|profession|adresse|domicile|filiation|telephone|numero|prenoms?|orthographe|lieu|deposer|apporter|passer|volets) /;
 var PLURIEL=/ (certificats|pouvoirs|livrets|declarations|demandes d|les actes|des actes|deux|plusieurs|ces (deces|personnes|defunts)) /;
 var SECRET=/ (livret( de famille)?|pieces? d identite|cartes? (nationale )?d identite|cni|passeport|titre de sejour|acte de (naissance|mariage)) /, MEDICAL=/ (volet medical|partie medicale|causes? d[eu] deces|volet confidentiel) /;
 var DEMANDE=/ (\?|pouvez|pourriez|auriez|avez vous|merci (de|d)(?! (avance|votre|vos) )|veuillez(?! (trouver|agreer|recevoir|croire|noter) )|besoin|manque\w*|manquante?s?|il (me|nous|lui)? ?(faut|faudrait)|en attente|dans l attente|attends|attendons|(je |nous )?n (ai|avons) pas|sans (le|la|l|votre)|des reception|a reception|serait il|est il|possible d|je (voudrais|souhait\w*)|nous (voudrions|souhait\w*)|envoyez|transmettez|adressez|joindre) /;
 /* « pour établir l'acte de décès », « suite à votre demande de crémation » : dit à quoi sert le papier, pas ce qui manque */
 var SERT=/ (pour|afin|avant|suite a|concernant|dans le cadre de|joints? a|jointe a)( (que|qu|de|d|je|nous|on|puisse|puissions|pouvoir|vous|etablir|dresser|rediger|enregistrer|finaliser|transcrire|terminer|preparer|editer|delivrer|traiter|faire|valider|envoyer|transmettre|adresser|instruire|votre|la|le|l|cette|cet|demande|autorisation|permis))* (acte( de deces)?|autorisation|permis|fermeture|cremation|inhumation|declaration( de deces)?|dossier|demande)( (de|d|du) (la )?(fermeture|cremation|inhumation|cercueil|deces|inhumer))*( (de|du) cercueil)? /g;
 var NOTRE=/ (je|nous) (vais|allons|vous) .*(envo\w*|enverr\w*|transm\w*|adress\w*|parvenir) /;
 function acteDe(t){ var A={}; if(/ (fermeture|mise en biere) /.test(t)) A.fermeture=1; if(/ (columbarium|concession|caveau|cimetiere|inhumation|inhumer|dispersion|cavurne|(depot|scellement|inhumation) d( une| l)? urne) /.test(t)) A.cimetiere=1; if(/ (autorisation|demande|permis|autoriser) (d autorisation )?(de )?(la )?cremation | pour (la )?cremation /.test(t)) A.cremation=1;
  if(/ (etablir|dresser|rediger|enregistrer|transcrire|finaliser|terminer|preparer|faire|pour) (l |votre |un )?acte( de deces)? /.test(t)) A.acte=1; var L=Object.keys(A); return L.length===1?L[0]:""; }
 /* les personnes nommées sont-elles toutes ce défunt ? */
 function autreNom(t,nom){ var N=norm((nom||[]).join(" ")).trim().split(" ").filter(function(x){ return x.length>1; }), r=/(?:^|[\s(,])(?:Mr?|Mme|Mlle|Monsieur|Madame|Mademoiselle)\.?[ \t]+((?:[A-ZÀ-ÖØ-Þ][\wÀ-ÿ'’-]+[ \t]*){1,4})/g, m, ko=false;
  t=t.replace(/^\s*(bonjour|bonsoir|madame|monsieur|cher|ch[èe]re)[^\n]*(\n|$)/i,function(l){ return /[.?!:]\s*\S|,\s*\S/.test(l)?l.replace(/^\s*(bonjour|bonsoir)\s+(madame|monsieur)[^,.!]*/i,""):""; });
  while((m=r.exec(t))) if(!norm(m[1]).trim().split(" ").some(function(x){ return N.indexOf(x)>=0||x==="burkhard"; })) ko=true; return ko; }

 function lire(t,objet,o){ o=o||{}; var tout=PFDEMANDE.sien(t).replace(/[ \t]+/g," "), rien={k:"",papiers:[],acte:""}, i=tout.search(FIN), corps=i<0?tout:tout.slice(0,i+1), queue=i<0?"":tout.slice(i+1), re=/^\s*((re|aw)\s*:)/i.test(objet||"");
  if(corps.length>900||/(^|\n)\s*(p\.? ?s\b|n\.? ?b\b)/i.test(queue)||/\?/.test(queue.slice(0,300))) return rien;
  var plein=norm(corps), ob=norm(String(objet||"").replace(/^\s*((tr|fw|fwd|re|aw)\s*:\s*)+/i,"")), sans=plein.replace(U.POLI," ");
  if(DELICAT.test(" "+sans.trim()+" ")||!re&&DELICAT.test(ob)) return {k:"delicat",papiers:[],acte:""}; if(MEDICAL.test(plein)) return {k:"jamais",papiers:[],acte:""};
  if(PLURIEL.test(plein)||autreNom(corps,o.nom)) return rien;
  /* une liste à puces est une seule phrase */
  var P=[], n=0, flou=false, secret=false; U.phrases(corps.replace(/:\s*\n\s*/g,": ").replace(/\n+\s*[-–—•*·]\s*/g,", ")).forEach(function(p0){ var p=" "+p0.replace(U.POLI," ").replace(/\s+/g," ").trim()+" "; if(!DEMANDE.test(/ merci (de|d) (?!avance|votre|vos)/.test(p0)?p0:p)) return;
   if(NOTRE.test(p)){ var z=/ (des|a) reception .*/.exec(p); if(!z) return; p=z[0]; }
   n++; p=p.replace(SERT," ").replace(SERT," ").replace(/\s+/g," "); if(FAIRE.test(p)){ flou=true; return; } if(SECRET.test(p)){ secret=true; return; }
   var L=[]; PAPIERS.forEach(function(x){ if(x[1].test(p)){ L.push(x[0]); p=p.replace(new RegExp(x[1].source,"g")," "); } });
   if(!L.length&&!re&&/ (le|la|les|l) (transmettre|envoyer|adresser|joindre|faire parvenir) /.test(p)) PAPIERS.forEach(function(x){ if(!L.length&&x[1].test(ob)) L.push(x[0]); });
   if(!L.length||/ (documents|pieces|papiers|attestation|justificatifs?) /.test(p)&&/ (autres?|et|ainsi que) (les |des |d |tous )*(autres )?(documents|pieces|papiers|attestation|justificatifs?) /.test(p)){ flou=true; return; } L.forEach(function(x){ if(P.indexOf(x)<0) P.push(x); }); });
  if(flou) return rien; if(secret) return {k:"secret",papiers:[],acte:""};
  if(P.length){ var seul=P.map(function(x){ return fiche(x)[3]; }).filter(function(a){ return a.length===1; })[0]; return {k:"papier",papiers:P,acte:acteDe(plein)||(re?"":acteDe(ob))||(seul?seul[0]:"")}; }
  if(!n&&o.pj&&!FAIRE.test(plein)&&(!S(corps.replace(/^\s*(bonjour|bonsoir)[^\n]*/i,""))||/ (ci joints?|ci jointe?s?|pieces? jointes?|voici|trouver\w*|je vous (envoie|transmets|adresse|joins)|nous vous (envoyons|transmettons|adressons)|en pj|en annexe) /.test(plein))) return {k:"recu",papiers:[],acte:""};
  return rien; }

 /* ---------- qui écrit ? ---------- */
 var MAIRIE=/mairie|(^|[^a-z])(ville|commune)([^a-z]|$)|etat[-. ]?civil/i, plat=function(s){ return norm(String(s||"").replace(/^mairie (annexe )?(de |d['’]|du )?/i,"").replace(/\bst[e]?\b/gi,"saint")).trim(); };
 /* les mairies de l'Annuaire, lues une fois ; en panne : aucune adresse n'est sûre, on appelle */
 async function charger(o){ if(o._mai) return; if(o.demo){ o._mai=[{nom:"Mairie d'Exempleville",com:"Exempleville",mail:"etat-civil@mairie-exempleville.fr",tel:"03 00 00 00 01"}]; return; }
  try{ var t=await o.jeton(["Sites.ReadWrite.All"]), u=GR+"Annuaire/items?$expand=fields($select=Title,TypeLieu,Commune,Mail,Telephone)&$top=999", L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("Annuaire "+r.status); var j=await r.json(); (j.value||[]).forEach(function(i){ var f=i.fields||{}; if(/^mairie/i.test(S(f.TypeLieu))) L.push({nom:S(f.Title),com:S(f.Commune),mail:S(f.Mail).toLowerCase(),tel:S(f.Telephone)}); }); u=j["@odata.nextLink"]; } o._mai=L; }
  catch(e){ console.warn("annuaire",e); } }
 var motif=function(t){ var m={}; S(t).split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) m[S(x.slice(0,i))]=S(x.slice(i+1)); }); return m; };
 function verifiee(a,J){ var v=false; (J||[]).filter(function(f){ return f.Etape==="MAI"&&/ad(ok|non)=/.test(f.Motif||""); }).slice().sort(function(x,y){ return String(x.Quand).localeCompare(String(y.Quand)); }).forEach(function(f){ var m=motif(f.Motif); if(m.adok===a) v=true; if(m.adnon===a) v=false; }); return v; }
 function laquelle(a,nom,L,perso){ var d=a.split("@")[1], m=L.filter(function(x){ return x.mail.split(/[\s,;]+/).indexOf(a)>=0; })[0]; if(m) return {m:m,sur:true};
  if(!perso("x@"+d)) m=L.filter(function(x){ return x.mail.split("@")[1]===d; })[0]; if(m) return {m:m}; var n=norm(nom+" "+a.replace(/[@.]/g," ")); return {m:L.filter(function(x){ var c=plat(x.com); return c.length>3&&n.indexOf(" "+c+" ")>=0; })[0]||null}; }
 /* « connu » = l'adresse de l'Annuaire (ou vérifiée par téléphone) · « autre » = une mairie, mais pas à cette adresse · « » = pas une mairie */
 function pour(a,x,perso,e){ e=e||{}; if(!a||S(x.mail).toLowerCase()===a) return ""; var q=laquelle(a,e.nom||"",e.o&&e.o._mai||[],perso); x.mairie=q.m; x.panne=!(e.o&&e.o._mai); if(q.sur) return "connu"; if(perso(a)||!(q.m&&!perso("x@"+a.split("@")[1]))&&!MAIRIE.test(a+" "+(e.nom||""))) return ""; return verifiee(a,e.o&&e.o.jou&&e.o.jou())?"connu":"autre"; }

 /* ---------- pour quel acte ? ---------- */
 var DEM={"acte de deces":"acte","fermeture du cercueil":"fermeture","cremation":"cremation","inhumation":"cimetiere"};
 /* ce qu'on a demandé à cette mairie pour ce défunt */
 function demandes(J,m){ var A=[]; (J||[]).forEach(function(f){ if(f.Etape!=="MAI"||/annul/i.test(S(f.Etat))) return; var q=motif(f.Motif), L=q.dem||(q.outlook==="1"?q.pour:""); if(!L||q.ou&&m&&plat(q.ou)!==plat(m.com)) return; L.split(",").forEach(function(x){ var a=DEM[norm(x).trim()]; if(a&&A.indexOf(a)<0) A.push(a); }); }); return A; }
 var permis=function(d){ return !!d.acte&&d.papiers.every(function(p){ return sert(p,d.acte); }); };
 function completer(d,J,x){ if(d.k!=="papier"||d.acte) return d; var A=demandes(J,x.mairie).filter(function(a){ return d.papiers.every(function(p){ return sert(p,a); }); }); if(A.length) d.acte=A[0]; return d; }   /* plusieurs actes demandés et le papier sert à chacun : le premier suffit */

 var titre=function(d){ return d.k==="papier"?liste(d.papiers.map(dit)):d.k==="recu"?"papier reçu":""; };
 function texte(d,x){ var R=d.reste||[], c=d.k==="recu"?"Bien reçu, merci beaucoup.":"Voici "+(liste((x.papiers||[]).map(dit))||"…")+" pour "+(x.qui||"ce dossier")+"."+(R.length?"\n\n"+maj(liste(R.map(dit)))+(R.length>1?" suivront":" suivra")+" dès que possible.":"")+"\n\nMerci beaucoup !"; return "Bonjour,\n\n"+c; }
 /* un fichier qui porte plusieurs papiers n'est pas proposé */
 function correspond(p,t){ var n=norm(String(t||"").replace(/\.[^.]+$/,"").replace(/_/g," ")).replace(/ (scan|copie) /g," "), L=[]; if(MEDICAL.test(n)||/ medical /.test(n)||SECRET.test(n)) return false; PAPIERS.forEach(function(x){ var r=x[2]||x[1]; if(r.test(n)){ L.push(x[0]); n=n.replace(r," "); } }); return L.length===1&&L[0]===p; }
 var LISIBLE=/\.(pdf|jpe?g|png|webp)$/i;
 async function chercher(p,a){ var L=(await a.dossier()).filter(function(f){ return (f.demo||LISIBLE.test(f.nomF||""))&&correspond(p,f.t); }); if(L.length) return L;
  var v={}; return (await a.envoyes()).filter(function(f){ var k=S(f.nomF).toLowerCase()+"|"+f.taille; if(!LISIBLE.test(f.nomF||"")||v[k]||!correspond(p,f.nomF)) return false; return v[k]=1; }).map(function(f){ return Object.assign({},f,{t:p}); }); }

 var laMairie=function(m){ return m&&m.com?"la mairie "+(/^[aeiouyhéèêàâôîû]/i.test(m.com)?"d'":"de ")+m.com:"la mairie"; };
 window.PFDEMAIRIE={pour:pour,charger:charger,lire:lire,completer:completer,permis:permis,actes:ACTES,nomActe:nomActe,texte:texte,titre:titre,suite:function(d){ return !!(d.reste&&d.reste.length); },correspond:correspond,montrables:function(){ return []; },chercher:chercher,exemples:["Certificat de décès","Pouvoir"],
  interdit:function(d){ var L=d.papiers.filter(function(p){ return !sert(p,d.acte); }), n=maj(liste(L.map(dit))); return n+(L.length>1?" ne sont normalement pas nécessaires":" n'est normalement pas nécessaire")+" pour "+nomActe(d.acte)+". Voyez-le par téléphone avec la mairie."; },
  notes:{delicat:"À lire avec attention : aucune réponse toute prête.",jamais:"La partie médicale ne part jamais par mail.",secret:"Livret et pièce d'identité : jamais joints par l'appli, voyez-le par téléphone avec la mairie."},
  adresse:function(x){ var m=x.mairie; return {t:x.panne?"L'Annuaire n'a pas pu être lu":"Cette adresse n'est pas celle de l'Annuaire",qui:laMairie(m),tel:m&&m.tel||"",ou:"au numéro de l'Annuaire",sans:x.panne?"Ou rouvrez ce mail dans un instant.":"Son numéro est dans l'Annuaire.",oui:"C'est bien leur adresse",ok:"✓ Adresse vérifiée, l'appli s'en souvient",note:function(a){ return {etape:"MAI",libelle:"Adresse vérifiée par téléphone avec "+laMairie(m),motif:"adok="+a}; },retire:function(a){ return {etape:"MAI",libelle:"Adresse de mairie retirée",motif:"adnon="+a}; }}; },
  manque:function(z,d){ return (z.t==="Certificat de décès"&&d.acte==="acte"?"Si le médecin l'a fait en ligne, la mairie le trouve dans HubEE. ":"")+"S'il vient d'être scanné, rangez d'abord le scan."; },
  trace:function(d,pap,a,x){ return {etape:"MAI",libelle:"Répondu à "+laMairie(x.mairie)+(pap?" : "+pap:""),motif:"vu=1;pour=mairie;a="+a+(d.acte?";acte="+d.acte:"")+(pap?";papiers="+pap:"")}; }};
 (window.PFDEMANDES=window.PFDEMANDES||[]).push(window.PFDEMAIRIE);
})();
