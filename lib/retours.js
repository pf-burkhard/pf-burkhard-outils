/* 16/12/2026 (l'agence : « on n'a pas de retour de ce qui a été fait par les équipes » ; scellés : on ne sait pas
   quand ils ont été demandés ni posés). Les porteurs travaillent sur PAPIER : une « fiche retour » par mission,
   cochée sur place, rapportée dans la bannette du bureau ; au bureau, on la reporte en 1 écran (même ordre que le papier)
   → une ligne au « Journal dossiers » (Etape « RETOUR »), visible sur la page du défunt.
   Ce fichier sert à 3 pages : retour/ (reporter, imprimer), fiche-mission.html (la fiche retour sort avec la fiche),
   afaire/ (carte « Retour de mission à reporter »).
   - Une mission = les lignes du Planning d'un même défunt, le même jour (mise en bière + cérémonie = 1 fiche retour).
   - Les questions dépendent de la mission (mise en bière, cérémonie, crémation, inhumation, urne, transfert).
   - Scellés (CGCT L. 2213-14 et R. 2213-45, en vigueur au 16/12/2026) : OBLIGATOIRES dès qu'il y a crémation (fonctionnaire
     de police, ou agent de police municipale / garde champêtre) ; transport hors de la commune de décès ou de dépôt :
     l'opérateur ferme devant un membre de la famille, à défaut le fonctionnaire. Inhumation sur place : pas de scellés.
   - Aucun nom de famille ni de défunt dans ce fichier : exemples inventés seulement (règle RGPD du dépôt public).
   - Rien d'imposé : chaque question peut rester vide ; « pas posés » pour une crémation est signalé, jamais bloqué. */
(function(){
 "use strict";
 if(window.PFRETOUR) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var L_JOU=encodeURIComponent("Journal dossiers");
 var DEBUT="2026-12-16";            // jour de mise en route : rien n'est réclamé avant (pas de cartes pour les vieilles missions)
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var S=function(v){ return String(v==null?"":v).trim(); };
 var norm=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var sansTest=function(s){ return String(s||"").replace(/^\s*(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,"").trim(); };
 var cle=function(s){ return norm(sansTest(s)).split(" ").filter(Boolean).sort().join(" "); };
 var pad=function(n){ return ("0"+n).slice(-2); };
 var ymd=function(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var jourTxt=function(s){ var d=new Date(s+"T12:00:00"); return JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()]; };
 var hTxt=function(d){ return d.getHours()+" h"+(d.getMinutes()?" "+pad(d.getMinutes()):""); };
 /* « DURAND Paul » ou « Paul DURAND » → « Paul DURAND » (le NOM en capitales passe à la fin) */
 function prenomNom(n){ n=S(window.PFNOM?PFNOM.beau(n):n).replace(/\s+/g," "); var m=n.split(" "), maj=function(w){ return w.length>1&&w===w.toUpperCase()&&/[A-ZÀ-Ý]/.test(w); };
   if(m.length>1&&maj(m[0])&&!maj(m[m.length-1])){ var i=0; while(i<m.length&&maj(m[i])) i++; return m.slice(i).concat(m.slice(0,i)).join(" "); } return n; }

 /* ---------- les sortes de mission (type de la ligne du Planning → section de la fiche) ---------- */
 var SEC={"Mise en bière":"meb","Cérémonie":"cer","Convoi":"cer","Crémation":"cre","Inhumation":"inh","Inhumation d'urne":"urn","Columbarium":"urn","Dispersion":"urn","Scellement sur monument":"urn","Transfert":"tra","Sortie de corps":"tra"};
 var ORDRE=["tra","meb","cer","cre","inh","urn"];
 var TITRE={tra:"Transfert",meb:"Mise en bière",cer:"Cérémonie",cre:"Crémation",inh:"Inhumation",urn:"Urne"};
 var estSarre=function(l){ return l.type==="Crémation"&&/sarre|saar/i.test(l.lieu||""); };

 /* ---------- les questions : UNE description pour le papier et pour l'écran (même ordre) ----------
    id, sec (section), lab (libellé au-dessus), ch (choix), alerte (choix qui doit faire réagir le bureau), heure, par, txt */
 function questions(m,o){ o=o||{mebSeule:true};   // 16/12 10 h 22 : mises en bière seulement ; questions(m,{}) = urnes aussi (pour plus tard)
   /* 16/12 10 h 10-10 h 12 (l'agence) : SIMPLE. Retour là où il y a le plus de problèmes : mises en bière et urnes. La fiche de mission ne change pas ;
      qui l'a faite et famille présente sont déjà sur la fiche du haut, on ne les redemande pas. o.secs : sections voulues (papier d'une seule fiche). */
   var cr=!!m.cremation, Q=[], has=function(x){ return (m.secs||[]).indexOf(x)>=0; };
   if(has("meb")){
     Q.push({id:"scel",sec:"meb",ico:"🔒",lab:"Scellés posés ?",ch:cr?["Oui","NON"]:["Oui","Pas besoin","NON"],alerte:["NON"],
       aide:cr?"Crémation : scellés obligatoires (CGCT L. 2213-14). Pas posés = appeler le bureau tout de suite.":"Inhumation sur place : pas de scellés. Transport hors commune : scellés (CGCT L. 2213-14)."});
     Q.push({id:"pose",sec:"meb",ico:"✅",lab:"Posé",multi:true,ch:POSE}); }
   if(has("cre")&&!o.mebSeule) Q.push({id:"urneOu",sec:"cre",ico:"⚱️",lab:"L'urne",ch:["Ramenée à l'agence","Remise à la famille","Reste au crémato"]});
   if(has("urn")&&!o.mebSeule){
     Q.push({id:"urne",sec:"urn",ico:"⚱️",lab:"Urne",ch:["Déposée","Dispersée","Pas faite"],alerte:["Pas faite"]});
     Q.push({id:"ferme",sec:"urn",ico:"🔐",lab:"Case / caveau refermé ?",ch:["Oui","Non"],alerte:["Non"]});
     Q.push({id:"poseU",sec:"urn",ico:"✅",lab:"Posé",multi:true,ch:["Plaque","Fleurs"]}); }
   Q.push({id:"note",sec:"",ico:"✏️",lab:"Un souci ?",txt:true});
   return Q; }
 var POSE=["Avis de vitrine","Photo","Fleurs","Bijoux","Tenture","Registre"];

 /* ---------- une mission à partir des lignes du Planning (même défunt, même jour) ---------- */
 function mission(nom,jour,lignes,o){ o=o||{};
   var secs=[], types=[], por=[], lieux=[], premier=null, sarre=false;
   lignes.forEach(function(l){ var s=SEC[l.type]; if(s&&secs.indexOf(s)<0) secs.push(s); if(types.indexOf(l.type)<0) types.push(l.type);
     (l.por||[]).concat(String(l.acc||"").split(/[;,]/).map(function(x){ return x.trim(); }).filter(Boolean)).forEach(function(p){ if(p&&por.indexOf(p)<0) por.push(p); });
     if(l.lieu&&lieux.indexOf(l.lieu)<0) lieux.push(l.lieu); if(l.start&&(!premier||l.start<premier)) premier=l.start; if(estSarre(l)) sarre=true; });
   secs.sort(function(a,b){ return ORDRE.indexOf(a)-ORDRE.indexOf(b); });
   var pm=[]; lignes.forEach(function(l){ if(l.type==="Mise en bière") (l.por||[]).forEach(function(p){ if(p&&pm.indexOf(p)<0) pm.push(p); }); }); if(pm.length) por=pm;
   var cr=secs.indexOf("cre")>=0||!!o.cremation;
   return {k:cle(nom)+"|"+jour,nom:prenomNom(sansTest(nom)),brut:nom,jour:jour,secs:secs,types:types,por:por,lieux:lieux,heure:premier?hTxt(premier):"",
     cremation:cr,sarre:sarre,ids:lignes.map(function(l){ return l.id; }),idsMeb:lignes.filter(function(l){ return l.type==="Mise en bière"; }).map(function(l){ return l.id; }),
     titre:secs.map(function(s){ return s==="cre"&&sarre?"Crémation (Sarrebruck)":TITRE[s]; }).join(" + ")||types.join(" + ")}; }
 /* lignes = [{id,title,type,start(Date),lieu,por[],acc,statut}] (forme de planning/) → missions triées par jour */
 function grouper(lignes,o){ o=o||{}; var par={}, cre=o.cremation||{};
   lignes.forEach(function(l){ if(!l.start||!SEC[l.type]||/annul/i.test(l.statut||"")) return; var j=ymd(l.start), k=cle(l.title)+"|"+j;
     (par[k]=par[k]||{nom:l.title,jour:j,L:[]}).L.push(l); });
   lignes.forEach(function(l){ if(l.type==="Crémation"&&!/annul/i.test(l.statut||"")) cre[cle(l.title)]=true; });
   return Object.keys(par).map(function(k){ var g=par[k]; return mission(g.nom,g.jour,g.L,{cremation:cre[cle(g.nom)]}); })
     .filter(function(m){ return m.secs.indexOf("meb")>=0; })   // 16/12 10 h 22 (l'agence) : on commence par les mises en bière seulement (urnes ensuite)
     .sort(function(a,b){ return a.jour<b.jour?-1:a.jour>b.jour?1:a.nom.localeCompare(b.nom); }); }

 /* ---------- résumé écrit au Journal ---------- */
 function resume(m,R){ var out=[], alerte=false;
   questions(m).forEach(function(q){ var v=R[q.id];
     if(q.txt){ if(S(v)){ out.push("Souci : "+S(v)); alerte=true; } return; }
     if(q.multi){ if(v&&v.length) out.push((q.sec?TITRE[q.sec]+" · ":"")+q.lab+" : "+v.join(", ")); return; }
     if(!v) return;
     out.push(q.id==="scel"?"Scellés : "+(v==="Oui"?"posés"+(R.scelH?" à "+R.scelH:""):v==="NON"?"PAS posés":v.toLowerCase()):(q.lab.replace(/ \?$/,"")+" : "+v));
     if(q.alerte&&q.alerte.indexOf(v)>=0) alerte=true; });
   if(m.cremation&&m.secs.indexOf("meb")>=0&&R.scel!=="Oui") alerte=true;    // crémation sans scellés notés : on le dit
   var sc=R.scel==="Oui"?" · scellés posés"+(R.scelH?" à "+R.scelH:""):R.scel==="NON"?" · scellés PAS posés":"";
   var lib=(alerte?"⚠️ ":"")+"Retour de mission : "+m.titre+sc+(R.urneOu?" · urne "+R.urneOu.toLowerCase():"")+(R.urne?" · urne "+R.urne.toLowerCase():"");
   return {libelle:lib.slice(0,250),motif:(m.jour+" · "+out.join(" · ")).slice(0,3000),alerte:alerte}; }

 /* ---------- lecture : Planning + Journal (retours notés, demandes de scellés) + Info de dossier (crémation ?) ----------
    o = {jeton(scopes) → jeton, test, demo, de, a (YYYY-MM-DD)} → {missions:[…], err:[…]} ; chaque mission porte
    m.retour (ligne du Journal ou null) et m.demScel (date de la demande de scellés à la mairie, si un mail est parti) */
 async function tout(u,t,h){ var out=[]; while(u){ var hd={Authorization:"Bearer "+t}; if(h) for(var k in h) hd[k]=h[k];
   var r=await fetch(u,{headers:hd,cache:"no-store"}); if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,120)); var j=await r.json(); out.push.apply(out,j.value||[]); u=j["@odata.nextLink"]; } return out; }
 var noms=function(s){ return String(s==null?"":s).split(/[;,]/).map(function(x){ return x.trim(); }).filter(Boolean); };
 function ligneP(it){ var f=it.fields||{}, q=f.Quand?new Date(f.Quand):null, ty=f.TypeInter==="Autre"&&/^Transfert/i.test(f.Remarques||"")?"Transfert":(f.TypeInter||"Autre");
   return {id:+it.id,title:S(f.Title),type:ty,start:q&&!isNaN(q)?q:null,lieu:f.Lieu||"",por:noms(f.PorteursNoms),acc:S(f.Accompagnant),statut:f.Statut||"Prévu",conf:!!f.DateAConfirmer}; }
 function lier(M,jou){ var R={}, D={}, F={};
   jou.forEach(function(f){ f=f.fields||f; var k=cle(f.Title);
     if(f.Etape==="RETOUR"){ var j=S(f.Motif).slice(0,10); R[k+"|"+j]=f; }
     else if(f.Etape==="FM"&&f.Quand&&/mise en bi[èe]re/i.test((S(f.Libelle)+" "+S(f.Motif)).replace(/avant mise en bi[èe]re/ig,""))){ (F[k]=F[k]||[]).push(f.Quand); }          // « Fiche de mission sortie » (page du défunt)
     else if(/scell/i.test(f.Libelle||"")&&/demande/i.test(f.Libelle||"")&&f.Quand){ if(!D[k]||f.Quand>D[k]) D[k]=f.Quand; } });
   M.forEach(function(m){ m.retour=R[m.k]||null; m.demScel=D[cle(m.nom)]||null;
     var lim=ymd(new Date(Date.parse(m.jour+"T12:00:00")-15*864e5));             // une fiche sortie dans les 15 jours avant la mission compte
     m.fiche=(F[cle(m.nom)]||[]).filter(function(q){ return q.slice(0,10)>=lim; }).sort().pop()||null; }); return M; }
 async function lire(o){ o=o||{}; var err=[];
   if(o.demo) return {missions:lier(grouper(exemples()),exJournal()),err:err};
   var t=await o.jeton(["Sites.Read.All"]);
   var garde=function(n){ return o.test?/SUPPRIMER/i.test(n):!/SUPPRIMER/i.test(n); };
   var r=await Promise.all([
     tout(G+"Planning/items?$expand=fields&$top=999",t),
     tout(G+L_JOU+"/items?$expand=fields($select=Title,Etape,Libelle,Motif,Etat,Par,Quand)&$top=999",t).catch(function(){ err.push("journal"); return []; }),
     tout(G+"InfoDossier/items?$expand=fields($select=Title,Obseques)&$top=999",t).catch(function(){ return []; })]);
   var cre={}; r[2].forEach(function(it){ var f=it.fields||{}; if(/cr[ée]m/i.test(f.Obseques||"")) cre[cle(f.Title)]=true; });
   var L=r[0].map(ligneP).filter(function(l){ return l.title&&garde(l.title); });
   var M=grouper(L,{cremation:cre}).filter(function(m){ return (!o.de||m.jour>=o.de)&&(!o.a||m.jour<=o.a); });
   return {missions:lier(M,r[1].filter(function(it){ var f=it.fields||{}; return garde(S(f.Title)); })),err:err}; }

 /* ---------- écriture : une ligne au Journal ---------- */
 async function ecrire(m,R,o){ o=o||{}; var x=resume(m,R);
   var f={Title:(o.test&&!/SUPPRIMER/i.test(m.brut||m.nom)?"SUPPRIMER TEST ":"")+(m.nom),DossierID:0,Etape:"RETOUR",Libelle:x.libelle,Motif:x.motif,Etat:"Fait",
     Par:S(o.qui),Quand:new Date().toISOString(),Origine:"Appli"};
   if(o.demo){ m.retour=f; return {ok:true,demo:true,f:f}; }
   var t=await o.jeton(["Sites.ReadWrite.All"]);
   var r=await fetch(G+L_JOU+"/items",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
   if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,160));
   m.retour=f;
   return {ok:true,f:f}; }

 /* 16/12 (l'agence : « chaque dossier passe par l'application ») : mise en bière d'aujourd'hui ou des 2 prochains jours
    dont la fiche de mission n'est pas encore sortie de la page du défunt → carte dans « À faire » */
 function sansFiche(M,n){ var auj=ymd(new Date()), fin=ymd(new Date(Date.now()+(n==null?2:n)*864e5));
   return (M||[]).filter(function(m){ return !m.fiche&&m.jour>=auj&&m.jour<=fin; }); }

 /* missions passées (jour < aujourd'hui, depuis la mise en route) sans retour noté : pour « À faire » */
 function manquants(M,demo){ var auj=ymd(new Date()); return (M||[]).filter(function(m){ return !m.retour&&m.jour<auj&&(demo||m.jour>=DEBUT); }); }

 /* ---------- exemples inventés (jamais un vrai nom) ---------- */
 function j(n,h,mi){ var d=new Date(); d.setDate(d.getDate()+n); d.setHours(h,mi||0,0,0); return d; }
 function exemples(){ var i=900;
   var mk=function(nom,type,d,lieu,por,acc){ return {id:i++,title:nom,type:type,start:d,lieu:lieu,por:por||[],acc:acc||"",statut:"Prévu"}; };
   return [mk("Rose DÉMO","Mise en bière",j(-2,9),"Chambre funéraire de Behren",["Luc","Camille"]),mk("Rose DÉMO","Cérémonie",j(-2,10,30),"Église de Behren",["Luc","Camille","Sam","Noé"]),
     mk("Rose DÉMO","Crémation",j(-2,14),"Crématorium de Sarrebruck",[],"Paul"),
     mk("Jean EXEMPLE","Mise en bière",j(-1,8,30),"Hôpital de Forbach",["Luc","Sam"]),mk("Jean EXEMPLE","Inhumation",j(-1,14,30),"Cimetière de Behren",["Luc","Sam","Noé","Camille"]),
     mk("Marc ESSAI","Inhumation d'urne",j(-1,11),"Cimetière de Stiring",["Noé"]),
     mk("Lucie SPÉCIMEN","Transfert",j(0,7,30),"Domicile · Forbach",["Camille","Sam"]),
     mk("Anne MODÈLE","Mise en bière",j(1,9),"Chambre funéraire de Behren",["Luc","Noé"]),mk("Anne MODÈLE","Cérémonie",j(1,10),"Salle de cérémonie · Forbach",["Luc","Noé","Sam","Camille"]),mk("Anne MODÈLE","Crémation",j(1,14),"Crématorium de Saint-Avold",["Luc","Noé"])]; }
 function exJournal(){ var d=j(-3,16); return [{Title:"Rose DÉMO",Etape:"E12",Libelle:"Demande à la mairie : scellés avant crémation",Quand:d.toISOString()},
   {Title:"Marc ESSAI",Etape:"RETOUR",Libelle:"Retour de mission : urne · famille présente",Motif:ymd(j(-1,11))+" · Urne : Déposée · Famille présente : Oui",Etat:"Fait",Par:"Alix",Quand:j(-1,17).toISOString()}]; }

 window.PFRETOUR={questions:questions,POSE:POSE,grouper:grouper,mission:mission,resume:resume,lire:lire,ecrire:ecrire,manquants:manquants,sansFiche:sansFiche,
   jourTxt:jourTxt,ymd:ymd,cle:cle,prenomNom:prenomNom,TITRE:TITRE,DEBUT:DEBUT,exemples:exemples};
})();
