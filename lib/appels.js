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
        JS est déjà dans la liste 1) ne fait qu'UNE ligne (la ligne de la liste, qui ferme aussi la gravure).
   L'appel ferme l'étape (16/12/2026) : « Appelé ✓ » ici et « 📞 Famille prévenue ✓ » dans Suivis font la MÊME
   écriture (noterExcel ci-dessous + une ligne « Appel » au Journal) : une étape « famille » ne passe jamais à la
   suite sans appel noté.
   « Appelé ✓ » : 1) la ligne passe à « Prévenue » (date, prénom) ; 2) la date du jour va dans « Dernier appel ».
   Dans les deux cas, une ligne « Appel » s'ajoute au Journal du dossier (qui, quand) : c'est le fil du dossier.
   Page blanche (Nathan, 15/12) : ce qui date d'avant le 15/12/2026 à 18 h 24 n'est pas dans la liste ; on le retrouve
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
  var w=S(s).replace(/^(monsieur|madame|mademoiselle|mme\.?|mlle\.?|m\.)\s+/i,"").replace(/\s+n[ée]e\s+\S.*$/i,"").split(/\s+/).filter(Boolean), N=[], P=[];
  w.forEach(function(x){ var c=mots(x); if(!c.length) return; var maj=x.length>1&&x===x.toUpperCase()&&/[A-ZÀ-Ý]/.test(x); c.forEach(function(m){ (maj?N:P).push(m); }); });
  if(!N.length&&P.length) N=[P.pop()];
  return {p:P,n:N}; }
 /* à l'écran : « DURAND Paul » → « Paul DURAND » (même règle que couper ; le texte reste tel quel s'il n'a pas de NOM en majuscules ou contient « née ») */
 function prenomNom(s){
  var t=S(s); if(/\sn[ée]e\s/i.test(t)) return t;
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

 /* ---------- tout lire ----------
    o.jeton(portées) rend un jeton Microsoft (la page décide si une fenêtre de connexion peut s'ouvrir) ; o.test : seules les lignes « SUPPRIMER ». */
 async function lire(o){
  o=o||{}; if(o.demo) return demo();
  var garde=function(n){ return o.test?/SUPPRIMER/i.test(n):!/SUPPRIMER/i.test(n); }, err={}, L=[];
  var pFam=(async function(){ var t=await o.jeton(SC.lire); return (await tout(G+L_FAM+"/items?$expand=fields&$top=999",t)).map(deListe); })();
  var pUrn=(async function(){ var t=await o.jeton(SC.fichiers); return deUrnes(await gx("GET",DRIVE+WB+"/workbook/tables/"+TB+"/range?$select=address,values,text",t)); })();
  var lireT=async function(tb){ var t=await o.jeton(SC.fichiers); return gx("GET",DRIVE+WB+"/workbook/tables/"+tb+"/range?$select=address,values,text",t); };
  var pGM=Promise.all([lireT(XL.gravure.tb),lireT(XL.medaillon.tb)]);
  var pInf=(async function(){ var t=await o.jeton(SC.lire); return tout(G+"InfoDossier/items?$expand=fields($select=Title,EnvoyePar,DossierID,Famille,FamilleTel)&$top=999",t); })().catch(function(){ return []; });
  var pJou=(async function(){ var t=await o.jeton(SC.lire); return tout(G+L_JOU+"/items?$expand=fields($select=Title,Etape,Etat,Par,Quand)&$filter="+encodeURIComponent("fields/Etape eq 'APPEL'")+"&$top=999",t,{Prefer:"HonorNonIndexedQueriesWarningMayFailRandomly"}); })().catch(function(){ return []; });
  var fam=[], urn=[], R=await Promise.allSettled([pFam,pUrn]), pb=function(k){ return String(R[k].reason&&R[k].reason.message||R[k].reason); };
  if(R[0].status==="fulfilled") fam=R[0].value; else{ err.liste=pb(0); err.statut=R[0].reason&&R[0].reason.status; }
  if(R[1].status==="fulfilled") urn=R[1].value; else err.urnes=pb(1);
  if(err.liste&&err.urnes){ var x=new Error(err.liste); x.status=err.statut; throw x; }   // rien de lisible : à la page de proposer la connexion
  var inf=await pInf, jou=await pJou, gm=[];
  try{ var T=await pGM, gr=deGravures(T[0]);
   /* une facture JS déjà dans la liste + sa gravure dans le tableau = UNE seule ligne : la ligne de la liste garde la gravure (l.xl) */
   var gf=deFamille(T[0],"gravure").filter(function(g){
    var js=fam.filter(function(l){ return l.etat==="todo"&&l.ico===MOTIF.JS[0]&&cleNom(l.nom)===cleNom(g.brut); });
    return !js.length; });
   fam.forEach(function(l){ if(l.etat!=="todo"||l.ico!==MOTIF.JS[0]) return; var x=gr.filter(function(g){ return cleNom(g.brut)===cleNom(l.nom); }); if(x.length===1) l.xl=x[0]; });
   gm=gf.concat(deFamille(T[1],"medaillon")); }
  catch(e){ err.gm=String(e&&e.message||e); }
  L=fam.concat(urn,gm).filter(function(l){ return l.nom&&garde(l.brut); });
  L.forEach(function(l){
   /* qui a reçu la famille, et son numéro : seulement si le dossier est reconnu sans doute possible */
   var c=inf.filter(function(it){ var f=it.fields||{}; return f.Title&&((l.dossierId&&+f.DossierID===l.dossierId)||memePersonne(l.brut,f.Title)); });
   if(c.length===1){ var f=c[0].fields; l.defunt=S(f.Title); l.recuPar=S(f.EnvoyePar); l.contact=S(f.Famille); l.tel=S(f.FamilleTel); if(!l.dossierId) l.dossierId=+f.DossierID||0; }
   /* urne : le tableau ne garde que la date ; le Journal dit qui a appelé, et à quelle heure */
   if(l.etat==="fait"&&l.src==="urne"){ var j=jou.map(function(it){ return it.fields||{}; }).filter(function(f){ return f.Etat==="Fait"&&f.Quand&&(norm(f.Title)===norm(l.defunt||l.nom)||norm(f.Title)===norm(l.brut)); })
     .sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0];
    if(j&&serie(new Date(j.Quand))===serie(l.faitLe)){ l.faitPar=S(j.Par); l.faitLe=new Date(j.Quand); l.jourSeul=false; } }
  });
  return {lignes:L,err:err}; }

 /* ---------- noter l'appel ---------- */
 async function journal(l,o,etat,lib){ var t=await o.jeton(SC.ecrire);
  return gx("POST",G+L_JOU+"/items",t,{fields:{Title:l.defunt||l.nom,DossierID:l.dossierId||0,Etape:"APPEL",Libelle:lib,Etat:etat,Par:o.qui||"Page À appeler",Quand:new Date().toISOString(),Origine:"Appli"}}); }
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
  return {ok:true,i:i,nv:nv,c:l.src==="urne"?c.iC:c.iK}; }
 /* « Appelé ✓ » (À faire, À appeler) et « 📞 Famille prévenue ✓ » (Suivis) : la même fonction */
 async function appele(l,o){
  o=o||{}; if(o.demo&&!o.api) return demoAppele(l,o);
  var x={}, suite="";
  if(l.src==="liste"){
   var t=await o.jeton(SC.ecrire), u=G+L_FAM+"/items/"+l.id, a=await gx("GET",u+"?$expand=fields($select=Title,Statut)",t), f=a.fields||{};
   if(S(f.Title)!==l.brut) return {ok:false,msg:"La liste a changé entre-temps. Elle est rechargée."};
   if(f.Statut==="Prévenue") return {ok:false,deja:true,msg:l.nom+" : l'appel est déjà noté (par quelqu'un d'autre)."};
   await gx("PATCH",u+"/fields",t,{Statut:"Prévenue",PrevenueLe:new Date().toISOString(),ParEmail:o.qui||""});
   /* la facture JS : la gravure du tableau se ferme avec le même geste ; si elle ne se ferme pas, on le dit (jamais de vert) */
   if(l.xl){ try{ var g=await noterExcel(l.xl,o); if(!g.ok) suite=" · gravure à fermer dans le suivi"; }catch(e){ suite=" · gravure à fermer dans le suivi"; } } }
  else{ x=await noterExcel(l,o); if(!x.ok) return x; }
  var fil=true; if(!o.demo){ try{ await journal(l,o,"Fait","Famille appelée : "+l.court); }catch(e){ fil=false; } }
  return {ok:true,fil:fil,msg:l.nom+" : appel noté"+suite,i:x.i,nv:x.nv,c:x.c,urne:l.src==="urne"}; }
 /* « Remettre à appeler » : seulement pour la liste (dans le tableau des urnes, une date se corrige dans le tableau) */
 async function remettre(l,o){
  o=o||{}; if(o.demo){ var d=DEMO.find(function(x){ return x.k===l.k; }); if(d){ d.etat="todo"; d.faitLe=null; d.faitPar=""; } return {ok:true,fil:true,msg:l.nom+" : remis à appeler"}; }
  if(l.src!=="liste") return {ok:false,msg:"Pour une urne, la date se corrige dans le tableau (Suivis › Urnes)."};
  var t=await o.jeton(SC.ecrire), u=G+L_FAM+"/items/"+l.id, a=await gx("GET",u+"?$expand=fields($select=Title,Statut)",t), f=a.fields||{};
  if(S(f.Title)!==l.brut) return {ok:false,msg:"La liste a changé entre-temps. Elle est rechargée."};
  if(f.Statut!=="Prévenue") return {ok:false,deja:true,msg:l.nom+" : la ligne est déjà à appeler."};
  await gx("PATCH",u+"/fields",t,{Statut:"À prévenir",PrevenueLe:null,ParEmail:null});
  var fil=true; try{ await journal(l,o,"Annulé","Appel remis à faire : "+l.court); }catch(e){ fil=false; }
  return {ok:true,fil:fil,msg:l.nom+" : remis à appeler"}; }

 /* ---------- exemples inventés (?demo) : rien n'est lu ni écrit ---------- */
 var DEMO=null;
 function demo(){
  if(!DEMO){ var j=function(n,h){ var d=new Date(); d.setDate(d.getDate()-n); d.setHours(h||0,h?12:0,0,0); return d; };
   DEMO=[
    {k:"f:1",src:"liste",id:1,brut:"DUPONT Jean",nom:"DUPONT Jean",defunt:"Jean DUPONT",ico:"🪦",motif:MOTIF.JS[1],court:MOTIF.JS[2],depuis:j(1),vieux:false,etat:"todo",dossierId:1,recuPar:"Denis",contact:"Mme Claire DUPONT",tel:"06 00 00 00 01",
     xl:{src:"gravure",i:0,brut:"Jean DUPONT",nom:"Jean DUPONT",etape:"●●●○  Faite, famille à prévenir"}},   // la facture JS et sa gravure : une seule ligne
    {k:"m:0",src:"medaillon",i:0,brut:"Marie MARTIN",nom:"Marie MARTIN",etape:"●●●●○  Posé, famille à appeler",ico:"🖼️",motif:MOTIF["Médaillon"][1],court:MOTIF["Médaillon"][2],depuis:null,vieux:false,etat:"todo",dossierId:2},
    {k:"u:0",src:"urne",i:0,brut:"Marie MARTIN",nom:"Marie MARTIN",etape:"●●○○  Urne récupérée",ico:"⚱️",motif:"L'urne est disponible : inhumation ou autre choix",court:"urne disponible",depuis:j(3),vieux:false,etat:"todo",dossierId:2,recuPar:"M. Burkhard",contact:"M. Luc MARTIN",tel:"06 00 00 00 02"},
    {k:"f:2",src:"liste",id:2,brut:"DURAND Paul",nom:"DURAND Paul",ico:"🪨",motif:MOTIF.Keskastel[1],court:MOTIF.Keskastel[2],depuis:j(0),vieux:false,etat:"todo",dossierId:0},
    {k:"u:1",src:"urne",i:1,brut:"Rose EXEMPLE",nom:"Rose EXEMPLE",etape:"●●●○  Famille à appeler",ico:"⚱️",rappel:true,motif:"Urne : la famille n'a pas encore choisi",court:"urne, rappel",depuis:j(16),vieux:false,etat:"todo",dossierId:0},
    {k:"f:3",src:"liste",id:3,brut:"MODÈLE Louis",nom:"MODÈLE Louis",ico:"🪦",motif:MOTIF.JS[1],court:MOTIF.JS[2],depuis:j(4),vieux:false,etat:"fait",faitLe:j(1,10),faitPar:"Fabienne",dossierId:0},
    {k:"f:4",src:"liste",id:4,brut:"ESSAI Anne",nom:"ESSAI Anne",ico:"🪨",motif:MOTIF.Keskastel[1],court:MOTIF.Keskastel[2],depuis:j(5),vieux:false,etat:"fait",faitLe:j(2,16),faitPar:"Denis",dossierId:0},
    {k:"f:5",src:"liste",id:5,brut:"ANCIEN Henri",nom:"ANCIEN Henri",ico:"🪦",motif:MOTIF.JS[1],court:MOTIF.JS[2],depuis:j(40),vieux:true,etat:"todo",dossierId:0}]; }
  return {lignes:DEMO.map(function(x){ return Object.assign({demo:true},x); }),err:{}}; }
 function demoAppele(l,o){ var d=(DEMO||[]).find(function(x){ return x.k===l.k; }); if(!d) return {ok:false,msg:"Ligne introuvable."};
  if(d.etat==="fait") return {ok:false,deja:true,msg:l.nom+" : l'appel est déjà noté."};
  d.etat="fait"; d.faitLe=new Date(); d.faitPar=o.qui||""; return {ok:true,fil:true,msg:l.nom+" : appel noté"}; }

 /* ---------- page du défunt : où en est chaque suivi (urne, gravure, médaillon) ----------
    Lecture seule. Une ligne par ligne du tableau à ce nom (mots dans n'importe quel ordre). Médaillon : 4 étapes
    montrées (registre) ; « Terminé » (5e ligne de la liste du tableau) = fini. Fini sans date d'appel
    (« Dernier appel » pour l'urne, « Clôturé le » sinon) : on l'écrit, jamais en vert.
    ⚠️ ?demo : mêmes lignes que les exemples de suivi/ (Marie MARTIN, Jean DUPONT), sinon « Ouvrir › » tombe sur une page vide. */
 var DEMO_SUIVI=(function(){ var tab=function(h,rows){ return {values:[h].concat(rows),text:[h].concat(rows.map(function(r){ return r.map(String); }))}; };
  return {urne:{pas:["●○○○  Crémation faite","●●○○  Urne récupérée","●●●○  Famille à appeler","●●●●  Destination faite"],
    r:tab(["Défunt","Étape","Prochaine action","Dernier appel","Statut","Clôturé le"],[["Marie MARTIN","●●○○  Urne récupérée","📞 1er appel à la famille","","🔴 À faire",""]])},
   gravure:{pas:["●○○○  Bon à envoyer à JS","●●○○  Chez JS Gravure","●●●○  Faite, famille à prévenir","●●●●  Terminée"],
    r:tab(["Défunt","Étape","Prochaine action","Statut","Clôturé le"],[["Jean DUPONT","●●●○  Faite, famille à prévenir","📞 Prévenir la famille","🔴 À faire",""]])},
   medaillon:{pas:["●○○○○  Ébauche à valider","●●○○○  Commandé chez DT","●●●○○  Reçu, à poser","●●●●○  Posé, famille à appeler","●●●●●  Terminé"],
    r:tab(["Défunt","Étape","Prochaine action","Statut","Clôturé le"],[["Marie MARTIN","●●●●○  Posé, famille à appeler","📞 Appeler la famille","🔴 À faire",""]])}}; })();
 async function suivis(nom,o){
  o=o||{}; var cle=cleNom(nom); if(!cle) return [];
  var T=[["urne","u","⚱️","Urne"],["gravure","g","🪦","Gravure"],["medaillon","m","🖼️","Médaillon"]];
  var t=o.demo?"":await o.jeton(SC.fichiers), api=GAPI;
  var R=await Promise.all(T.map(async function(x){
   if(o.demo) return [DEMO_SUIVI[x[0]].r,DEMO_SUIVI[x[0]].pas];
   return Promise.all([api.plage(WB,XL[x[0]].tb,t),api.liste(WB,XL[x[0]].et,t)]); }));
  var out=[];
  T.forEach(function(x,n){ var r=R[n][0], pas=R[n][1].filter(function(p){ return p.indexOf("●")===0; }), c=colonnes(r), tot=x[0]==="medaillon"?Math.min(4,pas.length):pas.length;
   if(c.iD<0||c.iE<0) return;
   r.values.slice(1).forEach(function(v,i){ var nm=S(v[c.iD]); if(!nm||cleNom(nm)!==cle||(o.test?!/SUPPRIMER/i.test(nm):/SUPPRIMER/i.test(nm))) return;
    var tx=(r.text||[])[i+1]||[], e=lab(v[c.iE]), k=pas.findIndex(function(p){ return lab(p)===e; });
    var fini=k>=0&&k===pas.length-1||c.iS>=0&&/termin/i.test(S(tx[c.iS])), ia=x[0]==="urne"?c.iC:c.iK, appel=ia>=0&&typeof v[ia]==="number";
    out.push({t:x[1],ico:x[2],titre:x[3],etape:S(v[c.iE]).replace(/^[●○\s]+/,""),n:k<0?0:Math.min(k+1,tot),tot:tot,fini:fini,appel:appel,fam:!fini&&FAM.test(e)}); }); });
  return out; }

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

 window.PFAPPELS={SC:SC,lire:lire,appele:appele,suivis:suivis,remettre:remettre,aFaire:aFaire,faits:faits,memeNom:memeNom,prenomNom:prenomNom,couper:couper,depuisTxt:depuisTxt,faitTxt:faitTxt,serie:serie};
})();
