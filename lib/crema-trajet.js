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
   PFCREMA.notesTrf(notes, jour, h) / remAv(remarques, h) → le transfert à Saint-Avold récrit dans les Notes de l'Info de dossier, et dans la remarque du Planning
   PFCREMA.notesDep(notes, "JJ/MM/AAAA" ou "", h) → pareil pour le départ vers Sarrebruck
   PFCREMA.suit({avant, apres, notes, rem, sar, plan}) → 29/12 : la crémation a bougé, que devient le transfert ? (voir plus bas ; écrit par lib/heure-partout.js)
   Calcul seulement : rien n'est lu, rien n'est écrit, rien ne part.
   ⚠️ 29/12/2026 : lib/dossier-cremation.js range aussi ses outils dans PFCREMA. Les deux s'ajoutent l'un à l'autre : sur la page du défunt, qui charge les deux, le premier arrivé
   éteignait l'autre. Contrôle : controle/noms-globaux.js. */
(function(){
 "use strict";
 if(window.PFCREMA&&window.PFCREMA.trajet) return;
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

 /* ---------- 29/12/2026 : LE TRANSFERT SUIT LA CRÉMATION ----------
    (l'agence : « quand on modifie l'un, il faut que ça modifie l'autre ») Une crémation déplacée du 6 au 7 laissait la fiche de transfert au 6.
    La même règle que l'inhumation et la famille (lib/heure-partout.js) :
      ce qui suivait suit : le même jour que la crémation, et « sur place 2 h avant le recueil » à Saint-Avold ;
      ce qui a été choisi à la main reste : un autre jour, une autre heure ;
      ça ne tient plus (sur place après le recueil), ou l'heure de départ vers Sarrebruck, qui ne se calcule pas : une personne choisit.
    avant, apres : la crémation · notes : l'Info de dossier · rem : la remarque de la crémation au Planning · sar : à Sarrebruck · plan : ses lignes du Planning
    → null (rien à changer ni à dire) ou {de, vers : Dates du transfert, h : vrai si l'heure est connue, dep : c'est un départ, seule : elle suit sans demander,
        garde : rien ne change mais il faut le dire, tard : l'ancien ne tient plus, notes, rem : les textes à écrire, ligne : la ligne « Transfert » à déplacer} */
 var R_TSA=/((?:^|\n| · )Transfert Saint-Avold : )(\d{1,2}\/\d{1,2}\/\d{4})(?:[ \t]+(\d{1,2}[ \t]*[h:.][ \t]*\d{0,2}))?/, R_AV=/(,? ?sur place avant )(\d{1,2}\s*[h:.]\s*\d{0,2})/i;
 var p2=function(n){ return String(n).padStart(2,"0"); }, dj=function(d){ return p2(d.getDate())+"/"+p2(d.getMonth()+1)+"/"+d.getFullYear(); }, dh=function(t){ return Math.floor(t/60)+"h"+p2(t%60); };
 var mn=function(d){ return d.getHours()*60+d.getMinutes(); }, le=function(d,t){ var x=new Date(d); x.setHours(Math.floor((t||0)/60),(t||0)%60,0,0); return x; };
 function suit(o){ var a=dt(o.avant), c=dt(o.apres), N=String(o.notes||"").replace(/\r/g,""), rm=S(o.rem), T; if(!a||!c||+a===+c) return null;
  var rec=/(?:^|\n| · )Recueil de la famille : Non/i.test(N)?0:40, auto=function(d){ var t=mn(d)-rec-120; return mn(d)&&t>=0?t:null; };
  var rend=function(j,h,v,t,X){ var R={de:le(j,h),vers:le(v,t),h:h!=null&&t!=null}; for(var k in X) R[k]=X[k]; return R; };
  if(o.sar){ var n=lire(N), tl=ligneT(o.plan), hr=min((remH(rm)||n.h).replace(/\s/g,"")), q=tl?dt(tl.Quand):n.j?jma(n.j,n.h):null; if(!tl&&n.mode==="P") return null;
   if(q&&!memeJ(q,a)){ var hq=mn(q)||null; if(le(q,hq)<(mn(c)?c:le(c,1440))) return memeJ(a,c)?null:rend(q,hq,q,hq,{dep:true,garde:true});   /* il part un autre jour, choisi : il garde son jour */
    var v=new Date(q); v.setDate(v.getDate()+Math.round((le(c)-le(a))/864e5)); while(!v.getDay()||window.PFFERIE&&PFFERIE.nom(v)) v.setDate(v.getDate()-1); return rend(q,hq,v,hq,{dep:true,tard:true,ligne:tl,notes:N.replace(RE,function(x){ return x.replace(/\ble\s+\d{1,2}\/\d{1,2}\/\d{4}/i,"le "+dj(v)); }),rem:rm}); }
   if(hr==null||!mn(a)||!mn(c)||mn(a)===mn(c)) return null; T=hr+mn(c)-mn(a); if(T<0||T>=1440) return null;
   return rend(c,hr,c,T,{dep:true,tard:hr>=mn(c),notes:N.replace(RE,function(x){ return x.replace(/départ\s+\d{1,2}\s*h\s*\d{0,2}/i,"départ "+heure(dh(T)).replace(/\s/g,"")); }),rem:rem(rm,dh(T))}); }
  var m=R_TSA.exec(N), r=R_AV.exec(rm), j=m?jma(m[2]):le(a), h=min(m?m[3]:r&&r[2]); if(!m&&!r) return null;
  var suitJ=memeJ(j,a), nj=suitJ?le(c):j, nh=h!=null&&suitJ&&h===auto(a)?auto(c):h, lim=mn(c)?le(c,mn(c)-rec):le(c,1439), tard=le(nj,nh)>lim;
  if(tard){ nj=le(c); nh=auto(c); }
  var ecrit={notes:m?N.replace(R_TSA,function(x,b){ return b+dj(nj)+(nh==null?"":" "+dh(nh)); }):N,rem:rm.replace(R_AV,function(x,b){ return nh==null?"":b+dh(nh); })};
  if(tard){ ecrit.tard=true; return rend(suitJ?c:j,h,nj,nh,ecrit); }
  if(ecrit.notes===N&&ecrit.rem===rm) return nh==null||memeJ(j,c)&&h===auto(c)||!suitJ&&memeJ(a,c)?null:rend(j,h,nj,nh,{garde:true});   /* déjà juste, ou rien à voir avec ce changement : rien à dire */ ecrit.seule=true; return rend(j,h,nj,nh,ecrit); }

 /* le transfert à Saint-Avold tel qu'on vient de l'écrire (fiche de transfert, Info de dossier) : dans les Notes du dossier, et « sur place avant … » au Planning s'il y était */
 function notesTrf(N,j,h){ var t="Transfert Saint-Avold : "+dj(j)+(min(h)==null?"":" "+dh(min(h))); N=String(N||"").replace(/\r/g,""); return R_TSA.test(N)?N.replace(R_TSA,function(x,b){ return b.replace(/Transfert Saint-Avold : $/,"")+t; }):[t,N].filter(Boolean).join("\n"); }
 /* le départ vers Sarrebruck changé sur la fiche de transfert : la ligne « Départ pour le crématorium » du dossier suit, « famille présente » y reste (j vide = le jour de la crémation) */
 function notesDep(N,j,h){ var o=lire(N), t; N=String(N||"").replace(/\r/g,""); o.mode="T"; o.j=j||""; o.h=h||o.h; t=ecrire(o); return RE.test(N)?N.replace(RE,function(x){ return x.slice(0,x.indexOf(LIB))+t; }):[t,N].filter(Boolean).join("\n"); }
 function remAv(r,h){ var t=min(h); return t==null?String(r||""):String(r||"").replace(R_AV,function(x,b){ return b+dh(t); }); }

 window.PFCREMA=Object.assign(window.PFCREMA||{},{suit:suit,notesTrf:notesTrf,notesDep:notesDep,remAv:remAv,LIB:LIB,lire:lire,ecrire:ecrire,remH:remH,rem:rem,rdv:rdv,trajet:trajet,ligneT:ligneT,estSarre:estSarre,heure:heure,chambre:chambre});
})();
