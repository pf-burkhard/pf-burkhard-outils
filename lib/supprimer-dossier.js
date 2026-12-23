/* 21/12/2026 (l'agence : « un bouton pour qu'on puisse supprimer, ça c'est un dossier qui a été rentré par erreur »).
   PFSUPPR.supprimer({nom, id, par, demo}, token) : un dossier rentré par erreur disparaît sur les 2 agences, SANS RIEN DÉTRUIRE
   (règle de l'agence : on marque, on ne supprime pas ; tout reste récupérable) :
     · liste « Dossiers » : la ligne devient « SUPPRIMER - rentré par erreur (était NOM) », Statut « Supprimé »
     · « InfoDossier » : ses fiches deviennent « SUPPRIMER - rentré par erreur (était NOM) »
     · « Planning » : ses lignes passent en « Annulé » (la page Planning et le calendrier ne les montrent plus)
     · fiches commencées (OneDrive contact@ › 1 - OBSÈQUES › Saisies en cours) : renommées « ⚠️ SUPPRIMÉ - … » (jamais relues)
     · registre commun des outils : l'entrée est retirée ; elle est recopiée dans le Journal (Motif) pour pouvoir la remettre
     · ce poste : ses brouillons pour ce nom sont jetés
     · Journal : une ligne « Dossier supprimé (rentré par erreur) », qui dit qui et quand
   Rien n'est écrit en ?demo. Un dossier « SUPPRIMER… » n'est plus lu par aucune page (même règle que les essais). */
(function(){ if(window.PFSUPPR) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var REG="1 - OBSÈQUES/Dossiers des outils – ne pas modifier.json", SAIS="1 - OBSÈQUES/Saisies en cours – ne pas modifier";
 var norm=function(s){ return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/^(MONSIEUR|MADAME|MADEMOISELLE|MME|MLLE|M)\.?\s+/,"").replace(/\s+NEE\s+.*$/,"").replace(/[^A-Z0-9]+/g," ").trim(); };
 var cle=function(s){ return norm(s).split(" ").filter(Boolean).sort().join(" "); };
 async function send(m,u,t,b){ var r=await fetch(u,{method:m,headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:b?JSON.stringify(b):undefined});
   if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,120)); return r.status===204?null:r.json(); }
 async function tout(u,t){ var out=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); out=out.concat(j.value||[]); u=j["@odata.nextLink"]; } return out; }
 /* brouillons de CE poste pour ce nom (Nécro, Info de dossier, ses fiches mises de côté, bons) */
 function locaux(k){ var n=0, lire=function(x){ try{ return JSON.parse(localStorage.getItem(x)||"null"); }catch(e){ return null; } };
   try{
     var ne=lire("burkhard-necro-v4"); if(ne&&cle((ne.prenom||"")+" "+(ne.nom||""))===k){ localStorage.removeItem("burkhard-necro-v4"); n++; }
     var i=lire("burkhard-info-dossier-v1"); if(i&&cle(i.nom)===k){ localStorage.removeItem("burkhard-info-dossier-v1"); n++; }
     var g=lire("burkhard-info-dossier-garde-v1"); if(g&&typeof g==="object"){ var ch=0; Object.keys(g).forEach(function(x){ if(g[x]&&g[x].d&&cle(g[x].d.nom)===k){ delete g[x]; ch++; } });
       if(ch){ n+=ch; if(Object.keys(g).length) localStorage.setItem("burkhard-info-dossier-garde-v1",JSON.stringify(g)); else localStorage.removeItem("burkhard-info-dossier-garde-v1"); } }
     ["gravure","medaillon","urne","keskastel"].forEach(function(p){ var b=lire("burkhard-brouillon-"+p); if(b&&b.o&&cle((b.o.prenom||"")+" "+(b.o.nom||""))===k){ localStorage.removeItem("burkhard-brouillon-"+p); n++; } });
     var A=lire("pfb_dossiers_a_inscrire"); if(Array.isArray(A)){ var B=A.filter(function(x){ return !(x&&cle(x.nom)===k); }); if(B.length!==A.length){ n++; if(B.length) localStorage.setItem("pfb_dossiers_a_inscrire",JSON.stringify(B)); else localStorage.removeItem("pfb_dossiers_a_inscrire"); } }
   }catch(e){}
   return n; }
 async function supprimer(o,token){ o=o||{}; var nom=String(o.nom||"").replace(/\s+/g," ").trim(), k=cle(nom); if(!k) throw new Error("nom vide");
   if(o.demo) return {demo:true};
   var R={dossiers:0,info:0,planning:0,fiches:0,registre:0,poste:0}, mark="SUPPRIMER - rentré par erreur (était "+nom+")", now=new Date().toISOString();
   var t=await token(["Sites.ReadWrite.All"],true);
   /* 1. la ligne « Dossiers » (par son n°, et toute autre ligne au même nom) */
   var D=await tout(G+"Dossiers/items?$expand=fields($select=Defunt)&$top=999",t);
   for(var i=0;i<D.length;i++){ var f=D[i].fields||{}; if(!(+D[i].id===+o.id||cle(f.Defunt)===k)||/SUPPRIMER/i.test(f.Defunt||"")) continue;
     await send("PATCH",G+"Dossiers/items/"+D[i].id+"/fields",t,{Defunt:mark,Statut:"Supprimé",MajLe:now}).catch(function(){ return send("PATCH",G+"Dossiers/items/"+D[i].id+"/fields",t,{Defunt:mark}); }); R.dossiers++; }
   /* 2. ses fiches Info de dossier */
   var I=await tout(G+"InfoDossier/items?$expand=fields($select=Title,DossierID)&$top=999",t);
   for(var j=0;j<I.length;j++){ var fi=I[j].fields||{}; if(/SUPPRIMER/i.test(fi.Title||"")) continue; if(!(cle(fi.Title)===k||(o.id&&+fi.DossierID===+o.id))) continue;
     try{ await send("PATCH",G+"InfoDossier/items/"+I[j].id+"/fields",t,{Title:mark}); R.info++; }catch(e){ console.warn("supprimer : info",e); } }
   /* 3. ses lignes Planning : annulées */
   var P=await tout(G+"Planning/items?$expand=fields($select=Title,Statut)&$top=999",t);
   for(var p=0;p<P.length;p++){ var fp=P[p].fields||{}; if(cle(fp.Title)!==k||fp.Statut==="Annulé") continue;
     try{ await send("PATCH",G+"Planning/items/"+P[p].id+"/fields",t,{Statut:"Annulé"}); R.planning++; }catch(e){ console.warn("supprimer : planning",e); } }
   /* 4. fichiers OneDrive : fiches commencées + registre des outils */
   var reg=null;
   try{ var tf=await token(["Files.ReadWrite"],false), H={Authorization:"Bearer "+tf};
     var r=await fetch("https://graph.microsoft.com/v1.0/me/drive/root:/"+SAIS.split("/").map(encodeURIComponent).join("/")+":/children?$top=999&$select=name,id",{headers:H,cache:"no-store"});
     if(r.ok){ var F=((await r.json()).value||[]).filter(function(x){ return /\.json$/i.test(x.name)&&!/^⚠️/.test(x.name)&&cle(x.name.replace(/\.json$/i,"").split(" – ")[0])===k; });
       for(var q=0;q<F.length;q++) try{ await send("PATCH","https://graph.microsoft.com/v1.0/me/drive/items/"+F[q].id+"?@microsoft.graph.conflictBehavior=rename",tf,{name:"⚠️ SUPPRIMÉ - "+F[q].name}); R.fiches++; }catch(e){ console.warn("supprimer : fiche",e); } }
     var U="https://graph.microsoft.com/v1.0/me/drive/root:/"+REG.split("/").map(encodeURIComponent).join("/")+":/content", rr=await fetch(U,{headers:H,cache:"no-store"});
     if(rr.ok){ var L=await rr.json(); if(Array.isArray(L)){ var garde=L.filter(function(y){ return cle((y.prenom||"")+" "+(y.nom||""))!==k; }); reg=L.filter(function(y){ return garde.indexOf(y)<0; });
       if(reg.length){ await send("PUT",U,tf,garde); R.registre=reg.length; } } }
   }catch(e){ console.warn("supprimer : OneDrive",e); }
   /* 5. ce poste */
   R.poste=locaux(k);
   /* 6. la trace */
   try{ await send("POST",G+"Journal%20dossiers/items",t,{fields:{Title:"SUPPRIMER - "+nom,DossierID:+o.id||0,Etape:"N0",Libelle:"Dossier supprimé (rentré par erreur)",
     Motif:(reg&&reg.length?"Registre : "+JSON.stringify(reg):"").slice(0,250),Etat:"Info",Par:o.par||"Page du défunt",Quand:now,Origine:"Appli"}}); }catch(e){}
   return R; }
 window.PFSUPPR={supprimer:supprimer,cle:cle};
})();
