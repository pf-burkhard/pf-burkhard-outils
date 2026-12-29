/* 24/12/2026 (l'agence, carte « Le chemin, avec les 5 blocages ») : LE CHEMIN dans la page d'un défunt (dossier.html).
   Trois fichiers, trois rôles : lib/etapes.js calcule, lib/chemin.js montre, et celui-ci fait le lien avec la page :
     1. ce que la page sait déjà (Info de dossier, Planning, Journal, tableaux de suivi) devient des étapes ;
     2. chaque bouton écrit là où l'équipe écrivait déjà (Journal dossiers, Planning, Info de dossier), et tout s'annule.
   Il se charge APRÈS le script de dossier.html et se sert de ses fonctions (jouDe, etapes, ecrirePlan, scReponses…).
   Une note au Journal se voit tout de suite et s'enregistre derrière ; le Planning et l'Info de dossier attendent la réponse de Microsoft.
   Pas lu, ou mal lu : aucun cadenas, la page le dit, et tout le reste de la page sert comme d'habitude.

   PFPARCOURS.voir(d, S, ty, sc)   dessine le chemin du défunt affiché (appelé par voir() de la page)
   PFPARCOURS.sujet("scelles")     une seule chose, une famille par ligne (dossier.html#sujet=scelles, ouvert depuis « Suivis ») ;
                                   urnes, gravures, médaillons et Keskastel ont déjà cet écran dans « Suivis »
   PFPARCOURS.verrou(d, étape)     le cadenas fermé devant une étape de la frise, sinon null */
(function(){
 "use strict";
 if(window.PFPARCOURS||!window.PFCHEMIN||!window.PFETAPES) return;
 const P=window.PFETAPES, O=P.outils, T=O.S;
 /* « Terminer le dossier » ne se demande pas pour les obsèques d'avant la mise en place : leurs suivis sont restés dans les tableaux */
 const DEPUIS=new Date(2026,11,1);

 /* ---------- qui regarde, et quelle agence a reçu la famille ---------- */
 const qui=()=>{ try{ return window.PFQUI&&PFQUI.get()||localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } };
 const agenceDe=par=>par&&PFEQUIPE.est(par,"forbach")?"Forbach":"Behren";
 function moi(){ const q=qui(); if(q) return agenceDe(q); try{ return localStorage.getItem("pfb_agence")==="Forbach"?"Forbach":"Behren"; }catch(e){ return "Behren"; } }
 const famille=(d,S)=>/^(Behren|Forbach)$/.test(d.ag||"")?d.ag:agenceDe(S.par||d.sais&&d.sais.par||"");

 /* ===================== 1. ce que la page sait → les étapes ===================== */
 const recent=(a,b)=>Date.parse(b.Quand)-Date.parse(a.Quand);
 const le=(q,now)=>{ const t=O.quand(q,false,now); return /\d/.test(t)?"le "+t:t; };
 /* « Écrire à la mairie » et « Nécro & avis » commencés : c'est leur étape qui dit « Reprendre » */
 const COURS={"Nécro & avis":"avis","Écrire à la mairie":"mairie"}, DESSIN={"Bon de gravure":"gravure","Bon de médaillon":"portrait","Bon d'urne":"urne","Marbrerie de Keskastel":"marbrier"};
 const NOM_MISSION={"Sortie de corps":"Transfert avant mise en bière","Crémation":"Crémation à Sarrebruck"}, ID_MISSION={"Sortie de corps":"sor","Mise en bière":"meb","Transfert":"tra","Cérémonie":"cer","Convoi":"cer","Crémation":"cre","Inhumation":"inh"};

 /* « Crémation à Sarrebruck » seulement si elle y est (29/12/2026 : Saint-Avold s'appelait Sarrebruck aussi) */
 const nomMission=(t,lieu)=>t==="Crémation"&&!/sarre|saar/i.test(lieu||"")?t:NOM_MISSION[t]||t;
 /* les missions à venir sans personne : la mise en bière à part, puis une équipe par jour ; l'accompagnant de Sarrebruck seul */
 function equipes(d,R,now){ const auj=new Date(now); auj.setHours(0,0,0,0); const L=[], vu=[];
  d.plan.forEach(p=>{ if(!p.manque||p.fait||!p.quand||p.quand<auj) return; const r=R.find(x=>x.P===p); vu.push(p.type);
   L.push(r||{id:ID_MISSION[p.type]||"",typ:p.type,l:p.type,P:p,quand:p.quand,avecH:O.aH(p.quand),lieuP:p.lieu,qui:[]}); });
  R.forEach(r=>{ if(r.st==="prev"&&r.quand&&!r.P&&BESOIN[r.typ]&&!vu.includes(r.typ)) L.push(r); });
  const G={};
  L.sort((a,b)=>a.quand-b.quand).forEach(r=>{ const urne=URNES.includes(r.typ), acc=!!(r.P&&r.P.manque==="accompagnant"), id=urne?"urne":acc?"acc":r.typ==="Mise en bière"?"meb":r.typ==="Sortie de corps"?"sor":"jour"+O.jcle(r.quand);
   (G[id]||(G[id]={id,r:id==="meb"?"meb":"",acc:acc||urne,urne,quand:r.quand,L:[]})).L.push(r); });
  return Object.values(G).map(g=>{ g.txt=g.L.map((r,i)=>{ const n=nomMission(r.typ,r.P?r.P.lieu:r.lieuP); return i?O.mini(n)+(O.aH(r.quand)?" à "+O.heure(r.quand):""):n+" "+O.quand(r.quand,O.aH(r.quand),now); }).join(", puis "); return g; }); }

 /* l'urne : le même calcul que Suivis (lib/urne-suite.js), gardé tant que rien n'a changé */
 let UK=[], UL=[];
 function urnes(){ if(!window.PFURNE||!window.PFURNES) return [];
  try{ if(DEMO){ const a=PFURNES.exemples(), s=JSON.parse(sessionStorage.getItem("pfb_demo_suivis")||"null"), t=s&&s[WB_GMU]&&s[WB_GMU].DossiersUrnes; a.visite=n=>PFURNE.visite(n); if(t&&t.values) a.tableau=t.values;
     const L=PFURNE.toutes(a); L.forEach(x=>{ const v=a.visite(x.nom); if(v&&v.ligne&&v.ligne.etape===3){ x.g="fini"; x.s="Destination faite"; } }); return L; }
   if(!PLUS.urnV) return []; const K=[PLUS.urnV,PLUS.jou,COMMUN.plan,COMMUN.plan.length]; if(K.every((x,i)=>x===UK[i])) return UL; UK=K;
   return UL=PFURNE.toutes({tableau:PLUS.urnV,jou:PLUS.jou||[],plan:COMMUN.plan.map(it=>({id:it.id,...it.fields})),test:TEST}); }
  catch(e){ console.warn("urnes",e); return []; } }
 function urneDe(d,now){ const L=urnes(), x=L.find(u=>cle(u.nom)===d.k)||L.find(u=>memeDefunt(d,u.nom)); if(!x) return null; const m=d.plan.filter(p=>URNES.includes(p.type)&&p.quand&&!p.fait).sort((a,b)=>a.quand-b.quand)[0];
  return {g:x.g,s:x.s,le:x.g==="rdv"&&m?m.quand:x.le,l:x}; }

 /* le corps, puis l'urne : partent-ils hors de France ? Le lieu écrit suffit (lib/laissez-passer.js) */
 function horsDe(d,S,ty,R){ if(!window.PFPASSE) return null; const k=S.k||{}, r=i=>(R||[]).find(x=>x.id===i)||{}, h=PFPASSE.destination({crem:/cr[ée]m/i.test(ty),inhu:/inhum/i.test(ty),crema:k.crema,cre:r("cre").lieu,cim:k.cim,inh:r("inh").lieuP||r("inh").lieu}); return h; }
 function cendresDe(d,now){ if(!window.PFPASSE) return null; const p=d.plan.filter(x=>URNES.includes(x.type)&&!x.fait&&PFPASSE.pays(x.lieu)).sort((a,b)=>(a.quand||0)-(b.quand||0))[0]; return p?{pays:PFPASSE.pays(p.lieu),ville:T(p.lieu).split(/\s*[(,]/)[0],quand:p.quand||null}:null; }

 /* la famille à appeler (lib/appels.js) : sur quelle étape */
 const appelDe=l=>{ const t=T(l.court)+" "+T(l.motif); return /m[ée]daillon/i.test(t)?"m":/gravure/i.test(t)?"g":/urne/i.test(t)?"u":/travaux|cimeti/i.test(t)?"k":""; };

 /* 24/12 (l'agence : « des fois il y a des modifications ») : un porteur, une heure ou un lieu changé depuis la fiche (lib/mission-suivi.js, le même calcul que le Planning).
    null = fiches d'avant, sans leur trace : l'heure seule se compare encore, par lib/heure-partout.js */
 function ficheChangee(d,J){ if(!window.PFMISSION) return null; let vu=false, R=null;
  /* 29/12/2026 (l'agence : « pourquoi refaire ? ») : une mission faite, ou dont l'heure est passée, ne fait jamais refaire sa fiche */
  d.plan.filter(p=>p.quand).sort((a,b)=>a.quand-b.quand).forEach(p=>{ const f=PFMISSION.fiche({type:p.type,quand:p.quand,lieu:p.lieu,por:p.por.length?p.por:p.acc?[p.acc]:[]},J,p.type); if(!f||!f.avant) return; vu=true;
   const ce=PFMISSION.stylo(f.change);   /* 29/12/2026 18 h 44 : jour, heure, lieu, à écrire au stylo ; un porteur changé ne demande rien */
   if(ce&&!R&&!p.fait&&!PFMISSION.passee(p.quand)) R={quand:p.quand.toISOString()+":"+PFMISSION.phrase(f.change),txt:O.mini(nomMission(p.type,p.lieu))+" : "+ce}; });
  return vu?{refaire:R}:null; }
 /* ---------- les règles funéraires (lib/regles.js) : ce qu'il y a à dire, ou rien ---------- */
 const cadreDe=(d,k,ty)=>PFREGLES.cadre({deces:pJour(d.dd)||pJour(d.inf&&d.inf.Deces),depart:PFREGLES.depart(k.notes),type:ty,crema:k.crema});
 function reglesDe(d,k,o){ const X=PFREGLES, c=cadreDe(d,k,o.ty), V={delai:null,sans48:null,dernier:""}; if(o.fini) return V;
  const dd=pJour(d.dd)||pJour(d.inf&&d.inf.Deces), dep=X.depart(k.notes), info=versInfo(d,"ensuite");
  /* sans la date du décès, rien ne se calcule : on la demande une fois l'Info de dossier faite */
  if(!c){ if(o.infoOk&&!(o.oq&&O.nJours(o.oq,o.now)<0)) V.delai={t:"Quel jour est le décès ?",s:"Pour connaître le dernier jour des obsèques",cle:"delai:deces",b:{l:"Compléter",a:"go",href:versInfo(d,"repos")}}; return V; }
  if(c.lim) V.dernier=X.dit(c.lim);
  const a=X.alerte({cadre:c,obs:o.oq,now:o.now}); if(a&&!X.suivi(o.J,a).ok) V.delai=mots(a);
  const s=o.sor; if(s&&s.quand&&s.st==="prev"&&dd&&!dep&&X.ecart(s.quand,dd)>2) V.sans48={t:X.transfert(s.quand,dd),q:s.quand};
  return V;
  function mots(a){ if(a.quoi==="depart") return {t:a.k==="procureur"?"Le procureur a donné son accord ?":"Le défunt est arrivé en France ?",s:"Les 14 jours partent de ce jour-là",cle:"delai:"+a.k,b:{l:"Noter le jour",a:"go",href:info}};
   const cle="delai:"+O.jcle(a.jour), dem=X.suivi(o.J,a).dem;
   /* dès l'alerte, pas seulement les 2 derniers jours : la préfecture ferme le week-end et les jours fériés. Le mail : lib/derogation.js */
   const prefet=a.lim&&a.quoi!=="tot"?{...X.PREF,n:X.PREF.n+(o.crem?"":". Cimetière d'un autre département : sa préfecture"),dem:!!dem,ferme:PFPASSE.fermee(o.now,O)}:null;
   return {t:a.quoi==="tard"?"La date prévue est trop tard":a.quoi==="tot"?"La date prévue est trop tôt":"Fixer la date des obsèques",s:a.quoi==="tot"?a.t.replace(/^.*? : p/,"P"):"Au plus tard "+X.dit(a.lim),mot:a.quoi==="date"?X.reste(a.reste):"",grave:a.grave,cle,prefet,dem,
    loi:a.quoi==="tot"&&c.sar?"sarre":"",l:a.quoi==="date"?"Choisir la date":"",et:a.quoi==="date"&&o.infoOk&&o.ty?(o.crem?"cre":"inh"):""}; } }
 /* avant d'enregistrer un jour ou des porteurs : la règle à dire, ou rien. Le 2e toucher enregistre quand même */
 function avis(d,e,g,v,C){ const X=PFREGLES;
  if(g.a==="porteurs") return X.R.lever&&!e.groupe.acc&&!e.groupe.urne&&v.sel.length===1?"Seul ? "+X.R.lever.t:"";
  if(g.a!=="dates"||!v.q) return ""; const mort=pJour(d.dd); if(mort&&O.nJours(v.q,mort)<0) return "C'est avant le jour du décès ("+mort.toLocaleDateString("fr-FR")+")."; if(v.q<new Date()) return "";   /* déjà fait : aucune règle à rappeler */
  const S=sait(d), k=S.k||{}, dep=X.depart(k.notes), ty=typeDe(d,S), et=e.saisie.et;
  const j=et==="cre"||et==="inh"||et==="cer"&&!C.crem?X.juger(v.q,cadreDe(d,k,ty)):null;
  const acc=j&&j.n==="tard"&&X.suivi(jouDe(d),{quoi:"tard",jour:X.lire(v.q),lim:cadreDe(d,k,ty).lim}).ok;
  const r=X.repos(v.q); return j&&!acc&&(j.n!=="juste"||!r)?j.t+".":et==="sor"&&!dep&&X.transfert(v.q,pJour(d.dd))||r; }
 /* « Que demande la famille ? » (⋯, lib/services.js) : elle l'a demandé, donc c'est oui */
 const demandes=J=>J.filter(f=>f.Etape==="SERVICES"&&!/annul/i.test(T(f.Etat))&&/(^|;)demande=/.test(T(f.Motif))).map(f=>({s:O.motif(f.Motif).service,q:f.Quand}));

 function calculer(d,S,ty,sc){ const now=new Date(), k=(S=S||sait(d)).k||{}; if(ty===undefined) ty=typeDe(d,S);
  if(sc===undefined) sc=!!ty&&!!window.PFSCEL&&PFSCEL.utile({type:ty,repos:k.repos,cim:k.cim||d.cim,pf:k.pf}).utile;
  const J=jouDe(d), R=etapes(d,S,ty), lu=COMMUN.lu||{}, infoOk=infoOK(d), nj=q=>O.nJours(q,now), crem=/cr[ée]m/i.test(ty);
  const ob=R.find(r=>r.id==="cre"||r.id==="inh")||null, oq=ob&&ob.quand||(d.obs?pJour(d.obs):null), dd=pJour(d.dd), fini=!!ob&&ob.st==="ok", passe=!fini&&(oq?nj(oq)<=-3:!!dd&&nj(dd)<-21);
  const {delai,sans48,dernier}=reglesDe(d,k,{ty,crem,oq,dd,sor:R.find(r=>r.id==="sor"),infoOk,fini:fini||passe,now,J});
  let recap=null, rappel=null; const rc=S.src==="info"&&infoOk?recapDe(d):null;
  if(rc!==null){ recap=window.PFRECAP?PFRECAP.etat(rc?[rc].concat(J):J,k,()=>true):rc?{t:"envoye",rc}:{t:"pas"};
   /* la veille : le mail de la crémation seule, si le récap est parti un autre jour */
   const c=crSuite(d), f=c&&crEnvoye(d,c); if(c&&c.proche&&(f||recap&&recap.t==="envoye"&&recap.rc&&nj(new Date(recap.rc.Quand))<0)) rappel={q:c.q,txt:O.quand(c.q,true,now),fait:f}; }
  const sar=crem&&/sarre?br|saarbr/i.test(T(k.crema)+" "+T(ob&&ob.lieu)), bon=J.filter(f=>f.Etape==="N2"||sar&&/^Bon cr[ée]matorium .*imprim/i.test(T(f.Libelle))).sort(recent)[0];
  let refaire=null; const F2=ficheChangee(d,J); if(F2) refaire=F2.refaire; else if(window.PFHEURE){ const c=PFHEURE.aRefaire(J), n=c&&(NOM_MISSION[c.type]&&c.type!=="Crémation"?NOM_MISSION[c.type]:c.type); if(c){ const a=c.avant&&new Date(c.avant), b=new Date(c.apres);
   refaire={quand:c.quand,txt:n+" "+(a&&O.aH(a)&&O.jcle(a)===O.jcle(b)?": "+O.heure(b):O.quand(b,O.aH(b),now))}; } }
  const G=equipes(d,R,now), L={g:[],m:[],k:[]}, rang={nous:0,att:1,fini:2}, A={g:0,m:0,u:0,k:0}, F=(PLUS.fic||[]).filter(x=>garde(x.nom)&&memeDefunt(d,x.nom)&&!x.info&&x.titre!=="Info de dossier");
  (PLUS.suiv||[]).forEach(x=>{ if(L[x.t]&&x.c&&garde(x.nom)&&memeDefunt(d,x.nom)) L[x.t].push({g:x.c.g,ou:x.c.ou,s:x.c.s,w:x.c.w,of:x.tb==="OF",pas:x.pas||0,clos:!!x.clos}); });
  Object.values(L).forEach(x=>x.sort((a,b)=>rang[a.ou]-rang[b.ou])); appelsDe(d).forEach(l=>{ const t=appelDe(l); if(t) A[t]=l; });
  /* part-il hors de France ? la mairie n'a alors que la fermeture à donner (lib/laissez-passer.js) */
  const hors=horsDe(d,S,ty,R), docs=crem&&window.PFSCANSDEF&&PFSCANSDEF.docs?PFSCANSDEF.docs({prenom:d.prenom||"",nom:d.nom||""}):null;
  const cours=t=>F.some(x=>COURS[x.titre]===t), env=v=>vers("info-dossier/",[["id",d.id||""],[v,"1"]]), mai=[["cim",k.cim||d.cim],["type",hors?"":ty],["scel",sc?"1":"0"],["demande","tt"],["emp",k.emp]].concat(hors?[["dem",["acte de décès","acte international","fermeture du cercueil"].concat(sar?["crémation"]:[],sc?["scellés"]:[]).join(",")]]:[]);
  const M=window.PFMAIRIE?PFMAIRIE.bilan(J,ty,sar):null, ac=P.accord(J,M), besoin=["fermeture du cercueil"].concat(hors?[]:crem?["crémation"]:["inhumation"]).filter(x=>!ac.recu.includes(x)&&!ac.oral.includes(x));
  const cimC=M&&!hors&&!crem?PFMAIRIE.communeCim(k.cim||d.cim):"", pasM=M&&!hors?PFMAIRIE.manque(M,cimC).filter(x=>besoin.includes(x)):[], ouM=pasM.join()==="inhumation"?cimC:"";   /* deux mairies : le mail pas encore parti */
  const H={planning:vers("planning/"),info:versInfo(d),infoA:et=>versInfo(d,et),necro:vers("necro/",[["deces",d.dd],["obs",d.obs],["cim",d.cim]]),recap:env("recap"),rappel:env("rappel"),bon:vers("formulaires.html?g=crema"),
   mairie:vers("mairie.html",mai),mairie2:vers("mairie.html",mai.slice(0,4).concat([["dem",pasM.join(",")],["ou",ouM]])),mairieVoir:"#dMai",relance:vers("mairie.html",mai.slice(0,3).concat([["relance",besoin.join(",")],["ou",ac.ou],["recu",ac.recu.join(",")]])),
   marbrier:vers(/lantz/i.test(T(k.mar))?"formulaires.html?f=lan":"keskastel.html"),medaillon:vers("commander.html?c=m"),gravure:vers("commander.html?c=g"),urne:vers("commander.html?c=u"),fiche:ficheURL(d),plaquette:adresse(d)+"&faire=plaquette",plaquetteChange:window.PFPLAQUE&&PFPLAQUE.change(d)||"",ficheConf:ficheURL(d)+"&heure=attente",
   suivi:t=>DEMO?"suivi/?demo&t="+t+"#defunt="+encodeURIComponent(nomDe(d)):vers("suivi/?t="+t),appel:(DEMO?"afaire/?demo":"afaire/"+(TEST?"?test="+encodeURIComponent(Q.get("test")||"1"):""))+"#defunt="+encodeURIComponent(nomDe(d))};
  const C=P.calcul({poser:!!window.PFPOSER,ty,k,ag:famille(d,S),infoOk,infoId:!!d.infId,infoCours:!!(d.cours.info||d.sais),infoLe:d.inf&&{Quand:d.inf.PrisLe},R,jou:J,obs:obsDe(d,S,ty),sc,bilan:M,pasMairie:pasM,ouMairie:ouM,
   necro:d.fait.necro||J.some(f=>f.Etape==="AVIS"&&!/annul/i.test(T(f.Etat)))?true:DEMO||lu.reg?false:null,necroCours:!!d.cours.necro||cours("avis"),maiCours:cours("mairie"),recap,rappel,fiche:ficheDe(d),refaire,equipes:G.filter(g=>!g.urne),poseUrne:G.find(g=>g.urne)||null,
   docs:docs&&window.PFPAPIERS?docs.map(PFPAPIERS.titre):null,bon:crem?bon||false:null,delai,sans48,dernier,deux:(k._conf||[])[0]||null,rep:scReponses(d),libre:window.PFSERVICES?PFSERVICES.dateLibre(dd||oq):null,veut:demandes(J).concat(window.PFAPART?PFAPART.veut(k.Notes||k.notes):[]),epr:window.PFEPREUVE?PFEPREUVE.lire(J):null,urne:crem?urneDe(d,now):null,urneCmd:!!d.fait.urne,cendres:crem?cendresDe(d,now):null,lignes:L,appel:A,suiviLu:!!PLUS.suiv,suiviKO:!!PLUS.suivErr||!!(PLUS.suivKO&&PLUS.suivKO.size),
   obsLe:oq,nouveau:!!oq&&oq>=DEPUIS,passe,now,href:H,reste:F.filter(x=>!COURS[x.titre]).map(x=>({t:x.titre,i:DESSIN[x.titre],ag:x.par?agenceDe(x.par):"",s:"Commencé"+(quiNom(x.par)?" par "+quiNom(x.par):""),href:vers(x.lien||"necro/"),x}))});
  C.jours={}; R.forEach(r=>{ if(r.quand&&r.st!=="ok"&&r.st!=="non") C.jours[r.id]=r.quand; }); C.R=R; C.propose=g=>{ const r=g&&g.L&&g.L[0]; return r?proposes(d,r):[]; }; C.S.forEach(e=>{ if(e.groupe&&e.saisie&&e.saisie.type==="qui"&&!e.saisie.sel.length) e.saisie.sel=C.propose(e.groupe); }); C.urne=urneDe; C.H=H; return C; }

 /* 25/12/2026 (essai) : les heures proposées d'un coup (lib/poser-obseques.js), avec les autres missions du Planning */
 const mission=f=>({nom:T(f.Title),type:f.TypeInter||"",quand:new Date(f.Quand),lieu:f.Lieu||"",statut:f.Statut||"",qui:[...T(f.PorteursNoms).split(/[;,]/),...T(f.Accompagnant).split(/[;,]/)].map(T).filter(Boolean).map(prenom1)});
 const autresMissions=(d,siens)=>COMMUN.plan.map(x=>x.fields||{}).filter(f=>/^(Prévu|Fait)$/.test(f.Statut)&&f.Quand&&!!memeDefunt(d,f.Title)===!!siens&&(siens||garde(f.Title))).map(mission);
 function propositions(d,e,v,sel,C){ const S=sait(d), k=S.k||{}, ty=typeDe(d,S), R={}, now=new Date(), c=cadreDe(d,k,ty);
  C.R.forEach(r=>{ if(r.id==="meb"||r.id==="cer"||r.id==="cre"||r.id==="inh") R[r.id]={quand:r.quand,avecH:r.avecH,st:r.st,suite:r.id==="inh"&&!r.avecH&&!!r.quand&&!!(rangee(C,"cer")||{}).quand&&O.nJours(r.quand,rangee(C,"cer").quand)===0}; });
  const lieu=T(k.cerL)+" "+T((rangee(C,"cer")||{}).lieu), rec=/Recueil de la famille : (Oui|Non)/i.exec(String(k.notes||"")), jourObs=v.creJ||v.inhJ||v.jour, q=jourObs&&PFREGLES.lire(jourObs);
  const p=PFPOSER.plan({R,cer:!!e.saisie.cer,crem:C.crem,crema:k.crema||T((rangee(C,"cre")||{}).lieu),recueil:rec?O.maj(rec[1].toLowerCase()):"",nous:/salle de c[ée]r[ée]monie|chambre fun[ée]raire/i.test(lieu),sc:!!C.par.scelles,pf:k.pf,cadre:c,
   accord:!!(c&&c.lim&&q&&PFREGLES.suivi(jouDe(d),{quoi:"tard",jour:q,lim:c.lim}).ok),autres:autresMissions(d),siens:autresMissions(d,true),gens:PRENOMS||[],sel,val:v,now});
  if(p.pret&&!p.bloc&&!p.ferme&&PFREGLES.R&&PFREGLES.R.lever&&sel.length===1) p.alertes.push({t:"Seul ? "+PFREGLES.R.lever.t}); return p; }

 /* ===================== 2. l'écran ===================== */
 let DER=null, PRENOMS_EN_ROUTE=false;
 /* 29/12/2026 : l'accueil nomme la chose à faire (#voir=porteurs, lib/obseques-controle.js) : c'est elle qui s'ouvre, une fois, si elle peut se faire maintenant */
 let VOULU=(/[#&]voir=([a-z_]+)/.exec(location.hash)||[])[1]||""; window.addEventListener("hashchange",()=>{ VOULU=(/[#&]voir=([a-z_]+)/.exec(location.hash)||[])[1]||""; });
 const lu=()=>DEMO||(CONN==="ok"&&(PLUS.fini||PLUS.vu)), lisible=()=>!!PLUS.jou&&(DEMO||!!(COMMUN.lu.info&&COMMUN.lu.plan));
 const suite=()=>({l:"À faire aujourd'hui ›",href:"./"+(DEMO?"?demo":TEST?"?test="+encodeURIComponent(Q.get("test")||"1"):"")});
 function gens(L){ if(PRENOMS||PRENOMS_EN_ROUTE||!L.some(C=>C.S.some(e=>e.saisie&&/^(qui|obseques)$/.test(e.saisie.type)&&!P.outils.FINI.test(e.st)))) return; PRENOMS_EN_ROUTE=true; lirePrenoms().then(()=>{ PRENOMS_EN_ROUTE=false; peindre(); },()=>{ PRENOMS_EN_ROUTE=false; }); }
 function attendre(el){ PFCHEMIN.message(el,{i:"horloge",t:"Un instant…",s:""}); }
 function panne(el){ PFCHEMIN.message(el,{i:"attention",t:"Le suivi n'a pas pu être lu",s:"Rien n'est bloqué : tout sert comme d'habitude, plus bas.",b:{l:"Réessayer",href:"#",a:"relire"}}); }

 function voirChemin(d,S,ty,sc){ const el=$("dChemin"); if(!el) return; document.body.classList.toggle("sansChemin",CONN==="non"||lu()&&!lisible());
  if(CONN==="non"){ el.hidden=true; DER=null; return; }
  if(!lu()) return attendre(el); if(!lisible()){ DER=null; return panne(el); }
  const C=calculer(d,S,ty,sc), D=()=>CUR&&CUR.k===d.k?CUR:d; DER={k:d.k,C,d};
  if(VOULU){ const e=C.par[VOULU]; if(e&&/^(dispo|relance)$/.test(e.st)&&e.q===moi()) PFCHEMIN.montrer(d.k,VOULU); VOULU=""; }
  PFCHEMIN.dessiner(el,C,{cle:d.k,moi:moi(),gens:PRENOMS,jours:C.jours,now:new Date(),suite:suite(),corriger:e=>!!aCorriger(D(),e,C),avis:(e,g,v)=>avis(D(),e,g,v,C),poser:(e,v,sel)=>propositions(D(),e,v,sel,C),agir:(e,a,v)=>agir(D(),e,a,v,C)}); gens([C]);
 }
 /* les familles à appeler que le chemin ne demande pas déjà : leur ligne reste sous la frise */
 const horsAppels=d=>appelsDe(d).filter(l=>{ const t=appelDe(l), C=DER&&DER.k===d.k&&DER.C; return !t||!C||!C.par[{g:"gravure",m:"medaillon",u:"urne",k:"tombe"}[t]]; });

 /* ---------- par sujet : une seule chose, une famille par ligne ---------- */
 const SUJETS={scelles:{t:"Scellés",i:"scelle",de:C=>[C.par.scelles,C.par.poses].find(e=>e&&!O.FINI.test(e.st))||C.par.poses||C.par.scelles}};
 const initiales=d=>((T(d.prenom)[0]||"")+(T(d.nom)[0]||"")).toUpperCase(), ordre={dispo:0,relance:0,bloque:1,attente:2,jour:2,plus:3,fait:4,na:4};
 /* les défunts dont les obsèques ne sont pas passées, avec leur chemin ; null = pas lu (le message est déjà dans el) */
 function aVenir(el){ if(CONN==="non"){ el.hidden=true; return null; } if(!lu()){ attendre(el); return null; } if(!lisible()){ panne(el); return null; }
  const auj=new Date(); auj.setHours(0,0,0,0);
  return DOS.filter(d=>d.plan.some(p=>p.quand&&p.quand>=auj)||d.obs&&pJour(d.obs)>=auj||d.inf&&[d.inf.CremaLe,d.inf.MEBDate].some(j=>j&&pJour(j)>=auj))
   .map(d=>{ const av=CUR; CUR=d; try{ const C=calculer(d); return {cle:d.k,nom:nomDe(d),ini:initiales(d),C,d,q:Math.min(...Object.values(C.jours).map(Number))}; }finally{ CUR=av; } }).filter(x=>!C_clos(x.C)); }
 function sujet(n){ const s=SUJETS[n], el=$("dSujet"); if(!s||!el) return; $("sjT").textContent=s.t; const V=aVenir(el); if(!V) return;
  const L=V.map(x=>({...x,e:s.de(x.C)})).filter(x=>x.e&&x.e.q===moi()).sort((a,b)=>ordre[a.e.st]-ordre[b.e.st]||a.q-b.q||a.nom.localeCompare(b.nom));
  PFCHEMIN.sujet(el,L,{sujet:n,i:s.i,moi:moi(),gens:PRENOMS,now:new Date(),suite:suite(),dossier:x=>adresse(x.d),corriger:()=>false,agir:(e,a,v,x)=>agir(x.d,e,a,v,x.C)}); gens(L.map(x=>x.C)); }
 const C_clos=C=>!!C.clos;

 /* un cadenas fermé devant une étape de la frise : on y mène au lieu de noter « C'est fait » */
 const PORTE={meb:"cercueil",cer:"cercueil",cre:"depart",inh:"tombe"};
 function verrou(d,id){ const v=DER&&DER.k===d.k&&PORTE[id]&&DER.C.V[PORTE[id]]; return v&&v.clos?v:null; }
 const dAbord=v=>"D'abord : "+v.b.filter(x=>!x.ok).map(x=>O.mini(x.n)).join(", ");
 function ouvrirVerrou(d,id){ PFCHEMIN.porte(d.k,id); voir(); const el=$("dChemin"); if(el) el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"}); }

 /* ===================== 3. chaque bouton ===================== */
 Object.assign(OBS_LIB,{ferme:"Obsèques : cercueil fermé",lpDem:"Obsèques : laissez-passer demandé",lpRecu:"Obsèques : laissez-passer reçu",lpOral:"Obsèques : laissez-passer accordé, le papier arrive",ceDem:"Obsèques : autorisation pour les cendres demandée",ceRecu:"Obsèques : autorisation pour les cendres reçue",fin:"Obsèques : dossier terminé",dcr:"Obsèques : dossier de crémation préparé en papier",prefDem:"Obsèques : délai demandé au préfet"});
 const DIT={ferme:"Cercueil fermé : c'est noté",scelP:"Scellés posés : c'est noté",photo:"Photo posée : c'est noté",sansPhoto:"Pas de photo : c'est noté",avis:"Avis en vitrine : c'est noté",mar:"Marbrier prévenu : c'est noté",lpDem:"Laissez-passer demandé : c'est noté",lpRecu:"C'est noté. À mettre dans le véhicule, avec le cercueil",ceDem:"Autorisation demandée : c'est noté",ceRecu:"C'est noté. À garder avec l'urne",lpOral:"Accord de la préfecture : c'est noté",fin:"Dossier terminé",dcr:"Dossier préparé en papier : c'est noté",prefDem:"Demandé au préfet : c'est noté"};
 const propre=t=>T(t).replace(/[;=]/g," ").slice(0,90);
 const RATE="Pas enregistré pour l'équipe : vérifiez la connexion et réessayez.", RATE_AN="Annulation pas enregistrée : vérifiez la connexion et réessayez.";

 /* une note au Journal : à l'écran tout de suite, enregistrée derrière ; ratée, elle s'enlève et on le dit */
 function noter(d,f,dit,attend){ const L=Object.assign({Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etat:"Fait",Par:qui(),Quand:new Date().toISOString(),Origine:"Appli"},f);
  OBS_LOC.push(L); peindre(); const p=scJournal(L).then(id=>{ L._id=id; });
  p.catch(e=>{ OBS_LOC=OBS_LOC.filter(x=>x!==L); console.warn("chemin",e); peindre(); scToast(RATE); });
  scToast(dit+".",()=>{ annuler([L],p); }); return attend?p.then(()=>true,()=>{ throw {dit:RATE}; }):true; }
 /* annuler une note : la ligne reste au Journal, « Annulé » ; une réponse du chemin devient « annule » (sa clé sert encore) */
 const sansNote=f=>f.Etape===SC_ETAPE?{Motif:"cs="+scMotif(f.Motif).cs+";rep=annule",Libelle:T(f.Libelle)+" (annulé)"}:{Etat:"Annulé",Libelle:T(f.Libelle).replace(/ \(annulé\)$/,"")+" (annulé)"};
 function poser(f,x){ (PLUS.jou||[]).concat(OBS_LOC).concat(f).forEach(y=>{ if(y===f||f._id&&String(y._id)===String(f._id)) Object.assign(y,x); }); }
 function annuler(L,p,dit){ const av=L.map(f=>({Etat:f.Etat,Motif:f.Motif||"",Libelle:f.Libelle})), ap=L.map(sansNote); L.forEach((f,i)=>poser(f,ap[i])); peindre();
  const ecrire=X=>Promise.resolve(p).then(()=>Promise.all(L.map((f,i)=>scJournal(X[i],f._id))),()=>null), rate=e=>{ console.warn("chemin",e); L.forEach((f,i)=>poser(f,av[i])); peindre(); scToast(RATE_AN); };
  ecrire(ap).catch(rate); if(dit) scToast(dit+".",()=>{ L.forEach((f,i)=>poser(f,av[i])); peindre(); ecrire(av).catch(rate); }); return true; }

 function repondre(d,e,rep,v,a){ const pq=propre(v.pq||a.pq||"");
  if(rep==="non"&&e.nonOBS) return noter(d,{Etape:"OBS",Libelle:OBS_LIB[e.nonOBS],...(pq?{Motif:"pq="+pq}:{})},pq||"C'est noté");
  const c=rep==="annule"?e.repris||e.cle:e.cle, mot={tard:"pas encore",non:"pas concerné",fait:"déjà fait",annule:"repris"}[rep];
  /* le texte ne nomme pas l'étape : ailleurs, « mairie », « scellés » ou « marbrier » dans une ligne du Journal veut dire « c'est fait » */
  return noter(d,{Etape:SC_ETAPE,Etat:"Info",Libelle:"Chemin : "+mot,Motif:"cs="+c+";rep="+rep+(rep==="tard"?";jusqu="+v.jusqu:"")+(pq?";pq="+pq:"")},
   rep==="tard"?"On y revient "+O.mini(v.dit||"plus tard"):rep==="non"?e.n+" : "+(pq?O.mini(pq):"pas concerné"):rep==="fait"?e.n+" : c'est noté":"C'est de nouveau à faire"); }
 /* les choix de la famille : une seule ligne au Journal pour tous les sujets. Le libellé ne les nomme pas : ailleurs, « médaillon » ou « gravure »
    dans une ligne du Journal veut dire que c'est commandé */
 function choix(d,e,a,v){ const R=a.non?{[a.non]:"non"}:a.tout?Object.fromEntries(e.saisie.L.filter(x=>!x.su).map(x=>[x.k,a.tout])):v.rep;
  return noter(d,{Etape:"CHOIX",Etat:"Info",Libelle:"Choix de la famille",Motif:Object.keys(R).map(k=>k+"="+R[k]).join(";")},"C'est noté : "+P.enClair(R),true); }   /* raté : la carte revient avec les réponses déjà cochées */
 function mairie(d,e,a){ const L=a.recu||a.oral||[], dit=a.recu?"Accord reçu : c'est noté":a.oral?"Accord de vive voix : c'est noté":"Déjà demandé : c'est noté";
  return noter(d,a.recu?{Etape:"MAI",Libelle:"Reçu de la mairie : "+L.join(", "),Motif:"recu="+L.join(",")}:a.oral?{Etape:"MAI",Libelle:"La mairie a dit oui, le papier arrive : "+L.join(", "),Motif:"oral="+L.join(",")}:{Etape:"MAI",Libelle:"Accord demandé à la mairie",Motif:"fait=1"},dit); }
 function scelles(d,e,v,C){ const m=C.R.find(r=>r.id==="meb"), par=/police/i.test(v.sel[0]||"")?"police":"mairie";
  return noter(d,{Etape:"OBS",Libelle:OBS_LIB.scel,Motif:"rdv="+O.local(v.q)+";par="+par+(m&&m.quand?";meb="+O.local(m.quand):"")},"C'est noté : scellés "+O.quand(v.q,true,new Date())+", avec "+(par==="police"?"la police":"la mairie")); }

 /* ---------- le Planning (ecrirePlan de la page) : on attend que ce soit vraiment enregistré ---------- */
 const rangee=(C,id)=>C.R.find(r=>r.id===id);
 function revenirPlan(d,A,suiteU){ return async()=>{ try{ for(const a of A.slice().reverse()) await remettrePlan(CUR&&CUR.k===d.k?CUR:d,a); if(suiteU) suiteU(); }catch(e){ console.warn("chemin",e); scToast(RATE_AN); } peindre(); }; }
 async function dates(d,e,v,C){ const id=e.saisie.et, r=rangee(C,id), passe=v.q<new Date(), a=await ecrirePlan(d,r,{q:v.q,noms:null,prevu:true,fait:passe}); peindre();
  scToast("C'est enregistré : "+O.mini(NOM_MISSION[r.typ]&&id!=="cre"?NOM_MISSION[r.typ]:r.typ)+" "+O.quand(a.q||v.q,true,new Date())+(passe?", déjà fait":"")+(a.dit?", "+a.dit:"")+".",revenirPlan(d,[a])); return true; }   // 29/12 : l'inhumation a suivi la cérémonie
 /* le motif ci-dessous se garde 1 an, puis s'efface : seulement ces lignes-là (étape POR), à chaque pose. Raté : on réessaie à la prochaine */
 function motifsAnciens(){ if(DEMO) return; const L=(PLUS.jou||[]).filter(f=>f.Etape==="POR"&&f._id&&Date.now()-Date.parse(f.Quand)>365*864e5).slice(0,20); if(!L.length) return;
  token(["Sites.ReadWrite.All"],false).then(t=>Promise.all(L.map(f=>fetch(G+encodeURIComponent("Journal dossiers")+"/items/"+f._id,{method:"DELETE",headers:{Authorization:"Bearer "+t}}).then(r=>{ if(r.ok||r.status===404) PLUS.jou=PLUS.jou.filter(x=>x!==f); })))).catch(e=>console.warn("chemin",e)); }
 /* tout poser : une ligne du Planning par mission, dans l'ordre du jour ; une seule ratée, et tout ce qui vient d'être posé s'enlève */
 async function poserTout(d,e,v,C){ const D=()=>CUR&&CUR.k===d.k?CUR:d, A=[], k=sait(d).k||{};
  if(!DEMO){ const vu=()=>JSON.stringify(D().plan.filter(p=>!p.fait).map(p=>[p.id,+p.quand||0]).sort()), av=vu(); try{ await relirePlanning(); }catch(x){ console.warn("chemin",x); throw {dit:RATE}; }
   if(vu()!==av){ peindre(); throw {change:1,dit:"Le Planning vient de changer pour ce défunt : vérifiez les heures, puis recommencez."}; }
   const av2=JSON.stringify(v.pl.alertes), p2=propositions(D(),e,v,v.sel,C); if(p2.bloc||JSON.stringify(p2.alertes)!==av2){ peindre(); throw {change:1,dit:"Le Planning vient de changer : regardez avant de poser."}; } }
  /* porteurs maintenus malgré le repos : le motif au Journal, sans nom de porteur ni heures. Pas enregistré : rien n'est posé */
  let mo=null; const sansMo=async()=>{ if(!mo) return; const f=mo, ap=sansNote(f); mo=null; await scJournal(ap,f._id); poser(f,ap); };
  if(v.pl.motif){ const f={Title:(TEST?"SUPPRIMER TEST ":"")+nomDe(d),DossierID:d.id||0,Etape:"POR",Libelle:"Horaires des porteurs gardés : "+O.mini(v.pl.motif),Etat:"Info",Par:qui(),Quand:new Date().toISOString(),Origine:"Appli"}; try{ f._id=await scJournal(f); }catch(x){ console.warn("chemin",x); throw {dit:RATE}; } mo=f; OBS_LOC.push(f); }
  try{ for(const x of v.L){ const r=rangee(C,x.id), it=r.P&&COMMUN.plan.find(y=>+y.id===r.P.id); let rem=PFPOSER.marquer(it?it.fields.Remarques:"",x.conf);
    if(x.suite&&!/suite de la c[ée]r[ée]monie/i.test(rem)) rem=[rem,"À la suite de la cérémonie"].filter(Boolean).join(" · ");
    const rec=x.id==="cre"&&/Recueil de la famille : (Oui|Non)/i.exec(String(k.notes||"")); if(rec&&window.PFRECAP) rem=PFRECAP.recRem(rem,O.maj(rec[1].toLowerCase()));
    A.push(await ecrirePlan(D(),r,{q:x.q,noms:v.sel.length&&x.id!=="cre"?v.sel:null,lieu:x.id==="meb"&&!r.P?T((/Lieu de mise en bière : (.+)/.exec(String(k.notes||""))||[])[1]||k.repos):"",prevu:true,fait:x.q<new Date(),rem,relu:true})); } }
  catch(x){ console.warn("chemin",x); let reste=false; for(const a of A.slice().reverse()) try{ await remettrePlan(D(),a); }catch(y){ console.warn("chemin",y); reste=true; } if(!reste) await sansMo().catch(y=>console.warn("chemin",y)); peindre();
   throw {dit:reste?"Posé en partie seulement : ouvrez le Planning pour vérifier.":"Rien n'est posé : vérifiez la connexion et réessayez."}; }
  motifsAnciens(); peindre(); scToast("C'est posé : "+v.L.map(x=>O.mini(PFPOSER.NOM[x.id])).join(", ")+".",revenirPlan(d,A,()=>sansMo().then(peindre,x=>console.warn("chemin",x)))); return true; }
 /* quelqu'un a téléphoné : l'heure est confirmée */
 async function confirmer(d,r){ const it=COMMUN.plan.find(x=>+x.id===r.P.id), n=!DEMO&&typeof planLigne==="function"?await planLigne(r.P.id):null; if(n&&n.fields) it.fields=n.fields;   // 29/12 : la remarque a pu changer ailleurs depuis l'ouverture
  const av=it.fields.Remarques||"", ap=PFPOSER.marquer(av,false), met=async rem=>{ await planSauver(r.P.id,{Remarques:rem}); planPoser(r.P.id,{Remarques:rem}); peindre(); };
  await met(ap); scToast("Confirmé : "+PFPOSER.LA[r.id]+" "+O.quand(r.quand,r.avecH,new Date())+".",async()=>{ try{ await met(av); }catch(x){ console.warn("chemin",x); scToast(RATE_AN); } }); return true; }
 async function porteurs(d,e,g,v){ const A=[]; try{ for(const r of g.L) A.push(await ecrirePlan(d,r,{q:r.quand,noms:v.sel,prevu:true})); }
  catch(x){ for(const a of A.reverse()) await remettrePlan(CUR&&CUR.k===d.k?CUR:d,a).catch(y=>console.warn("chemin",y)); peindre(); throw x; }   // tout ou rien
  peindre(); const dit=A.map(a=>a.dit).filter(Boolean)[0]; scToast("C'est enregistré : "+v.sel.join(", ")+"."+(dit?" "+O.maj(dit)+".":""),revenirPlan(d,A)); return true; }
 async function fait(d,e,v,C){ const r=rangee(C,e.r), t=e.n, noms=v.sel.join(", "), j=x=>window.PFFAIT&&PFFAIT.noter({nom:nomDe(d),type:r.l||r.typ,prevue:r.quand,faite:x?r.quand:null,par:x?noms:"",defaire:!x,dossierId:d.id||0},s=>token(s,true));
  const a=await ecrirePlan(d,r,{q:r.quand||new Date(),noms:v.sel,prevu:false}); peindre(); j(true); scToast(t+" : c'est noté.",revenirPlan(d,[a],()=>j(false))); return true; }

 /* ---------- l'épreuve du médaillon, l'urne, les papiers, ce qui était commencé ---------- */
 const EPR={recue:["Épreuve du médaillon reçue de DT Céramique","Ébauche arrivée : c'est noté"],validee:["Médaillon : la famille a validé l'épreuve","La famille a dit oui : c'est noté"],refaire:["Médaillon : épreuve à refaire, demandé par la famille","À refaire : c'est noté"]};
 function epreuve(d,e,q){ if(q!=="envoyer") return noter(d,{Etape:"EPR",Libelle:EPR[q][0],Motif:q+"=1"},EPR[q][1]); const S=sait(d);
  PFMAILSFAM.ebauche({nom:nomDe(d),civ:civDe(d),famille:S.k.fam||"",cimetiere:S.k.cim||d.cim||"",demo:DEMO,test:TEST,qui:qui(),mail:PFMAILSFAM.adresse(jouDe(d)),jeton:s=>token(s,true),apres:relireJou}); return false; }
 async function urne(d,e,vue){ const S=sait(d), l=await PFMAILSFAM.contexte(nomDe(d),{type:"urne",tel:true},{demo:DEMO,jeton:s=>token(s,true)}), c=d.plan.find(p=>p.type==="Crémation"&&p.quand), u=urneDe(d,new Date());
  l.cremeLe=c?c.quand.toISOString():u&&u.l.creme?new Date(u.l.creme).toISOString():""; if(!l.numero&&S.k.famTel) l.numero=S.k.famTel; if(!l.famille&&S.k.fam) l.famille=S.k.fam;
  PFURNE.ouvrir(l,{direct:true,vue,demo:DEMO,test:TEST?Q.get("test")||"1":"",qui:qui(),jeton:s=>token(s,true),...(DEMO?{depart:PFURNES.exemples().plan.filter(f=>memeDefunt(d,f.Title)).map(f=>({id:f.id,fields:f}))}:{}),apres:async s=>{ if(!s) return; UK=[]; if(!DEMO){ try{ await relirePlanning(); SUIV_P=null; suivisDemande(); }catch(x){ console.warn("urne",x); } } await relireJou(); peindre();
    const dit={rdv:"Rendez-vous de l'urne : c'est noté",injoignable:"Pas jointe : c'est noté",reflechir:"Elle réfléchit : c'est noté",fait:"Urne : c'est fait"}[s]; if(dit) scToast(dit+".",()=>{ urne(d,e,"undo"); }); }}); return false; }
 /* le mail à la préfecture : la fenêtre « Envoyer des papiers », déjà réglée ; « demandé » se note tout seul quand il est parti */
 function prefecture(d,a,C){ const cen=a.cas==="cendres", now=new Date(), S=sait(d), u=cen?cendresDe(d,now):null, dest=cen?{ville:cle(u.ville)===cle(u.pays)?"":u.ville,pays:u.pays}:{...horsDe(d,S,C.ty,C.R),crem:C.crem}, m=C.R.find(r=>r.id==="meb")||{}, o=C.R.find(r=>r.id===(C.crem?"cre":"inh"))||{}, tr=C.R.find(r=>r.id==="tra"&&r.st!=="non")||{};
  const an=q=>q?O.JOURS[q.getDay()]+" "+(q.getDate()===1?"1er":q.getDate())+" "+O.MOIS[q.getMonth()]+" "+q.getFullYear():"", dt=(q,h)=>q?an(q)+(h&&O.aH(q)?" à "+O.heure(q):""):"";
  envoyerPapiers(d,false,{cas:cen?"cendres":"corps",dest,pieces:PFPASSE.pieces(cen?"cendres":"corps",dest.sar),adresse:PFPASSE.adresse(PLUS.jou),meb:{txt:dt(m.quand,m.avecH),lieu:(l=>window.PFSCEL&&PFSCEL.communeRepos(l)||l)(T(m.lieuP||m.lieu).split(" · ")[0])},tra:C.crem?"":dt(tr.quand,tr.avecH),depart:cen?dt(u.quand,false):dt(o.quand,o.avecH),apres:()=>PFCHEMIN.montrer(d.k,null)}); return false; }
 /* la dérogation au délai de 14 jours : la même fenêtre. Le mail parti, « délai demandé au préfet » se note tout seul */
 const cimLoin=c=>!!T(c)&&!!window.PFCIM&&!PFCIM.liste.some(x=>cle(x)===cle(PFCIM.commune(c)));
 function derogation(d,e,C){ const S=sait(d), k=S.k||{}, X=PFREGLES, c=cadreDe(d,k,C.ty)||{}, dep=X.depart(k.notes), o=C.R.find(r=>r.id===(C.crem?"cre":"inh"))||{}, q=o.quand||(d.obs?pJour(d.obs):null), an=x=>x?X.dit(x)+" "+x.getFullYear():"";
  const brut=T(C.crem?k.crema||o.lieu:k.cim||d.cim||o.lieuP||o.lieu).split(" · ")[0], loin=!C.crem&&cimLoin(brut), lieu=!brut?"":C.crem?/^cr[ée]ma/i.test(brut)?brut:"crématorium "+(/^[aeiouyâàéèêëîïôöùûü]/i.test(brut)?"d'":"de ")+brut:/^(cimeti|columb)/i.test(brut)?brut:"cimetière "+(/^[aeiouyâàéèêëîïôöùûü]/i.test(brut)?"d'":"de ")+brut;
  envoyerPapiers(d,false,{cas:"delai",crem:C.crem,hors:loin,note:loin?"La préfecture du département du cimetière.":"",pieces:PFDEROG.pieces({crem:C.crem,procureur:!!dep&&dep.k==="procureur"}),adresse:loin?"":PFDEROG.adresse(PLUS.jou),jour:e.cle.replace(/^delai:/,""),
   quand:q?an(q)+(O.aH(q)?" à "+O.heure(q):""):"",lieu,limite:an(c.lim),deces:O.jcle(pJour(d.dd)||pJour(d.inf&&d.inf.Deces)),depart:dep&&dep.le?{k:dep.k,le:an(dep.le)}:null,hab:PFDEROG.HAB[famille(d,S)]||"",apres:()=>PFCHEMIN.montrer(d.k,null)}); return false; }
 /* le dossier de crémation (lib/dossier-cremation.js) : la même fenêtre. Imprimé ou envoyé, « prêt » se note tout seul */
 function cremation(d,C){ const S=sait(d), o=C.R.find(r=>r.id==="cre")||{}, q=o.quand, lieu=T((S.k||{}).crema)||T(o.lieu);
  envoyerPapiers(d,false,{cas:"crema",pieces:PFCREMA.pieces(C.sar),sar:C.sar,adresse:PFCREMA.adresse(lieu),quand:q?O.JOURS[q.getDay()]+" "+(q.getDate()===1?"1er":q.getDate())+" "+O.MOIS[q.getMonth()]+" "+q.getFullYear()+(O.aH(q)?" à "+O.heure(q):""):"",
   imprime:()=>noter(d,{Etape:"OBS",Libelle:OBS_LIB.dcr},"Dossier de crémation imprimé : c'est noté"),apres:()=>PFCHEMIN.montrer(d.k,null)}); return false; }
 async function jeter(d,e){ const x=e.item.x; try{ await supprimerFic(x.id,x.nom,x.titre); }catch(er){ console.warn("chemin",er); throw {dit:"Pas supprimé : vérifiez la connexion et réessayez."}; } PLUS.fic=(PLUS.fic||[]).filter(y=>y!==x&&!(y.titre===x.titre&&cle(y.nom)===cle(x.nom))); peindre(); scToast("Supprimé : "+O.mini(x.titre)+"."); return true; }

 /* ---------- corriger ce qui est déjà noté ---------- */
 const TRACE={ferme:/^Obs[èe]ques : cercueil ferm[ée]/i,scelles:/scell[ée]s pr[ée]vus/i,poses:/scell[ée]s pos[ée]s/i,photo:/photo/i,vitrine:/avis en vitrine/i,marbrier:/marbrier pr[ée]venu/i,laissez:/laissez-passer/i,cendres:/pour les cendres/i,recap:/famille pr[ée]venue/i,fin:/dossier termin/i,dcr:/dossier de cr[ée]mation/i};
 function aCorriger(d,e,C){ if(e.repris) return {rep:1}; const J=jouDe(d).filter(f=>!/annul/i.test(T(f.Etat))).sort(recent), re=TRACE[e.id];
  if(re){ const L=J.filter(f=>/^(OBS|MAIL)$/.test(f.Etape)&&re.test(T(f.Libelle))); return L.length?{L:/^(laissez|cendres)$/.test(e.id)?L.slice(0,1):L}:null; }
  if(e.id==="plaquette"){ const L=J.filter(f=>f.Etape==="PLQ"); return L.length?{L}:null; }
  if(e.id==="mairie"){ const L=J.filter(f=>f.Etape==="MAI"&&/(^|;)\s*(recu|oral)=/.test(T(f.Motif))); return L.length?{L}:null; }
  if(e.id==="medaillon"){ const L=J.filter(f=>f.Etape==="EPR"&&/(^|;)\s*(recue|validee)=/.test(T(f.Motif))); return L.length?{L:L.slice(0,1)}:null; }
  const r=e.r&&rangee(C,e.r); return r&&r.P&&r.P.fait&&!r.P.auto?{r}:null; }
 async function corriger(d,e,C){ const x=aCorriger(d,e,C); if(!x) return false; if(x.rep) return repondre(d,e,"annule",{},{}); if(x.L) return annuler(x.L,null,e.n+" : de nouveau à faire");
  const a=await ecrirePlan(d,x.r,{q:x.r.quand||new Date(),noms:null,prevu:true}); if(window.PFFAIT) PFFAIT.noter({nom:nomDe(d),type:x.r.l||x.r.typ,prevue:x.r.quand,faite:null,par:"",defaire:true,dossierId:d.id||0},s=>token(s,true)); peindre(); scToast(e.n+" : de nouveau à faire.",revenirPlan(d,[a])); return true; }

 /* 29/12/2026 : le Planning a changé ailleurs. La carte d'après peut parler d'une autre étape, ou celle-ci est déjà finie : c'est dit en bas, et ce qui était tapé reste */
 async function agir(d,e,a,v,C){ try{ return await agirVrai(d,e,a,v,C); }catch(x){ if(!x||!x.change) throw x; scToast(x.dit); return false; } }
 async function agirVrai(d,e,a,v,C){ const x=a.a;
  if(x==="rep") return repondre(d,e,a.rep,v,a);
  if(x==="obs") return noter(d,{Etape:"OBS",Libelle:OBS_LIB[a.q],...(a.m?{Motif:a.m}:{})},DIT[a.q]||"C'est noté");
  if(x==="choix") return choix(d,e,a,v);
  if(x==="mai") return mairie(d,e,a);
  if(x==="rdv") return scelles(d,e,v,C);
  if(x==="pap"){ ecrirePapiers(d,v.v); return true; }
  if(x==="dates") return dates(d,e,v,C);
  if(x==="porteurs") return porteurs(d,e,a.g,v);
  if(x==="fait") return fait(d,e,v,C);
  if(x==="ep") return epreuve(d,e,a.ep);
  if(x==="urne") return urne(d,e,a.vue);
  if(x==="pref") return a.cas==="delai"?derogation(d,e,C):prefecture(d,a,C);
  if(x==="dcr") return cremation(d,C);
  if(x==="poser") return poserTout(d,e,v,C);
  if(x==="tel") return confirmer(d,rangee(C,a.r.id));
  if(x==="jeter") return jeter(d,e);
  if(x==="corriger") return corriger(d,e,C);
  if(x==="rouvrir") return annuler(jouDe(d).filter(f=>TRACE.fin.test(T(f.Libelle))&&!/annul/i.test(T(f.Etat))),null,"Dossier rouvert");
  return false; }

 /* « Réessayer », « Voir le détail » de la mairie */
 document.addEventListener("click",ev=>{ const t=ev.target.closest&&ev.target.closest('[data-m="relire"],.pfCh a[href="#dMai"]'); if(!t) return; ev.preventDefault();
  if(t.dataset.m){ t.textContent="Un instant…"; charger(true); return; } const g=$("dTout"); if(g) g.open=true; const m=$("dMai"); (m&&!m.hidden?m:g).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"center"}); });

 /* on vient de dire qui on est, ou l'équipe vient d'être lue : chaque agence voit sa part */
 ["pfqui","pfequipe","pfscansdef"].forEach(n=>document.addEventListener(n,()=>peindre()));

 window.PFPARCOURS={voir:voirChemin,sujet,aVenir,verrou,dAbord,ouvrirVerrou,horsAppels,calculer,SUJETS};
})();
