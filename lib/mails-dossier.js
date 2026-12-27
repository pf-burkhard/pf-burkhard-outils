/* 24/12/2026 (l'agence, carte « Mails rangés par dossier », en essai) : ✉️ les mails de contact@ rangés par défunt, avec la réponse depuis l'appli.
   Deux écrans, le même code : mails.html (toute la boîte) et la ligne « Mails » de la page d'un défunt (dossier.html).

   À QUI EST UN MAIL. Jamais deviné : au moindre doute il reste « à ranger », et une personne choisit.
     Sûr : · une personne l'a rangé (Journal), et toute la conversation suit ;
           · le prénom ET le NOM d'un seul défunt, collés l'un à l'autre, dans l'objet ou le début du texte ;
           · le NOM seul dans l'objet, écrit en MAJUSCULES ou après « Monsieur », « Madame », « famille »…, s'il n'y a qu'un dossier à ce nom ;
           · l'adresse de la famille notée au Journal, si elle ne sert qu'à un seul défunt et si le mail ne nomme personne d'autre.
     Pas sûr : deux défunts nommés, un homonyme, un autre prénom à côté du nom, un nom de naissance seul, la signature de l'expéditeur,
           un mail d'avant le décès, une adresse et un nom qui ne disent pas le même défunt.
     Un mail sans nom de défunt : d'une adresse personnelle = à ranger ; d'un fournisseur, d'une mairie… = « Autres mails ».

   RIEN n'est déplacé, classé ni marqué lu dans Outlook. Un rangement est une ligne au Journal (étape FIL) : le numéro de la conversation et le défunt,
     jamais l'objet, le texte ni l'adresse. Le contenu d'un mail n'est gardé ni au Journal ni sur l'appareil.
   Pas montrés : corbeille, indésirables, brouillons, objets « personnel », « privé », « confidentiel », mails entre nous, scans (page Scans),
     « Non remis » (lib/mail-refuse.js).
   Lu seulement avec le compte contact@. La fenêtre Microsoft ne s'ouvre jamais toute seule.
   Vie privée : l'équipe est prévenue AVANT la mise en service (C. trav. L. 1222-4) ; « à répondre » et « à ranger » comptent à partir de DEPUIS.

   27/12/2026 (suite, en essai) : une mairie réclame un papier (lib/demande-mairie.js) : même écran, même geste. Il part à l'adresse de l'Annuaire, s'il sert à l'acte qu'elle signe.
   27/12/2026 (« les familles d'abord », en essai) : une demande courante est reconnue (lib/demande-famille.js), la réponse est écrite et la bonne pièce jointe.
     La pièce ne part qu'à l'adresse notée au dossier. Sinon : on appelle la personne du dossier, au numéro du dossier. Une réponse qui promet une suite
     (« nous revenons vers vous ») laisse le mail dans « À répondre », marqué « à suivre », jusqu'à « C'est réglé » ou la réponse suivante.

     PFMAILS.juger(mails, defunts, rangements, o) → les conversations (simple calcul, testable)
     PFMAILS.rangements(lignes du Journal) · PFMAILS.boite(o) · PFMAILS.duDefunt(d, o) · PFMAILS.vue(el, fil, o) · PFMAILS.ligne(fil)
     o = {jeton(portées), demo, test, defunts, jou, noter(ligne), contexte(défunt) → {salut, mail, evts, fam, tel}} */
(function(){
 "use strict";
 if(window.PFMAILS) return;
 var GR="https://graph.microsoft.com/v1.0/", BOITE="contact@pf-burkhard.fr", J=864e5, JOURS=21, PAGES=10;
 var DEPUIS=Date.parse("2026-12-24T00:00:00+01:00");   /* à la mise en service : le jour où l'équipe est prévenue */
 var ICI=(document.currentScript&&document.currentScript.src)||location.href, BASE=new URL("../",ICI).href;
 var PERSO=/@(gmail|googlemail|orange|wanadoo|hotmail|outlook|live|msn|icloud|me|mac|yahoo|ymail|free|sfr|neuf|numericable|laposte|bbox|aol|gmx|web|t-online|proton|protonmail|pm|club-internet)\.(com|fr|de|net|me|lu|be)$/i;
 var SERVICE=/mairie|commune|etat-?civil|crema|krema|cimeti|paroisse|notaire|assur|pompes|funer|no-?reply|ne-?pas-?repondre|newsletter|noreply/i;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var N=function(s){ return window.PFNOM.norm(s); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var adr=function(r){ return S(r&&r.emailAddress&&r.emailAddress.address).toLowerCase(); }, nomAdr=function(r){ var n=S(r&&r.emailAddress&&r.emailAddress.name), a=adr(r); return n&&n.toLowerCase()!==a?n:a; };
 var notre=function(a){ return /@pf-burkhard\.fr$/.test(a); };
 var perso=function(a){ return PERSO.test(a)&&!SERVICE.test(a.split("@")[0]); };
 var dict=function(t){ var o={}; t.split(" ").forEach(function(x){ o[x]=1; }); return o; };
 /* les mots courants d'un mail, avec ou sans majuscule : à côté d'un nom, ce ne sont pas des prénoms */
 var VOC=dict("LE LA LES L UN UNE DES DU DE D ET OU A AU AUX EN SUR PAR POUR AVEC SANS DANS SES SON SA NOS NOTRE VOS VOTRE MON MA MES LEUR CE CETTE CES QUI QUE QUOI EST SERA AURA LIEU JE NOUS VOUS IL ELLE SUITE SELON CHEZ ENTRE VERS CAR SI NON OUI"
  +" TR RE FW FWD RV AW WG SCAN DOC DOCUMENT DOCUMENTS DOSSIER DOSSIERS PIECE PIECES JOINTE JOINTES JOINT JOINTS CI FICHIER PDF MAIL ENVOI COPIE COPIES IMAGE PHOTO PHOTOS PORTRAIT URGENT URGENTE IMPORTANT COMPLEMENT"
  +" BONJOUR BONSOIR MERCI CORDIALEMENT VOICI RETOUR REPONSE CONFIRMATION INFORMATION INFORMATIONS QUESTION SUJET OBJET CONCERNANT CONCERNE RELANCE RAPPEL PROJET"
  +" DEMANDE AUTORISATION FERMETURE CERCUEIL CREMATION INHUMATION ENTERREMENT OBSEQUES CEREMONIE HOMMAGE DECES DC DCD DECEDE DECEDEE DEFUNT DEFUNTE FEU FEUE DECLARATION CERTIFICAT ACTE ACTES LIVRET FAMILLE POUVOIR"
  +" URNE URNES CENDRES COLUMBARIUM CAVEAU TOMBE MONUMENT GRAVURE PLAQUE MEDAILLON FLEURS COURONNE AVIS NECROLOGIE FAIRE PART TEXTE FACTURE DEVIS ACOMPTE REGLEMENT PAIEMENT CONTRAT COMMANDE BON"
  +" MAIRIE MAIRE ETAT CIVIL SERVICE COMMUNE VILLE MONSIEUR MADAME MADEMOISELLE M MR MM MME MMES MLLE NEE NE EPOUSE VEUVE VVE PERE MERE MAMAN PAPA FRERE SOEUR MARI FEMME FILS FILLE ONCLE TANTE"
  +" HEURE HEURES H DATE JOUR LUNDI MARDI MERCREDI JEUDI VENDREDI SAMEDI DIMANCHE JANVIER FEVRIER MARS AVRIL MAI JUIN JUILLET AOUT SEPTEMBRE OCTOBRE NOVEMBRE DECEMBRE"
  +" BURKHARD BURKHARDT PF POMPES FUNEBRES EQUIPE AGENCE BEHREN FORBACH SARREBRUCK AVOLD SAINT TEST");
 var INTRO=dict("MONSIEUR MADAME MADEMOISELLE M MR MM MME MMES MLLE FAMILLE DEFUNT DEFUNTE DOSSIER OBSEQUES DECES FEU FEUE");

 /* ---------- à qui ? (calculs) ---------- */
 /* les mots d'un texte : n = en majuscules sans accents ni tiret ; haut = écrit tout en majuscules ; cap = commence par une majuscule ; col = rien d'autre qu'une espace avant lui */
 function mots(t){ var L=[], r=/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu, m, fin=0; t=String(t||"");
  while((m=r.exec(t))){ var o=m[0], av=t.slice(fin,m.index), n=N(o).replace(/ /g,""); fin=m.index+o.length; if(!n) continue;
   var e=/^(l|d|s|n|j|qu)['’](.+)$/i.exec(o); if(e&&!/^d$/i.test(e[1])){ o=e[2]; n=N(o).replace(/ /g,""); }   /* « l'urne » ; « d'Angelo » reste entier */
   L.push({n:n,o:o,haut:o.length>1&&o===o.toUpperCase()&&/\p{L}/u.test(o),cap:/^\p{Lu}/u.test(o),col:!!L.length&&/^[ \t\u00a0]*$/.test(av)}); }
  return L; }
 var colle=function(s){ return N(s).replace(/ /g,""); };
 /* où ces lettres se lisent, mots collés ou séparés : [[premier, dernier]…] */
 function places(T,c,max){ var R=[]; if(!c) return R; for(var i=0;i<T.length;i++) for(var k=0,x="";k<max&&i+k<T.length;k++){ if(k&&!T[i+k].col) break; x+=T[i+k].n; if(x===c){ R.push([i,i+k]); break; } if(x.length>=c.length) break; } return R; }
 var inconnu=function(w){ return !!w&&w.cap&&/^[A-Z]{2,}$/.test(w.n)&&!VOC[w.n]; };   /* un autre prénom, une autre moitié de nom ? */
 /* 3 = prénom et NOM, sans rien d'autre autour · 2 = NOM seul, bien écrit comme un nom · 1 = peut-être · 0 = non */
 function niveau(d,T){ var c=d._c||(d._c={n:colle(d.nom),p:colle(d.prenom),e:colle(d.nee),nm:N(d.nom).split(" ").length+1,pm:N(d.prenom).split(" ").length+1}), n=c.n, p=c.p, nm=c.nm, pm=c.pm, r=0; if(n.length<2) return 0;
  if(T.tout==null) T.tout=T.map(function(x){ return x.n; }).join(""); if(T.tout.indexOf(n)<0&&(c.e.length<3||T.tout.indexOf(c.e)<0)) return 0;
  if(p) [[p,n,pm,nm],[n,p,nm,pm]].forEach(function(z){ places(T,z[0],z[2]).forEach(function(a){ places(T,z[1],z[3]).forEach(function(b){
    if(b[0]!==a[1]+1||!T[b[0]].col) return; var g=T[a[0]].col?T[a[0]-1]:null, h=T[b[1]+1]&&T[b[1]+1].col?T[b[1]+1]:null; r=Math.max(r,inconnu(g)||inconnu(h)?1:3); }); }); });
  if(r===3) return 3;
  places(T,n,nm).forEach(function(a){ var g=T[a[0]].col?T[a[0]-1]:null, h=T[a[1]+1]&&T[a[1]+1].col?T[a[1]+1]:null, w=T[a[0]];
   var net=n.length>2&&!VOC[n]&&(T.slice(a[0],a[1]+1).every(function(x){ return x.haut; })||(w.cap&&g&&INTRO[g.n]))&&!inconnu(g)&&!inconnu(h);
   if(net) r=Math.max(r,2); else if(w.cap&&!VOC[n]) r=Math.max(r,1); });
  if(!r&&c.e.length>2&&places(T,c.e,3).some(function(a){ return T[a[0]].cap&&!VOC[T[a[0]].n]; })) r=1;
  return r; }

 var PRIVE=/\b(personnel(le)?|priv[ée]e?|confidentiel(le)?)\b/i, REFUS=/^(non remis|undeliverable|undelivered|mail delivery|delivery status)/i, SCANS=/^((tr|fw|fwd|re)\s*:\s*)*scan\b/i;
 function garder(m){ if(!m||m.isDraft||!m.conversationId) return false; var de=adr(m.from), o=S(m.subject); if(PRIVE.test(o)||REFUS.test(o)||SCANS.test(o)) return false;
  var ext=[de].concat((m.toRecipients||[]).map(adr),(m.ccRecipients||[]).map(adr)).filter(function(a){ return a&&!notre(a); }); return !!de&&ext.length>0; }
 var quand=function(m){ return Date.parse(m.receivedDateTime||m.sentDateTime||0)||0; };

 /* le Journal → ce que l'équipe a déjà décidé, conversation par conversation (la dernière ligne gagne) */
 function rangements(L){ var R={}; (L||[]).filter(function(f){ return f&&f.Etape==="FIL"; }).slice().sort(function(a,b){ return (Date.parse(a.Quand||0)||0)-(Date.parse(b.Quand||0)||0); }).forEach(function(f){
   var m={}; S(f.Motif).split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) m[x.slice(0,i)]=x.slice(i+1); }); if(!m.fil) return; var r=R[m.fil]=R[m.fil]||{non:{}}, k=window.PFNOM.cle(S(f.Title).replace(/^SUPPRIMER TEST\s+/i,""));
   if(m.pour) { r.pour=k; r.hors=false; delete r.non[k]; } else if(m.hors){ r.pour=""; r.hors=true; } else if(m.non) r.non[k]=1; else if(m.oui) delete r.non[k];
   else if(m.annule){ r.pour=""; r.hors=false; } if(m.vu) r.vu=Date.parse(m.vu)||0; if(m.pasvu) r.vu=0; if(m.suite) r.suite=Date.parse(f.Quand||0)||0; else if(m.vu) r.suite=0; });
  return R; }

 /* mails = réponses de Microsoft ; D = [{k, prenom, nom, nee, dd, mails:[adresses de la famille]}] */
 function juger(L,D,R,o){ o=o||{}; R=R||{}; var dep=o.depuis==null?DEPUIS:o.depuis, F={}, ordre=[], vus={};
  L.filter(garder).forEach(function(m){ if(vus[m.id]) return; vus[m.id]=1; var c=m.conversationId; if(!F[c]){ F[c]={c:c,mails:[]}; ordre.push(c); } F[c].mails.push(m); });
  /* deux fiches du même défunt (doublon) = un seul ; deux défunts du même nom et prénom, décédés à deux dates = jamais sûr */
  var parK={}, U=[]; D.forEach(function(d){ if(!d.k||!S(d.nom)) return; var a=parK[d.k]; if(!a){ a=parK[d.k]=Object.assign({},d,{_c:null,_m:null,mails:(d.mails||[]).slice()}); U.push(a); return; }
    if(a.dd&&d.dd&&a.dd!==d.dd) a.double=true; a.dd=a.dd||d.dd; a.mails=a.mails.concat(d.mails||[]); });
  var memeNom={}; U.forEach(function(d){ var v={}; [d.nom,d.nee].concat(N(d.nom).split(" ").filter(function(w){ return w.length>3; })).forEach(function(x){ var c=colle(x); if(c&&!v[c]){ v[c]=1; memeNom[c]=(memeNom[c]||0)+1; } }); });
  var parAdr={}; U.forEach(function(d){ d.mails.forEach(function(a){ a=S(a).toLowerCase(); if(a) (parAdr[a]=parAdr[a]||{})[d.k]=1; }); });
  return ordre.map(function(c){ var f=F[c], r=R[c]||{non:{}}; f.mails.sort(function(a,b){ return quand(a)-quand(b); });
    var recus=f.mails.filter(function(m){ return !notre(adr(m.from)); }), der=f.mails[f.mails.length-1], dr=recus[recus.length-1]; f.der=der; f.t=quand(der); f.recu=dr||null; f.objet=S((dr||der).subject).replace(/^((re|tr|fw|fwd|aw|wg|rv)\s*:\s*)+/i,"")||"Sans objet";
    f.qui=dr?{nom:nomAdr(dr.from),a:adr(dr.from)}:(function(){ var x=(der.toRecipients||[]).filter(function(y){ return !notre(adr(y)); })[0]||(der.ccRecipients||[])[0]; return {nom:nomAdr(x),a:adr(x)}; })(); f.sens=dr?"recu":"envoye"; f.pj=f.mails.some(function(m){ return m.hasAttachments; });
    var sur={}, peut={}, parNom=false;
    f.mails.forEach(function(m){ var de=adr(m.from), pro=!notre(de)&&!perso(de), T1=mots(m.subject), T2=mots(m.bodyPreview), sig=colle(m.from&&m.from.emailAddress&&m.from.emailAddress.name), dom=colle(de.split("@")[1]);
      U.forEach(function(d){ var a=niveau(d,T1), b=niveau(d,T2), n; if(!a&&!b) return; n=d._c.n;
        if(d.dd&&quand(m)<Date.parse(d.dd)-2*J){ peut[d.k]=Math.max(peut[d.k]||0,1); return; }
        /* le fils porte le même nom que son père : lu seulement dans le texte, ce peut être sa signature */
        if(b===3&&!notre(de)&&(sig===n+d._c.p||sig===d._c.p+n)) b=1;
        if(a===2&&(memeNom[n]>1||(pro&&(sig.indexOf(n)>=0||dom.indexOf(n)>=0)))) a=1;
        if(d.double) a=Math.min(a,1), b=Math.min(b,1);
        if(a>=2||b===3){ sur[d.k]=1; parNom=true; } else peut[d.k]=Math.max(peut[d.k]||0,a===1?2:1); }); });
    /* l'adresse de la famille */
    var ad={}; f.mails.forEach(function(m){ [adr(m.from)].concat((m.toRecipients||[]).map(adr)).forEach(function(a){ if(a&&!notre(a)&&parAdr[a]) Object.keys(parAdr[a]).forEach(function(k){ ad[k]=1; }); }); });
    var ka=Object.keys(ad), ks=Object.keys(sur);
    if(!ks.length&&ka.length===1&&!Object.keys(peut).some(function(k){ return k!==ka[0]&&peut[k]>1; })) sur[ka[0]]=1;
    else if(ks.length&&ka.length&&!ka.some(function(k){ return sur[k]; })) ka.forEach(function(k){ sur[k]=1; });   /* le nom et l'adresse ne disent pas la même chose */
    else ka.forEach(function(k){ if(!sur[k]) peut[k]=3; });
    /* l'expéditeur porte le nom d'un défunt : proposé, jamais sûr */
    if(f.qui&&dr&&perso(f.qui.a)){ var Q=N(f.qui.nom).split(" "), mn=function(d){ return d._m||(d._m=N(d.nom).split(" ")); }; U.forEach(function(d){ if(!sur[d.k]&&!peut[d.k]&&mn(d).some(function(w){ return w.length>2&&Q.indexOf(w)>=0; })) peut[d.k]=1; }); }
    ks=Object.keys(sur).filter(function(k){ return !r.non[k]; });
    var C=ks.concat(Object.keys(peut).filter(function(k){ return !sur[k]&&!r.non[k]; }).sort(function(a,b){ return peut[b]-peut[a]||String(parK[b].dd||"").localeCompare(String(parK[a].dd||"")); }));
    f.main=false; f.dos=null; f.cands=C.map(function(k){ return parK[k]; });
    if(r.pour&&parK[r.pour]){ f.dos=parK[r.pour]; f.main=true; f.type="dossier"; }
    else if(r.hors){ f.main=true; f.type="autre"; }
    else if(ks.length===1){ f.dos=parK[ks[0]]; f.type="dossier"; }
    else f.type=dr&&(C.length||perso(f.qui.a))&&quand(dr)>=dep?"ranger":"autre";
    f.attend=f.type==="dossier"&&!!dr&&der===dr&&quand(dr)>=dep&&!(r.vu&&r.vu>=quand(dr));
    /* nous avons promis de revenir vers la famille : à suivre, tant que rien d'autre n'est parti ni arrivé */
    f.suivre=f.type==="dossier"&&!!dr&&!!r.suite&&notre(adr(der.from))&&quand(der)<=r.suite+3e5; if(f.suivre) f.attend=true;
    return f; }).sort(function(a,b){ return b.t-a.t; }); }

 /* ---------- lecture (Microsoft) ---------- */
 var ENT={Prefer:'IdType="ImmutableId", outlook.body-content-type="text"'};   /* un mail déplacé par le tri garde son numéro */
 async function gx(m,u,t,b){ var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},ENT,b?{"Content-Type":"application/json"}:{}),body:b?JSON.stringify(b):undefined,cache:"no-store"});
  if(!r.ok){ var e=new Error("Mails "+r.status); e.status=r.status; throw e; } if(r.status===202||r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 var SEL="$select=id,conversationId,subject,bodyPreview,from,toRecipients,ccRecipients,receivedDateTime,sentDateTime,isDraft,parentFolderId,hasAttachments,webLink";
 /* seulement contact@, jamais la boîte de quelqu'un ; ni corbeille ni indésirables */
 async function prete(o){ var t=await o.jeton(["Mail.ReadWrite"]); if(o._jetes) return t;
  var me=await gx("GET",GR+"me?$select=mail,userPrincipalName",t); if([me.mail,me.userPrincipalName].map(function(x){ return S(x).toLowerCase(); }).indexOf(BOITE)<0){ var e=new Error("autre boîte"); e.autre=true; throw e; }
  o._jetes=(await Promise.all(["deleteditems","junkemail"].map(function(f){ return gx("GET",GR+"me/mailFolders/"+f+"?$select=id",t).then(function(x){ return x.id; }); }))); return t; }
 async function pages(u,t,max){ var L=[],n=0; while(u&&n++<max){ var j=await gx("GET",u,t); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } L.coupe=!!u; return L; }
 var bons=function(L,o){ return L.filter(function(m){ return o._jetes.indexOf(m.parentFolderId)<0; }); };
 var opt=function(o){ return {depuis:o.demo?0:o.depuis}; };
 /* toute la boîte, 3 semaines : → {fils, avant: date du plus vieux mail lu si la lecture a été coupée} */
 async function boite(o){ if(o.demo){ await pause(350); return {fils:juger(exemples(),o.defunts,rangements(o.jou()),opt(o))}; }
  var t=await prete(o), L=await pages(GR+"me/messages?$filter="+encodeURIComponent("receivedDateTime ge "+new Date(Date.now()-JOURS*J).toISOString())+"&$orderby="+encodeURIComponent("receivedDateTime desc")+"&"+SEL+"&$top=250",t,PAGES);
  o._brut=bons(L,o); return {fils:juger(o._brut,o.defunts,rangements(o.jou()),opt(o)),avant:L.coupe&&L.length?quand(L[L.length-1]):0}; }
 /* les mails d'un défunt, sans limite de date : son nom, l'adresse de sa famille, et ce qui a été rangé à la main → {siens, peut} */
 async function duDefunt(d,o){ var R=rangements(o.jou()), L;
  if(o.demo){ await pause(250); L=exemples(); }
  else { var t=await prete(o), q=[S(d.nom)], nu=S(d.nom).normalize("NFD").replace(/[\u0300-\u036f]/g,""); if(nu!==q[0]) q.push(nu); (d.mails||[]).slice(0,3).forEach(function(a){ q.push("participants:"+a); });
   var u=q.map(function(x){ return pages(GR+"me/messages?$search="+encodeURIComponent('"'+x.replace(/["\\]/g," ")+'"')+"&"+SEL+"&$top=100",t,2); });
   Object.keys(R).filter(function(c){ return R[c].pour===d.k; }).slice(-15).forEach(function(c){ u.push(pages(GR+"me/messages?$filter="+encodeURIComponent("conversationId eq '"+c.replace(/'/g,"''")+"'")+"&"+SEL+"&$top=50",t,1)); });
   L=bons([].concat.apply([],await Promise.all(u)),o); o._brut=L; }
  return tri(juger(L,o.defunts,R,opt(o)),d); }
 function tri(F,d){ return {siens:F.filter(function(f){ return f.dos&&f.dos.k===d.k; }),peut:F.filter(function(f){ return f.type==="ranger"&&f.cands.some(function(c){ return c.k===d.k; }); })}; }
 /* une conversation en entier : seulement ce que chacun a écrit, sans les mails recopiés dessous */
 async function lireFil(f,o){ if(o.demo){ await pause(200); return f.mails.map(function(m){ return {m:m,t:m._t||m.bodyPreview,pj:m._pj||[]}; }).concat((o._partis&&o._partis[f.c])||[]); }
  var t=await prete(o), j=await pages(GR+"me/messages?$filter="+encodeURIComponent("conversationId eq '"+f.c.replace(/'/g,"''")+"'")+"&"+SEL+",uniqueBody&$expand="+encodeURIComponent("attachments($select=id,name,contentType,size,isInline)")+"&$top=50",t,2);
  return bons(j,o).filter(function(m){ return !m.isDraft; }).sort(function(a,b){ return quand(a)-quand(b); }).map(function(m){ return {m:m,t:String(m.uniqueBody&&m.uniqueBody.content||m.bodyPreview||"").replace(/\r/g,"").replace(/\[cid:[^\]]*\]/g,"").replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n").trim(),
    pj:(m.attachments||[]).filter(function(p){ return !(/^image\//i.test(p.contentType||"")&&((+p.size||0)<9000||/logo|signature|^outlook-/i.test(p.name||""))); }).map(function(p){ return {id:p.id,nom:S(p.name)||"Pièce jointe",type:S(p.contentType),m:m.id}; })}; }); }
 async function octets(p,o){ if(p.demo) return p.demo(); var t=await prete(o), r=await fetch(GR+"me/messages/"+encodeURIComponent(p.m)+"/attachments/"+encodeURIComponent(p.id)+"/$value",{headers:Object.assign({Authorization:"Bearer "+t},ENT)}); if(!r.ok) throw new Error("Pièce "+r.status); return new Uint8Array(await r.arrayBuffer()); }
 var pause=function(n){ return new Promise(function(ok){ setTimeout(ok,n); }); };

 /* ---------- ranger, répondre ---------- */
 function ecrire(o,f,d,quoi,lib){ return o.noter({nom:d?S(d.prenom+" "+d.nom):"Mails",dossierId:d&&d.id||0,etape:"FIL",libelle:lib,etat:"Fait",motif:"fil="+f.c+";"+quoi}); }
 var ranger=function(o,f,d){ return ecrire(o,f,d,"pour=1","Mail rangé"); }, horsDossier=function(o,f){ return ecrire(o,f,null,"hors=1","Mail sans défunt"); },
  annuler=function(o,f,d){ return ecrire(o,f,d,"annule=1","Rangement annulé"); }, vu=function(o,f){ return ecrire(o,f,f.dos,"vu="+f.recu.receivedDateTime,"Mail sans réponse à faire"); }, pasVu=function(o,f){ return ecrire(o,f,f.dos,"pasvu=1","Mail à répondre"); },
  aSuivre=function(o,f){ return ecrire(o,f,f.dos,"suite=1","Mail à suivre"); };

 var html=function(t){ return String(t).trim().split(/\n{2,}/).map(function(p){ return "<p style=\"margin:0 0 10px\">"+esc(p).replace(/\n/g,"<br>")+"</p>"; }).join(""); };
 /* la réponse part dans la même conversation : brouillon créé par Outlook (l'ancien mail dessous), texte et signature, puis envoi.
    Un échec avant l'envoi : le brouillon est retiré, rien n'est parti. */
 async function repondre(o,f,m,texte,aussi,P){ P=P||[]; if(o.demo){ await pause(500); (o._partis=o._partis||{}); (o._partis[f.c]=o._partis[f.c]||[]).push({m:{id:"x"+Date.now(),from:{emailAddress:{name:"Pompes Funèbres BURKHARD",address:BOITE}},toRecipients:[m.from],receivedDateTime:new Date().toISOString()},t:texte,pj:P.map(function(p,i){ return {id:"d"+i,nom:p.t+".pdf",type:"application/pdf",demo:function(){ return lirePiece(p,o); }}; })}); return; }
  var t=await prete(o), ts=await o.jeton(["Mail.Send"]), test="", j=null; if(o.test){ test=S(new URLSearchParams(location.search).get("test")); if(!PFCONFIRME.MAIL_OK.test(test)) throw new Error("essai sans adresse (?test=vous@exemple.fr)"); }
  var E=Object.assign({},ENT,{Prefer:'IdType="ImmutableId", outlook.body-content-type="html"'}), B;
  var OC=[]; for(var q=0;q<P.length;q++) OC.push(await lirePiece(P[q],o)); if(OC.reduce(function(n,b){ return n+b.length; },0)>(window.PFPAPIERS?PFPAPIERS.LIMITE:2e7)) throw new Error("pièce trop lourde");
  try{ var r=await fetch(GR+"me/messages/"+encodeURIComponent(m.id)+"/createReply",{method:"POST",headers:Object.assign({Authorization:"Bearer "+t,"Content-Type":"application/json"},E),body:"{}"}); if(!r.ok) throw new Error("brouillon "+r.status); j=await r.json(); B=GR+"me/messages/"+encodeURIComponent(j.id);
   /* « Répondre à » peut cacher une autre adresse : une pièce ne part qu'à celle qu'on a vérifiée */
   if(P.length){ var va=(j.toRecipients||[]).map(adr); if(va.length!==1||va[0]!==f.qui.a||(j.ccRecipients||[]).length) throw Object.assign(new Error("autre adresse"),{ailleurs:true}); }
   var c=String(j.body&&j.body.content||""), i=c.search(/<body[^>]*>/i), k=i<0?0:i+/<body[^>]*>/i.exec(c)[0].length, mien='<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.45">'+html(texte)+"</div>"+PFCONFIRME.signature()+"<br>";
   var X={body:{contentType:"HTML",content:c.slice(0,k)+mien+c.slice(k)}}; if(test){ X.subject="TEST – "+S(j.subject); X.toRecipients=[{emailAddress:{address:test}}]; X.ccRecipients=[]; } else if(aussi.length) X.ccRecipients=(j.ccRecipients||[]).concat(aussi.map(function(x){ return {emailAddress:{address:x.a,name:x.nom}}; }));
   await gx("PATCH",B,t,X); var G=await PFCONFIRME.logo(); for(var n=0;n<G.length;n++) await gx("POST",B+"/attachments",t,G[n]); if(P.length) await PFPAPIERS.joindre(B,t,P,OC,f.dos?S(f.dos.prenom+" "+f.dos.nom):""); }
  catch(e){ if(B) try{ await gx("DELETE",B,t); }catch(x){ console.warn("brouillon",x); } throw e; }
  try{ await gx("POST",B+"/send",ts); }
  catch(e){ if(e.status){ try{ await gx("DELETE",B,t); }catch(x){ console.warn("brouillon",x); } throw e; } var z=new Error("coupure"); z.doute=true; throw z; } }

 /* les octets d'une pièce : son dossier, un fichier ajouté à la main, ou un mail déjà parti */
 function lirePiece(p,o){ return p.b?Promise.resolve(p.b):p.mail?octets(p.mail,o).then(function(b){ return p.b=b; }):PFPAPIERS.octets(p,o); }
 /* les pièces déjà parties à cette adresse, pour ce défunt : c'est là qu'on retrouve une facture envoyée depuis AVA ou Outlook */
 async function dejaPartis(o,f){ if(o.demo) return []; var t=await prete(o), a=f.qui.a, L=bons(await pages(GR+"me/messages?$search="+encodeURIComponent('"participants:'+a+'"')+"&"+SEL+"&$top=100",t,2),o);
  var ok={}; juger(L.concat((o._brut||[]).filter(function(m){ return m.conversationId===f.c; })),o.defunts,rangements(o.jou()),opt(o)).forEach(function(x){ if(x.dos&&x.dos.k===f.dos.k) ok[x.c]=1; });
  L=L.filter(function(m){ var v=(m.toRecipients||[]).map(adr); return ok[m.conversationId]&&notre(adr(m.from))&&m.hasAttachments&&v.indexOf(a)>=0; }).sort(function(x,y){ return quand(y)-quand(x); }).slice(0,12);
  var R=await Promise.all(L.map(function(m){ return gx("GET",GR+"me/messages/"+encodeURIComponent(m.id)+"/attachments?$select=id,name,contentType,size,isInline",t).then(function(j){ var P=(j.value||[]).filter(function(p){ return !p.isInline&&!/logo|signature|^outlook-/i.test(p.name||""); });
    return P.map(function(p){ return {k:p.id,nomF:S(p.name),mime:S(p.contentType),taille:+p.size||0,objet:S(m.subject),seule:P.length===1,date:"Déjà envoyé à cette adresse le "+dateJ(quand(m)),mail:{m:m.id,id:p.id}}; }); }); }));
  return [].concat.apply([],R); }
 var dateJ=function(t){ var d=new Date(t); return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0"); };

 /* les réponses toutes prêtes, d'après le dossier et l'expéditeur */
 var JS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var h2=function(d){ return d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""); }, j2=function(d){ return JS[d.getDay()]+" "+(d.getDate()===1?"1er":d.getDate())+" "+MS[d.getMonth()]; };
 var evt=function(e){ return "• "+e.type+" : "+j2(e.quand)+" à "+h2(e.quand)+(e.lieu?", "+e.lieu:""); }, CODE=/[?&]code\b/.test(location.search);
 function modeles(f,x,photo){ var fam=perso(f.qui.a), salut="Bonjour"+(x&&x.salut&&x.mail&&x.mail===f.qui.a?" "+x.salut:"")+",", fin=fam?"\n\nPrenez soin de vous.":"", L=[];
  var ajoute=function(k,t,c){ L.push({k:k,t:t,c:salut+"\n\n"+c+fin}); };
  if(photo) ajoute("photo","Photo reçue",fam?"Nous avons bien reçu la photo, merci beaucoup.":"Photo bien reçue, merci beaucoup.");
  ajoute("recu","Bien reçu",fam?"Nous avons bien reçu votre mail, merci. Nous nous en occupons.":"Bien reçu, merci beaucoup.");
  if(fam) ajoute("appel","On vous appelle","Merci pour votre mail. Nous vous appelons dans la journée pour en parler ensemble.");
  var E=(x&&x.evts||[]).filter(function(e){ return e.quand>new Date(); }); if(E.length) ajoute("heures","Jour et heure",(fam?"Voici ce qui est prévu pour "+(x.qui||"votre proche")+" :":"Voici ce qui est prévu :")+"\n"+E.map(evt).join("\n"));
  L.vide=salut+"\n\n"+fin; return L; }

 /* ---------- à l'écran ---------- */
 function style(){ if(document.getElementById("pfmlS")) return; var s=document.createElement("style"); s.id="pfmlS"; s.textContent=
  ".pfml{color:#1d1d1f;font:17px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;text-align:left}.pfml [hidden]{display:none!important}"
  +".mlL{display:flex;gap:12px;align-items:flex-start;width:100%;min-height:72px;padding:13px 16px;border:0;border-top:1px solid #f0f0f2;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.mlL:first-child{border-top:0}.mlL[aria-current=true]{background:#eaf3ff}.mlL .mlp{flex:none;width:10px;height:10px;margin-top:8px;border-radius:50%}.mlL .mlp.mlb{background:#0071e3}.mlL .mlp.mlr{background:#e08a00}"
  +".mlL .mlt{flex:1;min-width:0}.mlL .ml1{display:flex;gap:10px;align-items:baseline}.mlL b{flex:1;min-width:0;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mlL time{flex:none;color:#6e6e73;font-size:15px}.mlL .mlo,.mlL .mla{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}.mlL .mla{color:#6e6e73;font-size:15px}"
  +".pfml .te{display:flex;gap:12px;align-items:flex-start;margin:0 0 14px}.pfml .te>div{flex:1;min-width:0}.pfml .te h2{margin:0!important;font-size:24px!important;line-height:1.2;letter-spacing:-.01em;overflow-wrap:anywhere}.pfml .te p{margin:4px 0 0;color:#6e6e73;font-size:16px;overflow-wrap:anywhere}"
  +".pfml .rg{display:flex;align-items:center;flex-wrap:wrap;gap:2px 10px;margin:0 0 14px;font-size:16px}.pfml .rg a{color:#0060c0;font-weight:650;text-decoration:none;display:inline-flex;align-items:center;min-height:44px}.pfml .ln{min-height:44px;padding:0 4px;border:0;background:none;color:#0060c0;font:inherit;font-size:16px;font-weight:600;cursor:pointer}"
  +".pfml .q{background:#fff4e5;border-radius:18px;padding:16px 18px;margin:0 0 16px}.pfml .q>b{display:block;font-size:19px;margin:0 0 10px;color:#1d1d1f}.pfml .q .pu{display:flex;flex-wrap:wrap;gap:8px}.pfml .q .pu button{min-height:52px;padding:6px 16px;border:1.5px solid #e6d3b8;border-radius:14px;background:#fff;color:#1d1d1f;font:inherit;font-weight:650;line-height:1.2;text-align:left;cursor:pointer}.pfml .q .pu small{display:block;font-weight:500;font-size:14.5px;color:#6e6e73}"
  +".pfml .q label{display:block;margin:14px 0 6px;font-size:15px;font-weight:600;color:#6e6e73}.pfml .q input{display:block;box-sizing:border-box;width:100%;min-height:50px;padding:10px 14px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:inherit;font:inherit}.pfml .q .pu+label{margin-top:16px}.pfml .q .tr{margin-top:8px}"
  +".pfml .ms{border:1px solid #ececf0;border-radius:18px;background:#fff;padding:14px 18px;margin:0 0 10px}.pfml .ms.no{background:#f2f7ff;border-color:#dbe9fb}.pfml .ms summary{display:flex;gap:10px;align-items:baseline;list-style:none;cursor:pointer;min-height:28px}.pfml .ms summary::-webkit-details-marker{display:none}.pfml .ms summary b{flex:0 1 auto;min-width:0;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:650}.pfml .ms summary span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#6e6e73;font-size:15px}.pfml .ms[open] summary span{display:none}.pfml .ms summary time{flex:none;margin-left:auto;color:#6e6e73;font-size:15px}"
  +".pfml .co{margin:10px 0 2px;white-space:pre-wrap;overflow-wrap:anywhere}.pfml .pj{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.pfml .pj button,.pfml .pj a{display:inline-flex;align-items:center;max-width:100%;min-height:44px;padding:0 14px;border:1.5px solid #dcdce1;border-radius:12px;background:#fff;color:#0060c0;font:inherit;font-size:16px;font-weight:600;text-decoration:none;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
  +".pfml .re{margin-top:16px}.pfml .re .pu{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.pfml .re .pu button{min-height:44px;padding:0 14px;border:1.5px solid #dcdce1;border-radius:14px;background:#fff;color:inherit;font:inherit;font-size:16px;font-weight:600;cursor:pointer}.pfml .re .pu button[aria-pressed=true]{border-color:#0071e3;background:#eaf3ff;color:#0058b0}"
  +".pfml textarea{display:block;box-sizing:border-box;width:100%;min-height:190px;padding:14px 16px;border:1px solid #d2d2d7;border-radius:16px;background:#fff;color:#000;font:17px/1.5 Calibri,Arial,sans-serif;resize:none;overflow:hidden}.pfml .sg{pointer-events:none;zoom:.8;padding:0 18px;overflow:hidden;color:#000}.pfml .au{display:flex;align-items:center;gap:10px;min-height:44px;font-size:16px}.pfml .au input{width:22px;height:22px;accent-color:#0071e3}"
  +".pfml .bt{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}.pfml .er{flex:1 0 100%;color:#8a4b00;font-weight:600;font-size:16px}.pfml .er:empty{display:none}.pfml .b{min-height:52px;padding:0 22px;border:1.5px solid #dcdce1;border-radius:14px;background:#fff;color:#0060c0;font:inherit;font-weight:650;cursor:pointer}.pfml .b.go{border-color:#0071e3;background:#0071e3;color:#fff;padding:0 30px}.pfml .b:disabled{border-color:#e4e5ea;background:#e4e5ea;color:#6b7080;cursor:default}"
  +".pfml .de{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:16px;color:#6e6e73}.pfml .de b{color:#1d1d1f;font-weight:650}.pfml .pc{display:flex;gap:14px;align-items:center;border:1px solid #ececf0;border-radius:16px;background:#fff;padding:10px 12px;margin:0 0 10px}.pfml .pc .vg{flex:none;width:64px;height:84px;padding:0;border:1px solid #dcdce1;border-radius:8px;background:#f5f5f7 center top/cover no-repeat;cursor:pointer}.pfml .pc>div{flex:1;min-width:0}.pfml .pc b{display:block;font-weight:650;overflow-wrap:anywhere}.pfml .pc small{display:block;color:#6e6e73;font-size:15px}.pfml .pc .x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:none;color:#6e6e73;font-size:18px;cursor:pointer}"
  +".pfml .q .pu button[aria-pressed=true]{border-color:#0071e3;background:#eaf3ff;color:#0058b0}.pfml .q p{margin:-4px 0 12px;font-size:16px;overflow-wrap:anywhere}.pfml .q .tl{display:inline-flex;align-items:center;min-height:52px;margin:0 0 12px;color:#0060c0;font-weight:700;font-size:20px;text-decoration:none}.pfml .md{background:#f5f5f7;border-radius:16px;padding:12px 16px;margin:0 0 10px;font-size:16px}.pfml .md b{font-size:20px;letter-spacing:.06em}"
  +".pfml .vi{color:#6e6e73;margin:14px 0}.pfml .at{color:#8a4b00;font-weight:600;margin:14px 0}.pfml button:focus-visible,.pfml input:focus-visible,.pfml textarea:focus-visible,.mlL:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:-2px}"
  +"#pfmlT{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10001;display:flex;align-items:center;gap:14px;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;padding:6px 8px 6px 18px;border-radius:16px;background:#fff;color:#177a37;font:600 16px/1.3 -apple-system,'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.2)}#pfmlT.at{color:#8a4b00}dialog #pfmlT{bottom:auto;top:max(4px,env(safe-area-inset-top))}#pfmlT button{min-height:44px;padding:0 14px;border:0;background:none;color:#0060c0;font:inherit;cursor:pointer}#pfmlT span:only-child{padding:10px 10px 10px 0}"
  +"@media(max-width:820px){.pfml .bt .b{flex:1 1 auto;padding:0 14px;white-space:nowrap}.pfml .bt .b.go{flex:2;padding:0 12px}.pfml .te h2{font-size:22px!important}.pfml .ms{padding:12px 14px}}";
  document.head.appendChild(s); }
 var minuit=function(x){ x=new Date(x); x.setHours(0,0,0,0); return +x; };
 function dateC(t){ var d=new Date(t), n=Math.round((minuit(Date.now())-minuit(t))/J); return n===0?h2(d):n===1?"hier":n<7?JS[d.getDay()].slice(0,3)+".":String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0"); }
 function dateL(t){ var d=new Date(t), n=Math.round((minuit(Date.now())-minuit(t))/J); return (n===0?"aujourd'hui":n===1?"hier":j2(d))+" à "+h2(d); }
 var nomD=function(d){ return S(S(d.prenom)+" "+S(d.nom).toUpperCase()); };
 /* une ligne de liste ; sans = ne pas répéter le nom du défunt */
 function ligne(f,sans,actuel){ style(); var a=S(f.der.bodyPreview); return '<button type="button" class="mlL" data-fil="'+esc(f.c)+'"'+(actuel?' aria-current="true"':"")+'><span class="mlp'+(f.attend?" mlb":f.type==="ranger"?" mlr":"")+'"'+(f.attend?' role="img" aria-label="à répondre"':"")+'></span><span class="mlt"><span class="ml1"><b>'+esc(f.dos&&!sans?nomD(f.dos):(f.sens==="envoye"?"À : ":"")+f.qui.nom)+"</b><time>"+esc(dateC(f.t))+'</time></span><span class="mlo">'+(f.pj?"📎 ":"")+esc(f.dos&&!sans?f.qui.nom+" · "+f.objet:f.objet)+'</span><span class="mla">'+(f.suivre?"À suivre · ":f.sens==="recu"&&f.der!==f.recu?"↩ ":"")+esc(a)+"</span></span></button>"; }
 var tT; function mot(t,annule,att){ style(); var z=document.getElementById("pfmlT"); if(z) z.remove(); z=document.createElement("div"); z.id="pfmlT"; if(att) z.className="at"; z.setAttribute("role","status"); var s=document.createElement("span"); s.textContent=t; z.appendChild(s);
  if(annule){ var b=document.createElement("button"); b.type="button"; b.textContent="Annuler"; b.onclick=function(){ z.remove(); annule(); }; z.appendChild(b); }
  (document.querySelector("dialog[open]")||document.body).appendChild(z); clearTimeout(tT); tT=setTimeout(function(){ z.remove(); },annule?10000:4000); }

 /* une conversation : le mail, « C'est pour qui ? » s'il n'est pas rangé, et la réponse. o.change() est appelé après chaque geste. */
 function vue(el,f,o){ style(); el.classList.add("pfml"); o._txt=o._txt||{}; var moi=el._fil={}, V=function(){ return el._fil===moi&&el.isConnected; }, E={L:null,ko:false,occ:false,mod:"",ouvert:false,double:false,pr:null,note:"",libre:false}, x={}, choisir=false; o._tch=o._tch||{}; o._don=o._don||{};
  var actes=function(p,ok){ return p.then(function(r){ ok(); if(r&&r.attente) mot("⚠️ Noté sur ce poste, pas encore sur les autres.",null,true); },function(e){ console.warn("journal",e); mot("⚠️ Pas noté : réessayez.",null,true); }); };
  function tete(){ return '<div class="te"><div><h2>'+esc(f.objet)+"</h2><p>"+esc(f.qui.nom+(f.qui.nom!==f.qui.a?" · "+f.qui.a:""))+"</p></div></div>"; }
  function dossier(){ if(f.type==="ranger"||choisir){ var C=f.cands.slice(0,4);
     return '<div class="q"><b>C\'est pour qui ?</b><div class="pu">'+C.map(function(d,i){ return '<button type="button" data-c="'+i+'">'+esc(nomD(d))+(d.dd?"<small>✝ "+esc(d.dd.split("-").reverse().join("/"))+"</small>":"")+"</button>"; }).join("")+'</div><label for="mlQ">'+(C.length?"Un autre défunt":"Nom du défunt")+'</label><input id="mlQ" type="search" autocomplete="off" spellcheck="false"><div class="pu tr" id="mlR"></div><button type="button" class="ln" data-a="hors" style="margin-top:6px">Aucun défunt</button></div>'; }
   return '<div class="rg">'+(f.dos?(o.surPage?"":'<a href="'+esc(o.lien?o.lien(f.dos):"dossier.html#defunt="+encodeURIComponent(nomD(f.dos)))+'">'+esc(nomD(f.dos))+" ›</a>"):"<span>Sans défunt</span>")+'<button type="button" class="ln" data-a="changer">'+(f.dos?"Changer de défunt":"Ranger")+"</button></div>"; }
  function msgs(){ if(E.ko) return '<p class="at">Ce mail n\'a pas pu être lu.</p><button type="button" class="ln" data-a="relire" style="padding-left:0">Réessayer</button>'; if(!E.L) return '<p class="vi">Lecture du mail…</p>';
   return E.L.map(function(y,i){ var n=notre(adr(y.m.from)), d=i===E.L.length-1||y===dernierRecu(); return '<details class="ms'+(n?" no":"")+'"'+(d?" open":"")+"><summary><b>"+esc(n?"Nous":nomAdr(y.m.from))+"</b><span>"+esc(S(y.t).slice(0,90))+"</span><time>"+esc(dateL(quand(y.m)))+'</time></summary><div class="co">'+esc(y.t)+"</div>"
     +(y.pj.length?'<div class="pj">'+y.pj.map(function(p,k){ return montrable(p)?'<button type="button" data-p="'+i+"."+k+'">'+(/^image/i.test(p.type)?"🖼️ ":"📎 ")+esc(p.nom)+"</button>":'<a href="'+esc(/^https:/.test(y.m.webLink||"")?y.m.webLink:"#")+'" target="_blank" rel="noopener">📎 '+esc(p.nom)+" · Outlook</a>"; }).join("")+"</div>":"")+"</details>"; }).join(""); }
  var montrable=function(p){ return /^image\/(jpe?g|png|webp|gif)/i.test(p.type)||/pdf/i.test(p.type)||/\.(pdf|jpe?g|png|webp)$/i.test(p.nom); };
  function dernierRecu(){ return E.L&&E.L.slice().reverse().find(function(y){ return !notre(adr(y.m.from)); }); }
  function autresGens(){ var y=dernierRecu(), v={}; return y?(y.m.toRecipients||[]).concat(y.m.ccRecipients||[]).map(function(r){ return {a:adr(r),nom:nomAdr(r)}; }).filter(function(r){ return r.a&&!notre(r.a)&&r.a!==f.qui.a&&!v[r.a]&&(v[r.a]=1); }):[]; }
  var image=function(y){ return y.pj.some(function(p){ return /^image/i.test(p.type)||/\.(jpe?g|png|heic)$/i.test(p.nom); }); };

  /* ---------- la réponse préparée (lib/demande-famille.js) ---------- */
  /* rien n'est préparé si le dossier n'est pas certain, si un collègue a déjà répondu, ou si un autre mail attend encore d'être compris */
  var RG=window.PFDEMANDE;   /* les règles de celui qui écrit : la famille aujourd'hui ; une mairie a les siennes (lib/demande-mairie.js), inscrites dans PFDEMANDES */
  function preparer(){ E.pr=null; E.note=""; if(!f.attend||f.suivre||!f.dos||f.dos.double||E.libre||!E.L||!E.L.length) return; var der=E.L[E.L.length-1]; if(notre(adr(der.m.from))||SERVICE_NR.test(f.qui.a)||(o._rep&&o._rep[f.c]>=quand(der.m))) return;
   var quel="", att=[]; RG=(window.PFDEMANDES||[]).filter(function(g){ return !quel&&(quel=g.pour(f.qui.a,x,perso,{nom:f.qui.nom,o:o})); })[0]; if(!RG) return; var chez=quel==="connu";
   for(var i=E.L.length-1;i>=0&&!notre(adr(E.L[i].m.from));i--) att.unshift(E.L[i]); if(att.some(function(y){ return adr(y.m.from)!==f.qui.a; })) return;
   var D=att.map(function(y){ return RG.lire(y.t,y.m.subject,{pj:y.pj.length>0,image:image(y),nom:[f.dos.prenom,f.dos.nom,f.dos.nee]}); }), d=D[D.length-1], mal=D.filter(function(z){ return /^(delicat|jamais|secret)$/.test(z.k); })[0];
   if(mal){ E.note=mal.k; return; } if(!d.k||D.slice(0,-1).some(function(z){ return !/^(photo|recu|merci|accord)$/.test(z.k); })) return;
   if(!chez&&/^(heure|urne|accord)$/.test(d.k)) return; var h=(x.evts||[]).filter(function(e){ return e.quand>new Date(); }); if(d.k==="heure"&&(!x.dit||!h.length)) return;
   if(RG.completer) RG.completer(d,o.jou().filter(function(l){ return PFNOM.cle(S(l.Title).replace(/^SUPPRIMER TEST\s+/i,""))===f.dos.k; }),x);
   E.pr={d:d,chez:chez,autre:false,pi:[],menu:null,heures:h.map(evt).join("\n")}; if(d.k==="papier"&&chez&&!bloque(E.pr)) pieces(); ecrit(); }
  /* une mairie : le papier doit servir à l'acte qu'elle signe. Acte inconnu : on demande */
  var bloque=function(p){ return !!RG.permis&&p.d.k==="papier"&&!RG.permis(p.d); };
  function ecrit(){ var p=E.pr; if(!p||o._tch[f.c]) return; if(p.d.k==="papier"&&(!p.chez&&!p.autre||bloque(p))){ delete o._txt[f.c]; return; }
   o._txt[f.c]=RG.texte(p.d,{salut:p.chez?x.salut:"",qui:x.qui||nomD(f.dos),papiers:p.pi.map(function(z){ return z.t; }),autre:p.autre,code:protege(),heures:p.heures}); }
  /* la 2e façon, à montrer à l'agence avant de choisir : la pièce s'ouvre avec un mot de passe, donné par téléphone (?code, en exemples seulement) */
  function protege(){ var p=E.pr; if(!CODE||!p||!p.pi.some(function(z){ return /^(Facture|Devis|Certificat de crémation)/.test(z.t); })) return ""; if(!p.code){ var n=new Uint32Array(1); crypto.getRandomValues(n); p.code=String(n[0]%1e6).padStart(6,"0").replace(/(...)/,"$1 "); } return p.code; }
  async function pieces(){ var pr=E.pr, ici=function(){ return V()&&E.pr===pr; }, dos=null, env=null, a={dossier:function(){ return dos=dos||(o.demo?pause(300).then(function(){ var N=nomD(f.dos); return (RG.exemples||["Acte de décès","Facture"]).map(function(t){ return {k:t,t:t,demo:[t,N],date:"Du 21/12"}; }); }):PFPAPIERS.lister({prenom:f.dos.prenom,nom:f.dos.nom},o)); },envoyes:function(){ return env=env||dejaPartis(o,f); }};
   pr.a=a; if(!pr.d.papiers.length){ pr.menu="lit"; try{ var L=RG.montrables(await a.dossier()); if(ici()) pr.menu=L; }catch(e){ console.warn("dossier",e); if(ici()) pr.menu="ko"; } if(ici()) dessiner(); return; }
   pr.pi=pr.d.papiers.map(function(t){ return {t:t,etat:"lit"}; }); await Promise.all(pr.pi.map(function(z){ return trouver(z,a,ici); })); }
  async function trouver(z,a,ici){ z.etat="lit"; try{ z.L=await RG.chercher(z.t,a); if(!ici()) return; z.etat=z.L.length>1?"choix":z.L.length?"lit":"manque"; if(z.L.length===1) return prendre(z,z.L[0],ici); }catch(e){ console.warn("pièce",e); if(!ici()) return; z.etat="ko"; } dessiner(); }
  /* la pièce est ouverte avant de pouvoir partir : on voit ce qu'on envoie */
  async function prendre(z,p,ici){ z.etat="lit"; z.p=p; dessiner(); try{ var b=await lirePiece(p,o); p.v=p.v||await PFSCANS.vignette(b,200); if(!ici()||z.p!==p) return; z.etat="ok"; }catch(e){ console.warn("pièce",e); if(!ici()||z.p!==p) return; z.p=null; z.etat=p.fichier?"manque":"ko"; if(p.fichier) z.mal=true; } dessiner(); }
  function piece(z,i){ var n=RG.titre({k:"papier",papiers:[z.t]}), N=n.charAt(0).toUpperCase()+n.slice(1);
   if(z.etat==="ok") return '<div class="pc"><button type="button" class="vg" data-v="'+i+'" style="background-image:url('+z.p.v+')" aria-label="Voir '+esc(n)+'"></button><div><b>'+esc(z.t)+"</b><small>"+esc(z.p.fichier?"Ajouté à la main":z.p.date||"Dans son dossier")+'</small></div><button type="button" class="x" data-o="'+i+'" aria-label="Retirer '+esc(n)+'">✕</button></div>';
   if(z.etat==="lit") return '<div class="pc"><div><b>'+esc(z.t)+"</b><small>Recherche…</small></div></div>";
   if(z.etat==="choix") return '<div class="q"><b>'+(z.L.length>4?"Laquelle ? (les 4 dernières)":/^Facture/.test(z.t)?"Quelle facture ?":"Lequel envoyer ?")+'</b><div class="pu">'+z.L.slice(0,4).map(function(p,k){ return '<button type="button" data-h="'+i+"."+k+'">'+esc(p.nomF?S(p.nomF).replace(/\.[^.]+$/,"").replace(/^\d{4}-\d\d-\d\d\s*[–-]\s*(Scan\s*[–-]\s*)?/i,""):p.t)+"<small>"+esc(p.date||"Dans son dossier")+"</small></button>"; }).join("")+'</div><button type="button" class="ln" data-f="'+i+'" style="margin-top:6px">＋ Un autre fichier</button></div>';
   if(z.etat==="ko") return '<div class="q"><b>'+esc(N)+' n\'a pas pu être lu'+(/^la /.test(n)?"e":"")+'</b><div class="pu"><button type="button" data-re="'+i+'">Réessayer</button><button type="button" data-f="'+i+'">＋ Ajouter le fichier</button></div></div>';
   return '<div class="q"><b>'+(z.mal?"Ce fichier ne s\'ouvre pas ici : choisissez un PDF ou une photo":esc(N)+" n\'est pas dans son dossier")+"</b>"+(/^(Facture|Devis)/.test(z.t)&&!z.mal?"<p>Enregistrez-"+(/^la /.test(n)?"la":"le")+" depuis AVA, puis ajoutez-"+(/^la /.test(n)?"la":"le")+" ici.</p>":RG.manque&&!z.mal?"<p>"+esc(RG.manque(z,E.pr.d))+"</p>":"")+'<div class="pu"><button type="button" data-f="'+i+'">＋ Ajouter '+esc(n)+"</button>"+(RG.manque?'<button type="button" data-sc="1">Voir les scans</button>'+(E.pr.pi.length>1?'<button type="button" data-ss="'+i+'">Envoyer sans</button>':""):"")+"</div></div>"; }
  function menu(m){ if(m==="lit") return '<p class="vi">Lecture de son dossier…</p>'; return '<div class="q"><b>'+(m==="ko"?"Son dossier n\'a pas pu être lu":"Quel papier envoyer ?")+'</b><div class="pu">'+(m==="ko"?'<button type="button" data-re="m">Réessayer</button>':m.slice(0,8).map(function(p,k){ return '<button type="button" data-n="'+k+'">'+esc(p.t)+"<small>"+esc(p.date||"Dans son dossier")+"</small></button>"; }).join(""))+'<button type="button" data-f="m">＋ Un autre fichier</button></div></div>'; }
  function appeler(p){ if(RG.adresse){ var A=RG.adresse(x); return '<div class="q"><b>'+esc(A.t)+"</b><p>Avant d\'envoyer "+esc(RG.titre(p.d))+", appelez <strong>"+esc(A.qui)+"</strong>"+(A.tel?", "+esc(A.ou)+".":". "+esc(A.sans))+"</p>"+(A.tel?'<a class="tl" href="tel:'+esc(A.tel.replace(/[^\d+]/g,""))+'">📞 '+esc(A.tel)+"</a>":"")+'<div class="pu"><button type="button" data-a="adOui">'+esc(A.oui)+"</button></div></div>"; }
   var t=S(x.tel), q=S(x.fam).split(",")[0], n=RG.titre(p.d); return '<div class="q"><b>'+(S(x.mail)?"Cette adresse n\'est pas celle du dossier":"Aucune adresse n\'est notée dans le dossier")+"</b><p>Avant d\'envoyer "+esc(n)+", appelez "+(q?"<strong>"+esc(q)+"</strong>":"la personne du dossier")+(t?", au numéro du dossier.":". Son numéro n\'est pas dans l\'appli : regardez le dossier papier.")+"</p>"+(t?'<a class="tl" href="tel:'+esc(t.replace(/[^\d+]/g,""))+'">📞 '+esc(t)+"</a>":"")+'<div class="pu"><button type="button" data-a="adOui">C\'est bien son adresse</button><button type="button" data-a="adNon">C\'est quelqu\'un d\'autre</button></div></div>'; }
  function preparee(){ var p=E.pr, d=p.d, pap=d.k==="papier"&&!p.autre, sait=pap&&RG.actes&&d.acte&&!p.acte, h='<p class="de"><span>Demande : <b>'+esc(RG.titre(d))+"</b>"+(sait?", pour "+esc(RG.nomActe(d.acte)):"")+"</span>"+(sait?'<button type="button" class="ln" data-ch="1">Changer</button>':"")+"</p>";
   if(pap&&!p.chez) return '<div class="re">'+h+appeler(p)+'<div class="bt"><button type="button" class="b" data-a="autre">Autre réponse</button></div></div>';
   if(pap&&p.menu&&!p.pi.length) return '<div class="re">'+h+menu(p.menu)+'<input type="file" accept="application/pdf,image/*" hidden><div class="bt"><button type="button" class="b" data-a="autre">Autre réponse</button></div></div>';
   if(pap&&RG.actes&&(p.acte||!d.acte)) h+='<div class="q"><b>Pour quel acte ?</b><div class="pu">'+RG.actes.map(function(y){ return '<button type="button" data-ac="'+y[0]+'" aria-pressed="'+(d.acte===y[0])+'">'+esc(y[1])+"</button>"; }).join("")+"</div></div>";
   if(pap&&bloque(p)) return '<div class="re">'+h+(d.acte?'<p class="at">'+esc(RG.interdit(d))+"</p>":"")+'<div class="bt"><button type="button" class="b" data-a="autre">Autre réponse</button></div></div>';
   var c=pap&&protege(), pret=!pap||p.pi.length&&p.pi.every(function(z){ return z.etat==="ok"; });
   return '<div class="re">'+h+(pap?p.pi.map(piece).join("")+'<input type="file" accept="application/pdf,image/*" hidden>':"")+(c&&pret?'<div class="md">🔒 Mot de passe à donner par téléphone : <b>'+esc(c)+"</b></div>":"")
    +(pret||!pap?'<textarea aria-label="Votre réponse">'+esc(o._txt[f.c]||"")+'</textarea><div class="sg">'+PFCONFIRME.signature().replace("cid:logo-pfb",BASE+"logo-signature.png")+"</div>":"")
    +'<div class="bt"><span class="er" role="alert"></span><button type="button" class="b" data-a="autre">Autre réponse</button>'+(d.k==="recu"&&RG.actes?'<button type="button" class="b" data-a="vu">Rien à répondre</button>':"")+(pret?'<button type="button" class="b go" data-a="go">'+(E.double?"Envoyer quand même":"Envoyer")+'</button>':"")+"</div></div>"; }
  function clicPrepare(b,a){ var p=E.pr, D=b.dataset, ici=function(){ return V()&&E.pr===p; };
   if(a==="autre"){ E.pr=null; E.libre=true; delete o._txt[f.c]; delete o._tch[f.c]; dessiner(); return true; }
   if(a==="adNon"){ p.autre=true; ecrit(); dessiner(); return true; }
   if(D.ch){ p.acte=true; dessiner(); return true; }
   if(D.ac){ var pas=bloque(p); p.d.acte=D.ac; p.acte=true; if(bloque(p)) p.pi=[]; else if(pas||!p.pi.length) pieces(); ecrit(); dessiner(); return true; }
   if(D.sc){ location.href="scans.html"+(o.demo?"?demo":o.test?location.search:""); return true; }
   if(D.ss){ (p.d.reste=p.d.reste||[]).push(p.pi[+D.ss].t); p.d.papiers=p.d.papiers.filter(function(t){ return p.d.reste.indexOf(t)<0; }); p.pi.splice(+D.ss,1); ecrit(); dessiner(); return true; }
   if(a==="adOui"&&RG.adresse){ if(E.occ) return true; E.occ=true; var am=f.qui.a, W=RG.adresse(x), nm=function(q){ return o.noter(Object.assign({nom:nomD(f.dos),dossierId:f.dos.id||0,etat:"Fait"},q)); };
     actes(nm(W.note(am)),function(){ p.chez=true; if(!bloque(p)) pieces(); ecrit(); dessiner(); mot(W.ok,function(){ actes(nm(W.retire(am)),function(){ if(ici()){ p.chez=false; p.pi=[]; delete o._tch[f.c]; ecrit(); dessiner(); } }); }); }).then(function(){ E.occ=false; }); return true; }
   if(a==="adOui"){ if(E.occ) return true; E.occ=true; var ad=f.qui.a, n=function(m,l){ return o.noter({nom:nomD(f.dos),dossierId:f.dos.id||0,etape:"MAIL",libelle:l,etat:"Fait",motif:m}); };
     actes(n("mail="+ad,"Adresse de la famille vérifiée par téléphone"),function(){ var av=x.mail; x.mail=ad; p.chez=true; pieces(); ecrit(); dessiner(); mot("✓ Adresse notée dans le dossier",function(){ actes(n("refusee="+ad,"Adresse de la famille retirée"),function(){ x.mail=av; if(ici()){ p.chez=false; p.pi=[]; p.menu=null; delete o._tch[f.c]; ecrit(); dessiner(); } }); }); }).then(function(){ E.occ=false; }); return true; }
   if(D.v){ var z=p.pi[+D.v]; voir(function(){ return lirePiece(z.p,o); },z.t); return true; }
   if(D.o){ var y=p.pi[+D.o]; if(y.L&&y.L.length>1){ y.p=null; y.etat="choix"; } else p.pi.splice(+D.o,1); if(!p.pi.length&&!p.menu){ E.pr=null; E.libre=true; delete o._txt[f.c]; delete o._tch[f.c]; } else { if(!p.pi.length) p.d.papiers=[]; ecrit(); } dessiner(); return true; }
   if(D.h){ var k=D.h.split("."), u=p.pi[+k[0]]; prendre(u,u.L[+k[1]],ici); return true; }
   if(D.n){ var m=p.menu[+D.n]; p.d.papiers=[m.t]; p.pi=[{t:m.t,etat:"lit"}]; ecrit(); prendre(p.pi[0],m,ici); return true; }
   if(D.re){ if(D.re==="m") pieces(); else pieces1(+D.re); dessiner(); return true; }
   if(D.f){ E.fi=D.f; el.querySelector('input[type="file"]').click(); return true; }
   return false; }
  /* relire : tout est redemandé à Microsoft, pas la réponse en échec gardée */
  function pieces1(){ var p=E.pr, g=p.pi.filter(function(z){ return z.etat==="ok"; }); pieces().then(function(){ g.forEach(function(z){ var i=p.pi.findIndex(function(y){ return y.t===z.t; }); if(i>=0&&E.pr===p) p.pi[i]=z; }); if(V()) dessiner(); }); }
  function fichier(F){ var p=E.pr, g=F.files[0]; if(!p||!g) return; var q={k:"f"+Date.now(),nomF:g.name,fichier:g,taille:g.size,mime:g.type}, z; if(E.fi==="m"){ q.t=PFPAPIERS.titre(g.name); p.d.papiers=[q.t]; p.pi=[z={t:q.t}]; ecrit(); } else { z=p.pi[+E.fi]; q.t=z.t; } z.mal=false; prendre(z,q,function(){ return V()&&E.pr===p; }); }
  function voir(l,n){ PFSCANS.zoom(l,n); var z=document.getElementById("pfsZoom"), dg=el.closest("dialog"); if(z&&dg&&z.parentNode!==dg) dg.appendChild(z); }

  function reponse(){ var y=dernierRecu(); if(!y||SERVICE_NR.test(f.qui.a)) return "";
   if(o._don[f.c]) return '<div class="re"><div class="q"><b>Donnez le mot de passe par téléphone</b><p>'+esc(S(x.fam).split(",")[0]||"La personne du dossier")+(x.tel?" · "+esc(x.tel):"")+'</p><div class="md"><b>'+esc(o._don[f.c])+'</b></div><div class="pu"><button type="button" data-a="donne">C\'est fait ✓</button></div></div></div>';
   if(E.pr) return preparee();
   var nt=f.suivre?(perso(f.qui.a)||f.qui.a===S(x.mail).toLowerCase()?"À suivre : nous avons promis de revenir vers cette famille.":"À suivre : il reste un papier à leur envoyer."):E.note&&RG&&RG.notes?RG.notes[E.note]:E.note==="delicat"?"À lire avec attention : aucune réponse toute prête.":E.note==="jamais"?"L'appli ne joint jamais ce papier : voyez-le par téléphone.":""; nt=nt&&'<p class="at">'+esc(nt)+"</p>";
   if(!E.ouvert) return nt+'<div class="bt">'+'<button type="button" class="b go" data-a="rep">Répondre</button>'+(f.attend?'<button type="button" class="b" data-a="vu">'+(f.suivre?"C'est réglé":"Rien à répondre")+"</button>":"")+"</div>";
   var M=modeles(f,x,image(y)), A=autresGens(); if(E.note==="delicat"){ var vi=M.vide; M=[]; M.vide=vi; } if(o._txt[f.c]==null) o._txt[f.c]=M.vide;
   return '<div class="re">'+nt+'<div class="pu">'+M.map(function(m){ return '<button type="button" data-m="'+m.k+'" aria-pressed="'+(E.mod===m.k)+'">'+esc(m.t)+"</button>"; }).join("")+'</div><textarea aria-label="Votre réponse">'+esc(o._txt[f.c])+'</textarea><div class="sg">'+PFCONFIRME.signature().replace("cid:logo-pfb",BASE+"logo-signature.png")+"</div>"
    +A.map(function(a,i){ return '<label class="au"><input type="checkbox" data-au="'+i+'">Aussi à '+esc(a.nom)+"</label>"; }).join("")+'<div class="bt"><span class="er" role="alert"></span><button type="button" class="b" data-a="ferme">Annuler</button><button type="button" class="b go" data-a="go">Envoyer</button></div></div>'; }
  function dessiner(){ if(!V()) return; el.innerHTML=tete()+dossier()+msgs()+(E.L&&!choisir&&f.type!=="ranger"?reponse():""); grandir(); }
  function grandir(){ var t=el.querySelector("textarea"); if(t){ t.style.height="auto"; t.style.height=Math.max(190,t.scrollHeight+4)+"px"; } }
  async function lire(frais){ var g=o._lu; E.ko=false; E.L=null; if(!frais&&g&&g.c===f.c&&Date.now()-g.t<6e4){ E.L=g.L; preparer(); return dessiner(); } dessiner(); try{ var L=(await Promise.all([lireFil(f,o)].concat(perso(f.qui.a)?[]:(window.PFDEMANDES||[]).map(function(g){ return g.charger&&g.charger(o); }))))[0]; if(!V()) return; E.L=L; o._lu={c:f.c,t:Date.now(),L:L}; preparer(); }catch(e){ if(!V()) return; console.warn("mail",e); E.ko=true; } dessiner(); }
  function ctx(){ x={}; try{ x=(f.dos&&o.contexte&&o.contexte(f.dos))||{}; }catch(e){ console.warn("dossier",e); } }
  /* un geste : ce qui est fait se voit tout de suite, « Annuler » 10 secondes */
  function poser(d){ if(E.occ) return; E.occ=true; var av={dos:f.dos,type:f.type,main:f.main,attend:f.attend}; return actes(d?ranger(o,f,d):horsDossier(o,f),function(){ choisir=false; mot(d?"✓ Rangé dans "+nomD(d):"✓ Rangé dans les autres mails",function(){ var p=av.main&&av.dos?ranger(o,f,av.dos):av.main?horsDossier(o,f):annuler(o,f,d); actes(p,function(){ o.change(f); }); }); o.change(f); }).then(function(){ E.occ=false; }); }
  el.onclick=function(e){ var b=e.target.closest("button"); if(!b||!V()) return; var a=b.dataset.a; if(E.pr&&clicPrepare(b,a)) return; if(a==="donne"){ delete o._don[f.c]; dessiner(); return; }
   if(b.dataset.c) return poser(f.cands[+b.dataset.c]); if(b.dataset.r) return poser(E.R[+b.dataset.r]); if(a==="hors") return poser(null);
   if(a==="changer"){ choisir=true; dessiner(); var q=el.querySelector("#mlQ"); if(q) q.focus(); return; } if(a==="relire") return lire();
   if(b.dataset.p){ var k=b.dataset.p.split("."), p=E.L[+k[0]].pj[+k[1]]; voir(function(){ return octets(p,o); },p.nom); return; }
   if(a==="rep"){ E.ouvert=true; dessiner(); var t=el.querySelector("textarea"); if(t){ var i=t.value.indexOf("\n\n")+2; t.focus(); t.setSelectionRange(i,i); t.scrollIntoView({block:"nearest"}); } return; }
   if(a==="ferme"){ E.ouvert=false; E.mod=""; delete o._txt[f.c]; dessiner(); return; }
   if(a==="vu"){ if(E.occ) return; E.occ=true; var sv=f.suivre; return actes(vu(o,f),function(){ if(sv&&o._suite) delete o._suite[f.c]; f.suivre=false; mot(sv?"✓ Réglé":"✓ Rien à répondre",function(){ actes(sv?aSuivre(o,f):pasVu(o,f),function(){ if(sv) (o._suite=o._suite||{})[f.c]=1; o.change(f); }); }); o.change(f); if(sv&&V()) dessiner(); }).then(function(){ E.occ=false; }); }
   if(b.dataset.m){ var y=dernierRecu(), M=modeles(f,x,true).filter(function(m){ return m.k===b.dataset.m; })[0]; o._txt[f.c]=M.c; E.mod=M.k; dessiner(); el.querySelector("textarea").focus(); return; }
   if(a==="go") return envoyer(b); };
  el.oninput=function(e){ if(e.target.tagName==="TEXTAREA"){ o._txt[f.c]=e.target.value; o._tch[f.c]=1; grandir(); dire(""); } if(e.target.id==="mlQ") chercher(e.target.value); };
  el.onchange=function(e){ if(e.target.type==="file"&&V()) fichier(e.target); };
  function chercher(q){ var z=el.querySelector("#mlR"); E.R=S(q).length<2?[]:o.defunts.filter(function(d){ return d.nom&&PFNOM.ok(q,d.prenom+" "+d.nom+" "+(d.nee||"")); }).slice(0,6);
   z.innerHTML=E.R.map(function(d,i){ return '<button type="button" data-r="'+i+'">'+esc(nomD(d))+(d.dd?"<small>✝ "+esc(d.dd.split("-").reverse().join("/"))+"</small>":"")+"</button>"; }).join("")||(S(q).length<2?"":'<p class="vi" style="margin:0">Pas de dossier à ce nom.</p>'); }
  function dire(t){ var z=el.querySelector(".er"); if(z) z.textContent=t; }
  async function envoyer(b){ if(E.occ) return; var t=S(o._txt[f.c]), M=modeles(f,x,false); if(!t||t===S(M.vide)){ dire("Écrivez votre réponse, ou touchez une phrase toute prête."); return; }
   var pr=E.pr, P=pr&&pr.d.k==="papier"&&pr.chez&&!pr.autre?pr.pi.map(function(z){ return Object.assign(z.p,{t:z.t}); }):[]; if(pr&&pr.d.k==="papier"&&!pr.autre&&(!P.length||pr.pi.some(function(z){ return z.etat!=="ok"; }))) return; if(protege()&&!o.demo&&!window.PFMONDE){ dire("Rien n'est parti : le mot de passe n'existe qu'en exemples."); return; }
   var A=autresGens(), aussi=[].slice.call(el.querySelectorAll("[data-au]:checked")).map(function(c){ return A[+c.dataset.au]; }), texte=o._txt[f.c]; E.occ=true; b.disabled=true; b.textContent="Envoi…"; el.querySelector("textarea").readOnly=true;
   var fini=function(m){ E.occ=false; if(!V()) return; b.disabled=false; b.textContent=E.double?"Envoyer quand même":"Envoyer"; el.querySelector("textarea").readOnly=false; dire(m); };
   /* un collègue a peut-être répondu depuis, dans Outlook ou sur un autre poste */
   if(!E.double) try{ var N2=await lireFil(f,o), n2=N2[N2.length-1], n1=E.L[E.L.length-1]; if(n2&&n1&&n2.m.id!==n1.m.id){ E.double=true; E.occ=false; if(!V()) return; E.L=N2; dessiner(); fini(notre(adr(n2.m.from))?"Une réponse est déjà partie "+dateL(quand(n2.m))+".":"Un nouveau mail vient d'arriver : relisez avant d'envoyer."); return; } }catch(e){ console.warn("relecture",e); fini("Rien n'est parti : Microsoft ne répond pas. Réessayez."); return; }
   try{ await repondre(o,f,dernierRecu().m,texte,aussi,P); }
   catch(e){ console.warn("réponse",e); fini(e.doute?"La connexion a coupé : regardez les « Éléments envoyés » d'Outlook avant de renvoyer.":e.ailleurs?"Rien n'est parti : la réponse irait à une autre adresse que "+(RG&&RG.adresse?"celle du mail":"celle du dossier")+". "+(RG&&RG.adresse?"Appelez d'abord la mairie.":"Appelez d'abord la famille."):"Rien n'est parti ("+S(e.message||e).slice(0,60)+"). Réessayez."); return; }
   var sui=f.dos&&(pr?RG.suite(pr.d):E.mod==="appel"), pap=P.map(function(p){ return p.t.replace(/[;,=]/g," "); }).join(", "); var cd=protege(); if(cd) o._don[f.c]=cd; E.pr=null; E.libre=false; delete o._tch[f.c];
   delete o._txt[f.c]; E.occ=false; E.ouvert=false; E.mod=""; f.attend=!!sui; f.suivre=!!sui; if(sui) (o._suite=o._suite||{})[f.c]=1; else if(o._suite) delete o._suite[f.c]; (o._rep=o._rep||{})[f.c]=Date.now(); var ko=false; if(f.dos) try{ await o.noter(Object.assign({nom:nomD(f.dos),dossierId:f.dos.id||0,etat:"Fait"},pr&&RG.trace?RG.trace(pr.d,pap,f.qui.a,x):{etape:"MAIL",libelle:pap?PFCONFIRME.libelle("doc","mail"):"Réponse envoyée par mail",motif:pap?"pour=famille;mail="+f.qui.a+";papiers="+pap:""})); if(sui) await aSuivre(o,f); }catch(e){ console.warn("journal",e); ko=true; }
   mot(ko?"⚠️ Réponse partie, mais pas notée":(o.demo?"Exemple, rien n'est parti · ":"")+(sui?"✓ Envoyé, gardé à suivre":P.length?"✓ Envoyé avec "+RG.titre({k:"papier",papiers:P.map(function(p){ return p.t; })}):"✓ Réponse envoyée"),null,ko); o._lu=null; if(V()) lire(true); o.change(f); }
  ctx(); lire(); }
 var SERVICE_NR=/no-?reply|ne-?pas-?repondre|noreply/i;

 /* après un geste : les mêmes mails, jugés de nouveau (rien n'est relu) ; une conversation où l'on vient de répondre n'attend plus */
 function rejuger(o){ var F=juger(o.demo?exemples():o._brut||[],o.defunts,rangements(o.jou()),opt(o)); F.forEach(function(f){ if(o._rep&&o._rep[f.c]>=f.t) f.attend=false; if(o._suite&&o._suite[f.c]&&f.dos) f.attend=f.suivre=true; }); return F; }

 /* ---------- exemples inventés (?demo) ---------- */
 var EX=null;
 function exemples(){ if(EX) return EX; var n=0, H=36e5, T=Date.now(), m=function(c,h,de,a,o,t,pj,vers){ var q=new Date(T-h*H).toISOString(), k=function(x){ var y=x.split("|"); return {emailAddress:{name:y[0],address:y[1]||BOITE}}; };
   return {id:"m"+(++n),conversationId:c,subject:o,bodyPreview:S(t).slice(0,255),_t:t,_pj:pj||[],from:k(de),toRecipients:[k(vers||(de.indexOf("|")>0?"Pompes Funèbres BURKHARD":a))],ccRecipients:[],receivedDateTime:q,isDraft:false,hasAttachments:!!(pj&&pj.length),webLink:"#"}; };
  var NOUS="Pompes Funèbres BURKHARD", dessin=function(t,l){ return {id:"p"+(++n),nom:t,type:l?"application/pdf":"image/jpeg",demo:function(){ return image(l||t,!l); }}; };
  EX=[ m("f1",1.2,"Claire DUPONT|claire.dupont@exemple.fr","","Photo pour l'avis de décès de Jean DUPONT","Bonjour,\n\nVoici la photo de papa pour le journal. Est-ce qu'elle convient ?\n\nMerci pour votre gentillesse.\nClaire",[dessin("photo-papa.jpg")]),
   m("f2",26,NOUS,"Luc MARTIN|luc.martin@orange.fr","Obsèques de Marie MARTIN","Bonjour Monsieur,\n\nPouvez-vous nous dire quelle musique vous souhaitez pour la cérémonie ?\n\nPrenez soin de vous."),
   m("f2",3,"Luc MARTIN|luc.martin@orange.fr","","RE: Obsèques de Marie MARTIN","Bonjour,\n\nNous aimerions l'Ave Maria à l'entrée. À quelle heure devons-nous arriver ?\n\nLuc MARTIN"),
   m("f3",5,"Mairie d'Exempleville|etat-civil@mairie-exempleville.fr","","Autorisation de fermeture du cercueil – DURAND Paul","Bonjour,\n\nVeuillez trouver l'autorisation en pièce jointe.\n\nLe service état civil",[dessin("autorisation.pdf",["Autorisation de fermeture","Paul DURAND"])]),
   m("f11",1.6,"Mairie d'Exempleville|etat-civil@mairie-exempleville.fr","","Décès de DURAND Paul","Bonjour,\n\nPour établir l'acte de décès, il me manque le certificat de décès.\n\nCordialement,\nLe service état civil"),
   m("f4",4,"Sophie EXEMPLE|sophie.exemple@gmail.com","","Plaque pour maman","Bonjour,\n\nNous avons choisi le texte de la plaque. Je vous l'envoie demain.\n\nSophie EXEMPLE"),
   m("f5",7,"Hugo SPÉCIMEN|hugo.specimen@gmail.com","","Question sur l'urne","Bonjour,\n\nPouvons-nous venir chercher l'urne samedi matin ?\n\nHugo"),
   m("f6",28,"Nadia MODÈLE|nadia.modele@laposte.net","","Merci","Bonjour,\n\nMerci pour votre accompagnement lors des obsèques de Rose DÉMO.\n\nNadia"),
   m("f6",25,NOUS,"Nadia MODÈLE|nadia.modele@laposte.net","RE: Merci","Bonjour,\n\nMerci beaucoup pour votre message, nous le transmettons à toute l'équipe.\n\nPrenez soin de vous."),
   m("f7",30,"Marbrerie d'Exempleville|atelier@marbrerie-exemple.fr","","Gravure Louis EXEMPLE : terminée","Bonjour,\n\nLa gravure est terminée, la photo est jointe.\n\nBien à vous",[dessin("gravure.jpg")]),
   m("f8",9,"Fleurs en exemple|bonjour@fleurs-exemple.fr","","Nos horaires de fin d'année","Bonjour,\n\nNous sommes ouverts le 24 et le 31 décembre jusqu'à 16 h."),
   m("f10",2,"Luc MARTIN|luc.martin@orange.fr","","Facture","Bonjour,\n\nPourriez-vous m'envoyer la facture, s'il vous plaît ? La banque me la demande.\n\nMerci beaucoup.\nLuc MARTIN"),
   m("f9",50,"Anne DUPONT|anne.dupont@gmail.com","","Livret de famille","Bonjour,\n\nJe passe demain avec le livret de famille de Jean.\n\nAnne") ]; return EX; }
 async function image(t,photo){ var c=document.createElement("canvas"); c.width=photo?640:827; c.height=photo?480:1169; var x=c.getContext("2d"); x.fillStyle=photo?"#c9d8e6":"#fff"; x.fillRect(0,0,c.width,c.height); x.fillStyle="#1d1d1f"; x.textAlign="center"; x.font="600 30px Arial"; (photo?["Photo d'exemple"]:t).forEach(function(l,i){ x.fillText(l,c.width/2,photo?250:170+i*60); });
  if(!photo){ x.fillStyle="#e5e5ea"; for(var i=0;i<12;i++) x.fillRect(100,350+i*52,i%4===3?380:627,12); } var b=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.85); }); return new Uint8Array(await b.arrayBuffer()); }

 window.PFMAILS={juger:juger,rangements:rangements,boite:boite,duDefunt:duDefunt,tri:tri,rejuger:rejuger,vue:vue,ligne:ligne,style:style,niveau:function(d,t){ return niveau(d,mots(t)); },nomD:nomD,JOURS:JOURS};
})();
