/* 15/12/2026 : « 📞 À appeler » : les familles à rappeler après les obsèques, une seule liste pour les 2 agences.
   Ce fichier ne dessine rien : il lit ce qui existe déjà et note l'appel. Il sert à la page appels/, à l'accueil
   (le nombre) et à la page du dossier.
   D'où viennent les lignes (rien de plus à remplir pour l'équipe) :
     1) la liste SharePoint « Familles à prévenir » : une ligne arrive toute seule quand la facture de JS Gravure ou
        de Keskastel entre dans factures@ (le travail est fait : gravure terminée, travaux au cimetière terminés) ;
     2) le tableau Excel des urnes (Suivi_Gravures_Medaillons_Urnes) : les lignes dont « Prochaine action » demande
        un appel (📞 1er appel, 📞 Rappeler la famille). Même tableau et même écriture que la page Suivis › Urnes ;
     3) (16/12/2026, besoin n° 2) les tableaux Gravures et Médaillons du même classeur : les lignes arrêtées sur
        l'étape « famille » (« Faite, famille à prévenir », « Posé, famille à appeler »). Une gravure dont la facture
        JS est déjà dans la liste 1) ne fait qu'UNE ligne (la ligne de la liste, qui ferme aussi la gravure) ;
     4) (30/12/2026) le tableau des ouvertures-fermetures (Suivi Keskastel) : « Fermeture » notée = la tombe est refermée, on le dit à la famille
        le jour même, sans attendre la facture. Détail au-dessus de deTombes.
   L'appel ferme l'étape (16/12/2026) : « Appelé ✓ » ici et « 📞 Famille prévenue ✓ » dans Suivis font la MÊME
   écriture (noterExcel ci-dessous + une ligne « Appel » au Journal) : une étape « famille » ne passe jamais à la
   suite sans appel noté.
   « Appelé ✓ » : 1) la ligne passe à « Prévenue » (date, prénom) ; 2) la date du jour va dans « Dernier appel ».
   Dans les deux cas, une ligne « Appel » s'ajoute au Journal du dossier (qui, quand) : c'est le fil du dossier.
   La preuve d'un appel (16/12/2026, 2e passe, choix du directeur à confirmer par l'agence) : urne = « Dernier appel » du
   tableau ; gravure et médaillon = la ligne « Appel » du Journal (« Famille appelée : gravure terminée / médaillon posé »).
   « Clôturé le » reste écrite à la fin, mais n'est plus lue comme preuve : le tri de nuit l'écrit aussi (faux vert).
   Page blanche (l'agence, 15/12) : ce qui date d'avant le 15/12/2026 à 18 h 24 n'est pas dans la liste ; on le retrouve
   derrière « plus anciennes ». Aucun mail ne part, rien n'est supprimé. Les noms ne quittent pas l'espace de l'agence. */
(function(){
 if(window.PFAPPELS) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:";
 var G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var L_FAM=encodeURIComponent("Familles à prévenir"), L_JOU=encodeURIComponent("Journal dossiers");
 var DRIVE="https://graph.microsoft.com/v1.0/me/drive/items/";
 var WB="01JXB5GZ63GBHOM3ZYNJGI26FKQ2CFPJ6H", TB="DossiersUrnes", ETAPES="EtapesUrne";
 /* les 3 tableaux de suivi du classeur (mêmes noms que suivi/) : src → tableau, liste nommée des étapes */
 var XL={urne:{tb:"DossiersUrnes",et:"EtapesUrne"},gravure:{tb:"DossiersGravures",et:"EtapesGravure"},medaillon:{tb:"DossiersMedaillons",et:"EtapesMedaillon"}};
 var FAM=/FAMILLE A (APPELER|PREVENIR)/;                                  // l'étape « famille » (sur le libellé normalisé)      // Suivi_Gravures_Medaillons_Urnes_BURKHARD.xlsx (OneDrive de contact@)
 var SC={lire:["Sites.Read.All"],ecrire:["Sites.ReadWrite.All"],fichiers:["Files.ReadWrite"]};
 var COUPE=Date.parse("2026-12-15T17:24:00Z");                         // page blanche : 15/12/2026 à 18 h 24 (heure de Paris)
 var J0=Date.UTC(1899,11,30);                                          // jour 0 des dates d'Excel
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var serie=function(d){ d=d||new Date(); return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-J0)/86400000); };
 var deSerie=function(n){ var u=new Date(J0+n*86400000); return new Date(u.getUTCFullYear(),u.getUTCMonth(),u.getUTCDate()); };
 var S_COUPE=serie(new Date(2026,11,15));

 /* ---------- ce qu'on dit à la famille, en quelques mots (pas de texte à lire) ---------- */
 var MOTIF={
  "JS":["🪦","La gravure est terminée","gravure terminée"],
  "Keskastel":["🪨","Les travaux au cimetière sont terminés","travaux au cimetière terminés"],
  "Urne":["⚱️","L'urne est disponible : inhumation ou autre choix","urne disponible"],
  "Médaillon":["🖼️","Le médaillon est posé","médaillon posé"],
  "Autre":["📞","Des nouvelles à donner à la famille","nouvelles données"]};

 /* ---------- noms : « Jean DUPONT », « DUPONT Jean M. », « Facture DUPONT »… ---------- */
 var VIDE={FACTURE:1,SUPPRIMER:1,TEST:1};
 var mots=function(s){ return norm(s).split(" ").filter(function(x){ return x&&!VIDE[x]; }); };
 /* les mots en MAJUSCULES sont le NOM, sinon le dernier mot : la règle de toutes les pages */
 function couper(s){
  var w=(window.PFNOM?PFNOM.sansNee(s):S(s)).split(/\s+/).filter(Boolean), N=[], P=[];
  w.forEach(function(x){ var c=mots(x); if(!c.length) return; var maj=x.length>1&&x===x.toUpperCase()&&/[A-ZÀ-Ý]/.test(x); c.forEach(function(m){ (maj?N:P).push(m); }); });
  if(!N.length&&P.length) N=[P.pop()];
  return {p:P,n:N}; }
 /* à l'écran : « DURAND Paul » → « Paul DURAND » (même règle que couper ; le texte reste tel quel s'il n'a pas de NOM en majuscules ou contient « née ») */
 function prenomNom(s){
  var t=S(window.PFNOM?PFNOM.beau(s):s); if(/\sn[ée]e\s/i.test(t)) return t;
  var w=t.replace(/^(monsieur|madame|mademoiselle|mme\.?|mlle\.?|m\.)\s+/i,"").split(/\s+/).filter(Boolean), N=[], P=[];
  w.forEach(function(x){ if(!mots(x).length) return; var maj=x.length>1&&x===x.toUpperCase()&&/[A-ZÀ-Ý]/.test(x); (maj?N:P).push(x); });
  return N.length&&P.length?P.concat(N).join(" "):t; }
 /* même NOM (un humain juge ensuite : la ligne garde le texte d'origine) */
 function memeNom(titre,nom){ var d=couper(nom), t=mots(titre); return d.n.length>0&&d.n.every(function(x){ return t.indexOf(x)>=0; }); }
 /* même NOM et même prénom : assez sûr pour afficher un numéro de téléphone */
 function memePersonne(titre,nom){ var d=couper(nom), t=mots(titre); return memeNom(titre,nom)&&d.p.length>0&&t.indexOf(d.p[0])>=0; }

 /* ---------- Microsoft Graph ---------- */
 async function gx(m,u,t,body,plus){
  var h={Authorization:"Bearer "+t}; if(body) h["Content-Type"]="application/json"; if(plus) Object.keys(plus).forEach(function(k){ h[k]=plus[k]; });
  var r=await fetch(u,{method:m,headers:h,cache:"no-store",body:body?JSON.stringify(body):undefined});
  if(!r.ok){ var e=new Error(r.status+" "+(await r.text()).slice(0,160)); e.status=r.status; throw e; }
  if(r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tout(u,t,plus){ var out=[]; while(u){ var j=await gx("GET",u,t,null,plus); out.push.apply(out,j.value||[]); u=j["@odata.nextLink"]; } return out; }
 var feuille=function(s){ return "worksheets('"+encodeURIComponent(s.replace(/'/g,"''"))+"')"; };
 function adresse(a){ var m=/^(.*)!\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$/.exec(a||""); if(!m) throw new Error("Adresse du tableau illisible");
  return {sh:m[1].replace(/^'|'$/g,"").replace(/''/g,"'"),c1:m[2],r1:+m[3],c2:m[4]}; }
 function colonnes(r){ var h=r.values[0].map(function(x){ return S(x).toLowerCase(); }), c=function(p){ return h.findIndex(function(x){ return x.indexOf(p)===0; }); };
  return {h:h,iD:c("défunt"),iE:c("étape"),iA:c("prochaine action"),iR:c("urne reçue"),iC:c("dernier appel"),iS:c("statut"),iK:c("clôturé le"),
   iDt:h.map(function(x,i){ return /^(commandée le|envoyé)/.test(x)?i:-1; }).filter(function(i){ return i>=0; })}; }
 /* même défunt : mêmes mots, dans n'importe quel ordre (« DUPONT Jean » = « Jean DUPONT ») */
 var cleNom=function(s){ return mots(s).sort().join(" "); };

 /* ---------- 1) la liste « Familles à prévenir » ---------- */
 function deListe(it){
  var f=it.fields||{}, brut=S(f.Title), m=MOTIF[f.Source]||MOTIF.Autre, cree=Date.parse(it.createdDateTime)||0, recu=Date.parse(f.RecuLe)||cree, fait=f.Statut==="Prévenue";
  return {k:"f:"+it.id,src:"liste",id:+it.id,brut:brut,nom:brut.replace(/^facture\s+/i,"").trim()||brut,ico:m[0],motif:m[1],court:m[2],
   depuis:recu?new Date(recu):null,vieux:cree<COUPE,etat:fait?"fait":"todo",faitLe:fait&&f.PrevenueLe?new Date(f.PrevenueLe):null,faitPar:fait?S(f.ParEmail):"",
   dossierId:+f.DossierID||0,aVerifier:f.Statut==="À rapprocher"}; }

 /* ---------- 2) le tableau des urnes ----------
    La colonne « Prochaine action » est une formule du tableau (vérifiée le 15/12/2026) :
      urne reçue, pas encore d'appel            → « 📞 1er appel à la famille »
      dernier appel il y a 15 jours ou plus      → « 📞 Rappeler la famille »   (avant : « ⏳ Attente famille · rappel le … »)
      destination choisie                        → « 📋 Organiser : … »
    À l'étape « Urne récupérée », la formule ne regarde pas la date d'appel : elle dit « 1er appel » tant que la ligne
    n'est pas passée à « Famille à appeler ». Ici, un appel noté après la réception compte donc comme fait, et
    « Appelé ✓ » fait les deux d'un coup (la date + l'étape « Famille à appeler »), comme les 2 boutons de Suivis › Urnes. */
 var lab=function(s){ return norm(S(s).replace(/^[●○\s]+/,"")); };
 function deUrnes(r){
  var c=colonnes(r); if(c.iD<0||c.iA<0||c.iC<0) throw new Error("colonnes du tableau des urnes introuvables");
  var auj=serie(), out=[];
  r.values.slice(1).forEach(function(v,i){
   var nom=S(v[c.iD]); if(!nom) return;
   var tx=(r.text||[])[i+1]||[], act=S(tx[c.iA]), app=typeof v[c.iC]==="number"?v[c.iC]:0, recu=c.iR>=0&&typeof v[c.iR]==="number"?v[c.iR]:0;
   var fini=c.iS>=0&&/termin/i.test(S(tx[c.iS])), demande=act.indexOf("📞")>=0&&!fini, rappel=/rappeler/i.test(act);
   var dejaFait=demande&&!rappel&&app>0&&app>=recu;              // « 1er appel » encore affiché alors que l'appel est noté
   if(dejaFait&&auj-app>=15){ rappel=true; dejaFait=false; }      // …et 15 jours ont passé : c'est un rappel
   if(demande&&!dejaFait&&app!==auj){
    out.push({k:"u:"+i,src:"urne",i:i,brut:nom,nom:nom,etape:c.iE>=0?S(v[c.iE]):"",ico:"⚱️",rappel:rappel,
     motif:rappel?"Urne : la famille n'a pas encore choisi":"L'urne est disponible : inhumation ou autre choix",court:rappel?"urne, rappel":"urne disponible",
     depuis:rappel&&app?deSerie(app):recu?deSerie(recu):null,vieux:!(recu>=S_COUPE||app>=S_COUPE),etat:"todo",delai:/délai 1 an/i.test(act),dossierId:0}); }
   else if(app>=S_COUPE) out.push({k:"u:"+i,src:"urne",i:i,brut:nom,nom:nom,ico:"⚱️",motif:"Urne",court:"urne",etat:"fait",vieux:false,faitLe:deSerie(app),jourSeul:true,faitPar:"",dossierId:0});
  });
  return out; }

 /* ---------- 3) gravures et médaillons arrêtés sur l'étape « famille » ----------
    Page blanche (comme « Ça traîne » d'À faire) : si la ligne a une date (commandée / envoyé), elle doit être du
    15/12/2026 ou après pour aller dans la liste du jour ; sinon elle va dans « plus anciennes ». */
 function deFamille(r,src){
  var c=colonnes(r); if(c.iD<0||c.iE<0) throw new Error("colonnes du tableau "+src+" introuvables");
  var out=[], m=src==="gravure"?MOTIF.JS:MOTIF["Médaillon"];
  r.values.slice(1).forEach(function(v,i){
   var nom=S(v[c.iD]), tx=(r.text||[])[i+1]||[]; if(!nom||!FAM.test(lab(v[c.iE]))) return;
   if(c.iS>=0&&/termin/i.test(S(tx[c.iS]))) return;
   var d=c.iDt.map(function(k){ return v[k]; }).filter(function(x){ return typeof x==="number"&&x>0; }), dm=d.length?Math.max.apply(null,d):0;
   out.push({k:src[0]+":"+i,src:src,i:i,brut:nom,nom:nom,etape:S(v[c.iE]),ico:m[0],motif:m[1],court:m[2],depuis:null,vieux:dm>0&&dm<S_COUPE,etat:"todo",dossierId:0}); });
  return out; }
 /* gravures encore chez JS ou faites : pour fermer la gravure quand la facture JS (liste 1) est appelée */
 function deGravures(r){ var c=colonnes(r), out=[]; if(c.iD<0||c.iE<0) return out;
  r.values.slice(1).forEach(function(v,i){ var nom=S(v[c.iD]), e=lab(v[c.iE]); if(nom&&(/CHEZ JS/.test(e)||FAM.test(e))) out.push({src:"gravure",i:i,brut:nom,nom:nom,etape:S(v[c.iE])}); });
  return out; }

 /* ---------- les preuves d'appel : les lignes « Appel » du Journal ----------
    Une ligne « Famille appelée : gravure terminée » (ou « médaillon posé ») pour ce défunt = l'appel est noté.
    preuve(P,nom,src) → {quand, par} de la plus récente, ou null. P = null : Journal pas lu (on ne dit ni oui ni non). */
 var PREUVE_LIB={gravure:/gravure termin/i,medaillon:/m[ée]daillon pos/i,urne:/urne/i,tombe:/travaux au cimeti/i};
 function preuves(L){ L=(L||[]).map(function(it){ return it.fields||it; }); var mo=function(f,k){ var m=new RegExp("(?:^|;)"+k+"=([^;]+)").exec(S(f.Motif)); return m?m[1]:""; }, A=L.map(function(f){ return mo(f,"annule"); }).filter(Boolean);   /* 23/12 : un appel annulé dans Suivis n'est plus une preuve */
  return L.filter(function(f){ return A.indexOf(mo(f,"geste"))<0; }).filter(function(f){ return f.Etape==="APPEL"&&f.Etat==="Fait"&&f.Quand&&S(f.Title); })
   .map(function(f){ return {cle:cleNom(f.Title),lib:S(f.Libelle),quand:new Date(f.Quand),par:S(f.Par),nom:S(f.Title),tombe:mo(f,"tombe")}; }); }
 function preuve(P,nom,src){ if(!P) return null; var c=cleNom(nom), re=PREUVE_LIB[src]; if(!c||!re) return null;
   return P.filter(function(x){ return x.cle===c&&re.test(x.lib); }).sort(function(a,b){ return b.quand-a.quand; })[0]||null; }
 /* ---------- 4) 30/12/2026 (l'agence, 15/12 : « ne pas appeler : le monument est refermé, vous pouvez aller au cimetière ») : la tombe est refermée ----------
    Le jour où quelqu'un note « Fermeture » (le petit plus du jour, ou Suivis › Keskastel), la famille a sa ligne tout de suite, avant la facture.
    Jamais deux appels : la facture de Keskastel qui arrive ensuite ne refait pas de ligne si la famille le sait déjà, et l'inverse.
    Pas de ligne : un caveau (sa facture demande l'appel, comme avant), une tombe refermée dans la semaine (la famille l'a vue), une fermeture d'avant
    la mise en place (page blanche) ou de plus de 45 jours. Rien n'est écrit dans le tableau : la preuve est la ligne « Appel » du Journal,
    Motif « tombe=<défunt>:<jour de la fermeture> ». */
 var WBK="01JXB5GZ4FSKASSNDHHFHYI33B3HAZW4NM";   // Suivi PF BURKHARD - Keskastel.xlsx (OneDrive de contact@)
 var S_TOMBE=serie(new Date(2026,11,29));
 /* le titre d'une facture (« DUPONT », « DUPONT Jean M. ») parle-t-il de ce défunt ? Son prénom y est, ou bien il n'y a que le NOM et personne d'autre
    ne le porte ici. Dans le doute, non : mieux vaut une ligne en trop qu'une famille oubliée. */
 function celuiLa(titre,nom,autres){ if(cleNom(titre)===cleNom(nom)||memePersonne(titre,nom)) return true; var n=couper(nom).n;
  return memeNom(titre,nom)&&!mots(titre).some(function(x){ return x.length>2&&x!=="MME"&&n.indexOf(x)<0; })
   &&!autres.some(function(y){ return cleNom(y)!==cleNom(nom)&&!memePersonne(y,nom)&&!memePersonne(nom,y)&&memeNom(titre,y); }); }
 var colTombe=function(r){ var h=((r&&r.values||[])[0]||[]).map(function(x){ return S(x).toLowerCase(); }), i=function(x){ return h.indexOf(x); }; return {D:i("défunt"),O:i("ouverture"),F:i("fermeture"),P:i("prestation"),L:i("cimetière")}; };
 var nomsTombes=function(r){ var c=colTombe(r); return c.D<0?[]:r.values.slice(1).map(function(v){ return S(v[c.D]); }).filter(Boolean); };
 function deTombes(r,fam,P){
  var c=colTombe(r), auj=serie(), N=nomsTombes(r), out=[]; if(c.D<0||c.F<0) throw new Error("colonnes du tableau des ouvertures-fermetures introuvables");
  r.values.slice(1).forEach(function(v,i){ var nom=S(v[c.D]), k=cleNom(nom).replace(/ /g,"-"), f=v[c.F], o=v[c.O];
   if(!k||typeof f!=="number"||f<S_TOMBE||f>auj||auj-f>45||/^caveau/i.test(S(v[c.P]))||(typeof o==="number"&&f-o<7)) return;
   if(P.some(function(p){ return serie(p.quand)>=f-60&&(p.tombe.split(":")[0]===k||(p.cle===cleNom(nom)&&PREUVE_LIB.tombe.test(p.lib))); })) return;
   if(fam.some(function(l){ return l.ico===MOTIF.Keskastel[0]&&(l.etat==="todo"?!l.vieux:l.faitLe&&serie(l.faitLe)>=f-60)&&celuiLa(l.nom,nom,N); })) return;
   out.push({k:"t:"+k+":"+f,src:"tombe",i:i,brut:nom,nom:nom,ico:MOTIF.Keskastel[0],motif:"La tombe est refermée",court:MOTIF.Keskastel[2],cimetiere:c.L<0?"":S(v[c.L]),depuis:deSerie(f),vieux:false,etat:"todo",dossierId:0}); });
  return out; }
 /* le tableau, gardé une minute : l'accueil le demande plusieurs fois (« Appels et relances », les mails, le petit plus) */
 var OFL=null, OFT=0;
 function lireTombes(o){ if(OFL&&Date.now()-OFT<6e4) return OFL; OFT=Date.now(); var p=OFL=(async function(){ return GAPI.plage(WBK,"OF",await o.jeton(SC.fichiers)); })(); p.catch(function(){ if(OFL===p) OFL=null; }); return p; }
 var JOU_URL=function(){ return G+L_JOU+"/items?$expand=fields($select=Title,Etape,Libelle,Etat,Par,Quand,Motif)&$filter="+encodeURIComponent("fields/Etape eq 'APPEL'")+"&$top=999"; };
 /* pour la page Suivis : les preuves seules (o.demo : celles des exemples) */
 async function lirePreuves(o){ o=o||{}; if(o.demo) return preuves(DEMO_JOU);
   var t=await o.jeton(SC.lire); return preuves(await tout(JOU_URL(),t,{Prefer:"HonorNonIndexedQueriesWarningMayFailRandomly"})); }

 /* ---------- tout lire ----------
    o.jeton(portées) rend un jeton Microsoft (la page décide si une fenêtre de connexion peut s'ouvrir) ; o.test : seules les lignes « SUPPRIMER ». */
 async function lire(o){
  o=o||{}; if(o.demo) return demo();
  var err={};
  var pFam=(async function(){ var t=await o.jeton(SC.lire); return (await tout(G+L_FAM+"/items?$expand=fields&$top=999",t)).map(deListe); })();
  var lireT=async function(tb){ var t=await o.jeton(SC.fichiers); return gx("GET",DRIVE+WB+"/workbook/tables/"+tb+"/range?$select=address,values,text",t); };
  var pUrn=lireT(TB);
  var pGM=Promise.all([lireT(XL.gravure.tb),lireT(XL.medaillon.tb)]); pGM.catch(function(){});   // rejet lu plus bas ; évite une erreur non rattrapée si on s'arrête avant (16/12)
  var pInf=(async function(){ var t=await o.jeton(SC.lire); return tout(G+"InfoDossier/items?$expand=fields($select=Title,EnvoyePar,DossierID,Famille,FamilleTel)&$top=999",t); })().catch(function(){ return []; });
  var pJou=(async function(){ var t=await o.jeton(SC.lire); return tout(JOU_URL(),t,{Prefer:"HonorNonIndexedQueriesWarningMayFailRandomly"}); })().catch(function(){ return null; });
  var pTom=lireTombes(o).catch(function(e){ err.tombes=String(e&&e.message||e); return null; });   // illisible : aucune ligne « tombe », le reste ne change pas
  var fam=[], urR=null, R=await Promise.allSettled([pFam,pUrn]), pb=function(k){ return String(R[k].reason&&R[k].reason.message||R[k].reason); };
  if(R[0].status==="fulfilled") fam=R[0].value; else{ err.liste=pb(0); err.statut=R[0].reason&&R[0].reason.status; }
  if(R[1].status==="fulfilled") urR=R[1].value; else err.urnes=pb(1);
  if(err.liste&&err.urnes){ var x=new Error(err.liste); x.status=err.statut; throw x; }   // rien de lisible : à la page de proposer la connexion
  var T=null; try{ T=await pGM; }catch(e){ err.gm=String(e&&e.message||e); }
  var jou=await pJou; if(jou===null) err.journal="Journal illisible";
  var r=assembler({fam:fam,urR:urR,gR:T&&T[0],mR:T&&T[1],ofR:await pTom,inf:await pInf,jou:jou||[],err:err,garde:function(n){ return o.test?/SUPPRIMER/i.test(n):!/SUPPRIMER/i.test(n); }});
  r.urnes=urR; r.urnesStatut=R[1].reason?R[1].reason.status||(/_required$/.test(R[1].reason.errorCode||"")?401:0):0; return r; }   // 23/12 : le tableau des urnes, déjà téléchargé, sert aussi à « Urnes à relancer » (lib/mails-familles.js)
 /* la même mise en lignes pour le réel et pour les exemples */
 function assembler(a){
  var err=a.err, fam=a.fam, inf=a.inf, jou=a.jou, P=preuves(jou), urn=[], gm=[], tom=[], ilya=Date.now()-30*864e5;
  /* la famille sait déjà que la tombe est refermée : la facture de Keskastel (60 jours au plus après l'appel) ne la fait pas rappeler */
  var dit=P.filter(function(p){ return p.tombe; }), N=nomsTombes(a.ofR).concat(dit.map(function(p){ return p.nom; }));
  if(dit.length) fam=fam.filter(function(l){ return l.etat!=="todo"||l.ico!==MOTIF.Keskastel[0]||!dit.some(function(p){ return serie(p.quand)>=serie(l.depuis||new Date())-60&&celuiLa(l.nom,p.nom,N); }); });
  if(a.ofR){ try{ tom=deTombes(a.ofR,fam,P); }catch(e){ err.tombes=String(e&&e.message||e); } }
  if(a.urR){ try{ urn=deUrnes(a.urR); }catch(e){ err.urnes=String(e&&e.message||e); } }
  if(a.gR&&a.mR){ try{ var gr=deGravures(a.gR);
   /* une facture JS déjà dans la liste + sa gravure dans le tableau = UNE seule ligne : la ligne de la liste garde la gravure (l.xl).
      Une gravure ou un médaillon dont l'appel est DÉJÀ noté (ligne « Appel » du Journal, ou facture JS « Prévenue » de moins de 30 jours)
      ne refait pas de carte : la famille ne sera pas appelée deux fois. L'étape reste à fermer dans le suivi (Suivis le dit). */
   var dejaAppele=function(g){ var p=preuve(P,g.brut,g.src); if(p&&+p.quand>=ilya) return true;
     return g.src==="gravure"&&fam.some(function(l){ return l.etat==="fait"&&l.ico===MOTIF.JS[0]&&cleNom(l.nom)===cleNom(g.brut)&&l.faitLe&&+l.faitLe>=ilya; }); };
   var gf=deFamille(a.gR,"gravure").filter(function(g){
    var js=fam.filter(function(l){ return l.etat==="todo"&&l.ico===MOTIF.JS[0]&&cleNom(l.nom)===cleNom(g.brut); });
    return !js.length&&!dejaAppele(g); });
   fam.forEach(function(l){ if(l.etat!=="todo"||l.ico!==MOTIF.JS[0]) return; var x=gr.filter(function(g){ return cleNom(g.brut)===cleNom(l.nom); }); if(x.length===1) l.xl=x[0]; });
   gm=gf.concat(deFamille(a.mR,"medaillon").filter(function(g){ return !dejaAppele(g); })); }
   catch(e){ err.gm=String(e&&e.message||e); } }
  /* « Cette semaine » : les appels gravure, médaillon et tombe notés au Journal comptent aussi (une facture JS « Prévenue » le même jour n'est pas comptée deux fois) */
  var jf=[]; P.forEach(function(p){ var src=p.tombe?"tombe":PREUVE_LIB.gravure.test(p.lib)?"gravure":PREUVE_LIB.medaillon.test(p.lib)?"medaillon":""; if(!src||+p.quand<COUPE) return;
    var m=src==="tombe"?MOTIF.Keskastel:src==="gravure"?MOTIF.JS:MOTIF["Médaillon"], j=serie(p.quand);
    if(fam.some(function(l){ return l.etat==="fait"&&cleNom(l.nom)===p.cle&&l.faitLe&&serie(l.faitLe)===j; })) return;
    if(jf.some(function(x){ return cleNom(x.nom)===p.cle&&x.src===src&&serie(x.faitLe)===j; })) return;
    jf.push({k:"j:"+src+":"+p.cle+":"+j,src:src,brut:p.nom,nom:p.nom,ico:m[0],motif:m[1],court:m[2],etat:"fait",vieux:false,faitLe:p.quand,faitPar:p.par,dossierId:0}); });
  var L=fam.concat(urn,gm,tom,jf).filter(function(l){ return l.nom&&a.garde(l.brut); });
  L.forEach(function(l){
   if(a.demo) l.demo=true;
   /* qui a reçu la famille, et son numéro : seulement si le dossier est reconnu sans doute possible */
   var c=inf.filter(function(it){ var f=it.fields||{}; return f.Title&&((l.dossierId&&+f.DossierID===l.dossierId)||memePersonne(l.brut,f.Title)); });
   if(c.length===1){ var f=c[0].fields; l.defunt=S(f.Title); l.recuPar=S(f.EnvoyePar); l.contact=S(f.Famille); l.tel=S(f.FamilleTel); if(!l.dossierId) l.dossierId=+f.DossierID||0; }
   /* urne : le tableau ne garde que la date ; le Journal dit qui a appelé, et à quelle heure */
   if(l.etat==="fait"&&l.src==="urne"){ var j=jou.map(function(it){ return it.fields||it; }).filter(function(f){ return f.Etat==="Fait"&&f.Quand&&(norm(f.Title)===norm(l.defunt||l.nom)||norm(f.Title)===norm(l.brut)); })
     .sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0];
    if(j&&serie(new Date(j.Quand))===serie(l.faitLe)){ l.faitPar=S(j.Par); l.faitLe=new Date(j.Quand); l.jourSeul=false; } }
  });
  return {lignes:L,err:err}; }

 /* ---------- noter l'appel ---------- */
 async function journal(l,o,etat,lib){ var t=await o.jeton(SC.ecrire);
  return gx("POST",G+L_JOU+"/items",t,{fields:{Title:l.defunt||l.nom,DossierID:l.dossierId||0,Etape:"APPEL",Libelle:lib,Etat:etat,Par:o.qui||"Page À appeler",Quand:new Date().toISOString(),Origine:"Appli",...(o.motif?{Motif:o.motif}:{})}}); }
 /* ---------- l'appel noté dans le tableau Excel (urne, gravure, médaillon) : UNE écriture ----------
    On relit juste avant d'écrire : si la ligne a déjà bougé (autre agence), on ne touche à rien.
      urne      : date du jour dans « Dernier appel » ; si la ligne est à « Urne récupérée », elle passe à « Famille à appeler »
                  (sinon le tableau redemande le 1er appel). L'urne reste ensuite à « Famille à appeler » jusqu'à la destination.
      gravure   : « Faite, famille à prévenir » (ou « Chez JS Gravure » quand c'est la facture JS qu'on appelle) → « Terminée »
      médaillon : « Posé, famille à appeler » → « Terminé » (la 5e ligne de la liste du tableau, jamais montrée comme étape)
      gravure et médaillon : « Clôturé le » = la date de l'appel (si elle est vide).
    o.api (facultatif) = la même interface que suivi/ (plage, liste, ecrit, calcul) : la page Suivis passe la sienne
    (ses exemples en ?demo) ; sans o.api, on écrit par Microsoft Graph avec o.jeton. */
 var GAPI={
  plage:function(wb,tb,t){ return gx("GET",DRIVE+wb+"/workbook/tables/"+tb+"/range?$select=address,values,text",t); },
  liste:async function(wb,nom,t){ return ((await gx("GET",DRIVE+wb+"/workbook/names/"+nom+"/range?$select=values",t)).values||[]).map(function(x){ return S(x[0]); }).filter(Boolean); },
  ecrit:function(wb,sh,adr,body,t){ return gx("PATCH",DRIVE+wb+"/workbook/"+feuille(sh)+"/range(address='"+adr+"')",t,body); },
  calcul:function(wb,t){ return gx("POST",DRIVE+wb+"/workbook/application/calculate",t,{calculationType:"Full"}); }};
 async function noterExcel(l,o){
  var X=XL[l.src]; if(!X) return {ok:false,msg:"Tableau inconnu"};
  var api=o.api||GAPI, t=o.api&&o.demo?"":await o.jeton(SC.fichiers);
  var r=await api.plage(WB,X.tb,t), c=colonnes(r), v=r.values.slice(1);
  if(c.iD<0||c.iE<0) return {ok:false,msg:"Colonne « Défunt » ou « Étape » introuvable dans le tableau."};
  var pas=(await api.liste(WB,X.et,t)).filter(function(x){ return x.indexOf("●")===0; });
  var bon=function(k){ return k>=0&&k<v.length&&S(v[k][c.iD])&&norm(v[k][c.iD])===norm(l.brut)&&(!l.etape||lab(v[k][c.iE])===lab(l.etape)); };
  var i=bon(l.i)?l.i:v.findIndex(function(x,k){ return bon(k); });
  if(i<0) return {ok:false,msg:l.nom+" : la ligne a déjà changé dans le tableau. Elle est rechargée."};
  var vals=c.h.map(function(){ return null; }), fmt=c.h.map(function(){ return null; }), e=lab(v[i][c.iE]), k=pas.findIndex(function(x){ return lab(x)===e; }), nv="";
  if(l.src==="urne"){
   if(c.iC<0) return {ok:false,msg:"Colonne « Dernier appel » introuvable dans le tableau des urnes."};
   if(v[i][c.iC]===serie()) return {ok:false,deja:true,msg:l.nom+" : l'appel d'aujourd'hui est déjà noté."};
   vals[c.iC]=serie(); fmt[c.iC]="dd/mm/yyyy";
   if(pas.length>2&&k===1){ nv=pas[2]; vals[c.iE]=nv; } }
  else{
   var ok=k>=0&&(FAM.test(e)||(l.src==="gravure"&&/CHEZ JS/.test(e)));
   if(!ok||k>=pas.length-1) return {ok:false,msg:l.nom+" : la ligne n'est plus à l'étape « famille » dans le tableau. Elle est rechargée."};
   nv=pas[pas.length-1]; vals[c.iE]=nv;
   if(c.iK>=0&&S(v[i][c.iK])===""){ vals[c.iK]=serie(); fmt[c.iK]="dd/mm/yyyy"; } }
  var ad=adresse(r.address), rn=ad.r1+1+i;
  await api.ecrit(WB,ad.sh,ad.c1+rn+":"+ad.c2+rn,{values:[vals],numberFormat:[fmt]},t);
  try{ await api.calcul(WB,t); }catch(x){}
  var avant={}, apres={}; vals.forEach(function(x,j){ if(x!==null){ avant[c.h[j]]=v[i][j]; apres[c.h[j]]=x; } });   /* pour pouvoir revenir en arrière (Suivis) */
  return {ok:true,i:i,nv:nv,c:l.src==="urne"?c.iC:c.iK,avant:avant,apres:apres}; }
 /* 22/12/2026 : le stock d'urnes (lib/urnes-stock.js) lit et écrit le même tableau, avec les mêmes garde-fous que l'appel ci-dessus.
    vals = {début du nom de colonne : valeur} ; "jour" = la date du jour ; « étape » : "fin" = Destination faite, "appeler" = Famille à appeler.
    Une ligne qui a changé, qui est close, ou un nom en double qu'on ne sait pas départager : rien n'est écrit. */
 var urnes={
  lire:async function(o){ return (await (o.api||GAPI).plage(WB,TB,o.demo?"":await o.jeton(SC.fichiers))).values; },
  ecrire:async function(l,vals,o){
   var api=o.api||GAPI, out={}, date={};
   if(o.demo&&!o.api){ var E=exemples().gmu.names.EtapesUrne; Object.keys(vals).forEach(function(p){ out[p]=vals[p]==="jour"?serie():p==="étape"?E[vals[p]==="fin"?3:2]:vals[p]; }); return {ok:true,vals:out}; }
   var t=o.demo?"":await o.jeton(SC.fichiers), r=await api.plage(WB,TB,t), c=colonnes(r), v=r.values.slice(1), pas=(await api.liste(WB,ETAPES,t)).filter(function(x){ return x.indexOf("●")===0; });
   var meme=function(k){ return !!v[k]&&norm(v[k][c.iD])===norm(l.brut); }, M=v.map(function(x,k){ return k; }).filter(meme), i=meme(l.i)?l.i:M.length===1?M[0]:-1;
   if(i<0) return {ok:false,msg:"la ligne a changé dans le tableau, rechargez la page"};
   if(lab(v[i][c.iE])!==lab(l.etape)||(!o.close&&c.iK>=0&&S(v[i][c.iK]))) return {ok:false,msg:"l'étape a déjà changé dans le tableau, rechargez la page"};
   if(pas.length<4) return {ok:false,msg:"liste des étapes introuvable dans le tableau"};
   var ligne=c.h.map(function(){ return null; }), fmt=c.h.map(function(){ return null; }), manque="", avant={}, num={};   /* avant : ce que la case disait, pour pouvoir y revenir (lib/urne-suite.js) ; l'étape en numéro, 0 à 3 */
   Object.keys(vals).forEach(function(p){ var k=c.h.findIndex(function(x){ return x.indexOf(p)===0; }), x=vals[p]; if(k<0){ manque=p; return; } avant[p]=p==="étape"?pas.indexOf(S(v[i][k])):v[i][k];
    if(x==="jour"){ x=serie(); fmt[k]="dd/mm/yyyy"; } else if(p==="étape"){ num[p]=x==="fin"?pas.length-1:typeof x==="number"?x:2; x=pas[num[p]]; } else if(typeof x==="number") fmt[k]="dd/mm/yyyy"; ligne[k]=x; out[p]=o.close&&p in num?num[p]:x; });
   if(manque) return {ok:false,msg:"colonne « "+manque+" » introuvable dans le tableau"};
   var ad=adresse(r.address), rn=ad.r1+1+i;
   await api.ecrit(WB,ad.sh,ad.c1+rn+":"+ad.c2+rn,fmt.some(Boolean)?{values:[ligne],numberFormat:[fmt]}:{values:[ligne]},t); try{ await api.calcul(WB,t); }catch(x){}
   return {ok:true,vals:out,avant:avant,i:i}; }};
 /* 23/12/2026 : « Le petit plus du jour » (lib/petit-plus.js) lit les gravures, les médaillons et les ouvertures-fermetures, et note 2 gestes
    avec les mêmes garde-fous que Suivis : médaillon « Reçu, à poser » → l'étape d'après ; tombe → « Fermeture » = la date du jour.
    Une ligne qui a bougé, ou un nom en double qu'on ne sait pas départager : rien n'est écrit. */
 var suivis={
  lire:async function(o){ if(o.demo){ var X=exemples(); return {gravures:X.gmu.DossiersGravures,medaillons:X.gmu.DossiersMedaillons,tombes:demoOF()}; }
   var t=await o.jeton(SC.fichiers), R=await Promise.all([GAPI.plage(WB,"DossiersGravures",t),GAPI.plage(WB,"DossiersMedaillons",t),lireTombes(o)]);
   return {gravures:R[0],medaillons:R[1],tombes:R[2]}; },
  noter:async function(l,o){ if(o.demo){ if(l.src==="tombe") demoFermer(l); return {ok:true}; }
   var tombe=l.src==="tombe", wb=tombe?WBK:WB, api=o.api||GAPI, t=await o.jeton(SC.fichiers), r=await api.plage(wb,tombe?"OF":"DossiersMedaillons",t), c=colonnes(r), v=r.values.slice(1), iF=c.h.indexOf("fermeture");
   if(c.iD<0||(tombe?iF:c.iE)<0) return {ok:false,msg:"colonne introuvable dans le tableau"};
   var bon=function(k){ return !!v[k]&&S(v[k][c.iD])&&norm(v[k][c.iD])===norm(l.brut)&&(tombe?S(v[k][iF])==="":lab(v[k][c.iE])===lab(l.etape)); }, M=v.map(function(x,k){ return k; }).filter(bon), i=bon(l.i)?l.i:M.length===1?M[0]:-1;
   if(i<0) return {ok:false,msg:"la ligne a déjà changé dans le tableau"};
   var vals=c.h.map(function(){ return null; }), fmt=c.h.map(function(){ return null; });
   if(tombe){ vals[iF]=serie(); fmt[iF]="dd/mm/yyyy"; }
   else{ var pas=(await api.liste(wb,XL.medaillon.et,t)).filter(function(x){ return x.indexOf("●")===0; }), k=pas.findIndex(function(x){ return lab(x)===lab(l.etape); });
    if(k<0||!pas[k+1]||!FAM.test(lab(pas[k+1]))) return {ok:false,msg:"étape suivante introuvable dans le tableau"}; vals[c.iE]=pas[k+1]; }
   var ad=adresse(r.address), rn=ad.r1+1+i;
   await api.ecrit(wb,ad.sh,ad.c1+rn+":"+ad.c2+rn,tombe?{values:[vals],numberFormat:[fmt]}:{values:[vals]},t); if(tombe) OFL=null; try{ await api.calcul(wb,t); }catch(x){}
   return {ok:true,i:i}; }};
 /* exemples : un appel noté sur une page (Suivis, À faire) reste noté sur les autres pendant la visite (mémoire de l'onglet) */
 var DKA="pfb_demo_appeles";
 function demoNoter(l,qui){ try{ var A=JSON.parse(sessionStorage.getItem(DKA)||"[]"); A.push({src:l.src,nom:norm(l.defunt||l.nom),qui:qui||"",t:Date.now()}); sessionStorage.setItem(DKA,JSON.stringify(A)); }catch(e){} }
 function demoOublier(l){ try{ var n=norm(l.defunt||l.nom), A=JSON.parse(sessionStorage.getItem(DKA)||"[]").filter(function(a){ return !(a.src===l.src&&a.nom===n); }); sessionStorage.setItem(DKA,JSON.stringify(A)); }catch(e){} }
 /* la tombe refermée en exemples (le petit plus, ou Suivis) : retenue pendant la visite, elle aussi */
 var DKT="pfb_demo_tombes", demoFermee=function(n){ try{ return JSON.parse(sessionStorage.getItem(DKT)||"[]").indexOf(cleNom(n))>=0; }catch(e){ return false; } };
 function demoFermer(l){ try{ var A=JSON.parse(sessionStorage.getItem(DKT)||"[]"); A.push(cleNom(l.brut)); sessionStorage.setItem(DKT,JSON.stringify(A)); }catch(e){} DEMO=null; }
 function demoOF(){ try{ var s=JSON.parse(sessionStorage.getItem("pfb_demo_suivis")||"null"), t=s&&s[WBK]&&s[WBK].OF; if(t&&t.values&&!JSON.parse(sessionStorage.getItem(DKT)||"[]").length) return t; }catch(e){} return exemples().kes.OF; }
 /* « Appelé ✓ » (À faire, À appeler) et « 📞 Famille prévenue ✓ » (Suivis) : la même fonction */
 /* 21/12/2026 : o.lib (facultatif) remplace le libellé du Journal, ex. « Famille prévenue par mail : gravure terminée »
    (lib/mails-familles.js) : le mail ferme l'étape comme un appel, la preuve reste lisible (PREUVE_LIB). */
 async function appele(l,o){
  o=o||{}; if(o.demo&&!o.api) return demoAppele(l,o);
  var x={}, suite="";
  if(l.src==="liste"){
   var t=await o.jeton(SC.ecrire), u=G+L_FAM+"/items/"+l.id, a=await gx("GET",u+"?$expand=fields($select=Title,Statut)",t), f=a.fields||{};
   if(S(f.Title)!==l.brut) return {ok:false,msg:"La liste a changé entre-temps. Elle est rechargée."};
   if(f.Statut==="Prévenue") return {ok:false,deja:true,msg:l.nom+" : l'appel est déjà noté (par quelqu'un d'autre)."};
   await gx("PATCH",u+"/fields",t,{Statut:"Prévenue",PrevenueLe:new Date().toISOString(),ParEmail:o.qui||""});
   /* la facture JS : la gravure du tableau se ferme avec le même geste ; si elle ne se ferme pas (ou n'est pas retrouvée), on le dit
      (drapeau gravureOuverte : jamais de vert) */
   if(l.ico===MOTIF.JS[0]){ if(!l.xl) suite=" · gravure non retrouvée dans le suivi : à vérifier";
    else{ try{ var g=await noterExcel(l.xl,o); if(!g.ok) suite=" · gravure à fermer dans le suivi"; }catch(e){ suite=" · gravure à fermer dans le suivi"; } } } }
  else if(l.src==="tombe"){   /* rien à fermer dans le tableau (il l'est déjà) : le Journal est la seule preuve, une panne se dit */
   await journal(l,Object.assign({},o,{motif:"tombe="+l.k.slice(2)+(o.motif?";"+o.motif:"")}),"Fait",o.lib||"Famille appelée : "+l.court); return {ok:true,fil:true,msg:l.nom+" : appel noté"}; }
  else{ x=await noterExcel(l,o); if(!x.ok) return x; }
  var fil=true;
  if(o.demo){ DEMO_JOU.push({Title:l.defunt||l.nom,Etape:"APPEL",Libelle:o.lib||"Famille appelée : "+l.court,Etat:"Fait",Par:o.qui||"",Quand:new Date().toISOString(),Motif:o.motif||""}); demoNoter(l,o.qui); }
  else{ try{ await journal(l,o,"Fait",o.lib||"Famille appelée : "+l.court); }catch(e){ fil=false; } }
  return {ok:true,fil:fil,msg:l.nom+" : appel noté"+suite,gravureOuverte:!!suite,i:x.i,nv:x.nv,c:x.c,urne:l.src==="urne",avant:x.avant,apres:x.apres}; }
 /* 23/12/2026 : l'appel noté par erreur dans Suivis (« Annuler ») : la ligne du Journal reste, elle ne compte plus (preuves) */
 async function oublier(l,o,geste){ if(o.demo){ DEMO_JOU.push({Title:l.nom,Etape:"APPEL",Etat:"Annulé",Motif:"annule="+geste}); return demoOublier(l); }
  await journal(l,{jeton:o.jeton,qui:o.qui,motif:"annule="+geste},"Annulé","Annulé : famille appelée, "+l.court); }
 /* « Remettre à appeler » : seulement pour la liste (dans le tableau des urnes, une date se corrige dans le tableau) */
 async function remettre(l,o){
  o=o||{}; if(o.demo){ var d=DEMO.find(function(x){ return x.k===l.k; }); if(d){ d.etat="todo"; d.faitLe=null; d.faitPar=""; } demoOublier(l); return {ok:true,fil:true,msg:l.nom+" : remis à appeler"}; }
  if(l.src!=="liste") return {ok:false,msg:"Pour une urne, la date se corrige dans le tableau (Suivis › Urnes)."};
  var t=await o.jeton(SC.ecrire), u=G+L_FAM+"/items/"+l.id, a=await gx("GET",u+"?$expand=fields($select=Title,Statut)",t), f=a.fields||{};
  if(S(f.Title)!==l.brut) return {ok:false,msg:"La liste a changé entre-temps. Elle est rechargée."};
  if(f.Statut!=="Prévenue") return {ok:false,deja:true,msg:l.nom+" : la ligne est déjà à appeler."};
  await gx("PATCH",u+"/fields",t,{Statut:"À prévenir",PrevenueLe:null,ParEmail:null});
  var fil=true; try{ await journal(l,o,"Annulé","Appel remis à faire : "+l.court); }catch(e){ fil=false; }
  return {ok:true,fil:fil,msg:l.nom+" : remis à appeler"}; }

 /* ---------- exemples inventés (?demo) : rien n'est lu ni écrit ----------
    UN SEUL JEU D'EXEMPLES pour toute l'application (16/12/2026, 2e passe) : l'accueil, la page du défunt, Suivis, À faire,
    À appeler racontent la même histoire. Les tableaux ci-dessous sont ceux de Suivis (?demo) ; la page du défunt et
    À faire les lisent aussi. Tous les noms sont inventés.
      Paul DURAND    : décès aujourd'hui, rien d'autre.            Jean DUPONT  : inhumation dans 2 jours.
      Marie MARTIN   : crémation dans 3 jours, urne inhumée à J+10. Jeanne EXEMPLE : nouveau de Forbach (crémation le 18/12).
      Rose DÉMO      : crémation il y a 3 jours ; urne « Urne récupérée » → 📞 1er appel (carte À faire).
      Lucie EXEMPLE  : crémation hier ; urne « Crémation faite ».
      Henri LAMBERT  : crémation hier ; urne « Crémation faite » (À faire : « Urnes à relancer », avec Lucie et Rose).
      Louis EXEMPLE  : inhumation il y a 45 jours ; gravure « Faite, famille à prévenir » + facture JS reçue = UNE carte ; médaillon « Ébauche ».
      Anne EXEMPLE   : inhumation il y a 50 jours ; médaillon « Posé, famille à appeler » (carte) ; gravure terminée, appel noté au Journal (vert) ;
                       ouverture-fermeture en retard chez Keskastel (« Ça traîne »).
      Henri EXEMPLE  : crémation il y a 60 jours ; urne « Famille à appeler », dernier appel il y a 16 jours (rappel ; « plus anciennes » tant que cet appel est d'avant le 15/12) ;
                       gravure chez JS depuis 40 jours (« Ça traîne ») ; médaillon « Reçu, à poser ».
      Odile EXEMPLE  : crémation il y a 40 jours ; urne « Famille à appeler », appel noté il y a 6 jours, columbarium choisi ;
                       médaillon « Terminé » hier SANS ligne d'appel au Journal → gris « appel non noté », jamais vert.
      Marc EXEMPLE   : crémation il y a 90 jours ; urne « Destination faite », appel noté (vert) ; gravure « Bon à envoyer » ; médaillon « Commandé chez DT » ;
                       travaux au cimetière terminés, famille appelée avant-hier.
      Émile EXEMPLE  : inhumation il y a 80 jours ; facture JS d'avant le 15/12 (« plus anciennes »). */
 var p2=function(n){ return String(n).padStart(2,"0"); };
 var jj=function(n){ var d=new Date(); d.setDate(d.getDate()-n); return [serie(d),p2(d.getDate())+"/"+p2(d.getMonth()+1)+"/"+d.getFullYear()]; };
 function exemples(){
  var tab=function(adr,h,rows){ return {address:adr,values:[h].concat(rows.map(function(r){ return r.map(function(c){ return Array.isArray(c)?c[0]:c; }); })),text:[h].concat(rows.map(function(r){ return r.map(function(c){ return Array.isArray(c)?c[1]:String(c); }); }))}; };
  var EU=["●○○○  Crémation faite","●●○○  Urne récupérée","●●●○  Famille à appeler","●●●●  Destination faite"];
  var EG=["●○○○  Bon à envoyer à JS","●●○○  Chez JS Gravure","●●●○  Faite, famille à prévenir","●●●●  Terminée"];
  var EM=["●○○○○  Ébauche à valider","●●○○○  Commandé chez DT","●●●○○  Reçu, à poser","●●●●○  Posé, famille à appeler","●●●●●  Terminé"];
  var EK=["●○○○○○  À contacter","●●○○○○  Famille contactée","●●●○○○  Devis envoyé","●●●●○○  Devis signé, à poser","●●●●●○  Posé, à encaisser","●●●●●●  Terminé (payé)","✖  Refusé","✖  Vendu ailleurs","✖  Pas de monument prévu","⏸  En pause"];
  var u=function(n,e,a,rec,app,dest,st,cl,ou,cr){ return [n,e,a,rec,app,"",dest,"",st,cl,"",1,ou,"",cr,"",""]; };
  var g=function(n,ch,e,a,co,ci,ob,st,cl){ return [n,ch,e,a,co,ci,ob,st,cl,"",3]; };
  var af=demoFermee("Anne EXEMPLE");
  var k=function(n,ch,e,a,dc,po,rq,st){ return [n,ch,e,a,dc,"",po,"",rq,jj(150),1,st,1,2026,0,"",""]; };
  return {
   gmu:{names:{EtapesUrne:EU,EtapesGravure:EG,EtapesMedaillon:EM},
    DossiersUrnes:tab("'⚱️ Urnes'!A3:Q15",["Défunt","Étape","Prochaine action","Urne reçue le","Dernier appel","Échéance 1 an","Destination","Observation","Statut","Clôturé le","Priorité","n","Où est l'urne","Urne","Crématorium","Prévu en plus","Payée"],[
      u("Lucie EXEMPLE",EU[0],"🚗 Récupérer l'urne au crématorium",jj(2),"","","🔴 À faire","","🔥 Crématorium","Sarrebruck"),
      u("Rose DÉMO",EU[1],"📞 1er appel à la famille",jj(1),"","","🔴 À faire","","🏠 Agence","Sarrebruck"),
      u("Henri EXEMPLE",EU[2],"📞 Rappeler la famille (dernier appel il y a 16 j)",jj(58),jj(16),"","🔴 À faire","","🏠 Agence","Saint-Avold"),
      u("Odile EXEMPLE",EU[2],"📋 Organiser : columbarium de Forbach",jj(38),jj(6),"Columbarium Forbach","🔴 À faire","","🏠 Agence","Saint-Avold"),
      u("Marc EXEMPLE",EU[3],"",jj(88),jj(80),"Inhumation · Forbach","🟢 Terminé",jj(75),"","Saint-Avold"),
      u("Simone EXEMPLE",EU[2],"📥 Noter la date de réception","","","","🔴 À faire","","",""),      // 22/12 : 4 urnes du stock ancien, rien de noté (lib/urnes-stock.js)
      u("Roger EXEMPLE",EU[2],"📥 Noter la date de réception","","","","🔴 À faire","","",""),
      u("Yvette EXEMPLE",EU[2],"📥 Noter la date de réception","","","","🔴 À faire","","",""),
      u("Gilbert EXEMPLE",EU[2],"📥 Noter la date de réception","","","","🔴 À faire","","",""),
      u("Henri LAMBERT",EU[0],"🚗 Récupérer l'urne au crématorium",jj(1),"","","🔴 À faire","","🔥 Crématorium","Sarrebruck"),   // 23/12 : la crémation d'hier de « À faire aujourd'hui », la même famille dans Suivis
      u("⚠️ SUPPRIMER - TEST – Essai URNE",EU[0],"⏳ Urne à récupérer au crématorium","","","","🟠 En attente","","",""),
      u("","","","","","","","","","")]),
    DossiersGravures:tab("'🪦 Gravures'!A3:K9",["Défunt","Chargé","Étape","Prochaine action","Commandée le","Cimetière","Observation","Statut","Clôturé le","Priorité","n"],[
      g("Marc EXEMPLE","Alix",EG[0],"📨 Envoyer le bon à JS Gravure","","Forbach","","🔴 À faire",""),
      g("Henri EXEMPLE","M. Modèle",EG[1],"📞 Relancer JS Gravure (commandée il y a 40 j)",jj(40),"Saint-Avold","","🔴 À faire",""),
      g("Louis EXEMPLE","Alix",EG[2],"📞 Prévenir la famille",jj(30),"Behren-lès-Forbach","","🔴 À faire",""),
      g("Anne EXEMPLE","Sacha",EG[3],"",jj(48),"Morsbach","","🟢 Terminé",jj(20)),
      g("","","","","","","","","")]),
    DossiersMedaillons:tab("'🖼️ Médaillons'!A3:K9",["Défunt","Chargé","Étape","Prochaine action","Envoyé / commandé le","Cimetière","Observation","Statut","Clôturé le","Priorité","n"],[
      g("Louis EXEMPLE","Sacha",EM[0],"📷 Envoyer la photo à DT et noter la date","","Behren-lès-Forbach","","🔴 À faire",""),
      g("Marc EXEMPLE","Alix",EM[1],"⏳ Commandé chez DT",jj(8),"Forbach","","🟠 En attente",""),
      g("Henri EXEMPLE","Alix",EM[2],"🔨 Poser le médaillon",jj(25),"Saint-Avold","","🔴 À faire",""),
      g("Anne EXEMPLE","Sacha",EM[3],"📞 Appeler la famille","","Morsbach","","🔴 À faire",""),
      g("Odile EXEMPLE","Alix",EM[4],"",jj(30),"Columbarium Forbach","","🟢 Terminé",jj(1)),
      g("","","","","","","","","")]),
    DossiersArchives:tab("Archives!A3:H7",["Type","Défunt","Cimetière / Lieu","Chargé","Détail","Observation","Clôturé le","Archivé le"],[
      ["Gravure","Henri ARCHIVE","Forbach","Alix","●●●●  Terminée","",jj(40),jj(30)],
      ["Urne","Lucie ARCHIVE","Columbarium Behren","","●●●●  Destination faite","",jj(70),jj(60)],
      ["Médaillon","Henri ARCHIVE","Forbach","Sacha","●●●●●  Terminé","",jj(55),jj(50)],
      ["Urne","Émile ARCHIVE","Dispersion","","●●●●  Destination faite","",jj(120),jj(100)]])},
   kes:{names:{ChoixEtapeMonument:EK},
    OF:tab("'🪨 Ouvertures-fermetures'!A3:O7",["Défunt","Cimetière","Prestation","Ouverture","Objectif (+6 sem.)","Fermeture","Délai (j)","Où en est-on ?","Nouvelle concession","Remarques","Suivi","Année","Rang","Rang conc.","Mois"],[
      ["Anne EXEMPLE","Morsbach","Ouverture-fermeture tombe",jj(50),jj(8),af?jj(0):"",50,af?"🟢 Fermé":"🔴 En retard de 8 j · relancer Keskastel","","",af?"🟢 Terminé":"🔴 À faire",2026,1,"",10],
      ["Louis EXEMPLE","Behren-lès-Forbach","Caveau 2 places",jj(46),jj(4),jj(44),2,"🟢 Fermé","Oui","","🟢 Terminé",2026,2,1,11],
      ["Marc EXEMPLE","Forbach","Ouverture-fermeture tombe",jj(76),jj(34),jj(2),74,"🟢 Fermé","","","🟢 Terminé",2026,3,"",9],
      ["","","","","","","","","","","","","","",""]]),
    Monuments:tab("'🗿 Monuments'!A3:Q8",["Défunt","Chargé","Étape","Prochaine action","Dernier contact","Relance le","Posé le","Raison (refus, ailleurs)","Remarques","Concession le","k","Suivi","Rang","Année conc.","Vendu","Clôturé le","Devis demandé"],[
      k("Lucie EXEMPLE","Alix",EK[0],"🟠  Pas de démarche avant le 15/03 (3 mois après les obsèques)","","","","🟠 En attente"),
      k("Henri EXEMPLE","Sacha",EK[2],"🟠  Attendre la réponse de la famille",jj(10),"","","🟠 En attente"),
      k("Marc EXEMPLE","Alix",EK[3],"🟠  Faire poser par Keskastel",jj(30),"","","🟠 En attente"),
      k("Odile EXEMPLE","",EK[9],"🟠  En pause (voir Remarques)","","","La famille rappelle au printemps","🟠 En attente"),
      k("","","","","","","","")]),
    MonumentsAutres:tab("'🗿 Monuments'!A19:O21",["Défunt","Chargé","Étape","Prochaine action","Dernier contact","Relance le","Posé le","Raison (refus, ailleurs)","Remarques","Concession le ","k ","Suivi ","Rang ","Année conc.","Vendu"],[
      ["Émile EXEMPLE","",EK[4],"🔴  Encaisser le monument","","",jj(20),"","Monument sur tombe existante","",5,"🔴 À faire","",2026,1],
      ["","","","","","","","","","","","","","",""]]),
    Archives:tab("'🗄️ Archives'!A3:K5",["Type","Défunt","Cimetière","Prestation","Ouverture","Fermeture","Nouvelle concession","Remarques","Année","Rang conc.","Délai (j)"],[
      ["Travaux","Henri ARCHIVE","Forbach","Caveau 2 places",jj(120),jj(95),"Oui","",2026,1,25],
      ["Travaux","Lucie ARCHIVE","Behren-lès-Forbach","Ouverture-fermeture tombe",jj(160),jj(140),"","",2026,"",20]]),
    MonumentsArchives:tab("'🗿 Monuments archivés'!A3:N4",["Défunt","Chargé","Étape","Dernier contact","Posé le","Raison","Remarques","Concession le","k","Suivi","Année conc.","Vendu","Clôturé le","Archivé le"],[
      ["Henri ARCHIVE","","●●●●●●  Terminé (payé)","",jj(100),"","",jj(300),6,"🟢 Terminé",2026,1,jj(80),jj(70)]])}}; }
 var jour=function(n,h){ var d=new Date(); d.setDate(d.getDate()-n); d.setHours(h||0,h?12:0,0,0); return d.toISOString(); };
 /* le Journal des exemples : les appels déjà notés (Anne : gravure ; Odile, Marc : urne ; Marc : travaux). Un appel noté en ?demo s'y ajoute. */
 var DEMO_JOU=[
  {Title:"Anne EXEMPLE",Etape:"APPEL",Libelle:"Famille appelée : gravure terminée",Etat:"Fait",Par:"Alix",Quand:jour(20,10)},
  {Title:"Marc EXEMPLE",Etape:"APPEL",Libelle:"Famille appelée : urne disponible",Etat:"Fait",Par:"M. Modèle",Quand:jour(80,11)},
  {Title:"Odile EXEMPLE",Etape:"APPEL",Libelle:"Famille appelée : urne, rappel",Etat:"Fait",Par:"Rose",Quand:jour(6,15)},
  {Title:"EXEMPLE Marc",Etape:"APPEL",Libelle:"Famille appelée : travaux au cimetière terminés",Etat:"Fait",Par:"Rose",Quand:jour(2,10)}];
 var DEMO=null;
 function demo(){
  if(!DEMO){ var X=exemples().gmu, it=function(id,titre,src,recu,fait,par,doss){ return {id:String(id),createdDateTime:jour(recu),fields:{Title:titre,Source:src,RecuLe:jour(recu),Statut:fait!=null?"Prévenue":"À prévenir",PrevenueLe:fait!=null?jour(fait,10):null,ParEmail:par||"",DossierID:doss||0}}; };
   var liste=[it(1,"EXEMPLE Louis","JS",1,null,"",0),                     // la facture JS de Louis : UNE carte avec sa gravure du tableau
     it(2,"EXEMPLE Marc","Keskastel",3,2,"Rose",0),
     it(3,"EXEMPLE Anne","JS",21,20,"Alix",0),
     it(4,"EXEMPLE Émile","JS",40,null,"",0)];
   var inf=[{fields:{Title:"Louis EXEMPLE",EnvoyePar:"Alix",DossierID:0,Famille:"Mme Claire EXEMPLE",FamilleTel:"06 00 00 00 01"}},
     {fields:{Title:"Rose DÉMO",EnvoyePar:"Alix",DossierID:4,Famille:"M. Luc DÉMO",FamilleTel:"06 00 00 00 04"}},
     {fields:{Title:"Anne EXEMPLE",EnvoyePar:"M. Modèle",DossierID:0,Famille:"M. Paul EXEMPLE",FamilleTel:"06 00 00 00 05"}}];
   var fam=liste.map(deListe); fam.forEach(function(l){ if(/EMILE/.test(norm(l.brut))) l.vieux=true; else l.vieux=false; });   // la page blanche, sur des dates d'exemple qui bougent
   DEMO=assembler({fam:fam,urR:X.DossiersUrnes,gR:X.DossiersGravures,mR:X.DossiersMedaillons,ofR:demoOF(),inf:inf,jou:DEMO_JOU,err:{},demo:true,garde:function(n){ return !/SUPPRIMER/i.test(n); }}).lignes; }
  try{ JSON.parse(sessionStorage.getItem(DKA)||"[]").forEach(function(a){ DEMO.forEach(function(x){ if(x.src===a.src&&norm(x.defunt||x.nom)===a.nom&&x.etat!=="fait"){ x.etat="fait"; x.faitLe=new Date(a.t); x.faitPar=a.qui; } }); }); }catch(e){}
  return {lignes:DEMO.map(function(x){ return Object.assign({},x); }),err:{}}; }
 function demoAppele(l,o){ var d=(DEMO||[]).find(function(x){ return x.k===l.k; }); if(!d) return {ok:false,msg:"Ligne introuvable."};
  if(d.etat==="fait") return {ok:false,deja:true,msg:l.nom+" : l'appel est déjà noté."};
  d.etat="fait"; d.faitLe=new Date(); d.faitPar=o.qui||""; demoNoter(l,o.qui);
  DEMO_JOU.push({Title:l.defunt||l.nom,Etape:"APPEL",Libelle:o.lib||"Famille appelée : "+l.court,Etat:"Fait",Par:o.qui||"",Quand:new Date().toISOString()});
  return {ok:true,fil:true,msg:l.nom+" : appel noté"}; }

 /* ---------- petits textes communs aux pages ---------- */
 var pad=function(n){ return String(n).padStart(2,"0"); }, JOURS=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
 var jjmm=function(d){ return pad(d.getDate())+"/"+pad(d.getMonth()+1); };
 function depuisTxt(l){ if(!l.depuis) return "";
  var n=serie()-serie(l.depuis);
  if(l.rappel) return "dernier appel le "+jjmm(l.depuis);
  return n<=0?"depuis aujourd'hui":n===1?"depuis hier":n<15?"depuis "+n+" jours":"depuis le "+jjmm(l.depuis); }
 function faitTxt(l){ if(!l.faitLe) return "";
  var d=l.faitLe, n=serie()-serie(d), j=n===0?"aujourd'hui":n===1?"hier":JOURS[d.getDay()]+" "+jjmm(d);
  return j+(l.jourSeul?"":" à "+d.getHours()+" h "+pad(d.getMinutes())); }
 /* les lignes à appeler, les plus anciennes d'abord (elles attendent depuis plus longtemps) */
 function aFaire(L,vieux){ return L.filter(function(l){ return l.etat==="todo"&&!!l.vieux===!!vieux; }).sort(function(a,b){ return (a.depuis?+a.depuis:9e15)-(b.depuis?+b.depuis:9e15); }); }
 /* les appels notés depuis le 15/12, sur les 30 derniers jours, les plus récents d'abord */
 function faits(L){ var mini=Date.now()-30*864e5; return L.filter(function(l){ return l.etat==="fait"&&l.faitLe&&+l.faitLe>=mini&&(l.src==="urne"||l.demo||+l.faitLe>=COUPE); }).sort(function(a,b){ return b.faitLe-a.faitLe; }); }

 window.PFAPPELS={SC:SC,urnes:urnes,suivis:suivis,lire:lire,appele:appele,oublier:oublier,preuves:lirePreuves,preuve:preuve,exemples:exemples,demoJournal:function(){ return DEMO_JOU; },demoTombes:function(){ return demo().lignes.filter(function(l){ return l.src==="tombe"&&l.etat==="todo"; }); },S_COUPE:S_COUPE,remettre:remettre,aFaire:aFaire,faits:faits,memeNom:memeNom,prenomNom:prenomNom,couper:couper,depuisTxt:depuisTxt,faitTxt:faitTxt,serie:serie};
})();
