/* 22/12/2026 (l'agence : « la crémation est au dossier le 30, elle s'affiche pas au planning ») : une date écrite en lettres
   (« MERCREDI 23 Décembre », « 1er janvier 2027 », « mer. 23/12 ») est comprise partout, comme sur la fiche de mission.
   PFDATE.lire(s)  → {t:"23/12" ou "23/12/2026", j:3} : la date en chiffres et le jour de la semaine écrit (null si aucun).
                     Un texte qui n'est pas une date revient tel quel : c'est la page qui dit « pas comprise ».
   PFDATE.jour(s)  → Date (l'année la plus logique si elle manque), null si vide, false si pas comprise
                     ou si le jour écrit ne va pas avec la date (« mercredi 24 décembre 2026 » est un jeudi). */
(function(){ if(window.PFDATE) return;
 var M=["janv","fevr","mars","avr","mai","juin","juil","aout","sept","oct","nov","dec"], J=["dim","lun","mar","mer","jeu","ven","sam"];
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var plat=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); };
 function lire(v){ var s=plat(v), j=null, m=s.match(/^(?:le )?(dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi|dim|lun|mar|mer|jeu|ven|sam)\b[.,]? ?(?:le )?(?=\d)/);
  if(m){ j=J.indexOf(m[1].slice(0,3)); s=s.slice(m[0].length); }
  var x=s.match(/^(\d{1,2})(?:er)? ?(janvier|janv|fevrier|fevr|fev|mars|avril|avr|mai|juin|juillet|juil|aout|septembre|sept|octobre|oct|novembre|nov|decembre|dec)\b\.?(?: (\d{4}|\d{2}))?$/);
  var n=x?M.findIndex(function(k){ return x[2].slice(0,k.slice(0,3)==="jui"?4:3)===(k.slice(0,3)==="jui"?k:k.slice(0,3)); }):-1;   // juin et juillet : 4 lettres
  if(x) return {t:x[1]+"/"+(n+1)+(x[3]?"/"+x[3]:""),j:j};
  return j===null?{t:S(v),j:null}:{t:s,j:j}; }
 function jour(v,maintenant){ if(!S(v)) return null; var l=lire(v), m=l.t.match(/^(\d{1,2}) ?[\/.\-] ?(\d{1,2})(?: ?[\/.\-] ?(\d{4}|\d{2}))?$/); if(!m) return false;
  var a=maintenant||new Date(), y=m[3]?+m[3]:a.getFullYear()-1; if(y<100) y+=2000; var d=new Date(y,+m[2]-1,+m[1]);
  while(!m[3]&&d<new Date(a.getFullYear(),a.getMonth(),a.getDate()-60)) d=new Date(++y,+m[2]-1,+m[1]);
  return d.getMonth()===+m[2]-1&&d.getDate()===+m[1]&&(l.j===null||d.getDay()===l.j)?d:false; }
 window.PFDATE={lire:lire,jour:jour};
})();
