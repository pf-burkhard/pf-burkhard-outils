/* 23/12/2026 (bilan PF - Réglementation « Cartes services à proposer après obsèques » du 16/12/2026) : « 🕊️ Prendre des nouvelles »
   2 mois après le décès, une seconde fois à 6 mois, puis plus rien. Reprend le calcul de la branche feat/besoin-4-services (16/12).

   LA RÈGLE
   - CGCT L. 2223-33 (sanction L. 2223-35, 75 000 €) : aucune offre de services, marbrerie comprise (Cass. crim. 29/06/2004 n° 03-85.190),
     pendant 2 mois à compter du DÉCÈS, jamais des obsèques. Droit local d'Alsace-Moselle : ne change rien.
   - FIN = décès + 2 mois calendaires, même jour du mois, sinon dernier jour du mois (CPC art. 641, par analogie). DATE_LIBRE = FIN + 1 jour.
     Jamais J+60 ni J+61 (trop tôt certains mois) : 15/01/2027 → 16/03/2027 · 30/06/2026 → 31/08/2026 · 31/12/2026 → 01/03/2027 · 01/07/2026 → 02/09/2026
   - Carte 1 à DATE_LIBRE, carte 2 à décès + 6 mois (même méthode). Pas de date de décès : pas de carte.
   - Courrier : toujours permis. Téléphone : seulement si la famille a donné son accord (C. conso L. 223-1, depuis le 11/08/2026), avec la date et la preuve.
     Mail et SMS (CPCE L. 34-5) : pas proposés du tout, c'est le plus sûr. Jamais à domicile ni dans un lieu public (Cass. crim. 13/02/2007 n° 06-85.076).
   - La lettre ne cite aucun service (MOTS : les mots interdits, vérifiés par controle/services-dates.js).
   - « Ne plus proposer » : plus jamais de carte. Arrêt 3 ans après le dernier contact venu de la famille (CNIL).
   - Demande spontanée de la famille : une ligne tout de suite, pour ce seul service, même pendant les 2 mois, avec la trace écrite.
   - Contrat obsèques (C. assurances L. 511-1) : réservé à un conseiller habilité, pas proposé ici.

   MÉMOIRE = « Journal dossiers », Etape SERVICES, tout est dans Motif :
     fois=1|2;canal=courrier|tel;lettre=<id>   fait (Preuve = le texte envoyé ou dit)      revient=AAAA-MM-JJ   pas de réponse au téléphone
     accord=tel;le=AAAA-MM-JJ                  accord pour être appelé (Preuve = comment)   non=1                ne plus proposer
     demande=<id>;service=…;canal=…            demande de la famille                        regle=<id>           demande traitée
   Rien ne part tout seul. Aucun nom écrit ici (dépôt public). Page blanche : dossiers entrés dans l'appli depuis le 15/12/2026 à 18 h 24.
   PFSERVICES.calculer({dos, inf, jou, maintenant, test}) → les lignes d'« À faire » (simple calcul, affichées par lib/rien-oublie.js)
   PFSERVICES.ouvrir(ligne, o) · PFSERVICES.menu({nom, dossierId, deces, jou}, o) ; o = {jeton, demo, suite, apres} */
(function(){
 "use strict";
 if(window.PFSERVICES) return;
 var ETAPE="SERVICES", COUPE=Date.parse("2026-12-15T17:24:00Z");
 var MOTS=["offre","promotion","devis","tarif","prix","profitez","n'oubliez pas","il est temps de","nous pouvons vous proposer","gravure","plaque","médaillon","monument","marbrerie","fleurs","contrat"];
 var SERVICES={gravure:["Une gravure","Gravure","commander.html?c=g",/^Bon gravure envoyé/i],plaque:["Une plaque","Plaque","commander.html?c=g",/^Bon gravure envoyé/i],
  medaillon:["Un médaillon","Médaillon","commander.html?c=m",/^Médaillon ajouté/i],monument:["Un monument","Monument","keskastel.html",null],fleurs:["Des fleurs","Fleurs","",null]};
 var CANAL={agence:"À l'agence",tel:"Elle nous a appelés",mail:"Par mail ou courrier"};
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var cle=function(s){ return norm(s).split(" ").filter(function(x){ return x&&x!=="SUPPRIMER"&&x!=="TEST"&&x!=="FACTURE"; }).sort().join(" "); };
 var motif=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 var nomPropre=function(s){ var t=S(s).replace(/^(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,""); return window.PFJOURNAL?PFJOURNAL.prenomNom(t):t; };
 var nomSeul=function(n){ var w=S(n).split(/\s+/), M=w.filter(function(x){ return x.length>1&&x===x.toUpperCase(); }); return M.length?M.join(" "):w[w.length-1]; };
 var id=function(){ return Date.now().toString(36); };

 /* ---------- les dates ---------- SharePoint range un jour à minuit heure de Paris (= la veille en UTC) : on lit toujours le jour LOCAL */
 function jourLocal(v){ if(!v) return null; if(v instanceof Date) return isNaN(v)?null:new Date(v.getFullYear(),v.getMonth(),v.getDate());
  var s=S(v), m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s), d; if(m) return exact(+m[1],+m[2],+m[3]);
  m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if(m) return exact(+m[3],+m[2],+m[1]);
  if(!/^\d{4}-\d{2}-\d{2}T/.test(s)) return null; d=new Date(s); return isNaN(d)?null:new Date(d.getFullYear(),d.getMonth(),d.getDate()); }
 function exact(a,m,j){ var d=new Date(a,m-1,j); return d.getMonth()===m-1&&d.getDate()===j?d:null; }   // « 31/02 » n'existe pas : pas de date, donc pas de carte
 function plusMois(d,n){ var a=d.getFullYear(), m=d.getMonth()+n, der=new Date(a,m+1,0).getDate(); return new Date(a,m,Math.min(d.getDate(),der)); }
 function plusJours(d,n){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n); }
 function dateLibre(deces){ var d=jourLocal(deces); return d?plusJours(plusMois(d,2),1):null; }
 function dateSix(deces){ var d=jourLocal(deces); return d?plusMois(d,6):null; }
 var ymd=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); }, jma=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); };
 var annule=function(f){ return /annul/i.test(S(f.Etat)); };

 /* ---------- où en est cette famille ? ---------- J = toutes les lignes du Journal de ce défunt
    → {e:"sans-date"|"non"|"fini"|"attendre"|"carte", fois, prochaine, accord} */
 function etat(deces,J,ce){
  var a=jourLocal(ce||new Date()), d=jourLocal(deces), L=J.filter(function(f){ return !annule(f); }), M=L.filter(function(f){ return f.Etape===ETAPE; });
  var fait=function(n){ return M.some(function(f){ return motif(f.Motif,"fois")===String(n); }); };
  var accord=M.filter(function(f){ return motif(f.Motif,"accord")==="tel"; }).map(function(f){ return motif(f.Motif,"le"); }).sort().pop()||"";
  if(refus(L)) return {e:"non",accord:""};
  if(!d||d>a) return {e:"sans-date",accord:accord};
  var libre=dateLibre(d), six=dateSix(d);
  /* 3 ans après le dernier contact venu de la famille : décès (elle nous a confié les obsèques), demande, accord, appel où elle a répondu */
  var der=d; L.forEach(function(f){ var q=motif(f.Motif,"demande")||f.Etape==="APPEL"||motif(f.Motif,"repondu")?jourLocal(f.Quand):motif(f.Motif,"accord")?jourLocal(motif(f.Motif,"le")):null; if(q&&q>der&&q<=a) der=q; });
  if(fait(2)||a>=plusMois(der,36)) return {e:"fini",accord:accord};
  var n=a>=six?2:1, r={accord:accord,libre:libre,six:six,fois:n};   // à 6 mois : une seule carte, même si la 1re n'a pas été faite
  if(n===1&&(a<libre||fait(1))){ r.e="attendre"; r.prochaine=a<libre?libre:six; return r; }
  r.e=M.some(function(f){ return motif(f.Motif,"revient")>ymd(a); })?"attendre":"carte"; return r; }
 /* « Ne plus proposer », ou « Pas pour cette famille » répondu à l'appel des 7 jours (lib/rien-oublie.js) : on s'arrête aussi ici */
 function refus(J){ return J.some(function(f){ return !annule(f)&&(f.Etape===ETAPE&&motif(f.Motif,"non")==="1"||S(f.Libelle)==="Prise de nouvelles : pas pour cette famille"); }); }

 /* ---------- la lettre : des nouvelles, rien d'autre ---------- */
 var de=function(n){ return (/^([AEIOUÀÂÉÈÊËÎÏÔÖÛÜŒ]|Y[^AEIOUÀÂÉÈ]|H(?!ans|ara|ein|elm|orst|ard))/i.test(n)?"d'":"de ")+n; };   // d'Yvette, d'Hélène, de Yasmine, de Hans
 function texte(n,nom){ return (n===2?"Quelques mois":"Quelques semaines")+" ont passé depuis le départ "+de(nom)+". Toute l'équipe pense à vous. Nous restons à votre disposition si vous avez une question."; }
 var APPEL="Bonjour, je voulais prendre de vos nouvelles. Est-ce que tout va bien ? Nous restons à votre disposition si vous avez une question.";
 function interdits(t){ t=S(t).toLowerCase().replace(/’/g,"'"); return MOTS.filter(function(m){ return t.indexOf(m)>=0; }); }

 /* ---------- les lignes d'« À faire » ---------- */
 function calculer(a){
  var now=a.maintenant||new Date(), test=!!a.test, out=[], D={}, garde=function(n){ return S(n)&&/SUPPRIMER/i.test(n)===test; };
  var J=(a.jou||[]).filter(function(f){ return garde(f.Title); }), I=(a.inf||[]).filter(function(f){ return garde(f.Title); });
  var infDe=function(k,nom){ var L=I.filter(function(f){ return cle(f.Title)===k; }), f=L.length===1?L[0]:{}, x=!S(f.FamilleTel)&&L.length<2&&window.PFTELFAM&&PFTELFAM.trouver(nom,a.dos);   // deux fiches au même nom : aucun numéro affiché
   return x&&x.n?{Famille:S(f.Famille)||x.qui,FamilleTel:x.n}:f; };   // 30/12/2026 : sans numéro dans l'Info de dossier, celui de « Dossiers » (lib/famille-tel.js)
  (a.dos||[]).forEach(function(f){ if(!garde(f.Defunt)||!(Date.parse(f._cree)>=COUPE)) return; var k=cle(f.Defunt), x=D[k]=D[k]||{k:k,nom:S(f.Defunt),ids:[],dates:[]};
   if(+f._id) x.ids.push(+f._id); var d=jourLocal(f.DateDeces); if(d) x.dates.push(d); });
  I.forEach(function(f){ var x=D[cle(f.Title)], d=jourLocal(f.Deces); if(x&&d) x.dates.push(d); });
  Object.keys(D).forEach(function(k){ var x=D[k], n=nomPropre(x.nom), L=J.filter(function(f){ return cle(f.Title)===k||(+f.DossierID&&x.ids.indexOf(+f.DossierID)>=0); });
   var deces=x.dates.sort(function(p,q){ return q-p; })[0]||null, r=etat(deces,L,now), f=infDe(k,x.nom);   // deux dates pour le même nom : la plus tardive, on ne risque pas d'écrire trop tôt
   if(r.e!=="carte") return;
   out.push({k:"serv:"+k+":"+r.fois,type:"serv",ico:"🕊️",nom:x.nom,def1:n,dossierId:x.ids[0]||0,fois:r.fois,accord:r.accord,deces:jma(deces),famille:S(f.Famille),tel:S(f.FamilleTel),
    titre:"Prendre des nouvelles : famille "+nomSeul(n),sous:n+" · décès il y a "+(r.fois===2?"6":"2")+" mois · "+(r.accord?"d'accord pour être appelée":"une lettre à poster")}); });
  /* 💬 la famille a demandé : tout de suite, pour ce seul service, même si elle avait refusé d'être contactée */
  J.forEach(function(f){ var i=motif(f.Motif,"demande"), s=motif(f.Motif,"service"), V=SERVICES[s]; if(f.Etape!==ETAPE||annule(f)||!i||!V) return; var k=cle(f.Title), q=new Date(f.Quand);
   if(J.some(function(g){ return cle(g.Title)===k&&!annule(g)&&(motif(g.Motif,"regle")===i||V[3]&&V[3].test(S(g.Libelle))&&Date.parse(g.Quand)>+q); })) return;
   var n=nomPropre(f.Title), g=infDe(k,f.Title);
   out.push({k:"dem:"+i,type:"dem",ico:"💬",nom:S(f.Title),def1:n,dossierId:+f.DossierID||0,id:i,service:s,famille:S(g.Famille),tel:S(g.FamilleTel),
    titre:V[1]+" à la demande de la famille "+nomSeul(n),sous:n+" · demandé le "+z(q.getDate())+"/"+z(q.getMonth()+1)+" · "+(CANAL[motif(f.Motif,"canal")]||"").toLowerCase()}); });
  return out; }

 /* ---------- les gestes ---------- */
 async function noter(l,x,o){ x.nom=l.nom; x.dossierId=l.dossierId; x.etape=ETAPE; await PFJOURNAL.noter(x,{jeton:o.jeton}); if(o.apres) await o.apres(l); }   // pas de réseau : la ligne attend sur ce poste (lib/journal.js)
 var dit=function(o,t){ return (o.demo?"Exemple · ":"")+t; };
 var contact=function(l){ var t=S(l.tel).replace(/[^\d+]/g,""); return "👪 "+esc(l.famille||"Contact de la famille pas noté dans le dossier")+(t?' · <a href="tel:'+esc(t)+'">'+esc(l.tel)+"</a>":""); };

 function ouvrir(l,o){ if(l.type==="dem") return demande(l,o); PFCONFIRME.preparerLogo();
  var lettre={t:"🖨️ Imprimer la lettre",go:!l.accord,ouvre:function(){ imprimer(l,o); }};
  PFPLUS.question({sur:l.def1+" · décès le "+l.deces,titre:"Une lettre pour prendre des nouvelles",html:'<div class="o">«&nbsp;'+esc(texte(l.fois,l.def1))+'&nbsp;»</div>',
   choix:(l.accord?[{t:"📞 Appeler, la famille est d'accord",go:1,ouvre:function(){ appeler(l,o); }},lettre]:[lettre,{t:"La famille est d'accord pour être appelée",ouvre:function(){ accord(l,o); }}])
    .concat([{t:"Ne plus proposer",ouvre:function(){ nePlus(l,o); }}])}); }
 function imprimer(l,o){ var t=texte(l.fois,l.def1);
  if(!PFCONFIRME.imprimer({defunt:l.def1,salut:window.PFMAILSFAM?PFMAILSFAM.salut(l.famille):""},{objet:"Nous pensons à vous",html:"<p>"+t.split(/(?<=\.) /).map(esc).join("</p><p>")+"</p>"})){ PFCONFIRME.toast("⚠️ Le navigateur a bloqué la lettre : autorisez les fenêtres, puis recommencez"); return ouvrir(l,o); }
  PFPLUS.question({sur:l.def1,titre:"La lettre est bien imprimée ?",choix:[{t:"Oui, je la poste",go:1,dit:dit(o,"✓ Noté. À poster, ou à donner à l'agence"),fn:function(){
     return noter(l,{libelle:"Lettre à la famille : prendre des nouvelles",motif:"fois="+l.fois+";canal=courrier;lettre="+id(),preuve:t},o); }},{t:"Non, réimprimer",ouvre:function(){ imprimer(l,o); }}]}); }
 function accord(l,o){ var c=function(t){ return {t:t,dit:dit(o,"✓ Accord noté"),fn:async function(){ var e=document.getElementById("pfsvD"), q=jourLocal(e&&e.value); if(!q||q>new Date()) throw new Error("la date de l'accord n'est pas bonne");
    await noter(l,{etat:"Info",libelle:"Accord de la famille pour être appelée",motif:"accord=tel;le="+ymd(q),preuve:t+", le "+jma(q)},o); }}; };
  PFPLUS.question({sur:l.def1,titre:"Comment a-t-elle donné son accord ?",html:'<div class="o">Seulement si elle l\'a déjà dit. On ne l\'appelle pas pour lui demander.<br><label for="pfsvD" style="font-weight:600">Le </label><input id="pfsvD" type="date" value="'+ymd(new Date())+'" max="'+ymd(new Date())+'" style="font:inherit;border:1.5px solid #d2d2d7;border-radius:12px;padding:8px 10px;margin-top:8px"></div>',
   choix:[c("Dit à l'agence"),c("Dit au téléphone, quand elle nous a appelés"),c("Écrit, par mail ou courrier")]}); }
 function appeler(l,o){ var suite=function(t,n){ return function(){ var d=PFPLUS.matin(n); return noter(l,{etat:"Info",libelle:"Prendre des nouvelles : "+t,motif:"canal=tel;revient="+ymd(d)},o); }; };
  PFPLUS.question({sur:l.def1+" · accord du "+jma(jourLocal(l.accord)),titre:"Comment s'est passé l'appel ?",html:'<div class="o">«&nbsp;'+esc(APPEL)+'&nbsp;»</div><div class="o">'+contact(l)+"</div>",
   choix:[{t:"On m'a répondu",go:1,dit:dit(o,"✓ Appel noté"),fn:function(){ return noter(l,{libelle:"Famille appelée : nouvelles prises",motif:"fois="+l.fois+";canal=tel;repondu=1",preuve:APPEL},o); }},
    {t:"Message laissé",dit:dit(o,"✓ Noté. La ligne revient dans 2 jours"),fn:suite("message laissé",2)},{t:"Pas de réponse",dit:dit(o,"✓ Noté. La ligne revient demain"),fn:suite("pas de réponse",1)},{t:"Elle ne veut plus être contactée",ouvre:function(){ nePlus(l,o); }}]}); }
 function nePlus(l,o){ PFPLUS.question({sur:l.def1,titre:"Ne plus rien proposer à cette famille ?",html:'<div class="o">Plus aucune ligne ne reviendra pour elle. Si elle demande elle-même quelque chose, on lui répond.</div>',
   choix:[{t:"Oui, ne plus proposer",go:1,dit:dit(o,"✓ Noté : ne plus proposer"),fn:function(){ return noter(l,{etat:"Info",libelle:"Ne plus proposer à la famille",motif:"non=1"},o); }},{t:"Annuler",fn:function(){}}]}); }
 function demande(l,o){ var V=SERVICES[l.service], C=[]; if(V[2]) C.push({t:"Préparer la commande",go:1,ouvre:function(){ var s=o.suite||""; location.href=V[2]+(s?(V[2].indexOf("?")<0?s:s.replace("?","&")):"")+"#defunt="+encodeURIComponent(l.nom); }});
  C.push({t:"C'est réglé avec la famille",go:!V[2],dit:dit(o,"✓ Noté"),fn:function(){ return noter(l,{libelle:"Demande de la famille traitée : "+V[1].toLowerCase(),motif:"regle="+l.id},o); }});
  PFPLUS.question({sur:l.def1,titre:l.titre,html:'<div class="o">'+contact(l)+'</div><div class="o">On parle seulement de ça, avec un rendez-vous à l\'agence. Jamais chez elle.</div>',choix:C}); }

 /* ---------- depuis la page du défunt (⋯) ---------- */
 function menu(d,o){ var l={nom:d.nom,def1:nomPropre(d.nom),dossierId:d.dossierId||0}, r=etat(d.deces,d.jou||[]);
  var ou=r.e==="non"?"Ne plus proposer : c'est noté.":r.e==="sans-date"?"Date du décès manquante : l'appli ne peut pas compter les 2 mois.":r.e==="fini"?"Nouvelles prises. Plus rien n'est prévu.":r.e==="carte"?"Prendre des nouvelles : c'est dans À faire.":r.prochaine?"Prochaines nouvelles à partir du "+jma(r.prochaine)+". Avant, on ne propose rien.":"";
  var canal=function(s){ PFPLUS.question({sur:l.def1+" · "+SERVICES[s][1],titre:"Comment l'a-t-elle demandé ?",choix:Object.keys(CANAL).map(function(c){ return {t:CANAL[c],dit:dit(o,"✓ Noté. C'est dans À faire"),fn:function(){
     return noter(l,{etat:"Info",libelle:"Demande de la famille : "+SERVICES[s][1].toLowerCase(),motif:"demande="+id()+";service="+s+";canal="+c},o); }}; })}); };
  PFPLUS.question({sur:l.def1,titre:"Que demande la famille ?",html:'<div class="o">'+(ou?esc(ou)+"<br>":"")+"Contrat obsèques : seulement avec le conseiller habilité.</div>",
   choix:Object.keys(SERVICES).map(function(s){ return {t:SERVICES[s][0],ouvre:function(){ canal(s); }}; }).concat(r.e==="non"?[]:[{t:"Rien : ne plus proposer",ouvre:function(){ nePlus(l,o); }}])}); }

 /* ---------- exemples (?demo) : noms inventés ---------- */
 function exemples(){ var a=jourLocal(new Date()), pour=function(f){ for(var k=50;k<200;k++){ var d=plusJours(a,-k); if(+f(d)<=+a) return d; } }, n=new Date().toISOString();
  return calculer({dos:[{Defunt:"Yvette MODÈLE",DateDeces:ymd(pour(dateLibre)),_cree:n,_id:901},{Defunt:"Gaston SPÉCIMEN",DateDeces:ymd(pour(dateSix)),_cree:n,_id:902}],
   inf:[{Title:"Yvette MODÈLE",Famille:"M. Luc MODÈLE, son fils",FamilleTel:"06 00 00 00 00"},{Title:"Gaston SPÉCIMEN",Famille:"Mme Rose SPÉCIMEN, son épouse",FamilleTel:"06 00 00 00 00"}],
   jou:[{Title:"Gaston SPÉCIMEN",Etape:ETAPE,Etat:"Fait",Motif:"fois=1;canal=courrier",Quand:plusJours(a,-110).toISOString()},{Title:"Gaston SPÉCIMEN",Etape:ETAPE,Etat:"Info",Motif:"accord=tel;le="+ymd(plusJours(a,-100)),Quand:plusJours(a,-100).toISOString()}]
    .concat(window.PFJOURNAL?PFJOURNAL.demoLignes():[])}); }

 window.PFSERVICES={ETAPE:ETAPE,COUPE:COUPE,MOTS:MOTS,APPEL:APPEL,jourLocal:jourLocal,plusMois:plusMois,dateLibre:dateLibre,dateSix:dateSix,etat:etat,refus:refus,texte:texte,interdits:interdits,calculer:calculer,ouvrir:ouvrir,menu:menu,exemples:exemples};
})();
