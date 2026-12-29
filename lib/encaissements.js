/* 16/12/2026 — Encaissements (besoin 7) et débours à refacturer (besoin 3).
   Suit la maquette validée le 14/12 (10-encaissements.html) et le registre des décisions :
   - 22/12/2026 9 h 48 (l'agence : « les seules choses que je vais rentrer… ce sera les acomptes ») : on ne saisit QUE DES ACOMPTES.
     Les règlements et la remise en banque restent dans AVA ; l'appli ne calcule aucun solde ;
   - 22/12/2026 9 h 53 (carte « Au choix à chaque fois ») : un CHÈQUE va au coffre ou à la banque, on choisit à chaque fois ;
     au coffre : jusqu'à J+28 après la facture (ou après sa réception si la facture n'est pas notée), puis une seule question,
     « facture réglée ? » : oui = Rendu ✍️, non = Déposé 🏦 (autres cas : Détruit avec accord écrit, facture plus récente) ;
   - 24/12/2026 (l'agence : « les fameux trucs d'encaissement, pour les remises de chèques », puis carte « Chèques et espèces ») :
     un chèque ou des espèces reçus, acompte OU règlement, vont « à la banque » et entrent dans une remise (lib/remise.js) :
     à déposer → remise préparée (feuille A4) → déposée → notée dans AVA. L'appli ne calcule toujours aucun solde ;
   - l'argent en banque (chèque déposé, espèces, carte, virement) se note dans AVA à la main : la ligne « à noter dans AVA » reste
     jusque-là. La clé AVA la fermera toute seule plus tard ;
   - espèces : 1 000 € au plus par dossier (blocage voulu, art. D112-3 du Code monétaire et financier). Relu le 24/12/2026 : le seuil se juge
     sur le TOTAL dû ; au-dessus de 1 000 €, même un acompte ou un solde ne se paie pas en espèces (BOI-CF-CPF-30-30, § 40). L'appli ne
     connaît pas le total (il est dans AVA) : elle le rappelle, à l'agence de décider s'il faut bloquer davantage ;
   - contrat signé à domicile : aucun paiement pendant 7 jours (blocage voulu, art. L221-10 du Code de la consommation) ;
   - un dossier est « ✓ tout est tranché » (vert) seulement quand aucun acompte n'attend (coffre ou AVA) et que chaque débours est tranché.
   Débours : une ligne naît toute seule quand un bon crématorium est envoyé (Journal, étape N2) ; sinon « ＋ Débours ».
   Données :
   - ?demo : exemples inventés gardés dans l'onglet (sessionStorage) : rien n'est lu ni écrit ailleurs ;
   - en service (16/12/2026, « branche les encaissements ») : la liste SharePoint « Encaissements » du site PFBurkhard,
     lue et écrite par Microsoft Graph avec le compte contact@ (mêmes réglages et mêmes droits que Planning).
     Une ligne de la liste = un acompte, un paiement ou un débours. Colonnes existantes seulement :
       Title (nom du défunt) · Type (Acompte | Paiement) · Moyen · Montant · Banque · NumCheque · DateEnc · DateFacture ·
       Agence · Statut · Motif (« Acompte », « Débours ») · RecuPar · Note · DeposeLe · ControleLe · NumRemise · RemisePreteLe ·
       ContratDomicile · DateContrat.
     Statut d'un acompte : Gardé → Rendu (soldé) / Détruit (accord) / Dans remise (chèque ou espèces pour la banque) ; carte,
     virement : Reçu. « [À noter dans AVA] » puis « [Noté dans AVA le …] » vont dans Note (et SaisiAVA si la colonne s'y prête).
     « [À déposer] » dans Note : le chèque ou les espèces attendent une remise ; NumRemise et RemisePreteLe : la remise est préparée ;
     DeposeLe et Statut « Déposé » : elle est à la banque. « [Annulé le … · motif] » : retiré, la ligne ne compte plus.
     « [Défaite B-2026-04 le …] » : ce numéro de remise ne resservira pas. « [Corrigé le … : 350 → 300] » : montant changé.
     Statut « Rejeté » et « [Revenu impayé le …] » : le chèque est revenu ; « [Impayé réglé le …] » le ferme.
     Règlement : Type « Paiement » avec « [À noter dans AVA] ». Les anciennes lignes Paiement (avant le 22/12/2026), sans cette
     marque, sont montrées à part et n'entrent dans aucune remise.
     Débours : Motif « Débours », Type vide, Statut vide ; le libellé et le fournisseur vont dans Note
     (« Débours : Crémation · Fournisseur : … ») ; « Refacturé ✓ » / « Pas à refacturer » s'ajoutent à Note entre crochets.
     Si l'agence crée les colonnes conseillées « Fournisseur » (texte) et « Refacturation » (choix À trancher | Refacturé |
     Pas à refacturer), elles sont remplies aussi, toutes seules (lues au chargement). Rien d'obligatoire.
     RecuPar : le prénom n'y va que s'il fait partie du choix de la colonne ; sinon « Par … » va dans Note.
     Chaque écriture ajoute une ligne au « Journal dossiers » (Origine « Encaissements »).
   - ?test=… : les lignes écrites commencent par « SUPPRIMER TEST » et seules celles-là sont lues.
   Rien n'est jamais supprimé ; aucun mail ne part. */
(function(){
 if(window.PFENC) return;
 var CLE="pfb_enc_demo7", ESP_MAX=1000, J28=28, DOMI=7, JOUR=864e5, NBSP="\u00a0";
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); };
 /* « 1 980 € » : espace insécable entre les milliers et avant € */
 var eur=function(n){ var v=Math.round((+n||0)*100)/100, e=Math.floor(Math.abs(v)), c=Math.round((Math.abs(v)-e)*100);
  var t=String(e).replace(/\B(?=(\d{3})+(?!\d))/g,NBSP); return (v<0?"-":"")+t+(c?","+("0"+c).slice(-2):"")+NBSP+"€"; };
 var jIso=function(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10); };
 var jours=function(iso){ var d=new Date(iso+"T12:00:00"), t=new Date(); t.setHours(12,0,0,0); return Math.round((t-d)/JOUR); };
 var plus=function(iso,n){ var d=new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); };
 var dTxt=function(iso){ var d=new Date(iso+"T12:00:00"); return isNaN(d)?"":("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2); };
 var cle=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z]+/g," ").trim().split(" ").sort().join(" "); };

 /* ---------- exemples inventés : le même jeu que dossier.html / lib/appels.js ---------- */
 function exemples(){ var n=0, D=function(lib,montant,four,etat,auto){ return {id:"d"+(++n),lib:lib,montant:montant,four:four,etat:etat||"",auto:!!auto}; },
   A=function(montant,mode,il,fac,num,banque,etat){ return {id:"e"+(++n),type:"Acompte",montant:montant,mode:mode,date:jIso(il),facture:fac==null?"":jIso(fac),num:num||"",banque:banque||"",etat:etat||"garde",ava:false}; },
   R=function(type,montant,mode,il,num,banque,payeur){ var e=A(montant,mode,il,null,num,banque,"depose"); e.type=type; e.suivi=true; e.deposer=true; e.payeur=payeur||""; return e; },
   /* une remise déjà à la banque et notée dans AVA : 1 300 € pour trois familles */
   B=function(type,montant,mode,il,num,banque){ var e=R(type,montant,mode,il,num,banque); e.numRemise="B-"+jIso(8).slice(0,4)+"-01"; e.prete=e.deposeLe=jIso(8); e.st="Déposé"; e.ava=true; if(mode==="Espèces"&&montant===300) e.billets={50:8,20:5}; return e; };
  return [
   {nom:"Jeanne EXEMPLE",agence:"Behren",domicile:jIso(2),enc:[],deb:[D("Avis dans le journal",180,"Le journal","")]},
   {nom:"Lucie EXEMPLE",agence:"Behren",enc:[A(1200,"Chèque",16,15,"2223334","Société Générale")],deb:[D("Crémation",620,"Crématorium de Sarrebruck","",true),D("Fleurs",90,"Fleuriste","")]},
   {nom:"Louis EXEMPLE",agence:"Forbach",enc:[A(750,"Chèque",34,30,"1112223","Crédit Agricole")],deb:[D("Avis dans le journal",210,"Le journal","fait")]},
   {nom:"Anne EXEMPLE",agence:"Behren",enc:[A(500,"CB",0,null,"","","depose")],deb:[D("Taxe de la mairie",25,"Mairie de Morsbach","fait"),D("Fleurs",60,"Fleuriste","non")]},
   {nom:"Henri EXEMPLE",agence:"Forbach",enc:[A(600,"Chèque",9,null,"5556667","CIC")],deb:[D("Crémation",580,"Crématorium de Sarrebruck","",true)]},
   {nom:"Marc EXEMPLE",agence:"Behren",enc:[A(1500,"Chèque",60,58,"3334445","Banque Populaire")],deb:[D("Avis dans le journal",190,"Le journal","non")]},
   {nom:"Hélène MODÈLE",agence:"Behren",enc:[R("Paiement",2140,"Chèque",6,"4445556","Crédit Mutuel","Hugo MODÈLE")],deb:[]},
   {nom:"Paul MODÈLE",agence:"Behren",enc:[R("Acompte",900,"Chèque",3,"7778889","CIC")],deb:[]},
   {nom:"Rose MODÈLE",agence:"Behren",enc:[R("Paiement",350,"Espèces",3)],deb:[]},
   {nom:"Odette EXEMPLE",agence:"Behren",enc:[R("Paiement",480,"Chèque",1,"","","Claire EXEMPLE")],deb:[]},
   {nom:"Louis MODÈLE",agence:"Forbach",enc:[R("Paiement",1260,"Chèque",2,"6667778","Banque Postale")],deb:[]},
   {nom:"Hugo DÉMO",agence:"Forbach",enc:[(function(){ var e=R("Paiement",640,"Chèque",5,"9990001","Caisse d'Épargne","Rose DÉMO"); e.numRemise="F-"+jIso(4).slice(0,4)+"-01"; e.prete=jIso(4); e.st="Dans remise"; e.confie={le:jIso(4),a:""}; return e; })()],deb:[]},
   {nom:"Alix DÉMO",agence:"Behren",enc:[B("Paiement",300,"Espèces",13)],deb:[]},
   {nom:"Sacha DÉMO",agence:"Behren",enc:[B("Paiement",200,"Espèces",11)],deb:[]},
   {nom:"Simone DÉMO",agence:"Behren",enc:[B("Acompte",800,"Chèque",10,"8889990","CIC")],deb:[]}];
 }
 var CACHE=null;
 /* ---------- en service : l'état partagé (liste SharePoint « Encaissements ») ---------- */
 var S={live:false,pret:false,L:[],test:false,token:null,cols:null,erreur:"",lu:null};
 function lire(o){ if(!(o&&o.demo)) return S.live?S.L:[];
  if(!CACHE){ try{ CACHE=JSON.parse(sessionStorage.getItem(CLE)||"null"); }catch(e){ CACHE=null; }
   if(!Array.isArray(CACHE)){ CACHE=exemples(); CACHE[5].enc[0].etat="rendu"; } }
  return CACHE; }
 function garder(){ if(S.live) return; try{ sessionStorage.setItem(CLE,JSON.stringify(CACHE)); }catch(e){} }
 function trouver(L,nom){ var k=cle(nom); return L.filter(function(x){ return cle(x.nom)===k; })[0]||null; }

 /* ---------- Microsoft Graph : même application, même compte, mêmes droits que Planning ---------- */
 var CLIENT_ID="4a3e408f-1ab1-4027-9433-86e355b7007c", TENANT="4116a500-a5b1-4f83-8074-fb2462f505b4", BOX="contact@pf-burkhard.fr";
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var L_ENC="Encaissements", L_JOU=encodeURIComponent("Journal dossiers");
 var SC_READ=["Sites.Read.All"], SC_WRITE=["Sites.ReadWrite.All"];
 var PRE="SUPPRIMER TEST ";
 /* Connexion propre à la page Encaissements (dossier.html passe la sienne). Adresse de retour : la page necro/,
    seule déclarée dans Entra (vérifié le 15/12/2026), comme Planning et la page du défunt. */
 var app=null;
 function acc(){ return app&&app.getAllAccounts()[0]||null; }
 function msalInit(){ if(app) return Promise.resolve(app);
  var REDIR=/\.github\.io$/.test(location.hostname)?location.origin+"/pf-burkhard-outils/necro/":location.origin+location.pathname;
  return (window.msal?Promise.resolve():new Promise(function(ok,ko){ var sc=document.createElement("script"); sc.src="https://alcdn.msauth.net/browser/2.38.2/js/msal-browser.min.js"; sc.integrity="sha384-hhkHFODse2T75wPL7oJ0RZ+0CgRa74LNPhgx6wO6DMNEhU3/fSbTZdVzxsgyUelp"; sc.crossOrigin="anonymous"; sc.onload=ok; sc.onerror=function(){ ko(new Error("Microsoft ne répond pas (réseau). Vérifiez la connexion internet puis touchez le bouton.")); }; document.head.appendChild(sc); }))
   .then(function(){ app=new msal.PublicClientApplication({auth:{clientId:CLIENT_ID,authority:"https://login.microsoftonline.com/"+TENANT,redirectUri:REDIR},cache:{cacheLocation:"localStorage"}});
    return app.handleRedirectPromise().catch(function(){}); }).then(function(){ return app; }); }
 async function token(sc,interactive){ await msalInit(); var a=acc();
  if(a){ try{ return (await app.acquireTokenSilent({scopes:sc,account:a})).accessToken; }catch(e){ if(!interactive) throw e; } }
  if(!interactive){ var x=new Error("pas connecté"); x.connexion=true; throw x; }
  try{ return (await app.acquireTokenPopup({scopes:sc,account:a||undefined,loginHint:BOX})).accessToken; }
  catch(e){   // fenêtre de connexion bloquée : aller-retour Microsoft en page entière, retour ici tout seul
   if(/popup_window_error|empty_window_error|monitor_window_timeout|hash_empty_error|hash_does_not_contain_known_properties/.test(String(e&&e.errorCode||""))){
    await app.acquireTokenRedirect({scopes:sc,account:a||undefined,loginHint:BOX,redirectStartPage:location.href}); return new Promise(function(){}); }
   throw e; } }
 async function gx(m,u,t,body,plus){ var h={Authorization:"Bearer "+t}; if(body) h["Content-Type"]="application/json"; for(var k in plus||{}) h[k]=plus[k];
  var r=await fetch(u,{method:m,headers:h,cache:"no-store",body:body?JSON.stringify(body):undefined});
  if(!r.ok){ var e=new Error(r.status+" "+(await r.text()).slice(0,180)); e.status=r.status; throw e; }
  if(r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tout(u,t){ var out=[]; while(u){ var j=await gx("GET",u,t); out.push.apply(out,j.value||[]); u=j["@odata.nextLink"]; } return out; }

 /* ---------- les colonnes réelles de la liste (nom interne, choix) : lues une fois ---------- */
 var NOMS={Type:["Type","TypeEnc"],Refacturation:["Refacturation","Refacture","Refacturé"],Fournisseur:["Fournisseur"],Payeur:["Payeur"]};
 function colonnes(liste){ var c={}; (liste||[]).forEach(function(k){ c[k.name]=k; if(k.displayName&&!c["@"+k.displayName]) c["@"+k.displayName]=k; }); return c; }
 /* nom interne d'une colonne logique, ou "" si elle n'existe pas (colonnes illisibles : les noms du schéma, sauf les conseillées) */
 function col(k){ var C=S.cols; if(!C) return NOMS[k]&&k!=="Type"?"":(k==="Type"?"Type":k);
  var n=(NOMS[k]||[k]); for(var i=0;i<n.length;i++){ if(C[n[i]]) return n[i]; if(C["@"+n[i]]) return C["@"+n[i]].name; } return ""; }
 function choixOk(k,v){ var n=col(k); if(!n) return false; var c=S.cols&&(S.cols[n]||{}).choice; return !c||!c.choices||c.choices.indexOf(v)>=0; }
 function F(f,k){ var n=col(k); var v=n?f[n]:undefined; return v==null?"":v; }
 var auj=function(){ var d=new Date(); return ("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear(); };
 var isoJ=function(d){ return d?String(d).slice(0,10)+"T12:00:00Z":null; };
 var jDe=function(v){ if(!v) return ""; var d=new Date(v); return isNaN(d)?"":new Date(d.getTime()+2*36e5).toISOString().slice(0,10); };   // midi UTC ou minuit Paris : le bon jour
 function quiEst(){ try{ return window.PFQUI&&PFQUI.get()||""; }catch(e){ return ""; } }
 var RECU=function(k){ return PFEQUIPE.dit(k); };
 function nomSP(nom){ return S.test&&!/SUPPRIMER/i.test(nom)?PRE+nom:nom; }
 function nomLu(t){ return String(t||"").replace(/^\s*SUPPRIMER\s+TEST\s*[–-]?\s*/i,"").trim(); }

 /* ---------- une ligne de la liste → l'écran ---------- */
 var MODE=function(m){ m=String(m||""); return /^ch[eè]que/i.test(m)?"Chèque":m==="Espèces"?"Espèces":m==="CB"?"CB":m==="Virement"?"Virement":m||"Autre"; };
 function versEcran(it,L){ var f=it.fields||{}, nom=nomLu(f.Title); if(!nom) return;
  var x=trouver(L,nom); if(!x){ x={nom:nom,agence:"",enc:[],deb:[]}; L.push(x); }
  var ag=F(f,"Agence"); if(ag&&!x.agence) x.agence=ag;
  if(F(f,"ContratDomicile")===true&&F(f,"DateContrat")) x.domicile=jDe(F(f,"DateContrat"));
  var ty=F(f,"Type"), mo=F(f,"Motif"), st=F(f,"Statut"), note=String(F(f,"Note")||""), id="s"+it.id;
  if(mo==="Débours"&&ty!=="Acompte"&&ty!=="Paiement"){
   var rf=F(f,"Refacturation"), lb=/D[ée]bours\s*:\s*([^·\[\n]+)/i.exec(note), fo=/Fournisseur\s*:\s*([^·\[\n]+)/i.exec(note);
   var et=rf==="Refacturé"?"fait":rf==="Pas à refacturer"?"non":/\[Pas à refacturer/i.test(note)?"non":/\[Refactur[ée]/i.test(note)?"fait":"";
   x.deb.push({id:id,sp:+it.id,lib:lb?lb[1].trim():"Débours",montant:+F(f,"Montant")||0,four:String(F(f,"Fournisseur")||(fo?fo[1].trim():"")),etat:et,auto:/noté tout seul/i.test(note),note:note}); return; }
  var e={id:id,sp:+it.id,tag:it.eTag||it["@odata.etag"]||"",montant:+F(f,"Montant")||0,mode:MODE(F(f,"Moyen")),date:jDe(F(f,"DateEnc"))||jDe(f.Created)||jIso(0),num:String(F(f,"NumCheque")||""),banque:String(F(f,"Banque")||""),note:note,agence:ag||"",payeur:String(F(f,"Payeur")||(/\[Payeur : ([^\]]+)\]/.exec(note)||[])[1]||""),
   numRemise:String(F(f,"NumRemise")||"").trim(),prete:jDe(F(f,"RemisePreteLe")),deposeLe:jDe(F(f,"DeposeLe")),st:st,annule:/\[Annulé le/i.test(note),billets:billetsDe(note),confie:confieDe(note)};
  e.suivi=ty!=="Paiement"||/\[(À noter|Noté) dans AVA/i.test(note);
  if(ty==="Acompte"||(!ty&&mo==="Acompte")){
   e.type="Acompte"; e.facture=jDe(F(f,"DateFacture"));
   e.etat=st==="Rendu (soldé)"?"rendu":st==="Détruit (accord)"?"detruit":st==="Rejeté"?"rejete":/^(Dans remise|Déposé|Reçu|Acquitté)$/.test(st)?"depose":"garde";
   marques(e,st,note);
   x.enc.push(e);
   return; }
  e.type="Paiement"; e.rem=remDe(f,st); if(e.suivi){ e.etat=st==="Rejeté"?"rejete":"depose"; marques(e,st,note); } x.enc.push(e); }
 /* un chèque revenu impayé reste à régler tant que « [Impayé réglé le …] » n'y est pas ; les rejets d'avant les remises ne remontent pas */
 /* « Déposé » sans numéro de remise : une ligne d'avant les remises, déjà vue dans AVA */
 function marques(e,st,note){ if(/\[Revenu impayé/i.test(note)){ e.etat="rejete"; e.impaye=!/\[Impayé réglé/i.test(note); } e.ava=/\[Noté dans AVA/i.test(note)||((st==="Déposé"||st==="Acquitté")&&!e.numRemise); e.marque=/\[À noter dans AVA/i.test(note);
  e.deposer=/\[À déposer\]/i.test(note)||(st==="Dans remise"&&e.marque&&!/Déposé à la banque le/i.test(note)); }
 /* les billets comptés vivent dans la Note de la première ligne d'espèces : « [Billets 50x4 20x5] » */
 function billetsDe(note){ var m=/\[Billets ([^\]]+)\]/.exec(note||""), o={}; if(!m) return null; m[1].split(" ").forEach(function(k){ var p=k.split("x"); if(+p[1]) o[p[0].replace(",",".")]=+p[1]; }); return o; }
 /* 29/12/2026 (l'agence : « qu'on sache ce qu'on lui a donné ») : « [Confié le 29/12/2026 · Nom] » = la remise est chez la personne qui va à la banque */
 function confieDe(note){ var m=/\[Confié le (\d\d)\/(\d\d)\/(\d{4})(?: · ([^\]]+))?\]/.exec(note||""); return m?{le:m[3]+"-"+m[2]+"-"+m[1],a:(m[4]||"").trim()}:null; }
 /* celui qui passe prendre les remises : la personne au rôle « forbach » (lib/equipe.js) ; équipe pas encore lue : "" */
 function banquier(){ var k=""; try{ k=PFEQUIPE.cle("forbach"); return k?PFEQUIPE.dit(k):""; }catch(e){ return ""; } }
 var chez=function(c){ var n=c&&c.a||banquier(); return n?"Chez "+n:"En route vers la banque"; };
 function remDe(f,st){ return st==="Dans remise"?"":st==="Déposé"?(F(f,"ControleLe")?"Comptable":"Déposée"):st==="Rejeté"?"Rejeté":"Reçu"; }
 /* le bon crématorium envoyé (Journal, étape N2) fait naître la ligne « Crémation » si elle n'existe pas encore */
 function depuisJournal(L,jou){ (jou||[]).forEach(function(f){ if(f.Etape!=="N2"||!f.Title) return; var x=trouver(L,nomLu(f.Title));
  if(!x){ x={nom:nomLu(f.Title),agence:"",enc:[],deb:[]}; L.push(x); }
  if(!x.deb.some(function(d){ return d.auto||/^cr[ée]mation/i.test(d.lib); })) x.deb.push({id:"d"+Date.now()+Math.random().toString(36).slice(2,6),sp:0,lib:"Crémation",montant:0,four:"Crématorium",etat:"",auto:true}); }); }

 /* charger({token, test, interactive}) : lit la liste ; rend la liste des défunts (L). Une liste illisible n'est jamais une liste vide. */
 async function charger(o){ o=o||{}; S.live=true; S.o={token:o.token,test:o.test}; S.token=o.token||token; S.test=!!o.test; S.erreur="";
  try{ var t=await S.token(SC_READ,!!o.interactive);
   var r=await Promise.all([gx("GET",G+L_ENC+"/columns?$select=name,displayName,choice,boolean",t).then(function(j){ return j.value||[]; }).catch(function(){ return null; }),
    tout(G+L_ENC+"/items?$expand=fields&$top=999",t),
    tout(G+L_JOU+"/items?$expand=fields($select=Title,Etape)&$top=999",t).catch(function(){ return []; }),
    tout(G+"Dossiers/items?$expand=fields($select=Defunt,Agence)&$top=999",t).catch(function(){ return []; })]);
   S.cols=r[0]?colonnes(r[0]):null; if(window.PFDOSNUM) PFDOSNUM.apprendre(r[3]);   /* 29/12 : l'adresse ne porte que le numéro du dossier */
   var garde=function(n){ return S.test?/SUPPRIMER/i.test(n||""):!/SUPPRIMER/i.test(n||""); }, L=[];
   r[1].filter(function(it){ return garde((it.fields||{}).Title); }).sort(function(a,b){ return a.id-b.id; }).forEach(function(it){ versEcran(it,L); });
   depuisJournal(L,r[2].map(function(it){ return it.fields||{}; }).filter(function(f){ return garde(f.Title); }));
   S.agences={}; S.noms=[]; r[3].forEach(function(it){ var f=it.fields||{}; if(f.Defunt&&garde(f.Defunt)) S.noms.push(nomLu(f.Defunt)); if(f.Defunt&&f.Agence) S.agences[cle(nomLu(f.Defunt))]=f.Agence; });
   L.forEach(function(x){ if(!x.agence) x.agence=S.agences[cle(x.nom)]||""; });
   S.L=L; S.pret=true; S.lu=new Date(); return L; }
  catch(e){ S.erreur=String(e&&e.message||e); throw e; } }
 /* 29/12/2026 : le nom de la famille (Info de dossier, « Mme Claire EXEMPLE, épouse » → « Claire EXEMPLE »), à proposer sous « Signé par ».
    Jamais rempli d'office : un chèque peut être signé par quelqu'un d'autre. Rien trouvé ou panne : "", la case reste à taper. */
 var FAM=null;
 function signataire(t){ return String(t||"").split(/[,(;/]/)[0].replace(/^\s*(Mme|Madame|Mlle|Mademoiselle|M\.|Mr|Monsieur)\s+/i,"").replace(/\s+/g," ").trim(); }
 async function famille(nom){ try{ if(!S.live) return nom==="Louis EXEMPLE"||nom==="Hélène MODÈLE"?signataire(nom==="Louis EXEMPLE"?"Mme Claire EXEMPLE, épouse":"M. Hugo MODÈLE, fils"):"";
   if(!FAM) FAM=S.token(SC_READ,false).then(function(t){ return tout(G+"InfoDossier/items?$expand=fields($select=Title,Famille)&$top=999",t); }).catch(function(e){ FAM=null; throw e; });
   var k=cle(nom), l=(await FAM).filter(function(it){ return it.fields&&it.fields.Famille&&cle(nomLu(it.fields.Title))===k; }).sort(function(a,b){ return b.id-a.id; });
   return l.length?signataire(l[0].fields.Famille):""; }catch(e){ console.warn("famille",e); return ""; } }
 function nouveau(L,nom){ var x={nom:nom,agence:(S.agences||{})[cle(nom)]||"",enc:[],deb:[]}; L.push(x); return x; }

 /* ---------- écrire : une ligne de la liste, puis une ligne au Journal du dossier ---------- */
 function champs(o){ var f={}; Object.keys(o).forEach(function(k){ var v=o[k]; if(v===undefined||v===""||v===null) return; var n=col(k); if(!n) return;
   if(S.cols&&S.cols[n]&&S.cols[n].choice&&!choixOk(k,v)) return; f[n]=v; }); return f; }
 async function poster(o){ var t=await S.token(SC_WRITE,true); return gx("POST",G+L_ENC+"/items",t,{fields:champs(o)}); }
 /* vider : les colonnes à remettre à blanc (champs() laisse de côté ce qui est vide) */
 /* tag : la version lue ; Microsoft refuse (412) si la ligne a changé depuis sur un autre poste */
 async function patcher(sp,o,vider,tag){ var t=await S.token(SC_WRITE,true), f=champs(o); (vider||[]).forEach(function(k){ var n=col(k); if(n) f[n]=null; }); return gx("PATCH",G+L_ENC+"/items/"+sp+"/fields",t,f,tag?{"If-Match":tag}:null); }
 /* le Journal : une ligne par encaissement noté. Un échec ici ne défait pas l'encaissement : il est dit. */
 async function journal(x,lib,etat){ try{ var t=await S.token(SC_WRITE,true), q=quiEst();
   await gx("POST",G+L_JOU+"/items",t,{fields:{Title:nomSP(x.nom),Etape:"ENC",Libelle:lib,Etat:etat||"Fait",Par:q||"Page Encaissements",Quand:new Date().toISOString(),Origine:"Encaissements"}}); return ""; }
  catch(e){ return " (le fil du dossier n'a pas pu être complété : "+(window.PFLU?PFLU.dire(e,1):"réessayez")+")"; } }
 function par(){ var q=quiEst(), r=RECU(q); return {q:q,recu:r&&choixOk("RecuPar",r)?r:"",note:r&&!choixOk("RecuPar",r)?"Par "+(q||"?")+".":""}; }
 function noteAjout(old,txt){ return (String(old||"").trim()+" "+txt).trim(); }
 var echec=function(e){ return {ok:false,msg:e&&e.status===412?"Cette ligne vient de changer sur un autre poste. Rien n'a été noté : vérifiez, puis recommencez.":"⚠️ Pas enregistré : "+(window.PFLU?PFLU.dire(e,1):"réessayez")+". Rien n'a changé : vérifiez la connexion puis recommencez."}; };

 /* ---------- un acompte : gardé, ou arrivé à J+28 ---------- */
 function echeance(a){ return plus(a.facture||a.date,J28); }
 function arrive(a){ return a.type==="Acompte"&&!a.annule&&a.etat==="garde"&&jours(echeance(a))>=0; }
 /* un chèque ou des espèces qui attendent une remise ; dans une remise ; à la banque */
 function aDeposer(a){ return !!a.deposer&&!a.annule&&a.etat==="depose"&&!a.numRemise&&!a.deposeLe&&(a.mode==="Chèque"||a.mode==="Espèces"); }
 /* en banque (ou reçu par carte, virement, espèces) mais pas encore noté dans AVA */
 function aNoter(a){ return (a.type==="Acompte"||a.suivi)&&!a.annule&&a.etat==="depose"&&!a.ava&&!aDeposer(a)&&!(a.numRemise&&!a.deposeLe); }
 /* ---------- l'état d'un dossier : aucun calcul de solde ---------- */
 function etat(x){ var ac=x.enc.filter(function(e){ return e.type==="Acompte"&&!e.annule&&e.etat==="garde"; }), dep=x.enc.filter(function(e){ return aDeposer(e)||(e.numRemise&&!e.deposeLe&&!e.annule); }), notes=x.enc.filter(function(e){ return e.type==="Acompte"||e.suivi; }),
   ouverts=x.deb.filter(function(d){ return !d.etat; }), imp=x.enc.filter(function(e){ return e.impaye&&!e.annule; }),
   esp=x.enc.filter(function(e){ return e.mode==="Espèces"&&!e.annule; }).reduce(function(s,e){ return s+(+e.montant||0); },0),
   domi=x.domicile?Math.max(0,DOMI-jours(x.domicile)):0;
  return {gardes:ac.filter(function(a){ return !arrive(a); }),arrives:ac.filter(arrive),noter:x.enc.filter(aNoter),deposer:dep,impayes:imp,ouverts:ouverts,esp:esp,domi:domi,
   tranche:!ac.length&&!dep.length&&!x.enc.some(aNoter)&&!ouverts.length&&!imp.length&&!!(notes.some(function(e){ return !e.annule; })||x.deb.length),vide:!notes.length&&!x.deb.length}; }

 /* ---------- les 2 blocages voulus : un texte orange, et rien n'est enregistré ---------- */
 function blocage(x,mode,montant){ var s=etat(x);
  if(s.domi>0) return "Contrat signé à domicile le "+dTxt(x.domicile)+" : aucun paiement ne peut être reçu avant 7 jours. Encore "+s.domi+" jour"+(s.domi>1?"s":"")+" (Code de la consommation, art. L221-10).";
  if(mode==="Espèces"&&s.esp+(+montant||0)>ESP_MAX) return "Espèces : 1"+NBSP+"000"+NBSP+"€ au plus pour ce dossier. Déjà noté ici en espèces : "+eur(s.esp)+". Encore "+eur(Math.max(0,ESP_MAX-s.esp))+" possible en espèces ; au-delà, par chèque, virement ou carte (Code monétaire et financier, art. D112-3).";
  return ""; }
 var MOYEN={Chèque:"Chèque d'acompte 30 %",Espèces:"Espèces",CB:"CB",Virement:"Virement"}, A_NOTER="[À noter dans AVA]", A_DEPOSER="[À déposer]";
 var motMode=function(m){ return m==="CB"?"carte":m.toLowerCase(); };
 /* toutes les écritures rendent une promesse {ok, msg} ; en ?demo rien ne sort de l'onglet.
    e : {quoi:"Acompte"|"Règlement", montant, mode, ou:"coffre"|"banque" (chèque d'acompte seulement), date, num, banque, payeur, agence} */
 async function ajouterEnc(x,e){ var b=blocage(x,e.mode,e.montant); if(b) return {ok:false,msg:b};
  if(!(+e.montant>0)) return {ok:false,msg:"Indiquez le montant."};
  var cheque=e.mode==="Chèque", regl=e.quoi==="Règlement"; if(regl) e.ou="banque"; if(cheque&&e.ou!=="coffre"&&e.ou!=="banque") return {ok:false,msg:"Choisissez : au coffre ou à la banque."};
  var garde=cheque&&e.ou==="coffre";
  var rem=!garde&&(cheque||e.mode==="Espèces");
  /* un choix absent de la liste SharePoint serait laissé de côté sans bruit, et le chèque ne serait plus jamais « à déposer » : on refuse */
  if(S.live&&S.cols&&rem){ var mq=[["Type",regl?"Paiement":"Acompte"],["Moyen",cheque?(regl?"Chèque de règlement":MOYEN.Chèque):"Espèces"],["Statut",regl?"Reçu":"Dans remise"]].filter(function(k){ return !choixOk(k[0],k[1]); }).map(function(k){ return "« "+k[1]+" » ("+k[0]+")"; });
   if(!col("Note")) mq.push("la colonne Note"); if(mq.length) return {ok:false,msg:"⚠️ Pas enregistré : il manque "+mq.join(", ")+" dans la liste « Encaissements »."}; }
  var l={id:"e"+Date.now(),type:regl?"Paiement":"Acompte",suivi:true,deposer:rem,payeur:String(e.payeur||"").trim(),agence:e.agence||x.agence,numRemise:"",montant:+e.montant,mode:e.mode,date:e.date||jIso(0),facture:"",num:cheque?String(e.num||"").trim():"",banque:cheque?String(e.banque||"").trim():"",etat:garde?"garde":"depose",ava:false,marque:!garde};
  if(S.live){ if(e.agence&&!x.agence) x.agence=e.agence; if(!x.agence) return {ok:false,msg:"Choisissez l'agence : Behren ou Forbach."};
   var p=par(); l.note=[p.note,l.payeur&&!col("Payeur")?"[Payeur : "+l.payeur+"]":"",rem?A_DEPOSER:"",garde?"":A_NOTER].filter(Boolean).join(" ");
   try{ var r=await poster({Title:nomSP(x.nom),Type:l.type,Motif:regl?"Solde":"Acompte",Moyen:regl&&cheque?"Chèque de règlement":MOYEN[l.mode]||l.mode,Montant:l.montant,DateEnc:isoJ(l.date),
      Agence:l.agence||x.agence,Payeur:l.payeur,Banque:l.banque,NumCheque:l.num,Statut:garde?"Gardé":rem&&!regl?"Dans remise":"Reçu",RecuPar:p.recu||undefined,Note:l.note});
    l.sp=+r.id; l.id="s"+r.id; }catch(err){ return echec(err); }
   x.enc.push(l); if(S.L.indexOf(x)<0) S.L.push(x);
   return {ok:true,id:l.id,msg:await journal(x,quoi(l)+" de "+eur(l.montant)+" noté ("+motMode(l.mode)+") · "+(garde?"au coffre jusqu'à J+28":rem?"à déposer à la banque":"à noter dans AVA"),"Fait")}; }
  x.enc.push(l); garder(); return {ok:true,id:l.id,msg:""}; }
 var quoi=function(e){ return e.type==="Paiement"?"Règlement":"Acompte"; };
 var unAcompte=function(x,id){ return x.enc.filter(function(e){ return e.id===id&&(e.type==="Acompte"||e.suivi); })[0]; };
 /* relire CETTE ligne juste avant d'y toucher : l'autre poste a pu la mettre dans une remise, la corriger ou la noter.
    La ligne affichée est remise à jour sur place ; l'écriture qui suit part avec sa version (If-Match). Rend "" ou le message à montrer. */
 async function frais(a){ if(!S.live||!a||!a.sp) return "";
  try{ var it=await gx("GET",G+L_ENC+"/items/"+a.sp+"?$expand=fields",await S.token(SC_WRITE,true)), T=[]; versEcran(it,T); var n=T[0]&&T[0].enc[0]; if(!n) throw new Error("ligne introuvable"); for(var k in n) a[k]=n[k]; a.impaye=n.impaye; a.facture=n.facture; return ""; }
  catch(e){ return echec(e).msg; } }
 /* corriger un chèque ou des espèces tant que la remise n'est pas déposée : {montant, num, banque, payeur} */
 async function corriger(x,id,v){ var a=unAcompte(x,id), fr=await frais(a); if(fr) return {ok:false,msg:fr}; if(a&&a.annule) return {ok:false,msg:"Cette ligne vient d'être retirée sur un autre poste."}; if(a&&a.numRemise) return {ok:false,msg:"Cette ligne est dans une remise : défaites d'abord la remise."}; if(!a||a.deposeLe) return {ok:false,msg:"Déjà déposé : cette ligne ne se corrige plus ici."};
  if(!(+v.montant>0)) return {ok:false,msg:"Indiquez le montant."};
  var b=blocage({domicile:x.domicile,enc:x.enc.filter(function(e){ return e!==a; }),deb:[]},a.mode,v.montant); if(b) return {ok:false,msg:b};
  var o={montant:+v.montant,num:String(v.num||"").trim(),banque:String(v.banque||"").trim(),payeur:String(v.payeur||"").trim()}, avant=a.montant;
  var note=avant!==o.montant?noteAjout(a.note,"[Corrigé le "+auj()+" : "+avant+" → "+o.montant+"]"):"";   // un montant changé laisse une trace visible
  if(!col("Payeur")&&o.payeur!==(a.payeur||"")){ note=String(note||a.note||"").replace(/\s*\[Payeur : [^\]]*\]/g,"").trim(); if(o.payeur) note=noteAjout(note,"[Payeur : "+o.payeur+"]"); }   // sans colonne « Payeur », le nom vit dans Note
  if(S.live){ try{ await patcher(a.sp,{Montant:o.montant,NumCheque:o.num,Banque:o.banque,Payeur:o.payeur,Note:note||undefined},["num","banque","payeur"].filter(function(k){ return !o[k]; }).map(function(k){ return {num:"NumCheque",banque:"Banque",payeur:"Payeur"}[k]; }),a.tag); }catch(err){ return echec(err); } }
  for(var k in o) a[k]=o[k]; if(note) a.note=note; garder();
  return {ok:true,msg:S.live&&avant!==a.montant?await journal(x,quoi(a)+" corrigé : "+eur(avant)+" devient "+eur(a.montant),"Info"):""}; }
 /* noté par erreur : la ligne reste dans la liste mais ne compte plus ; oui=false la remet */
 async function annuler(x,id,oui,motif){ var a=unAcompte(x,id), fr=await frais(a); if(fr) return {ok:false,msg:fr}; if(oui&&!motif) return {ok:false,msg:"Choisissez pourquoi."}; if(!a||a.deposeLe||a.numRemise) return {ok:false,msg:"Cette ligne est dans une remise : défaites d'abord la remise."};
  var n=String(a.note||"").replace(/\s*\[Annulé le[^\]]*\]/g,"").trim(); if(oui) n=noteAjout(n,"[Annulé le "+auj()+(quiEst()?" · "+quiEst():"")+" · "+motif+"]");
  if(S.live){ try{ await patcher(a.sp,{Note:n},n?[]:["Note"],a.tag); }catch(err){ return echec(err); } } a.note=n;
  a.annule=!!oui; garder(); return {ok:true,msg:S.live?await journal(x,quoi(a)+" de "+eur(a.montant)+(oui?" retiré : "+motif.toLowerCase():" : remis"),"Info"):""}; }
 /* v : "revenu" (la banque a renvoyé le chèque), "regle" (la famille a payé autrement), "" (erreur : il n'est pas revenu) */
 async function impaye(x,id,v){ var a=unAcompte(x,id), fr=await frais(a); if(fr) return {ok:false,msg:fr}; if(!a||!a.deposeLe||a.mode!=="Chèque") return {ok:false,msg:"Seul un chèque déjà déposé peut revenir impayé."};
  var q=quiEst()?" · "+quiEst():"", n=String(a.note||""); n=v==="revenu"?noteAjout(n,"[Revenu impayé le "+auj()+q+"]"):v==="regle"?noteAjout(n,"[Impayé réglé le "+auj()+q+"]"):n.replace(/\s*\[(Revenu impayé|Impayé réglé)[^\]]*\]/g,"").trim();
  if(S.live){ try{ await patcher(a.sp,{Note:n,Statut:v?"Rejeté":"Déposé"},n?[]:["Note"],a.tag); }catch(err){ return echec(err); } }
  a.note=n; a.etat=v?"rejete":"depose"; a.impaye=v==="revenu"; a.st=v?"Rejeté":"Déposé"; garder();
  return {ok:true,msg:S.live?await journal(x,"Chèque de "+eur(a.montant)+(v==="revenu"?" revenu impayé":v==="regle"?" impayé : réglé autrement":" : pas revenu, corrigé"),v==="revenu"?"À faire":"Info"):""}; }
 /* sorti du coffre trop vite : le chèque d'acompte y retourne */
 async function auCoffre(x,id){ var a=unAcompte(x,id), fr=await frais(a); if(fr) return {ok:false,msg:fr}; if(!a||!aDeposer(a)||a.type!=="Acompte"||a.mode!=="Chèque") return {ok:false,msg:"Seul un chèque d'acompte pas encore en remise retourne au coffre."};
  if(S.live){ var n=String(a.note||"").replace(A_DEPOSER,"").replace(A_NOTER,"").replace(/ {2,}/g," ").trim();
   try{ await patcher(a.sp,{Statut:"Gardé",Note:n},n?[]:["Note"],a.tag); }catch(err){ return echec(err); } a.note=n; }
  a.etat="garde"; a.deposer=false; a.marque=false; garder(); return {ok:true,msg:S.live?await journal(x,"Acompte de "+eur(a.montant)+" : remis au coffre","Info"):""}; }
 /* « C'est noté dans AVA » : la ligne se ferme (à la main, tant que l'appli ne lit pas AVA) */
 async function noteAva(x,id){ var a=unAcompte(x,id), fr=await frais(a); if(!a) return {ok:false,msg:"Acompte introuvable."}; if(fr) return {ok:false,msg:fr}; if(S.live&&a.ava) return {ok:true,msg:""};
  if(S.live){ var p=par(), n=noteAjout(String(a.note||"").replace(A_NOTER,"").replace(/ {2,}/g," "),"[Noté dans AVA le "+auj()+(p.q?" · "+p.q:"")+"]"), c=S.cols&&S.cols[col("SaisiAVA")]||{};
   try{ await patcher(a.sp,{Note:n,SaisiAVA:c.boolean?true:c.choice&&choixOk("SaisiAVA","Oui")?"Oui":undefined},[],a.tag); }catch(err){ return echec(err); }
   a.note=n; a.ava=true; a.marque=false; return {ok:true,msg:await journal(x,quoi(a)+" de "+eur(a.montant)+" noté dans AVA","Fait")}; }
  a.ava=true; a.marque=false; garder(); return {ok:true,msg:""}; }
 /* la facture est plus récente que prévu : J+28 repart de sa date */
 async function dateFacture(x,id,iso){ var a=unAcompte(x,id); if(!a) return {ok:false,msg:"Acompte introuvable."};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||"")||iso>jIso(0)||iso<plus(a.date,-60)) return {ok:false,msg:"Vérifiez la date de la facture."};
  if(S.live){ try{ await patcher(a.sp,{DateFacture:isoJ(iso)}); }catch(err){ return echec(err); }
   a.facture=iso; return {ok:true,msg:await journal(x,"Facture du "+dTxt(iso)+" : acompte de "+eur(a.montant)+" à trancher le "+dTxt(echeance(a)),"Info")}; }
  a.facture=iso; garder(); return {ok:true,msg:""}; }
 /* 16/12 12 h 28 (l'agence, carte « Oui, construis-le ») : noter un acompte pose aussi un rendez-vous à J+28, 9 h, dans le calendrier
    Outlook de contact@ (on ouvre forcément les mails). Seulement avec le compte contact@ ; jamais en ?demo (la page n'est pas en direct) ;
    sans accord du calendrier, rien n'est posé et on le dit. Quand l'acompte est rendu / déposé / détruit, le rendez-vous est retiré. */
 var SC_CAL=["Calendars.ReadWrite"], CAT_ENC="Encaissements PF", GR="https://graph.microsoft.com/v1.0/";
 async function jetonCal(){ var t=await S.token(SC_CAL,false), m=await gx("GET",GR+"me?$select=userPrincipalName,mail",t);
  if(String((m&&(m.mail||m.userPrincipalName))||"").toLowerCase()!==BOX) throw new Error("autre compte"); return t; }
 function sujetJ28(x){ return "🔔 Acompte "+nomSP(x.nom)+" : rendre, déposer ou détruire"; }
 async function rappelJ28(x,l){ if(S.test) return " · 📅 mode test : pas de rappel Outlook"; try{ var t=await jetonCal(), b=new Date((l.facture||l.date)+"T09:00:00"); b.setDate(b.getDate()+28);
   var p=function(n){ return String(n).padStart(2,"0"); }, d=b.getFullYear()+"-"+p(b.getMonth()+1)+"-"+p(b.getDate());
   await gx("POST",GR+"me/events",t,{subject:sujetJ28(x),transactionId:"pfb-enc-"+(l.sp||l.id),categories:[CAT_ENC],showAs:"free",isReminderOn:true,reminderMinutesBeforeStart:0,
    body:{contentType:"text",content:"Acompte de "+eur(l.montant)+" ("+l.mode.toLowerCase()+") gardé au coffre depuis le "+String(l.date).split("-").reverse().join("/")+". À trancher dans Encaissements : Rendu, Déposé ou Détruit."},
    start:{dateTime:d+"T09:00:00",timeZone:"Europe/Paris"},end:{dateTime:d+"T09:15:00",timeZone:"Europe/Paris"}});
   return " · 📅 rappel posé le "+p(b.getDate())+"/"+p(b.getMonth()+1)+" dans le calendrier Outlook"; }
  catch(e){ console.warn("rappel J+28",e); return " · ⚠️ rappel Outlook pas posé (calendrier pas autorisé sur ce poste)"; } }
 /* un seul rendez-vous retiré : celui de CET acompte (même défunt ET même jour J+28), pas ceux des autres acomptes du même défunt */
 async function retirerJ28(x,a){ try{ var t=await jetonCal(), s=sujetJ28(x), d=echeance(a);
   var r=await gx("GET",GR+"me/events?$filter="+encodeURIComponent("categories/any(c:c eq '"+CAT_ENC+"')")+"&$select=id,subject,start&$top=50",t);
   var e=(r&&r.value||[]).filter(function(e){ return e.subject===s&&String((e.start||{}).dateTime||"").slice(0,10)===d; })[0];
   if(e) await gx("DELETE",GR+"me/events/"+encodeURIComponent(e.id),t); }catch(e){ console.warn("rappel J+28 retiré",e); } }
 /* facture réglée ? Rendu / À la banque / Détruit. À la banque = il entre dans la prochaine remise (24/12/2026). */
 async function finAcompte(x,id,v){ var a=unAcompte(x,id), fr=await frais(a); if(!a) return {ok:false,msg:"Acompte introuvable."}; if(fr) return {ok:false,msg:fr}; if(S.live&&(a.etat!=="garde"||a.annule)) return {ok:false,msg:"Déjà tranché sur un autre poste."};
  var T={rendu:["Rendu (soldé)","Rendu contre signature le "+auj(),"rendu contre signature"],depose:["Dans remise","Sorti du coffre le "+auj(),"sorti du coffre, à déposer à la banque"],detruit:["Détruit (accord)","Détruit avec accord écrit le "+auj(),"détruit avec accord écrit"]}[v];
  if(!T) return {ok:false,msg:"Choix inconnu."};
  if(S.live){ var p=par(), n=noteAjout(a.note,T[1]+(p.q?" ("+p.q+")":"")+"."+(v==="depose"?" "+A_DEPOSER+" "+A_NOTER:""));
   try{ await patcher(a.sp,{Statut:T[0],Note:n},[],a.tag); }catch(err){ return echec(err); }
   a.note=n; retirerJ28(x,a); }
  a.etat=v; a.fin=jIso(0); if(v==="depose"){ a.ava=false; a.marque=true; a.deposer=true; }
  if(S.live) return {ok:true,msg:await journal(x,"Acompte de "+eur(a.montant)+" : "+T[2],"Fait")};
  garder(); return {ok:true,msg:""}; }
 async function trancher(x,id,v){ var d=x.deb.filter(function(k){ return k.id===id; })[0]; if(!d) return {ok:false,msg:"Débours introuvable."};
  if(S.live){ var p=par(), mk="["+(v==="fait"?"Refacturé ✓":"Pas à refacturer")+" le "+auj()+(p.q?" · "+p.q:"")+"]", R=v==="fait"?"Refacturé":"Pas à refacturer";
   try{ if(d.sp) await patcher(d.sp,{Refacturation:R,Note:noteAjout(d.note||("Débours : "+d.lib+(d.four&&!col("Fournisseur")?" · Fournisseur : "+d.four:"")),mk)});
    else{ var r=await poster({Title:nomSP(x.nom),Motif:"Débours",Montant:d.montant||undefined,DateEnc:isoJ(jIso(0)),Agence:x.agence||undefined,Fournisseur:d.four||undefined,Refacturation:R,
      Note:"Débours : "+d.lib+(d.four&&!col("Fournisseur")?" · Fournisseur : "+d.four:"")+(d.auto?" (noté tout seul avec le bon)":"")+" "+mk}); d.sp=+r.id; } }
   catch(err){ return echec(err); }
   d.etat=v; var j=await journal(x,"Débours « "+d.lib+" »"+(d.montant?" ("+eur(d.montant)+")":"")+" : "+(v==="fait"?"refacturé ✓":"pas à refacturer"),"Fait");
   return {ok:true,msg:j}; }
  d.etat=v; garder(); return {ok:true,msg:""}; }
 async function ajouterDeb(x,d){ if(!String(d.lib||"").trim()||!(+d.montant>0)) return {ok:false,msg:"Indiquez quoi et combien."};
  var l={id:"d"+Date.now(),lib:String(d.lib).trim(),montant:+d.montant,four:String(d.four||"").trim(),etat:""};
  if(S.live){ var p=par(), n="Débours : "+l.lib+(l.four&&!col("Fournisseur")?" · Fournisseur : "+l.four:"")+(p.note?" · "+p.note:"");
   try{ var r=await poster({Title:nomSP(x.nom),Motif:"Débours",Montant:l.montant,DateEnc:isoJ(jIso(0)),Agence:x.agence||undefined,Fournisseur:l.four||undefined,
     Refacturation:"À trancher",RecuPar:p.recu||undefined,Note:n}); l.sp=+r.id; l.id="s"+r.id; l.note=n; }catch(err){ return echec(err); }
   x.deb.push(l); if(S.L.indexOf(x)<0) S.L.push(x);
   var j=await journal(x,"Débours « "+l.lib+" » de "+eur(l.montant)+" avancé pour la famille · à refacturer ou pas","Info");
   return {ok:true,msg:j}; }
  x.deb.push(l); garder(); return {ok:true,msg:""}; }

 /* 24/12/2026 — ce que la banque attend, pour « À faire » de l'accueil : une ligne par geste, jamais une ligne par chèque.
    Rien tant que le plus ancien a moins de 7 jours. Rend [{cle, titre, sous, hash, bouton}]. */
 function banqueAFaire(L){ var P={}, M={}, I=[], r=[]; L.forEach(function(x){ x.enc.forEach(function(e){ if(e.annule) return; var ag=e.agence||x.agence||"";
    if(e.impaye) I.push({x:x,e:e}); else if(aDeposer(e)) (P[ag]=P[ag]||[]).push(e); else if(e.numRemise) (M[e.numRemise]=M[e.numRemise]||[]).push(e); }); });
  var tot=function(l){ return eur(l.reduce(function(s,e){ return s+Math.round((+e.montant||0)*100); },0)/100); };
  I.forEach(function(k){ r.push({cle:"i"+k.e.id,titre:"Chèque revenu impayé : "+k.x.nom,sous:eur(k.e.montant)+" · à corriger aussi dans AVA",hash:"#defunt="+encodeURIComponent(k.x.nom),bouton:"Voir"}); });
  Object.keys(P).sort().forEach(function(a){ var l=P[a], v=Math.max.apply(0,l.map(function(e){ return jours(e.date); })); if(v>=7) r.push({cle:"p"+a+l.length,titre:tot(l)+" à déposer à la banque",sous:[a,"le plus ancien attend depuis "+v+" jours"].filter(Boolean).join(" · "),hash:"#remise"+(a?"&agence="+encodeURIComponent(a):""),bouton:"Préparer"}); });
  Object.keys(M).sort().forEach(function(n){ var l=M[n], porte=l.some(function(e){ return !e.deposeLe; }); if(porte||l.some(function(e){ return !e.ava&&e.etat!=="rejete"; })) {
    var c=porte&&l.every(function(e){ return e.confie; })&&l[0].confie, v=c?jours(c.le):0, qui=banquier(); if(c&&v<7) return;   // confiée depuis peu : rien à rappeler
    r.push({cle:"r"+n+(c?"c":porte?"p":"a"),titre:c?tot(l)+" "+chez(c).replace(/^./,function(z){ return z.toLowerCase(); }):"Remise "+n+(porte?(qui?" à confier à "+qui:" à porter à la banque"):" à noter dans AVA"),sous:c?"Remise "+n+" · confiée il y a "+v+" jours · déposée ?":tot(l),hash:"#remise="+encodeURIComponent(n),bouton:"Voir"}); } });
  return r; }

 /* ---------- ce dont lib/remise.js a besoin ---------- */
 var outils={S:S,patcher:patcher,journal:journal,noteAjout:noteAjout,isoJ:isoJ,nomSP:nomSP,cle:cle,quoi:quoi,A_DEPOSER:A_DEPOSER,col:col,choixOk:choixOk,auj:auj,quiEst:quiEst,relire:function(){ return S.live?charger({token:S.o&&S.o.token,test:S.test,interactive:true}):Promise.resolve(CACHE); }};

 /* ---------- le bloc « À refacturer » (page Encaissements et page du défunt) ---------- */
 function htmlDebours(x){ if(!x.deb.length) return "";
  return x.deb.map(function(d){ var t=d.etat==="fait"?'<span class="encSt ok">✓ Refacturé</span>':d.etat==="non"?'<span class="encSt inf">Pas à refacturer</span>'
    :'<span class="encG"><button type="button" class="encB p" data-refa="'+esc(d.id)+'">Refacturé ✓</button><button type="button" class="encB" data-non="'+esc(d.id)+'">Pas à refacturer</button></span>';
   return '<div class="encD"><span class="encL"><b>'+esc(d.lib)+(d.montant?" · "+eur(d.montant):"")+'</b><small>'+esc(d.four||"")+(d.auto?" · noté tout seul avec le bon":"")+'</small></span>'+t+'</div>'; }).join(""); }
 /* apres(résultat) : rappelé après l'écriture, réussie ou non (le résultat dit pourquoi) */
 function lier(el,x,apres){ var go=function(b,id,v){ b.onclick=async function(){ el.querySelectorAll(".encB").forEach(function(k){ k.disabled=true; }); var r=await trancher(x,id,v); apres(r); }; };
  el.querySelectorAll("[data-refa]").forEach(function(b){ go(b,b.getAttribute("data-refa"),"fait"); });
  el.querySelectorAll("[data-non]").forEach(function(b){ go(b,b.getAttribute("data-non"),"non"); }); }

 var CSS=".encBloc{margin-top:22px;padding:4px 22px 6px}.encBloc .sh{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 14px;padding:16px 0 12px}.encBloc h2{margin:0;font-size:20px}"
  +".encD{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;padding:11px 0;border-top:1px solid #f0f0f2}.encL{flex:1 1 220px;min-width:0}.encL b{display:block;font-size:17px;font-weight:600}.encL small{display:block;font-size:14px;color:#6e6e73}"
  +".encG{display:flex;gap:8px;flex-wrap:wrap}.encB{min-height:44px;font:inherit;font-size:15px;font-weight:700;color:#0071e3;background:#fff;border:1.5px solid #cfe3fb;border-radius:12px;padding:9px 14px;cursor:pointer}.encB.p{background:#0071e3;color:#fff;border-color:#0071e3}.encB:disabled{opacity:.5;cursor:wait}"
  +".encSt{display:inline-flex;align-items:center;font-size:13px;font-weight:700;border-radius:980px;padding:4px 10px;white-space:nowrap}.encSt.ok{color:#187a33;background:#e9f7ed}.encSt.inf{color:#515154;background:#f0f0f2}.encSt.or{color:#8a4b00;background:#fff4e5}.encSt.run{color:#0058b0;background:#eaf3ff}"
  +".encR{font-size:17px;font-weight:600;padding:0 0 12px}.encR small{display:block;font-size:14px;font-weight:400;color:#6e6e73}.encA{display:flex;align-items:center;padding:13px 0 12px;border-top:1px solid #f0f0f2;font-size:15px;font-weight:700;color:#0071e3;text-decoration:none;min-height:44px}"
  +".encW{margin:0 0 12px;padding:10px 14px;border-radius:12px;background:#fff4e5;color:#8a4b00;font-size:15px;font-weight:600}";
 function style(){ if(document.getElementById("encCss")) return; var s=document.createElement("style"); s.id="encCss"; s.textContent=CSS; document.head.appendChild(s); }
 function pastille(s){ if(s.vide) return '<span class="encSt inf">Rien de noté</span>'; if(s.impayes.length) return '<span class="encSt or">Chèque impayé</span>'; if(s.arrives.length) return '<span class="encSt or">🔔 Acompte arrivé à J+28</span>';
  if(s.tranche) return '<span class="encSt ok">✓ tout est tranché</span>';
  if(s.deposer.length) return '<span class="encSt run">🏦 À déposer</span>';
  if(s.noter.length) return '<span class="encSt or">À noter dans AVA</span>';
  if(s.gardes.length) return '<span class="encSt run">⏳ Acompte au coffre</span>'; if(!s.ouverts.length) return '<span class="encSt inf">Retiré</span>';
  return '<span class="encSt run">'+s.ouverts.length+' débours à trancher</span>'; }
 function resume(x,s){ var n=x.enc.filter(function(e){ return e.type==="Acompte"&&!e.annule; }).length, g=x.enc.filter(function(e){ return e.type==="Paiement"&&e.suivi&&!e.annule; }).length, c=s.gardes.length+s.arrives.length;
  return [s.impayes.length?"chèque revenu impayé":"",n?n+" acompte"+(n>1?"s":""):g?"":"Aucun acompte",g?g+" règlement"+(g>1?"s":""):"",s.deposer.length?s.deposer.length+" à déposer":"",c?c+" au coffre":"",s.noter.length?s.noter.length+" à noter dans AVA":"",s.ouverts.length?s.ouverts.length+" débours à trancher":""].filter(Boolean).join(" · "); }
 /* bloc court pour dossier.html : l'état du dossier et les débours, avec un lien vers la page Encaissements.
    o : {demo, token(scopes, interactif)} ; en service la liste est lue une fois (puis gardée), jamais affirmée vide si elle est illisible. */
 var LECT=null;
 function bloc(el,nom,o){ o=o||{}; if(!el) return; style();
  var tq=""; try{ var q=new URLSearchParams(location.search); if(q.has("test")) tq=q.get("test")||"1"; }catch(e){}
  var lien=(o.base||"")+"encaissements/"+(o.demo?"?demo":tq?"?test="+encodeURIComponent(tq):"")+"#defunt="+encodeURIComponent(nom);
  var tete='<section class="card encBloc" aria-label="Acomptes"><div class="sh"><h2>Acomptes</h2>';
  if(!o.demo){
   if(!o.token&&!S.pret){ el.hidden=true; return; }
   if(!S.pret){ if(!LECT) LECT=charger({token:o.token,test:!!tq,interactive:false}).catch(function(e){ return null; });
    el.innerHTML=tete+'</div><div class="encR">Lecture des acomptes…</div></section>'; el.hidden=false;
    LECT.then(function(){ if(!S.pret){ LECT=null; el.innerHTML=tete+'</div><div class="encW">Les acomptes n\'ont pas pu être lus'+(/connect/i.test(S.erreur)?" (connexion Microsoft à refaire)":"")+' : rien n\'est affiché pour ne pas vous tromper.</div><a class="encA" href="'+esc(lien)+'">Ouvrir les acomptes de ce défunt ›</a></section>'; return; }
     bloc(el,nom,o); }); return; } }
  var L=lire(o), x=trouver(L,nom);
  if(!x||(!x.enc.length&&!x.deb.length)){ el.innerHTML=tete+'</div><div class="encR">Rien de noté pour ce défunt.</div><a class="encA" href="'+esc(lien)+'">＋ Acompte ou débours ›</a></section>'; el.hidden=false; return; }
  var s=etat(x);
  el.innerHTML=tete+pastille(s)+'</div>'
   +'<div class="encR">'+esc(resume(x,s))+'</div>'
   +(x.deb.length?'<div><b style="display:block;font-size:15px;color:#6e6e73;padding:4px 0 2px">À refacturer</b>'+htmlDebours(x)+'</div>':"")
   +(o._msg?'<div class="encW">'+esc(o._msg)+'</div>':"")
   +'<a class="encA" href="'+esc(lien)+'">Ouvrir les acomptes de ce défunt ›</a></section>';
  el.hidden=false; lier(el,x,function(r){ var k={}; for(var p in o) k[p]=o[p]; k._msg=r&&!r.ok?r.msg:(r&&r.msg?"Noté"+r.msg:""); bloc(el,nom,k); }); }

 window.PFENC={lire:lire,trouver:trouver,charger:charger,nouveau:nouveau,token:token,etat:etat,blocage:blocage,ajouterEnc:ajouterEnc,finAcompte:finAcompte,ajouterDeb:ajouterDeb,trancher:trancher,depuisJournal:depuisJournal,
  corriger:corriger,annuler:annuler,impaye:impaye,banqueAFaire:banqueAFaire,auCoffre:auCoffre,aDeposer:aDeposer,quoi:quoi,noms:function(){ return S.live?(S.noms||[]):(CACHE||[]).map(function(x){ return x.nom; }); },outils:outils,famille:famille,banquier:banquier,chez:chez,
  noteAva:noteAva,dateFacture:dateFacture,aNoter:aNoter,motMode:motMode,echeance:echeance,arrive:arrive,htmlDebours:htmlDebours,lier:lier,pastille:pastille,resume:resume,bloc:bloc,style:style,eur:eur,esc:esc,dTxt:dTxt,jIso:jIso,garder:garder,
  ESP_MAX:ESP_MAX,etatService:function(){ return {live:S.live,pret:S.pret,erreur:S.erreur,test:S.test,colonnes:!!S.cols,refacturation:!!col("Refacturation"),fournisseur:!!col("Fournisseur")}; }};
})();
