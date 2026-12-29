/* 29/12/2026 (l'agence : « rendre l'application plus intelligente ») : LE DERNIER MOMENT POUR DEMANDER À LA MAIRIE.
   L'Annuaire connaît les horaires des mairies, le dossier connaît le jour de la mise en bière : personne n'a plus à rapprocher les deux de tête.
   Une petite mairie ouvre un ou deux jours par semaine ; un férié ou un week-end peut fermer la dernière porte avant les obsèques.
   Quel accord, avant quoi, chez qui (CGCT R. 2213-17, R. 2213-31, R. 2213-34) : fermeture du cercueil avant la mise en bière et crémation avant la crémation,
   à la mairie du lieu de repos (règle déjà suivie par mairie.html) ; inhumation avant l'inhumation, à la mairie du cimetière.
   Elle se tait quand elle ne sait pas : horaires absents, pas compris ou avec une remarque, mairie inconnue, jour inconnu. Elle ne bloque jamais rien.
   Horaires habituels seulement : un pont ou des congés ne sont pas dans l'Annuaire, l'écran le dit.
     PFOUVRE.semaine("Lun-Jeu 8h-12h, 13h30-17h30 · Ven 8h-12h") → {J:[7 jours de créneaux en minutes], note} | {nuit} | null
     PFOUVRE.dernier(horaires, maintenant, avant) → null | {fin, n, rouvre} (fin = null : plus aucune ouverture d'ici là)
     PFOUVRE.dossier(f, demandes, trouver, maintenant, chez) → la première porte qui ferme : {quoi, mairie, avant, fin, rouvre, tel} ou null
     PFOUVRE.phrase(x, maintenant) → {court, titre, suite}
     PFOUVRE.annuaire(jeton) → trouver(commune) ; lu une fois par jour, des mairies seulement (rien sur une famille) */
(function(){
 "use strict";
 if(window.PFOUVRE) return;
 var JR=["lun","mar","mer","jeu","ven","sam","dim"], JN=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], H=36e5;
 var S=function(v){ return String(v==null?"":v).trim(); };
 var mn=function(h){ var p=/^(\d+)h(\d*)$/i.exec(h); return +p[1]*60+(+p[2]||0); };
 function semaine(t){ t=S(t); if(!t) return null; if(/^24h\/24/.test(t)) return {nuit:/^24h\/24, 7j\/7$/.test(t)};
  var c=/^(.*?)(?: — (.*)| \((.*)\))?$/.exec(t), J=[[],[],[],[],[],[],[]], B=c[1].replace(/^Tous les jours/i,"Lun-Dim").split(" · ");
  for(var i=0;i<B.length;i++){ var m=/^([a-z]{3})(?:-([a-z]{3}))? (?:ferm[ée]|(\d+h\d*-\d+h\d*(?:, \d+h\d*-\d+h\d*)*))$/i.exec(B[i].trim()); if(!m) return null;
   var d=JR.indexOf(m[1].toLowerCase()), f=m[2]?JR.indexOf(m[2].toLowerCase()):d; if(d<0||f<d) return null;
   if(m[3]) for(var j=d;j<=f;j++) J[j]=J[j].concat(m[3].split(", ").map(function(x){ return x.split("-").map(mn); })); }
  return {J:J,note:c[2]||c[3]||""}; }
 var ferie=function(d){ return !!(window.PFFERIE&&PFFERIE.nom(d)); };
 var jour0=function(d,n){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()+(n||0)); };
 var a=function(j,m){ return new Date(j.getFullYear(),j.getMonth(),j.getDate(),Math.floor(m/60),m%60); };
 function dernier(h,now,avant){ var s=semaine(h); if(!s||!s.J||s.note||!avant||avant<=now||!s.J.some(function(x){ return x.length; })) return null;
  var r={fin:null,n:0,rouvre:null};
  for(var i=0;i<45;i++){ var j=jour0(now,i); if(ferie(j)) continue; var C=s.J[(j.getDay()+6)%7];
   for(var k=0;k<C.length;k++){ var d=a(j,C[k][0]), f=a(j,C[k][1]); if(f<=now) continue;
    if(d>=avant){ r.rouvre=r.rouvre||d; continue; } r.n++; r.fin=f<avant?f:new Date(avant); if(f>avant) r.rouvre=r.rouvre||new Date(avant); }
   if(r.rouvre) break; }
  return r; }
 /* on ne parle que d'une porte qui ferme vraiment : au plus deux ouvertures d'ici là, ou plus rien pendant les 20 heures d'avant */
 var utile=function(r,avant){ return !!r&&(!r.fin||r.n<=2||avant-r.fin>20*H); };
 function moment(jour,heure){ var O=window.PFOBS, j=O&&O.pJ(jour); if(!j) return null; var m=O.pM(heure), q=a(j,m==null?8*60:m); q.sansHeure=m==null; return q; }
 var cle=function(c){ return window.PFSCEL?PFSCEL.cleCommune(c):S(c).toUpperCase(); };
 var FERM="fermeture du cercueil";
 /* f = les cases de l'Info de dossier ; chez = la mairie déjà choisie ou déjà écrite (sinon celle que le dossier désigne) */
 function dossier(f,demandes,trouver,now,chez){ if(!f||!trouver) return null; now=now||new Date(); var ici=window.PFSCEL?PFSCEL.communeRepos(f.Repos):"", X=[];
  [[FERM,"la mise en bière","MEBDate","MEBHeure",ici],["crémation","la crémation","CremaLe","CremaA",ici],["inhumation","l'inhumation","InhumLe","InhumA",f.Cimetiere]].forEach(function(b){
   if((demandes||[]).indexOf(b[0])<0) return; var q=moment(f[b[2]],f[b[3]]), m=trouver(chez||b[4]); if(!q||!m) return;
   var r=dernier(m.h,now,q); if(utile(r,q)) X.push({quoi:b[1],mairie:m.c,tel:m.tel||"",avant:q,fin:r.fin,rouvre:r.rouvre}); });
  return X.sort(function(x,y){ return (x.fin||0)-(y.fin||0)||x.avant-y.avant; })[0]||null; }
 /* « aujourd'hui à 17 h », « demain à 12 h », « jeudi à 12 h », « lundi 11/01 à 8 h » */
 function dire(d,now,sansHeure){ var n=Math.round((jour0(d)-jour0(now))/864e5), h=d.getHours()+"\u00a0h"+(d.getMinutes()?"\u00a0"+String(d.getMinutes()).padStart(2,"0"):"");
  var j=n===0?"aujourd'hui":n===1?"demain":JN[d.getDay()]+(n>6?" "+String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0"):""); return j+(sansHeure?"":" à "+h); }
 /* « aujourd'hui avant 16 h », « avant demain 17 h », « avant jeudi 12 h » */
 function avantQue(d,now){ var t=dire(d,now); return /^aujourd/.test(t)?t.replace(" à "," avant "):"avant "+t.replace(" à "," "); }
 var de=function(c){ return !c?"":/^le /i.test(c)?" du "+c.slice(3):/^les /i.test(c)?" des "+c.slice(4):(/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(c)?" d'":" de ")+c; };
 function phrase(x,now){ if(!x) return null; now=now||new Date(); var av=x.quoi.replace(/^(la |l')/,"")+" "+dire(x.avant,now,x.avant.sansHeure), maj=av.charAt(0).toUpperCase()+av.slice(1);
  var r=x.rouvre&&x.rouvre>x.avant?"rouvre "+dire(x.rouvre,now):"";
  if(!x.fin) return {ferme:true,court:"mairie fermée d'ici là",titre:"La mairie"+de(x.mairie)+" n'ouvre plus avant "+x.quoi,suite:maj+"."+(r?" Elle "+r+".":"")+" Appelez sa permanence."};
  return {ferme:false,court:avantQue(x.fin,now),titre:"À demander "+avantQue(x.fin,now),suite:maj+" : la mairie"+de(x.mairie)+" n'ouvre plus entre-temps."}; }
 /* ---------- l'Annuaire : les mairies seulement ---------- */
 var K="pfb_mairies_h", U="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Annuaire/items?$expand=fields($select=TypeLieu,Commune,Telephone,Horaires)&$top=999";
 function chercheur(L){ var M={}; L.forEach(function(m){ var k=cle(m.c); if(k) M[k]=M[k]?{double:1}:m; }); return function(c){ var m=S(c)&&M[cle(c)]; return m&&!m.double?m:null; }; }
 async function annuaire(jeton){ var j=new Date().toDateString(), g=null; try{ g=JSON.parse(localStorage.getItem(K)||"null"); }catch(e){} if(g&&g.j===j&&Array.isArray(g.L)) return chercheur(g.L);
  var u=U, t=await jeton(["Sites.Read.All"]), L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("Annuaire "+r.status); var x=await r.json();
   (x.value||[]).forEach(function(i){ var f=i.fields||{}; if(/^Mairie/.test(f.TypeLieu||"")&&f.Commune) L.push({c:S(f.Commune),h:S(f.Horaires),tel:S(f.Telephone)}); }); u=x["@odata.nextLink"]; }
  if(L.length) try{ localStorage.setItem(K,JSON.stringify({j:j,L:L})); }catch(e){} return chercheur(L); }
 /* ?demo : une mairie inventée, ouverte une seule fois d'ici aux obsèques */
 function exemple(now){ now=now||new Date(); var j=jour0(now,now.getHours()<16?0:1); while(ferie(j)) j=jour0(j,1); var n=JR[(j.getDay()+6)%7]; return n.charAt(0).toUpperCase()+n.slice(1)+" 8h-17h"; }
 window.PFOUVRE={semaine:semaine,dernier:dernier,utile:utile,dossier:dossier,phrase:phrase,dire:dire,annuaire:annuaire,chercheur:chercheur,exemple:exemple};
})();
