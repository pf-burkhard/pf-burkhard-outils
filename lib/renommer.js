/* 20/12/2026 (l'agence : « Modifier doit modifier le profil et ne pas en créer un nouveau », « fusionne tous les doublons et que ça ne puisse plus arriver »).
   PFRENOM : un défunt garde UN seul dossier, même quand on corrige son nom.
   - renommer({ancien, nouveau, id, champs}, token) : le nom corrigé passe partout où l'ancien était écrit
       · liste « Dossiers » (Defunt + nom de naissance + dates si données), « InfoDossier » (Title), « Planning » (Title), « Journal dossiers » (Title)
       · registre commun des outils (OneDrive contact@ › 1 - OBSÈQUES › « Dossiers des outils – ne pas modifier.json ») : l'ancien nom est gardé
         dans « alias », pour que les suivis Excel (jamais modifiés) et les anciennes lignes retombent sur le même dossier.
   - fusionner({garder, retirer}, token) : tout ce qui est écrit au nom du doublon passe sur le dossier gardé ; la ligne « Dossiers » du doublon
       n'est PAS supprimée : elle est marquée « SUPPRIMER - doublon de … » (règle de l'agence : Claude ne supprime pas, il marque).
   - doublons(dossiers) : les paires qui sont sans doute le même défunt (mêmes mots dans un autre ordre ou sans accents, ou même date de décès
       et un mot du nom en commun).
   Rien n'est écrit en ?demo. Le Journal garde une ligne « Nom corrigé » / « Dossier fusionné » (Etape N0, Etat Info). */
(function(){ if(window.PFRENOM) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var REG="1 - OBSÈQUES/Dossiers des outils – ne pas modifier.json";
 var norm=function(s){ return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/^(MONSIEUR|MADAME|MADEMOISELLE|MME|MLLE|M)\.?\s+/,"").replace(/\s+NEE\s+.*$/,"").replace(/[^A-Z0-9]+/g," ").trim(); };
 var cle=function(s){ return norm(s).split(" ").filter(Boolean).sort().join(" "); };
 function couper(s){ var w=String(s||"").replace(/\s+/g," ").trim().split(" ").filter(Boolean), N=w.filter(function(m){ return m.length>1&&m===m.toUpperCase()&&/\p{L}/u.test(m); }), P=w.filter(function(m){ return N.indexOf(m)<0; });
   if(!N.length&&w.length>1){ N=[w[w.length-1]]; P=w.slice(0,-1); } return {nom:N.join(" ").toUpperCase(),prenom:P.join(" ")}; }
 async function send(m,u,t,b){ var r=await fetch(u,{method:m,headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:b?JSON.stringify(b):undefined});
   if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,120)); return r.status===204?null:r.json(); }
 async function tout(u,t){ var out=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); out=out.concat(j.value||[]); u=j["@odata.nextLink"]; } return out; }
 /* toutes les lignes d'une liste écrites au nom « ancien » (ou rattachées au n° de dossier) reçoivent le nom « nouveau » */
 async function passer(liste,ancien,nouveau,id,t,avecId){ var k=cle(ancien), n=0;
   var L=await tout(G+encodeURIComponent(liste)+"/items?$expand=fields($select=Title"+(avecId?",DossierID":"")+")&$top=999",t);
   for(var i=0;i<L.length;i++){ var f=L[i].fields||{}, tit=String(f.Title||""), test=/SUPPRIMER/i.test(tit);
     var vise=cle(tit.replace(/^SUPPRIMER\s+TEST\s+/i,""))===k||(avecId&&id&&+f.DossierID===+id&&cle(tit)!==cle(nouveau));
     if(!vise) continue; var x={Title:(test?"SUPPRIMER TEST ":"")+nouveau}; if(avecId&&id&&!+f.DossierID) x.DossierID=+id;
     try{ await send("PATCH",G+encodeURIComponent(liste)+"/items/"+L[i].id+"/fields",t,x); n++; }catch(e){ console.warn("renommer",liste,e); } }
   return n; }
 async function registre(fn,tf){ var U="https://graph.microsoft.com/v1.0/me/drive/root:/"+REG.split("/").map(encodeURIComponent).join("/")+":/content";
   var r=await fetch(U,{headers:{Authorization:"Bearer "+tf},cache:"no-store"}); if(!r.ok&&r.status!==404) throw new Error("registre "+r.status);
   var L=r.ok?await r.json():[]; if(!Array.isArray(L)) L=[]; fn(L);
   await send("PUT",U,tf,L.slice(0,800)); }
 function regRenommer(L,ancien,nouveau,ch){ var ka=cle(ancien), kn=cle(nouveau), e=couper(nouveau), k=function(y){ return cle((y.prenom||"")+" "+(y.nom||"")); };
   var a=L.filter(function(y){ return k(y)===ka||(y.alias||[]).some(function(z){ return cle(z)===ka; }); }), n=L.find(function(y){ return k(y)===kn; });
   var y=n||a[0]||{nom:e.nom,prenom:e.prenom,outils:[]}; if(!n&&!a[0]) L.unshift(y);
   a.forEach(function(z){ if(z===y) return; ["dn","dd","nee","sexe","cim","obs"].forEach(function(c){ if(z[c]&&!y[c]) y[c]=z[c]; }); y.outils=Array.from(new Set((y.outils||[]).concat(z.outils||[]))); y.alias=(y.alias||[]).concat(z.alias||[]); L.splice(L.indexOf(z),1); });
   y.nom=e.nom; y.prenom=e.prenom; if(ka!==kn) y.alias=Array.from(new Set((y.alias||[]).concat([ancien]))).filter(function(z){ return cle(z)!==kn; });
   ch=ch||{}; ["dn","dd","nee","sexe"].forEach(function(c){ if(ch[c]!=null&&String(ch[c]).trim()) y[c]=String(ch[c]).trim(); });
   y.maj=new Date().toISOString().slice(0,10); return y; }
 /* o = {ancien, nouveau, id (n° Dossiers), champs:{dn,dd (AAAA-MM-JJ), nee, sexe}, par} ; token(portées, interactif) */
 async function dossierSuit(ancien,nouveau,t){ var D="https://graph.microsoft.com/v1.0/me/drive/", enc=function(p){ return p.split("/").map(encodeURIComponent).join("/"); };
   var lire=async function(p){ var r=await fetch(D+"root:/"+enc(p)+"?$select=id,name",{headers:{Authorization:"Bearer "+t}}); return r.ok?r.json():null; };
   var A=await lire(PFDOSSIER.dossier(ancien)); if(!A) return 0; var nv=PFDOSSIER.nomDossier(nouveau), B=await lire(PFDOSSIER.dossier(nouveau));
   if(!B){ await send("PATCH",D+"items/"+A.id,t,{name:nv}); return 1; }
   var L=await tout(D+"items/"+A.id+"/children?$select=id,name&$top=200",t);
   for(var i=0;i<L.length;i++) await send("PATCH",D+"items/"+L[i].id+"?@microsoft.graph.conflictBehavior=rename",t,{parentReference:{id:B.id}});
   return 1; }
 async function renommer(o,token){ o=o||{}; var ancien=String(o.ancien||"").trim(), nouveau=String(o.nouveau||"").replace(/\s+/g," ").trim(); if(!nouveau) throw new Error("nom vide");
   if(o.demo) return {demo:true};
   var t=await token(["Sites.ReadWrite.All"],true), R={dossiers:0,info:0,planning:0,journal:0};
   var ch=o.champs||{}, DF={Defunt:nouveau,MajLe:new Date().toISOString()};
   if(ch.nee!=null) DF.NomNaissance=String(ch.nee).trim(); if(/^\d{4}-\d{2}-\d{2}$/.test(ch.dd||"")) DF.DateDeces=ch.dd+"T12:00:00Z";
   if(!o.id&&ancien) try{ var D0=await tout(G+"Dossiers/items?$expand=fields($select=Defunt)&$top=999",t), ka=cle(ancien), x0=D0.find(function(x){ return cle((x.fields||{}).Defunt)===ka; }); if(x0) o.id=+x0.id; }catch(e){ console.warn("renommer : dossier",e); }   // 20/12 : depuis la Nécro, le n° du dossier n'est pas toujours connu
   if(o.id){ await send("PATCH",G+"Dossiers/items/"+o.id+"/fields",t,DF); R.dossiers=1; }
   if(ancien&&cle(ancien)!==cle(nouveau)){
     R.info=await passer("InfoDossier",ancien,nouveau,o.id,t,true);
     R.planning=await passer("Planning",ancien,nouveau,0,t,false);
     R.journal=await passer("Journal dossiers",ancien,nouveau,o.id,t,true); }
   try{ var tf=await token(["Files.ReadWrite"],false); await registre(function(L){ regRenommer(L,ancien||nouveau,nouveau,ch); },tf); R.registre=1; }catch(e){ console.warn("registre",e); R.registre=0; }
   /* 21/12 : son dossier OneDrive (11 - APPLI BURKHARD › Défunts › NOM Prénom) suit le nom corrigé ; si les deux existent, les fichiers passent dans le nouveau */
   if(ancien&&window.PFDOSSIER&&PFDOSSIER.nomDossier(ancien)!==PFDOSSIER.nomDossier(nouveau)) try{ R.onedrive=await dossierSuit(ancien,nouveau,await token(["Files.ReadWrite"],false)); }catch(e){ console.warn("dossier OneDrive",e); R.onedrive=0; }
   if(ancien&&cle(ancien)!==cle(nouveau)) try{ await send("POST",G+"Journal%20dossiers/items",t,{fields:{Title:nouveau,DossierID:+o.id||0,Etape:"N0",Libelle:"Nom corrigé",Motif:"Avant : "+ancien,Etat:"Info",Par:o.par||"Page du défunt",Quand:new Date().toISOString(),Origine:"Appli"}}); }catch(e){}
   return R; }
 /* o = {garder:{nom,id}, retirer:{nom,id}, par} : le doublon disparaît, tout ce qu'il avait passe sur le dossier gardé */
 async function fusionner(o,token){ o=o||{}; var A=o.garder||{}, B=o.retirer||{}; if(!A.nom||!B.nom) throw new Error("deux dossiers attendus"); if(o.demo) return {demo:true};
   var t=await token(["Sites.ReadWrite.All"],true), R={info:0,planning:0,journal:0};
   R.info=await passer("InfoDossier",B.nom,A.nom,B.id,t,true);
   if(B.id&&A.id){ var I=await tout(G+"InfoDossier/items?$expand=fields($select=DossierID)&$top=999",t);   // la fiche Info du doublon est rattachée au dossier gardé
     for(var i=0;i<I.length;i++) if(+I[i].fields.DossierID===+B.id) try{ await send("PATCH",G+"InfoDossier/items/"+I[i].id+"/fields",t,{DossierID:+A.id}); }catch(e){} }
   /* 20/12 22 h 45 (l'agence) : « on n'en garde qu'un, le plus complet possible » : si les deux avaient une Info de dossier,
      on garde la plus remplie, on y ajoute ce que l'autre savait en plus, et l'autre est marquée « SUPPRIMER - doublon » */
   try{ var IF=await tout(G+"InfoDossier/items?$expand=fields&$top=999",t), ka=cle(A.nom);
     var LI=IF.filter(function(x){ var f=x.fields||{}; return !/SUPPRIMER/i.test(f.Title||"")&&((A.id&&+f.DossierID===+A.id)||(B.id&&+f.DossierID===+B.id)||cle(f.Title)===ka); });
     if(LI.length>1){ var SYS=/^(@|_)|^(Title|LinkTitle|LinkTitleNoMenu|id|ID|ContentType|Modified|Created|AuthorLookupId|EditorLookupId|Attachments|Edit|ItemChildCount|FolderChildCount|AppAuthorLookupId|AppEditorLookupId|DossierID|ComplianceAssetId|OData__.*)$/;
       var plein=function(v){ return v!=null&&String(v).trim()!==""; }, nb=function(f){ return Object.keys(f).filter(function(k){ return !SYS.test(k)&&plein(f[k]); }).length; };
       LI.sort(function(x,y){ return nb(y.fields)-nb(x.fields)||(+y.id)-(+x.id); });
       var base=LI[0], bf=base.fields, ajout={};
       LI.slice(1).forEach(function(o){ Object.keys(o.fields).forEach(function(k){ if(!SYS.test(k)&&plein(o.fields[k])&&!plein(bf[k])&&!(k in ajout)) ajout[k]=o.fields[k]; }); });
       ajout.Title=A.nom; if(A.id) ajout.DossierID=+A.id;
       try{ await send("PATCH",G+"InfoDossier/items/"+base.id+"/fields",t,ajout); }
       catch(e){ for(var k in ajout) try{ var u={}; u[k]=ajout[k]; await send("PATCH",G+"InfoDossier/items/"+base.id+"/fields",t,u); }catch(e2){} }
       for(var q=1;q<LI.length;q++) try{ await send("PATCH",G+"InfoDossier/items/"+LI[q].id+"/fields",t,{Title:"SUPPRIMER - doublon de "+A.nom}); }catch(e){}
       R.infoMix=LI.length; } }catch(e){ console.warn("fusion info",e); }
   R.planning=await passer("Planning",B.nom,A.nom,0,t,false);
   R.journal=await passer("Journal dossiers",B.nom,A.nom,B.id,t,true);
   if(B.id&&A.id){ var J=await tout(G+"Journal%20dossiers/items?$expand=fields($select=DossierID)&$top=999",t);
     for(var j=0;j<J.length;j++) if(+J[j].fields.DossierID===+B.id) try{ await send("PATCH",G+"Journal%20dossiers/items/"+J[j].id+"/fields",t,{DossierID:+A.id}); }catch(e){} }
   if(B.id&&B.id!==A.id){   // ce que le doublon savait et que le dossier gardé ignore, puis le doublon est marqué (jamais supprimé par l'appli)
     try{ var a=(await send("GET",G+"Dossiers/items/"+A.id+"/fields",t)), b=(await send("GET",G+"Dossiers/items/"+B.id+"/fields",t)), x={};
       ["NomNaissance","DateDeces","DateObseques","MiseEnBiere","Cimetiere","Crematorium","TypeObseques","Famille","FamilleTel"].forEach(function(c){ if(b[c]&&!a[c]) x[c]=b[c]; });
       if(Object.keys(x).length) await send("PATCH",G+"Dossiers/items/"+A.id+"/fields",t,x); }catch(e){ console.warn("fusion champs",e); }
     await send("PATCH",G+"Dossiers/items/"+B.id+"/fields",t,{Defunt:"SUPPRIMER - doublon de "+A.nom+" (était "+B.nom+")",Statut:"Fusionné"}).catch(function(){ return send("PATCH",G+"Dossiers/items/"+B.id+"/fields",t,{Defunt:"SUPPRIMER - doublon de "+A.nom+" (était "+B.nom+")"}); }); }
   try{ var tf=await token(["Files.ReadWrite"],false); await registre(function(L){ var y=regRenommer(L,B.nom,A.nom,{}); regRenommer(L,A.nom,A.nom,{}); y.alias=Array.from(new Set((y.alias||[]).concat([B.nom]))); },tf); }catch(e){ console.warn("registre",e); }
   try{ await send("POST",G+"Journal%20dossiers/items",t,{fields:{Title:A.nom,DossierID:+A.id||0,Etape:"N0",Libelle:"Dossier fusionné",Motif:"Doublon repris : "+B.nom,Etat:"Info",Par:o.par||"Page du défunt",Quand:new Date().toISOString(),Origine:"Appli"}}); }catch(e){}
   return R; }
 /* dossiers = [{k, prenom, nom, id, dd}] → [[a,b,raison]] */
 function doublons(L){ var out=[], vu={}, mots=function(d){ return norm(d.prenom+" "+d.nom).split(" ").filter(function(m){ return m.length>2; }); };
   for(var i=0;i<L.length;i++) for(var j=i+1;j<L.length;j++){ var a=L[i], b=L[j]; if(!a||!b||a.k===b.k) continue;
     var ma=mots(a), mb=mots(b), commun=ma.filter(function(m){ return mb.indexOf(m)>=0; }), r="";
     if(commun.length&&a.dd&&b.dd&&a.dd===b.dd) r="même date de décès";
     else if(ma.length&&mb.length&&(ma.every(function(m){ return mb.indexOf(m)>=0; })||mb.every(function(m){ return ma.indexOf(m)>=0; }))) r="le même nom, un mot en plus";
     else if(norm(a.nom)&&norm(a.nom)===norm(b.nom)&&a.prenom&&b.prenom&&norm(a.prenom).slice(0,3)===norm(b.prenom).slice(0,3)) r="même NOM, prénom proche";
     var kk=[a.k,b.k].sort().join("|"); if(r&&!vu[kk]){ vu[kk]=1; out.push([a,b,r]); } }
   return out; }
 window.PFRENOM={renommer:renommer,fusionner:fusionner,doublons:doublons,cle:cle,regRenommer:regRenommer};
})();
