/* 29/12/2026 (l'agence : « il n'y a pas tout le temps d'avant mise en bière, il faut pas toujours ») : LE TRANSFERT AVANT MISE EN BIÈRE SE DÉDUIT, il ne se demande plus.
   UNE règle, pour toutes les pages :
     - une réponse déjà notée gagne toujours (« Avant mise en bière : Non » ou « … : De → À », 1re ligne des Notes de l'Info de dossier) ;
     - la personne repose dans une de nos chambres funéraires, et la mise en bière n'est pas ailleurs : pas de transfert, on n'en parle pas ;
     - elle repose ailleurs (hôpital, domicile, autre chambre) : une seule question, « Où se fait la mise en bière ? » ; sur place = pas de transfert, ailleurs = transfert déjà rempli ;
     - la mise en bière est notée ailleurs que là où elle repose : l'amener avant, ou juste avant ;
     - on ne sait pas où elle repose : « Où repose la personne ? », jamais « transfert ? ».
   Rien de déduit n'est écrit : si le lieu change, la réponse change avec lui.
   PFAVANT.lire({notes, repos, plan}) → {etat:"non"|"oui"|"repos"|"meb"|"quand", de, a, main, t}   plan = le lieu de la mise en bière au Planning, s'il y est · main = noté à la main · t = la question à poser
   PFAVANT.chambre(lieu) → "Behren"|"Forbach"|"Habsterdick"|""  (le nom seul ou « Chambre funéraire de … », jamais un hôpital de la même ville) · PFAVANT.meme(a, b)
   Calcul seulement : rien n'est lu, rien n'est écrit. Contrôle : node controle/avant-meb.js. */
(function(){
 "use strict";
 if(window.PFAVANT) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var N=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); };
 var NOMS=["Behren","Forbach","Habsterdick"];
 function chambre(v){ var c=N(v).replace(/^(a )?(la )?(chambre funeraire|cf|funerarium)\b/,"").replace(/\b(pax|communale)\b/g,"").replace(/^\s*(de|d|du)\b/,"").replace(/les forbach$/,"").trim(); return NOMS.filter(function(x){ return N(x)===c; })[0]||""; }
 function meme(a,b){ var x=chambre(a), y=chambre(b); return x||y?x===y:N(a)===N(b); }
 var ligne=function(notes,re){ var m=re.exec(String(notes||"").replace(/\r/g,"")); return m?S(m[1]):""; };
 var AV=/(?:^|\n| · )\s*Avant mise en bi[eè]re\s*:\s*([^\n·]+)/i, LM=/(?:^|\n| · )\s*Lieu de mise en bi[eè]re\s*:\s*([^\n·]+)/i;
 var Q={repos:"Où repose la personne ?",meb:"Où se fait la mise en bière ?",quand:"L'amener quand à la mise en bière ?"};
 function lire(o){ o=o||{}; var av=ligne(o.notes,AV), l=ligne(o.notes,LM), r=S(o.repos), R=function(e,de,a,main){ return {etat:e,de:de||"",a:a||"",main:!!main,t:Q[e]||""}; };
  if(av){ if(/^non$/i.test(av)) return R("non","","",1); var p=av.split(/\s*(?:→|->)\s*/); return R("oui",p[0]==="?"?"":p[0],p[1]==="?"?"":p[1],1); }
  if(!r||/^(h[ôo]pital|autre)$/i.test(r)) return R("repos");
  if(l&&!meme(l,r)) return R("quand",r,l);
  if(!l&&!chambre(r)&&S(o.plan)) return meme(o.plan,r)?R("non"):R("oui",r,S(o.plan));   /* le Planning dit déjà où se fait la mise en bière : rien à demander, le transfert est rempli */
  return chambre(r)||l?R("non"):R("meb",r); }
 window.PFAVANT={NOMS:NOMS,Q:Q,chambre:chambre,meme:meme,lire:lire};
})();
