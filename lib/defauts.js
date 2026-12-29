/* 21/12/2026 (l'agence) : « dès qu'on fait une fiche de mission, on attribue une personne ; pour le crématorium, par défaut
   un porteur, mais on peut en mettre d'autres ». Aucun nom écrit ici : la personne par défaut est un RÉGLAGE par type de fiche,
   modifiable depuis la fiche ou le Planning (⭐), rangé dans l'espace de l'agence : liste SharePoint « Cache appli »,
   ligne Titre « reglages », colonne Json = {"defaut":{"sarre":["Prénom"],…}}. Clés = types de fiche (fiche-mission.html :
   sarre, i01, i02, meb, mbt, mbi, inh, urne, amb).
   Chargé par planning/ et missions/ (pages connectées). En exemples (?demo) : rien n'est lu ni écrit, mémoire de l'onglet. */
(function(){
 if(window.PFDEF) return;
 var DEF={}, LIGNE=null, CLEJ="Json";
 var norm=function(s){ return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim(); };
 function cleJson(f){ var k=Object.keys(f||{}).find(function(x){ return /^json$/i.test(x); }); return k||null; }
 /* items = éléments de « Cache appli » ($expand=fields) */
 function lire(items){ (items||[]).forEach(function(it){ var f=it.fields||{}, k=cleJson(f); if(k) CLEJ=k; });
  var r=(items||[]).find(function(it){ return norm((it.fields||{}).Title)==="reglages"; });
  LIGNE=r||null; DEF={};
  if(r){ try{ var o=JSON.parse(r.fields[cleJson(r.fields)||CLEJ]||"{}")||{}; DEF=o.defaut&&typeof o.defaut==="object"?o.defaut:{}; }catch(e){ DEF={}; } }
  return DEF; }
 function de(m){ var L=DEF[m]; return Array.isArray(L)?L.map(String).filter(Boolean):[]; }
 /* type de fiche d'une ligne du Planning */
 function cleLigne(type,lieu){ type=String(type||"");
  if(type==="Crémation") return /sarre|saar/i.test(lieu||"")?"sarre":"i02";
  return ({"Mise en bière":"meb","Cérémonie":"i01","Inhumation":"inh","Sortie de corps":"amb","Inhumation d'urne":"urne","Columbarium":"urne","Dispersion":"urne","Scellement sur monument":"urne"})[type]||""; }
 /* 23/12/2026 (l'agence : « quand ils sont notés prédéfiniment, qu'on les valide et qu'on ne revienne pas à chaque fois dessus »).
    f = une ligne du Planning (TypeInter, Lieu, Quand, Statut, PorteursNoms, Accompagnant).
    qui(f)    → les personnes de la mission : celles notées, sinon la ⭐ personne par défaut de ce type ;
    office(f) → true : mission passée d'un type qui a une ⭐ et quelqu'un dessus = faite, sans rien demander. Rien n'est écrit au Planning.
    Jamais pour une cérémonie ni l'inhumation (l'équipe se choisit). Même départ que « qui l'a fait ? » : 21/12/2026, 1 h de marge, une heure connue. */
 var JAMAIS={i01:1,inh:1}, DEPUIS=new Date(2026,11,21);
 function noms(v){ return String(v==null?"":v).split(/[;,]/).map(function(x){ return x.trim(); }).filter(Boolean); }
 function estSarre(f){ return cleLigne(f.TypeInter,f.Lieu)==="sarre"; }
 function etoile(f){ var k=cleLigne(f.TypeInter,f.Lieu); return k&&!JAMAIS[k]?de(k):[]; }
 function qui(f){ var L=noms(estSarre(f)?f.Accompagnant:f.PorteursNoms); return L.length?L:etoile(f); }
 function office(f,now){ if(f.Statut==="Fait"||f.Statut==="Annulé"||!f.Quand||!etoile(f).length) return false; var q=new Date(f.Quand);
  return !isNaN(q)&&q>=DEPUIS&&!!(q.getHours()||q.getMinutes())&&+q<=(+(now||new Date()))-36e5; }
 /* écrit le réglage : opts = {G, token, gsend, demo} ; rend true si c'est enregistré.
    29/12/2026 : la ligne est relue juste avant (jamais une 2e ligne « reglages », jamais le choix d'une autre fiche perdu) ; pas lue = rien n'est écrit, l'erreur remonte */
 async function poser(m,noms,opts){ noms=(noms||[]).map(String).filter(Boolean); if(!opts.demo) lire((await opts.gsend("GET",opts.G+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200",opts.token)).value);
  var avant=DEF[m];
  if(noms.length) DEF[m]=noms; else delete DEF[m];
  if(opts.demo) return true;
  try{ var json=JSON.stringify({defaut:DEF}), U=opts.G+encodeURIComponent("Cache appli")+"/items";
   if(LIGNE&&LIGNE.id){ var ch={}; ch[cleJson(LIGNE.fields)||CLEJ]=json; await opts.gsend("PATCH",U+"/"+LIGNE.id+"/fields",opts.token,ch); LIGNE.fields[cleJson(LIGNE.fields)||CLEJ]=json; }
   else { var F={Title:"reglages"}; F[CLEJ]=json; var r=await opts.gsend("POST",U,opts.token,{fields:F}); LIGNE={id:r&&r.id,fields:F}; }
   return true; }
  catch(e){ if(avant) DEF[m]=avant; else delete DEF[m]; throw e; } }
 window.PFDEF={noms:noms,estSarre:estSarre,qui:qui,office:office,lire:lire,de:de,cleLigne:cleLigne,poser:poser,tous:function(){ return JSON.parse(JSON.stringify(DEF)); }};
})();
