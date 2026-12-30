/* 30/12/2026 (la direction : « ne plus rien retaper ») : LA COPIE D'AVA, pour le jour où l'éditeur ouvrira la lecture automatique (nouvelle API, attendue en 2027).
   L'appli ne parle JAMAIS à AVA. Un automatisme Microsoft de l'agence le lit et pose UNE ligne dans une liste à part, « Copie AVA » : Titre « ava », colonne Json.
   À part, et sans historique des versions : une liste Microsoft garde sinon les 500 dernières, et ce qui est effacé y resterait des semaines. Aucune autre page ne la lit.
   L'appli lit cette ligne, propose, une personne touche ; l'enregistrement reste celui de tous les jours. Aucune clé, aucune adresse d'AVA ici (le code est public).
     {v:1, le:"heure de la dernière lecture réussie (ISO)", d:[{id, n:"n° de dossier ou vide", f:"à effacer le", civ, nom, pre, nee, naiss, dc,
       meb:[jour, heure, lieu, ville], cer:[…], cre:[…], inh:[…], pv:[nom affiché, lien, téléphone]}]}      jours « 2027-01-08 », heures « 14:30 »
   QUI A RAISON : AVA pour l'identité et le n° de dossier, le dossier pour tout ce qu'on y a déjà écrit. Case vide : remplie en un toucher.
     Deux réponses : les deux sont montrées, celle du dossier est gardée tant que personne ne choisit. Rien n'est jamais écrit dans AVA.
     Le nom et le téléphone du pouvoir remplissent une case vide, jamais une question, et jamais à côté du nom de quelqu'un d'autre.
   PANNE : dernière lecture de plus de 24 h, on ne propose plus rien de vieux et « Coller depuis AVA » revient.
   DOUBLON : la même personne créée deux fois dans AVA = une seule proposition, la fiche la plus complète.
     Une ou deux lettres de différence et le même jour de décès : la même personne mal tapée d'un côté. Jamais proposée comme nouvelle ; dans son dossier, les deux écritures sont montrées.

   OUVERT = false : rien n'est lu, rien ne change à l'écran. À passer à true quand la clé, l'accord écrit de l'éditeur, le registre et le mot à l'équipe sont là.
   ?demo&ava : l'essai, avec des personnes inventées (?demo&ava=panne : AVA plus lu depuis 2 jours). ?demo seul ne change pas.

   PFAVACO.charger(jeton)      → {etat:"ok"|"panne"|"vide", dit:"Lu dans AVA à 10 h 15", L:[…]} ou null si éteint
   PFAVACO.nouveaux(L, D)      les défunts d'AVA pas encore dans l'appli, obsèques à venir (D = [{nom, deces}])
   PFAVACO.trouver(L, {nom, deces, naiss, ava})   la même personne dans AVA ; plusieurs = c'est à quelqu'un de choisir · PFAVACO.meme(x, nom) le même nom, à l'ordre et aux accents près
   PFAVACO.cases(x)            les cases de l'Info de dossier, écrites comme « Coller depuis AVA » (lib/ava-coller.js)
   PFAVACO.passe(x, case, v) · deja(x, case, v)   la réponse du dossier a été gardée : la même différence ne revient pas sur ce poste (sans v : oubliée)
   À l'accueil : lib/demain-pret.js (« Quelle heure est la bonne ? » et « Dans AVA, pas encore ici »), règle dans lib/croise.js
   Contrôle : node controle/ava-copie.js */
(function(){
 "use strict";
 if(window.PFAVACO) return;
 var OUVERT=false;
 var CA="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Copie AVA")+"/items?$expand=fields&$top=200";
 var J=864e5, KG="pfb_ava_garde", Q=new URLSearchParams(location.search), DEMO=Q.has("demo");
 try{ if(sessionStorage.getItem("pfb_demo")==="1") DEMO=true; }catch(e){}
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); }, pad=function(n){ return ("0"+n).slice(-2); };
 var iso=function(t){ var d=new Date(t); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 var fr=function(j){ return /^\d{4}-\d\d-\d\d$/.test(j||"")?j.slice(8)+"/"+j.slice(5,7)+"/"+j.slice(0,4):""; };          // 2027-01-08 → 08/01/2027
 var hh=function(t){ var m=/^(\d\d?):(\d\d)$/.exec(t||""); return m?+m[1]+"h"+m[2]:""; };                              // 14:30 → 14h30
 var deFr=function(v){ var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(S(v)); return m?m[3]+"-"+pad(m[2])+"-"+pad(m[1]):/^\d{4}-\d\d-\d\d$/.test(S(v))?S(v):S(v)&&!isNaN(new Date(v))&&/^\d{4}-/.test(S(v))?iso(v):""; };
 var mots=function(v){ return PFNOM.norm(v).split(" ").filter(Boolean); }, dans=function(a,b){ return a.every(function(x){ return b.indexOf(x)>=0; }); };
 var ETAPES=["meb","cer","cre","inh"], fin=function(x){ return ETAPES.map(function(k){ return x[k]&&x[k][0]||""; }).sort().pop(); };
 function quand(t,now){ var d=new Date(t), h="à "+d.getHours()+" h"+(d.getMinutes()?" "+pad(d.getMinutes()):""), j=iso(t); return j===iso(now)?h:j===iso(now-J)?"hier "+h:"le "+pad(d.getDate())+"/"+pad(d.getMonth()+1)+" "+h; }

 /* la même personne créée deux fois dans AVA (même nom, même jour de décès) : la fiche la plus complète, et on le dit (dbl) */
 function plein(x){ return ["n","civ","nee","naiss"].filter(function(k){ return x[k]; }).length+ETAPES.concat("pv").filter(function(k){ return x[k]; }).length*3; }
 function unir(L){ var R=[], P={}; L.forEach(function(x){ var k=PFNOM.cle(x.pre+" "+x.nom)+"|"+x.dc, y=P[k]; if(!y||!x.dc){ P[k]=x; R.push(x); return; }
     var mieux=plein(x)>plein(y)||plein(x)===plein(y)&&x.id>y.id?x:y; mieux.dbl=1; if(mieux===x){ R[R.indexOf(y)]=x; P[k]=x; } }); return R; }
 function lire(json,now){ now=now||Date.now(); var x=null; try{ x=typeof json==="string"?JSON.parse(json):json; }catch(e){ x=null; }
   var t=x&&x.v===1&&Array.isArray(x.d)?Date.parse(x.le||"")||0:0; if(!t) return {etat:"vide",dit:"",L:[]};
   if(now-t>J) return {etat:"panne",dit:"AVA n'est plus lu depuis "+quand(t,now),L:[]};
   return {etat:"ok",dit:"Lu dans AVA "+quand(t,now),L:unir(x.d.filter(function(y){ return y&&y.id&&S(y.nom)&&(!y.f||y.f>=iso(now)); }))}; }

 /* le même NOM (ou nom de naissance), et les prénoms de l'un dans ceux de l'autre */
 function memeNom(x,nom){ var a=mots(PFNOM.sansNee(nom)), n=mots(x.nom), e=mots(x.nee), p=mots(x.pre), fam=n.length&&dans(n,a)?n:e.length&&dans(e,a)?e:null; if(!a.length||!fam) return false;
   var r=a.filter(function(w){ return n.indexOf(w)<0&&e.indexOf(w)<0; }); return !r.length||!p.length||dans(r,p)||dans(p,r); }
 /* le jour du décès à 3 jours près (une faute de frappe se voit, un homonyme ne passe pas), ou la même naissance */
 function memeVie(x,q){ var dq=deFr(q.deces), nq=deFr(q.naiss); if(nq&&x.naiss&&nq===x.naiss) return true; if(dq&&x.dc) return Math.abs(Date.parse(dq)-Date.parse(x.dc))<=3*J; return !(nq&&x.naiss); }
 /* le même jour de décès, et une ou deux lettres de différence */
 function presque(x,q){ var dq=deFr(q.deces), b=PFNOM.norm(PFNOM.sansNee(q.nom)); return !!dq&&dq===x.dc&&!!b&&[x.pre,S(x.pre).split(" ")[0]].some(function(p){ return lettres(PFNOM.norm(p+" "+x.nom),b)<3; }); }
 function lettres(a,b){ if(Math.abs(a.length-b.length)>2) return 9; var L=[], i, k, h, t; for(k=0;k<=b.length;k++) L[k]=k; for(i=1;i<=a.length;i++){ h=L[0]; L[0]=i; for(k=1;k<=b.length;k++){ t=L[k]; L[k]=Math.min(t+1,L[k-1]+1,h+(a[i-1]===b[k-1]?0:1)); h=t; } } return L[b.length]; }
 var num=function(v){ return S(v).replace(/[^0-9a-z]/gi,"").toLowerCase(); };
 function trouver(L,q){ var n=num(q.ava), T=L.filter(function(x){ return memeNom(x,q.nom); }), sur=n?T.filter(function(x){ return num(x.n)===n; }):[]; T=sur.length?sur:T.filter(function(x){ return memeVie(x,q); }); return T.length?T:L.filter(function(x){ return presque(x,q); }); }
 function nouveaux(L,D,now){ now=now||Date.now(); return L.filter(function(x){ var f=fin(x); return (f?f>=iso(now):(x.dc||"")>=iso(now-15*J))&&!D.some(function(q){ return memeNom(x,q.nom)&&memeVie(x,q)||presque(x,q); }); })
   .sort(function(a,b){ return a.dc<b.dc?1:a.dc>b.dc?-1:b.id-a.id; }); }

 function prenom(p){ p=S(p); return p&&p===p.toUpperCase()?p.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu,function(m,a,b){ return a+b.toUpperCase(); }):p; }
 function nom(x){ return S(prenom(x.pre)+" "+S(x.nom).toUpperCase()); }
 function cases(x){ var A=window.PFAVA, R={id:x.id}, met=function(k,v){ if(v) R[k]=v; }, lieu=function(v){ return S((v[2]||"")+" "+(v[3]||"").toUpperCase()); }, k, r;
   met("civ",x.civ); met("nom",nom(x)); if(x.civ==="Madame"&&PFNOM.norm(x.nee)!==PFNOM.norm(x.nom)) met("nee",S(x.nee).toUpperCase()); met("naiss",fr(x.naiss)); met("deces",fr(x.dc)); met("ava",S(x.n));
   if(x.pv){ met("fam",PFLIEN.joindre(x.pv[0],x.pv[1])); met("famTel",S(x.pv[2])); }
   if(x.meb){ met("mebD",fr(x.meb[0])); met("mebH",hh(x.meb[1])); r=A.repos(S(x.meb[2])); if(r.reposTxt&&x.meb[3]&&PFNOM.norm(r.reposTxt).indexOf(PFNOM.norm(x.meb[3]))<0) r.reposTxt+=" · "+A.commune(x.meb[3]); for(k in r) R[k]=r[k]; }
   if(x.cer){ R.cer="Oui"; met("cerD",fr(x.cer[0])); met("cerH",hh(x.cer[1])); met("cerL",A.lieuCer(lieu(x.cer))); }
   if(x.cre){ R.type="Crémation"; met("crema",/saint.?avold/i.test(lieu(x.cre))?"Saint-Avold":/sarre?br|saarbr/i.test(lieu(x.cre))?"Sarrebruck":""); met("crD",fr(x.cre[0])); met("crH",hh(x.cre[1])); }
   else if(x.inh){ R.type="Inhumation"; met("inD",fr(x.inh[0])); met("inH",hh(x.inh[1])); r=S(x.inh[3])||S(x.inh[2]).replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d['’]\s*|du\s+)?/i,""); if(r) R.cim=A.commune(r); }
   return R; }
 function sous(x){ var j=function(v){ return v.slice(8)+"/"+v.slice(5,7); }, e=x.cre?["Crémation",x.cre]:x.inh?["Inhumation",x.inh]:x.meb?["Mise en bière",x.meb]:null; return [x.dc?"Décès "+j(x.dc):"",e?e[0]+(e[1][0]?" "+j(e[1][0]):""):"Obsèques à poser"].filter(Boolean).join(" · "); }

 /* « le dossier a raison » : retenu sur ce poste, sans nom ni réponse (une empreinte), 60 jours. Si AVA change encore, la question revient */
 function empreinte(v){ var h=5381, t=PFNOM.norm(v); for(var i=0;i<t.length;i++) h=(h*33^t.charCodeAt(i))>>>0; return h.toString(36); }
 function garde(){ try{ var g=JSON.parse(localStorage.getItem(KG)||"{}"); return g&&typeof g==="object"?g:{}; }catch(e){ return {}; } }
 function passe(x,k,v){ var g=garde(), t=Date.now(); for(var c in g) if(t-g[c][1]>60*J) delete g[c]; if(v===undefined) delete g[x.id+"|"+k]; else g[x.id+"|"+k]=[empreinte(v),t]; try{ localStorage.setItem(KG,JSON.stringify(g)); }catch(e){} }
 function deja(x,k,v){ var g=garde()[x.id+"|"+k]; return !!g&&g[0]===empreinte(v); }

 /* l'essai (?demo&ava) : personnes inventées, dates d'aujourd'hui */
 function exemple(now){ var j=function(n){ return iso(now+n*J); }, B="Chambre funéraire de Behren-lès-Forbach", V="BEHREN-LES-FORBACH";
   return {v:1,le:new Date(now-(Q.get("ava")==="panne"?2*J:12*6e4)).toISOString(),d:[
     {id:1,n:j(0).slice(0,4)+"-0004",civ:"Madame",nom:"EXEMPLE",pre:"Alix",nee:"DÉMO",naiss:"1941-01-15",dc:j(0),meb:[j(2),"10:00",B,V],cer:[j(3),"14:30","Eglise Saint-Rémi","FORBACH"],cre:[j(3),"16:30","Crématorium de Sarrebruck","SARREBRUCK"],pv:["Mme Claire EXEMPLE","fille","06 00 00 00 31"]},
     {id:2,n:"",civ:"Monsieur",nom:"MODÈLE",pre:"Louis",nee:"",naiss:"1938-07-20",dc:j(-1)}]}; }
 var LU=null, QUAND=0, actif=function(){ return DEMO?Q.has("ava"):OUVERT; };
 async function charger(jeton){ if(!actif()) return null; if(DEMO) return lire(exemple(Date.now())); if(LU&&Date.now()-QUAND<12e4) return LU;
   var t=await jeton(["Sites.Read.All"]), u=CA, json=null;
   while(u&&json===null){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error("Microsoft "+r.status); var x=await r.json();
     (x.value||[]).forEach(function(i){ var f=i.fields||{}; if(S(f.Title)==="ava") json=f[Object.keys(f).filter(function(k){ return /^json$/i.test(k); })[0]]||""; }); u=x["@odata.nextLink"]; }
   LU=lire(json||""); QUAND=Date.now(); return LU; }

 window.PFAVACO={actif:actif,charger:charger,lire:lire,nouveaux:nouveaux,trouver:trouver,meme:memeNom,cases:cases,nom:nom,sous:sous,passe:passe,deja:deja};
})();
