/* 16/12/2026 (l'agence : « chaque action s'enregistre au fur et à mesure dans le dossier du défunt ») : UNE fonction commune
   pour écrire une ligne au « Journal dossiers » (liste SharePoint), visible dans « Ce qui a été fait » de dossier.html.
   Même écriture que lib/relance.js, lib/gestes.js, lib/inscrire-dossier.js (POST …/lists/Journal dossiers/items).

   Utilisation, APRÈS une action réussie (mail parti, bon imprimé, ligne de suivi écrite) :
     PFJOURNAL.noter({nom:"Prénom NOM", libelle:"Bon gravure envoyé à JS Gravure", etape:"N5", etat:"Fait"|"Info",
                      motif, preuve, dossierId}, {jeton: async (portées) => jeton d'accès});
   - Title = « Prénom NOM » (un « NOM Prénom » est remis dans l'ordre), Par = la personne de lib/qui.js, Origine « Appli », Quand = maintenant.
   - ?demo (ou promenade d'exemples, sessionStorage « pfb_demo ») : RIEN n'est écrit, aucun appel réseau.
   - ?test=… : le nom est écrit « SUPPRIMER TEST Prénom NOM » (même règle que l'Info de dossier).
   - Une seule fois : o.unique (minutes) ignore la même ligne (même défunt, même libellé) notée depuis ce poste il y a moins de N minutes
     (ex. un bon réimprimé dans la foulée).
   - 23/12 (mails partis d'Outlook) : x.par=false = personne n'est noté · x.quand = l'heure du mail · x.origine ; o.direct = une erreur est dite, la ligne
     n'attend pas sur ce poste. PFJOURNAL.changer(numéro, {Etat, Motif}) corrige une ligne déjà écrite (« Annuler »).
   - Pas de jeton ou Journal injoignable : la ligne attend sur ce poste (localStorage « pfb_journal_attente ») et part à la prochaine
     écriture réussie depuis n'importe quelle page. Rien ne se perd, rien n'est écrit deux fois (verrou entre onglets).
   Une action qui passe déjà par le flux « contact@ - Suivi des envois » (objet normé envoyé de contact@) n'appelle PAS cette fonction :
   un seul chemin par action. */
(function(){
 "use strict";
 if(window.PFJOURNAL) return;
 var URL_J="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var SC=["Sites.ReadWrite.All"], KA="pfb_journal_attente", KU="pfb_journal_derniers";
 var Q=(function(){ try{ return new URLSearchParams(location.search); }catch(e){ return new URLSearchParams(""); } })();
 function demo(){ try{ return Q.has("demo")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return Q.has("demo"); } }
 function test(){ return Q.has("test"); }
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 /* « TEST Jean » ou « Jean TEST » → « Jean TEST » : les mots en majuscules (le NOM) vont à la fin, « née X » reste derrière */
 function prenomNom(n){ n=S(window.PFNOM?PFNOM.beau(n):n).replace(/^\s*(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,""); n=n.replace(/^(monsieur|madame|mademoiselle|mme\.?|mlle\.?|melle\.?|mr\.?|m\.)\s+/i,""); var nee="", m=/\s+(née?\s+.+)$/i.exec(n); if(m){ nee=" "+m[1]; n=n.slice(0,m.index); }
  var w=n.split(" ").filter(Boolean), N=[], P=[];
  w.forEach(function(x){ (x.length>1&&x===x.toUpperCase()&&/\p{L}/u.test(x)?N:P).push(x); });
  if(!N.length||!P.length) return (w.join(" ")+nee).trim();
  return (P.join(" ")+" "+N.join(" ")+nee).trim(); }
 function qui(){ try{ return (window.PFQUI&&window.PFQUI.get())||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } }
 function lire(k){ try{ var L=JSON.parse(localStorage.getItem(k)||"[]"); return Array.isArray(L)?L:[]; }catch(e){ return []; } }
 function ecrire(k,L){ try{ if(L.length) localStorage.setItem(k,JSON.stringify(L)); else localStorage.removeItem(k); }catch(e){} }
 /* 22/12/2026 : en exemples, les mots, la mairie et les épreuves restent le temps de la visite (onglet du navigateur), pour suivre le parcours d'une page à l'autre ;
    24/12 : aussi les réponses du chemin (OBS, CONSEIL) et la fiche imprimée (FM) : le chemin avance pour de bon pendant l'essai */
 var KD="pfb_demo_jou";
 function demoLignes(){ try{ return JSON.parse(sessionStorage.getItem(KD)||"[]"); }catch(e){ return []; } }
 function demoGarder(f){ if(!/^(MOT|MAI|EPR|MAIL|PORT|SBR|BON|SERVICES|OBS|CONSEIL|CHOIX|FM|CTR|HEURE|COR|CRE|ENV|N2|N4|AVIS)$/.test(f.Etape)&&!/^Corrigé : /.test(f.Libelle)) return; f._id="ex"+Date.now().toString(36)+Math.random().toString(36).slice(2,6); try{ sessionStorage.setItem(KD,JSON.stringify(demoLignes().concat(f).slice(-40))); }catch(e){} }
 /* la ligne telle qu'elle part au Journal */
 function ligne(x){ var nom=prenomNom(x.nom); if(test()&&!/SUPPRIMER/i.test(nom)) nom="SUPPRIMER TEST "+nom;
  var f={Title:nom,DossierID:+x.dossierId||0,Etape:x.etape||"INFO",Libelle:S(x.libelle),Etat:x.etat||"Fait",Par:x.par===false?"":x.par||qui(),Quand:x.quand||new Date().toISOString(),Origine:x.origine||"Appli"};
  if(x.motif) f.Motif=S(x.motif); if(x.preuve) f.Preuve=S(x.preuve); return f; }
 async function poster(t,f){ var r=await fetch(URL_J,{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
  if(!r.ok) throw new Error("Journal "+r.status); return r.json(); }
 async function jeton(o){ if(o&&o.jeton){ var t=await o.jeton(SC); return typeof t==="string"?t:t&&t.accessToken; }
  var app=o&&(typeof o.app==="function"?o.app():o.app), a=app&&app.getAllAccounts()[0]; if(!a) throw new Error("pas connecté");
  return (await app.acquireTokenSilent({scopes:SC,account:a})).accessToken; }
 function verrou(fn){ return navigator.locks&&navigator.locks.request?navigator.locks.request("pfb-journal",fn):fn(); }
 /* les lignes en attente sur ce poste : chacune porte un numéro, retirée seulement une fois écrite */
 async function vider(t){ if(!lire(KA).length) return;   /* 29/12 : rien n'attend, on n'attend pas non plus (« le C'est fait est trop long ») */
  return verrou(async function(){ await new Promise(function(r){ setTimeout(r,300); });   /* un autre onglet vient peut-être de finir : laisser sa mise à jour de la liste arriver jusqu'ici avant de la lire */
  var L=lire(KA); for(var i=0;i<L.length;i++){ if(!lire(KA).some(function(y){ return y.u===L[i].u; })) continue;
   try{ await poster(t,L[i].f); ecrire(KA,lire(KA).filter(function(y){ return y.u!==L[i].u; })); }catch(e){ return; } } }); }
 /* x = {nom, libelle, etape, etat, motif, preuve, dossierId, par, quand, origine} ; o = {jeton(portées) | app, unique (minutes), direct}
    → {ok:true, f:la ligne avec son numéro _id} écrite · {ok:true,demo:true} rien (exemples) · {ok:false,attente:true} gardée sur le poste · {ok:true,deja:true} déjà notée */
 async function noter(x,o){ o=o||{}; x=x||{};
  if(!S(x.nom)||!S(x.libelle)) return {ok:false};
  if(demo()){ var g=ligne(x); demoGarder(g); return {ok:true,demo:true,f:g}; }
  var f=ligne(x), cle=norm(f.Title)+"|"+norm(f.Libelle)+"|"+norm(f.Motif||"");
  if(o.unique){ var D=lire(KU).filter(function(y){ return Date.now()-y.t<o.unique*6e4; });
   if(D.some(function(y){ return y.k===cle; })) return {ok:true,deja:true};
   /* 30/12/2026 : « C'est fait », « Annuler », puis « C'est fait » dans la même minute : la dernière ligne disait « remise à faire ». Fait et défait s'effacent l'un l'autre */
   var qd=norm(f.Title), se=f.Etape==="FAIT"?f.Etat:""; if(se) D=D.filter(function(y){ return !(y.n===qd&&y.e&&y.e!==se); });
   D.push({k:cle,t:Date.now(),n:qd,e:se}); ecrire(KU,D.slice(-40)); }
  var t, j; try{ t=await jeton(o); }catch(e){ if(o.direct) throw e; return garder(f); }
  try{ j=await poster(t,f); }catch(e){ if(o.direct) throw e; console.warn("journal",e); return garder(f); }
  try{ await vider(t); }catch(e){}
  return {ok:true,f:Object.assign({_id:j&&j.id},f)}; }
 /* corriger une ligne déjà écrite : champs = {Etat, Motif…} */
 async function changer(id,champs,o){ if(champs&&champs.Etat==="Annulé") ecrire(KU,[]);   /* 29/12 : annulé, puis refait tout de suite : ce n'est pas un doublon */
  if(demo()){ try{ sessionStorage.setItem(KD,JSON.stringify(demoLignes().map(function(f){ return f._id===id?Object.assign(f,champs):f; }))); }catch(e){} return; }
  var r=await fetch(URL_J+"/"+encodeURIComponent(id)+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+await jeton(o||{}),"Content-Type":"application/json"},body:JSON.stringify(champs)}); if(!r.ok) throw new Error("Journal "+r.status); }
 function garder(f){ var L=lire(KA); L.push({u:Date.now().toString(36)+Math.random().toString(36).slice(2,7),f:f}); ecrire(KA,L.slice(-50)); return {ok:false,attente:true}; }
 /* 21/12 (grand audit 🔴 3 : un avis parti 6 fois en 18 min le 14/12) : une ligne du même défunt, au libellé qui ressemble, écrite depuis
    N minutes par N'IMPORTE QUEL poste ? → {Par, Quand} ou null. Illisible ou pas connecté : null (on ne bloque pas sur une panne). */
 async function recent(nom,re,minutes,o){ if(demo()) return null; var t; try{ t=await jeton(o); }catch(e){ return null; }
  try{ var r=await fetch(URL_J+"?$expand=fields($select=Title,Libelle,Par,Quand)&$top=500",{headers:{Authorization:"Bearer "+t}}); if(!r.ok) return null;
   var L=((await r.json()).value||[]).map(function(i){ return i.fields||{}; }), k=norm(prenomNom(nom)), lim=Date.now()-(minutes||10)*6e4;
   return L.filter(function(f){ return norm(f.Title)===k&&re.test(S(f.Libelle))&&Date.parse(f.Quand)>lim; }).sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0]||null; }catch(e){ return null; } }
 window.PFJOURNAL={demoLignes:demoLignes,recent:recent,noter:noter,changer:changer,prenomNom:prenomNom,attente:function(){ return lire(KA); },vider:function(o){ return jeton(o).then(vider); },demo:demo};
})();
