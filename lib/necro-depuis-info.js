/* 21/12/2026 (l'agence, carte « 1 + 3 + 5 + 8 », idée 1) : « recueillir le maximum, sans que ce soit relou à taper ».
   L'Info de dossier faite d'abord (souvent à Forbach) : la Nécro & avis reprend ce qu'elle sait déjà, au lieu de le faire retaper.
   Avant : seuls le nom, le nom de naissance, le décès, le jour des obsèques et le cimetière passaient (liste « Dossiers »).
   Maintenant, en plus, depuis la fiche « InfoDossier » du même défunt : civilité, date de naissance, lieu de repos,
   type d'obsèques, lieu / commune / jour / heure de la cérémonie, crémation ou inhumation.
   Règles : seulement les cases ENCORE VIDES de la Nécro (rien n'est jamais écrasé), une seule fois par défunt et par ouverture,
   lecture seule (rien n'est écrit dans l'appli), jeton pris en silence (jamais de fenêtre Microsoft).
   ?demo : l'exemple « Jeanne EXEMPLE » (inventé), aucun appel réseau.
   Chargé à la fin de necro/index.html (utilise d, save, renderStep, toast, msalApp, gAccount de la page). */
(function(){
 "use strict";
 if(window.PFNECINFO) return;
 var URL_I="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/InfoDossier/items?$expand=fields($select=Title,Civilite,NeeNom,Naissance,Deces,Repos,Ceremonie,CeremonieLieu,CeremonieLe,CeremonieA,Obseques,Cimetiere,InhumLe,InhumA,DossierID,MEBDate,PresenceFamille,FamilleArrive)&$top=999";
 var Q=new URLSearchParams(location.search);
 function demo(){ try{ return Q.has("demo")||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return Q.has("demo"); } }
 var T=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var N=function(v){ return T(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/^SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/,"").replace(/[^A-Z0-9]+/g," ").trim(); };
 /* même défunt quel que soit l'ordre « Prénom NOM » / « NOM Prénom », civilité et « née X » retirées */
 function cle(n){ return N(String(n||"").replace(/\s+n[ée]e?\s+.*$/i,"").replace(/^(monsieur|madame|mme\.?|m\.)\s+/i,"")).split(" ").filter(Boolean).sort().join(" "); }
 var p2=function(n){ return String(n).padStart(2,"0"); };
 /* « 12/05/1940 », « 13/12 », « 2026-12-13 » → « AAAA-MM-JJ » ; sans année : l'année qui tombe le plus près d'aujourd'hui (passé seulement si passe) */
 function ymd(v,passe){ v=T(v); if(!v) return ""; var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(v); if(m) return m[1]+"-"+m[2]+"-"+m[3];
  m=/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?$/.exec(v); if(!m) return "";
  var j=+m[1], mo=+m[2], a=m[3]?+m[3]:0; if(!j||j>31||!mo||mo>12) return ""; if(a&&a<100) a+=a>40?1900:2000;
  if(!a){ var auj=new Date(), best=null; [auj.getFullYear()-1,auj.getFullYear(),auj.getFullYear()+1].forEach(function(y){ var x=new Date(y,mo-1,j); if(passe&&x>auj) return; var e=Math.abs(x-auj); if(!best||e<best.e) best={y:y,e:e}; }); if(!best) return ""; a=best.y; }
  return a+"-"+p2(mo)+"-"+p2(j); }
 /* « 14h30 », « 14 h 30 », « 1430 », « 14 » → « 14:30 » */
 function hm(v){ var s=T(v).toLowerCase().replace(/\s/g,"").replace("h",":").replace(".",":"); if(!s) return "";
  if(/^\d{3,4}$/.test(s)) s=s.slice(0,-2)+":"+s.slice(-2); if(/^\d{1,2}$/.test(s)) s+=":00"; if(/:$/.test(s)) s+="00";
  var m=/^(\d{1,2}):(\d{2})$/.exec(s); if(!m||+m[1]>23||+m[2]>59) return ""; return p2(+m[1])+":"+m[2]; }
 /* « Église Saint-Rémi · Forbach » ou « Église Saint-Rémi, Forbach » → lieu + commune */
 function lieuCommune(v){ v=T(v); if(!v) return {l:"",c:""}; var i=v.lastIndexOf(" · "); if(i>0) return {l:v.slice(0,i).trim(),c:v.slice(i+3).trim()};
  var m=/^(.*\S),\s*([^,]+)$/.exec(v); if(m&&m[2].length<40&&!/\d/.test(m[2])) return {l:m[1].trim(),c:m[2].trim()}; return {l:v,c:""}; }
 /* ce que la Nécro mettrait dans ses cases, d'après la fiche InfoDossier f */
 function cases(f){ var o={}, put=function(k,v){ v=T(v); if(v) o[k]=v; };
  put("sexe",f.Civilite==="Madame"?"F":f.Civilite==="Monsieur"?"M":"");
  if(f.Civilite==="Madame") put("nomNaiss",T(f.NeeNom).toUpperCase());
  put("dob",ymd(f.Naissance,true)); put("dod",ymd(f.Deces,true));
  var r=T(f.Repos), rn=N(r);
  if(rn==="BEHREN") o.repose="behren"; else if(rn==="FORBACH") o.repose="pax"; else if(rn==="HABSTERDICK") o.repose="hab";
  else if(/^DOMICILE$/.test(rn)) o.repose="dom";
  else if(/^MORGUE (DE |D )?/.test(rn)){ o.repose="morgue"; put("morgueCom",r.replace(/^morgue\s+(de\s+|d['’]\s*)?/i,"")); }
  else if(r){ o.repose="autre"; put("reposeTxt",r); }
  if(f.Obseques==="Crémation") o.suite="crem"; else if(f.Obseques==="Inhumation"){ o.suite="inh"; put("cimetiere",f.Cimetiere); }
  if(f.Ceremonie==="Oui"){ var lc=lieuCommune(f.CeremonieLieu); put("cerLieu",lc.l); put("cerCommune",lc.c); put("cerDate",ymd(f.CeremonieLe)); put("cerHeure",hm(f.CeremonieA));
   if(/[ée]glise|chapelle|temple|paroisse|cath[ée]drale|basilique/i.test(lc.l)) o.ceremType="rel"; }   // salle, crématorium… : religieuse, civile ou hommage, la Nécro le demande
  else if(f.Ceremonie==="Non"&&f.Obseques==="Inhumation"){ o.ceremType="ent"; put("cerDate",ymd(f.InhumLe)); put("cerHeure",hm(f.InhumA)); put("cerCommune",f.Cimetiere); }
  return o; }
 var LIB={sexe:"civilité",dob:"naissance",dod:"décès",nomNaiss:"nom de naissance",repose:"lieu de repos",ceremType:"type d'obsèques",cerLieu:"lieu de la cérémonie",cerDate:"jour des obsèques",cerHeure:"heure",suite:"crémation ou inhumation",cimetiere:"cimetière"};
 var fr=function(j){ var x=new Date(Date.now()+j*864e5); return p2(x.getDate())+"/"+p2(x.getMonth()+1)+"/"+x.getFullYear(); };
 var DEMO=[{id:1,fields:{Title:"Jeanne EXEMPLE",Civilite:"Madame",NeeNom:"MODÈLE",Naissance:"03/04/1938",Deces:fr(-2),Repos:"Behren",Ceremonie:"Oui",CeremonieLieu:"Église Saint-Rémi · Forbach",CeremonieLe:fr(2).slice(0,5),CeremonieA:"14h30",Obseques:"Crémation",MEBDate:fr(1),PresenceFamille:"Oui",FamilleArrive:"10h30"}}];
 var liste=null, vus={};
 async function lire(){ if(liste) return liste; if(demo()){ liste=DEMO; return liste; }
  var app=window.msalApp||(typeof msalApp!=="undefined"?msalApp:null), acc=app&&app.getAllAccounts()[0]; if(!acc) return null;
  var t=(await app.acquireTokenSilent({scopes:["Sites.Read.All"],account:acc})).accessToken, u=URL_I, out=[];
  while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("InfoDossier "+r.status); var j=await r.json(); out=out.concat(j.value||[]); u=j["@odata.nextLink"]; }
  liste=out; return liste; }
 /* la dernière fiche InfoDossier de ce défunt (la plus récente gagne) */
 function trouver(L,prenom,nom){ var k=cle(prenom+" "+nom); if(!k||k.indexOf(" ")<0) return null;
  var m=L.filter(function(v){ return cle(v.fields&&v.fields.Title)===k; }).sort(function(a,b){ return b.id-a.id; }); return m[0]&&m[0].fields||null; }
 async function verifier(){ var D=typeof d!=="undefined"?d:null; if(!D||!T(D.prenom)||!T(D.nom)) return;
  var k=cle(D.prenom+" "+D.nom); if(vus[k]) return; var L; try{ L=await lire(); }catch(e){ console.warn("Info de dossier",e); return; } if(!L) return;   // pas encore connecté : on réessaiera
  vus[k]=1; var f=trouver(L,D.prenom,D.nom); if(!f) return; var o=cases(f), pris=[];
  for(var c in o){ if(!T(D[c])){ D[c]=o[c]; if(LIB[c]&&pris.indexOf(LIB[c])<0) pris.push(LIB[c]); } }
  if(!pris.length) return;
  try{ save(); }catch(e){} try{ renderStep(); }catch(e){}
  try{ toast("📋 Repris de l'Info de dossier : "+pris.slice(0,4).join(", ")+(pris.length>4?"…":""),6000); }catch(e){} }
 /* 22/12/2026 (l'agence) : jour et heure de la présentation à la famille, PRIVÉS : servent seulement à proposer l'ouverture au public sur l'avis */
 function famille(prenom,nom){ var f=liste&&trouver(liste,T(prenom),T(nom)); if(!f||f.PresenceFamille!=="Oui") return null; var j=ymd(f.MEBDate), h=hm(f.FamilleArrive); return j&&h?{j:j,h:h}:null; }
 /* 22/12 : relue au moment d'envoyer (lib/necro-verifier.js), une heure a pu changer depuis l'ouverture ; null = pas connecté */
 async function relire(){ var a=liste; liste=null; try{ return await lire(); }finally{ if(!liste) liste=a; } }
 window.PFNECINFO={relire:relire,famille:famille,cases:cases,cle:cle,ymd:ymd,hm:hm,verifier:verifier};
 setInterval(verifier,1500);
})();
