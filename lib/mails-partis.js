/* 23/12/2026 (l'agence, carte « L'appli voit les mails d'Outlook », en essai, les mairies d'abord) : l'équipe garde Outlook, l'appli suit toute seule.
   Un mail à la mairie parti d'Outlook (Éléments envoyés de contact@) est reconnu, et la ligne « mail à la mairie » de l'accueil se règle seule.
   Ce fichier RECONNAÎT ; lib/mairie-suivi.js note au Journal, montre et annule.
   À QUI est le mail : NOM + prénom dans l'objet = sûr ; NOM seul = sûr s'il n'y a qu'un dossier récent à ce nom ; sinon le scan joint est lu
     (lib/scan-lecture.js, dans l'ordinateur, rien ne sort ; jamais sur un téléphone) ; sinon on demande. Jamais deviné.
   CE QU'IL DEMANDE : les mots de l'objet, ou les feuilles du scan. « Décès NOM » seul ne prouve pas que la fermeture et la crémation sont demandées.
   Inhumation : l'autorisation est donnée par le maire de la commune du cimetière (CGCT R. 2213-31) ; un mail à une autre mairie ne compte pas pour elle.
   Vie privée : seulement les mails à une mairie ; un mail « personnel », « privé » ou « confidentiel » s'arrête à l'objet (lib/mails-prives.js) ; l'heure du mail est gardée,
     jamais la personne (C. trav. L. 1222-4 : l'équipe est prévenue avant la mise en service, rien n'est lu avant DEPUIS).
   Pas comptés : un mail revenu (« Non remis »), une réponse sans pièce jointe, plus de 5 destinataires (vœux), les autres sujets (urne, travaux, facture…),
     et les mails partis de l'appli (objet « Mairie de … »), déjà notés.
     PFPARTIS.gens([{titre, nee, civ}]) → les défunts à reconnaître
     PFPARTIS.juger({mails, lignes, tous, pris, non, A, lus, peutLire, maintenant}) → {R:{clé:{surs, question, fini, attend}}, lire:[mails], apres} (simple calcul, testable)
     PFPARTIS.voir({lignes, tous, pris, non, notes, jeton, test}) → la même chose sur les vrais mails, avec {mails, revenus}
     PFPARTIS.lireScans(L, o, mails) → après lecture des scans · PFPARTIS.revoir(o, mails) → après une réponse de l'équipe, sans rien relire */
(function(){
 "use strict";
 if(window.PFPARTIS) return;
 var GR="https://graph.microsoft.com/v1.0/", LI=GR+"sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/", BOITE="contact@pf-burkhard.fr";
 var ICI=(document.currentScript&&document.currentScript.src)||location.href;
 var DEPUIS=window.PFPRIVE?PFPRIVE.depuis():Infinity;   /* le jour où l'équipe est prévenue : lib/mails-prives.js */
 var ATTENTE=30e3, JOURS=10, DOUTE=4*864e5, SUITE=90*6e4, PATIENCE=15*6e4;   /* PATIENCE : un téléphone laisse 15 minutes à l'ordinateur de l'agence pour lire le scan, avant de demander */
 var ACTE="acte de décès", FERM="fermeture du cercueil", CREM="crémation", INHU="inhumation", SCEL="scellés", ORDRE=[ACTE,FERM,CREM,INHU,SCEL];
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var N=function(s){ return window.PFNOM.norm(s); };
 var dict=function(t){ var o={}; t.split(" ").forEach(function(x){ o[x]=1; }); return o; };
 /* les mots d'un mail à la mairie : tout autre mot de l'objet est peut-être un nom, donc « à quelqu'un » */
 var VOC=dict("LE LA LES L UN UNE DES DU DE D ET OU A AU AUX EN SUR PAR POUR AVEC SANS DANS SES SON SA NOS NOTRE VOS VOTRE CE CETTE CES QUI QUE EST SERA SERONT AURA LIEU JE NOUS VOUS SUITE"
  +" TR RE FW FWD SCAN SCANS DOC DOCUMENT DOCUMENTS DOSSIER DOSSIERS PIECE PIECES JOINTE JOINTES JOINT JOINTS CI FICHIER FICHIERS PDF MAIL ENVOI COPIE COPIES IMAGE PHOTO URGENT URGENTE IMPORTANT COMPLEMENT COMPLET COMPLETE MANQUANT MANQUANTE RECTIFIE CORRIGE MODIFIE BON BONNE NOUVEAU NOUVELLE"
  +" BONJOUR BONSOIR MERCI BIEN CORDIALEMENT CORDIALES SALUTATIONS VEUILLEZ TROUVER VOICI RETOUR REPONSE CONFIRMATION INFORMATION INFORMATIONS QUESTION SUJET OBJET CONCERNANT"
  +" DEMANDE DEMANDES AUTORISATION AUTORISATIONS FERMETURE FERMETURES FERMER CERCUEIL CERCUEILS CREMATION CREMATIONS INCINERATION INHUMATION INHUMATIONS INHUMER ENTERREMENT CORPS POSE SCELLE SCELLES SCELLEMENT PERMIS DECES DC DCD DECEDE DECEDEE DECLARATION DECLARATIONS CERTIFICAT CERTIFICATS ACTE ACTES LIVRET FAMILLE ATTESTATION ATTESTATIONS PRESENCE POUVOIR POUVOIRS DEFUNT DEFUNTE DEFUNTS PERSONNE MISE BIERE TRANSPORT AVANT APRES OBSEQUES FUNERAIRE FUNERAIRES FUNEBRES POMPES CEREMONIE CIMETIERE EGLISE CREMATORIUM SARREBRUCK CHAMBRE SALON INTERNATIONAL INTERNATIONALE"
  +" MAIRIE MAIRE ETAT CIVIL SERVICE COMMUNE VILLE MONSIEUR MADAME MADEMOISELLE MESDAMES MESSIEURS M MR MM MME MMES MLLE"
  +" HEURE HEURES H MIDI MATIN SOIR JOUR DATE DEMAIN HIER AUJOURD HUI SEMAINE LUNDI MARDI MERCREDI JEUDI VENDREDI SAMEDI DIMANCHE JANVIER FEVRIER MARS AVRIL MAI JUIN JUILLET AOUT SEPTEMBRE OCTOBRE NOVEMBRE DECEMBRE"
  +" BURKHARD BURKHARDT PF EQUIPE AGENCE CONTACT TEST");
 /* les autres sujets écrits aux mairies : jamais cette ligne-là */
 var HORS=dict("TRAVAUX MONUMENT MONUMENTS GRAVURE GRAVURES PLAQUE PLAQUES COLUMBARIUM CASE CASES DISPERSION URNE URNES CENDRES EXHUMATION EXHUMATIONS REDUCTION FACTURE FACTURES DEVIS CONCESSION CONCESSIONS CAVEAU CAVEAUX TOMBE VOEUX FETES JOYEUSES HORAIRE HORAIRES ADRESSE ADRESSES COORDONNEES REMERCIEMENT REMERCIEMENTS RDV RENDEZ");
 var PART=dict("DE DU DES LA LE LES VAN VON DER DEN DI D L EL AL BEN DA DOS SAN SAINT SAINTE ST STE");
 var CIV={M:"M",MR:"M",MONSIEUR:"M",MME:"F",MADAME:"F",MLLE:"F",MADEMOISELLE:"F",MM:"?",MMES:"?"};
 function ecart(a,b,max){ if(Math.abs(a.length-b.length)>max) return max+1; var p=[],i,j; for(j=0;j<=b.length;j++) p[j]=j;
  for(i=1;i<=a.length;i++){ var h=p[0]; p[0]=i; for(j=1;j<=b.length;j++){ var x=p[j]; p[j]=Math.min(p[j]+1,p[j-1]+1,h+(a[i-1]===b[j-1]?0:1)); h=x; } } return p[b.length]; }
 var tol=function(n){ return n>=9?2:n>=5?1:0; };
 /* une faute de frappe dans nos mots (« attestatopn », « fermture ») ; « création » et « exhumation » sont d'autres mots */
 var CIBLES=["FERMETURE","CREMATION","INHUMATION","AUTORISATION","ATTESTATION","DECLARATION","CERTIFICAT","CERCUEIL"];
 function corriger(w){ if(w.length<7||VOC[w]||HORS[w]||w==="CREATION") return w; return CIBLES.filter(function(c){ return ecart(w,c,2)<=2; })[0]||w; }
 /* les mots d'un texte : {o: tel qu'écrit, n: sans accents en majuscules, k: faute de frappe corrigée} */
 function mots(s){ return (S(s).match(/[\p{L}\p{N}]+/gu)||[]).map(function(o){ var n=N(o); return {o:o,n:n,k:corriger(n)}; }).filter(function(x){ return x.n; }); }
 var lettres=function(w){ return /^[A-Z]{3,}$/.test(w); };

 /* ---------- ce que le mail demande ---------- */
 function demandes(T){ var u=" "+T.map(function(x){ return x.k; }).join(" ")+" ", L=[];
  u=u.replace(/ (INHUMATIONS?|INHUMER|DEPOT|DISPERSION)( D[EU]S?| D)?( LA| L)? (URNES?|CENDRES)( CINERAIRES?)? /g," URNE ").replace(/ FERMETURES?( D[EU]S?| D)?( LA| L| VOTRE)? (CAVEAU|TOMBE|CONCESSION|MAIRIE|AGENCE|BUREAUX?|SERVICES?) /g," HORAIRES ");
  if(/ (DECES|DC|DCD|DECEDEE?|DECLARATIONS?|CERTIFICATS?|ACTES?) /.test(u)) L.push(ACTE);
  if(/ FERMETURES? /.test(u)) L.push(FERM);
  if(/ (CREMATIONS?|INCINERATION) /.test(u)) L.push(CREM);
  if(/ (INHUMATIONS?|INHUMER|ENTERREMENT) /.test(u)) L.push(INHU);
  if(/ SCELLES? /.test(u)) L.push(SCEL);
  L.hors=!L.length&&u.split(" ").some(function(w){ return HORS[w]; }); return L; }
 var PAPIER={"Demande de fermeture du cercueil":FERM,"Demande de crémation":CREM,"Demande d'inhumation":INHU,"Déclaration de décès":ACTE,"Certificat de décès":ACTE,"Acte de décès":ACTE};
 /* 28/12/2026 : le scan est lu en entier, sans doute. Une feuille « Autorisation de la mairie » est peut-être NOTRE demande au titre mal lu : elle ne prouve rien, on demande. */
 var entier=function(l){ return !!(l&&!l.rate&&l.pages&&!l.nonLues&&(l.papiers||[]).indexOf("Autorisation de la mairie")<0); };

 /* ---------- à qui est le mail ---------- */
 /* « Jean-Pierre EXEMPLE née MARTIN » → {n:[NOM], p:[prénoms], nee:[nom de naissance]} */
 function couper(titre,nee){ var t=S(titre).replace(/^SUPPRIMER TEST\s+/i,"").replace(/^(monsieur|madame|mademoiselle|mme|mlle|mr|m)\.?\s+/i,""), P=[], G=[];
  t=t.replace(/\s+(?:née?|épouse|ép\.?|veuve|vve)\s+(.+)$/i,function(x,y){ nee=nee||y; return ""; });
  t.split(" ").filter(Boolean).forEach(function(w){ (w.length>1&&w===w.toUpperCase()&&/\p{L}/u.test(w)?G:P).push(w); }); if(!G.length&&P.length>1) G=[P.pop()];
  var d=function(x){ return N(x).split(" ").filter(Boolean); }; return {n:d(G.join(" ")),p:d(P.join(" ")),nee:d(nee)}; }
 /* [{titre, nee}…] (Info de dossier) → les défunts à reconnaître */
 function gens(L){ return L.map(function(x){ var d=couper(x.titre,x.nee); d.sexe=CIV[N(x.civ)]||""; d.court={prenom:d.p.join(" "),nom:d.n.join(" ")}; return d; }).filter(function(d){ return d.n.length; }); }
 /* où est ce nom dans le texte : [premier mot, dernier mot], mots collés ou séparés compris */
 function place(T,w,f){ if(!w.length) return null; var c=w.join(""), t=f?tol(c.length):0; if(f&&!t) return null;
  for(var i=0;i<T.length;i++) for(var k=1,x="",v=true;k<=(f||c.length<5?w.length:Math.max(w.length,3))&&i+k<=T.length;k++){ x+=T[i+k-1].n; v=v&&!!(VOC[T[i+k-1].k]||HORS[T[i+k-1].k]); if(f?!v&&ecart(x,c,t)<=t:x===c) return [i,i+k-1]; }
  return null; }
 function memePrenom(x,P){ return !!x&&P.some(function(p){ return x.n===p||(p.length>=5&&x.n.length>=4&&ecart(x.n,p,p.length>=8?2:1)<=(p.length>=8?2:1)); }); }
 /* 3 = NOM + prénom · 2 = NOM seul · 1 = peut-être (faute de frappe, autre prénom à côté, nom de naissance seul, moitié d'un nom composé) · 0 = non */
 function niveau(d,T,A){ if(!T.length) return 0; var com=A.mot||{}, net=true, nais=false, p=place(T,d.n);
  if(!p){ net=false; p=place(T,d.n,1); if(!p){ p=place(T,d.nee)||place(T,d.nee,1); nais=!!p; } }
  if(!p&&d.n.length>1) d.n.some(function(w){ return w.length>3&&!PART[w]&&!VOC[w]&&!com[w]&&(p=place(T,[w])); });
  if(!p) return 0;
  for(var i=1;i<=3;i++) if(memePrenom(T[p[0]-i],d.p)||memePrenom(T[p[1]+i],d.p)) return 3;
  if(d.n.length===1&&(VOC[d.n[0]]||com[d.n[0]]||d.n[0].length<3)) return 0;   /* un nom qui est aussi un mot ou une commune : il faut le prénom */
  var autre=[T[p[0]-1],T[p[1]+1]].some(function(x){ return x&&lettres(x.n)&&!VOC[x.k]&&!HORS[x.k]&&!com[x.n]; });
  var c=T[p[0]-1]&&CIV[T[p[0]-1].n]; if(c&&d.sexe&&c!=="?"&&c!==d.sexe) return 1;   /* « Mr EXEMPLE » quand on ne connaît que Mme EXEMPLE : on demande */
  return net&&!autre?2:nais&&autre?0:1; }
 /* le nom tapé sur une feuille du scan (lu dans l'ordinateur : une ou deux lettres peuvent être fausses) */
 function deScan(d,q){ var n=N(q.nom).split(" ").filter(Boolean), p=N(q.prenom).split(" ").filter(Boolean), pres=function(a,b){ var t=tol(b.length); return a===b||(t>0&&ecart(a,b,t)<=t); };
  return [d.n,d.nee].some(function(G){ return G.length&&(pres(n.join(""),G.join(""))||G.some(function(g){ return g.length>3&&!PART[g]&&n.some(function(w){ return pres(w,g); }); })); })&&p.some(function(w){ return memePrenom({n:w},d.p); }); }
 /* le mail parle de quelqu'un qu'on ne connaît pas (dossier pas encore rentré) : on ne demande jamais « c'est pour elle ? » */
 function inconnu(T,B,A){ var com=A.mot||{}, x=function(w){ return w&&lettres(w.n)&&!VOC[w.k]&&!HORS[w.k]&&!com[w.n]; };
  return T.some(x)||B.some(function(w,i){ return x(w)&&(w.o===w.o.toUpperCase()||(B[i-1]&&CIV[B[i-1].n])); }); }

 /* ---------- la mairie ---------- */
 var GEN=/^(wanadoo|orange|gmail|laposte|free|sfr|numericable|yahoo|hotmail|outlook|live|icloud|bbox|aol|neuf|club-internet|msn|ymail)\./;
 var sansA=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); }, colle=function(s){ return N(s).replace(/ /g,"").toLowerCase(); };
 /* [[commune, adresse]…] de l'Annuaire → de quoi reconnaître une mairie */
 function ranger(L){ var A={adr:{},dom:{},com:{},mot:{},noms:[]};
  L.forEach(function(x){ var c=S(x[0]); if(!c) return; if(!A.com[N(c)]){ A.com[N(c)]=c; A.noms.push([colle(c),c]); } N(c).split(" ").forEach(function(w){ if(w.length>2) A.mot[w]=1; });
   sansA(x[1]).split(/[;,\s]+/).filter(function(a){ return a.indexOf("@")>0; }).forEach(function(a){ A.adr[a]=c; var d=a.split("@")[1]; if(!GEN.test(d)) A.dom[d]=A.dom[d]&&A.dom[d]!==c?"?":c; }); });
  A.noms.sort(function(a,b){ return b[0].length-a[0].length; }); return A; }
 /* → la commune, "" (une mairie, mais laquelle ?) ou null (pas une mairie) */
 function mairieDe(adr,A,test){ var a=sansA(adr), d=a.split("@")[1]||"", c; if(test&&a===sansA(test)) return "Exempleville"; if(!d||/(^|\.)pf-burkhard\.fr$/.test(d)) return null;
  c=A.adr[a]||(!GEN.test(d)&&A.dom[d])||""; if(c&&c!=="?") return c;
  if(!c&&!/mairie|commune(?!s)|etat[^a-z]?civil|(^|[^a-z])ville([^a-z]|$)/.test(a)) return null;
  var k=a.replace(/[^a-z@]/g,""); c=A.noms.filter(function(x){ return x[0].length>3&&k.indexOf(x[0])>=0; })[0]; return c?c[1]:""; }

 /* ---------- un mail envoyé (Microsoft) → ce qu'on en garde, ou null ---------- */
 /* le texte utile : ni la signature, ni l'entête du scan transféré, ni la citation */
 var utile=function(t){ return S(t).split(/(?:bien )?cordialement|l['’]équipe des pompes|pompes funèbres burkhard|permanence 24|(?:^|\s)(?:de|from)\s?:\s|envoyé\s?:|_{5,}|-{5,}/i)[0]; };
 function garder(m,A,test){ var o=S(m.subject); if(PFPRIVE.mot(o)) return null; var R=(m.toRecipients||[]).concat(m.ccRecipients||[]).map(function(r){ return S(r.emailAddress&&r.emailAddress.address).toLowerCase(); }).filter(function(a){ return a&&(a===test||!/@pf-burkhard\.fr$/.test(a)); });
  if(m.isDraft||!R.length||R.length>5||/^\s*(TEST – )?Mairie de .+ – /.test(o)) return null;
  var ous=[], adr=""; R.forEach(function(a){ var c=mairieDe(a,A,test); if(c===null) return; adr=adr||a; if(c&&ous.indexOf(c)<0) ous.push(c); }); if(!adr) return null;
  var re=/^\s*(re|rép|rep|aw)\s*:/i.test(o); if(re&&!m.hasAttachments) return null;
  var le=new Date(m.sentDateTime).toISOString(), h=0, s=o+"|"+adr; for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0;
  return {id:m.id,cle:le+"/"+(h%46656).toString(36),le:le,t:Date.parse(m.sentDateTime),objet:o,texte:re?"":utile(m.bodyPreview),re:re,pj:!!m.hasAttachments,adr:adr,ou:ous[0]||"",ous:ous,lien:m.webLink||""}; }

 /* ---------- LE CALCUL ----------
    lignes : [{k, d (de « tous »), ty, cim (commune du cimetière), repos, besoin:[…], vus:[« cle » des mails déjà notés], de (pas avant)}]
    pris : {« cle » d'un mail déjà noté : son défunt} · non : {« cle » : combien de fois on a répondu « Non »}
    surs : [{m, pour}] · fini : tout est demandé · attend : le scan est à lire
    question : {type:"contenu"|"nom"|"faux" (le scan est au nom de quelqu'un d'autre : m.faux), m, reste:[ce que cette mairie peut autoriser et qui n'est pas prouvé], pour:[ce qui l'est]} */
 function juger(a){ var A=a.A, now=a.maintenant||Date.now(), R={}, lire=[], apres=0, lus=a.lus||{}, pris=a.pris||{}, non=a.non||{}, M=a.mails.slice().sort(function(x,y){ return x.t-y.t; });
  a.lignes.forEach(function(x){ R[x.k]={surs:[],question:null,attend:false}; });
  M.forEach(function(m){ if(!m.T){ m.T=mots(m.objet); m.B=mots(m.texte); } var t=demandes(m.T), b=demandes(m.B), l=lus[m.id]; m.dem=ORDRE.filter(function(k){ return t.indexOf(k)>=0||b.indexOf(k)>=0; }); m.hors=(t.hors||b.hors)&&!m.dem.length; m.qui=null; m.peut=[]; m.autre=false; m.faux=null; m.deux=false;
   if(entier(l)&&!m.dem.length&&!(l.papiers||[]).some(function(p){ return PAPIER[p]; })) m.hors=true;
   var V=a.tous.map(function(d){ return {d:d,n:Math.max(niveau(d,m.T,A),niveau(d,m.B,A))}; }).filter(function(x){ return x.n; }), n=function(k){ return V.filter(function(x){ return x.n===k; }); };
   m.deux=n(3).length>1; if(n(3).length===1) m.qui=n(3)[0].d; else if(!n(3).length&&n(2).length===1&&V.length===1) m.qui=V[0].d; else if(V.length) m.peut=(n(3).length?n(3):V).map(function(x){ return x.d; }); else m.autre=inconnu(m.T,m.B,A);
   if(l&&l.qui){ var s=a.tous.filter(function(d){ return deScan(d,l.qui); })[0]; if(!m.qui&&s){ m.qui=s; m.peut=[]; m.autre=false; } else if(m.qui&&s!==m.qui) m.faux=l.qui; else if(!m.qui&&!m.peut.length) m.autre=true; }
   if(pris[m.cle]!==undefined&&!m.deux){ m.qui=pris[m.cle]||null; m.peut=[]; m.autre=!m.qui; } });   /* déjà noté pour quelqu'un : on ne demande pas pour un autre */
  /* « TR: SCAN » juste après « décès NOM » à la même mairie : la suite du même envoi. Sauf si tout est déjà demandé pour NOM (le scan est alors pour un autre),
     et jamais au hasard entre deux personnes. */
  var fait=function(d){ var x=a.lignes.filter(function(y){ return y.d===d; })[0]; return !x||x.besoin.every(function(k){ return M.some(function(y){ return y.qui===d&&y.pj&&y.dem.indexOf(k)>=0; }); }); };
  var suites=[]; M.forEach(function(m){ if(m.qui||m.autre||m.peut.length||m.hors||non[m.cle]) return; var P=M.filter(function(y){ return y!==m&&(y.adr===m.adr||y.ou&&y.ou===m.ou)&&y.t<=m.t&&m.t-y.t<=SUITE&&(y.autre||y.peut.length||y.qui&&!fait(y.qui)); }).sort(function(x,y){ return y.t-x.t; }), p=P[0], G=[];
   if(!p) return; P.forEach(function(y){ (y.qui?[y.qui]:y.peut).forEach(function(d){ if(G.indexOf(d)<0) G.push(d); }); });
   suites.push(p.autre?[m,"autre"]:p.qui&&G.length===1&&!P.some(function(y){ return y.autre; })&&m.t-p.t<=10*6e4?[m,"qui",p.qui]:[m,"peut",G]); });
  suites.forEach(function(s){ if(s[1]==="autre") s[0].autre=true; else s[0][s[1]]=s[2]; });
  var ok=function(m,x){ if(m.refuse||m.t<x.de||x.vus.indexOf(m.cle)>=0||m.hors) return false; if(now-m.t<ATTENTE){ apres=Math.max(apres,ATTENTE-(now-m.t)); return false; } return true; };
  var ailleurs=function(m,x){ return !!(x.cim&&A.com[N(x.cim)]&&m.ous.length&&!m.ous.some(function(c){ return N(c)===N(x.cim); })); };
  /* ce que ce mail demande pour ce défunt, preuves en main */
  var pour=function(m,x){ var l=lus[m.id], L=m.dem.slice(); if(l&&!m.faux) (l.papiers||[]).forEach(function(p){ if(PAPIER[p]) L.push(PAPIER[p]); });
   return ORDRE.filter(function(k){ return L.indexOf(k)>=0&&!(k===INHU&&(x.ty!=="Inhumation"||ailleurs(m,x)))&&!(k===CREM&&x.ty!=="Crémation"); }); };
  var aVoir=function(m){ return m.pj&&!lus[m.id]&&(a.peutLire||now-m.t<PATIENCE); }, aLire=function(m,x){ if(a.peutLire&&lire.indexOf(m)<0) lire.push(m); if(!a.peutLire) apres=Math.max(apres,PATIENCE-(now-m.t)); R[x.k].attend=true; };
  var ici=function(m,x,L){ return L.filter(function(k){ return !(k===INHU&&ailleurs(m,x)); }); };   /* ce que CETTE mairie peut autoriser */
  var libres=[];
  a.lignes.forEach(function(x){ var r=R[x.k], acquis={}, flou=[];
   var L=M.filter(function(m){ return m.qui===x.d&&ok(m,x); }).map(function(m){ var p=pour(m,x); if(m.pj) p.forEach(function(k){ acquis[k]=1; }); return {m:m,pour:p,net:m.pj&&!m.faux&&entier(lus[m.id])}; });
   var reste=x.besoin.filter(function(k){ return !acquis[k]; });
   if(!reste.length){ r.surs=L.filter(function(y){ return y.m.pj&&x.besoin.some(function(k){ return y.pour.indexOf(k)>=0; }); }); r.fini=r.surs.length>0; return; }
   L.forEach(function(y){ if(y.net||(y.m.pj&&!y.m.faux&&!ici(y.m,x,reste).length)){ if(y.pour.length) r.surs.push(y); } else if(aVoir(y.m)) aLire(y.m,x); else if(ici(y.m,x,reste).length) flou.push(y); });
   if(r.attend) return;
   if(flou.length){ var f=flou.filter(function(y){ return !y.m.re; }).pop()||flou[flou.length-1]; r.question={type:f.m.faux?"faux":"contenu",m:f.m,pour:f.pour,reste:ici(f.m,x,reste)}; return; }
   libres.push({x:x,reste:reste.filter(function(k){ return !r.surs.some(function(y){ return y.pour.indexOf(k)>=0; }); })}); });
  /* les mails sans nom : lus d'abord ; encore sans nom, une seule ligne demande, la plus probable */
  M.slice().reverse().forEach(function(m){ if(m.qui||m.autre||!m.pj||m.re||now-m.t>DOUTE||non[m.cle]>1) return;   /* deux « Non » : on ne demande plus */
   var C=libres.filter(function(y){ var x=y.x; return !R[x.k].question&&ok(m,x)&&ici(m,x,y.reste).length&&(!m.peut.length||m.peut.indexOf(x.d)>=0)&&!(m.dem.indexOf(CREM)>=0&&x.ty!=="Crémation"&&m.dem.indexOf(INHU)<0)&&!(m.dem.indexOf(INHU)>=0&&x.ty!=="Inhumation"&&m.dem.indexOf(CREM)<0); });
   if(!C.length) return; if(aVoir(m)){ C.forEach(function(y){ aLire(m,y.x); }); return; }
   var note=function(y){ var x=y.x; return (m.ous.some(function(c){ return N(c)===N(x.repos)||N(c)===N(x.cim); })?3:0)+(m.dem.indexOf(CREM)>=0||m.dem.indexOf(INHU)>=0?1:0); };
   C.sort(function(p,q){ return note(q)-note(p)||libres.indexOf(p)-libres.indexOf(q); }); if(R[C[0].x.k].attend) return;
   R[C[0].x.k].question={type:"nom",m:m,pour:pour(m,C[0].x),reste:ici(m,C[0].x,C[0].reste)}; });
  return {R:R,lire:lire,apres:apres}; }

 /* ---------- les vrais mails ---------- */
 var MEM={L:{},de:Infinity,vu:0,lus:null,A:null,compte:null}, KA="pfb_mairies", KL="pfb_mails_lus", KB="pfb_boite_contact";
 var lireK=function(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } }, ecrireK=function(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
 async function gx(u,t){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("Microsoft "+r.status); return r.json(); }
 async function tout(u,t){ var L=[], n=0; while(u&&n++<12){ var j=await gx(u,t); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 /* les adresses des mairies (données publiques de l'Annuaire), relues une fois par jour */
 async function mairies(o){ var c=lireK(KA); if(!c||!(Date.now()-c.t<864e5)||!c.L){ var t=await o.jeton(["Sites.Read.All"]), L=(await tout(LI+"Annuaire/items?$expand=fields($select=TypeLieu,Commune,Mail)&$top=999",t)).map(function(i){ return i.fields||{}; }).filter(function(f){ return f.TypeLieu==="Mairie (état civil)"&&f.Commune; }).map(function(f){ return [f.Commune,S(f.Mail)]; });
   c={t:Date.now(),L:L}; if(L.length) ecrireK(KA,c); } return ranger(c.L); }
 function lus(){ if(MEM.lus) return MEM.lus; var o=lireK(KL)||{}, n={}; Object.keys(o).forEach(function(k){ if(Date.now()-o[k].t<12*864e5) n[k]=o[k]; }); return MEM.lus=n; }
 var ordi=function(){ return !(window.matchMedia&&matchMedia("(pointer:coarse)").matches); };
 /* o = {lignes, tous, notes:[« cle » des mails notés depuis 2 jours, à surveiller s'ils reviennent], jeton, test} ; null = rien à regarder, ou ce poste n'a pas la boîte contact@ */
 async function voir(o){ var X=o.lignes, NT=o.notes||[]; if(!X.length&&!NT.length) return null;
  if(o.demo){ var D=o.demo; MEM.A=ranger(D.mairies); return finir(o,D.mails.map(function(m){ return garder(m,MEM.A,""); }).filter(Boolean),D.lus); }
  if(!PFPRIVE.ouvert()) return null;
  var t=await o.jeton(["Mail.ReadWrite"]); if(MEM.compte===null){ try{ MEM.compte=sessionStorage.getItem(KB)==="1"||null; }catch(e){} }
  if(MEM.compte===null){ var me=await gx(GR+"me?$select=mail,userPrincipalName",t); MEM.compte=[me.mail,me.userPrincipalName].some(function(x){ return S(x).toLowerCase()===BOITE; }); if(MEM.compte) try{ sessionStorage.setItem(KB,"1"); }catch(e){} } if(!MEM.compte) return null;
  if(!MEM.A) try{ MEM.A=await mairies(o); }catch(e){ console.warn("annuaire",e); } var A=MEM.A||ranger([]), de=Math.max(DEPUIS,Date.now()-JOURS*864e5,Math.min.apply(null,X.map(function(x){ return x.de; }).concat(NT.map(function(c){ return Date.parse(c.split("/")[0]); })))), neuf=de>=MEM.de&&MEM.vu, d0=neuf?MEM.vu-3*6e4:de, h=Date.now();
  var lu=await Promise.all([PFPRIVE.periode({get:function(u){ return gx(u,t); },base:"me/mailFolders/sentitems/messages",champ:"sentDateTime",de:d0,max:12,sel:"id,subject,bodyPreview,toRecipients,ccRecipients,sentDateTime,hasAttachments,isDraft,parentFolderId,webLink"}),
    PFPRIVE.suite({get:function(u){ return gx(u,t); },url:GR+"me/messages?$filter="+encodeURIComponent("receivedDateTime ge "+new Date(de).toISOString()+" and startswith(subject,'Non remis')")+"&$top=50",sel:"subject,receivedDateTime,bodyPreview,parentFolderId",max:12})]);
  lu[0].forEach(function(m){ var g=garder(m,A,o.test); if(g&&!MEM.L[g.id]) MEM.L[g.id]=g; });
  MEM.vu=h; if(!neuf) MEM.de=de;
  var L=Object.keys(MEM.L).map(function(k){ return MEM.L[k]; }).filter(function(m){ return m.t>=de; });
  refus(L,lu[1]);
  return finir(o,L,lus()); }
 function finir(o,L,l){ var r=juger({mails:L,lignes:o.lignes,tous:o.tous,pris:o.pris,non:o.non,A:MEM.A||ranger([]),lus:l,peutLire:!!o.demo||ordi()}); r.mails=L; r.revenus=L.filter(function(m){ return m.refuse&&(o.notes||[]).indexOf(m.cle)>=0; }); return r; }
 var revoir=function(o,mails){ return finir(o,mails,o.demo?o.demo.lus:lus()); };
 /* un mail revenu ne compte pas (l'alerte « Mail pas arrivé » dit déjà quoi faire) */
 function refus(L,V){ var obj=function(s){ return S(s).replace(/^(non remis|undeliverable|undelivered)\s*:?\s*/i,"").toLowerCase(); };
  L.forEach(function(m){ m.refuse=V.some(function(v){ var q=Date.parse(v.receivedDateTime)-m.t; return q>=-6e4&&q<2*864e5&&obj(v.subject)===m.objet.toLowerCase()&&(S(v.bodyPreview).indexOf("@")<0||S(v.bodyPreview).toLowerCase().indexOf(m.adr)>=0); }); }); }
 var script=function(u){ return new Promise(function(ok,ko){ var s=document.createElement("script"); s.src=new URL(u,ICI).href; s.onload=ok; s.onerror=function(){ ko(new Error("lecture indisponible")); }; document.head.appendChild(s); }); };
 async function pieces(m,t,D){ if(!window.PFSCANS) await script("scans-source.js"); if(!window.PFLECTURE) await script("scan-lecture.js");
  var P=(await gx(GR+"me/messages/"+encodeURIComponent(m.id)+"/attachments?$select=id,name,contentType,size,isInline",t)).value.filter(function(p){ return !p.isInline&&/fileAttachment/.test(p["@odata.type"]||"fileAttachment")&&(/pdf|image\/(jpe?g|png)/i.test(p.contentType||"")||/\.(pdf|jpe?g|png)$/i.test(p.name||""))&&p.size<15e6; })
   .sort(function(x,y){ return String(x.name).localeCompare(String(y.name),"fr",{numeric:true}); }), r={papiers:[],pages:0,nonLues:0,qui:null,t:Date.now()}, Q=[];
  if(!P.length||P.length>12) return {rate:true,t:Date.now()};
  for(var i=0;i<P.length;i++){ var x=await fetch(GR+"me/messages/"+encodeURIComponent(m.id)+"/attachments/"+encodeURIComponent(P[i].id)+"/$value",{headers:{Authorization:"Bearer "+t}}); if(!x.ok) throw new Error("Microsoft "+x.status);
   var l=await PFLECTURE.lire("mail:"+m.id+":"+i,new Uint8Array(await x.arrayBuffer()),D); r.pages+=l.n; r.nonLues+=(l.nonLues||[]).length; (l.papiers||[]).concat(PFLECTURE.duNom(P[i].name)).forEach(function(p){ if(r.papiers.indexOf(p)<0) r.papiers.push(p); });
   [l.qui,l.autre].forEach(function(q){ if(q&&!Q.some(function(z){ return PFLECTURE.meme(z,q); })) Q.push(q); }); }
  if(Q.length===1) r.qui={prenom:Q[0].prenom,nom:Q[0].nom}; else if(Q.length>1) r.rate=true;   /* deux noms dans le scan : on demande */
  if(PFLECTURE.oublier) PFLECTURE.oublier("mail:"+m.id); return r; }
 /* lire les scans qui manquent, un par un, puis juger à nouveau */
 async function lireScans(L,o,mails){ var l=o.demo?o.demo.lus:lus(), D=o.tous.map(function(d){ return d.court; });
  if(o.demo){ await new Promise(function(r){ setTimeout(r,o.demo.attente||1500); }); L.forEach(function(m){ l[m.id]=o.demo.scans[m.id]||{rate:true}; }); return finir(o,mails,l); }
  var t=await o.jeton(["Mail.ReadWrite"]); try{ for(var i=0;i<L.length&&i<6;i++){ try{ l[L[i].id]=await pieces(L[i],t,D); }catch(e){ console.warn("scan du mail",e); if(/Microsoft (401|429|5)/.test(e&&e.message)) throw e; l[L[i].id]={rate:true,t:Date.now()}; } } }
  finally{ if(window.PFLECTURE&&PFLECTURE.fermer) PFLECTURE.fermer(); ecrireK(KL,l); }
  return finir(o,mails,l); }
 window.PFPARTIS={juger:juger,gens:gens,voir:voir,revoir:revoir,lireScans:lireScans,garder:garder,ranger:ranger,couper:couper,demandes:function(s){ return demandes(mots(s)); },mairieDe:mairieDe,DEPUIS:DEPUIS,niveau:function(d,s){ return niveau(d,mots(s),MEM.A||{}); },inconnu:function(s){ return inconnu(mots(s),[],MEM.A||{}); }};
})();
