/* 16/12/2026 (l'agence, « Go, comme la maquette ») : UN DOSSIER PAR DÉFUNT dans le OneDrive de l'agence (contact@).
   11 - APPLI BURKHARD › Défunts › NOM Prénom › « AAAA-MM-JJ – Type.ext » (+ Photo.jpg)
   Tout ce que l'appli garde sur un défunt va là : avis, nécrologie, bons, scans rangés, photo. On l'archive ou on l'efface d'un bloc.
   RGPD : rien ne sort du Microsoft 365 de l'agence ; aucun nom dans ce code. En ?test, le fichier est marqué « ⚠️ SUPPRIMER - TEST – ».
   API : window.PFDOSSIER = { RACINE, nomDossier(nom), dossier(nom), fichier(nom,type,ext,date), archive(ancienDossier,type,nom,ext), lien(nom) }
   « nom » = texte (« Prénom NOM », « NOM Prénom », « M. Prénom NOM ») ou objet {prenom, nom}. */
(function(){
 if(window.PFDOSSIER) return;
 var RACINE="11 - APPLI BURKHARD/Défunts";
 var CIV=/^(m\.?|mme|mlle|monsieur|madame|mr|mrs|vve|veuve)$/i;
 function propre(s){ return String(s||"").replace(/[\\/:*?"<>|#%]/g," ").replace(/\s+/g," ").trim(); }
 function cap(w){ return w.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu,function(a,b,c){ return b+c.toUpperCase(); }); }
 function estNom(w){ return /\p{Lu}/u.test(w)&&w===w.toUpperCase()&&w.replace(/[^\p{L}]/gu,"").length>1; }
 /* « NOM Prénom » : les mots en MAJUSCULES sont le nom ; sinon le dernier mot est le nom */
 function nomDossier(n){
   var prenom="", nom="";
   if(n&&typeof n==="object"){ prenom=String(n.prenom||""); nom=String(n.nom||""); }
   else { var w=String(n||"").replace(/[·|(].*$/,"").replace(/\s(née?|épouse|ép\.?|ep\.?|veuve|vve)\s.*$/i,"").split(/\s+/).filter(function(x){ return x&&!CIV.test(x)&&/\p{L}/u.test(x); });
     var N=w.filter(estNom), P=w.filter(function(x){ return !estNom(x); });
     if(!N.length&&P.length>1){ N=[P.pop()]; }
     nom=N.join(" "); prenom=P.join(" "); }
   nom=propre(nom).toUpperCase(); prenom=cap(propre(prenom));
   return propre(nom+" "+prenom)||"Sans nom"; }
 function test(){ try{ return new URLSearchParams(location.search).has("test"); }catch(e){ return false; } }
 function dossier(n){ return RACINE+"/"+nomDossier(n); }
 function p2(x){ return String(x).padStart(2,"0"); }
 function fichier(n,type,ext,date,sansTest){ var d=date?new Date(date):new Date(); if(isNaN(d)) d=new Date();
   return dossier(n)+"/"+(test()&&!sansTest?"⚠️ SUPPRIMER - TEST – ":"")+d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+" – "+(propre(type)||"Document")+"."+String(ext||"pdf").replace(/^\./,""); }
 /* pour les anciennes fonctions arch(« 11 - APPLI BURKHARD/Bons de commande/JS Gravure », « Gravure », nom, ext) */
 function archive(ancien,type,n,ext){ var f=String(ancien||"").split("/").pop(), t=propre(type);
   if(/Bons de commande/.test(ancien)&&f&&t.toLowerCase().indexOf(f.toLowerCase())<0) t="Bon "+t+" – "+f;
   return fichier(n,t,ext,null,true); }  /* save() de ces pages ajoute déjà la marque TEST */
 /* adresse web du dossier dans OneDrive (ouvre la liste des fichiers) : on passe par Graph pour avoir le vrai lien */
 async function lien(n,jeton){ var t=await jeton(); var u="https://graph.microsoft.com/v1.0/me/drive/root:/"+dossier(n).split("/").map(encodeURIComponent).join("/")+"?$select=webUrl";
   var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(r.status===404) return null; if(!r.ok) throw new Error("OneDrive "+r.status); return (await r.json()).webUrl||null; }
 window.PFDOSSIER={RACINE:RACINE,nomDossier:nomDossier,dossier:dossier,fichier:fichier,archive:archive,lien:lien};
})();
