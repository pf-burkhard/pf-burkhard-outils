/* 21/12/2026 (l'agence : « que les familles soient bien au courant, des mails prédéfinis… le but, c'est d'accompagner la famille,
   que nous aussi on se rappelle qu'on doit leur envoyer les choses, qu'on leur renvoie par écrit pour qu'on ait les preuves »).
   ✉️ Mails à la famille, préparés au bon moment. RIEN ne part tout seul : une ligne arrive dans « À faire aujourd'hui »,
   « ✉️ Préparer le mail » ouvre le mail déjà écrit (modifiable), l'équipe relit et clique sur Envoyer (depuis contact@,
   signature + logo + permanence). La trace va au Journal du dossier : c'est la preuve écrite.

   Les moments (rien de nouveau à remplir pour l'équipe : tout vient de ce qui existe déjà) :
     ⚱️ urne      : une crémation du Planning, à partir du lendemain (« À partir d'aujourd'hui, nous pouvons organiser la suite
                    pour son urne. »), tant qu'aucune ligne d'urne n'est posée au Planning. Jamais de date proposée (l'agence 21/12).
     📅 rdvurne   : une ligne d'urne posée au Planning (Inhumation d'urne, Columbarium, Dispersion, Scellement) : on confirme par
                    écrit le jour, l'heure et le lieu que la famille a choisis.
     🪦 gravure   : gravure « Faite, famille à prévenir » (ou facture JS reçue) ; le texte gravé vient du bon envoyé à JS
                    (Journal « Bon gravure envoyé à JS Gravure », Motif texte=…).
     🖼️ medaillon : médaillon « Posé, famille à appeler ».
     🪨 travaux   : facture Keskastel reçue = travaux au cimetière terminés.
     🖼️ ebauche   : médaillon « Ébauche à valider » (l'ébauche se joint au mail).
     📖 guide     : 23/12/2026 (carte « Oui, en essai » de l'agence) : le livret « Après les obsèques », le lendemain des obsèques. Crémation : pas de ligne
                    en plus, il part avec le mail de l'urne (l.guide) ; la ligne ne vient que si l'urne a été réglée sans mail. Une seule fois par famille.
   Gravure, médaillon posé, travaux : ce sont les lignes de « À appeler » (lib/appels.js). Le mail ferme l'étape comme un appel
   (même écriture, libellé « Famille prévenue par mail : … »).
   Urne, rendez-vous, ébauche : trace « Mail à la famille : … », « Lettre à la famille : … » ou « Famille appelée, sans écrit : … » (Etape MAIL).
   Le mail de la famille : le dernier « mail=… » noté au Journal pour ce défunt (récap, rappel, ces mails) ; sinon on le tape une fois.
   Page blanche : seulement ce qui arrive à partir du 20/12/2026. ?demo : exemples inventés, rien n'est lu ni écrit, rien ne part.
   ?test : seulement les défunts « SUPPRIMER TEST … ». Aucun nom écrit en dur.

   22/12/2026 (l'agence : « on appelle le client et on renvoie une confirmation par mail ») : les textes, la fenêtre et la lettre sont dans
   lib/confirmation.js. « Appelée » ouvre la confirmation déjà écrite (l'appel et l'écrit se notent ensemble) ; « ✉️ Mail seul » = sans appel.
     📮 lettre   : une lettre imprimée reste ici jusqu'à « Postée ou remise ✓ » (Motif lettre=… / remise=…).
     📭 refus    : un mail revenu « Non remis », ou retenu par l'anti-spam d'une mairie (lib/mail-refuse.js).

   23/12/2026 (l'agence : « pour moins encombrer… relance urne, tac, t'appuies dessus, ça ouvre ce qu'il faut faire ») : UNE ligne « Urnes à relancer »
   (type "urnes") pour toutes les familles à relancer pour l'urne, celles de Suivis › Urnes (PFURNE.toutes, même nombre) ; elle ouvre Suivis dessus.

   PFMAILSFAM.calculer({plan, jou, inf, appels, med, maintenant, test}) → lignes (simple calcul, testable)
   PFMAILSFAM.monter({box, demo, test, jeton, qui}) */
(function(){
 "use strict";
 if(window.PFMAILSFAM) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var DRIVE="https://graph.microsoft.com/v1.0/me/drive/items/", WB="01JXB5GZ63GBHOM3ZYNJGI26FKQ2CFPJ6H";   // Suivi_Gravures_Medaillons_Urnes (OneDrive de contact@), comme lib/appels.js
 var DEBUT=new Date(2026,11,20), URN=["Inhumation d'urne","Columbarium","Dispersion","Scellement sur monument"];
 var LIB={urne:"Mail à la famille : urne à organiser",rdvurne:"Mail à la famille : rendez-vous de l'urne",ebauche:"Mail à la famille : ébauche du médaillon"};
 var PAR_MAIL={gravure:"Famille prévenue par mail : gravure terminée",medaillon:"Famille prévenue par mail : médaillon posé",travaux:"Famille prévenue par mail : travaux au cimetière terminés"};
 var BASE=(function(){ try{ var s=document.currentScript&&document.currentScript.src; return s?new URL("../",s).href:""; }catch(e){ return ""; } })();
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var VIDE={FACTURE:1,SUPPRIMER:1,TEST:1};
 var cle=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(function(x){ return x&&!VIDE[x]; }).sort().join(" "); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var jma=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); };
 var debut=function(d){ var x=new Date(d); x.setHours(0,0,0,0); return x; };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var jourTxt=function(d){ return JOURS[d.getDay()]+" "+(d.getDate()===1?"1er":d.getDate())+" "+MOIS[d.getMonth()]; };
 var heureTxt=function(d){ return d.getHours()||d.getMinutes()?d.getHours()+" h"+(d.getMinutes()?" "+z(d.getMinutes()):""):""; };
 var motif=function(m,k){ var r=S(m).split(";").map(function(x){ return x.split("="); }).find(function(x){ return S(x[0])===k; }); return r?S(r.slice(1).join("=")):""; };
 var garde=function(n,test){ return test?/SUPPRIMER/i.test(n):!/SUPPRIMER/i.test(n); };
 var nomPropre=function(s){ return S(s).replace(/^SUPPRIMER TEST\s+/i,"").replace(/^⚠️\s*SUPPRIMER\s*-\s*/i,"").replace(/^facture\s+/i,""); };
 function prenomNom(s){ return window.PFAPPELS&&window.PFAPPELS.prenomNom?window.PFAPPELS.prenomNom(nomPropre(s)):nomPropre(s); }

 /* « Mme Marie LAMBERT, fille » → « Madame LAMBERT » (même règle que le récap de l'Info de dossier) */
 function salut(fam){ var f=S(fam).split(",")[0].trim(), m=f.match(/^(Mme|Madame|Mlle)\.?\s+(.*)$/i), c="Madame";
  if(!m){ m=f.match(/^(M\.|Mr\.?|Monsieur)\s+(.*)$/i); c="Monsieur"; } if(!m) return "";
  var w=m[2].trim().split(/\s+/), maj=w.filter(function(x){ return x.length>1&&x===x.toUpperCase(); }); return c+" "+(maj.length?maj.join(" "):w[w.length-1]); }
 function lieuUrne(type,lieu){ var L=S(lieu);
  if(type==="Columbarium") return "Columbarium"+(L?" du cimetière de "+L:"");
  if(type==="Dispersion") return "Dispersion"+(L?" · "+L:"");
  return L?(/^cimeti/i.test(L)?L:"Cimetière de "+L):""; }

 var CF=window.PFCONFIRME;
 /* la dernière adresse de la famille notée au Journal (J = ses lignes) ; jamais celle qui a été refusée depuis (« refusee=… », lib/mail-refuse.js) */
 function adresse(J){ var q=function(f){ return Date.parse(f.Quand||0)||0; }, L=J.filter(function(f){ return motif(f.Motif,"mail"); }).sort(function(x,y){ return q(y)-q(x); });
  var f=L.find(function(f){ var a=motif(f.Motif,"mail").toLowerCase(); return !J.some(function(x){ return motif(x.Motif,"refusee").toLowerCase()===a&&q(x)>q(f); }); }); return f?motif(f.Motif,"mail"):""; }
 /* ce que le Journal et l'Info de dossier savent d'un défunt : à qui écrire, comment le saluer */
 function fiche(l,n,J,I){ var k=cle(n), c=I.filter(function(f){ return f.Title&&cle(f.Title)===k; }), f=c.length===1?c[0]:{};
  var dernier=function(cl,ok){ return J.filter(function(x){ return cle(x.Title)===k&&motif(x.Motif,cl)&&(!ok||ok(x)); }).sort(function(x,y){ return Date.parse(y.Quand||0)-Date.parse(x.Quand||0); }).map(function(x){ return motif(x.Motif,cl); })[0]||""; };
  l.defunt=prenomNom(f.Title||n); l.nomDossier=S(f.Title||n); l.civ=S(f.Civilite); l.salut=salut(f.Famille); l.famille=S(f.Famille); l.numero=S(f.FamilleTel); l.cimetiere=l.cimetiere||S(f.Cimetiere);
  if(!l.numero&&c.length<2&&window.PFTELFAM){ var tf=PFTELFAM.de(l.nomDossier); if(tf&&tf.n){ l.numero=tf.n; l.numDos=1; if(!l.famille){ l.famille=tf.qui; l.salut=salut(tf.qui); } } }   /* 30/12/2026 : noté sur une fiche de mission, il est dans « Dossiers » */
  l.mail=adresse(J.filter(function(x){ return cle(x.Title)===k; })); l.qui=(l.civ?l.civ+" ":"")+l.defunt;
  if(l.type==="gravure") l.texte=dernier("texte",function(x){ return x.Libelle==="Bon gravure envoyé à JS Gravure"; }); return l; }
 /* 23/12/2026 (l'agence : « 24 heures après, on appelle les gens ») : la seule règle du délai de l'urne, à lire ici partout */
 function appelUrne(cremeLe){ return new Date(+new Date(cremeLe)+864e5); }
 /* 23/12/2026 : un geste annulé (« ↩ Annuler », lib/urne-suite.js) reste écrit au Journal, mais ne compte plus nulle part */
 function vivantes(J){ var A={}; J.forEach(function(f){ var x=motif(f.Motif,"annule"); if(x) A[x]=1; }); return J.filter(function(f){ var g=motif(f.Motif,"geste"); return !(g&&A[g])&&!motif(f.Motif,"annule"); }); }
 /* 📖 le guide est-il dû ? la dernière étape des obsèques est passée (la veille ou avant, 14 jours au plus) et il n'est jamais parti.
    P et J : champs du Planning et du Journal (J complet : un mail parti ne se rattrape pas, même si le geste a été annulé) */
 var DEBUT_GUIDE=new Date(2099,0,1),   /* 28/12/2026 : le guide attend la relecture à l'agence (choix du 23/12). Le jour du « c'est bon » : mettre la date du jour ici */
   OBSQ=["Cérémonie","Convoi","Crémation","Inhumation"];   
 function guideDu(nom,P,J,now,depuis){ var k=cle(nom), q=P.filter(function(f){ return f.Statut!=="Annulé"&&OBSQ.indexOf(f.TypeInter)>=0&&cle(f.Title)===k&&!isNaN(Date.parse(f.Quand)); }).reduce(function(m,f){ return Math.max(m,+debut(new Date(f.Quand))); },0), auj=+debut(now||new Date());
  if(!k||!q||q>=auj||q<+(depuis||DEBUT_GUIDE)||auj-q>14.5*864e5) return null;
  return J.some(function(f){ return cle(f.Title)===k&&motif(f.Motif,"guide")==="1"; })?null:new Date(q); }
 function ligneGuide(nom,q,J,I){ return fiche({k:"guide:"+cle(nom),type:"guide",ico:"📖",titre:"Guide à envoyer",sous:"Obsèques "+jourTxt(q)},nom,J,I); }
 /* ---------- le calcul : qui prévenir aujourd'hui ---------- */
 function calculer(a){
  var now=a.maintenant||new Date(), auj=debut(now), test=!!a.test, out=[];
  var J0=(a.jou||[]).map(function(x){ return x.fields||x; }), J=vivantes(J0), P=(a.plan||[]).map(function(x){ return x.fields||x; }).filter(function(f){ return f.Statut!=="Annulé"&&garde(f.Title,test); });
  var I=(a.inf||[]).map(function(x){ return x.fields||x; });
  var trace=function(n,lib,jour){ var k=cle(n); return J.some(function(f){ return cle(f.Title)===k&&(f.Libelle===lib||(CF&&CF.sujet(f.Libelle)===CF.sujet(lib)))&&(!jour||motif(f.Motif,"jour")===jour); }); };
  var ajouter=function(l,n){ out.push(fiche(l,n,J0,I)); };   /* J0 : une adresse reste bonne même si le geste a été annulé */
  var vu={};
  /* ⚱️ urne : crémation faite (veille ou avant, depuis le 20/12, 14 jours au plus), pas encore d'urne au Planning */
  P.filter(function(f){ return f.TypeInter==="Crémation"; }).forEach(function(f){ var q=new Date(f.Quand); if(isNaN(q)) return;
   var j=debut(q); if(j>=auj||j<DEBUT||auj-j>14*864e5) return; var k=cle(f.Title); if(!k||vu["u"+k]) return; vu["u"+k]=1;
   if(P.some(function(x){ return URN.indexOf(x.TypeInter)>=0&&cle(x.Title)===k; })) return;
   if(trace(f.Title,LIB.urne)||trace(f.Title,LIB.rdvurne)) return;
   /* pas jointe : la ligne revient 7 jours après, une seule fois */
   var E=J.filter(function(x){ return cle(x.Title)===k&&motif(x.Motif,"urne")==="essai"&&motif(x.Motif,"geste"); }), rv=E.map(function(x){ return motif(x.Motif,"revient"); }).sort().pop();
   if(E.length>=2||rv&&new Date(rv+"T00:00")>now) return;
   ajouter({k:"urne:"+k,type:"urne",ico:"⚱️",cremeLe:q,titre:"Urne à organiser",sous:E.length?"2e appel":"Crémation "+jourTxt(q)},f.Title); });
  /* 📅 rendez-vous de l'urne : posé au Planning, à venir (60 jours au plus) */
  P.filter(function(f){ return URN.indexOf(f.TypeInter)>=0; }).forEach(function(f){ var q=new Date(f.Quand); if(isNaN(q)||debut(q)<auj||q-auj>60*864e5) return;
   var k=cle(f.Title), jr=jma(q); if(!k||vu["r"+k+jr]) return; vu["r"+k+jr]=1;
   if(trace(f.Title,LIB.rdvurne,jr)) return;
   ajouter({k:"rdv:"+k+":"+jr,type:"rdvurne",grav:window.PFOUBLI?PFOUBLI.phraseMail(f.TypeInter,f.Title,J):"",ico:"📅",quand:q,jour:jr,lieu:lieuUrne(f.TypeInter,f.Lieu),titre:"Rendez-vous de l'urne",sous:"📅 "+jourTxt(q)+(heureTxt(q)?" · "+heureTxt(q):"")},f.Title); });
  /* 📖 le guide : avec le mail de l'urne s'il y en a un à écrire, sinon sa propre ligne */
  P.forEach(function(f){ var k=cle(f.Title); if(!k||vu["g"+k]) return; vu["g"+k]=1; var q=guideDu(f.Title,P,J0,now,a.debutGuide); if(!q) return;
   var U=out.filter(function(l){ return (l.type==="urne"||l.type==="rdvurne")&&cle(l.nomDossier)===k; }); if(U.length){ U.forEach(function(l){ l.guide=q; }); return; }
   out.push(ligneGuide(f.Title,q,J0,I)); });
  /* 🪦 gravure · 🖼️ médaillon posé · 🪨 travaux : les lignes de « À appeler » (déjà « page blanche » là-bas) */
  (a.appels||[]).forEach(function(l){ if(l.etat!=="todo"||l.vieux||!garde(l.brut,test)) return;
   var ty=l.src==="gravure"||(l.src==="liste"&&l.court==="gravure terminée")?"gravure":l.src==="medaillon"||(l.src==="liste"&&l.court==="médaillon posé")?"medaillon":l.src==="liste"&&l.court==="travaux au cimetière terminés"?"travaux":"";
   if(!ty) return; var n=l.defunt||l.nom; if(/\bfactures?\b/i.test(S(n))&&!/[A-ZÀ-Ý]{2,}/.test(S(n))) return;   /* 23/12 : « Nos dernières factures » n'est pas une famille */
   ajouter({k:"app:"+l.k,type:ty,ico:ty==="gravure"?"🪦":ty==="medaillon"?"🖼️":"🪨",ligne:l,
    titre:ty==="gravure"?"Gravure finie":ty==="medaillon"?"Médaillon posé":"Travaux terminés",sous:ty==="gravure"?"Rappeler la famille":""},n); });   /* 24/12 (l'agence : « une annonce à l'accueil quand la gravure elle est finie… rappeler la famille ») */
  /* 🖼️ ébauche du médaillon à valider : seulement les médaillons entrés dans l'appli depuis le 20/12 (ligne au Journal).
     22/12 : l'épreuve arrivée de DT Céramique (a.mde, posée par le flux) est rattachée ; DT ne donne que le n° de commande :
     un seul médaillon en attente = c'est lui ; plusieurs = une ligne « C'est pour qui ? ». */
  var EP=window.PFEPREUVE, att=[], pris={};
  J.forEach(function(f){ var n=f.Etape==="EPR"&&motif(f.Motif,"recue"); if(n&&n!=="1") pris[n]=1; });
  var libre=(a.mde||[]).filter(function(x){ return x.num&&!pris[x.num]&&Date.parse(x.quand)>=+DEBUT&&now-Date.parse(x.quand)<45*864e5; });
  (a.med||[]).forEach(function(m){ if(!garde(m.nom,test)) return; var k=cle(m.nom); if(!k||vu["e"+k]) return; vu["e"+k]=1;
   var L=J.filter(function(f){ return cle(f.Title)===k; });
   var recent=L.some(function(f){ return /m[ée]daillon/i.test(S(f.Libelle))&&Date.parse(f.Quand||0)>=+DEBUT; }), E=EP?EP.lire(L):null;
   if(!recent||(E?E.envoyee||E.validee:trace(m.nom,LIB.ebauche))) return;
   att.push({m:m,k:k,E:E}); });
  var sans=att.filter(function(x){ return !(x.E&&x.E.recue); });
  if(libre.length===1&&sans.length===1){ sans[0].num=libre[0].num; sans[0].recue=libre[0].quand; libre=[]; }
  att.forEach(function(x){ var rq=x.recue||(x.E&&x.E.recue&&x.E.recue.quand)||"";
   ajouter({k:"eb:"+x.k,type:"ebauche",ico:"🖼️",cimetiere:x.m.cimetiere,num:x.num||"",recue:rq,titre:rq?"Épreuve du médaillon":"Ébauche du médaillon",sous:rq?"reçue de DT Céramique"+(EP?" "+EP.quand(rq):""):""},x.m.nom); });
  if(sans.length>1) libre.forEach(function(x){ out.push({k:"mde:"+x.num,type:"eprqui",ico:"🖼️",num:x.num,titre:"Épreuve du médaillon reçue",defunt:"c'est pour qui ?",sous:"DT Céramique · commande "+x.num,qui4:sans.slice(0,4).map(function(y){ return y.m.nom; })}); });
  /* 📅 rendez-vous de l'urne pris au téléphone et confirmé à la famille, mais pas encore au Planning : sinon personne ne le voit */
  J.forEach(function(f){ if(!CF||!CF.meme(f.Libelle,"rdvurne")||!garde(S(f.Title),test)) return; var jr=motif(f.Motif,"jour"), m=/^(\d+)\/(\d+)\/(\d+)$/.exec(jr), k=cle(f.Title); if(!m) return; var q=new Date(+m[3],m[2]-1,+m[1]);
   if(q<auj||vu["pl"+k]||P.some(function(x){ return URN.indexOf(x.TypeInter)>=0&&cle(x.Title)===k; })) return; vu["pl"+k]=1;
   ajouter({k:"pl:"+k+":"+jr,type:"aplacer",ico:"📅",titre:"Urne à mettre au Planning",sous:jourTxt(q)+(motif(f.Motif,"h")?" à "+motif(f.Motif,"h"):"")},f.Title); });
  /* 📮 lettre imprimée, pas encore postée ni remise */
  var remis={}; J.forEach(function(f){ var x=motif(f.Motif,"remise"); if(x) remis[x]=1; });
  J.forEach(function(f){ var x=motif(f.Motif,"lettre"); if(!x||remis[x]||!garde(S(f.Title),test)) return; var q=new Date(f.Quand);
   ajouter({k:"let:"+x,type:"lettre",ico:"📮",let:x,sujet:CF?CF.sujet(f.Libelle)||S(f.Libelle).split(" : ").pop():"",titre:"Lettre à remettre",sous:(isNaN(q)?"":(debut(q)>=auj?"imprimée à "+(heureTxt(q)||"0 h"):"imprimée le "+jourTxt(q)))},f.Title); });
  return out; }

 /* ---------- lecture ---------- */
 async function gx(m,u,t,body){ var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},body?{"Content-Type":"application/json"}:{},m==="GET"?{Prefer:"HonorNonIndexedQueriesWarningMayFailRandomly"}:{}),body:body?JSON.stringify(body):undefined});
  if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,160)); if(r.status===202||r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 async function tout(u,t){ var L=[]; while(u){ var j=await gx("GET",u,t); (j.value||[]).forEach(function(x){ L.push(x.fields||{}); }); u=j["@odata.nextLink"]; } return L; }
 async function lireMed(t){ var r=await gx("GET",DRIVE+WB+"/workbook/tables/DossiersMedaillons/range?$select=values",t), v=r.values||[], h=(v[0]||[]).map(function(x){ return S(x).toLowerCase(); });
  var iD=h.findIndex(function(x){ return x.indexOf("défunt")===0; }), iE=h.findIndex(function(x){ return x.indexOf("étape")===0; }), iC=h.findIndex(function(x){ return x.indexOf("cimetière")===0; });
  if(iD<0||iE<0) return []; return v.slice(1).filter(function(x){ return S(x[iD])&&/bauche/i.test(S(x[iE])); }).map(function(x){ return {nom:S(x[iD]),cimetiere:iC>=0?S(x[iC]):""}; }); }
 /* les épreuves annoncées par DT Céramique : « mde|<n° de commande> » posé par le flux à l'arrivée du mail ; illisible = la ligne d'avant, rien de plus */
 async function lireMde(t){ var j=await gx("GET",G+encodeURIComponent("Suivi des actions")+"/items?$expand=fields($select=Title)&$filter=startswith(fields/Title,'mde|')&$top=200",t);
  return (j.value||[]).map(function(x){ return {num:S((x.fields||{}).Title).replace(/^mde\|/,""),quand:x.createdDateTime}; }); }
 async function lire(o){ var t=await o.jeton(["Sites.Read.All"]);
  var R=await Promise.allSettled([
   tout(G+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,Lieu,Statut)&$top=999",t),
   tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,Etape,Libelle,Etat,Motif,Par,Quand)&$top=999",t),
   tout(G+"InfoDossier/items?$expand=fields($select=Title,Civilite,Famille,FamilleTel,Cimetiere)&$top=999",t),
   window.PFAPPELS?window.PFAPPELS.lire({test:o.test,jeton:o.jeton}):Promise.resolve({lignes:[]}),
   o.jeton(["Files.ReadWrite"]).then(lireMed),
   window.PFEPREUVE?lireMde(t):Promise.resolve([]),window.PFTELFAM?PFTELFAM.dossiers(o):null]);
  var v=function(i){ return R[i].status==="fulfilled"?R[i].value:[]; };
  if(R[0].status!=="fulfilled"||R[1].status!=="fulfilled") throw new Error("Planning ou Journal illisible");
  var ap=R[3].status==="fulfilled"?R[3].value:{urnesStatut:R[3].reason&&R[3].reason.status};
  var C=calculer({plan:v(0),jou:v(1),inf:v(2),appels:ap.lignes||[],med:v(4),mde:v(5),test:o.test}); C.jou=v(1); C.inf=v(2); C.plan=v(0); C.urnes=ap.urnes?ap.urnes.values:null; C.urnesStatut=ap.urnesStatut; return C; }

 /* ---------- exemples (?demo) : noms inventés ---------- */
 function exemples(){ var h=new Date(); h.setDate(h.getDate()-1); h.setHours(11,30,0,0); var r=new Date(); r.setDate(r.getDate()+10); r.setHours(10,0,0,0);
  var A={plan:[{Title:"Henri LAMBERT",TypeInter:"Crémation",Quand:h.toISOString(),Lieu:"Sarrebruck",Statut:"Prévu"},
     {Title:"Rose MODÈLE",TypeInter:"Inhumation",Quand:h.toISOString(),Lieu:"Forbach",Statut:"Prévu"},
     {Title:"Lucie SPÉCIMEN",TypeInter:"Columbarium",Quand:r.toISOString(),Lieu:"Forbach",Statut:"Prévu"}],
   jou:(window.PFJOURNAL&&PFJOURNAL.demoLignes?PFJOURNAL.demoLignes():[]).concat([{Title:"Lucie EXEMPLE",Etape:"N5",Libelle:"Médaillon ajouté au suivi (commande DT Céramic)",Quand:new Date(Date.now()-864e5).toISOString()},{Title:"Lucie EXEMPLE",Libelle:"Récap envoyé à la famille",Motif:"mail=m.exemple@exemple.fr",Quand:new Date(Date.now()-3*864e5).toISOString()},{Title:"Jeanne MOREAU",Libelle:"Bon gravure envoyé à JS Gravure",Motif:"texte=JEANNE MOREAU / NÉE SCHMITT / 1938 – 2026",Quand:new Date().toISOString()},
     {Title:"Henri EXEMPLE",Libelle:"Récap envoyé à la famille",Motif:"mail=famille.exemple@exemple.fr",Quand:new Date(Date.now()-60*864e5).toISOString()},{Title:"Léon MODÈLE",Libelle:"Récap envoyé à la famille",Motif:"mail=mme.modele@exemple.fr",Quand:new Date(Date.now()-60*864e5).toISOString()},{Title:"Claire MODÈLE",Libelle:"Récap envoyé à la famille",Motif:"mail=famille.modele@exmple.fr",Quand:new Date(Date.now()-36e5).toISOString()},
     {Title:"Jeanne MOREAU",Libelle:"Récap envoyé à la famille",Motif:"mail=famille.moreau@exemple.fr",Quand:new Date(Date.now()-864e6).toISOString()},{Title:"Henri LAMBERT",Libelle:"Récap envoyé à la famille",Motif:"mail=mme.lambert@exemple.fr",Quand:new Date().toISOString()}]),
   debutGuide:new Date(0),inf:[{Title:"Rose MODÈLE",Civilite:"Madame",Famille:"M. Jean MODÈLE, fils"},{Title:"Henri EXEMPLE",Civilite:"Monsieur",Famille:"Mme Claire EXEMPLE, épouse",FamilleTel:"06 00 00 00 00"},{Title:"Léon MODÈLE",Civilite:"Monsieur",Famille:"Mme Alice MODÈLE, épouse",FamilleTel:"06 00 00 00 00"},{Title:"Claire MODÈLE",Civilite:"Madame",Famille:"M. Julien MODÈLE, fils"},{Title:"Lucie EXEMPLE",Civilite:"Madame",Famille:"M. Marc EXEMPLE, fils"},{Title:"Henri LAMBERT",Civilite:"Monsieur",Famille:"Mme Marie LAMBERT, épouse",FamilleTel:"06 00 00 00 00"},{Title:"Lucie SPÉCIMEN",Civilite:"Madame",Famille:"M. Paul SPÉCIMEN, fils"},
     {Title:"Jeanne MOREAU",Civilite:"Madame",Famille:"Mme Claire MOREAU, fille",Cimetiere:"Stiring-Wendel"},{Title:"Anne EXEMPLE",Civilite:"Madame",Famille:"M. Louis EXEMPLE, époux",Cimetiere:"Morsbach"}],
   med:[{nom:"Lucie EXEMPLE",cimetiere:"Forbach"}],mde:[{num:"4821",quand:(function(){ var x=new Date(); x.setMinutes(x.getMinutes()-35); return x.toISOString(); })()}],
   appels:[{k:"g:1",src:"gravure",brut:"Jeanne MOREAU",nom:"Jeanne MOREAU",court:"gravure terminée",etat:"todo"},{k:"m:1",src:"medaillon",brut:"Anne EXEMPLE",nom:"Anne EXEMPLE",court:"médaillon posé",etat:"todo"}]};
  try{ var V=JSON.parse(sessionStorage.getItem("pfb_demo_urne_suite")||"{}"); Object.keys(V).forEach(function(k){ (V[k].plan||[]).forEach(function(p){ if(URN.indexOf(p.fields.TypeInter)>=0) A.plan.push(p.fields); }); }); }catch(e){}   /* le rendez-vous pris pendant la visite (lib/urne-suite.js) est au Planning */
  var D=A.jou; A.appels=A.appels.filter(function(l){ return !D.some(function(f){ return cle(f.Title)===cle(l.nom)&&S(f.Libelle).split(" : ").pop()===l.court; }); });
  var C=calculer(A); C.jou=A.jou; C.inf=A.inf; return C; }

 /* ---------- l'affichage : une ligne par famille à prévenir, dans le centre de notifications ---------- */
 function monter(o){
  var box=o.box, L=[], REF=[], dejaVu={};
  function ligneHTML(l){
   if(l.type==="eprqui") return '<div data-k="'+esc(l.k)+'"><i>'+l.ico+'</i><div><b>'+esc(l.titre)+' : '+esc(l.defunt)+'</b><span>'+esc(l.sous)+'</span></div><div class="ac">'+l.qui4.map(function(n,i){ return '<button data-eq="'+i+'">'+esc(prenomNom(n))+'</button>'; }).join("")+'</div></div>';
   if(l.type==="urnes") return urnesHTML(l); if(l.retenu) return PFREFUS.ligne(l,o);
   var B=l.type==="lettre"?'<button class="trP" data-remis="'+esc(l.k)+'">Postée ou remise ✓</button>'
    :l.type==="aplacer"?'<a href="'+esc(CF.BASE+"planning/"+(o.demo?"?demo=1":o.test?"?test=1":"")+"#defunt="+encodeURIComponent(l.defunt))+'">Planning ›</a>'
    :l.type==="guide"?'<a class="pr" href="#" data-mf="'+esc(l.k)+'">Envoyer</a>'
    :l.type==="ebauche"?'<a class="pr" href="#" data-mf="'+esc(l.k)+'">'+(l.recue?'Envoyer à la famille':'✉️ Préparer le mail')+'</a><button data-fin data-fait="'+esc(l.k)+'">Fait</button>'
    :l.type==="refus"?(l.sansNom?'<a href="'+esc(l.lien)+'" target="_blank" rel="noopener">Ouvrir le mail</a>':'<a class="pr" href="#" data-ref="'+esc(l.k)+'">Corriger</a>')+'<button data-refok="'+esc(l.k)+'">✓ Réglé</button>'
    :'<a class="pr" href="#" data-tel="'+esc(l.k)+'">Appeler</a><button hidden data-ecrire data-mf="'+esc(l.k)+'">Écrire</button>';   /* 22/12 (« Faire, pas valider ») : on dit comment l'appel s'est passé ; « Écrire sans appeler » est dans la même fenêtre */
   return '<div data-k="'+esc(l.k)+'"'+(l.type==="rdvurne"&&l.quand?' data-lim="'+new Date(l.quand).toISOString()+'"':l.du?' data-jour="'+l.du.toISOString()+'" class="pfg-un"':l.type==="urne"&&l.cremeLe?' data-jour="'+appelUrne(l.cremeLe).toISOString()+'"':l.sansNom?' data-suite':'')+'><i>'+l.ico+'</i><div><b>'+esc(l.titre)+' : '+esc(l.defunt)+'</b>'+(l.sous?'<span>'+esc(l.sous)+'</span>':'')+'</div><div class="ac">'+B+'</div></div>'; }
  /* ⚱️ la ligne qui ouvre Suivis › Urnes sur les familles à relancer. Son titre ne change jamais (c'est lui que « faites » compte) ; sa clé change quand une famille
     s'ajoute : remise à plus tard, elle revient. data-garde : elle ne se retire pas de la liste (elle parle de plusieurs familles). */
  function urnesHTML(l){ var F=l.F, n=F.length, N=F.map(function(y){ return prenomNom(y.nom); }).filter(function(x,i,T){ return T.indexOf(x)===i; });
   return '<div class="pfu-l" data-k="urnes" data-cle="urnes:'+Math.round(Math.max.apply(null,F.map(function(y){ return y.le; }))/6e4).toString(36)+'" data-urnes="'+esc(F.map(function(y){ return y.k; }).join("|"))+'" data-jour="'+new Date(1).toISOString()+'" data-garde><i>⚱️</i><div><b>Urnes à relancer</b><em>'+n+' famille'+(n>1?"s":"")+'</em><span>'+esc(N.slice(0,3).join(", "))+(N.length>3?" + "+(N.length-3):"")+'</span></div><div class="ac"><a href="'+esc(CF.BASE+"suivi/"+(o.demo?"?demo=1&":o.test?"?test=1&":"?")+"t=u")+'">Faire ›</a></div></div>'; }
  /* x = les lignes lues. Déjà prévenue, ou terminée, dans le tableau : la ligne de cette famille s'en va. À relancer : elle a sa ligne, cachée derrière « Urnes à relancer » ;
     la liste la ressort si la famille a autre chose à faire ou si un collègue la propose (lib/a-faire-jeu.js). Pas encore 24 heures, ou pas au tableau : rien ne change. */
  async function grouper(x){ var a={tableau:x.urnes,jou:x.jou,plan:x.plan,test:o.test}, K={}, M;
   if(o.demo){ a=PFURNES.exemples(); a.visite=function(n){ return PFURNE.visite(n); }; try{ var g=JSON.parse(sessionStorage.getItem("pfb_demo_suivis")||"null"); if(g) a.tableau=g[WB].DossiersUrnes.values; }catch(e){} }
   else if(!x.urnes){ if(/^40[134]$/.test(x.urnesStatut)) return x; throw new Error("tableau des urnes illisible"); }   /* un compte qui n'a pas droit à ce tableau : la liste reste comme avant */
   await SUITE; var T=PFURNE.toutes(a), F=PFURNE.aFaire(T); T.forEach(function(y){ (K[y.k]=K[y.k]||[]).push(y.g); });
   M=x.filter(function(l){ var g=l.type==="urne"&&K[l.k.slice(5)]; return !g||g.some(function(y){ return y!=="att"&&y!=="fini"; }); });
   F.forEach(function(y){ var k="urne:"+y.k, l=M.find(function(z){ return z.k===k; }); if(!l) M.push(l=fiche({k:k,type:"urne",ico:"⚱️",cremeLe:y.creme?new Date(y.creme):null,titre:"Urne à organiser",sous:y.s},y.nom,x.jou||[],x.inf||[])); l.du=new Date(y.le||1); });
   /* 📖 le guide suit : l'urne n'est plus à appeler, il a sa ligne ; elle est à relancer, il part avec son mail */
   x.forEach(function(l){ if(!l.guide||M.some(function(z){ return z.nomDossier&&/^(urne|rdvurne|guide)$/.test(z.type)&&cle(z.nomDossier)===cle(l.nomDossier); })) return; M.push(ligneGuide(l.nomDossier,l.guide,x.jou||[],x.inf||[])); });
   M=M.filter(function(l){ return l.type!=="guide"||!M.some(function(z){ return z.type==="urne"&&cle(z.nomDossier)===cle(l.nomDossier); }); });
   return F.length?M.concat({k:"urnes",type:"urnes",F:F}):M; }
  /* 30/12/2026 : data-attend = depuis quand cette famille attend notre appel ; la plus ancienne ferme la liste du jour (lib/a-faire-jeu.js). Vide = on ne sait pas : elle passe après les autres.
     Seulement les lignes « Appeler », jamais un rendez-vous déjà pris. */
  function attente(l){ return l.type==="urne"?+l.du>1?+l.du:l.cremeLe?+appelUrne(l.cremeLe):"":l.ligne?+new Date(l.ligne.depuis||NaN)||"":null; }
  function dessiner(){ box.innerHTML=L.filter(function(l){ return !dejaVu[l.k]; }).map(function(l){ var h=ligneHTML(l), a=h.indexOf("data-tel=")<0?null:attente(l); return a==null?h:h.replace("<div ",'<div data-attend="'+a+'" '); }).join(""); }
  /* 23/12 : le mail annonçait une crémation, une cérémonie ou une inhumation qui a eu lieu : le renvoyer n'a plus de sens */
  function passe(r,P){ if(r.retenu) return !r.sansNom&&PFREFUS.passee(r,P.filter(function(f){ return f.Statut!=="Annulé"&&cle(f.Title)===cle(r.nomDossier); })); var m=/(crémation|cérémonie|inhumation)/i.exec(S(r.objet)), k=cle(r.nomDossier||r.nom), now=Date.now(); if(!m||!k||r.sansNom) return false;
   var Q=P.filter(function(f){ return f.Statut!=="Annulé"&&cle(f.Title)===k&&S(f.TypeInter).toLowerCase()===m[1].toLowerCase(); }); return !!Q.length&&Q.every(function(f){ return f.Statut==="Fait"||Date.parse(f.Quand)<now; }); }
  async function charger(){ var J=[], mal=false; try{ var x=o.demo?exemples():await lire(o); L=x; J=x.jou||[]; try{ L=await grouper(x); }catch(e){ console.warn("urnes à relancer",e); mal=true; } var N=L; L=REF.concat(N); dessiner(); }catch(e){ console.warn("mails familles",e); if(window.PFLU) PFLU.ko(box.id); return; }
   if(window.PFREFUS&&!o.sansRefus) try{ var R=await PFREFUS.lire(o,J,function(l,n){ return fiche(l,n,J,x.inf||[]); },(x.inf||[]).concat(x.plan||[]).map(function(f){ return S(f.Title); })); N.forEach(function(l){ if(R.some(function(r){ return !r.retenu&&r.adresse===S(l.mail).toLowerCase(); })) l.mail=""; }); REF=R.filter(function(r){ return !passe(r,x.plan||[]); }).concat(R.rate?REF.filter(function(r){ return r.retenu; }):[]); L=REF.concat(N); dessiner(); if(R.rate) throw R.rate; }
    /* 30/12 : Microsoft coupé un instant : les lignes déjà connues restent, et l'accueil dit qu'il n'a pas tout lu. Un poste sans droit sur les mails : rien, comme avant */
    catch(e){ console.warn("mails refusés",e); if(/^(429|5\d\d)\b|failed to fetch|networkerror|load failed/i.test(e.message)) mal=true; }
   if(window.PFLU) PFLU[mal?"ko":"ok"](box.id); }   /* « lue » seulement ici : un mail pas arrivé passe devant, et « Tout est fait » ne s'affiche jamais avant lui */
  var toast=CF.toast;
  function journal(l,lib,mo){ return PFJOURNAL.noter({nom:l.nomDossier||l.defunt,etape:"MAIL",libelle:lib,etat:"Fait",par:o.qui||"",motif:mo},o); }
  /* c = {voie, mail, motif, l (la ligne telle qu'envoyée : son type peut avoir changé, ex. urne → rendez-vous)} ; la ligne part, l'étape se ferme */
  async function fermer(l,c){ var t=c.l||l;
   if(l.ligne){ var x=CF.SUJET[l.type], tel=t.tel, lib=c.voie==="mail"?(tel?"Famille appelée, confirmé par mail : "+x:PAR_MAIL[l.type]):c.voie==="lettre"?(tel?"Famille appelée, lettre imprimée : "+x:"Lettre à la famille : "+x):"Famille appelée, sans écrit : "+x;
    var r=o.demo?{ok:true}:await window.PFAPPELS.appele(l.ligne,{jeton:o.jeton,qui:o.qui,lib:lib,motif:c.motif}); if(!r.ok&&!r.deja) throw new Error(r.msg||"étape pas fermée");
    if(r.fil===false||r.deja||o.demo) await journal(l,lib,c.motif); }   /* étape déjà fermée ailleurs, ou Journal refusé : l'écrit est noté quand même */
   else { if(l.type==="ebauche"&&l.num&&window.PFEPREUVE) await PFEPREUVE.noter({nom:l.nomDossier,libelle:"Épreuve du médaillon reçue de DT Céramique",motif:"recue="+l.num},o);
    if(o.demo&&l.type==="ebauche"){ if(window.PFJOURNAL) await PFJOURNAL.noter({nom:l.nomDossier,etape:"EPR",libelle:LIB.ebauche,motif:"envoyee=1"},{}); }
    else await journal(l,CF.libelle(t.type,c.voie),c.motif);  }
   dejaVu[l.k]=1; dessiner(); if(o.apres) await o.apres(l); if(c.voie==="lettre"&&!o.seul) await charger(); }
  /* 23/12/2026 (l'agence : « que l'écran soit mieux à droite, plus facile ») : l'urne a son panneau (lib/urne-suite.js), chargé au premier toucher */
  async function urne(l){ try{ for(var i=0,F=[["PFAPPELS","appels"],["PFDEF","defauts"],["PFCIM","cimetieres"],["PFGESTES","gestes"],["PFURNE","urne-suite"]];i<F.length;i++) if(!window[F[i][0]]) await charge(F[i][1]); }catch(e){ console.warn(e); return CF.appel(l,options(l)); }
   var n=cle(l.defunt), aussi=[].slice.call(document.querySelectorAll(".haut .fb > div[data-pfpt-n]")).filter(function(x){ return cle(x.dataset.pfptN)===n&&x.getAttribute("data-k")!==l.k&&/[🪦🖼️🪨]/u.test((x.querySelector("i")||{}).textContent||""); }).map(function(x){ return (x.querySelector("i")||{}).textContent+" "+(x.querySelector("b")||{}).textContent.split(" : ")[0].toLowerCase(); });
   PFURNE.ouvrir(l,{demo:o.demo,test:o.test,jeton:o.jeton,qui:o.qui,boite:box.id,aussi:aussi,apres:charger}); }
  function charge(n){ return new Promise(function(ok,ko){ var s=document.createElement("script"); s.src=BASE+"lib/"+n+".js"; s.onload=ok; s.onerror=function(){ ko(new Error(n)); }; document.head.appendChild(s); }); }
  var SUITE=o.seul||window.PFURNE?null:charge("urne-suite"); if(SUITE) SUITE.catch(function(){});   /* demandé tout de suite, pendant que les listes se lisent */
  function options(l){ return {demo:o.demo,test:o.test,jeton:o.jeton,qui:o.qui,noter:function(c){ return fermer(l,c); }}; }
  box.addEventListener("click",function(e){
   var eq=e.target.closest("[data-eq]"); if(eq){ var x=L.find(function(y){ return y.k===eq.closest("[data-k]").dataset.k; }); if(!x) return; eq.disabled=true;
     PFEPREUVE.noter({nom:x.qui4[+eq.dataset.eq],libelle:"Épreuve du médaillon reçue de DT Céramique",motif:"recue="+x.num},o).then(charger).catch(function(){ eq.disabled=false; toast("⚠️ Pas noté : réessayez"); }); return; }
   var de=function(sel,k){ var x=e.target.closest("["+sel+"]"); return x&&L.find(function(y){ return y.k===x.getAttribute(sel); }); }, l;
   if((l=de("data-tel"))){ e.preventDefault(); if(l.type==="urne") return urne(l); if(!window.PFPLUS) return CF.appel(l,options(l));
     PFPLUS.appel({k:box.id+"|"+l.k,titre:l.titre+" : "+l.defunt,qui:l.famille,nom:l.nomDossier||l.defunt,tel:l.numero,repondu:function(){ CF.appel(l,options(l)); },autres:[{t:"Écrire sans appeler",ouvre:function(){ CF.ouvrir(l,options(l)); }}],
      rate:function(txt){ return PFJOURNAL.noter({nom:l.nomDossier||l.defunt,etape:"APPEL",etat:"Info",par:o.qui||"",libelle:"Appel à la famille : "+txt},o); }}); return; }
   if((l=de("data-mf"))){ e.preventDefault(); CF.ouvrir(l,options(l)); return; }
   var an=e.target.closest("[data-annu]"); if(an){ try{ sessionStorage.setItem("pfb_rech",an.dataset.annu); }catch(x){} return; }   /* l'Annuaire s'ouvre déjà cherché (annuaire/#rech) */
   if(o.demo&&de("data-avis")){ e.preventDefault(); toast("Exemple : l'avis s'ouvre dans Outlook"); return; }
   if((l=de("data-ref"))){ e.preventDefault(); PFREFUS.ouvrir(l,o,function(){ dejaVu[l.k]=1; dessiner(); }); return; }
   var b=e.target.closest("[data-fait],[data-remis],[data-refok]"); if(!b) return; l=L.find(function(x){ return x.k===b.closest("[data-k]").dataset.k; }); if(!l) return; b.disabled=true;
   (b.dataset.fait?fermer(l,{voie:"sans",motif:"sans mail"+(b.dataset.dit?";comment="+b.dataset.dit:"")}):b.dataset.remis?journal(l,"Lettre postée ou remise : "+l.sujet,"remise="+l.let):PFREFUS.regle(l,o))
    .then(function(){ dejaVu[l.k]=1; dessiner(); if(b.dataset.refok) PFREFUS.barre(l,o,function(){ delete dejaVu[l.k]; dessiner(); }); else toast("✓ Noté"); }).catch(function(x){ b.disabled=false; toast("⚠️ "+x.message); }); });
  if(o.seul){ L=[o.seul]; CF.ouvrir(o.seul,options(o.seul)); } else charger();
  return {charger:charger}; }
 /* 22/12 : le même mail, ouvert depuis la page du défunt (o.seul = la ligne) : {nom, civ, famille, cimetiere, mail, jeton, qui, demo, test, apres} */
 function ebauche(x){ var n=prenomNom(x.nom); return monter({box:document.createElement("div"),demo:x.demo,test:x.test,jeton:x.jeton,qui:x.qui,apres:x.apres,
   seul:{k:"eb:seul",type:"ebauche",ico:"🖼️",defunt:n,nomDossier:x.nom,civ:S(x.civ),salut:salut(x.famille),mail:S(x.mail),cimetiere:S(x.cimetiere),qui:(S(x.civ)?S(x.civ)+" ":"")+n}}); }

 /* 22/12 : « 📞 Famille prévenue ✓ » (Suivis) et « Appelé ✓ » (À faire) ouvrent la même confirmation : ce qu'il faut pour l'écrire.
    l = {type, cimetiere?} ; illisible : la fenêtre s'ouvre quand même, l'adresse se tape */
 async function contexte(nom,l,o){ var J=[], I=[]; try{ if(o.demo){ var x=exemples(); J=x.jou; I=x.inf; } else { var t=await o.jeton(["Sites.Read.All"]);
   var R=await Promise.all([tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,Etape,Libelle,Motif,Quand)&$top=999",t),tout(G+"InfoDossier/items?$expand=fields($select=Title,Civilite,Famille,FamilleTel,Cimetiere)&$top=999",t),window.PFTELFAM?PFTELFAM.dossiers(o).catch(function(){}):null]); J=R[0]; I=R[1]; } }catch(e){ console.warn("confirmation",e); }
  return fiche(l,nom,J,I); }

 window.PFMAILSFAM={guideDu:guideDu,vivantes:vivantes,appelUrne:appelUrne,adresse:adresse,lieuUrne:lieuUrne,contexte:contexte,cle:cle,motif:motif,ebauche:ebauche,calculer:calculer,mail:CF.texte,monter:monter,exemples:exemples,salut:salut,LIB:LIB,PAR_MAIL:PAR_MAIL};
})();
