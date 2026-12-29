/* 21/12/2026 (l'agence, carte « 1 + 3 + 5 + 8 », idée 5) : « une fois le dossier classé, savoir exactement qui a fait la sortie de corps,
   quand elle a été faite, tous les tenants et aboutissants ». L'historique ne se rattrape pas : on l'écrit dès maintenant.
   Chaque « ✓ C'est fait » (page du défunt, Planning) laisse UNE ligne au « Journal dossiers » (lib/journal.js) :
     « Mise en bière faite le lun. 21/12 à 10 h 30 par Alex, Sam (prévue 9 h) »  · Par = qui l'a validé (lib/qui.js)
     Motif (pour plus tard, lisible par une machine) : « prevue=…;faite=…;par=… »
   « Pas faite » / décoché : « Mise en bière remise à faire ».
   Rien de visible en plus, aucun geste en plus. ?demo : rien n'est écrit (lib/journal.js). ?test : « SUPPRIMER TEST … ». */
(function(){
 "use strict";
 if(window.PFFAIT) return;
 var J=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], p2=function(n){ return String(n).padStart(2,"0"); };
 var T=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 function ok(x){ return x instanceof Date&&!isNaN(x); }
 function aHeure(x){ return ok(x)&&(x.getHours()||x.getMinutes()); }
 function h(x){ return x.getHours()+" h"+(x.getMinutes()?" "+p2(x.getMinutes()):""); }
 function jour(x){ return J[x.getDay()]+" "+p2(x.getDate())+"/"+p2(x.getMonth()+1); }
 function memeJour(a,b){ return ok(a)&&ok(b)&&a.toDateString()===b.toDateString(); }
 /* le mot qui suit « faite » / « fait » : la mise en bière faite, le transfert fait */
 var MASC=/^(transfert|transport|accompagnement|d[ée]p[oô]t|retour|soin|recueil|scellement)/i;
 var NOMS={"avant mise en biere":"Transfert avant mise en bière","l'urne":"Étape de l'urne","urne":"Étape de l'urne","autre":"Intervention"};
 function libelle(o){ var ty=T(o.type)||"Intervention"; ty=NOMS[ty.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace("’","'")]||ty; var fem=!MASC.test(ty), pre=o.prevue, fa=o.faite, par=T(Array.isArray(o.par)?o.par.join(", "):o.par);
  if(o.defaire) return ty+" remis"+(fem?"e":"")+" à faire";
  var s=ty+" fait"+(fem?"e":"");
  if(ok(fa)) s+=" le "+jour(fa)+(aHeure(fa)?" à "+h(fa):"");
  if(par) s+=" par "+par;
  if(ok(pre)&&ok(fa)&&(+pre!==+fa)){ var q=(memeJour(pre,fa)?"":" le "+jour(pre))+(aHeure(pre)?" à "+h(pre):""); if(q) s+=" ("+(fem?"prévue":"prévu")+q+")"; }
  return s; }
 function motif(o){ var m=[]; if(ok(o.prevue)) m.push("prevue="+o.prevue.toISOString()); if(ok(o.faite)) m.push("faite="+o.faite.toISOString());
  var par=T(Array.isArray(o.par)?o.par.join(", "):o.par); if(par) m.push("par="+par); return m.join(";").slice(0,250); }
 /* o = {nom, type, prevue:Date, faite:Date, par:[…]|"…", defaire, dossierId, unique (minutes sans doublon, 1 par défaut)} ; jeton = async (portées) → jeton */
 async function noter(o,jeton){ if(!window.PFJOURNAL||!o||!T(o.nom)) return {ok:false};
  try{ return await window.PFJOURNAL.noter({nom:o.nom,libelle:libelle(o),etape:"FAIT",etat:o.defaire?"Info":"Fait",motif:motif(o),dossierId:o.dossierId||0},{jeton:jeton,unique:o.unique===undefined?1:o.unique}); }
  catch(e){ console.warn("journal (c'est fait)",e); return {ok:false}; } }
 window.PFFAIT={noter:noter,libelle:libelle,motif:motif};
})();
