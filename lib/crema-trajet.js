/* 29/12/2026 (l'agence : « on a les accompagnements et on a crémation, on s'y perd… il y a écrit accompagnement, c'est pas du tout juste : il est à la
   chambre funéraire, il faut qu'on fasse un transfert ») : comment le défunt arrive au crématorium. UNE règle, pour toutes les pages :
     - ce qui est choisi dans l'Info de dossier gagne toujours ;
     - Sarrebruck après une cérémonie ailleurs : « Déjà sur place », déposé après la cérémonie, on y accompagne la famille ;
     - un transfert à Sarrebruck un AUTRE jour que la crémation a sa propre ligne « Transfert » au Planning ; le jour de la crémation, on accompagne ;
     - tout le reste (Sarrebruck sans cérémonie ou cérémonie au crématorium, Saint-Avold) : « Transfert », depuis l'endroit où il repose.
   Avant : toute crémation à Sarrebruck était un « accompagnement ».

   PFCREMA.trajet({ligne, info, plan}) → {mode:"T" transfert | "P" déjà sur place, depuis, h, avant, fam, cer, titre, dou, quand, manque, autre, jour, fiche}
     ligne = la crémation du Planning (Lieu, Quand, Remarques) ; info = la ligne Info de dossier (ou null) ; plan = les lignes du Planning du défunt.
     autre : il part un autre jour (jour = lequel) · fiche : celle du jour de la crémation, "i02" (transfert) ou "sarre" (accompagnement)
     fam : "Oui" | "Non" | "" (à demander, jamais « Non ») · manque : l'heure de départ reste à noter (rappel, ne bloque rien)
   PFCREMA.ligneT(plan) → la ligne « Transfert » vers Sarrebruck, ou null
   PFCREMA.lire(notes) / ecrire({mode,j,h,fam}) → la ligne « Départ pour le crématorium : … » des Notes de l'Info de dossier
   PFCREMA.remH(remarques) / rem(remarques,h) → « 🚐 Départ 8 h 30 » dans les Remarques du Planning (l'heure seule, jamais la famille)
   PFCREMA.rdv({TypeInter,Lieu,Quand,Remarques}) → Date du départ d'un transfert, ou null
   Calcul seulement : rien n'est lu, rien n'est écrit, rien ne part. */
(function(){
 "use strict";
 if(window.PFCREMA) return;
 var LIB="Départ pour le crématorium", RE=/(?:^|\n| · )Départ pour le crématorium : ([^\n·]*)/, R_REM=/(?:^|\s*·\s*)🚐\s*Départ\s+(\d{1,2}\s*[h:.]\s*\d{0,2})\s*(?=·|$)/i;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var min=function(h){ var m=S(h).match(/^(\d{1,2})\s*(?:[h:.]\s*(\d{0,2}))?$/i); return m&&+m[1]<24&&+(m[2]||0)<60?+m[1]*60+ +(m[2]||0):null; };
 var hTxt=function(t){ return Math.floor(t/60)+" h"+(t%60?" "+String(t%60).padStart(2,"0"):""); };
 var heure=function(h){ var t=min(h); return t==null?"":hTxt(t); };
 var dt=function(v){ var x=v instanceof Date?v:new Date(v||NaN); return isNaN(x)?null:x; };
 var jma=function(s,h){ var m=S(s).match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/); if(!m) return null; var t=min(h)||0; return new Date(+m[3]<100?2000+ +m[3]:+m[3],+m[2]-1,+m[1],Math.floor(t/60),t%60); };
 var memeJ=function(a,b){ return !!a&&!!b&&a.toDateString()===b.toDateString(); };
 var estSarre=function(l){ return /sarre|saar/i.test(l||""); };
 var JL=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];

 function lire(notes){ var m=String(notes||"").replace(/\r/g,"").match(RE), o={mode:"",j:"",h:"",fam:""}; if(!m) return o; var t=m[1];
  o.mode=/transfert/i.test(t)?"T":/après la cérémonie/i.test(t)?"P":""; var h=t.match(/départ\s+(\d{1,2}\s*h\s*\d{0,2})/i); o.h=h?S(h[1]).replace(/\s/g,""):"";
  var jr=t.match(/\ble\s+(\d{1,2}\/\d{1,2}\/\d{4})/i); o.j=jr?jr[1]:"";
  var f=t.match(/famille présente\s*:\s*(oui|non)/i); o.fam=f?(/^o/i.test(f[1])?"Oui":"Non"):""; return o; }
 function ecrire(o){ var P=o.mode==="P", h=P?"":heure(o.h).replace(/\s/g,""), L=[P?"après la cérémonie":o.mode==="T"||!P&&o.j?"transfert":"",!P&&o.j&&"le "+o.j,h&&"départ "+h,!P&&o.fam&&"famille présente : "+o.fam].filter(Boolean); return L.length?LIB+" : "+L.join(", "):""; }

 function remH(r){ var m=S(r).match(R_REM); return m?heure(m[1]):""; }
 function rem(r,h){ var b=S(S(r).replace(R_REM," ").replace(/^\s*·\s*|\s*·\s*$/g,"")); h=heure(h); return [b,h&&"🚐 Départ "+h].filter(Boolean).join(" · "); }
 function rdv(f){ var q=dt(f.Quand), t=min(remH(f.Remarques).replace(/\s/g,"")); if(f.TypeInter!=="Crémation"||!q||t==null) return null; var d=new Date(q); d.setHours(Math.floor(t/60),t%60,0,0); return d; }

 /* l'endroit d'où il part, dans les mots de l'agence */
 function chambre(v){ v=S(v); var k=v.toLowerCase(); if(!v||/^(non|oui|à demander|autre)$/i.test(v)) return "";
  if(/^behren(-lès-forbach)?$/.test(k)) return "chambre funéraire de Behren"; if(/^forbach$/.test(k)) return "chambre funéraire PAX, Forbach"; if(/^habsterdick$/.test(k)) return "chambre funéraire d'Habsterdick";
  return v; }
 var note=function(info,k){ var m=String(info&&info.Notes||"").match(new RegExp("(?:^|\\n| · )"+k+" : ([^\\n·]+)")); return m?S(m[1]):""; };
 function repos(info){ return info?chambre(info.TransportApresMEB)||chambre(note(info,"Lieu de mise en bière"))||chambre(info.Repos):""; }
 var depuis=function(v){ if(!v) return ""; var p=v.charAt(0).toLowerCase()+v.slice(1); return /^chambre/i.test(v)?"depuis la "+p:/^(h[ôo]pital|église|ehpad)/i.test(v)?"depuis l'"+(/^ehpad/i.test(v)?v:p):"depuis "+v; };

 var MO=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 function ligneT(plan){ return (plan||[]).filter(function(x){ return x.Statut!=="Annulé"&&x.Quand&&estSarre(x.Lieu)&&(x.TypeInter==="Transfert"||x.TypeInter==="Autre"&&/^Transfert/i.test(S(x.Remarques))); })[0]||null; }
 function trajet(o){ var l=o.ligne||{}, info=o.info||null, plan=o.plan||[], q=dt(l.Quand)||(info?jma(info.CremaLe,info.CremaA):null), sar=estSarre(l.Lieu||info&&info.Crema), n=lire(info&&info.Notes);
  var p=plan.filter(function(x){ return x.TypeInter==="Cérémonie"&&x.Statut!=="Annulé"; })[0], ouiC=info&&/^oui$/i.test(S(info.Ceremonie));
  var cL=p?p.Lieu||info&&info.CeremonieLieu:ouiC?info.CeremonieLieu:"", cQ=p?dt(p.Quand):ouiC?jma(info.CeremonieLe,info.CeremonieA):null, cer=!!(p||ouiC)&&!/cr[ée]mato/i.test(cL||"");
  if(cer&&cQ&&q&&cQ>q&&!memeJ(cQ,q)) cer=false;   // cérémonie après la crémation (devant l'urne) : elle ne l'amène pas
  var tl=sar?ligneT(plan):null, dj=tl?dt(tl.Quand):sar?jma(n.j):null;
  var R={autre:false,jour:null,fiche:"i02",sar:sar,cer:cer?cQ:null,h:"",avant:"",fam:n.fam,depuis:"",mode:tl?"T":sar?n.mode||(cer?"P":"T"):"T"};
  if(R.mode==="P"){ R.fiche="sarre"; R.titre="Déjà sur place"; R.fam=""; R.dou=cer?memeJ(cQ,q)?"déposé juste après la cérémonie":"déposé après la cérémonie"+(cQ?" de "+JL[cQ.getDay()]:""):""; R.quand=""; R.manque=false; return R; }
  var direct=cer&&cQ&&q&&memeJ(cQ,q)&&q-cQ<=3*36e5, apres=cer&&!direct;
  var meb=plan.filter(function(x){ return x.TypeInter==="Mise en bière"&&x.Statut!=="Annulé"&&x.Lieu; })[0];
  R.depuis=direct?"":apres?"chambre funéraire de Behren":repos(info)||chambre(meb&&meb.Lieu); R.titre="Transfert"; R.dou=direct?"juste après la cérémonie":depuis(R.depuis);
  if(dj&&q&&!memeJ(dj,q)){ R.autre=true; R.jour=dj; R.fiche="sarre"; if(direct){ R.depuis=repos(info)||chambre(meb&&meb.Lieu); R.dou=depuis(R.depuis); } R.h=tl?(dj.getHours()||dj.getMinutes()?hTxt(dj.getHours()*60+dj.getMinutes()):""):heure(n.h); R.manque=!R.h;
   R.quand=JL[dj.getDay()].replace(/^./,function(c){ return c.toUpperCase(); })+" "+dj.getDate()+" "+MO[dj.getMonth()]+(R.h?", départ à "+R.h:", heure de départ à noter"); return R; }
  if(sar){ R.h=tl&&(dj.getHours()||dj.getMinutes())?hTxt(dj.getHours()*60+dj.getMinutes()):remH(l.Remarques)||heure(n.h);   // au Planning, elle suit l'Info de dossier ou la fiche, la dernière des deux
    R.manque=!R.h; R.quand=R.h?"Départ à "+R.h:"Heure de départ à noter"; return R; }
  /* Saint-Avold : sur place 2 h avant le recueil (l'agence, 21/12), ou l'heure et le jour tapés dans l'Info de dossier */
  var m=note(info,"Transfert Saint-Avold").match(/^(\S+)(?:\s+(.+))?$/)||[], j=jma(m[1]), t=min(m[2]); if(t==null&&q&&(q.getHours()||q.getMinutes())){ t=q.getHours()*60+q.getMinutes()-120-(o.rec==="Non"?0:40); if(t<0) t=null; }
  R.avant=t==null?"":hTxt(t); R.manque=false; R.quand=R.avant?"Sur place avant "+R.avant+(j&&q&&!memeJ(j,q)?", "+JL[j.getDay()]+" "+j.getDate():""):""; return R; }

 window.PFCREMA={LIB:LIB,lire:lire,ecrire:ecrire,remH:remH,rem:rem,rdv:rdv,trajet:trajet,ligneT:ligneT,estSarre:estSarre,heure:heure,chambre:chambre};
})();
