/* 16/12/2026 (besoin n° 4) : « 🕊️ Prendre des nouvelles » après les obsèques. Ce fichier ne dessine rien : il calcule
   les dates, lit ce qui existe déjà et note le geste au Journal. Il sert à la page « À faire » (les cartes) et à la page
   du défunt (une ligne discrète « Prendre des nouvelles à partir du JJ/MM »).

   LA RÈGLE (bilan PF - Réglementation du 16/12/2026, recollé par Nathan ; textes lus sur Légifrance le 16/12/2026) :
   - CGCT L. 2223-33 : aucune offre de services (marbrerie comprise : Cass. crim. 29/06/2004 n° 03-85.190) pendant
     2 mois à compter du DÉCÈS (pas des obsèques). Sanction : L. 2223-35, 75 000 €.
   - Calcul (CPC art. 641, par analogie) : FIN = date du décès + 2 mois calendaires, même quantième ; si ce jour n'existe
     pas, dernier jour du mois. DATE_LIBRE = FIN + 1 jour. Jamais J+60 / J+61 (trop tôt certains mois).
       15/01/2027 → 16/03/2027 · 30/06/2026 → 31/08/2026 · 31/12/2026 → 01/03/2027 · 01/07/2026 → 02/09/2026
   - Carte 1 « Prendre des nouvelles » le jour DATE_LIBRE. Carte 2 à date du décès + 6 mois (même méthode : même
     quantième, sinon dernier jour du mois). Puis plus rien (prudence BURKHARD).
   - « Ne plus proposer » : la famille a dit non → plus jamais de carte (opposition RGPD ; consentement révocable :
     C. conso L. 223-1, CPCE L. 34-5).
   - Canal : courrier OK ; téléphone seulement si la famille a donné son accord (C. conso L. 223-1, depuis le 11/08/2026) ;
     mail seulement avec accord (CPCE L. 34-5). Jamais à domicile, au cimetière, à l'église, sur la voie publique
     (L. 2223-33 ; Cass. crim. 13/02/2007 n° 06-85.076 : même à l'invitation de la famille).
   - Carte 1 = des nouvelles + « nous restons à votre disposition si vous avez une question ». Aucun service cité.
     Mots à éviter : MOTS ci-dessous.
   - Demande spontanée de la famille : on répond tout de suite, seulement ce qu'elle demande, rendez-vous en agence,
     trace écrite. Droit local d'Alsace-Moselle : ne change rien ici.

   L'appli PRÉPARE, l'humain appelle ou écrit : aucun message ne part vers une famille, jamais.
   Mémoire = la liste « Journal dossiers » : Etape « SERVICES », Etat « Fait » (Libelle « … 1re fois » / « … 2e fois »)
   ou « Annulé » (Ne plus proposer).
   Page blanche (Nathan, 15/12) : seulement les dossiers entrés dans l'appli depuis le 15/12/2026 à 18 h 24.
   ?test : seulement les lignes « SUPPRIMER TEST ». ?demo : exemples inventés, rien n'est lu ni écrit. */
(function(){
 if(window.PFSERVICES) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var L_JOU=encodeURIComponent("Journal dossiers");
 var SC={lire:["Sites.Read.All"],ecrire:["Sites.ReadWrite.All"]};
 var COUPE=Date.parse("2026-12-15T17:24:00Z");                 // page blanche : 15/12/2026 à 18 h 24 (heure de Paris)
 var ETAPE="SERVICES";
 var LIB={1:"Nouvelles prises (1re fois, 2 mois après le décès)",2:"Nouvelles prises (2e fois, 6 mois après le décès)"};
 var LIB_NON="Ne plus proposer : la famille a dit non";
 /* mots à éviter (bilan, « MOTS À ÉVITER ») : vérifiés sur tous les textes de ce fichier par les tests */
 var MOTS=["offre","promotion","devis","tarif","prix","profitez","n'oubliez pas","il est temps de","nous pouvons vous proposer"];
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var p2=function(n){ return String(n).padStart(2,"0"); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var cleNom=function(s){ return norm(s).split(" ").filter(function(x){ return x&&x!=="SUPPRIMER"&&x!=="TEST"; }).sort().join(" "); };

 /* ---------- les dates ----------
    jourLocal : la date de décès est rangée à minuit heure de Paris (= la veille 23 h en UTC) : TOUJOURS new Date(v),
    puis le jour LOCAL. « AAAA-MM-JJ » seul et « JJ/MM/AAAA » (Info de dossier) sont lus tels quels. */
 function jourLocal(v){ if(!v) return null; if(v instanceof Date) return isNaN(v)?null:new Date(v.getFullYear(),v.getMonth(),v.getDate());
  var s=S(v), m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if(m) return new Date(+m[1],+m[2]-1,+m[3]);
  m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if(m) return new Date(+m[3],+m[2]-1,+m[1]);
  var d=new Date(s); return isNaN(d)?null:new Date(d.getFullYear(),d.getMonth(),d.getDate()); }
 /* + n mois calendaires : même quantième ; si ce jour n'existe pas, dernier jour du mois (CPC art. 641, par analogie) */
 function plusMois(d,n){ var a=d.getFullYear(), m=d.getMonth()+n, der=new Date(a,m+1,0).getDate(); return new Date(a,m,Math.min(d.getDate(),der)); }
 function plusJours(d,n){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n); }
 function dateLibre(deces){ var d=jourLocal(deces); return d?plusJours(plusMois(d,2),1):null; }   // FIN + 1 jour
 function dateSix(deces){ var d=jourLocal(deces); return d?plusMois(d,6):null; }
 var ymd=function(d){ return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()); };
 var jm=function(d){ return p2(d.getDate())+"/"+p2(d.getMonth()+1); };
 var jma=function(d){ return jm(d)+"/"+d.getFullYear(); };
 var auj=function(){ return jourLocal(new Date()); };

 /* ---------- où en est ce dossier ? ----------
    J = les lignes « SERVICES » du Journal pour CE dossier. Rend {etat, carte, libre, six} :
      "sans-date" (pas de date de décès : aucune carte), "non" (Ne plus proposer), "fini" (2e fois faite),
      "attendre" (avant DATE_LIBRE, ou entre la 1re fois et les 6 mois), "carte" (carte 1 ou 2 à faire aujourd'hui). */
 function etat(deces,J,ce){ var libre=dateLibre(deces), six=dateSix(deces), a=ce?jourLocal(ce):auj(); if(!libre) return {etat:"sans-date"};
  J=(J||[]).map(function(f){ return f.fields||f; }).filter(function(f){ return f.Etape===ETAPE; });
  var non=J.filter(function(f){ return f.Etat==="Annulé"; })[0];
  if(non) return {etat:"non",libre:libre,six:six,quand:f2d(non.Quand)};
  var fait=function(n){ return J.filter(function(f){ return f.Etat==="Fait"&&(n===1?/1re fois/:/2e fois/).test(S(f.Libelle)); }).sort(function(x,y){ return Date.parse(y.Quand)-Date.parse(x.Quand); })[0]||null; };
  var f1=fait(1), f2=fait(2);
  if(f2) return {etat:"fini",libre:libre,six:six,quand:f2d(f2.Quand)};
  if(a>=six) return {etat:"carte",carte:2,libre:libre,six:six,f1:f1?f2d(f1.Quand):null};     // à 6 mois : UNE carte (la 2e), même si la 1re n'a pas été faite
  if(a>=libre&&!f1) return {etat:"carte",carte:1,libre:libre,six:six};
  return {etat:"attendre",libre:libre,six:six,f1:f1?f2d(f1.Quand):null}; }
 var f2d=function(q){ var d=q?new Date(q):null; return d&&!isNaN(d)?d:null; };

 /* ---------- les textes (aucun service cité, aucun mot de la liste MOTS) ---------- */
 function textes(n,nom){ var qui=S(nom)||"votre proche";
  if(n===2) return {
   appel:"Bonjour, ici [votre prénom], des Pompes Funèbres BURKHARD. Nous pensions à vous et voulions simplement prendre de vos nouvelles. Comment allez-vous ? […] Nous restons à votre disposition si vous avez une question.",
   courrier:"Madame, Monsieur,\n\nQuelques mois ont passé depuis le départ de "+qui+". Toute l'équipe des Pompes Funèbres BURKHARD pense à vous et espère que vous allez aussi bien que possible.\n\nNous restons à votre disposition si vous avez une question.\n\nAvec nos pensées les plus sincères,\nL'équipe des Pompes Funèbres BURKHARD"};
  return {
   appel:"Bonjour, ici [votre prénom], des Pompes Funèbres BURKHARD. Nous voulions simplement prendre de vos nouvelles. Comment allez-vous ? […] Nous restons à votre disposition si vous avez une question.",
   courrier:"Madame, Monsieur,\n\nQuelques semaines ont passé depuis le départ de "+qui+". Toute l'équipe des Pompes Funèbres BURKHARD pense à vous et espère que vous allez aussi bien que possible.\n\nNous restons à votre disposition si vous avez une question.\n\nAvec nos pensées les plus sincères,\nL'équipe des Pompes Funèbres BURKHARD"}; }
 /* ce que l'humain garde en tête (affiché sur la carte) */
 var RAPPEL=["Juste des nouvelles : aucun service cité, pas de liste.",
  "Par courrier : oui. Par téléphone ou par mail : seulement si la famille a dit oui pour être contactée ainsi.",
  "Jamais à domicile, au cimetière, à l'église ni dans la rue.",
  "La famille demande d'elle-même (gravure, plaque, monument…) ? On répond à ce qu'elle demande seulement, avec un rendez-vous en agence, et on le note.",
  "La famille dit non : « Ne plus proposer ». Plus jamais de carte pour ce dossier."];
 var CANAUX={courrier:"Courrier",appel:"Appel (la famille a dit oui pour être appelée)",mail:"Mail (la famille a dit oui pour recevoir des mails)"};
 var SOURCE="CGCT L. 2223-33 (2 mois après le décès) · C. conso L. 223-1 (téléphone) · CPCE L. 34-5 (mail) — bilan PF - Réglementation du 16/12/2026";
 function interdits(txt){ var t=S(txt).toLowerCase().replace(/’/g,"'"); return MOTS.filter(function(m){ return t.indexOf(m)>=0; }); }

 /* ---------- Microsoft Graph ---------- */
 async function gx(m,u,t,body,plus){ var h={Authorization:"Bearer "+t}; if(body) h["Content-Type"]="application/json"; if(plus) Object.keys(plus).forEach(function(k){ h[k]=plus[k]; });
  var r=await fetch(u,{method:m,headers:h,cache:"no-store",body:body?JSON.stringify(body):undefined});
  if(!r.ok){ var e=new Error(r.status+" "+(await r.text()).slice(0,160)); e.status=r.status; throw e; }
  if(r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tout(u,t,plus){ var out=[]; while(u){ var j=await gx("GET",u,t,null,plus); out.push.apply(out,j.value||[]); u=j["@odata.nextLink"]; } return out; }
 var JOU_URL=function(){ return G+L_JOU+"/items?$expand=fields($select=Title,DossierID,Etape,Libelle,Etat,Motif,Par,Quand)&$filter="+encodeURIComponent("fields/Etape eq '"+ETAPE+"'")+"&$top=999"; };
 async function lireJournal(t){ return (await tout(JOU_URL(),t,{Prefer:"HonorNonIndexedQueriesWarningMayFailRandomly"})).map(function(it){ return it.fields||{}; }); }
 /* les lignes du Journal de CE dossier : même n° de dossier, sinon même nom (dans n'importe quel ordre) */
 function duDossier(J,d){ var c=cleNom(d.nom); return (J||[]).map(function(f){ return f.fields||f; }).filter(function(f){ return f.Etape===ETAPE&&((d.id&&+f.DossierID===+d.id)||(c&&cleNom(f.Title)===c)); }); }

 /* ---------- exemples inventés (?demo) ----------
    Le jeu commun (lib/appels.js) a déjà Henri, Émile et Marc EXEMPLE : on les reprend (mêmes dates de décès), et on ajoute :
      Yvonne EXEMPLE : DATE_LIBRE aujourd'hui (décès + 2 mois + 1 jour) → carte 1.
      Gaston EXEMPLE : décès il y a 6 mois aujourd'hui (1re fois notée) → carte 2.
      Berthe EXEMPLE : DATE_LIBRE demain → la veille : pas de carte (la page du défunt dit « à partir du … »).
      Lucien EXEMPLE : la famille a dit non → plus jamais de carte.
      Henri EXEMPLE (décès il y a 64 jours) → carte 1. Marc EXEMPLE (94 jours) : 1re fois déjà notée → rien avant 6 mois.
      Émile EXEMPLE (84 jours) : entré dans l'appli avant le 15/12 → page blanche : rien. */
 var DKS="pfb_demo_services";
 function decesPour(cible,f){ for(var k=40;k<400;k++){ var d=plusJours(cible,-k); if(+f(d)===+cible) return d; } return null; }   // le jour de décès qui donne cette date
 function exemples(){ var a=auj(), j=function(n){ return plusJours(a,n); };
  var D=[["Yvonne EXEMPLE",decesPour(a,dateLibre),101],["Gaston EXEMPLE",decesPour(a,dateSix),102],["Berthe EXEMPLE",decesPour(j(1),dateLibre),103],
   ["Lucien EXEMPLE",j(-75),104],["Henri EXEMPLE",j(-64),9],["Marc EXEMPLE",j(-94),11],["Émile EXEMPLE",j(-84),12]];
  return D.map(function(x){ return {id:String(x[2]),createdDateTime:x[0]==="Émile EXEMPLE"?"2026-12-10T09:00:00Z":new Date().toISOString(),fields:{Defunt:x[0],DateDeces:new Date(x[1].getFullYear(),x[1].getMonth(),x[1].getDate()).toISOString()}}; }); }
 function demoJournal(){ var q=function(n){ var d=new Date(); d.setDate(d.getDate()-n); d.setHours(10,15,0,0); return d.toISOString(); }, gaston=exemples()[1].fields;
  var J=[{Title:"Gaston EXEMPLE",DossierID:102,Etape:ETAPE,Libelle:LIB[1],Etat:"Fait",Motif:"Canal : courrier",Par:"Denis",Quand:new Date(plusJours(dateLibre(gaston.DateDeces),3).setHours(10,0,0,0)).toISOString()},
   {Title:"Marc EXEMPLE",DossierID:11,Etape:ETAPE,Libelle:LIB[1],Etat:"Fait",Motif:"Canal : courrier",Par:"Denis",Quand:q(25)},
   {Title:"Lucien EXEMPLE",DossierID:104,Etape:ETAPE,Libelle:LIB_NON,Etat:"Annulé",Motif:"La famille a dit non",Par:"M. Burkhard",Quand:q(20)}];
  try{ J=J.concat(JSON.parse(sessionStorage.getItem(DKS)||"[]")); }catch(e){} return J; }

 /* ---------- les cartes du jour ----------
    o.jeton(portées) : jeton Microsoft ; o.test : seules les lignes « SUPPRIMER TEST » ; o.demo : exemples.
    Rend {cartes:[{k, id, nom, deces, n (1|2), libre, six, textes}], dossiers:[…tous, avec leur état], err}. */
 async function lire(o){ o=o||{}; var dos, J, inf=[], err={};
  if(o.demo){ dos=exemples(); J=demoJournal(); }
  else{ var t=await o.jeton(SC.lire);
   var R=await Promise.allSettled([tout(G+"Dossiers/items?$expand=fields($select=Defunt,DateDeces)&$top=999",t),lireJournal(t),
     tout(G+"InfoDossier/items?$expand=fields($select=Title,DossierID,Deces)&$top=999",t)]);
   if(R[0].status!=="fulfilled") throw R[0].reason;
   if(R[1].status!=="fulfilled") throw new Error("Journal illisible : sans lui, on ne sait pas qui a dit non (aucune carte montrée)");
   dos=R[0].value; J=R[1].value; inf=R[2].status==="fulfilled"?R[2].value:[]; if(R[2].status!=="fulfilled") err.info=true; }
  var garde=function(n){ return o.test?/SUPPRIMER\s+TEST/i.test(n):!/SUPPRIMER/i.test(n); };
  var L=[];
  dos.forEach(function(it){ var f=it.fields||{}, nom=S(f.Defunt); if(!nom||!garde(nom)) return;
   if(!(Date.parse(it.createdDateTime)>=COUPE)) return;                 // page blanche : seulement les dossiers entrés depuis le 15/12/2026 18 h 24
   var dd=f.DateDeces;
   if(!dd){ var i=inf.map(function(x){ return x.fields||{}; }).filter(function(x){ return +x.DossierID===+it.id&&S(x.Deces); })[0]; if(i) dd=i.Deces; }   // à défaut : l'Info de dossier
   var d={id:+it.id||0,nom:nom,brut:nom}, e=etat(dd,duDossier(J,{id:d.id,nom:nom}));
   d.deces=jourLocal(dd); d.e=e; L.push(d); });
  var C=L.filter(function(d){ return d.e.etat==="carte"; }).map(function(d){ return {k:"s:"+d.id+":"+d.e.carte,id:d.id,nom:d.brut,deces:d.deces,n:d.e.carte,libre:d.e.libre,six:d.e.six,f1:d.e.f1||null,textes:textes(d.e.carte,d.brut),demo:!!o.demo}; });
  return {cartes:C,dossiers:L,err:err}; }

 /* ---------- noter le geste au Journal (jamais de message à la famille) ----------
    c = une carte ; o = {demo, qui, jeton, canal, non}. On relit le Journal juste avant : si quelqu'un l'a déjà noté
    (autre agence), on n'écrit rien de plus. */
 async function noter(c,o){ o=o||{};
  var lib=o.non?LIB_NON:LIB[c.n], etatJ=o.non?"Annulé":"Fait", motif=o.non?"La famille a dit non":"Canal : "+(CANAUX[o.canal]||CANAUX.courrier).toLowerCase();
  var ligne={Title:c.nom,DossierID:c.id||0,Etape:ETAPE,Libelle:lib,Etat:etatJ,Motif:motif,Par:o.qui||"Page À faire",Quand:new Date().toISOString(),Origine:"Appli"};
  if(o.demo){ try{ var A=JSON.parse(sessionStorage.getItem(DKS)||"[]"); A.push(ligne); sessionStorage.setItem(DKS,JSON.stringify(A)); }catch(e){}
   return {ok:true,msg:c.nom+" : "+(o.non?"ne plus proposer, noté":"nouvelles notées")+" (exemple, rien n'est écrit)"}; }
  var t=await o.jeton(SC.ecrire), J=duDossier(await lireJournal(t),{id:c.id,nom:c.nom}), e=etat(c.deces,J);
  if(e.etat==="non") return {ok:false,deja:true,msg:c.nom+" : « Ne plus proposer » est déjà noté."};
  if(!o.non&&!(e.etat==="carte"&&e.carte===c.n)) return {ok:false,deja:true,msg:c.nom+" : déjà noté par quelqu'un d'autre."};
  await gx("POST",G+L_JOU+"/items",t,{fields:ligne});
  return {ok:true,msg:c.nom+" : "+(o.non?"ne plus proposer, noté":"nouvelles notées")}; }

 window.PFSERVICES={SC:SC,ETAPE:ETAPE,LIB:LIB,LIB_NON:LIB_NON,MOTS:MOTS,RAPPEL:RAPPEL,CANAUX:CANAUX,SOURCE:SOURCE,COUPE:COUPE,
  jourLocal:jourLocal,plusMois:plusMois,dateLibre:dateLibre,dateSix:dateSix,etat:etat,textes:textes,interdits:interdits,duDossier:duDossier,
  lire:lire,noter:noter,exemples:exemples,demoJournal:demoJournal,jm:jm,jma:jma,ymd:ymd};
})();
