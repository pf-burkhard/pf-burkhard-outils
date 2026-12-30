/* 24/12/2026 (l'agence : « qu'ils soient guidés… juste des boutons à cliquer… obligés de compléter… bloqués pour la prochaine étape »,
   puis la carte « Le chemin, avec les 5 blocages ») : LE CHEMIN d'un défunt.
   UNE seule liste d'étapes, remplie toute seule avec ce que l'appli sait déjà : Info de dossier, Planning, Journal, tableaux de suivi.
   À gauche le chemin, à droite UNE carte avec UN bouton bleu. On avance sur ce qui est prêt, jamais plus loin que le cadenas.

   Les 5 blocages (chacun dit ce qui manque, avec le bouton pour y aller, et sa sortie si ça presse) :
     1. Fiche des porteurs   ← jour, heure et porteurs                               sortie : « Heure à confirmer »
     2. Fermer le cercueil   ← accord de la mairie, et pour une crémation le rendez-vous des scellés   sortie : « Elle a dit oui au téléphone »
     3. Partir à la crémation ← 2 scellés posés, accord de la mairie (Sarrebruck : de la préfecture)   même sortie
     4. Inhumer              ← accord de la mairie du cimetière, marbrier prévenu     sortie : « Pleine terre, sans marbrier »
     5. Terminer le dossier  ← urne, gravure, médaillon : la famille a sa réponse     sortie : « Pas encore »
   Jamais bloqué : revenir plus tard (« Pas encore »), dire « Pas concerné », ce que fait l'autre agence, l'avis de décès et le récap.
   Ce qui est arrivé ailleurs (Planning, accueil) reste vrai : une étape faite est faite, même si le cadenas ne l'a pas vue passer.
   Une lecture qui a échoué ne bloque rien : la page le dit (o.pasLu).

   Qui fait quoi : « F » = l'agence qui a reçu la famille, « B » = Behren (mairie, scellés, laissez-passer, porteurs, cérémonies).
   Rangé au « Journal dossiers », aucune liste ni colonne créée :
     réponses « Pas encore » et « Pas concerné »   Etape CONSEIL  Motif « cs=et:<étape>;rep=tard|non|fait;jusqu=…;pq=… »   (comme la suite conseillée)
     rendez-vous des scellés    Etape OBS  « Obsèques : scellés prévus »      Motif « rdv=2027-01-06T14:00;par=police|mairie;meb=… »
     laissez-passer             Etape OBS  « Obsèques : laissez-passer demandé | reçu | accordé, le papier arrive » (lib/laissez-passer.js : Sarrebruck, ou départ hors de France)
     accord donné de vive voix  Etape MAI  Motif « oral=fermeture du cercueil,crémation »
     dossier terminé            Etape OBS  « Obsèques : dossier terminé »     (Etat « Annulé » = rouvert)
     les choix de la famille    Etape CHOIX « Choix de la famille »           Motif « med=oui;gra=non;mon=plus;urn=oui »   (la dernière réponse de chaque sujet compte)

   LES CHOIX DE LA FAMILLE (24/12/2026, l'agence : « qu'elle vérifie s'il y a eu un médaillon ou pas, est-ce que la famille elle veut un
   médaillon ou pas, qu'on puisse tout valider en une fois ») : une seule carte, oui / non / à redemander pour chaque sujet.
     Ce qui est déjà commandé ou déjà noté est coché tout seul et ne se redemande pas (tableaux de suivi, épreuve, Info de dossier, demande de la famille).
     « Oui » sans commande : l'étape « Faire le bon » arrive après les obsèques. « Non » : l'étape n'existe pas. « À redemander » : la carte revient
     2 mois et 1 jour après le décès, jamais avant (CGCT L. 2223-33 : on note ce que la famille dit, on ne la démarche pas).
     Les tableaux de suivi pas lus : on ne demande rien, un bon pourrait déjà être parti.

   Ce fichier CALCULE et ne lit ni n'écrit rien (il s'essaie dans Node) ; l'écran est dans lib/chemin.js, les gestes dans dossier.html.
   PFETAPES.calcul(o) → {S:[étapes], par:{id:étape}, V:{verrous}, phases, clos}
   La loi citée dans « Pourquoi ? » : relue le 24/12/2026 (CGCT, décret n° 2026-1079 du 24/11/2026). */
(function(){
 "use strict";
 if(typeof window==="undefined"||window.PFETAPES) return;

 /* ===================== petits outils ===================== */
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 /* « 14 h » et « l'heure ? » ne se coupent jamais en deux */
 var fr=function(t){ return esc(t).replace(/(\d) h(?=\W|$)(?: (\d\d))?/g,function(m,a,b){ return a+"\u00a0h"+(b?"\u00a0"+b:""); }).replace(/ ([?!:;»])/g,"\u00a0$1").replace(/« /g,"«\u00a0"); };
 var maj=function(t){ return S(t).replace(/^./,function(c){ return c.toUpperCase(); }); }, mini=function(t){ return S(t).replace(/^./,function(c){ return c.toLowerCase(); }); };
 var pl=function(n,a,b){ return n+" "+(n>1?b:a); };
 var minuit=function(q){ var d=new Date(q); d.setHours(0,0,0,0); return d; };
 var nJours=function(q,now){ return Math.round((minuit(q)-minuit(now))/864e5); };
 var aH=function(q){ return !!(q&&(q.getHours()||q.getMinutes())); };
 var heure=function(q){ return q.getHours()+" h"+(q.getMinutes()?" "+z(q.getMinutes()):""); };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 function jour(q,now){ var n=nJours(q,now); return n===0?"aujourd'hui":n===1?"demain":n===-1?"hier":n>1&&n<7?JOURS[q.getDay()]:JOURS[q.getDay()]+" "+(q.getDate()===1?"1er":q.getDate())+(n<-20||n>20?" "+MOIS[q.getMonth()]:""); }
 function quand(q,avecH,now){ return jour(q,now)+(avecH?" à "+heure(q):""); }
 var local=function(q){ return q.getFullYear()+"-"+z(q.getMonth()+1)+"-"+z(q.getDate())+"T"+z(q.getHours())+":"+z(q.getMinutes()); };
 var jcle=function(q){ return q?q.getFullYear()+"-"+z(q.getMonth()+1)+"-"+z(q.getDate()):""; };
 function motif(m){ var o={}; S(m).split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[S(x.slice(0,i))]=S(x.slice(i+1)); }); return o; }
 var liste=function(v){ return S(v).split(",").map(S).filter(Boolean); };
 var actif=function(f){ return !/annul/i.test(S(f.Etat)); };

 /* ===================== la loi, dite simplement ===================== */
 var LOI={
  ferme:["Un cercueil se ferme avec l'accord du maire.","CGCT, article R. 2213-17. Depuis le 26 novembre 2026, la demande et l'accord se font par tout moyen (décret n° 2026-1079)."],
  crema:["Le maire autorise la fermeture du cercueil et la crémation.","CGCT, articles R. 2213-17 et R. 2213-34."],
  inhum:["Le maire autorise la fermeture du cercueil, et celui du cimetière autorise l'inhumation.","CGCT, articles R. 2213-17 et R. 2213-31."],
  scelle:["Pour une crémation, 2 scellés sont toujours posés sur le cercueil, par la police ou la mairie.","CGCT, articles L. 2213-14 et R. 2213-45."],
  choix:["On note ce que la famille demande. Pendant les 2 mois après le décès, on ne lui propose rien qu'elle n'a pas demandé.","CGCT, articles L. 2223-33 et L. 2223-35."],
  passe:["Pour sortir de France, le cercueil voyage avec l'accord du préfet. La Sarre exige aussi ce papier.","CGCT, article R. 2213-22. Loi funéraire de la Sarre, article 34."],
  cendres:["Pour sortir de France, les cendres ont besoin de l'accord du préfet. Ce n'est pas un laissez-passer.","CGCT, article R. 2213-24."],
  urne:["Une urne reste 1 an au plus au crématorium.","CGCT, article L. 2223-18-1."]};
 /* 24/12/2026 : les délais et le port de charges viennent de lib/regles.js (une règle, une source, un jour de relecture) */
 if(window.PFREGLES) Object.keys(window.PFREGLES.R).forEach(function(c){ LOI[c]=[window.PFREGLES.R[c].t,window.PFREGLES.R[c].s]; });
 var QUIPOSE="La police. Sinon le garde champêtre ou la police municipale. Sinon le maire ou un adjoint.";

 /* ===================== les étapes : nom court, icône, qui ===================== */
 var E={
  delai:["Délai légal","attention","F"], deux:["Deux dates","attention","F"], info:["Info de dossier","dossier","F"], infos:["Jours et heures","cal","F"], avis:["Avis de décès","necro","F"],
  recap:["Récap à la famille","mail","F"], rappel:["Rappel de la crémation","cloche","F"], papiers:["Les papiers","papier","F"], modele:["Modèle de l'urne","urne","F"], vitrine:["Avis en vitrine","affiche","F"],
  tel_cer:["Confirmer la cérémonie","tel","F"], tel_cre:["Confirmer la crémation","tel","F"], tel_inh:["Confirmer l'inhumation","tel","F"],
  choix:["Choix de la famille","famille","F"], monument:["Monument","pierre","F"],
  bon:["Bon du crématorium","flamme","B"], dcr:["Dossier de crémation","flamme","B"], mairie:["Accord de la mairie","mairie","B"], scelles:["Rendez-vous des scellés","scelle","B"], laissez:["Laissez-passer","passe","B"], cendres:["Autorisation pour les cendres","passe","B"], marbrier:["Marbrier","marbrier","F"],
  porteurs:["Porteurs","equipe","B"], fiche:["Fiche des porteurs","imprimer","B"], plaquette:["Plaquette du cercueil","plaquette","B"], sans:["Transfert sous 48 h","attention","B"], sor:["Transfert avant mise en bière","vehicule","B"],
  meb:["Mise en bière","cercueil","B"], ferme:["Cercueil fermé","cadenas","B"], poses:["Scellés posés","scelle","B"], photo:["Photo sur le cercueil","photo","B"], tra:["Transfert","vehicule","B"], cer:["Cérémonie","bougie","B"],
  cre:["Crémation","flamme","B"], inh:["Inhumation","tombe","B"],
  urne:["Urne","urne","F"], urneQui:["Porteur de l'urne","equipe","B"], medaillon:["Médaillon","portrait","F"], gravure:["Gravure","gravure","F"], tombe:["Travaux au cimetière","pierre","F"], fin:["Terminer le dossier","colombe","F"]};
 var FERM="fermeture du cercueil";
 var ENCORE={l:"Pas encore",a:"plus"}, LEQUEL={"fermeture du cercueil":"la fermeture du cercueil","crémation":"la crémation","inhumation":"l'inhumation"}, PAPIER={"fermeture du cercueil":"Fermeture du cercueil","crémation":"Autorisation de crémation","inhumation":"Autorisation d'inhumer (cimetière)"};

 /* ===================== le calcul ===================== */
 /* o = {ty, k (les champs de l'Info de dossier), ag ("Forbach"|"Behren", l'agence de la famille), infoOk, infoCours, infoLe, R (la frise de la page : [{id, st:"ok|prev|conf|rien|non", quand, avecH, lieu, qui, manque, P}]),
         jou (ses lignes du Journal), obs (PFOBS.controle), sc (scellés utiles), bilan (PFMAIRIE.bilan), necro, necroCours, maiCours, recap ({t, rc}), rappel ({q, txt, fait}),
         fiche (la ligne « Fiche de mise en bière »), refaire ({txt, quand}), equipes ([{id, r (étape de la frise), txt, acc, quand}] : les missions sans porteurs), delai (PFREGLES.alerte, mis en mots par lib/chemin-dossier.js), sans48 (transfert sans cercueil prévu trop tard), deux, rep (réponses CONSEIL),
         poser (la page sait poser les obsèques d'un coup), libre (PFSERVICES.dateLibre du décès), veut ([sujet] : demandé par la famille, lib/services.js), epr (PFEPREUVE.lire), urne ({g, s, le}), lignes ({g, m, k} : [{g, ou, s, w}]), appel ({g, m, u} : famille à prévenir), href ({…}), obsLe (le jour des obsèques), reste ([{t, href, ag, s, i}] : ce qui est commencé), poseUrne (une mission d'urne sans personne), now} */
 function calcul(o){
  var now=o.now||new Date(), k=o.k||{}, ty=S(o.ty), H=o.href||{}, rep=o.rep||{}, L=[], par={}, J=(o.jou||[]).filter(function(f){ return actif(f)&&f.Etape!=="CONSEIL"; }), Rf={};   /* une réponse du chemin (« Pas encore ») n'est pas une trace de ce qui est fait */
  (o.R||[]).forEach(function(r){ Rf[r.id]=r; });
  var crem=/cr[ée]m/i.test(ty), inhu=/inhum/i.test(ty), sar=crem&&/sarre?br|saarbr/i.test(S(k.crema)+" "+S(Rf.cre&&Rf.cre.lieu));
  /* part-il hors de France ? (lib/laissez-passer.js) : dans ce cas, pas d'accord de crémation ou d'inhumation à demander ici, ni de marbrier, mais un laissez-passer */
  var hors=window.PFPASSE?PFPASSE.destination({crem:crem,inhu:inhu,crema:k.crema,cre:Rf.cre&&Rf.cre.lieu,cim:k.cim,inh:Rf.inh&&(Rf.inh.lieuP||Rf.inh.lieu)}):sar?{sar:true}:null, loin=!!hors&&inhu;   /* loin : le départ est le transfert, pas l'inhumation */
  var meb=Rf.meb||{}, obs=(crem?Rf.cre:inhu?Rf.inh:null)||{}, finObs=obs.st==="ok"||!!o.passe;
  /* « la veille » est le dernier jour OUVERT avant (n fois) : le vendredi pour le lundi, le 24 décembre pour le 28 ; la mairie, la police, le crématorium et le marbrier ne répondent pas le week-end */
  var veille=function(q,n){ var d=q; if(!q) return false; for(n=n||1;n--;) d=window.PFPASSE?PFPASSE.dernier(d):new Date(+new Date(d)-864e5); return nJours(d,now)<=0; }, presse=veille(meb.quand);
  /* 29/12/2026 (l'agence, images validées : « une fois passé, ça ne se demande plus ») : la mise en bière est passée (faite, ou son heure a sonné) ; la cérémonie aussi */
  var mebPassee=/^(ok|conf)$/.test(meb.st), cerPassee=Rf.cer&&Rf.cer.quand?/^(ok|conf)$/.test(Rf.cer.st):mebPassee;
  var prochain=["sor","meb","cer","cre","inh"].map(function(i){ return Rf[i]; }).filter(function(r){ return r&&r.quand&&r.st!=="ok"&&r.st!=="non"; }).sort(function(a,b){ return a.quand-b.quand; })[0], nPro=prochain?nJours(prochain.quand,now):null;

  /* une étape ; st : dispo (à faire) · relance (à faire, on a déjà demandé) · attente (on attend quelqu'un) · plus (on y revient) · jour (pas encore le jour) · bloque · fait · na */
  function pose(id,x){ var d=E[id]||[x.n,x.i,x.q], e=Object.assign({id:id,n:d[0],i:d[1],q:d[2]==="F"?(o.ag==="Forbach"?"Forbach":"Behren"):"Behren",cle:"et:"+id,st:"dispo",t:d[0],s:"",mot:"",alt:[]},x);
   /* « Pas encore », « Pas concerné », « C'est déjà fait » : la dernière réponse compte, sur la nouvelle clé comme sur l'ancienne */
   if(e.st!=="fait"&&e.st!=="na") [e.cle].concat(e.vieux||[]).some(function(c){ var m=rep[c]; if(!m||m.rep==="annule") return false;
     if(m.rep==="tard"){ var j=new Date(m.jusqu||0); if(j>now&&e.st!=="bloque"){ e.st="plus"; e.mot="On y revient "+quand(j,aH(j)&&nJours(j,now)===0,now); e.repris=c; return true; } return false; }
     if(m.rep==="non"){ e.st="na"; e.mot=S(m.pq)||"Pas concerné"; e.repris=c; return true; }
     if(m.rep==="fait"){ e.st="fait"; e.mot="Déjà fait"; e.repris=c; return true; } return false; });
   L.push(e); par[id]=e; return e; }
  var dit=function(f,avant){ if(!f) return avant||""; var q=f.quand||f.Quand; q=q&&new Date(q); return q&&!isNaN(q)?maj((avant?mini(avant)+" ":"")+quand(q,false,now)):avant||""; };
  var trace=function(re,ne){ return J.filter(function(f){ return re.test(S(f.Libelle))&&!(ne&&ne.test(S(f.Libelle))); }).sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0]||null; };
  var C={S:L,par:par,V:{},ty:ty,crem:crem,inhu:inhu,sar:sar,hors:hors,finObs:finObs,ag:o.ag==="Forbach"?"Forbach":"Behren",clos:null,phases:[]};
  var phase=function(id,ids,v){ C.phases.push({id:id,v:v||"",e:ids.filter(function(i){ return par[i]; })}); };

  var CH=choix();

  /* ---------- le dossier ---------- */
  if(!finObs){
   if(o.delai) delai(o.delai);
   if(o.deux) pose("deux",{t:o.deux.l+" : deux dates différentes",s:"Info de dossier : "+o.deux.info+". Planning : "+o.deux.plan+".",urg:1,b:{l:"Corriger",a:"go",href:H.planning},alt:[ENCORE],cle:"conf2:"+o.deux.l+":"+o.deux.info+":"+o.deux.plan});
   if(!o.infoOk) pose("info",{t:o.infoCours?"Finir l'Info de dossier":"Remplir l'Info de dossier",s:o.infoCours?"Elle est commencée":"Tout part de là",b:{l:o.infoCours?"Reprendre":"Remplir",a:"go",href:H.info},alt:[ENCORE]});
   else { pose("info",{st:"fait",mot:dit(o.infoLe),b:null,go:{l:"Modifier",a:"go",href:H.info}}); infos(); }
   if(o.necro!==null) pose("avis",{t:o.necroCours?"Finir l'avis de décès":"Envoyer l'avis de décès",s:o.necroCours?"Il est commencé":"",vieux:["necro"],st:o.necro?"fait":aConfirmer().length?"jour":"dispo",mot:!o.necro&&aConfirmer().length?"Quand les heures sont confirmées":"",go:{l:"Revoir",a:"go",href:H.necro},b:{l:o.necroCours?"Reprendre":"Relire et envoyer",a:"go",href:H.necro},alt:[ENCORE,{l:"Pas concerné",a:"non"}],non:["La famille n'en veut pas","La famille s'en occupe"]});
   if(o.infoOk) famille();
  }
  /* 29/12/2026 (l'agence : « les plaquettes, je vois toujours pas comment ») : avant la mise en bière ; lib/plaquette.js écrit la ligne PLQ quand elle est faite. Elle ne va pas dans « À faire aujourd'hui ». */
  if(o.infoOk&&H.plaquette){ var plq=J.filter(function(f){ return f.Etape==="PLQ"; }).sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0];
   var refaire=plq&&H.plaquetteChange&&!finObs&&!mebPassee?H.plaquetteChange:"";   /* le dossier a été corrigé après l'impression (lib/plaquette.js) */
   if(!finObs||plq) pose("plaquette",{t:(refaire?"Refaire":"Faire")+" la plaquette du cercueil",st:plq&&!refaire?"fait":"dispo",mot:refaire?refaire.charAt(0).toUpperCase()+refaire.slice(1)+(/ et /.test(refaire)?" ont":" a")+" changé depuis l'impression.":dit(plq),go:{l:"Revoir",a:"go",href:H.plaquette},b:{l:"Choisir la plaquette",a:"go",href:H.plaquette},alt:[ENCORE,{l:"Pas concerné",a:"non"}]}); }
  if(CH.voir) poserChoix();
  /* une heure posée avant d'avoir téléphoné : elle reste « à confirmer » jusqu'à ce que quelqu'un le dise ; d'ici là, elle n'est ni donnée à la famille ni publiée */
  function aConfirmer(){ return finObs?[]:["cer","cre","inh"].map(function(i){ return Rf[i]; }).filter(function(r){ return r&&r.tel&&r.st==="prev"; }); }
  aConfirmer().forEach(function(r){ var q={cer:["l'église","la cérémonie"],cre:["le crématorium","la crémation"],inh:["le cimetière","l'inhumation"]}[r.id];
   pose("tel_"+r.id,{t:"Téléphoner : "+q[1]+" est bien "+quand(r.quand,r.avecH,now)+" ?",s:"À confirmer avec "+q[0]+(r.id==="cer"||!r.lieuP?"":" · "+S(r.lieuP)),urg:1,cle:"et:tel:"+r.id+":"+local(r.quand),b:{l:"C'est confirmé",a:"tel",r:r},alt:[ENCORE,{l:"Changer l'heure",a:"go",href:H.planning}]}); });
  /* le délai légal (lib/regles.js) : il ne se montre que s'il y a quelque chose à faire ; la demande au préfet est déjà écrite */
  function delai(x){ var dem=x.dem?new Date(x.dem):null, un=x.et?dUnCoup():null;
   if(dem) return pose("delai",{t:"Le préfet a répondu ?",s:x.s,st:!frais(dem)&&(x.grave||(now-dem)/864e5>=2)?"relance":"attente",mot:"Demandé "+quand(dem,false,now),attend:"On attend le préfet",loi:x.loi||"delai",cle:x.cle,prefet:x.prefet,
    b:{l:"Oui, il est d'accord",a:"rep",rep:"fait"},alt:[ENCORE,{l:"Non, changer la date",a:"go",href:H.planning},{l:"Revoir la demande",a:"prefet"}]});
   pose("delai",{t:x.t,s:x.s,urg:1,st:x.mot?"relance":"dispo",mot:x.mot||"",grave:x.grave,loi:x.loi||"delai",cle:x.cle,prefet:x.prefet,saisie:un?un.saisie:x.et?{type:"date",et:x.et,jour:null}:null,
    b:un?un.b:x.b||(x.et?{l:"Enregistrer",a:"dates",et:x.et}:{l:x.l||"Changer la date",a:"go",href:H.planning}),alt:[ENCORE].concat(x.prefet?[{l:"Demander au préfet",a:"prefet"}]:[])}); }
  /* 25/12/2026 (essai) : au moins 2 heures à trouver, ou la mise en bière d'une cérémonie connue : UNE carte les propose toutes (lib/poser-obseques.js).
     Avant elle, ce qu'elle ne peut pas deviner : cérémonie oui ou non, quel crématorium. Un départ hors de France par la route garde ses questions une à une. */
  function dUnCoup(){ if(!o.poser||!ty||!(crem||inhu)||loin||crem&&!S(k.crema)&&!(Rf.cre&&Rf.cre.lieu)) return null; var oui=/^oui$/i.test(S(k.cer))||!!(Rf.cer&&Rf.cer.P), fin=crem?"cre":"inh"; if(!oui&&!/^non$/i.test(S(k.cer))) return null;
   var ids=["meb"].concat(oui?["cer"]:[]).concat(fin), M=ids.filter(function(i){ var r=Rf[i]; return !(r&&(r.st==="ok"||r.quand&&(r.avecH||i==="inh"&&Rf.cer&&Rf.cer.quand&&nJours(r.quand,Rf.cer.quand)===0))); }), id0=oui?"cer":fin, r0=Rf[id0]||{}, su=M.indexOf(id0)<0;
   if(M.length<2&&!(M[0]==="meb"&&oui)||Rf.meb&&Rf.meb.st==="ok") return null;
   return {t:su?(M.length>1?"Poser le reste des obsèques":"Poser "+{meb:"la mise en bière",cre:"la crémation",inh:"l'inhumation"}[M[0]]):{cer:"Quand est la cérémonie ?",cre:"Quand est la crémation ?",inh:"Quand est l'inhumation ?"}[id0],
    s:su?maj({cer:"cérémonie",cre:"crémation",inh:"inhumation"}[id0]+" "+quand(r0.quand,r0.avecH,now)):o.dernier?"Obsèques au plus tard "+o.dernier:"",M:M,
    saisie:{type:"obseques",su:su,jour:!su&&r0.quand||null,cer:oui,fin:fin},b:{l:"Tout poser",a:"poser"}}; }
  /* 29/12/2026 : la mise en bière passée, le transfert d'avant ne se demande plus (l'accueil le faisait déjà) */
  function infos(){ var M=(o.obs?o.obs.L:[]).filter(function(x){ return !x.ok&&!(x.id==="sor"&&mebPassee)&&!(o.poser&&x.id==="cre"&&Rf.cre&&Rf.cre.avecH&&/^Il manque : transfert de la veille(, porteurs|, accompagnant)?$/.test(x.txt))&&(x.act||[]).some(function(a){ return a.k==="info"||a.k==="planning"&&x.id==="sor"&&(x.tard||!(Rf.sor&&Rf.sor.quand)); })&&x.id!=="avi"; }), x=(o.poser&&M.filter(function(y){ return y.id==="cer"&&/oui ou non/.test(y.txt)||y.id==="cre"&&/crématorium/.test(y.txt); })[0])||M[0], un=dUnCoup();
   if(un) return pose("infos",{t:un.t,s:un.s,cle:"et:infos:obs",mot:un.M.length>1?"Il en manque "+un.M.length:"Il en manque 1",saisie:un.saisie,b:un.b,alt:[{l:"Je n'ai pas encore l'info",a:"plus"}],manque:un.M});
   if(!x){ pose("infos",{st:"fait",mot:o.obs?"Tout est rempli":"",go:{l:"Modifier",a:"go",href:H.info}}); return; }
   var t=x.txt.replace(/^(⏳ |Il manque : )/,""), h=/^(jour et heure|heure)( à confirmer)?(, porteurs| au Planning)*$/.test(t.replace(/, (porteurs|accompagnant)$/,"")), r=Rf[x.id]||{}, et=((x.act||[]).filter(function(a){ return a.k==="info"; })[0]||{}).et;
   var Q={sor:["Quand est le transfert avant mise en bière ?","À quelle heure est le transfert avant mise en bière ?"],meb:["Quand est la mise en bière ?","À quelle heure est la mise en bière ?"],cer:["Quand est la cérémonie ?","À quelle heure est la cérémonie ?"],cre:["Quand est la crémation ?","À quelle heure est la crémation ?"],inh:["Quand est l'inhumation ?","À quelle heure est l'inhumation ?"]}[x.id];
   var A={typ:"Crémation ou inhumation ?",sor:x.t||"Le transfert avant mise en bière",cer:/oui ou non/.test(t)?"Il y a une cérémonie ?":"Où est la cérémonie ?",cre:/crématorium/.test(t)?"Quel crématorium ?":"Le transfert de la veille, à quelle heure ?",inh:"Quel cimetière ?"}[x.id]||("Compléter : "+mini(x.l));
   var ici=h&&!!Q, q=r.quand;
   pose("infos",{t:ici?(q?Q[1]:Q[0]):A,s:q&&ici?maj(quand(q,false,now)):ici&&/^(cre|inh)$/.test(x.id)&&o.dernier?"Au plus tard "+o.dernier:"",cle:"et:infos:"+x.id+(ici&&q?":h":""),mot:M.length>1?"Il en manque "+M.length:"Il en manque 1",
     saisie:ici?{type:"date",et:x.id,jour:q||null}:null,b:ici?{l:"Enregistrer",a:"dates",et:x.id}:{l:"Compléter",a:"go",href:H.infoA?H.infoA(et||"ensuite"):H.info},alt:[{l:"Je n'ai pas encore l'info",a:"plus"}],manque:M.map(function(y){ return y.id; })}); }
  function famille(){ var rc=o.recap, fam=trace(/^Obs[èe]ques : famille pr[ée]venue/i), ch=trace(/^Heure chang[ée]e/i), ok=rc&&rc.t==="envoye", dite=fam&&!(ch&&Date.parse(ch.Quand)>Date.parse(fam.Quand)), i=par.infos;
   if(rc){ var ren=rc.t==="renvoyer"&&!(dite&&Date.parse(fam.Quand)>Date.parse(rc.rc.Quand)), TEL=aConfirmer().length>0, tot=!ok&&!dite&&(!ren&&i&&i.st!=="fait"&&i.st!=="na"||TEL);
    pose("recap",{t:ren?"Renvoyer le récap à la famille":"Envoyer le récap à la famille",s:ren?"Un jour ou une heure a changé depuis":"Jour, heures, adresses : tout est déjà rempli",urg:ren?1:0,vieux:ren?["renv:"+rc.rc.Quand]:[],cle:ren?"et:recap:"+rc.rc.Quand:"et:recap",
      st:ok||dite&&!ren?"fait":tot?"jour":"dispo",mot:ok?dit(rc.rc):dite?dit(fam,"dit"):tot?TEL?"Quand les heures sont confirmées":"Quand les heures sont connues":"",go:{l:"Revoir",a:"go",href:rc.rap?H.rappel:H.recap},b:{l:"Relire et envoyer",a:"go",href:rc.rap?H.rappel:H.recap},alt:[ENCORE,{l:"Pas concerné",a:"non"}],non:["Dit de vive voix","Donné sur papier"],nonOBS:"fam"}); }
   if(o.rappel) pose("rappel",{t:"Rappeler l'heure à la famille",s:"Crémation "+mini(o.rappel.txt),cle:"et:rappel:"+jcle(o.rappel.q),st:o.rappel.fait?"fait":"dispo",mot:o.rappel.fait?dit(o.rappel.fait):"",b:{l:"Relire et envoyer",a:"go",href:H.rappel},alt:[ENCORE,{l:"Pas concerné",a:"non"}],non:["Dit de vive voix","Elle a déjà le récap"]});
   if(o.obs) o.obs.L.forEach(function(x){ if(x.id!=="avi") return; pose("vitrine",{t:"L'avis est en vitrine ?",st:x.ok?"fait":"dispo",cle:"et:vitrine:"+jcle(o.obs.prochain),b:{l:"Oui, il y est",a:"obs",q:"avis"},alt:[ENCORE,{l:"Pas concerné",a:"non"}],non:["Pas d'avis pour ce défunt"]}); });
   if(!S(k.pap)&&o.infoId!==false&&nPro!==null&&nPro<=1&&!prochainSansObs()) pose("papiers",{t:"Où sont les papiers ?",cle:"et:papiers",choix:{a:"pap",L:["À Behren","À Forbach","Remis à la famille"]},alt:[ENCORE]}); }
  function prochainSansObs(){ return prochain&&(prochain.id==="sor"||prochain.id==="meb"&&obs.quand&&nJours(obs.quand,now)>1); }

  /* ---------- les choix de la famille ---------- */
  function choix(){ var TL=o.lignes||{}, A=o.appel||{}, p=o.epr||{}, R=reponses(J), mon=(TL.k||[]).filter(function(x){ return !x.of; }), su={}, a={}, date={}, lu=!!o.suiviLu&&!o.suiviKO;
   var m=(TL.m||[])[0], g=(TL.g||[])[0], monu=mon.filter(function(x){ return x.pas>1; })[0]||null, clos=mon.filter(function(x){ return x.clos; })[0];
   if(m||A.m||p.commande||p.recue||p.envoyee||p.pose) su.med=m&&m.ou==="fini"||p.pose?"C'est fait":"C'est en cours";
   if(g||A.g) su.gra=g&&g.ou==="fini"?"C'est fait":"C'est en cours";
   if(monu) su.mon=monu.ou==="fini"?"C'est fait":"C'est en cours"; else if(clos) su.mon="Pas de monument";
   if(S(k.urne)||o.urneCmd) su.urn=S(k.urne)||"C'est commandé";
   (o.veut||[]).forEach(function(v){ var s={medaillon:"med",gravure:"gra",plaque:"gra",monument:"mon"}[v.s], q=Date.parse(v.q)||0; if(s&&(!R[s]||q>R[s].q)) R[s]={v:v.v||"oui",q:q}; });   /* v.v : « non » dit dans l'Info de dossier (lib/a-part.js) */
   var ids=loin?[]:["med","gra"].concat(inhu?["mon"]:[]).concat(crem&&!finObs?["urn"]:[]); ids.forEach(function(s){ if(R[s]&&!su[s]){ a[s]=R[s].v; date[s]=R[s].q; } });
   var dit=ids.some(function(s){ return a[s]; });
   return {ids:ids,su:su,a:a,date:date,lu:lu,voir:!!ty&&(finObs?!!o.nouveau:!!o.infoOk)&&(lu||dit)}; }
  function poserChoix(){ var L=SUJETS.filter(function(s){ return CH.ids.indexOf(s[0])>=0; }), rien=L.filter(function(s){ return !CH.su[s[0]]&&!CH.a[s[0]]; }), plus=L.filter(function(s){ return CH.a[s[0]]==="plus"&&s[0]!=="urn"; });
   if(L.every(function(s){ return CH.su[s[0]]; })) return;   /* tout est déjà commandé : rien à demander, ce sont ces étapes-là qui suivent */
   /* « à redemander » : le jour où on a le droit d'en reparler ; redit après ce jour-là, un mois plus tard */
   var der=Math.max.apply(null,[0].concat(plus.map(function(s){ return CH.date[s[0]]; }))), lib=o.libre?new Date(o.libre):null; if(lib&&der>=+lib){ lib=new Date(der); lib.setDate(lib.getDate()+30); lib.setHours(0,0,0,0); }
   var tot=!rien.length&&plus.length&&(!lib||lib>now), encore=!rien.length&&plus.length&&!tot, mot=enClair(L.reduce(function(r,s){ if(CH.a[s[0]]) r[s[0]]=CH.a[s[0]]; return r; },{}));
   pose("choix",{t:encore?"Reparler à la famille : "+plus.map(function(s){ return s[2]; }).join(", "):tot?maj(mot):"Noter les choix de la famille",s:encore?"Elle devait y réfléchir":"Ce qu'elle vous a dit",cle:encore?"et:choix:"+jcle(lib):"et:choix",
     st:rien.length||encore?"dispo":tot?"plus":"fait",mot:rien.length||encore?"":tot?(lib?"On y revient le "+lib.getDate()+" "+MOIS[lib.getMonth()]:"À redemander"):maj(mot),modif:1,loi:"choix",
     saisie:{type:"choix",L:L.map(function(s){ return {k:s[0],n:s[1],court:s[2],su:CH.su[s[0]]||"",v:encore&&CH.a[s[0]]==="plus"?"":CH.a[s[0]]||""}; })},b:{l:"Enregistrer",a:"choix"},
     alt:rien.length===L.filter(function(s){ return !CH.su[s[0]]; }).length?[{l:"Rien de tout ça",a:"choix",tout:"non"},ENCORE]:[ENCORE]}); }

  /* ---------- préparer les obsèques ---------- */
  var need=[FERM].concat(hors?[]:crem?["crémation"]:inhu?["inhumation"]:[]), M=accord(o.jou||[],o.bilan), okMai=function(x){ return M.recu.indexOf(x)>=0||M.oral.indexOf(x)>=0; };
  C.accord=M;
  /* demandé il y a moins de 3 heures : on ne redemande pas « c'est arrivé ? », même si ça presse ; on passe à la suite */
  function frais(q){ return !!q&&now-new Date(q)<3*36e5; }
  if(!finObs&&ty){
   if(crem&&o.bon!==null&&o.bon!==undefined) pose("bon",{t:sar?"Faire le bon de Sarrebruck":"Envoyer le bon au crématorium",s:obs.quand?maj(quand(obs.quand,obs.avecH,now)):"",urg:veille(obs.quand)?2:0,vieux:["crema"],st:o.bon?"fait":obs.quand?"dispo":"jour",mot:o.bon?o.bon.Quand?dit(o.bon):"":obs.quand?"":"Quand le jour est connu",go:{l:"Revoir",a:"go",href:H.bon},b:{l:"Relire et envoyer",a:"go",href:H.bon},alt:[ENCORE,{l:"C'est déjà fait",a:"rep",rep:"fait"}]});
   /* la mairie : demander, puis « il est arrivé ? » */
   var reste=need.filter(function(x){ return !okMai(x); }), dem=M.dem&&(now-new Date(M.dem))/864e5, loiM=hors?"ferme":crem?"crema":inhu?"inhum":"ferme";
   var dmd=maj(need.join(" et ")), sansJour=!meb.quand&&!obs.quand;
   if(!reste.length) pose("mairie",{st:"fait",mot:M.oral.filter(function(x){ return M.recu.indexOf(x)<0; }).length?"Le papier arrive":dit({quand:M.le}),papier:M.oral.some(function(x){ return M.recu.indexOf(x)<0; }),items:need,alt:M.oral.some(function(x){ return M.recu.indexOf(x)<0; })?[{l:"Le papier est arrivé",a:"mai",recu:need}]:[],loi:loiM,go:H.mairieVoir?{l:"Voir le détail",a:"go",href:H.mairieVoir}:null});
   /* 29/12/2026 (l'agence : « des fois on les demande direct via la boîte mail ») : « Demandé » puis « Reçu » sur la ligne même, un toucher chacun ; une fois demandé, plus aucun mail n'est proposé */
   /* 29/12/2026 : deux mairies, et un seul mail est parti */
   else if((o.pasMairie||[]).length) pose("mairie",{cle:"et:accord:2",t:"Demander aussi "+o.pasMairie.map(function(x){ return LEQUEL[x]; }).join(" et "),s:o.ouMairie?"Mairie : "+o.ouMairie:"",urg:presse?1:0,items:o.pasMairie,st:"dispo",mot:"Reste : "+o.pasMairie.map(function(x){ return x.replace(/ du cercueil$/,""); }).join(", ")+(o.ouMairie?" ("+o.ouMairie+")":""),b:{l:"Relire et envoyer",a:"go",href:H.mairie2},vite:"Demandé",viteG:{a:"mai",fait:1},alt:[{l:"Déjà demandé",a:"mai",fait:1}].concat(reste.filter(function(x){ return o.pasMairie.indexOf(x)<0; }).map(function(x){ return {l:"L'accord pour "+LEQUEL[x]+" est arrivé",a:"mai",recu:[x]}; })),loi:loiM});
   else if(M.demande) pose("mairie",{cle:"et:accord:recu",t:reste.length>1?"Les "+reste.length+" accords de la mairie sont arrivés ?":reste[0]==="inhumation"?"L'autorisation d'inhumer est arrivée ?":"L'accord pour "+LEQUEL[reste[0]]+" est arrivé ?",s:[M.ou?"Mairie : "+M.ou:need.length>1?"":"Demandé à la mairie"].filter(Boolean).join(" · "),st:presse&&!frais(M.dem)||dem>=2?"relance":"attente",mot:"Demandé "+(M.dem?quand(new Date(M.dem),false,now):""),attend:"On attend la mairie"+(M.ou?" ("+M.ou+")":""),items:reste,vite:"Reçu",
     /* 29/12/2026 (l'agence : « c'est pas très clair ») : une question, « Oui » ou « Pas encore » ; le reste (relancer, oui au téléphone, attendre) ne se montre qu'après « Pas encore », chacun avec ce qu'il fait */
     b:{l:reste.length>1?"Oui, les "+reste.length:"Oui, il est là",a:"mai",recu:reste},
     /* 29/12/2026 (l'agence : « facilite pour les accords ») : une ligne par papier, on touche celui qui est arrivé ; un seul papier attendu = le bouton bleu suffit */
     accords:need.length>1?need.map(function(x){ var r=M.recu.indexOf(x)>=0, d=M.oral.indexOf(x)>=0; return {n:PAPIER[x],ok:r,mot:r?"Reçu":d?"Le papier arrive":"Attendu",a:r||reste.length<2&&!d?null:{a:"mai",recu:[x]}}; }):null,alt:[].concat({l:"Pas encore",a:"suite",t:"Que faire ?",L:[{l:"Relancer la mairie",d:"Le mail est écrit, à relire avant l'envoi",a:"go",href:H.relance},{l:"Elle a dit oui au téléphone",d:"C'est noté, le papier reste à recevoir",a:"mai",oral:reste},{l:"Attendre encore",d:"On vous le redemande plus tard",a:"plus"}]}),loi:loiM});
   else pose("mairie",{cle:"et:accord",t:o.maiCours?"Finir le mail à la mairie":"Demander l'accord de la mairie",s:dmd+(o.maiCours?"":". Le mail est écrit"),urg:presse?1:0,items:need,st:sansJour?"jour":"dispo",mot:sansJour?"Quand les jours sont connus":"",b:{l:o.maiCours?"Reprendre":"Relire et envoyer",a:"go",href:H.mairie},vite:sansJour?"":"Demandé",viteG:{a:"mai",fait:1},alt:[{l:"Déjà demandé",a:"mai",fait:1},{l:"Elle a dit oui au téléphone",a:"mai",oral:need}],loi:loiM});
   if(crem&&window.PFCREMA&&o.bon!==null&&o.bon!==undefined) pose("dcr",PFCREMA.etape({sar:sar,bon:o.bon,recu:M.recu,docs:o.docs||null,trace:trace(/^Obs[èe]ques : dossier de cr[ée]mation/i),dit:dit,veille:veille(obs.quand),s:obs.quand?maj(quand(obs.quand,obs.avecH,now)):""}));
   if(o.sc) scelles();
   if(hors&&window.PFPASSE) laissez();
   if(inhu&&!hors){ var xm=o.obs&&o.obs.L.filter(function(x){ return x.id==="mar"; })[0], tm=trace(/marbri/i);
    /* il ouvre la tombe le dernier jour ouvert avant l'inhumation : il se prévient au plus tard le jour ouvert d'avant */
    if(xm) pose("marbrier",{t:"Prévenir le marbrier",urg:veille(obs.quand,2)?1:0,s:obs.quand?"Ouvrir la tombe avant "+quand(obs.quand,obs.avecH,now).replace(/^(\S+di \d)/,"le $1"):"",st:xm.ok?"fait":"dispo",mot:xm.ok?/pleine terre/i.test(S(tm&&tm.Libelle)+S(tm&&tm.Motif))?"Pleine terre":dit(tm):"",b:{l:"Faire le bon",a:"go",href:H.marbrier},alt:[ENCORE,{l:"Déjà prévenu",a:"obs",q:"mar"},{l:"Pleine terre, sans marbrier",a:"rep",rep:"non",pq:"Pleine terre, sans marbrier"}],nonOBS:"mar"}); }
   equipe();
   if(crem&&!S(k.urne)&&!o.urneCmd&&CH.a.urn==="non") pose("modele",{st:"na",mot:"L'urne du crématorium, ou la sienne"});
   else if(crem&&!S(k.urne)&&!o.urneCmd&&obs.quand&&(CH.a.urn==="oui"||nJours(obs.quand,now)<=3)) pose("modele",{t:"Choisir l'urne avec la famille",vieux:["urne"],b:{l:"Noter l'urne",a:"go",href:H.infoA?H.infoA("ensuite"):H.info},alt:[ENCORE,{l:"Pas concerné",a:"non"}],non:["L'urne du crématorium","Elle a déjà la sienne"]});
  }
  /* la veille, ils pressent autant que la mairie : ils ouvrent le premier cadenas, le laissez-passer seulement le suivant */
  function scelles(){ if(mebPassee) return;   /* on demande seulement s'ils sont posés (« Fermer le cercueil ») */
   var f=trace(/^Obs[èe]ques : scell[ée]s pr[ée]vus/i), p=trace(/scell[ée]s pos[ée]s/i), m=f?motif(f.Motif):{}, rdv=m.rdv?new Date(m.rdv):null, dq=J.filter(function(x){ return x.Etape==="MAI"&&/scell/i.test(motif(x.Motif).dem||""); })[0]||(!f&&trace(/scell/i,/pr[ée]vu|pos[ée]s/i));
   var bouge=f&&m.meb&&meb.quand&&meb.st!=="ok"&&m.meb!==local(meb.quand), qui={police:"la police",mairie:"la mairie",garde:"le garde champêtre"}[m.par]||"";
   var champs={type:"rdv",avant:obs.quand&&obs.quand>now?{q:obs.quand,avecH:!!obs.avecH,t:"La crémation est "+quand(obs.quand,obs.avecH,now)+"."}:null,jour:meb.quand||null,vers:meb.quand&&meb.avecH&&S(k.pf)==="Oui"&&o.poser?new Date(+meb.quand+36e5):null,qui:["La police","La mairie"]}, autre=[ENCORE,{l:"Personne ne répond",a:"aide"}], tot=!meb.quand;
   if(p||meb.st==="ok"&&f) pose("scelles",{st:"fait",mot:rdv?maj(quand(rdv,aH(rdv),now)):dit(f||p)});
   else if(f&&!bouge) pose("scelles",{st:"fait",mot:rdv&&!isNaN(rdv)?maj(quand(rdv,aH(rdv),now))+(qui?" · "+qui:""):dit(f)});
   else pose("scelles",{t:bouge?"La mise en bière a changé d'heure : redire l'heure des scellés":dq?"Le rendez-vous des scellés est fixé ?":"Fixer les scellés",s:bouge?maj(quand(meb.quand,meb.avecH,now)):"À la fermeture du cercueil",urg:bouge||presse?1:0,cle:bouge?"et:scelles:"+local(meb.quand):"et:scelles",
     st:!bouge&&dq&&(frais(dq.Quand)||!presse&&(now-new Date(dq.Quand))/864e5<2)?"attente":dq?"relance":tot?"jour":"dispo",mot:dq&&!bouge?"Demandé "+quand(new Date(dq.Quand),false,now):tot?"Quand la mise en bière a son heure":"",attend:"On attend le rendez-vous des scellés",saisie:champs,b:{l:"C'est fixé",a:"rdv"},alt:autre,aide:QUIPOSE,loi:"scelle"}); }
  /* le laissez-passer : les états, les papiers et l'alerte sont dans lib/laissez-passer.js */
  function laissez(){ pose("laissez",PFPASSE.etape({d:hors,now:now,quand:obs.quand,avecH:obs.avecH,tra:loin&&Rf.tra&&Rf.tra.st!=="non"&&Rf.tra.quand||null,meb:meb,recu:M.recu,oral:M.oral,dit:dit,O:window.PFETAPES.outils,
    T:{recu:trace(/laissez-passer (re[çc]u|arriv)/i),oral:trace(/laissez-passer accord/i),dem:trace(/laissez-passer demand/i)||J.filter(function(f){ return f.Etape==="E13"; })[0]}})); }
  /* les porteurs, une équipe à la fois ; puis la fiche */
  function equipe(){ var G=o.equipes||[], g=G[0], des=(o.R||[]).some(function(r){ return r.quand&&r.st!=="ok"&&r.st!=="non"; });
   if(g) pose("porteurs",{t:g.acc?"Choisir l'accompagnant":"Choisir les porteurs",s:maj(g.txt),cle:"et:porteurs:"+g.id+":"+jcle(g.quand),mot:G.length>1?G.length+" équipes à choisir":"",saisie:{type:"qui",sel:[]},b:{l:"Valider",a:"porteurs",g:g},alt:[ENCORE],groupe:g,loi:g.acc||!LOI.lever?"":"lever"});
   else if(des||(o.R||[]).some(function(r){ return (r.qui||[]).length; })) pose("porteurs",{st:"fait",mot:Object.keys((o.R||[]).reduce(function(a,r){ (r.qui||[]).forEach(function(n){ a[n]=1; }); return a; },{})).slice(0,4).join(", "),go:{l:"Ouvrir le Planning",a:"go",href:H.planning}});
   if(meb.st==="ok"||meb.st==="conf"&&!o.fiche&&!o.refaire||!meb.quand&&!o.fiche&&o.infoOk&&!(o.obs&&o.obs.L.some(function(x){ return x.id==="meb"; }))) return;
   var gm=G.some(function(x){ return x.r==="meb"; }), hm=!(meb.quand&&meb.avecH), faite=!!o.fiche&&!o.refaire;
   var V=C.V.fiche={id:"fiche",t:"Imprimer la fiche des porteurs",b:[{e:"infos",n:"Jour et heure de la mise en bière",ok:!hm},{e:"porteurs",n:"Porteurs",ok:!gm}]}; V.clos=!faite&&V.b.some(function(x){ return !x.ok; });
   pose("fiche",{t:o.refaire?"Au stylo sur la fiche des porteurs":"Imprimer la fiche des porteurs",s:o.refaire?maj(o.refaire.txt):meb.quand?"Mise en bière "+quand(meb.quand,meb.avecH,now):"",urg:o.refaire?1:0,cle:o.refaire?"refaire:"+o.refaire.quand:"et:fiche:"+jcle(meb.quand),vieux:meb.quand?["fm:"+jcle(meb.quand)]:[],
     st:faite?"fait":V.clos?"bloque":"dispo",mot:faite?dit(o.fiche):V.clos?"D'abord : "+V.b.filter(function(x){ return !x.ok; }).map(function(x){ return mini(x.n); }).join(", "):"",v:"fiche",go:{l:"Réimprimer",a:"go",href:H.fiche},b:o.refaire?{l:"C'est fait",a:"rep",rep:"fait"}:{l:"Imprimer",a:"go",href:H.fiche},alt:[o.refaire?{l:"Réimprimer",a:"go",href:H.fiche}:{l:"Déjà sortie",a:"rep",rep:"fait"},ENCORE],sortie:hm&&!gm?{l:"Imprimer avec « Heure à confirmer »",a:"go",href:H.ficheConf||H.fiche}:null}); }

  /* ---------- les 2 cadenas des obsèques ---------- */
  var tous=function(L){ return L.some(function(x){ return !x.ok; }); };
  if(!finObs&&ty){
   var b2=[{e:"mairie",n:"Accord de la mairie",ok:okMai(FERM)}]; if(o.sc&&!mebPassee) b2.push({e:"scelles",n:"Rendez-vous des scellés",ok:!!par.scelles&&/^(fait|na)$/.test(par.scelles.st)});
   /* 29/12/2026 (l'agence : « fermer le cercueil, ça doit s'enlever vu que j'ai validé les scellés ») : fermé = on l'a dit, ou les scellés sont posés (ils se posent sur un cercueil fermé).
      Rien n'est écrit pour les scellés : les annuler rouvre le cercueil tout seul, sauf s'il avait été validé à part. L'accord de la mairie garde sa ligne tant qu'il n'est pas reçu.
      La mise en bière passée n'est pas un feu vert : s'il manque l'accord, le chemin et la carte le disent tous les deux (o.passe), au lieu de « C'est bon ». */
   var fc=trace(/^Obs[èe]ques : cercueil ferm[ée]/i), sp=o.sc?trace(/scell[ée]s pos[ée]s/i):null, passe=mebPassee;
   C.V.cercueil={id:"cercueil",remplace:passe&&!!o.sc,t:"Fermer le cercueil",b:b2,fait:!!(fc||sp),passe:passe,clos:!fc&&!sp&&meb.st!=="ok"&&!(passe&&o.sc)&&tous(b2),fermer:{l:"Fait",a:"obs",q:"ferme"}};
   if(fc||sp) pose("ferme",{st:"fait",mot:fc?dit(fc):"Scellés posés"});
   var b3=[]; if(crem){ if(o.sc) b3.push({e:"poses",n:"Scellés posés",ok:!!trace(/scell[ée]s pos[ée]s/i)}); b3.push(hors?{e:"laissez",n:"Laissez-passer",ok:!!par.laissez&&/^(fait|na)$/.test(par.laissez.st)}:{e:"mairie",n:"Accord de la mairie pour la crémation",ok:okMai("crémation")}); }
   else if(hors) b3.push({e:"laissez",n:"Laissez-passer",ok:!!par.laissez&&/^(fait|na)$/.test(par.laissez.st)});
   else { b3.push({e:"mairie",n:"Accord de la mairie du cimetière",ok:okMai("inhumation")}); if(par.marbrier&&(/^(fait|na)$/.test(par.marbrier.st)||!(obs.quand&&obs.avecH&&obs.quand<now))) b3.push({e:"marbrier",n:"Marbrier prévenu",ok:/^(fait|na)$/.test(par.marbrier.st)}); }   /* 29/12/2026 (« une fois passé, ça ne se demande plus ») : l'heure de l'inhumation passée, la tombe a été ouverte ; on demande si l'inhumation est faite */
   var vb=crem?"depart":"tombe"; C.V[vb]={id:vb,t:crem?(sar?"Partir à Sarrebruck":"Partir à la crémation"):hors?"Partir à l'étranger":"Inhumer",b:b3,clos:obs.st!=="ok"&&tous(b3)};
  }

  /* un transfert sans cercueil prévu plus de 48 h après le décès */
  if(!finObs&&o.sans48) pose("sans",{t:"Transfert prévu trop tard",s:o.sans48.t,cle:"et:sans48:"+jcle(o.sans48.q),urg:1,loi:"sans",b:{l:"Changer la date",a:"go",href:H.planning},alt:[ENCORE,{l:"C'est réglé",a:"rep",rep:"fait"}]});

  /* ---------- « c'est fait ? » : chaque mission, son jour venu ---------- */
  var NF={sor:"Le transfert est fait ?",meb:"La mise en bière est faite ?",tra:"Le transfert est fait ?",cer:"La cérémonie est faite ?",cre:"La crémation est faite ?",inh:"L'inhumation est faite ?"};
  function fait(id,v){ var r=Rf[id]; if(!r||r.st==="non"||r.st==="rien"&&!r.quand) return; var clos=v&&C.V[v]&&C.V[v].clos, le=r.quand?maj(quand(r.quand,r.avecH,now)):"";
   pose(id,{t:NF[id],s:[le,S(r.lieu).split(" · ")[0]].filter(Boolean).join(" · "),st:r.st==="ok"?"fait":clos?"bloque":r.st==="conf"?"dispo":"jour",mot:r.st==="ok"?(r.quand?maj(quand(r.quand,false,now)):""):r.st==="conf"?"":le,v:v||"",cle:"conf:"+id+":"+jcle(r.quand),qui:r.qui||[],r:id,saisie:{type:"qui",sel:r.qui||[],replie:(r.qui||[]).length>0},b:{l:"C'est fait",a:"fait",r:id},alt:[ENCORE],deja:!!r.quand&&nJours(r.quand,now)<=0}); }
  if(!finObs&&ty){ fait("sor"); fait("meb","cercueil");
   if(o.sc&&(meb.st==="ok"||meb.quand)){ var ps=trace(/scell[ée]s pos[ée]s/i); var une=passe&&!fc&&!ps, sansA=une&&!okMai(FERM); pose("poses",{n:une?"Fermer le cercueil":"Scellés posés",t:une?"Le cercueil est fermé ?":"Les 2 scellés sont posés ?",s:une?(meb.quand?"Mise en bière "+quand(meb.quand,meb.avecH,now):"")+(sansA?". L'accord de la mairie manque encore":""):"Par la police ou la mairie",urg:une?1:0,st:ps?"fait":passe||C.V.cercueil.fait?"dispo":C.V.cercueil.clos?"bloque":"jour",v:"cercueil",mot:ps?dit(ps):passe||C.V.cercueil.fait?"":"Après la mise en bière",vite:"Fait",b:{l:une?"Oui, scellés posés":"Oui, ils sont posés",a:"obs",q:"scelP"},alt:[ENCORE],loi:"scelle"}); }
   if(o.obs) o.obs.L.forEach(function(x){ if(x.id!=="pho"||meb.st!=="ok"&&meb.quand&&!x.ok||!x.ok&&cerPassee&&Rf.cer&&Rf.cer.quand) return; pose("photo",{t:"La photo est sur le cercueil ?",st:x.ok?"fait":"dispo",mot:x.ok?/pas de photo/.test(x.txt)?"Pas de photo":"":"",cle:"et:photo:"+jcle(o.obs.prochain),b:{l:"Oui, elle y est",a:"obs",q:"photo"},alt:[ENCORE,{l:"Pas de photo",a:"obs",q:"sansPhoto"}]}); });
   if(!loin) fait("tra"); fait("cer","cercueil"); if(loin) fait("tra","tombe"); fait(crem?"cre":"inh",crem?"depart":"tombe"); }

  /* ---------- après les obsèques : seulement ce que la famille a commandé, jamais une offre ---------- */
  var T=o.lignes||{}, AP=o.appel||{}, voirT=function(t){ return {l:"Ouvrir le suivi",a:"go",href:H.suivi?H.suivi(t):""}; };
  if(crem&&(finObs||o.urne)) urne();
  if(o.cendres&&window.PFPASSE) pose("cendres",PFPASSE.cendres({pays:o.cendres.pays,quand:o.cendres.quand,now:now,recu:M.recu,dit:dit,O:window.PFETAPES.outils,T:{recu:trace(/pour les cendres re[çc]ue/i),dem:trace(/pour les cendres demand/i)}}));
  if(o.poseUrne) pose("urneQui",{t:"Qui s'occupe de l'urne ?",s:maj(o.poseUrne.txt),cle:"et:porteurs:"+o.poseUrne.id+":"+jcle(o.poseUrne.quand),saisie:{type:"qui",sel:[]},b:{l:"Valider",a:"porteurs",g:o.poseUrne},alt:[ENCORE],groupe:o.poseUrne});
  medaillon(); graver(); travaux(); monument();
  function urne(){ var u=o.urne, g=u?u.g:"", dire="« À partir d'aujourd'hui, nous pouvons programmer la destination finale de l'urne. »", x={loi:"urne",go:voirT("u")};
   /* elle s'inscrit seule au suivi le lendemain (lib/urne-inscrite.js) : 2 jours après, si elle n'y est pas, on demande ; sans cela le dossier ne se terminerait jamais */
   if(!u){ var n=o.obsLe?nJours(o.obsLe,now):0; if(!o.suiviLu||finObs&&!o.nouveau) return;
    return pose("urne",Object.assign(x,finObs&&n<=-2?{t:"La famille a déjà l'urne ?",s:"Elle n'est pas dans le suivi des urnes",b:{l:"Oui, elle l'a",a:"rep",rep:"fait"},alt:[ENCORE,{l:"Non, l'inscrire au suivi",a:"go",href:H.urne}]}:{st:"jour",mot:"Après la crémation",t:"L'urne"})); }
   if(g==="fini") return pose("urne",{st:"fait",mot:S(u.s)||"Destination faite",go:voirT("u")});
   if(g==="appel"||g==="date") return pose("urne",Object.assign(x,{t:g==="appel"?"Appeler la famille pour l'urne":"Prendre rendez-vous pour l'urne",s:S(u.s),tel:S(k.famTel),fam:S(k.fam),dire:g==="appel"?dire:"",b:{l:"Prendre rendez-vous",a:"urne",vue:"rdv"},alt:[{l:"Pas jointe",a:"urne",vue:"injoignable"},{l:"Elle réfléchit",a:"urne",vue:"reflechir"}],sansPlus:1}));
   if(g==="rdv"){ var le=u.le?new Date(u.le):null, pas=le&&le<=now; return pose("urne",Object.assign(x,{t:pas?"L'urne : le rendez-vous est fait ?":"Rendez-vous pour l'urne",s:S(u.s),st:pas?"dispo":"jour",mot:pas?"":S(u.s),b:{l:"C'est fait",a:"urne",vue:"fait"},alt:pas?[ENCORE]:[]})); }
   pose("urne",Object.assign(x,{t:"L'urne",s:S(u.s),st:g==="bientot"?"jour":"attente",mot:S(u.s),attend:"L'urne : "+mini(S(u.s)||"on attend la famille"),b:{l:"Appeler maintenant",a:"urne",vue:"rdv"}})); }
  function medaillon(){ var m=(T.m||[])[0], p=o.epr||{}, x={go:voirT("m")}; if(!m&&!p.commande&&!p.recue&&!p.envoyee&&!p.pose) return veut("med","medaillon","le bon du médaillon",H.medaillon);
   if(p.pose&&!AP.m||m&&m.ou==="fini"&&!AP.m) return pose("medaillon",{st:"fait",mot:m&&S(m.s)||"Posé",go:x.go});
   if(AP.m||m&&m.g==="appel") return pose("medaillon",Object.assign(x,{t:"Le médaillon est posé : prévenir la famille",s:S(k.fam),b:{l:"Relire et envoyer",a:"go",href:H.appel},alt:[ENCORE]}));
   if(p.validee||m&&/^(pose|dtc|rel)$/.test(m.g)&&!p.recue){ if(m&&m.g==="pose") return pose("medaillon",Object.assign(x,{t:"Poser le médaillon",s:S(m.s),b:{l:"Ouvrir le suivi",a:"go",href:H.suivi?H.suivi("m"):""},alt:[ENCORE]}));
     if(m&&m.g==="rel") return pose("medaillon",Object.assign(x,{t:"Relancer DT Céramique",s:S(m.s).replace(/^DT Céramique · /,""),b:{l:"Relire et relancer",a:"go",href:H.suivi?H.suivi("m"):""},alt:[ENCORE]}));
     var dt=rep["et:medaillon:dt"]; if(p.validee&&!(dt&&dt.rep==="fait")) return pose("medaillon",Object.assign(x,{t:"Valider l'ébauche chez DT Céramique",s:"La famille a dit oui",cle:"et:medaillon:dt",b:{l:"Ouvrir DT Céramique",a:"go",href:"https://dtceramic.fr/commande.asp"},alt:[ENCORE,{l:"C'est fait",a:"rep",rep:"fait"}]}));
     return pose("medaillon",Object.assign(x,{t:"Le médaillon",s:p.validee?"La famille a validé":S(m&&m.s),st:"attente",mot:p.validee?"Validé, en fabrication":"Chez DT Céramique",attend:"On attend DT Céramique"})); }
   if(p.envoyee) return pose("medaillon",Object.assign(x,{t:"La famille a validé le médaillon ?",s:"Ébauche envoyée "+quand(new Date(p.envoyee.quand),false,now),st:(now-new Date(p.envoyee.quand))/864e5>=3?"relance":"attente",mot:"La famille le regarde",attend:"La famille regarde l'ébauche du médaillon",b:{l:"Elle a dit oui",a:"ep",ep:"validee"},alt:[ENCORE,{l:"À refaire",a:"ep",ep:"refaire"},{l:"Renvoyer l'ébauche",a:"ep",ep:"envoyer"}]}));
   if(p.recue) return pose("medaillon",Object.assign(x,{t:"Envoyer l'ébauche du médaillon à la famille",s:"Elle est arrivée"+(p.recue.quand?" "+quand(new Date(p.recue.quand),false,now):""),b:{l:"Relire et envoyer",a:"ep",ep:"envoyer"},alt:[ENCORE]}));
   /* 29/12/2026 : le bon fait, l'étape redemandait « Faire le bon ». Ensuite vient la commande sur le site de DT (l'ébauche ne part pas sans elle), puis l'attente de l'ébauche. */
   if(m&&m.g==="dt"&&!p.commande) return pose("medaillon",Object.assign(x,{t:"Commander le médaillon à DT Céramique",s:S(m.s),b:{l:"Faire le bon",a:"go",href:H.medaillon},alt:[ENCORE]}));
   if(m&&m.g==="dt"&&!p.refaire&&(rep["et:medaillon:cmd"]||{}).rep!=="fait") return pose("medaillon",Object.assign(x,{t:"Commander le médaillon à DT Céramique",s:"Avec la photo, sur leur site",cle:"et:medaillon:cmd",b:{l:"Ouvrir DT Céramique",a:"go",href:"https://dtceramic.fr/commande.asp"},alt:[ENCORE,{l:"C'est fait",a:"rep",rep:"fait"}]}));
   if(m&&m.g==="fam") return pose("medaillon",Object.assign(x,{t:"Le médaillon",s:"La famille valide le devis",st:"attente",mot:"Devis à valider",attend:"La famille valide le devis du médaillon"}));
   pose("medaillon",Object.assign(x,{t:"L'ébauche du médaillon est arrivée ?",s:"DT Céramique",st:"attente",mot:"Chez DT Céramique",attend:"On attend l'ébauche de DT Céramique",b:{l:"Oui, elle est là",a:"ep",ep:"recue"}})); }
  function graver(){ var g=(T.g||[])[0], x={go:voirT("g")}; if(!g&&!AP.g) return veut("gra","gravure","le bon de gravure",H.gravure);
   if(AP.g||g&&g.g==="appel") return pose("gravure",Object.assign(x,{t:"La gravure est posée : prévenir la famille",s:S(k.fam),b:{l:"Relire et envoyer",a:"go",href:H.appel},alt:[ENCORE]}));
   if(g.ou==="fini") return pose("gravure",{st:"fait",mot:"Terminée",go:x.go});
   if(g.g==="bon") return pose("gravure",Object.assign(x,{t:"Envoyer le bon de gravure",s:S(g.s),b:{l:"Faire le bon",a:"go",href:H.gravure},alt:[ENCORE]}));
   if(g.g==="rel") return pose("gravure",Object.assign(x,{t:"Relancer JS Gravure",s:S(g.s).replace(/^JS Gravure · /,""),b:{l:"Relire et relancer",a:"go",href:H.suivi?H.suivi("g"):""},alt:[ENCORE]}));
   pose("gravure",Object.assign(x,{t:"La gravure",s:S(g.s),st:"attente",mot:g.g==="fam"?"Devis à valider":"Chez JS Gravure",attend:g.g==="fam"?"La famille valide le devis de la gravure":"On attend JS Gravure"})); }
  function travaux(){ var K=(T.k||[]).filter(function(x){ return x.of; }), t=K.filter(function(x){ return x.ou!=="fini"; })[0]||K[0], x={go:voirT("k")}; if(!t&&!AP.k) return;
   if(AP.k) return pose("tombe",Object.assign(x,{t:"Les travaux sont finis : prévenir la famille",s:S(k.fam),b:{l:"Relire et envoyer",a:"go",href:H.appel},alt:[ENCORE]}));
   if(t.ou==="fini") return pose("tombe",{st:"fait",mot:S(t.s)||"Terminé",go:x.go});
   if(t.g==="rel") return pose("tombe",Object.assign(x,{t:"Relancer Keskastel",s:S(t.s).replace(/^Keskastel · /,""),b:{l:"Relire et relancer",a:"go",href:H.suivi?H.suivi("k"):""},alt:[ENCORE]}));
   pose("tombe",Object.assign(x,{t:"Travaux au cimetière",s:S(t.s),st:"attente",mot:"Chez Keskastel",attend:"On attend Keskastel"})); }
  /* la famille a dit oui, et rien n'est commandé */
  function veut(s,id,quoi,href){ if(CH.a[s]!=="oui"||!CH.lu) return; pose(id,{t:"Faire "+quoi,s:"La famille en veut un"+(id==="gravure"?"e":""),st:finObs?"dispo":"jour",b:{l:"Faire le bon",a:"go",href:href},alt:[ENCORE,{l:"Elle n'en veut plus",a:"choix",non:s}]}); }
  function monument(){ if(CH.a.mon!=="oui"||!CH.lu) return; pose("monument",{t:"Préparer le devis du monument",s:"La famille en veut un",st:finObs?"dispo":"jour",b:{l:"Ouvrir le suivi",a:"go",href:H.suivi?H.suivi("k"):""},alt:[ENCORE,{l:"C'est fait",a:"rep",rep:"fait"},{l:"Elle n'en veut plus",a:"choix",non:"mon"}]}); }
  if(!finObs) ["medaillon","gravure","tombe","urne","monument"].forEach(function(i){ var e=par[i]; if(e&&e.st==="jour"&&!e.mot) e.mot="Après les obsèques"; });

  /* ---------- terminer ---------- */
  var tf=J.filter(function(f){ return /^Obs[èe]ques : dossier termin/i.test(S(f.Libelle)); }).sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0];
  if(tf) C.clos={le:tf.Quand,par:S(tf.Par),f:tf};
  if(finObs&&(o.nouveau&&(o.suiviLu||o.suiviKO)||tf)){ var b5=["urne","cendres","medaillon","gravure","tombe","monument","choix"].filter(function(i){ return par[i]; }).map(function(i){ return {e:i,n:par[i].n,ok:/^(fait|na)$/.test(par[i].st)}; });
   C.V.fin={id:"fin",t:"Terminer le dossier",b:b5,clos:!tf&&!o.suiviKO&&tous(b5)};
   pose("fin",{t:"Terminer le dossier",s:o.suiviKO?"Un tableau de suivi n'a pas pu être lu : vérifiez avant":"Chaque étape a sa réponse",st:tf?"fait":C.V.fin.clos?"bloque":"dispo",mot:tf?dit(tf):"",v:"fin",b:{l:"Terminer",a:"obs",q:"fin"},alt:[ENCORE]}); }
  (o.reste||[]).forEach(function(x,i){ pose("reste"+i,{n:x.t,i:x.i||"crayon",q:x.ag==="Forbach"||x.ag==="Behren"?x.ag:C.ag,t:"Finir : "+mini(x.t),s:x.s||"",cle:"et:reste:"+x.t,item:x,b:{l:"Reprendre",a:"go",href:x.href},alt:[ENCORE,{l:"Supprimer",a:"jeter"}]}); });

  if(!ty&&!finObs) C.ensuite=["mairie","porteurs","fiche","meb","cer"];
  phase("dossier",(une?["poses"]:[]).concat(["delai","deux","info","infos","tel_cer","tel_cre","tel_inh","avis","recap","rappel"],(o.reste||[]).map(function(x,i){ return "reste"+i; })));
  phase("prepa",["sans","bon","mairie","scelles","laissez","marbrier","porteurs","fiche","plaquette","dcr","modele","vitrine","papiers","sor"].concat(finObs?[]:["choix"]));   /* ce qui ouvre un cadenas d'abord ; l'avis en vitrine, les papiers et les choix de la famille ensuite */
  phase("cercueil",["meb","ferme"].concat(une?[]:["poses"],["photo"],loin?[]:["tra"],["cer"]),C.V.cercueil?"cercueil":""); phase("depart",(loin?["tra"]:[]).concat(["cre","inh"]),crem?"depart":"tombe");
  phase("apres",["urne","cendres","urneQui","medaillon","gravure","tombe","monument"].concat(finObs?["choix"]:[])); phase("fin",["fin"],"fin");
  /* 29/12/2026 : « Plus tard » : ce qui ne presse pas avant les obsèques, et ce dont le moment est passé. « C'est fait ? » d'une mission passée se dit déjà au Planning et à l'accueil. Jamais la mairie, un délai, un bon ou une équipe ; jamais ce qui a changé depuis (urg). */
  if(!finObs) [["choix",true],["vitrine",mebPassee],["papiers",mebPassee],["plaquette",mebPassee],["avis",cerPassee],["recap",cerPassee],["meb",mebPassee],["cer",cerPassee]].forEach(function(t){ var e=par[t[0]]; if(e&&t[1]&&!e.urg) e.tard=1; });
  if(!finObs&&obs.quand&&obs.avecH&&obs.quand<now) ["marbrier","fiche"].forEach(function(i){ if(par[i]) par[i].tard=1; });   /* la tombe est refermée, les porteurs sont rentrés */
  return C; }

 /* ce que la famille a répondu : {med:{v, q}, …}, la dernière réponse de chaque sujet */
 var SUJETS=[["med","Un médaillon","médaillon"],["gra","Une gravure","gravure"],["mon","Un monument","monument"],["urn","Une urne à choisir avec nous","urne"]], MOTS={oui:"oui",non:"non",plus:"à redemander"};
 function reponses(J){ var R={}; J.forEach(function(f){ if(f.Etape!=="CHOIX"||!actif(f)) return; var m=motif(f.Motif), q=Date.parse(f.Quand)||0; SUJETS.forEach(function(s){ var v=m[s[0]]; if(MOTS[v]&&(!R[s[0]]||q>=R[s[0]].q)) R[s[0]]={v:v,q:q}; }); }); return R; }
 function enClair(m){ m=typeof m==="string"?motif(m):m; return SUJETS.filter(function(s){ return MOTS[m[s[0]]]; }).map(function(s){ return s[2]+" "+MOTS[m[s[0]]]; }).join(" · "); }

 /* la mairie : ce qui est demandé, ce qui est arrivé (coché dans la carte de la mairie ou ici), ce qui est accordé de vive voix */
 function accord(J,b){ var R={demande:false,dem:"",ou:"",recu:[],oral:[],le:""}, met=function(A,k,on){ var i=A.indexOf(k); if(on&&i<0) A.push(k); if(!on&&i>=0) A.splice(i,1); };
  J.slice().sort(function(x,y){ return String(x.Quand).localeCompare(String(y.Quand)); }).forEach(function(f){ var ok=actif(f), m=motif(f.Motif);
   if(f.Etape!=="MAI"){ if(ok&&/^E1[012]$/.test(S(f.Etape))){ R.demande=true; R.dem=f.Quand; } return; }
   if(m.recu){ liste(m.recu).forEach(function(x){ met(R.recu,x,ok); }); if(ok) R.le=f.Quand; return; }     /* « Annulé » = décoché, comme dans lib/mairie-suivi.js */
   if(m.oral){ liste(m.oral).forEach(function(x){ met(R.oral,x,ok); }); if(ok){ R.demande=true; R.le=f.Quand; } return; }
   if(!ok) return;
   if(m.dem||m.outlook==="1"||m.fait||m.relance){ R.demande=true; R.dem=f.Quand; R.ou=m.ou||R.ou; }
   if(m.dem) liste(m.dem).forEach(function(x){ met(R.recu,x,false); met(R.oral,x,false); }); });
  if(b&&(b.clos||b.deja&&b.deja.length)) R.demande=true;
  return R; }

 /* ---------- lire le résultat pour une agence ---------- */
 var FINI=/^(fait|na)$/, ACT=/^(dispo|relance)$/;
 var miennes=function(C,moi){ return C.S.filter(function(e){ return e.q===moi; }); };
 /* les étapes à portée de main : celles d'avant le premier cadenas fermé */
 function ouvertes(C,moi){ var out=[], stop=false; C.phases.forEach(function(p){ if(stop) return; var L=p.e.map(function(i){ return C.par[i]; }).filter(function(e){ return e&&e.q===moi; }), v=p.v&&C.V[p.v]; if(L.length&&v&&v.clos){ stop=true; return; } out=out.concat(L); }); return out; }
 function courante(C,moi){ if(C.clos) return null; var L=ouvertes(C,moi).filter(function(e){ return ACT.test(e.st); }); return L.sort(function(a,b){ return (a.tard?1:0)-(b.tard?1:0)||(a.urg||9)-(b.urg||9); })[0]||null; }   /* urg 1 : ouvre un cadenas ou répare une erreur ; 2 : presse aussi, juste après ; sinon, l'ordre du chemin */
 /* rien à faire, mais un cadenas dont le jour est venu : c'est lui qui passe devant */
 function cadenas(C,moi){ if(C.clos) return null; for(var i=0;i<C.phases.length;i++){ var p=C.phases[i], v=p.v&&C.V[p.v]; if(!v||!v.clos) continue; var L=p.e.map(function(x){ return C.par[x]; }).filter(function(e){ return e&&e.q===moi&&!FINI.test(e.st); }); if(L.length) return L.some(function(e){ return e.st==="bloque"&&e.deja; })?v:null; } return null; }
 function aFaire(C,moi){ return C.clos?[]:ouvertes(C,moi).filter(function(e){ return ACT.test(e.st); }); }

 window.PFETAPES={calcul:calcul,courante:courante,cadenas:cadenas,aFaire:aFaire,ouvertes:ouvertes,miennes:miennes,accord:accord,reponses:reponses,enClair:enClair,LOI:LOI,E:E,outils:{JOURS:JOURS,MOIS:MOIS,motif:motif,quand:quand,jour:jour,local:local,jcle:jcle,fr:fr,esc:esc,maj:maj,mini:mini,nJours:nJours,heure:heure,aH:aH,S:S,pl:pl,FINI:FINI,ACT:ACT}};
})();
