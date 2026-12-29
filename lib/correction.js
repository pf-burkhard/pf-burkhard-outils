/* 26/12/2026 (l'agence, carte « Une correction prévient tous », en essai) : un nom, une naissance, une date, une heure ou un lieu change après coup
   → qui a encore l'ancienne information ? Une carte sur la page du défunt, les mails de correction déjà écrits, une personne relit et envoie.

   D'OÙ ÇA VIENT (aucune liste ni colonne créée) : tout est calculé avec le « Journal dossiers ».
     Les corrections : « Nom corrigé » (lib/renommer.js) · « Heure changée » (lib/heure-partout.js) · « Corrigé : … » (PFCORR.tracer, ici) :
       naissance, nom de naissance, décès, lieux. Motif « champ=naiss;avant=…;apres=… ».
     Les envois : les lignes des bons, de la mairie, du flux « Suivi des envois », et sur la page du défunt les mails partis de contact@ (lib/mails-dossier.js) :
       ils donnent la vraie adresse, et retrouvent ce qui est parti d'Outlook à l'ancien nom.
   LA RÈGLE : ce qu'un destinataire a reçu = la valeur au moment de l'envoi. Différente d'aujourd'hui = il a l'ancienne. Rien d'envoyé avant la correction,
     valeur revenue comme avant, même document renvoyé depuis, étape passée = rien à l'écran.
   Chacun ne reçoit que ce qui le concerne (CH par sorte de destinataire).
   JAMAIS DEVINÉ : sans trace d'envoi alors que l'heure de crémation est prise, la ligne dit « pas de trace écrite » ; mails pas lus : c'est écrit.
   Déjà géré ailleurs, donc seulement un lien : la famille (récap à renvoyer), l'avis (« Corriger » dans la Nécro), PRESTIM (« Changement » dans Porteurs).
   Rangé au Journal, étape COR : « Correction envoyée : … » ou « Déjà prévenu : … », Motif « dest=…;champs=nom,cre ». Jamais le texte du mail. */
(function(){
 "use strict";
 if(window.PFCORR) return;
 var DEBUT=Date.parse("2026-12-26T00:00:00+01:00");   /* à la mise en service : rien de réclamé pour les corrections d'avant */
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var plat=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); };
 var sansTest=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); };
 var cle=function(n){ return window.PFNOM?PFNOM.cle(sansTest(n)):plat(sansTest(n)).split(" ").sort().join(" "); };
 var vif=function(f){ return f&&!/annul/i.test(S(f.Etat)); };
 function motif(f){ var o={}; S(f&&f.Motif).split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[x.slice(0,i).trim()]=x.slice(i+1).trim(); }); return o; }

 var LIB={nom:"Nom",nee:"Nom de naissance",naiss:"Date de naissance",deces:"Date du décès",meb:"Mise en bière",cer:"Cérémonie",cre:"Crémation",inh:"Inhumation",lmeb:"Lieu de la mise en bière",lcer:"Lieu de la cérémonie",cim:"Cimetière",crema:"Crématorium"};
 var MOT={nom:"nom",nee:"nom",naiss:"date de naissance",deces:"date du décès",meb:"heure",cer:"heure",cre:"heure",inh:"heure",lmeb:"lieu",lcer:"lieu",cim:"lieu",crema:"lieu"};
 var HEURE={"Mise en bière":"meb","Cérémonie":"cer","Crémation":"cre","Inhumation":"inh"}, QH={meb:1,cer:1,cre:1,inh:1}, SUR={lmeb:"meb",lcer:"cer",crema:"cre"};
 /* colonne de l'Info de dossier → champ */
 var COL={NeeNom:"nee",Naissance:"naiss",Deces:"deces",Repos:"lmeb",CeremonieLieu:"lcer",Cimetiere:"cim",Crema:"crema"};
 var ID=["nom","nee","naiss","deces"];

 /* ---------- noter une correction que rien n'écrivait (lieu, naissance, nom de naissance, décès) ---------- */
 /* L = [{champ, avant, apres}] ; sans ancienne valeur, ou la même : rien */
 async function tracer(x,L,o){ var n=0; if(!window.PFJOURNAL) return n;
  for(var i=0;i<(L||[]).length;i++){ var c=L[i], a=S(c.avant).replace(/;/g,","), b=S(c.apres).replace(/;/g,","); if(!LIB[c.champ]||!a||!b||plat(a)===plat(b)) continue;
   await PFJOURNAL.noter({nom:x.nom,dossierId:x.dossierId||0,etape:"N0",etat:"Info",libelle:"Corrigé : "+LIB[c.champ].toLowerCase(),motif:"champ="+c.champ+";avant="+a.slice(0,90)+";apres="+b.slice(0,90)},o); n++; }
  return n; }
 /* deux fiches Info (avant, après) → les corrections à noter */
 function ecarts(av,ap){ return Object.keys(COL).filter(function(k){ return k in ap&&av&&av[k]!=null; }).map(function(k){ return {champ:COL[k],avant:av[k],apres:ap[k]}; }); }

 /* ---------- le calcul ---------- */
 function corrections(J,nom){ var L=[];
  J.forEach(function(f){ if(!vif(f)) return; var t=Date.parse(f.Quand), l=S(f.Libelle), m, h; if(isNaN(t)||t<DEBUT&&!(window.PFJOURNAL&&PFJOURNAL.demo())) return;
   if(l==="Nom corrigé"&&(m=/^Avant : (.+)$/.exec(S(f.Motif)))||l==="Dossier fusionné"&&(m=/^Doublon repris : (.+)$/.exec(S(f.Motif)))) L.push({c:"nom",avant:sansTest(m[1]),apres:"",t:t,par:S(f.Par)});
   else if(/^Corrigé : /.test(l)){ m=motif(f); if(LIB[m.champ]&&m.avant&&m.apres) L.push({c:m.champ,avant:m.avant,apres:m.apres,t:t,par:S(f.Par)}); }
   else if(window.PFHEURE&&(h=PFHEURE.lire(f))&&h.avant&&HEURE[h.type]) L.push({c:HEURE[h.type],avant:h.avant,apres:h.apres,t:t,par:S(f.Par)}); });
  L.sort(function(a,b){ return a.t-b.t; });
  var N=L.filter(function(x){ return x.c==="nom"; }); N.forEach(function(x,i){ x.apres=N[i+1]?N[i+1].avant:sansTest(nom); });
  return L; }
 function pareil(c,a,b){ if(QH[c]) return Math.floor(Date.parse(a)/6e4)===Math.floor(Date.parse(b)/6e4); if(c==="nom") return cle(a)===cle(b); return plat(a)===plat(b); }

 function creNom(l){ return /sarre?br|saarbr/i.test(l)?"Sarrebruck":/avold/i.test(l)?"Saint-Avold":""; }
 /* ce que dit un papier demandé à la mairie */
 function pourMairie(t){ var C={}, p=plat(t), id=function(){ ID.forEach(function(k){ C[k]=1; }); }; id();
  if(/fermeture|scell/.test(p)) C.meb=C.lmeb=1; if(/crema/.test(p)) C.cre=C.crema=1; if(/inhum|urne|columb|dispers/.test(p)) C.inh=C.cim=1; if(/transport/.test(p)) C.lmeb=1; return C; }
 var liste=function(a){ var o={}; a.forEach(function(k){ o[k]=1; }); return o; };
 var CH={scelles:liste(["nom","meb","lmeb"]),crema:liste(ID.concat("cre","crema")),marbrier:liste(["nom","inh","cim"]),graveur:liste(ID.concat("cim")),medaillon:liste(ID),prefecture:liste(ID.concat("cre","inh")),autre:liste(["nom"]),
  confrere:liste(["nom","meb","cer","cre","inh","lmeb","lcer","cim","crema"]),famille:liste(["meb","cer","cre","inh","lcer","lmeb","cim"]),journal:liste(ID.concat("cer","cre","inh","lcer","cim")),prestim:liste(["meb","cer","cre","inh"])};
 var NOMS={graveur:"JS Gravure",medaillon:"DT Céramic",prefecture:"Préfecture",famille:"La famille",journal:"L'avis et la nécrologie",prestim:"PRESTIM"};
 var LIEN={famille:1,journal:1,prestim:1}, PFMAIL=/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

 var PAPIERS={hopital:"L'hôpital",notaire:"Le notaire",tutelle:"La tutelle",assurance:"L'assurance",confrere:"Les autres pompes funèbres",marbrier:"Le marbrier"};
 /* une ligne du Journal → un envoi {k: sorte|précision, doc, C: champs, t} ou null */
 function envoi(f){ if(!vif(f)) return null; var l=S(f.Libelle), e=S(f.Etape), t=Date.parse(f.Quand), m=motif(f), k="", doc=plat(l).slice(0,40), C, cor=false, tel=false; if(isNaN(t)) return null;
  if(e==="COR"){ k=m.dest||""; C=liste(S(m.champs).split(",")); cor=true; }
  else if(e==="SBR"){ if(m.cor){ k="crema|Sarrebruck"; C={nom:1,nee:1}; cor=true; } else if(m.dem){ k="crema|Sarrebruck"; tel=m.dem==="tel"; } else return null; }
  else if(e==="N2"&&/créma|sarrebruck|avold/i.test(l)&&/envoy|demand|réserv/i.test(l)){ var c=creNom(l); k=c?"crema|"+c:""; }
  else if(e==="MAI"&&m.ou&&m.dem){ k="mairie|"+m.ou; C=pourMairie(m.dem); doc=plat(m.dem); }
  else if(/^E1[012]$/.test(e)&&/mairie/i.test(l)){ k="mairie|"; C=pourMairie(l); doc=plat(l); }
  /* 29/12 : les envois ajoutés depuis (lib/papiers-envoi.js, mairie.html, lib/chemin-dossier.js) */
  else if(e==="MAI"&&/^Papiers envoyés à la mairie/.test(l)){ k="mairie|"+(m.ou||""); C=pourMairie(S(m.pour)+" "+S(m.pieces)); }
  else if(e==="MAI"&&/^(Accord demandé à la mairie|Mairie : déjà demandé)$/.test(l)){ k="mairie|"; C=pourMairie("fermeture crémation inhumation"); tel=true; }
  else if(e==="OBS"&&/^Obsèques : (dossier de crémation envoyé|papiers envoyés au crématorium)$/.test(l)) k="crema|"+creNom(m.a||"");
  else if(e==="E13"||/(demandée? à la préfecture|demandé au préfet|laissez-passer demandé)$/i.test(l)) k="prefecture|";
  else if(e==="OBS"&&l==="Obsèques : scellés prévus"){ k="scelles|"+(m.par||""); doc="scelles"; tel=true; }
  else if(e==="OBS"&&l==="Obsèques : marbrier prévenu"){ k="marbrier|"; tel=true; }
  else if(/^(Papiers envoyés|Mail envoyé) : /.test(l)&&PAPIERS[m.pour]){ k=m.pour==="marbrier"?"marbrier|":"autre|"+PAPIERS[m.pour]; if(m.pour==="confrere") C=CH.confrere; }
  else if(e==="N4"&&/envoy|keskastel/i.test(l)&&!/reçu/i.test(l)) k="marbrier|"+(/lantz/i.test(l)?"LANTZ":"Keskastel");
  else if(e==="N5"&&/médaillon|céram/i.test(l)&&/envoy|command/i.test(l)) k="medaillon|";
  else if(e==="N5"&&/envoy/i.test(l)&&/gravure|plaque/i.test(l)) k="graveur|";
  else if(/^(Récap envoyé à la famille|Obsèques : famille prévenue de la date|Rappel envoyé à la famille|(Mail|Lettre) à la famille : heure changée)$/.test(l)) k="famille|", doc="famille";
  else if(/^(Nécrologie|Avis de décès|Avis mortuaire|Rectification)\b.*(envoy|dépos)/i.test(l)&&!/famille/i.test(l)||e==="BON"&&/correction demandée/i.test(l)) k="journal|", doc="journal";
  else if(e==="PORT") k="prestim|", doc="port";
  if(!k) return null; return {k:k,s:k.split("|")[0],p:k.split("|")[1]||"",doc:doc,C:C||CH[k.split("|")[0]]||CH.autre,t:t,cor:cor,tel:tel,a:PFMAIL.test(m.a||"")?m.a:""}; }

 /* les mails partis (conversations de lib/mails-dossier.js) → envois ; anciens = les noms d'avant */
 function deMails(F,anciens){ var L=[], vus={};
  (F||[]).forEach(function(f){ (f.mails||[]).forEach(function(m){ if(vus[m.id]) return; vus[m.id]=1; var de=S(m.from&&m.from.emailAddress&&m.from.emailAddress.address).toLowerCase(); if(!/@pf-burkhard\.fr$/.test(de)) return;
    var t=Date.parse(m.sentDateTime||m.receivedDateTime), sujet=S(m.subject), txt=plat(sujet+" "+S(m.bodyPreview));
    (m.toRecipients||[]).forEach(function(r){ var a=S(r.emailAddress&&r.emailAddress.address).toLowerCase(), n=S(r.emailAddress&&r.emailAddress.name), q=plat(a+" "+n), k="", C=null; if(!a||/@pf-burkhard\.fr$/.test(a)) return;
      if(/crema|krema|feuerbest/.test(q)) k="crema|"+(creNom(a+" "+n)||(/feuerbest/.test(q)?"Sarrebruck":n));
      else if(/mairie|commune|etat ?civil|ville de/.test(q)){ k="mairie|"+n.replace(/^mairie\s+(de |du |d['’]|des )?/i,"").replace(/^.*@.*$/,""); C=pourMairie(sujet+" "+S(m.bodyPreview)); }
      else if(/marbr|granit/.test(q)) k="marbrier|"+(/keskastel/.test(q)?"Keskastel":n);
      else if(/gravure/.test(q)) k="graveur|"; else if(/ceram/.test(q)) k="medaillon|"; else if(/prefecture|pref /.test(q)) k="prefecture|";
      else if(anciens.some(function(x){ return x&&txt.indexOf(plat(x))>=0; })&&!(window.PFMAILS&&PFMAILS.perso&&PFMAILS.perso(a))) k="autre|"+(n||a); else return;
      L.push({k:k,s:k.split("|")[0],p:k.split("|")[1]||"",doc:plat(sujet).slice(0,40),C:C||CH[k.split("|")[0]],t:t,a:a,mail:true}); }); }); });
  return L; }

 /* o = {nom, jou, mails (conversations), plan: [{type, quand, avecH, lieu, fait}]} → {R: lignes, C: ce qui a changé} */
 function calculer(o){ var J=o.jou||[], now=o.now||Date.now(), C=corrections(J,o.nom), vide={R:[],C:[]}; if(!C.length) return vide;
  var der={}; C.forEach(function(x){ der[x.c]=x; });
  var debutJ=new Date(now); debutJ.setHours(0,0,0,0); var passe=function(c){ return QH[c]&&der[c]?Date.parse(der[c].apres)<now:SUR[c]?(o.plan||[]).some(function(p){ return HEURE[p.type]===SUR[c]&&p.quand&&+p.quand<now; }):false; };
  Object.keys(der).forEach(function(c){ if(passe(c)) delete der[c]; }); if(!Object.keys(der).length) return vide;
  var E=J.map(envoi).filter(Boolean), M=deMails(o.mails,C.filter(function(x){ return x.c==="nom"; }).map(function(x){ return x.avant; }));
  /* le mail et sa ligne au Journal sont le même envoi : la ligne prend l'adresse ; un mail sans ligne compte aussi */
  M.forEach(function(m){ var e=E.filter(function(x){ return !x.cor&&x.s===m.s&&Math.abs(x.t-m.t)<9e5&&(!x.p||!m.p||plat(x.p)===plat(m.p)); }); if(e.length) e.forEach(function(x){ x.a=m.a; if(!x.p) x.p=m.p; }); else E.push(m); });
  /* la ligne ne dit pas quelle mairie, quel crématorium, quel marbrier : celui noté au même moment, le seul connu, ou celui du Planning */
  var crP=(o.plan||[]).filter(function(p){ return p.type==="Crémation"; }).map(function(p){ return creNom(p.lieu); })[0]||"";
  E.forEach(function(x){ if(!/^(mairie|crema|marbrier)$/.test(x.s)||x.p) return; var y=E.filter(function(z){ return z.s===x.s&&z.p; }), u={}; y.forEach(function(z){ u[z.p]=1; }); var n=y.filter(function(z){ return Math.abs(z.t-x.t)<36e5; })[0]||(Object.keys(u).length===1?y[0]:null); if(n) x.p=n.p; else if(x.s==="crema"&&!der.crema) x.p=crP; });
  E.forEach(function(x){ x.k=x.s+"|"+plat(x.p); });
  E.sort(function(a,b){ return a.t-b.t; });
  /* la valeur qu'un envoi portait */
  var porte=function(e,c){ var x=C.filter(function(y){ return y.c===c&&y.t>e.t; })[0]; return x?x.avant:der[c].apres; };
  var G={}, ordre=[]; E.forEach(function(e){ if(!G[e.k]){ G[e.k]=[]; ordre.push(e.k); } G[e.k].push(e); });
  var R=ordre.map(function(k){ var L=G[k], e0=L.filter(function(x){ return x.p; })[0]||L[0], r={g:k,k:e0.s+"|"+e0.p,s:e0.s,p:e0.p,qui:qui(e0),e:[],t:0,a:"",tel:true};
    L.forEach(function(e){ if(e.a) r.a=e.a; });
    Object.keys(LIB).filter(function(c){ return der[c]; }).forEach(function(c){ var u=null; L.forEach(function(e,i){ if(!e.C[c]||pareil(c,porte(e,c),der[c].apres)) return;
        if(L.slice(i+1).some(function(z){ return z.C[c]&&pareil(c,porte(z,c),der[c].apres)&&(z.cor||z.doc===e.doc||LIEN[e.s]); })) return; u=e; });
      if(!u) return; r.e.push({c:c,avant:porte(u,c),apres:der[c].apres}); if(u.t>r.t) r.t=u.t; if(!u.tel) r.tel=false; r.depuis=Math.max(r.depuis||0,der[c].t); });
    return r; }).filter(function(r){ return r.e.length; });
  /* le crématorium a donné une heure, et rien d'écrit n'est retrouvé avant la correction : on le dit, on ne devine pas */
  var cr=(o.plan||[]).filter(function(p){ return p.type==="Crémation"&&!p.fait&&p.avecH&&p.quand&&+p.quand>now; })[0], cn=cr&&creNom(cr.lieu), ck=cn&&"crema|"+plat(cn);
  if(cn&&!G[ck]&&!der.crema){ var q=["nom","nee","cre"].filter(function(c){ return der[c]; }); if(q.length) R.push({k:"crema|"+cn,s:"crema",p:cn,qui:"Crématorium de "+cn,e:q.map(function(c){ var x=C.filter(function(y){ return y.c===c; }); return {c:c,avant:x[0].avant,apres:der[c].apres}; }).filter(function(x){ return !pareil(x.c,x.avant,x.apres); }),t:0,a:"",tel:true,depuis:der[q[0]].t}); }
  R=R.filter(function(r){ return r.e.length; });
  /* changé de crématorium : l'ancien doit annuler, le nouveau reçoit son bon par le chemin */
  R.forEach(function(r){ r.lien=!!LIEN[r.s]; r.stop=r.s==="crema"&&r.e.some(function(x){ return x.c==="crema"; });
   r.aut=r.s==="mairie"&&G[r.g].some(function(x){ return x.C.meb||x.C.cre||x.C.inh; });   /* avis réglementation du 26/12 : un mail ne corrige pas une autorisation signée, on la redemande */
   r.vite=!r.lien&&r.e.some(function(x){ return QH[x.c]&&Math.min(Date.parse(x.avant)<now?Infinity:Date.parse(x.avant),Date.parse(x.apres))-now<864e5; }); });
  var vus={}; return {R:R.filter(function(r){ return !r.lien; }).concat(R.filter(function(r){ return r.lien; })),C:Object.keys(LIB).filter(function(c){ return R.some(function(r){ return r.e.some(function(x){ return x.c===c; }); }); }).map(function(c){ var x; R.forEach(function(r){ r.e.forEach(function(y){ if(y.c===c&&!vus[c]){ x=y; vus[c]=1; } }); }); return x; })}; }
 function qui(e){ return e.s==="crema"?(e.p?"Crématorium de "+e.p:"Le crématorium"):e.s==="mairie"?(e.p?"Mairie "+deLieu(e.p):"La mairie"):e.s==="marbrier"?(e.p==="Keskastel"?"Marbrerie de Keskastel":e.p||"Le marbrier"):e.s==="autre"?e.p:e.s==="scelles"?"Les scellés"+(/police/i.test(e.p)?" (police)":/maire/i.test(e.p)?" (mairie)":""):NOMS[e.s]||e.p; }
 function deLieu(v){ return /^[aeiouyàâäéèêëîïôöùûüh]/i.test(v)?"d'"+v:"de "+v; }

 /* ---------- à lire ---------- */
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], JL=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], ML=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"], z=function(n){ return String(n).padStart(2,"0"); };
 var hT=function(d){ return d.getHours()+"\u00a0h"+(d.getMinutes()?"\u00a0"+z(d.getMinutes()):""); }, jl=function(d){ return JL[d.getDay()]+" "+(d.getDate()===1?"1er":d.getDate())+" "+ML[d.getMonth()]; };
 function dit(c,v,autre,long){ if(!QH[c]) return S(v); var d=new Date(v), a=autre?new Date(autre):null, sans=!d.getHours()&&!d.getMinutes(); if(!long&&a&&d.toDateString()===a.toDateString()) return sans?"heure à fixer":hT(d); return (long?jl(d)+(sans?"":" à "):JC[d.getDay()]+" "+z(d.getDate())+"/"+z(d.getMonth()+1)+(sans?"":" "))+(sans?", heure à fixer":hT(d)); }   /* 29/12 : un jour sans heure n'est pas « 0 h » */
 function mots(L){ var u={}; L.forEach(function(x){ u[MOT[x.c]]=1; }); return Object.keys(u); }
 function ancien(L){ var m=mots(L); return m.length>1?"les anciennes informations":{nom:"l'ancien nom",heure:"l'ancienne heure",lieu:"l'ancien lieu"}[m[0]]||"l'ancienne "+m[0]; }
 var jourDe=function(t){ var d=new Date(t); return "le "+z(d.getDate())+"/"+z(d.getMonth()+1); };

 /* ---------- le mail ---------- */
 function mail(r,x){ var nom=sansTest(x.nom), n=nom.split(" "), N=n.filter(function(w){ return w.length>1&&w===w.toUpperCase(); }).join(" "), P=n.filter(function(w){ return !(w.length>1&&w===w.toUpperCase()); }).join(" "), civ=/^m(me|lle|adame|ademoiselle)/i.test(x.civ||"")?"Madame ":/^m/i.test(x.civ||"")?"Monsieur ":"", id=r.e.some(function(y){ return ID.indexOf(y.c)>=0; }), tu=r.s==="graveur"||r.s==="marbrier"&&r.p==="Keskastel", b=[], f=[];
  b.push(tu?"Salut,":"Bonjour,"); b.push(tu?"J'espère que tu vas bien.":"J'espère que vous allez bien.");   /* règle de l'agence du 28/12 : un mot aimable d'abord */
  if(r.stop) b.push("La crémation de "+civ+nom+" n'aura finalement pas lieu chez vous. <b>Merci d'annuler le rendez-vous.</b>");
  else if(id&&r.e.every(function(y){ return ID.indexOf(y.c)>=0; })) b.push("Une erreur s'est glissée "+(r.t?"dans notre envoi du "+jl(new Date(r.t)):"dans ce que nous vous avons donné")+" pour <b>"+esc(civ+nom)+"</b>. "+(tu?"Tu peux corriger de ton côté, s'il te plaît ?":"Voici ce qu'il faut lire :"));
  else b.push((r.t?"Depuis notre envoi du "+jl(new Date(r.t))+", une":"Une")+(r.e.length>1?" partie des":"")+" information"+(r.e.length>1?"s":"")+" a changé pour <b>"+esc(civ+nom)+"</b>. "+(tu?"Tu peux corriger de ton côté, s'il te plaît ?":r.aut?"Voici la bonne :".replace("la bonne",r.e.length>1?"les bonnes":"la bonne"):"Pourriez-vous corriger de votre côté, s'il vous plaît ?"));
  if(!r.stop) f.push(r.s==="mairie"?""+(r.aut?"<b>Si l'autorisation est déjà signée, pourriez-vous nous en envoyer une corrigée</b>, ou nous donner votre accord par retour de mail ?":"Pourriez-vous nous envoyer le document corrigé ?"):r.s==="crema"?(id?"<b>Merci de corriger aussi l'acte.</b>":"Un petit mot de votre part pour confirmer, et tout est en ordre."):r.s==="graveur"||r.s==="medaillon"?(tu?"Si c'est déjà gravé, dis-le-nous et on regarde ça ensemble.":"Si la commande est déjà lancée, dites-le-nous et nous regardons cela ensemble."):tu?"Dis-nous si ça te pose un souci.":"Le reste ne change pas.");
  f.push(tu?"Merci beaucoup !":r.s==="mairie"?"Merci beaucoup pour votre aide.":"Merci beaucoup !");
  var L=r.stop?r.e.filter(function(y){ return y.c==="cre"; }).map(function(y){ return [LIB.cre+" annulée",dit("cre",y.avant,"",true),""]; }):r.e.map(function(y){ return [LIB[y.c],dit(y.c,y.avant,"",true),dit(y.c,y.apres,"",true)]; });
  return {objet:(r.stop?"Annulation, crémation : ":r.aut?"Autorisation à corriger : ":"Correction : ")+N+" "+P,tete:b,pied:f,
   table:L.length?'<table style="border-collapse:collapse;margin:0 0 14px">'+L.map(function(l){ return '<tr><td style="padding:4px 18px 4px 0;vertical-align:top;color:#444'+(l[0].length<22?";white-space:nowrap":"")+'">'+esc(l[0])+'</td><td style="padding:4px 0"><s style="color:#8a3a33">'+esc(l[1])+"</s>"+(l[2]?"<br><b>"+esc(l[2])+"</b>":"")+"</td></tr>"; }).join("")+"</table>":""}; }

 /* ---------- la carte ---------- */
 function css(){ if(document.getElementById("pfcoS")) return; var s=document.createElement("style"); s.id="pfcoS"; s.textContent=
  ".pfco{margin:0 0 18px;padding:20px 22px;border-radius:26px;background:#fff8ee;box-shadow:inset 0 0 0 1.5px #f3ddbb;color:#1d2b4a;text-align:left;font-size:17px;line-height:1.35}.pfco[hidden]{display:none!important}"
  +".pfco h2{margin:0!important;font-size:23px!important;font-weight:750!important;letter-spacing:-.02em;line-height:1.2;color:#1d2b4a!important}.pfco .cg{margin:6px 0 0;font-size:18px;overflow-wrap:anywhere}.pfco .cg small{color:#5f6b7f;font-size:15.5px;margin-right:6px}.pfco s{color:#8a5a4f}.pfco .cg b{font-weight:700}"
  +".pfco ul{list-style:none;margin:14px 0 0;padding:4px 16px;border-radius:18px;background:#fff}.pfco li{display:flex;align-items:center;gap:6px 12px;min-height:60px;padding:6px 0;border-top:1px solid #f0ece5}.pfco li:first-child{border-top:0}.pfco li>div{flex:1;min-width:0}.pfco li b{display:block;font-weight:650;overflow-wrap:anywhere}.pfco li small{display:block;color:#5f6b7f;font-size:15.5px}.pfco li small.at{color:#8f4a00;font-weight:600}"
  +".pfco li :is(button,a){flex:none;display:inline-flex;align-items:center;min-height:44px;margin:0;padding:0 6px;border:0;background:none;color:#0060c2;font:inherit;font-size:16px;font-weight:600;text-decoration:none;cursor:pointer;width:auto}"
  +".pfco .go{display:block;width:100%;min-height:58px;margin:14px 0 0;padding:8px 20px;border:0;border-radius:18px;background:#0071e3;color:#fff;font:inherit;font-size:19px;font-weight:650;cursor:pointer}.pfco .go:disabled{background:#e4e5ea;color:#6b7080}.pfco .au{display:block;width:100%;min-height:44px;margin:8px 0 0;padding:0 6px;border:0;background:none;color:#0060c2;font:inherit;font-size:16px;font-weight:600;cursor:pointer}.pfco .nd{margin:6px 2px 0;color:#5f6b7f;font-size:15px;text-align:center}.pfco .nt{margin:10px 2px 0;color:#8f4a00;font-size:15.5px;font-weight:600}"
  /* un seul bouton bleu par écran : tant qu'une correction attend, celui du chemin devient blanc */
  +"body:has(.pfco .go) #dChemin .pcB.p{background:#fff!important;color:#0060c2!important;box-shadow:inset 0 0 0 1.5px #d5d9e2!important}"
  +"#pfcw{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;border:0;margin:0;width:auto;height:auto;max-width:none;max-height:none}#pfcw::backdrop{background:none}"
  +"#pfcw .w{background:#f5f5f7;border-radius:24px;max-width:620px;width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.18);font:17px/1.45 Inter,-apple-system,Helvetica,Arial,sans-serif;color:#1f2f4d;text-align:left}"
  +"#pfcw .hd{display:flex;align-items:center;gap:10px;padding:18px 24px 12px}#pfcw h3{margin:0;font-size:22px;line-height:1.2;flex:1;color:#1f2f4d}#pfcw h3 small{display:block;font-size:15px;font-weight:500;color:#5f6677;margin-bottom:3px}#pfcw .x{border:0;background:#e8e9ee;color:#5f6677;width:44px;height:44px;border-radius:50%;font:inherit;cursor:pointer;flex:none;padding:0;margin:0}"
  +"#pfcw .co{overflow:auto;padding:0 24px 8px;flex:1}#pfcw .ca{background:#fff;border-radius:18px;padding:16px 18px;margin:0 0 12px;overflow-wrap:anywhere}#pfcw .ca p{margin:0 0 10px;border-radius:6px;outline-offset:4px}#pfcw .ob{font-weight:700;font-size:18px;margin:0 0 12px}#pfcw .a{border-bottom:1px solid #eceef2;padding-bottom:10px;margin-bottom:12px;color:#5f6677}#pfcw .a b{color:#1f2f4d}"
  +"#pfcw label{display:block!important;font-size:15px;color:#5f6677;font-weight:600;margin:0 0 14px}#pfcw input{display:block;width:100%!important;max-width:none!important;margin:5px 0 0;box-sizing:border-box;border:1.5px solid #d2d2d7;border-radius:12px;padding:10px 12px;min-height:48px;font:inherit;font-size:17px;color:#1f2f4d;background:#fff}#pfcw .sg{zoom:.8;pointer-events:none;color:#000}"
  +"#pfcw .er{color:#a85200;font-weight:600;font-size:16px;padding:0 24px}#pfcw .er:empty{display:none}#pfcw .bt{display:flex;gap:10px;justify-content:flex-end;padding:14px 24px 18px}#pfcw .b{width:auto;margin:0;flex:none;border:1.5px solid #dfe2e8;background:#fff;color:#0062c4;border-radius:14px;min-height:52px;padding:0 20px;font:inherit;font-weight:650;cursor:pointer}#pfcw .b.go{background:#0071e3;border-color:#0071e3;color:#fff;padding:0 34px}#pfcw .b:disabled{background:#e4e5ea;border-color:#e4e5ea;color:#6b7080;cursor:default}"
  +"@media(max-width:700px){.pfco{padding:18px 16px;border-radius:22px}.pfco ul{padding:2px 14px}#pfcw{padding:0;align-items:flex-end}#pfcw .w{border-radius:24px 24px 0 0;max-height:94vh}#pfcw .hd{padding:16px 16px 10px}#pfcw .co{padding:0 16px 6px}#pfcw .er{padding:0 16px}#pfcw .bt{padding:10px 16px calc(14px + env(safe-area-inset-bottom))}#pfcw .bt .b.go{flex:1;padding:0 10px}#pfcw .bt .b{padding:0 16px}}";
  document.head.appendChild(s); }
 /* gardées sur ce poste, pas encore écrites au Journal : elles comptent déjà ici, le mail est parti */
 function attente(nom){ try{ return PFJOURNAL.attente().map(function(y){ return y.f; }).filter(function(f){ return f&&f.Etape==="COR"&&cle(f.Title)===cle(nom); }); }catch(e){ return []; } }
 /* 29/12 (« les personnes et organismes dehors ») : l'appli n'écrit jamais à la fleuriste de la famille ni à l'église : une personne donne l'adresse. Seulement le nom, les heures et les lieux, jamais la naissance ni le décès. */
 function libre(X,o){ var L=X.C.filter(function(c){ return c&&CH.confrere[c.c]; }); return L.length?{k:"",s:"autre",p:"",qui:"Quelqu'un d'autre",e:L,t:0,a:"",libre:true}:null; }
 /* o = {nom, civ, dossierId, jou, plan, mails, mailsEtat ("lit"|"ok"|"ko"|"autre"|"co"|"ferme"), liens:{famille,journal,prestim}, demo, test, jeton(portées), frais() → Journal relu, apres(), toast(texte, annuler), annuaire(commune) → adresse} */
 function carte(el,o){ if(!el) return; css(); el._o=o; var X=calculer(Object.assign({},o,{jou:(o.jou||[]).concat(attente(o.nom))})); el._X=X; var A=X.R.filter(function(r){ return !r.lien; });
  el.hidden=!X.R.length; el.classList.add("pfco","no-pf"); if(!X.R.length){ el.innerHTML=el._h=""; return X; }
  var n=X.R.length, seul=X.C.length===1, lu=o.mailsEtat==="ok"||o.mailsEtat==="lit"||o.mailsEtat==="ferme"||!o.mailsEtat;
  var a1=ancien(X.C), h="<h2>"+(n===1?a1.charAt(0).toUpperCase()+a1.slice(1)+(X.C.length&&/^les/.test(a1)?" sont ":" est ")+(X.R[0].t?"déjà ":"peut-être ")+"parti"+(/^les/.test(a1)?"es":/^l'ancienne/.test(a1)?"e":""):n+" destinataires ont "+a1)+"</h2>"
   +X.C.slice(0,4).map(function(c){ return '<p class="cg">'+(seul&&c.c==="nom"?"":"<small>"+LIB[c.c]+"</small>")+"<s>"+esc(dit(c.c,c.avant,c.apres))+"</s> → <b>"+esc(dit(c.c,c.apres,c.avant))+"</b></p>"; }).join("")
   +"<ul>"+X.R.map(function(r,i){ return "<li><div><b>"+esc(r.qui)+"</b>"+(r.t?"<small>"+(r.tel?"Prévenu par téléphone ":r.s==="famille"?"Prévenue ":"Envoyé ")+jourDe(r.t)+"</small>"+(r.aut?"<small>Autorisation à faire corriger</small>":""):'<small class="at">Pas de trace écrite : à vérifier</small>')+(r.vite?'<small class="at">C\'est tout proche : appelez aussi</small>':"")+"</div>"
     +(r.lien?'<a href="'+esc((o.liens||{})[r.s]||"#")+'">'+({famille:"Renvoyer",journal:"Corriger",prestim:"Ouvrir"})[r.s]+" ›</a>":'<button type="button" data-dit="'+i+'">Déjà prévenu</button>')+"</li>"; }).join("")+"</ul>"
   +(A.length?'<button type="button" class="go" data-go>Relire '+(A.length>1?"les "+A.length+" mails":"le mail")+"</button>":"")
   +(libre(X,o)?'<button type="button" class="au" data-au>Prévenir quelqu\'un d\'autre : fleuriste, église…</button>':"")
   +(o.mailsEtat==="ferme"?'<p class="nd">Un mail écrit directement dans Outlook ne se voit pas ici.</p>':lu?"":'<p class="nt">Les mails de contact@ n\'ont pas pu être lus : il manque peut-être quelqu\'un.</p>');
  if(el._h!==h){ el.innerHTML=h; el._h=h; }
  if(!el._b){ el._b=1; el.addEventListener("click",async function(ev){ var b=ev.target.closest("button"), p=el._o; if(!b||b.disabled) return;
    if(b.dataset.go!=null){ ouvrir(el._X.R.filter(function(r){ return !r.lien; }),p); return; }
    if(b.dataset.au!=null){ ouvrir([libre(el._X,p)],p); return; }
    if(b.dataset.dit==null) return; var r=el._X.R[+b.dataset.dit]; b.disabled=true;
    try{ var j=await noter(r,p,true); p.apres(); p.toast("✓ Noté : "+r.qui+" est prévenu"+(/^(Marbrerie|Mairie|Préfecture|La )/.test(r.qui)?"e":""),j&&j.f&&j.f._id?async function(){ try{ await PFJOURNAL.changer(j.f._id,{Etat:"Annulé"},{jeton:p.jeton}); }catch(e){ p.toast("Pas annulé : réessayez."); } p.apres(); }:null); }
    catch(e){ b.disabled=false; p.toast("Pas noté : vérifiez la connexion et réessayez."); } }); }
  return X; }
 async function noter(r,o,dit){ return PFJOURNAL.noter({nom:o.nom,dossierId:o.dossierId||0,etape:"COR",etat:"Fait",libelle:(dit?"Déjà prévenu : ":r.stop?"Annulation envoyée : ":"Correction envoyée : ")+r.qui,motif:"dest="+r.k.replace(/[;=]/g," ")+";champs="+r.e.map(function(x){ return x.c; }).join(",")},{jeton:o.jeton}); }

 function aQui(r){ return "Envoyer"+({crema:" au crématorium",mairie:" à la mairie",marbrier:r.p==="Keskastel"?" à Keskastel":" au marbrier",graveur:" à JS Gravure",medaillon:" à DT Céramic",prefecture:" à la préfecture"}[r.s]||""); }
 function fermer(){ var w=document.getElementById("pfcw"); if(w) w.remove(); }
 function ouvrir(L,o){ css(); fermer(); if(!L.length) return; var i=0, faits=0, w=document.createElement("dialog"), occupe=false, m=null; w.id="pfcw"; w.setAttribute("aria-label","Corrections à relire"); document.body.appendChild(w); if(w.showModal) w.showModal(); else w.setAttribute("open","");
  var $=function(q){ return w.querySelector(q); }, bon=function(a){ return PFCONFIRME.MAIL_OK.test(S(a)); };
  /* un double clic sur « Envoyer » ne doit ni toucher la page derrière, ni envoyer le mail suivant sans qu'il soit relu */
  var souffle=function(){ occupe=true; setTimeout(function(){ occupe=false; },600); };
  function fin(){ occupe=true; w.innerHTML=""; w.style.background="none"; setTimeout(function(){ w.remove(); },500); if(faits) o.toast((o.demo?"Exemple, rien n'est parti · ":"")+"✓ "+(faits>1?faits+" corrections envoyées":"Correction envoyée")); }
  function suite(){ i++; if(i>=L.length) fin(); else{ page(); souffle(); } }
  async function page(){ var r=L[i], moi=i; m=mail(r,o); if(!r.a&&r.s==="crema"&&r.p==="Sarrebruck") r.a="krematorium-saarbruecken@feuerbestattung-saar.de";   /* la même que lib/sarrebruck.js */ if(!r.a&&r.s==="marbrier"&&r.p==="Keskastel") r.a="contact@lamarbreriedekeskastel.fr";
   var connu=bon(r.a), ed=function(t){ return '<p contenteditable="plaintext-only" spellcheck="true">'+t+"</p>"; };
   w.innerHTML='<div class="w"><div class="hd"><h3>'+(L.length>1?"<small>"+(i+1)+" sur "+L.length+"</small>":"")+esc(r.qui)+'</h3><button type="button" class="x" aria-label="Fermer">✕</button></div><div class="co"><div class="ca">'
    +(connu?'<div class="a">À <b>'+esc(r.a)+"</b></div>":'<label>Adresse mail<input type="email" inputmode="email" autocapitalize="off" autocomplete="off" placeholder="'+(r.libre?"fleuriste@exemple.fr":"nom@exemple.fr")+'"></label>')
    +'<div class="ob">'+esc(m.objet)+'</div><div class="tx">'+m.tete.map(ed).join("")+m.table+m.pied.map(ed).join("")+'</div><div class="sg">'+PFCONFIRME.signature().replace(/cid:logo-pfb/g,esc(PFCONFIRME.BASE)+"logo-signature.png")+'</div></div></div><div class="er" role="alert"></div><div class="bt">'+(L.length>1?'<button type="button" class="b" data-a="non">Passer</button>':"")+'<button type="button" class="b go" data-a="go"'+(connu?"":" disabled")+">"+esc(aQui(r))+"</button></div></div>";
   $(".co").scrollTop=0; if(connu) return; var q=$("input"); q.addEventListener("input",function(){ $(".go").disabled=!bon(q.value); });
   if(o.annuaire) try{ var a=await o.annuaire(r); if(a&&moi===i&&!q.value&&q.isConnected){ q.value=a; $(".go").disabled=!bon(a); } }catch(e){ console.warn("annuaire",e); } }
  w.addEventListener("cancel",function(ev){ ev.preventDefault(); if(!occupe) fin(); });
  w.addEventListener("click",async function(ev){ if(occupe) return; if(ev.target.closest(".x")){ fin(); return; } var b=ev.target.closest("[data-a]"); if(!b||b.disabled) return; if(b.dataset.a==="non"){ suite(); return; }
   var r=L[i], q=$("input"), a=q?S(q.value):r.a, er=$(".er"), c=$(".tx").cloneNode(true); er.textContent=""; occupe=true; b.disabled=true; b.textContent="Envoi…";
   try{ if(!o.demo){ await o.jeton(["Mail.Send"]);   /* le droit d'abord : une fenêtre Microsoft demandée après une attente serait bloquée */
      /* un collègue l'a peut-être déjà fait depuis un autre poste ; Journal illisible : rien ne part */
      var J=await o.frais(), y=calculer(Object.assign({},o,{jou:J.concat(attente(o.nom))})).R.filter(function(x){ return x.k===r.k; })[0];
      if(!y&&!r.libre){ occupe=false; b.textContent=aQui(r); er.textContent="Déjà fait par un collègue."; b.textContent="Suite"; b.disabled=false; b.dataset.a="non"; o.apres(); return; } }
     [].forEach.call(c.querySelectorAll("p"),function(p){ p.removeAttribute("contenteditable"); p.removeAttribute("spellcheck"); if(!S(p.textContent)) p.remove(); });
     await PFCONFIRME.envoyer({a:a,objet:m.objet,html:c.innerHTML},o); }
   catch(e){ occupe=false; b.disabled=false; b.textContent=aQui(r); var q=S(e&&e.message||e); er.textContent="Le mail n'est pas parti : "+(/^\d{3}\b|fetch|network|load failed/i.test(q)?"Microsoft ne répond pas, réessayez dans un instant.":q); return; }
   if(r.libre){ r.p=a; r.k="autre|"+a; r.qui=a; }   /* si ça change encore, cette personne reviendra dans la liste */
   var j=null; try{ j=await noter(r,o); }catch(e){ console.warn("journal",e); } faits++; occupe=false; if(!j||!j.ok&&!j.attente) o.toast("Mail parti, mais pas noté au dossier."); o.apres(); suite(); });
  page(); }

 /* ---------- l'accueil : une ligne par défunt ---------- */
 /* lignes = tout le Journal → [{nom, X}] ; seulement ce que le Journal sait, le détail est sur la page du défunt */
 function lignes(J,now){ var G={}; (J||[]).forEach(function(f){ var k=cle(f.Title); if(k) (G[k]=G[k]||[]).push(f); }); now=now||Date.now();
  return Object.keys(G).map(function(k){ var L=G[k], C=corrections(L,L[0].Title); if(!C.length||C[C.length-1].t<now-30*864e5) return null; var nom=sansTest(L[L.length-1].Title), X=calculer({nom:nom,jou:L.concat(attente(nom)),now:now}); X.R=X.R.filter(function(r){ return !r.lien; }); if(!X.R.length) return null;
    var q=X.C.map(function(c){ return QH[c.c]?Date.parse(c.apres):0; }).filter(Boolean).sort()[0]; return {k:k,nom:nom,X:X,lim:q||0}; }).filter(Boolean); }
 /* l'accueil donne le Journal qu'il vient de lire (aucune lecture de plus) */
 function accueil(box,J,qs){ if(!box) return; box.innerHTML=lignes(J).slice(0,6).map(function(l){ var n=l.X.R.length; return '<div data-id="cor-'+esc(l.k)+'" data-def="'+esc(l.nom)+'" data-haut'+(l.lim?' data-lim="'+new Date(l.lim).toISOString()+'"':"")+"><i>✉️</i><div><b>Correction à envoyer : "+esc(l.nom)+"</b><span>"+esc((l.X.C.length>1?"":LIB[l.X.C[0].c]+" : "+dit(l.X.C[0].c,l.X.C[0].avant,l.X.C[0].apres)+" → "+dit(l.X.C[0].c,l.X.C[0].apres,l.X.C[0].avant)+" · ")+(n>1?n+" destinataires ont "+ancien(l.X.C):l.X.R[0].qui+" a "+ancien(l.X.C)))+'</span></div><div class="ac"><a class="pr" href="dossier.html'+(qs||"")+"#defunt="+encodeURIComponent(l.nom)+'">Ouvrir</a></div></div>'; }).join(""); }

 window.PFCORR={COL:COL,tracer:tracer,ecarts:ecarts,calculer:calculer,corrections:corrections,envoi:envoi,mail:mail,carte:carte,ouvrir:ouvrir,lignes:lignes,accueil:accueil,LIB:LIB,depuis:function(t){ DEBUT=t; }};
})();
