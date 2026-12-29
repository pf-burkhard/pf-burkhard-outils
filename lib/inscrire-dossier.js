/* 16/12/2026 (l'agence : « le nouveau défunt n'est pas enregistré ») : un dossier créé est INSCRIT tout de suite
   dans la liste SharePoint « Dossiers », pour qu'il apparaisse dans « Dossiers en cours » sur tous les postes,
   même si l'on ne fait ensuite que la mairie ou le Planning. Zéro geste en plus.
   - « ＋ Nouveau défunt » (accueil ou page Dossiers) ouvre dossier.html#defunt=…&nouveau=1 : la page note le nom
     sur ce poste (localStorage « pfb_dossiers_a_inscrire »). Rien ne se perd si le poste n'est pas connecté.
   - Dès qu'une page connectée à contact@ a lu la liste « Dossiers » (dossier.html, accueil), elle inscrit ce qui attend :
     1 ligne « Dossiers » (Title = Defunt = Prénom NOM, Source « Manuel », Statut « En cours », MajLe, Agence si connue)
     + 1 ligne « Journal dossiers » (Libelle « Dossier créé », Etat « Info », Origine « Appli », Par, Quand).
   - Jamais de doublon : une ligne « Dossiers » au même nom (normalisé, ordre des mots ignoré) existe déjà → rien n'est recréé.
   - Jeton pris en silence seulement (Sites.ReadWrite.All, comme Planning et les gestes) : pas de fenêtre Microsoft ici ;
     sans jeton, le nom reste en attente pour la prochaine ouverture connectée.
   - ?test= : le nom est écrit « SUPPRIMER TEST Prénom NOM » (même règle que l'Info de dossier). ?demo : rien n'est écrit. */
(function(){
 "use strict";
 if(window.PFINSCRIT) return;
 var K="pfb_dossiers_a_inscrire", SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:";
 var G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/", JOU=G+encodeURIComponent("Journal dossiers")+"/items";
 var norm=function(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 var sansTest=function(s){ return String(s||"").replace(/^\s*(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,""); };
 var cle=function(s){ return norm(sansTest(s)).split(" ").filter(Boolean).sort().join(" "); };
 function lire(){ try{ var L=JSON.parse(localStorage.getItem(K)||"[]"); return Array.isArray(L)?L.filter(function(x){ return x&&x.nom; }):[]; }catch(e){ return []; } }
 function ecrire(L){ try{ if(L.length) localStorage.setItem(K,JSON.stringify(L)); else localStorage.removeItem(K); }catch(e){} }
 function qui(){ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } }
 function agence(){ try{ var a=localStorage.getItem("pfb_agence"); return a==="Behren"||a==="Forbach"?a:""; }catch(e){ return ""; } }
 /* nom = « Prénom NOM » tel qu'affiché ; o.test : mode test (noté à part, jamais mélangé aux vrais) */
 function noter(nom,o){ nom=String(nom||"").replace(/\s+/g," ").trim(); if(!nom) return; o=o||{}; var k=cle(nom), L=lire(), t=!!o.test;
   var ch=propres(o.champs), x0=L.find(function(x){ return cle(x.nom)===k&&!!x.test===t; });
   if(x0){ if(ch&&!x0.id){ x0.champs=Object.assign({},x0.champs||{},ch); ecrire(L); } return; }   // 16/12 : les dates connues complètent l'attente (jamais une ligne déjà inscrite)
   L.push({nom:nom,t:Date.now(),par:qui(),test:t,champs:ch||undefined}); ecrire(L); }
 /* 16/12/2026 (fiche « Nouveau défunt ») : ce qu'on sait déjà part avec le dossier. dd / dn = AAAA-MM-JJ, type = Crémation | Inhumation,
    agence = Behren | Forbach, nee = nom de naissance. Le reste est ignoré. */
 function propres(c){ if(!c) return null; var o={}, D=/^\d{4}-\d{2}-\d{2}$/;
   if(D.test(c.dd||"")) o.dd=c.dd; if(D.test(c.dn||"")) o.dn=c.dn;
   if(/^(Crémation|Inhumation)$/.test(c.type||"")) o.type=c.type; if(/^(Behren|Forbach)$/.test(c.agence||"")) o.agence=c.agence;
   if(String(c.nee||"").trim()) o.nee=String(c.nee).trim(); if(String(c.sexe||"").trim()) o.sexe=String(c.sexe).trim();
   return Object.keys(o).length?o:null; }
 /* le registre commun des outils (« Dossiers des outils – ne pas modifier.json ») : la Nécro et les bons y reprennent
    naissance et décès (« on ne retape rien »). Seulement si une date est connue ; jamais en essai. */
 async function registre(o,x){ var c=x.champs||{}; if(o.test||!(c.dn||c.dd||c.nee)) return;
   var tf; try{ tf=await o.token(["Files.ReadWrite"],false); }catch(e){ return; }
   var w=String(x.nom).split(" ").filter(Boolean), N=w.filter(function(m){ return m.length>1&&m===m.toUpperCase()&&/\p{L}/u.test(m); }), P=w.filter(function(m){ return N.indexOf(m)<0; });
   if(!N.length&&w.length>1){ N=[w[w.length-1]]; P=w.slice(0,-1); }
   var e={nom:N.join(" ").toUpperCase(),prenom:P.join(" ")}, kk=function(y){ return String(y.nom||"").toUpperCase()+"|"+String(y.prenom||"").toLowerCase(); };
   await PFREGISTRE.changer(tf,function(L){ var y=L.find(function(z){ return kk(z)===kk(e); });
     if(!y){ y={nom:e.nom,prenom:e.prenom,outils:[]}; L.unshift(y); }
     if(c.dn&&!y.dn) y.dn=c.dn; if(c.dd&&!y.dd) y.dd=c.dd; if(c.nee&&!y.nee) y.nee=c.nee; if(c.sexe&&!y.sexe) y.sexe=c.sexe;
     y.outils=Array.from(new Set((y.outils||[]).concat(["Dossier"]))); y.maj=new Date().toISOString().slice(0,10); }); }
 function attente(o){ var t=!!(o&&o.test); return lire().filter(function(x){ return !!x.test===t; }); }
 async function poster(u,jeton,f){ var r=await fetch(u,{method:"POST",headers:{Authorization:"Bearer "+jeton,"Content-Type":"application/json"},body:JSON.stringify({fields:f})});
   if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,120)); return r.json(); }
 var occupe=false;
 /* o = {token(portées, interactif) → jeton, dos: lignes « Dossiers » déjà lues par la page (items Graph avec fields ; facultatif), test, demo}
    → rend les lignes « Dossiers » créées ({id, fields}) et les lignes du Journal ({fields}) pour que la page les montre aussitôt. */
 /* un seul onglet à la fois inscrit (2 onglets ouverts au même instant = 2 lignes, audit 16/12) : l'attente est relue dans le verrou */
 function inscrire(o){ return (navigator.locks&&navigator.locks.request)?navigator.locks.request("pfb-inscrire-dossier",function(){ return new Promise(function(ok){ setTimeout(ok,250); }).then(function(){ return inscrire0(o); }); }):inscrire0(o); }
 async function liste(jeton){ var u=G+"Dossiers/items?$expand=fields($select=Title,Defunt)&$top=999", D=[];
   while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+jeton},cache:"no-store"}); if(!r.ok) throw new Error("Dossiers "+r.status); var j=await r.json(); D=D.concat(j.value||[]); u=j["@odata.nextLink"]; } return D; }
 async function inscrire0(o){ o=o||{}; var out={dos:[],jou:[]};
   if(o.demo||occupe) return out; var L=attente(o); if(!L.length) return out;
   occupe=true;
   try{
     var jeton; try{ jeton=await o.token(["Sites.ReadWrite.All"],false); }catch(e){ return out; }   // pas de fenêtre : on réessaiera à la prochaine ouverture connectée
     var marque=function(n){ return (/SUPPRIMER/i.test(n)?"T|":"")+cle(n); }, have={};   // une ligne d'essai ne cache jamais un vrai dossier (et l'inverse)
     var ecrit=function(x){ return (o.test&&!/SUPPRIMER/i.test(x.nom)?"SUPPRIMER TEST "+x.nom:x.nom).trim(); };
     var vus=function(D){ D.forEach(function(it){ var f=it.fields||it; [f.Defunt,f.Title].forEach(function(n){ if(n&&!/^M-\d+$/.test(n)) have[marque(n)]=have[marque(n)]||+it.id||1; }); }); }; vus(o.dos||[]);
     /* 29/12/2026 : un nom que la page ne connaît pas = la liste est relue ici, juste avant de créer (celle de la page peut dater, ou n'avoir pas été lue). Pas lue = rien n'est créé, le nom attend. */
     if(L.some(function(x){ return !x.id&&!have[marque(ecrit(x))]; })) try{ vus(await liste(jeton)); }catch(e){ console.warn("inscription : la liste n'a pas été lue",e); return out; }
     for(var i=0;i<L.length;i++){ var x=L[i], k=cle(x.nom), nom=ecrit(x), km=marque(nom); if(window.PFNOM) nom=PFNOM.beau(nom);
       var lui=function(y){ return cle(y.nom)===k&&!!y.test===!!x.test; }, fini=function(){ ecrire(lire().filter(function(y){ return !lui(y); })); };
       var garde=function(p){ Object.assign(x,p); ecrire(lire().map(function(y){ return lui(y)?Object.assign(y,p):y; })); };   // ce qui est déjà écrit ne l'est jamais deux fois
       if(have[km]&&!x.id){ fini(); continue; }                       // déjà dans l'appli (créé ailleurs entre-temps) : rien n'est recréé
       try{
         var id=+x.id||0, now=new Date().toISOString();
         if(!id){ var F={Title:nom,Defunt:nom,Source:"Manuel",Statut:"En cours",MajLe:now}, c=x.champs||{}, ag=c.agence||agence(); if(ag) F.Agence=ag;
           if(c.dd) F.DateDeces=c.dd+"T12:00:00Z"; if(c.type) F.TypeObseques=c.type; if(c.nee) F.NomNaissance=c.nee;
           id=+(await poster(G+"Dossiers/items",jeton,F)).id; have[km]=id; out.dos.push({id:String(id),createdDateTime:now,lastModifiedDateTime:now,fields:F});
           garde({id:id}); }   // le Journal raté seul se refera, sans 2e ligne « Dossiers »
         if(!x.j){ var J={Title:nom,DossierID:id,Libelle:"Dossier créé",Etat:"Info",Origine:"Appli",Par:x.par||qui()||"",Quand:now}; await poster(JOU,jeton,J); out.jou.push(J); garde({j:1}); }
         try{ await registre(o,x); }catch(e){ console.warn("registre des outils",e); if(!(+x.r>4)){ garde({r:(+x.r||0)+1}); continue; } }   // la naissance déjà tapée n'est pas perdue : redonnée à la prochaine ouverture (5 fois au plus)
         fini();
       }catch(e){ console.warn("inscription du dossier",e); }
     }
   } finally { occupe=false; }
   return out; }
 /* le Journal dit qui a créé le dossier : tant que personne n'a touché son nom (« Qui êtes-vous ? », lib/qui.js), on attend ce choix */
 function apresQui(fn){ if(qui()) return fn(); var f=function(){ document.removeEventListener("pfqui",f); fn(); }; document.addEventListener("pfqui",f); }
 window.PFINSCRIT={noter:noter,attente:attente,inscrire:inscrire,apresQui:apresQui,cle:cle};
})();
