/* 22/12/2026 (l'agence, carte « Le stock d'abord ») : vider le stock d'urnes, en deux temps.
     📍 « Elle est où ? » (suivi/?t=u&tab=ou) : pour chaque urne en attente, un toucher : Behren, Forbach, Crématorium, Déjà partie.
     ⚱️ « L'urne du jour » (depuis le 23/12, proposée par « Le petit plus du jour », lib/petit-plus.js) : UNE seule ligne par jour. Une urne dont la destination est choisie mais pas au Planning
        passe d'abord ; sinon la plus ancienne famille à appeler, celles dont on a le numéro d'abord. Rien le dimanche ni un jour férié.
   Seulement les urnes que « À appeler » (lib/appels.js) ne suit pas encore : aucune réception ni aucun appel noté dans le tableau.
   Après un appel noté, c'est lui qui prend la suite (rappel) : une urne n'a jamais deux lignes.
   2 appels sans réponse, à 7 jours d'écart : on n'appelle plus, l'urne reste visible dans « Elle est où ? ». La suite (courrier) n'est PAS décidée.
   Où c'est écrit : l'Excel des urnes, colonnes d'aujourd'hui (« Où est l'urne » n'accepte que « 🏠 Agence » et « 🔥 Crématorium » : l'agence
   exacte est au Journal), et le Journal : motif « urne=behren|forbach|crema|inconnue|partie|essai|choix|reflechit ».
   Numéros et dates : lus en direct dans la feuille « Archive ancien suivi urnes », sinon l'Info de dossier. Deux personnes au même nom : aucun
   numéro affiché. Aucun nom ni numéro ici (dépôt public). ?demo : exemples de lib/appels.js. ?test : seules les lignes « SUPPRIMER ».
   PFURNES.calculer({tableau, archive, inf, jou, plan, maintenant, test}) → [{…, lieu, essais, revient, etat}] (simple calcul, testable)
   PFURNES.duJour(L, maintenant, cachee) → la ligne du jour ou null
   PFURNES.monter({box, demo, test, jeton, qui}) · PFURNES.tour({box, demo, test, jeton, qui, api}) */
(function(){
 "use strict";
 if(window.PFURNES) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var ARCH="https://graph.microsoft.com/v1.0/me/drive/items/01JXB5GZ63GBHOM3ZYNJGI26FKQ2CFPJ6H/workbook/worksheets('"+encodeURIComponent("Archive ancien suivi urnes")+"')/usedRange?$select=values,text";
 var MAX=2, ECART=7, J0=Date.UTC(1899,11,30), KD="pfb_demo_urnes";
 /* [ce qu'on lit, la valeur de la liste du tableau (feuille « Listes »), le type au Planning] */
 var DEST=[["Columbarium","Inhumation en columbarium","Columbarium"],["Dans une tombe","Inhumation dans une sépulture","Inhumation d'urne"],["Scellée sur un monument","Scellement sur monument","Scellement sur monument"],["Dispersion","Dispersion","Dispersion"]];
 var LIEU={behren:["🏠","à l'agence de Behren","🏠 Agence","Behren"],forbach:["🏠","à l'agence de Forbach","🏠 Agence","Forbach"],crema:["🔥","au crématorium","🔥 Crématorium","Crématorium"],agence:["🏠","à l'agence","",""]};
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var VIDE={FACTURE:1,SUPPRIMER:1,TEST:1};
 var cle=function(s){ return norm(s).split(" ").filter(function(x){ return x&&!VIDE[x]; }).sort().join(" "); };
 var z=function(n){ return String(n).padStart(2,"0"); }, iso=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); };
 var jma=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); };
 var motif=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 var ferie=function(d){ return !!(window.PFOUBLI&&PFOUBLI.ferie(d)); }, ferme=function(d){ return !d.getDay()||ferie(d); };
 function dans(n,de){ var d=new Date(de.getFullYear(),de.getMonth(),de.getDate()+n); while(ferme(d)) d.setDate(d.getDate()+1); return d; }
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
 var nomPropre=function(s){ return window.PFAPPELS?PFAPPELS.prenomNom(s):S(s); };

 /* une date du tableau : un nombre d'Excel ou « 12/03/2025 » écrit à la main */
 function date(v){ if(typeof v==="number"&&v>20000){ var u=new Date(J0+v*864e5); return new Date(u.getUTCFullYear(),u.getUTCMonth(),u.getUTCDate()); }
  var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(S(v)); return m?new Date(+m[3],m[2]-1,+m[1]):null; }
 /* « Nom de la personne ⏎ numéro ⏎ numéro » → qui et ses numéros */
 function pouvoir(t){ var L=S(t).split(/\n/).map(S).filter(Boolean), tel=function(x){ return x.replace(/\D/g,"").length>=9; };
  return {qui:L.filter(function(x){ return !tel(x); }).join(" "),tels:L.filter(tel)}; }

 /* ---------- le calcul ---------- */
 function calculer(a){
  var v=a.tableau||[], h=(v[0]||[]).map(function(x){ return S(x).toLowerCase(); }), c=function(p){ return h.findIndex(function(x){ return x.indexOf(p)===0; }); };
  var iD=c("défunt"), iE=c("étape"), iR=c("urne reçue"), iC=c("dernier appel"), iG=c("destination"), iO=c("où est l'urne"), iK=c("clôturé le"), test=!!a.test;
  if(iD<0||iE<0||iC<0||iG<0||iO<0) throw new Error("colonnes du tableau des urnes introuvables");
  var N={}; v.slice(1).forEach(function(r){ var k=cle(r[iD]); if(k&&/SUPPRIMER/i.test(S(r[iD]))===test) N[k]=(N[k]||0)+1; });
  var AR=a.archive||[], J=(a.jou||[]).map(function(x){ return x.fields||x; }), P=a.plan||[]; if(window.PFMAILSFAM&&PFMAILSFAM.vivantes) J=PFMAILSFAM.vivantes(J);
  return v.slice(1).map(function(r,i){ return {r:r,i:i}; }).filter(function(x){ var n=S(x.r[iD]), e=norm(x.r[iE]); return n&&/SUPPRIMER/i.test(n)===test&&!S(x.r[iK])&&(/RECUPEREE|FAMILLE A APPELER/.test(e)||/CREMATION FAITE/.test(e)&&!!date(x.r[iR])); }).map(function(x){
   var r=x.r, nom=S(r[iD]), k=cle(nom), seul=N[k]===1, o={k:k,i:x.i,brut:nom,nom:nomPropre(nom),etape:S(r[iE]),dest:S(r[iG]),tels:[],qui:"",deces:null,double:!seul};
   var L=J.filter(function(f){ return cle(f.Title)===k&&!/annul/i.test(S(f.Etat))&&motif(f.Motif,"urne"); }).sort(function(p,q){ return Date.parse(q.Quand)-Date.parse(p.Quand); });
   /* où elle est : le tableau fait foi ; le Journal précise l'agence */
   var x1=S(r[iO]), l=L.find(function(f){ return /^(behren|forbach|crema|inconnue)$/.test(motif(f.Motif,"urne")); }), lj=l?motif(l.Motif,"urne"):"";
   o.lieu=lj==="inconnue"?lj:/cr[ée]ma/i.test(x1)?"crema":/agence/i.test(x1)?(lj==="behren"||lj==="forbach"?lj:"agence"):"";
   var ar=AR.filter(function(y){ return cle(y[1])===k; }), inf=(a.inf||[]).filter(function(f){ return cle(f.Title)===k; });
   if(seul&&ar.length===1){ var p=pouvoir(ar[0][2]); o.qui=p.qui; o.tels=p.tels; o.deces=date(ar[0][0]); }
   if(seul&&!o.tels.length&&ar.length<2&&inf.length===1&&S(inf[0].FamilleTel)){ o.qui=S(inf[0].Famille); o.tels=[S(inf[0].FamilleTel)]; }
   if(seul&&!o.tels.length&&ar.length<2&&inf.length<2&&window.PFTELFAM){ var tf=PFTELFAM.de(nom); if(tf&&tf.n){ o.tels=PFTELFAM.numeros(tf.n); o.telsDos=1; if(!o.qui) o.qui=(inf.length?S(inf[0].Famille):"")||tf.qui; } }   /* 30/12/2026 : le numéro d'une fiche de mission est dans « Dossiers » */
   var E=L.filter(function(f){ return motif(f.Motif,"urne")==="essai"; }); o.essais=E.length; o.revient=E.length?motif(E[0].Motif,"revient"):"";
   o.touche=L.filter(function(f){ return /^(essai|choix|reflechit)$/.test(motif(f.Motif,"urne")); }).map(function(f){ return iso(new Date(f.Quand)); });
   /* « Crémation faite » (inscrite seule par lib/urne-inscrite.js, ou par le bon) : au crématorium. Pendant 14 jours, « Urne à organiser »
      (lib/mails-familles.js) s'en occupe : ici, rien. Famille déjà jointe : 14 jours de plus pour réfléchir, sauf si elle a choisi. */
   var neuve=/CREMATION FAITE/.test(norm(r[iE])), attend=false; o.creme=neuve?date(r[iR]):null;
   if(neuve){ if(!o.lieu) o.lieu="crema"; var now=a.maintenant||new Date(), vu=J.filter(function(f){ return cle(f.Title)===k&&!/annul/i.test(S(f.Etat))&&/urne à organiser/i.test(S(f.Libelle))&&Date.parse(f.Quand)>=+o.creme; }).map(function(f){ return Date.parse(f.Quand); }).sort().pop();
    attend=now-(vu||+o.creme)<15*864e5&&!(vu&&o.dest); }
   var suivie=!neuve&&!!S(r[iR])&&!o.dest||!!S(r[iC]);
   o.etat=attend?"recente":!o.lieu?"situer":o.lieu==="inconnue"?"inconnue":o.dest?(P.some(function(f){ return f.Statut!=="Annulé"&&/^(Inhumation d'urne|Columbarium|Scellement sur monument|Dispersion)$/.test(S(f.TypeInter))&&cle(f.Title)===k; })?"planifiee":"planifier"):suivie?"suivie":o.essais>=MAX?"stop":"appeler";
   return o; }); }
 /* une seule par jour ; « cachee(clé) » = remise à plus tard : une urne à planifier laisse alors la place, un appel non */
 function duJour(L,now,cachee){ now=now||new Date(); if(ferme(now)) return null; var j=iso(now), c=cachee||function(){ return false; };
  if(L.some(function(o){ return o.touche.indexOf(j)>=0; })) return null;
  var age=function(p,q){ return (p.deces?+p.deces:9e15)-(q.deces?+q.deces:9e15)||p.i-q.i; };
  var p=L.filter(function(o){ return o.etat==="planifier"&&!c("plan:"+o.k); }).sort(age)[0]; if(p) return Object.assign({ligne:"plan"},p);
  var A=L.filter(function(o){ return o.etat==="appeler"&&(!o.revient||o.revient<=j); }).sort(function(x,y){ return (y.tels.length>0)-(x.tels.length>0)||age(x,y); })[0];
  return A&&!c("urne:"+A.k)?Object.assign({ligne:"appel"},A):null; }

 /* ---------- lecture : si le tableau, le Journal ou le Planning ne répond pas, on n'affiche rien (jamais une famille appelée deux fois) ---------- */
 async function tout(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("Microsoft "+r.status); var j=await r.json(); (j.value||[]).forEach(function(x){ var f=x.fields||{}; f.id=f.id||x.id; L.push(f); }); u=j["@odata.nextLink"]; } return L; }
 /* 23/12/2026 : Suivis › Urnes lit aussi les rendez-vous et ce que la famille a répondu (PFURNE.etat) : le Journal et le Planning lus ici, une seule fois */
 var avec=function(L,a){ L.jou=a.jou; L.plan=a.plan; L.inf=a.inf||[]; return L; };
 async function lire(o){ if(o.demo){ var X=exemples(); if(o.api) X.tableau=await PFAPPELS.urnes.lire({demo:true,api:o.api}); return avec(calculer(X),X); }
  var t=await o.jeton(["Sites.Read.All"]), f=await o.jeton(["Files.ReadWrite"]);
  var R=await Promise.allSettled([PFAPPELS.urnes.lire({jeton:o.jeton}),tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,Libelle,Etat,Motif,Quand)&$top=999",t),
   tout(G+"Planning/items?$expand=fields($select=Title,TypeInter,Statut,Quand,Lieu,Emplacement,PorteursNoms,ContactFamille)&$top=999",t),
   fetch(ARCH,{headers:{Authorization:"Bearer "+f},cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("Excel "+r.status); return r.json(); }),
   tout(G+"InfoDossier/items?$expand=fields($select=Title,Famille,FamilleTel)&$top=999",t),window.PFTELFAM?PFTELFAM.dossiers(o):null]);
  for(var i=0;i<3;i++) if(R[i].status!=="fulfilled") throw new Error("Tableau des urnes, Journal ou Planning illisible");
  var v=function(k){ if(R[k].status!=="fulfilled") console.warn("urnes",R[k].reason); return R[k].status==="fulfilled"?R[k].value:null; };
  return avec(calculer({tableau:v(0),jou:v(1),plan:v(2),archive:(v(3)||{}).values,inf:v(4),test:!!o.test}),{jou:v(1),plan:v(2),inf:v(4)}); }

 /* ---------- exemples (?demo) : le même jeu que Suivis ; ce qu'on touche reste le temps de la visite ---------- */
 function memoire(){ try{ return JSON.parse(sessionStorage.getItem(KD)||'{"x":[],"j":[]}'); }catch(e){ return {x:[],j:[]}; } }
 function garder(k,v){ try{ var m=memoire(); m[k].push(v); sessionStorage.setItem(KD,JSON.stringify(m)); }catch(e){} }
 function rejouer(T){ var h=T.values[0].map(function(x){ return S(x).toLowerCase(); }); memoire().x.forEach(function(m){ var i=T.values.findIndex(function(r,n){ return n&&norm(r[0])===norm(m.nom); }); if(i<0) return;
   Object.keys(m.vals).forEach(function(p){ var c=h.findIndex(function(x){ return x.indexOf(p)===0; }); T.values[i][c]=m.vals[p]; T.text[i][c]=typeof m.vals[p]==="number"?jma(date(m.vals[p])):m.vals[p]; }); }); return T; }
 function exemples(){ var X=PFAPPELS.exemples(), n=function(j){ return PFAPPELS.serie()-j; };
  return {tableau:rejouer(X.gmu.DossiersUrnes).values,jou:memoire().j,plan:[{id:"x1",Title:"Odile EXEMPLE",TypeInter:"Columbarium",Lieu:"Forbach",Statut:"Prévu",Quand:(function(){ var d=new Date(); d.setDate(d.getDate()+5); d.setHours(10,0,0,0); return d.toISOString(); })()}],inf:[],
   archive:[["date de décès","défunt","pouvoir"],[n(520),"EXEMPLE Simone","Mme Claire EXEMPLE\n06 00 00 00 11"],[n(470),"EXEMPLE Roger",""],[n(410),"EXEMPLE Yvette","M. Paul EXEMPLE\n06 00 00 00 12"],[n(200),"EXEMPLE Gilbert","Mme Anne EXEMPLE\n06 00 00 00 13"]]}; }

 /* ---------- écrire ---------- */
 function outils(o){
  var noter=async function(x){ if(o.demo){ garder("j",{Title:x.nom,Etat:x.etat||"Fait",Motif:x.motif,Quand:new Date().toISOString()}); return; } await PFJOURNAL.noter(x,{jeton:o.jeton}); };
  var excel=async function(l,vals){ var r=await PFAPPELS.urnes.ecrire(l,vals,{demo:o.demo,jeton:o.jeton,api:o.api}); if(!r.ok) throw new Error(r.msg); if(o.demo) garder("x",{nom:l.brut,vals:r.vals}); return r; };
  return {
   situer:async function(l,w){ var r=await excel(l,{"où est l'urne":LIEU[w][2]}); await noter({nom:l.brut,etat:"Info",libelle:"Urne "+LIEU[w][1],motif:"urne="+w}); return r; },
   inconnue:function(l){ return noter({nom:l.brut,etat:"Info",libelle:"Urne déjà partie, on ne sait pas encore où",motif:"urne=inconnue"}); },
   partie:async function(l,d){ var r=await excel(l,{"destination":d,"étape":"fin","clôturé le":"jour"}); await noter({nom:l.brut,etat:"Info",libelle:"Urne déjà partie : "+d.toLowerCase(),motif:"urne=partie"}); return r; },
   essai:function(l,t,q){ return noter({nom:l.brut,etat:"Info",libelle:"Appel pour l'urne : "+t,motif:"urne=essai;revient="+iso(q)}); },
   choix:async function(l,d){ var r=await excel(l,{"destination":d,"dernier appel":"jour","étape":"appeler"}); await noter({nom:l.brut,etape:"APPEL",libelle:"Famille appelée : urne, "+d.toLowerCase(),motif:"urne=choix"}); return r; },
   reflechit:async function(l,c){ var lib=c.voie==="mail"?"Famille appelée, confirmé par mail : ":c.voie==="lettre"?"Famille appelée, lettre imprimée : ":"Famille appelée, sans écrit : ";
    await excel(l,{"dernier appel":"jour","étape":"appeler"}); if(c.voie!=="sans") await noter({nom:l.brut,etape:"MAIL",libelle:PFCONFIRME.libelle("reflechir",c.voie),motif:c.motif});
    await noter({nom:l.brut,etape:"APPEL",libelle:lib+"urne, la famille réfléchit",motif:(c.voie==="lettre"?"ecrit=lettre":c.motif)+";urne=reflechit"}); }}; }
 function partie(l,W,fini){ PFPLUS.question({sur:l.nom,titre:"Où est-elle allée ?",choix:DEST.concat([["Rendue à la famille","Remise à la famille"]]).map(function(d){ return {t:d[0],dit:"✓ Noté : "+d[0].toLowerCase(),fn:async function(){ await W.partie(l,d[1]); fini("partie"); }}; })
   .concat([{t:"Je ne sais pas",dit:"✓ Noté. Elle reste dans la liste",fn:async function(){ await W.inconnue(l); fini("inconnue"); }}])}); }

 /* ---------- ⚱️ l'urne du jour, dans « À faire aujourd'hui » ---------- */
 function monter(o){ var box=o.box, L=[], X=null, W=outils(o), suite=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"";
  if(PFEQUIPE.est(o.qui,"fleurs")&&!o.apres) return {charger:function(){}};
  var cachee=function(k){ return !!(window.PFPLUS&&PFPLUS.cache(box.id+"|"+k)); };
  function ligne(k,def,titre,sous,bouton){ return '<div data-k="'+esc(k)+'"'+(def?' data-def="'+esc(def)+'"':"")+'><i>⚱️</i><div><b>'+esc(titre)+'</b><span>'+esc(sous)+'</span></div><div class="ac">'+bouton+'</div></div>'; }
  function dessiner(){ var n=L.filter(function(l){ return l.etat==="situer"; }).length, h=""; X=duJour(L,new Date(),cachee);
   if(n) h+=ligne("ou","",n===1?"Une urne à situer":"Où sont les urnes ?",n===1?"Un toucher":n+" à situer · un toucher chacune",'<a class="pr" href="suivi/'+(suite?suite+"&":"?")+'t=u&tab=ou">Faire le tour</a>');
   if(X) h+=X.ligne==="plan"?ligne("plan:"+X.k,X.nom,"Urne à planifier : "+X.nom,X.dest+" · "+LIEU[X.lieu][1]+(X.lieu==="crema"?", à récupérer une fois payée":""),'<a class="pr" href="dossier.html'+suite+'#defunt='+encodeURIComponent(X.nom)+'&urne='+encodeURIComponent((DEST.find(function(d){ return d[1]===X.dest; })||[])[2]||"1")+'">Planifier</a>')
    :ligne("urne:"+X.k,X.nom,"L'urne du jour : "+X.nom,LIEU[X.lieu][1].replace(/^./,function(c){ return c.toUpperCase(); })+(X.essais?" · 2e appel":""),'<a class="pr" href="#" role="button" data-voir>📞 Appeler</a>');
   box.innerHTML=h; }
  function appeler(l){ var q=dans(ECART,new Date()), der=l.essais+1>=MAX, dit=der?"✓ Noté. On n'appelle plus cette famille":"✓ Noté. On rappelle "+JOURS[q.getDay()]+" "+z(q.getDate())+"/"+z(q.getMonth()+1);
   PFPLUS.question({sur:"⚱️ "+l.nom,titre:"Comment s'est passé l'appel ?",html:'<div class="o">👪 '+esc(l.qui||"Famille")+(l.tels.length?l.tels.map(function(t){ return ' · <a href="tel:'+esc(t.replace(/[^\d+]/g,""))+'">'+esc(t)+'</a>'; }).join(""):l.double?" · deux personnes à ce nom : numéro à vérifier dans AVA":" · "+(window.PFTELFAM?PFTELFAM.montrer(l.brut,""):"numéro à chercher dans AVA"))
     +'<br>⚱️ Urne '+esc(LIEU[l.lieu][1])+(l.deces?'<br>🕊️ Décès le '+jma(l.deces):"")+'</div>',
    choix:[{t:"On m'a répondu",go:1,ouvre:function(){ repondu(l); }}].concat(["Message laissé","Pas de réponse"].map(function(t){ return {t:t,dit:dit,fn:async function(){ await W.essai(l,t.toLowerCase(),q); await charger(); }}; }),[{t:"L'urne est déjà partie",ouvre:function(){ partie(l,W,charger); }}])}); }
  function repondu(l){ PFPLUS.question({sur:"⚱️ "+l.nom,titre:"Que souhaite la famille ?",choix:DEST.map(function(d){ return {t:d[0],dit:"✓ Noté. Demain, on la planifie",fn:async function(){ await W.choix(l,d[1]); await charger(); }}; })
    .concat([{t:"Elle réfléchit",ouvre:async function(){ var j=function(sc){ return o.jeton(sc); }, x=window.PFMAILSFAM?await PFMAILSFAM.contexte(l.nom,{type:"reflechir",tel:true},{demo:o.demo,jeton:j}):{type:"reflechir",tel:true,defunt:l.nom};
      PFCONFIRME.ouvrir(x,{demo:o.demo,test:o.test,jeton:j,qui:o.qui,noter:async function(c){ await W.reflechit(l,c); await charger(); }}); }}])}); }
  box.addEventListener("click",function(e){ if(!e.target.closest("[data-voir]")) return; e.preventDefault(); if(X) appeler(X); });
  async function charger(){ try{ L=await lire(o); dessiner(); if(o.apres) o.apres(L,X); }catch(e){ console.warn("urnes",e); if(o.apres) o.apres(null,null); } }
  if(!o.apres) charger(); return {charger:charger,appeler:function(l){ if(l||X) appeler(l||X); }}; }   /* o.apres(L, l'urne du jour) : Suivis par geste (23/12) */

 /* ---------- 📍 « Elle est où ? », dans Suivis › Urnes ---------- */
 var CSS=".pfut{background:#fff;border-radius:18px;overflow:hidden}.pfut h2{font-size:15px;font-weight:700;color:#6e6e73;margin:0;padding:18px 24px 8px}.pfut .u{display:flex;align-items:center;gap:16px;padding:14px 24px;border-top:1px solid #f0f0f2}.pfut h2+.u{border-top:0}.pfut .u>div:first-child{flex:1;min-width:0}"
  +".pfut b{display:block;font-size:17px}.pfut small{display:block;font-size:15px;color:#6e6e73}.pfut .q{display:grid;grid-template-columns:repeat(4,auto);gap:8px}.pfut button{font:inherit;font-weight:600;font-size:15px;min-height:46px;padding:0 14px;border-radius:12px;border:1.5px solid #d2d2d7;background:#fff;color:#0071e3;cursor:pointer}.pfut button:disabled{opacity:.5}"
  +".pfut .q button[data-w=partie]{color:#3a3a3c}.pfut .ici{display:flex;align-items:center;gap:6px;font-weight:600;color:#1f2f4d;white-space:nowrap}.pfut .ici button{border:0;background:none;padding:0 10px}.pfut .er{color:#a85200;font-weight:600;font-size:15px}"
  +"@media(max-width:900px){.pfut h2{padding:16px 16px 6px}.pfut .u{display:block;padding:14px 16px}.pfut .q{grid-template-columns:1fr 1fr;margin-top:10px}.pfut .ici{margin-top:4px;justify-content:space-between}}";
 function tour(o){ var box=o.box, L=null, W=outils(o), ouvert={}, vu={}, FILE=Promise.resolve();
  if(!document.getElementById("pfutCss")){ var st=document.createElement("style"); st.id="pfutCss"; st.textContent=CSS; document.head.appendChild(st); }
  function dessiner(){ if(!o.actif()) return; if(!L.length){ box.innerHTML='<div class="list"><div class="vide">Aucune urne en attente.</div></div>'; return; }
   var GR=[["À situer",function(l){ return l.etat==="situer"; }],["Pas de réponse après "+MAX+" appels",function(l){ return l.etat==="stop"; }],["Partie, on ne sait pas où",function(l){ return l.etat==="inconnue"; }],["Situées",function(){ return true; }]], pris={};
   box.innerHTML='<div class="pfut">'+GR.map(function(g,i){ var x=L.filter(function(l){ return !pris[l.i]&&(vu[l.i]!=null?vu[l.i]===i:g[1](l)); }); x.forEach(function(l){ pris[l.i]=1; vu[l.i]=i; }); if(!x.length) return "";
     var n=i===0?x.filter(function(l){ return l.etat==="situer"; }).length:x.length; return '<h2>'+(i===0&&!n?"✓ Toutes les urnes sont situées":esc(g[0])+" · "+n)+'</h2>'+x.map(un).join(""); }).join("")+'</div>'; }
  function un(l){ var q=!l.lieu||ouvert[l.i]||(l.etat==="inconnue"), s=[l.deces?"décès le "+jma(l.deces):l.creme?"crémation le "+jma(l.creme):"",l.dest,l.essais?l.essais+(l.essais>1?" appels":" appel")+" sans réponse":""].filter(Boolean).join(" · ");
   return '<div class="u" data-i="'+l.i+'"><div><b>'+esc(l.nom)+'</b>'+(s?'<small>'+esc(s)+'</small>':"")+(l.err?'<span class="er" role="alert">'+esc(l.err)+'</span>':"")+'</div>'
    +(l.attend?'<div class="ici">Un instant…</div>':l.parti?'<div class="ici">✓ Déjà partie</div>':q?'<div class="q">'+["behren","forbach","crema"].map(function(w){ return '<button type="button" data-w="'+w+'">'+LIEU[w][3]+'</button>'; }).join("")+'<button type="button" data-w="partie">Déjà partie</button></div>'
     :'<div class="ici">'+LIEU[l.lieu][0]+" "+esc(LIEU[l.lieu][3]||"Agence")+'<button type="button" data-w="changer">Changer</button></div>')+'</div>'; }
  box.addEventListener("click",function(e){ var b=e.target.closest(".pfut [data-w]"); if(!b||!L) return; e.stopPropagation(); var l=L.find(function(x){ return x.i===+b.closest("[data-i]").dataset.i; }), w=b.dataset.w; if(!l) return;
   if(w==="changer"){ ouvert[l.i]=1; return dessiner(); }
   if(w==="partie") return partie(l,W,function(r){ ouvert[l.i]=0; if(r==="partie"){ l.parti=true; l.etat="partie"; } else { l.lieu="inconnue"; l.etat="inconnue"; } l.err=""; dessiner(); if(o.change) o.change(); });
   l.attend=true; l.err=""; dessiner();
   FILE=FILE.then(async function(){ try{ await W.situer(l,w); l.lieu=w; if(l.etat==="situer"||l.etat==="inconnue") l.etat="situee"; ouvert[l.i]=0; }catch(x){ l.err="Pas noté : "+(x&&x.message||x); } l.attend=false; dessiner(); if(o.change) o.change(); }); });
  (async function(){ box.innerHTML='<div class="list"><div class="vide">Chargement…</div></div>'; try{ L=await lire(o); dessiner(); }catch(e){ if(o.actif()) box.innerHTML='<div class="list"><div class="vide">Lecture impossible pour l\'instant : '+esc(e&&e.message||e)+'</div></div>'; } })(); }

 window.PFURNES={outils:outils,DEST:DEST,LIEU:LIEU,calculer:calculer,duJour:duJour,lire:lire,monter:monter,tour:tour,rejouer:rejouer,exemples:exemples};
})();
