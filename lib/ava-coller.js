/* 21/12/2026 (l'agence : « on a besoin de ça, on prend ça, le reste pas besoin ») : « 📋 Coller depuis AVA », le pont en attendant
   la clé API AVA (~mi-janvier 2027).
   AVA écrit tout seul, pour chaque défunt, un « Commentaire automatique » (fiche Défunt › Commentaires, et dans la liste des
   défunts, panneau de droite « Commentaires ») : quelques lignes, l'essentiel des obsèques. On copie ce bloc, on le colle,
   et l'Info de dossier remplit SEULEMENT ses cases vides avec l'essentiel :
     Obsèques de : Madame NOM Prénom            → civilité, Prénom NOM
     Née : NOM                                  → nom de naissance
     Né(e) le : JJ/MM/AAAA [à VILLE]            → naissance
     Décédé(e) le : JJ/MM/AAAA [à VILLE]        → décès
     Mise en bière [le JJ/MM/AAAA à HHhMM] à Chambre funéraire de X   → mise en bière, repos (Behren / Forbach / Habsterdick)
     Service religieux | Cérémonie | Bénédiction le … à … à LIEU VILLE  → cérémonie oui, lieu, jour, heure
     Crémation à Crématorium de Saint-Avold le … à …                    → crémation, crématorium, jour, heure
     Inhumation [le … à …] à VILLE | à Cimetière de X ; Cimetière : …   → inhumation, cimetière (commune), jour, heure
   Le reste d'AVA (pouvoir, filiation, documents…) n'est pas repris. Rien n'est envoyé nulle part : tout reste dans la page.
   Lu sur de vraies fiches AVA le 21/12/2026 (lecture seule) ; aucun nom de famille ici (dépôt public).
   PFAVA.lire(texte) → {civ,nom,nee,naiss,deces,repos,reposTxt,mebD,mebH,cer,cerL,cerD,cerH,type,crema,crD,crH,cim,inD,inH} (cases trouvées seulement)
   PFAVA.estAVA(texte) → vrai si le texte ressemble au commentaire automatique d'AVA */
(function(){
 "use strict";
 if(window.PFAVA) return;
 var T=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var maj1=function(m){ return m.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu,function(a,b,c){ return b+c.toUpperCase(); }); };
 var commune=function(v){ v=maj1(T(v)).replace(/\bLes\b/g,"les").replace(/\bLès\b/g,"lès").replace(/\bSur\b/g,"sur").replace(/\bAux\b/g,"aux");
   return window.PFCIM&&PFCIM.commune?PFCIM.commune(v):v; };
 var DATE=/(\d{1,2})\/(\d{1,2})\/(\d{4})/, HEURE=/(?:^|\s)à\s*(\d{1,2})\s*[Hh:]\s*(\d{2})\b/;
 var pad=function(n){ return (n<10?"0":"")+(+n); };
 function jour(s){ var m=DATE.exec(s); return m?pad(m[1])+"/"+pad(m[2])+"/"+m[3]:""; }
 function heure(s){ var m=HEURE.exec(s); return m?(+m[1])+"h"+m[2]:""; }
 /* le lieu = ce qui suit le dernier « à » qui n'est ni une heure ni une date */
 function lieu(s){ var p=s.split(/\s+à\s+/).slice(1).filter(function(x){ return !/^\d{1,2}\s*[Hh:]\s*\d{2}\b/.test(x)&&!/^\d{1,2}\/\d/.test(x); }); var x=T(p[p.length-1]||"");
   return x.replace(/\s+le\s+\d{1,2}\/\d{1,2}\/\d{4}.*$/,"").replace(/\s+à\s*\d{1,2}\s*[Hh:]\s*\d{2}.*$/,""); }
 /* « Eglise Saint-Rémi FORBACH » → « Église Saint-Rémi · Forbach » (la commune en MAJUSCULES à la fin, comme AVA l'écrit) */
 function lieuCer(x){ x=T(x).replace(/^Eglise\b/,"Église"); var m=/^(.*?)\s*(?:\b(?:de|d['’]|du)\s+)?((?:[A-ZÀÂÄÉÈÊËÎÏÔÖÙÛÜŸÇŒ][A-ZÀÂÄÉÈÊËÎÏÔÖÙÛÜŸÇŒ'’\-]{2,}\s*)+)$/.exec(x);
   if(!m) return x; var base=T(m[1]).replace(/\s+(de|d['’]|du)$/i,""), c=commune(m[2]); return base?base+" · "+c:c; }
 function nomPrenom(s){ var w=T(s).split(" "), i=0; while(i<w.length&&w[i]===w[i].toUpperCase()&&/\p{Lu}/u.test(w[i])) i++;
   if(!i||i===w.length) return T(s); return [w.slice(i).join(" "),w.slice(0,i).join(" ")].join(" "); }
 function repos(x){ if(/behren/i.test(x)) return {repos:"Behren"}; if(/habsterdick/i.test(x)) return {repos:"Habsterdick"}; if(/chambre fun[ée]raire.*forbach/i.test(x)) return {repos:"Forbach"};
   return x?{repos:"Autre",reposTxt:T(x)}:{}; }
 function estAVA(t){ return /Obs[èe]ques de\s*:/i.test(String(t||"")); }
 function lire(t){ var R={}, L=[];
   /* une ligne qui commence par « à … » continue la précédente (AVA coupe « Inhumation le … à 15H30 / à FORBACH ») */
   String(t||"").split(/\r?\n/).map(T).filter(Boolean).forEach(function(x){ if(/^à\s/i.test(x)&&L.length) L[L.length-1]+=" "+x; else L.push(x); });
   L.forEach(function(x){ var m;
     if((m=/^Obs[èe]ques de\s*:\s*(Monsieur|Madame|Mademoiselle)?\s*(.+)$/i.exec(x))){ if(m[1]) R.civ=/^mon/i.test(m[1])?"Monsieur":"Madame"; R.nom=nomPrenom(m[2]); return; }
     if((m=/^N[ée]e?\s*:\s*(.+)$/i.exec(x))){ R.nee=T(m[1]).toUpperCase(); return; }
     if(/^N[ée]e? le\b/i.test(x)){ R.naiss=jour(x); return; }
     if(/^D[ée]c[ée]d[ée]e? le\b/i.test(x)){ R.deces=jour(x); return; }
     if(/^Mise en bi[èe]re\b/i.test(x)){ if(jour(x)) R.mebD=jour(x); if(heure(x)) R.mebH=heure(x); var r=repos(lieu(x)); for(var k in r) R[k]=r[k]; return; }
     if(/^(Service religieux|C[ée]r[ée]monie|B[ée]n[ée]diction|Recueillement|Messe)\b/i.test(x)){ R.cer="Oui"; if(jour(x)) R.cerD=jour(x); if(heure(x)) R.cerH=heure(x); var l=lieu(x); if(l) R.cerL=lieuCer(l); return; }
     if(/^Cr[ée]mation\b/i.test(x)){ R.type="Crémation"; R.crema=/saint.?avold/i.test(x)?"Saint-Avold":/sarre?br|saarbr/i.test(x)?"Sarrebruck":""; if(!R.crema) delete R.crema;
       if(jour(x)) R.crD=jour(x); if(heure(x)) R.crH=heure(x); return; }
     if(/^Inhumation\b/i.test(x)&&!/urne/i.test(x)){ R.type=R.type||"Inhumation"; if(jour(x)) R.inD=jour(x); if(heure(x)) R.inH=heure(x);
       var c=lieu(x).replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d['’]\s*|du\s+)?/i,""); if(c) R.cim=commune(c.replace(/\s+[—–-]\s+.*$/,"")); return; }
     if((m=/^Cimeti[èe]re\s*:\s*(.+)$/i.exec(x))&&!R.cim){ R.cim=commune(T(m[1]).replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d['’]\s*|du\s+)?/i,"").replace(/\s+[—–-]\s+.*$/,"")); } });
   if(R.type==="Crémation"){ delete R.cim; delete R.inD; delete R.inH; }
   return R; }
 window.PFAVA={lire:lire,estAVA:estAVA,commune:commune,repos:repos,lieuCer:lieuCer};   // les trois derniers : pour lib/ava-copie.js, la même écriture des lieux
})();
