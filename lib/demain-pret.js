/* 29/12/2026 (l'agence : « pour pas qu'il y ait de loupés… que le fonctionnement il soit plus simple », carte « Demain est prêt ? ») :
   la veille, l'accueil compare ce que disent le dossier, le Planning, le bon envoyé et la fiche imprimée (règle : lib/croise.js), et ne montre QUE ce qui se contredit.
   Une contradiction = une carte de « À faire aujourd'hui » : une question, deux réponses avec leur source. La réponse touchée se corrige partout, et s'annule.
   « Je vérifie d'abord » la remet à plus tard. Rien à dire : une seule phrase, « Demain est prêt ✓ », et seulement si tout a été lu et que rien ne manque.
   Aucune liste de points verts, rien à retaper, rien ne part tout seul, aucun envoi n'est bloqué. Les porteurs pas encore choisis ne sont jamais réclamés ici.
     PFDEMAIN.monter({box, demo, test, jeton, qui})  → {lu(D)} : D = ce que lib/obseques-controle.js vient de lire ({info, plan, jou}), ou null si la lecture a échoué
     PFDEMAIN.phrase()                               → « Demain est prêt ✓ », « Lundi est prêt ✓ » ou ""  (lib/a-faire-jeu.js)
   Ce qu'une réponse écrit : la valeur là où elle était fausse, et une ligne au Journal (qui, quand, avant, après). Une fiche corrigée au stylo ne se réimprime pas.
   ?demo : exemple inventé, rien n'est lu ni écrit. */
(function(){
 "use strict";
 if(window.PFDEMAIN) return;
 var SITE="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/", ICI=(function(){ var s=document.currentScript; return s?s.src.replace(/[^\/]*$/,""):"lib/"; })();
 var S=function(v){ return String(v==null?"":v).trim(); }, esc=function(v){ return S(v).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); };
 var JN=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"], net=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); };
 var cle=function(n){ return PFHEURE.cle(n); }, avecH=function(d){ return !!(d.getHours()||d.getMinutes()); }, bas=function(t){ return t.charAt(0).toLowerCase()+t.slice(1); };
 /* le prochain jour ouvert (dimanche et fériés sautés) : la veille d'un week-end, on regarde jusqu'au lundi */
 function cible(){ var d=new Date(); d.setHours(0,0,0,0); do{ d.setDate(d.getDate()+1); }while(!d.getDay()||window.PFOUBLI&&PFOUBLI.ferie&&PFOUBLI.ferie(d)); return d; }
 function finDe(d){ var x=new Date(d); x.setHours(23,59,59,0); return x; }
 function quel(q){ var a=new Date(), n=Math.round((new Date(q).setHours(0,0,0,0)-a.setHours(0,0,0,0))/864e5); return n<=0?"aujourd'hui":n===1?"demain":bas(JN[new Date(q).getDay()]); }
 function script(f,pret){ return pret()?Promise.resolve():new Promise(function(ok,ko){ var s=document.createElement("script"); s.src=ICI+f; s.onload=function(){ ok(); }; s.onerror=function(){ ko(new Error("rechargez la page")); }; document.head.appendChild(s); }); }

 var CSS="#fbDem .ac [data-v]{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1.2;text-align:center;background:#f0f6ff!important;border:0!important;border-radius:16px!important;color:#0062c4!important;min-height:52px;text-decoration:none}#fbDem .ac [data-v] b{display:block!important;font:inherit;font-weight:700!important;color:inherit!important;margin:0!important;overflow-wrap:anywhere}#fbDem .ac [data-v] small{display:block;font-size:14px;font-weight:500;color:#5f5f66}"
  +"#fbDem .pfg-ux .ac [data-v]{min-height:84px;padding:12px 10px!important}#fbDem .pfg-ux .ac [data-v] b{font-size:22px!important;letter-spacing:-.01em}#fbDem .pfg-ux .ac [data-v].long b{font-size:17px!important;letter-spacing:0}#fbDem .pfg-ux .ac [data-v] small{font-size:15px}#fbDem .ac [data-v]:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}#fbDem .ac [disabled]{opacity:.5}";

 var ETAT=null;   /* {ecarts, missions, bonsLus} de la dernière lecture réussie */
 function phrase(){ var E=ETAT; if(!E||!E.bonsLus||E.n||!E.missions) return "";
  if(document.querySelector('#fbOub [data-court="Pas au Planning"],#fbDbl>div:not(.pfz),#fb [data-id^="h-"]:not([data-regle])')) return "";
  var P=window.PFOBS&&PFOBS.proches||{}, n=Math.round((E.jour-new Date().setHours(0,0,0,0))/864e5); if(Object.keys(P).some(function(c){ return P[c].n<=n&&P[c].manques.length; })) return "";
  return (n===1?"Demain":JN[new Date(E.jour).getDay()])+" est prêt ✓"; }

 function monter(o){ var box=o.box, L=[], D=null, occ=false, tour=0, tu={}; if(!box||!window.PFCROISE) return null;
  if(!document.getElementById("pfdemCss")){ var st=document.createElement("style"); st.id="pfdemCss"; st.textContent=CSS; document.head.appendChild(st); }
  var KD="pfb_demo_dem"; if(o.demo) try{ tu=JSON.parse(sessionStorage.getItem(KD)||"{}"); }catch(e){}
  var garder=function(){ if(o.demo) try{ sessionStorage.setItem(KD,JSON.stringify(tu)); }catch(e){} };
  var suite=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"";
  /* Microsoft peut rendre l'ancienne valeur quelques secondes : ce qui vient d'être répondu ne revient pas tout de suite */
  var signe=function(x){ return x.c+"|"+x.r.id+"|"+x.r.v.map(function(v){ return v.t; }).join("/")+(x.r.ligne?x.r.ligne._id:"")+(x.r.f?x.r.f._id:""); }, muet=function(x){ var t=tu[signe(x)]; return !!t&&(o.demo||Date.now()-t<90000); };

  /* ---------- lire ---------- */
  async function bons(A){ if(!A.length||o.demo) return {}; await script("saisie-partagee.js",function(){ return !!window.PFSAISIE; }); var R={};
   /* le fichier porte le n° de la liste « Dossiers » (lib/fiche-bon.js) */
   var t=await o.jeton(["Sites.Read.All"]), N={}, u=SITE+"Dossiers/items?$expand=fields($select=Defunt)&$top=999"; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); (j.value||[]).forEach(function(i){ N[cle((i.fields||{}).Defunt)]=i.id; }); u=j["@odata.nextLink"]; }
   await Promise.all(A.map(async function(c){ var k=sansNumero(c), d=null, n=N[c]; if(n){ d=await PFSAISIE.memoire.lire("Dossier "+n,"Bons"); if(d) k="Dossier "+n; } if(!d) d=await PFSAISIE.memoire.lire(k,"Bons"); R[c]={k:d?k:"",d:d}; })); return R; }
  /* 30/12/2026 (la direction : « ne plus rien retaper ») : ce que dit AVA, une voix de plus (lib/ava-copie.js : éteinte, rien n'est demandé). Un défunt saisi dans AVA dont une étape est proche, et rien ici : une carte, « Reprendre » */
  async function avaDe(A,d){ if(o.demo) return; try{ await script("ava-copie.js",function(){ return !!window.PFAVACO; }); if(!PFAVACO.actif()) return; var C=await PFAVACO.charger(o.jeton), L=C&&C.L||[], ici=d.info.concat(d.plan).map(function(f){ return {nom:net(f.Title),deces:f.Deces}; });
    A.forEach(function(a){ var f=a.f, T=L.length?PFAVACO.trouver(L,{nom:net(f.Title),deces:f.Deces,naiss:f.Naissance,ava:PFCROISE.note(f,"N° AVA")}):[]; if(T.length===1) f._ava=T[0]; });
    if(L.length) PFAVACO.nouveaux(L,ici).forEach(function(x){ var n=PFAVACO.nom(x); A.push({c:cle(n),f:{Title:n,_ava:x,_neuf:1},plan:[],J:[]}); });
   }catch(e){ console.warn("demain est prêt : AVA pas lu",e); } }
  /* le dossier a raison : retenu sur ce poste ; la question s'éteint pour tout le monde quand AVA est corrigé */
  function garderAva(r){ r.ava.k.forEach(function(k){ PFAVACO.passe(r.ava.x,k[0],k[1]); }); return {dit:"Dossier gardé. À corriger aussi dans AVA",defaire:async function(){ r.ava.k.forEach(function(k){ PFAVACO.passe(r.ava.x,k[0]); }); }}; }
  /* même calcul que cleM de lib/fiche-bon.js, pour un bon commencé avant le dossier */
  function sansNumero(c){ var h=5381; for(var i=0;i<c.length;i++) h=(h*33^c.charCodeAt(i))>>>0; return "Dossier sans numéro "+h.toString(36); }
  async function lu(d){ var moiT=++tour; if(occ) return; if(!d){ ETAT=null; if(window.PFLU) PFLU.ko("fbDem"); return; }
   if(o.demo) d=exemple(d); D=d; var j=cible(), jusqu=finDe(j), now=new Date(), P={}, A=[], vus={}, n=0;
   d.plan.forEach(function(p){ var c=cle(p.Title); (P[c]=P[c]||[]).push(p); var q=new Date(p.Quand||NaN); if(p.Statut!=="Annulé"&&p.Statut!=="Fait"&&q>=j&&q<=jusqu) n++; });
   d.info.slice().reverse().forEach(function(f){ var c=cle(f.Title); if(!c||vus[c]) return; vus[c]=1; var pl=P[c]||[], J=d.jou.filter(function(x){ return cle(x.Title)===c; }); A.push({c:c,f:f,plan:pl,J:J}); });
   await avaDe(A,d);
   var B={}, bl=true, aLire=A.filter(function(a){ return /^cr[ée]m/i.test(S(a.f.Obseques))&&a.J.some(function(x){ return x.Etape==="N2"&&!/annul/i.test(S(x.Etat)); })&&a.plan.some(function(p){ var q=new Date(p.Quand||NaN); return p.TypeInter==="Crémation"&&q>now&&q<=jusqu; }); });
   try{ B=await bons(aLire.map(function(a){ return a.c; })); }catch(e){ bl=false; console.warn("demain est prêt : bons pas lus",e); }
   if(moiT!==tour||occ) return; L=[];
   A.forEach(function(a){ var b=B[a.c]||(o.demo&&d.bon&&d.bon[a.c]?{k:"",d:d.bon[a.c]}:null);
    PFCROISE.ecarts({info:a.f,plan:a.plan,bon:b&&b.d,J:a.J,moi:o.qui,maintenant:now,jusqu:jusqu,gens:window.PFDEF&&PFDEF.qui}).forEach(function(r){ L.push({c:a.c,nom:net(a.f.Title),a:a,r:r,k:b&&b.k}); }); });
   L=L.filter(function(x){ return !muet(x); }); ETAT={n:L.length,missions:n,bonsLus:bl,jour:+j}; dessiner(); if(window.PFLU) PFLU[bl?"ok":"ko"]("fbDem"); if(window.PFJEU) PFJEU.ranger(true); }

  /* ---------- montrer ---------- */
  function lieuCourt(v){ return S(v).replace(/^(cr[ée]matorium|cimeti[èe]re) d(?:e |u |')/i,"").replace(/^chambre fun[ée]raire de /i,""); }
  function dessiner(){ box.innerHTML=L.map(function(x,i){ var r=x.r, type=r.type||"Obsèques", mo=type+" "+quel(r.quand)+(r.champ!=="lieu"&&r.champ!=="genre"&&r.p&&S(r.p.Lieu)?", "+lieuCourt(r.p.Lieu):""), h="";
    if(r.geste){ var q=encodeURIComponent(x.nom), u=r.geste==="bon"?"formulaires.html"+(suite?suite+"&":"?")+"g=crema#defunt="+q:"info-dossier/"+suite+"#defunt="+q+"&etape="+r.etape;
     h='<a class="pr" href="'+esc(u)+'">'+(r.geste==="bon"?"Ouvrir le bon":r.mot||"Corriger")+'</a>'+(r.geste==="bon"?'<button type="button" data-fin data-direct data-i="'+i+'" data-regle>Fait</button>':""); }
    else { var long=r.v.some(function(v){ return v.t.length>16; })?' class="long"':""; h=r.v.map(function(v,n){ return r.champ==="cendres"&&v.de==="bon"?'<a data-v'+long+' href="info-dossier/'+suite+'#defunt='+encodeURIComponent(x.nom)+'&amp;etape=ensuite"><b>'+esc(v.t)+'</b><small>'+esc(v.src)+'</small></a>':'<button type="button"'+long+' data-v="'+n+'" data-i="'+i+'"><b>'+esc(v.t)+'</b><small>'+esc(v.src)+'</small></button>'; }).join(""); }
    return '<div data-k="dem:'+esc(x.c+":"+r.id)+'" data-cle="'+esc("dem:"+signe(x))+'" data-def="'+esc(x.nom)+'" data-court="'+esc(r.q)+'" data-moment="'+esc(mo)+'" data-tard="Je vérifie d\'abord" data-quoi="'+esc(bas(r.q))+'" data-lim="'+new Date(r.quand).toISOString()+'"><i>🕐</i><div><b>'+esc(r.q+" "+x.nom)+'</b>'+(r.sous?'<span class="dit">'+esc(r.sous)+'</span>':"")+'</div><div class="ac">'+h+'</div></div>'; }).join(""); }

  /* ---------- corriger ---------- */
  var jet=async function(){ return o.jeton(["Sites.ReadWrite.All"]); };
  async function lireL(liste,id){ var r=await fetch(SITE+encodeURIComponent(liste)+"/items/"+encodeURIComponent(id)+"?$expand=fields",{headers:{Authorization:"Bearer "+await jet()},cache:"no-store"}); if(!r.ok) throw new Error(r.status); return (await r.json()).fields||{}; }
  async function ecrireL(liste,id,ch){ var r=await fetch(SITE+encodeURIComponent(liste)+"/items/"+encodeURIComponent(id)+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+await jet(),"Content-Type":"application/json"},body:JSON.stringify(ch)}); if(!r.ok) throw new Error(r.status); }
  var AG=null; function agenda(id){ (AG||(AG=script("agenda.js",function(){ return !!window.PFAGENDA; }))).then(function(){ return PFAGENDA.synchroniser({id:id},o.jeton,{}); }).catch(function(e){ console.warn("calendrier",e); }); }
  var Bouge=function(){ var e=new Error("quelqu'un vient de le changer, relisez"); e.bouge=1; return e; };
  var pareilQ=function(a,b){ return !S(a)&&!S(b)||PFHEURE.memeMinute(a,b); };

  async function appliquer(x,v){ if(x.r.ava&&v.de!=="ava") return garderAva(x.r);
   var r=x.r, f=x.a.f, p=r.p, A=[], dit="", nom=net(f.Title), type=r.type, defaire=async function(){ for(var i=A.length-1;i>=0;i--) await A[i](); };
   var plan=async function(id,avant,ch){ await ecrireL("Planning",id,ch); A.push(async function(){ await ecrireL("Planning",id,avant); agenda(id); }); agenda(id); };
   var dossier=async function(ch){ var av={}; Object.keys(ch).forEach(function(k){ av[k]=f[k]==null?"":f[k]; }); await ecrireL("InfoDossier",f._id,ch); A.push(function(){ return ecrireL("InfoDossier",f._id,av); }); };
   var noter=async function(l,m){ var j=await PFJOURNAL.noter(Object.assign({nom:f.Title,dossierId:+f.DossierID||0,etape:"N0",etat:"Info",libelle:l,motif:m||"",origine:"Accueil"},arguments[2]||{}),{jeton:o.jeton,direct:true}); if(j&&j.f&&j.f._id) A.push(function(){ return PFJOURNAL.changer(j.f._id,{Etat:"Annulé"},{jeton:o.jeton}); }); return j; };
   var bon=async function(cases){ if(!x.k) return; var av=null; await PFSAISIE.memoire.ranger(x.k,"Bons",nom,function(d){ av=JSON.parse(JSON.stringify(d.bons||{})); d.bons=d.bons||{}; Object.keys(d.bons).forEach(function(b){ cases.forEach(function(k){ var c=d.bons[b][PFCROISE.BON[k]]; if(c) c.b=PFCROISE.MARQUE; }); }); return d; },true);
     A.push(function(){ return PFSAISIE.memoire.ranger(x.k,"Bons",nom,function(d){ d.bons=av; return d; },true); }); };
   try{
    /* rien n'est écrit par-dessus ce qu'un collègue vient de changer */
    var F=await Promise.all([p&&p._id?lireL("Planning",p._id):null,f._id?lireL("InfoDossier",f._id):null]); if(F[0]&&(!pareilQ(F[0].Quand,p.Quand)||S(F[0].Lieu)!==S(p.Lieu)||S(F[0].PorteursNoms)!==S(p.PorteursNoms)||S(F[0].Accompagnant)!==S(p.Accompagnant)||F[0].Statut==="Annulé")) throw Bouge();
    var C=PFCROISE.COL[type]||[]; if(F[1]&&C.concat(["Notes","Repos","CeremonieLieu","Crema","Cimetiere","Naissance"]).some(function(k){ return S(F[1][k])!==S(f[k]); })) throw Bouge();
    var P=x.a.plan.filter(function(y){ return y.Statut!=="Annulé"; }), papier=function(q){ var y=window.PFMISSION&&PFMISSION.fiche({type:type,quand:q,lieu:S(p.Lieu),por:[]},x.a.J,type); return y&&y.avant&&y.change&&y.change.heure?". Corrigez la fiche imprimée au stylo":""; };

    if(r.champ==="quand"||r.champ==="recueil"&&v.de==="bon"){ var autre=r.v.filter(function(y){ return y!==v; })[0], q=new Date(v.val), ja=PFCROISE.jour(f[C[0]]), ma=PFCROISE.minutes(f[C[1]]), dq=ja&&new Date(ja);
     if(dq&&ma!=null) dq.setHours(Math.floor(ma/60),ma%60); if(v.sansH&&autre&&!autre.sansH) q.setHours(autre.val.getHours(),autre.val.getMinutes());   /* un jour sans heure garde l'heure que l'autre connaît */
     var vq=new Date(p.Quand), sui=null; if(!PFHEURE.memeMinute(vq,q)) await plan(p._id,{Quand:p.Quand},{Quand:q.toISOString()});
     /* ce qui dépend de cette étape la suit (l'inhumation, la famille, le transfert) : la règle commune (lib/heure-partout.js). Rien n'est demandé ici : ce qui reste à décider se dit, et l'accueil le montre (« Inhumation à vérifier ») */
     var H={nom:f.Title,type:type,avant:(dq&&!PFHEURE.memeMinute(dq,q)?dq:vq).toISOString(),apres:q.toISOString(),G:SITE,page:v.de==="bon"?"demain-bon":"demain",jeton:o.jeton,sansQuestion:true,poser:async function(id,ch){ await ecrireL("Planning",id,ch); agenda(id); }};
     if(!dq||!PFHEURE.memeMinute(dq,q)){ var R=await PFHEURE.apresPlanning(H); sui=R.inh; if(sui&&sui.defaire) A.push(sui.defaire); if(R.info) A.push(function(){ var av={}; av[C[0]]=S(f[C[0]]); av[C[1]]=S(f[C[1]]); return ecrireL("InfoDossier",f._id,av); });
      if(R.f&&R.f._id) A.push(function(){ return PFJOURNAL.changer(R.f._id,{Etat:"Annulé"},{jeton:o.jeton}); }); if(!R.info) throw new Error(R.erreur||"réessayez");
      /* le bon avait raison : le crématorium a déjà la bonne heure, « Correction à envoyer » (lib/correction.js) ne le réclame pas */
      if(v.de==="bon"&&window.PFCORR){ var cn=/avold/i.test(S(f.Crema||p.Lieu))?"Saint-Avold":"Sarrebruck"; await noter("Déjà prévenu : Crématorium de "+cn,"dest=crema|"+cn+";champs=cre",{etape:"COR",etat:"Fait"}); } }
     else { await noter("Planning corrigé : "+PFHEURE.txt({type:type,avant:vq,apres:q}),"type="+type+";avant="+vq.toISOString()+";apres="+q.toISOString()+";page=demain");
      sui=await PFHEURE.suivre(H,{info:{id:f._id,fields:f},dosId:+f.DossierID||0,lignes:P.map(function(y){ return {id:y._id,fields:y}; })}); if(sui&&sui.defaire) A.push(sui.defaire); }
     dit=(r.champ==="recueil"?type+" à "+PFCROISE.hTxt(q.getHours()*60+q.getMinutes()):v.t)+" partout"+(sui&&sui.dit?", "+sui.dit:"")+papier(q); }

    else if(r.champ==="recueil"||r.champ==="naissance"&&v.de==="dossier"||r.champ==="cendres"){ await bon(v.cases); await noter(PFCROISE.ARENVOYER+" : "+(r.champ==="naissance"?"date de naissance":({recueil:"recueillement ",cendres:"cendres, "}[r.champ])+v.t.replace(/\u00a0/g," ")),"page=demain",{etape:"HEURE"}); dit="Dossier gardé. Le bon est à renvoyer"; }
    else if(r.champ==="naissance"){ await dossier({Naissance:v.val}); await noter("Date de naissance corrigée, comme sur le bon du crématorium"); /* jamais la date elle-même au Journal */ dit=v.t+" partout"; }

    else if(r.champ==="lieu"&&!(v.de==="plan"&&r.v[0].de==="fiche")){ if(v.de!=="plan") await plan(p._id,{Lieu:S(p.Lieu)},{Lieu:v.val});
     if(v.de!=="dossier"&&r.col){ var ch={}, val=v.val; if(type==="Crémation") val=/avold/i.test(val)?"Saint-Avold":/sarre?br|saarbr/i.test(val)?"Sarrebruck":val;
      /* la mise en bière peut se faire ailleurs que là où le défunt repose : le lieu de repos ne bouge pas */
      if(type==="Mise en bière"){ var vn=PFCROISE.note(f,"Lieu de mise en bière"); ch.Notes=vn?String(f.Notes).replace("Lieu de mise en bière : "+vn,function(){ return "Lieu de mise en bière : "+val; }):[S(f.Notes),"Lieu de mise en bière : "+val].filter(Boolean).join("\n"); } else ch[r.col]=val;
      await dossier(ch); }
     await noter("Lieu corrigé : "+bas(type)+", "+v.t,"avant="+r.v.filter(function(y){ return y!==v; })[0].t+";page=demain"); dit=v.t+" partout"; }

    else { /* l'équipe, ou le lieu écrit sur la fiche : le Planning a raison = la fiche se corrige au stylo et ne se réimprime pas ; la fiche a raison = on reporte */
     var sar=window.PFDEF&&PFDEF.estSarre(p), col=sar?"Accompagnant":"PorteursNoms", so=type==="Cérémonie"?P.filter(function(y){ return y.TypeInter==="Inhumation"&&y._id&&y.Statut!=="Fait"&&new Date(y.Quand).toDateString()===new Date(p.Quand).toDateString()&&(!S(y.PorteursNoms)||S(y.PorteursNoms)===S(p.PorteursNoms)); })[0]:null;
     if(v.de==="fiche"){ var c1={}, a1={}; c1[col]=v.val.join(", "); a1[col]=S(p[col]); await plan(p._id,a1,c1); if(so) await plan(so._id,{PorteursNoms:S(so.PorteursNoms)},{PorteursNoms:v.val.join(", ")}); await noter("Équipe corrigée d'après la fiche : "+bas(type)+", "+v.t,"avant="+r.v[1].t+";page=demain"); dit="Planning corrigé : "+v.t; }
     else { var ligne=function(y,q){ return {type:y.TypeInter,quand:q||y.Quand,lieu:S(y.Lieu),por:y===so&&!S(y.PorteursNoms)?r.por:window.PFDEF?PFDEF.qui(y):r.por}; };
      await noter("Fiche corrigée au stylo : "+bas(type),window.PFSORTIES?PFSORTIES.fiche(type,p.Lieu):type,{etape:"FM",etat:"Fait",preuve:PFMISSION.trace([ligne(p,r.avant.quand)].concat(so?[ligne(so)]:[]))}); dit="Corrigez la fiche imprimée au stylo : "+v.t; } }
    return {dit:dit,defaire:defaire};
   }catch(e){ try{ await defaire(); }catch(y){ console.warn("demain est prêt : retour en arrière",y); e.moitie=1; } throw e; } }

  /* « C'est fait » : dit au crématorium autrement que par un nouveau bon */
  async function regler(x){ var r=x.r, A=[], f=x.a.f, noter=async function(z){ var j=await PFJOURNAL.noter(z,{jeton:o.jeton,direct:true}); if(j&&j.f&&j.f._id) A.push(function(){ return PFJOURNAL.changer(j.f._id,{Etat:"Annulé"},{jeton:o.jeton}); }); };
   if(r.ligne){ await PFJOURNAL.changer(r.ligne._id,{Etat:"Fait"},{jeton:o.jeton}); A.push(function(){ return PFJOURNAL.changer(r.ligne._id,{Etat:"Info"},{jeton:o.jeton}); }); }
   if(r.f) await noter(PFHEURE.regler(r.f));
   if(r.cases&&x.k){ var av=null; await PFSAISIE.memoire.ranger(x.k,"Bons",net(f.Title),function(d){ av=JSON.parse(JSON.stringify(d.bons||{})); Object.keys(d.bons||{}).forEach(function(b){ r.cases.forEach(function(k){ var c=d.bons[b][PFCROISE.BON[k]]; if(c) c.b=PFCROISE.MARQUE; }); }); return d; },true); A.push(function(){ return PFSAISIE.memoire.ranger(x.k,"Bons",net(f.Title),function(d){ d.bons=av; return d; },true); });
     await noter({nom:f.Title,dossierId:+f.DossierID||0,etape:"N0",etat:"Info",libelle:"Crématorium prévenu des heures",origine:"Accueil"}); }
   return {dit:"Crématorium prévenu",defaire:async function(){ for(var i=A.length-1;i>=0;i--) await A[i](); }}; }

  var relire=function(){ document.dispatchEvent(new Event("pfheure")); };
  box.addEventListener("click",async function(e){ var b=e.target.closest("button[data-i]"); if(!b) return; e.preventDefault(); if(occ) return; var x=L[+b.dataset.i], fin=b.dataset.regle!=null, v=fin?null:x&&x.r.v[+b.dataset.v]; if(!x||!fin&&!v) return;
   occ=true; var div=b.closest("[data-k]"), B=[].slice.call(div.querySelectorAll("button")); B.forEach(function(y){ y.disabled=true; }); var R=null, err=null;
   try{ R=o.demo?{dit:fin?"Crématorium prévenu":v.t+(x.r.champ==="gens"?"":" partout"),defaire:async function(){}}:await (fin?regler(x):appliquer(x,v)); }catch(y){ err=y; console.warn("demain est prêt",y); }
   occ=false;
   if(err){ B.forEach(function(y){ y.disabled=false; }); if(window.PFCONFIRME) PFCONFIRME.toast("⚠️ "+(err.moitie?"Corrigé à moitié : vérifiez le dossier et le Planning":err.bouge?"Pas corrigé : "+err.message:"Pas corrigé : "+(window.PFLU?PFLU.dire(err):err.message))); if(err.bouge||err.moitie) relire(); return; }
   var s=signe(x); tu[s]=Date.now(); garder(); L=L.filter(function(y){ return y!==x; }); if(ETAT) ETAT.n=L.length; dessiner(); if(window.PFJEU) PFJEU.ranger(true);
   if(window.PFPLUS) PFPLUS.annulable("✓ "+R.dit,async function(){ await R.defaire(); delete tu[s]; garder(); if(o.demo) lu(D0); else { ETAT=null; setTimeout(relire,600); } }); if(!o.demo) setTimeout(relire,1500); });

  /* ---------- l'exemple ---------- */
  var D0=null; function exemple(d){ D0=d; var q=cible(), jj=PFHEURE.jj(q), h=function(a,b){ var y=new Date(q); y.setHours(a,b||0); return y.toISOString(); };
   return {info:[{Title:"Alix EXEMPLE",Obseques:"Crémation",Crema:"Saint-Avold",CremaLe:jj,CremaA:"14h00"}],plan:[{Title:"Alix EXEMPLE",TypeInter:"Crémation",Quand:h(14,30),Lieu:"Saint-Avold",Statut:"Prévu",PorteursNoms:"Alex"}],jou:[]}; }
  return {lu:function(d){ return lu(d).catch(function(e){ console.warn("demain est prêt",e); ETAT=null; if(window.PFLU) PFLU.ko("fbDem"); }); }}; }

 window.PFDEMAIN={monter:monter,phrase:phrase};
})();
