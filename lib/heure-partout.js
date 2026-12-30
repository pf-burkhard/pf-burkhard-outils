/* 21/12/2026 (l'agence, carte « 1 · Une heure partout ») : UNE heure par étape, la même partout.
   Avant : « Changer l'heure » au Planning n'écrivait que le Planning ; le récap et le rappel de la famille lisent l'Info de dossier,
   donc la famille pouvait recevoir l'ancienne heure, et réenregistrer l'Info remettait l'ancienne heure au Planning.
   Ici, trois choses :
   1) PFHEURE.apresPlanning(o) : une heure posée ou changée au Planning est recopiée dans l'Info de dossier du défunt
      (mise en bière, cérémonie, crémation, inhumation) ; un changement laisse une ligne « Heure changée : … » au Journal dossiers
      (Motif « type=…;avant=ISO;apres=ISO ») : le profil du défunt et « À faire aujourd'hui » de l'autre agence la montrent.
      Le récap de la famille passe tout seul en « À renvoyer » (sa signature est faite sur les dates de l'Info).
   2) PFHEURE.aRefaire(lignesJournal) : l'heure a changé APRÈS l'impression d'une fiche de mission → la fiche est à refaire.
   3) PFHEURE.cles / jj / hh / memeMinute : les petits outils communs (Info de dossier : « 22/12/2026 » et « 15h00 »).
   4) 29/12/2026 : ce qui dépend d'une heure la suit : l'inhumation après la cérémonie, la famille et le transfert avec la mise en bière, le transfert avant la crémation (voir plus bas).
   ?demo : rien n'est lu ni écrit. ?test : le Journal écrit « SUPPRIMER TEST … » (lib/journal.js). */
(function(){
 "use strict";
 if(window.PFHEURE) return;
 var LIB="Heure changée";
 /* type du Planning → [colonne date, colonne heure, clé date, clé heure] de l'Info de dossier */
 var CH={"Mise en bière":["MEBDate","MEBHeure","mebD","mebH"],"Cérémonie":["CeremonieLe","CeremonieA","cerD","cerH"],
   "Crémation":["CremaLe","CremaA","crD","crH"],"Inhumation":["InhumLe","InhumA","inD","inH"]};
 /* 24/12/2026 : le lieu changé au Planning suit aussi (une seule saisie) */
 var LIEU={"Mise en bière":"Repos","Cérémonie":"CeremonieLieu","Inhumation":"Cimetiere"};
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."];
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var pad=function(n){ return String(n).padStart(2,"0"); };
 /* le défunt, quel que soit l'ordre des mots, les accents ou le préfixe d'essai */
 var cle=(window.PFNOM&&PFNOM.garde||function(f){ return f; })(function(n){ var t=S(n).replace(/^\s*(⚠️\s*)?SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,""); if(window.PFNOM&&window.PFNOM.cle) return window.PFNOM.cle(t);   // 21/12 lot béton : la clé commune (« née X », civilité)
   return t.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/œ/gi,"oe")
   .toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean).sort().join(" "); });
 function dt(v){ var x=v instanceof Date?v:new Date(v); return isNaN(x)?null:x; }
 function jj(v){ var x=dt(v); return x?pad(x.getDate())+"/"+pad(x.getMonth()+1)+"/"+x.getFullYear():""; }
 function hh(v){ var x=dt(v); return x?x.getHours()+"h"+pad(x.getMinutes()):""; }
 function memeMinute(a,b){ var x=dt(a), y=dt(b); return !!x&&!!y&&Math.floor(x.getTime()/6e4)===Math.floor(y.getTime()/6e4); }
 /* « 14h30 », « 14:30 », « 14 h » → minutes ; "" → null */
 function minutes(h){ var s=S(h).toLowerCase().replace(/\s/g,"").replace("h",":").replace(".",":"); if(!s) return null;
  if(/^\d{3,4}$/.test(s)) s=s.slice(0,-2)+":"+s.slice(-2); if(/^\d{1,2}$/.test(s)) s+=":00"; if(/:$/.test(s)) s+="00";
  var m=s.match(/^(\d{1,2}):(\d{2})$/); return m?+m[1]*60+ +m[2]:null; }
 function hTxt(v){ var x=dt(v); return x?x.getHours()+" h"+(x.getMinutes()?" "+pad(x.getMinutes()):""):""; }
 function jTxt(v){ var x=dt(v); return x?JC[x.getDay()]+" "+pad(x.getDate())+"/"+pad(x.getMonth()+1):""; }
 /* « crémation : mar. 22/12 14 h → 15 h » (le jour deux fois s'il a changé) ; un jour sans heure n'est pas « 0 h » */
 function jh(v){ return jTxt(v)+(avecH(dt(v))?" "+hTxt(v):", heure à fixer"); }
 function txt(c){ var t=S(c.type).toLowerCase(), a=dt(c.avant||""), b=dt(c.apres), m=!!a&&jj(a)===jj(b); if(!a||m&&!avecH(a)) return t+" : "+jh(b);
  return t+" : "+(m&&avecH(b)?jTxt(b)+" "+hTxt(a)+" → "+hTxt(b):jh(a)+" → "+jh(b)); }
 function motif(c){ return "type="+c.type+";avant="+(c.avant?dt(c.avant).toISOString():"")+";apres="+dt(c.apres).toISOString(); }
 /* une ligne du Journal → {type, avant, apres, par, quand, nom} ; null si ce n'est pas un changement d'heure */
 function lire(f){ if(!f||S(f.Libelle).indexOf(LIB)!==0||/annul/i.test(S(f.Etat))) return null; var o={}; S(f.Motif).split(";").forEach(function(p){ var i=p.indexOf("="); if(i>0) o[p.slice(0,i)]=p.slice(i+1); });
  if(!o.type||!dt(o.apres)) return null; return {type:o.type,avant:o.avant&&dt(o.avant)?o.avant:"",apres:o.apres,par:S(f.Par),quand:f.Quand,nom:S(f.Title),id:f.id}; }
 /* 29/12/2026 (l'agence : « quand il y a quelque chose qui est modifié, qu'on puisse mettre un bouton Fait ») : « Fait » ferme CE changement, pour toute l'équipe.
    Une ligne au Journal (Etape HEURE, Motif « type=…;mod=<Quand du changement> ») : qui et quand restent dans le dossier. Un changement suivant a une autre heure
    d'écriture : il revient. « Annuler » passe la ligne en « Annulé » : le changement est de nouveau à régler. */
 var REGLE="Changement d'heure réglé";
 var sec=function(q){ return Math.floor(Date.parse(q)/1000); };
 function reglee(f,J){ var c=lire(f); if(!c) return null; return (J||[]).filter(function(x){ if(x.Etape!=="HEURE"||/annul/i.test(S(x.Etat))) return false; var m=S(x.Motif), t=/(?:^|;)type=([^;]*)/.exec(m), q=/(?:^|;)mod=([^;]*)/.exec(m); return !!t&&!!q&&t[1]===c.type&&sec(q[1])===sec(f.Quand); })[0]||(c=suiteDe(f,J))&&reglee(c,J)||null; }
 /* 29/12/2026 : l'inhumation qui a suivi toute seule (Motif « suite=1 ») n'est pas un 2e changement : elle se lit, et se règle, avec celui de la cérémonie → sa ligne, ou null */
 function suiteDe(f,J){ if(!f||!/(^|;)suite=1(;|$)/.test(S(f.Motif))) return null; var q=Date.parse(f.Quand), loin=function(x){ return Math.abs(Date.parse(x.Quand)-q); };
  return (J||[]).filter(function(x){ var c=lire(x); return !!c&&c.type==="Cérémonie"&&cle(x.Title)===cle(f.Title)&&loin(x)<3e5; }).sort(function(a,b){ return loin(a)-loin(b); })[0]||null; }
 function regler(f){ var c=lire(f); return {nom:S(f.Title),dossierId:+f.DossierID||0,etape:"HEURE",etat:"Fait",libelle:REGLE,motif:"type="+c.type+";mod="+f.Quand}; }
 /* qui a encore l'ancienne heure, d'après le Journal du défunt : à dire AVANT de fermer. Un appel que personne n'a noté reste inconnu. */
 function aPrevenir(f,J){ var c=lire(f), q=Date.parse(f.Quand), R=[]; if(!c) return R;
  var der=function(ok){ return (J||[]).filter(function(x){ return !/annul/i.test(S(x.Etat)+S(x.Libelle))&&ok(x); }).map(function(x){ return Date.parse(x.Quand)||0; }).sort(function(a,b){ return a-b; }).pop()||0; }, vieux=function(ok){ var d=der(ok); return d>0&&d<q; };
  var jl=function(v){ var x=dt(v); return x?x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate()):"-"; };
  if(c.type==="Crémation"&&!/(^|;)page=demain-bon(;|$)/.test(S(f.Motif))&&vieux(function(x){ return x.Etape==="N2"; })) R.push("crématorium");
  if(c.type==="Inhumation"&&vieux(function(x){ return x.Etape==="N4"||/marbrier pr[ée]venu/i.test(S(x.Libelle)); })) R.push("marbrier");
  if(c.type==="Mise en bière"&&vieux(function(x){ return /^Obs[èe]ques : scell[ée]s pr[ée]vus/i.test(S(x.Libelle)); })) R.push("scellés");
  if(c.type==="Inhumation"&&vieux(function(x){ return /^E1[012]$/.test(S(x.Etape))||x.Etape==="MAI"&&/(^|;)\s*(dem|fait)=/.test(S(x.Motif)); })) R.push("mairie");
  if(vieux(function(x){ var m=/(?:^|;)jour=(\d{4}-\d\d-\d\d)/.exec(S(x.Motif)); return x.Etape==="PORT"&&!!m&&(m[1]===jl(c.avant)||m[1]===jl(c.apres)); })) R.push("porteurs");
  return R; }
 /* lignes du Journal d'UN défunt → le changement d'heure fait après la dernière fiche de mission imprimée, pour une mission à venir ; sinon null */
 function aRefaire(J,maintenant){ var now=maintenant||new Date(), fm=null, ch=null, j=new Date(now); j.setHours(0,0,0,0);
  (J||[]).forEach(function(f){ var q=Date.parse(f.Quand); if(isNaN(q)) return;
   if(f.Etape==="FM"){ if(!fm||q>fm) fm=q; return; }
   var c=!suiteDe(f,J)&&lire(f), a=c&&dt(c.apres); if(a&&(a.getHours()||a.getMinutes()?a>now:a>=j)&&!reglee(f,J)&&(!ch||q>Date.parse(ch.quand))) ch=c; });
  if(!fm||!ch||Date.parse(ch.quand)<=fm) return null;
  return ch; }   /* 29/12/2026 : à venir = l'heure n'est pas passée, plus « le jour d'aujourd'hui » : une mise en bière de 9 h ne demandait qu'à minuit de se taire */

 /* ---------- 29/12/2026 : L'INHUMATION SUIT LA CÉRÉMONIE ----------
    Vu au contrôle de toute l'appli (l'agence : « quand on modifie l'un, il faut que ça modifie l'autre ») : une cérémonie passée de 10 h à 11 h 30, ou au lundi, laissait
    l'inhumation à 11 h le samedi, au Planning, dans la fiche et dans le récap de la famille.
    LA règle, la même sur les 4 écrans qui déplacent une cérémonie (page du défunt, Info de dossier, Planning, fiche de mission) :
      « à la suite » (règle du 16/12) = le même jour, une heure après le début de la cérémonie : elle suit toute seule, et l'écran le dit ;
      une autre heure a été choisie : JAMAIS écrasée. Les deux heures sont montrées, une personne touche la bonne ; « Garder » est noté et ne se redemande pas.
    suite(cer, inh) → l'inhumation est « à la suite » de cette cérémonie-là
    inhumation({avant, apres, inh}) → null (elle ne bouge pas) ou {vers: Date, seule: vrai = elle suit sans rien demander}
    demander({nom, cer, inh, vers}) → "vers", "garder" ou "" (fenêtre fermée : rien n'est décidé)
    poserInh(o), garderInh(o) → le choix écrit partout (Planning, Info de dossier, Journal) ; rend {dit, defaire} : la phrase à montrer et le retour en arrière
      o = {nom, dosId, ligne: {id, fields} ou null, info: {id, fields} ou null, cer, inh, vers, jeton, G, page, poser(id, champs), poserInfo(champs, id)}
      poser et poserInfo : l'écriture de la page, si elle a la sienne (elle rend false : « pas chez moi », et c'est écrit ici)
    suivre(o, {lignes, info, dosId}) → la règle entière, pour une page qui écrit elle-même l'étape (o.type, la cérémonie si rien n'est dit) ; o.sansQuestion : on ne demande pas, l'accueil le fera
    croisee({cer, inh, J}) → l'accueil : une inhumation restée à l'heure de l'ANCIENNE cérémonie, {vers} ou null */
 var MC=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
 var avecH=function(d){ return !!(d.getHours()||d.getMinutes()); }, memeJ=function(a,b){ return a.toDateString()===b.toDateString(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var leJ=function(d){ return JC[d.getDay()]+" "+(d.getDate()===1?"1er":d.getDate())+" "+MC[d.getMonth()]; };
 function aLaSuite(cer){ var c=dt(cer||""); return c&&new Date(+c+(avecH(c)?36e5:0)); }
 function suite(cer,inh){ var c=dt(cer||""), i=dt(inh||""); return !!c&&!!i&&memeJ(c,i)&&(!avecH(i)||avecH(c)&&memeMinute(aLaSuite(c),i)); }
 function inhumation(o){ var a=dt(o.avant||""), c=dt(o.apres||""), i=dt(o.inh||""), v=c&&aLaSuite(c); if(!c||!i||memeMinute(v,i)) return null;
  if(a&&suite(a,i)||!avecH(i)&&memeJ(c,i)) return {vers:v,seule:true};
  if(i>=c&&(!a||!memeJ(a,i)||!avecH(a)&&memeJ(a,c))) return null;   /* un autre jour, choisi, toujours après ; ou la cérémonie reçoit sa première heure : rien à voir avec ce changement */
  var n=new Date(c); n.setHours(i.getHours(),i.getMinutes(),0,0);   /* la cérémonie change de jour : l'heure choisie d'abord, si elle tient encore */
  return {vers:a&&!memeJ(a,c)&&avecH(i)&&n-c>=18e5?n:v,seule:false}; }

 function styleQ(){ if(document.getElementById("pfSuiteCss")) return; var s=document.createElement("style"); s.id="pfSuiteCss";
  s.textContent="#pfSuite{position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.36);display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif}"
  +"#pfSuite .c{background:#fff;color:#1d1d1f;border-radius:24px;padding:26px;width:100%;max-width:460px;box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.25)}"
  +"#pfSuite small{display:block;font-size:17px;color:#6e6e73}#pfSuite h3{font-size:26px;line-height:1.2;margin:2px 0 10px;color:#1d1d1f}#pfSuite p{font-size:18px;line-height:1.45;margin:0}#pfSuite p b{white-space:nowrap}"
  +"#pfSuite .p{display:grid;gap:10px;margin-top:22px}#pfSuite .p button{font:inherit;font-size:18px;font-weight:650;min-height:56px;padding:8px 14px;border:0;border-radius:14px;cursor:pointer;width:100%;background:#f0f0f3;color:#1d1d1f}#pfSuite .p .oui{background:#0071e3;color:#fff}"
  +"#pfSuite button:focus{outline:none}#pfSuite button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}"
  +"@media(max-width:560px){#pfSuite{align-items:flex-end;padding:0}#pfSuite .c{border-radius:24px 24px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom))}}";
  document.head.appendChild(s); }
 var MOTS={fam:{q:"Et la famille ?",a:"Mise en bière",b:"Famille",s:"30 min après"},trf:{q:"Et le transfert ?",a:"Crémation",b:"Sur place avant"},dep:{q:"Et le départ ?",a:"Crémation",b:"Départ"},sor:{q:"Et le transfert ?",a:"Mise en bière",b:"Transfert",s:"même écart"}};
 /* les deux heures, une seule question. En bleu, la plus sûre : celle qui suit si l'autre tombe avant la cérémonie, sinon celle qui a été choisie */
 function demander(o){ if(document.getElementById("pfSuite")) return Promise.resolve("");   /* deux touchers de suite : une seule fenêtre */
  var M=o.mots||{q:"Et l'inhumation ?",a:"Cérémonie",b:"Inhumation"};   /* mots : la même question pour la famille après la mise en bière, et pour le transfert avant la crémation (tard : il ne tient plus) */
  styleQ(); var c=dt(o.cer), i=dt(o.inh), v=dt(o.vers), jours=!(memeJ(c,i)&&memeJ(c,v)), tot=o.tard===undefined?i<c:o.tard, bleuV=o.bleu===undefined?tot:o.bleu, avant=document.activeElement;
  var dit=function(x){ return jours?leJ(x)+(avecH(x)?" à "+hTxt(x):""):hTxt(x); };
  var bV='<button type="button" data-r="vers"'+(bleuV?' class="oui"':'')+'>'+esc(dit(v).replace(/^./,function(x){ return x.toUpperCase(); }))+(M.s?", "+M.s:!o.mots&&suite(c,v)?", à la suite":"")+'</button>', bG='<button type="button" data-r="garder"'+(bleuV?'':' class="oui"')+'>Garder '+esc(dit(i))+'</button>';
  var b=document.createElement("div"); b.id="pfSuite"; b.className="no-pf no-garde"; b.setAttribute("role","dialog"); b.setAttribute("aria-modal","true"); b.setAttribute("aria-labelledby","pfSuiteH");
  b.innerHTML='<div class="c"><small>'+esc(S(o.nom).replace(/^SUPPRIMER TEST\s+/i,""))+'</small><h3 id="pfSuiteH">'+esc(M.q)+'</h3><p>'+M.a+' : <b>'+esc(dit(c))+'</b><br>'+M.b+' : <b>'+esc(dit(i))+'</b>'+(tot?o.tard===undefined?", donc avant":", donc trop tard":"")+(o.note?'<br>'+esc(o.note):"")+'</p><div class="p">'+(bleuV?bV+bG:bG+bV)+'</div></div>';
  document.body.appendChild(b); b.querySelector(".oui").focus({preventScroll:true});
  return new Promise(function(ok){ var fin=function(r){ b.remove(); document.removeEventListener("keydown",clav,true); try{ if(avant&&avant.isConnected) avant.focus({preventScroll:true}); }catch(e){} ok(r); };
   function clav(e){ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); fin(""); } }
   document.addEventListener("keydown",clav,true); b.addEventListener("click",function(e){ var x=e.target.closest("[data-r]"); if(x) fin(x.dataset.r); }); }); }

 /* l'heure écrite dans l'Info de dossier : « 02/01/2027 » et « 11h30 » ; sans heure = le jour seulement */
 function deInfo(j,h){ var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(S(j)); return m?new Date(+m[3],+m[2]-1,+m[1],0,minutes(h)||0):null; }
 /* « à la suite » s'écrit en laissant l'heure vide (règle du 16/12), seulement si la fiche connaît la cérémonie ; sinon l'heure en toutes lettres */
 function dansInfo(o,v){ return {InhumLe:jj(v),InhumA:suite(o.cer,v)&&S((o.info&&o.info.fields||{}).Ceremonie)==="Oui"||!avecH(dt(v))?"":hh(v)}; }
 function ecrivain(o){ var mettre=async function(liste,id,ch){ if(demo()) return; var t=await o.jeton(["Sites.ReadWrite.All"]), r=await fetch(o.G+liste+"/items/"+id+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(ch)}); if(!r.ok) throw new Error("Microsoft "+r.status); };
  return {plan:async function(ch){ if(o.ligne&&(!o.poser||await o.poser(o.ligne.id,ch)===false)) await mettre("Planning",o.ligne.id,ch); },
   info:async function(ch){ if(o.info&&Object.keys(ch).length&&(!o.poserInfo||await o.poserInfo(ch,o.info.id)===false)) await mettre("InfoDossier",o.info.id,ch); },
   ecart:function(ch){ var f=o.info&&o.info.fields||{}, R={n:{},a:{}}; if(o.info) Object.keys(ch).forEach(function(k){ if(S(f[k])!==ch[k]){ R.n[k]=ch[k]; R.a[k]=S(f[k]); } }); return R; },
   noter:async function(x){ if(!window.PFJOURNAL) return null; try{ var r=await PFJOURNAL.noter(Object.assign({nom:o.nom,dossierId:o.dosId||0},x),{jeton:o.jeton}); return r&&r.f||null; }catch(e){ console.warn("heure partout : Journal",e); return null; } },
   oublier:async function(f){ if(f&&f._id&&window.PFJOURNAL&&PFJOURNAL.changer) await PFJOURNAL.changer(f._id,{Etat:"Annulé",Libelle:S(f.Libelle)+" (annulé)"},{jeton:o.jeton}); }}; }
 var dite=function(v,cer){ var x=dt(v), h=avecH(x); return [(!h||!memeJ(x,dt(cer)))&&leJ(x),h&&hTxt(x)].filter(Boolean).join(" à ")+(suite(cer,x)?", à la suite":""); };
 async function poserInh(o){ var E=ecrivain(o), v=dt(o.vers), i=dt(o.inh||""), X=E.ecart(dansInfo(o,v)), f=null, rate=false;
  if(!o.ligne&&!Object.keys(X.n).length) return null;   /* pas de ligne au Planning et la fiche dit déjà « à la suite » : rien à écrire */
  await E.plan({Quand:v.toISOString()}); try{ await E.info(X.n); }catch(e){ if(!o.ligne) throw e; console.warn("heure partout : Info de dossier",e); rate=true; }   /* le Planning est écrit : ce qui manque se dit */
  if(i&&avecH(i)){ var c={type:"Inhumation",avant:i.toISOString(),apres:v.toISOString()}; f=await E.noter({etape:"N0",etat:"Info",libelle:LIB+" : "+txt(c),motif:motif(c)+";suite=1"+(o.page?";page="+o.page:"")}); }   /* sans heure avant : personne ne l'avait, ce n'est pas un changement */
  return {id:o.ligne?o.ligne.id:0,avant:i?i.toISOString():"",apres:v.toISOString(),f:f,dit:rate?"⚠️ inhumation : "+dite(v,o.cer)+" au Planning, pas dans l'Info de dossier":"inhumation aussi : "+dite(v,o.cer),defaire:async function(){ if(i) await E.plan({Quand:i.toISOString()}); await E.info(X.a); await E.oublier(f); }}; }
 var GARDE="Inhumation gardée";
 async function garderInh(o){ var E=ecrivain(o), i=dt(o.inh), X=E.ecart(dansInfo(o,i)); await E.info(X.n);   /* la fiche dit la même heure que le Planning */
  var f=await E.noter({etape:"HEURE",etat:"Fait",libelle:GARDE+" : "+jTxt(i)+" "+hTxt(i),motif:"garde=Inhumation;cer="+dt(o.cer).toISOString()+";inh="+i.toISOString()});
  return {garde:true,f:f,dit:"inhumation gardée : "+dite(i,o.cer),defaire:async function(){ await E.info(X.a); await E.oublier(f); }}; }
 /* la cérémonie vient de changer : l'inhumation suit, ou se demande. s = {lignes: celles de ce défunt au Planning (ou la fonction qui les lit), info, dosId} ; ne lance jamais d'erreur : {ko} se dit à l'écran */
 async function suivreInh(o,s){ try{ if(typeof s.lignes==="function") s.lignes=await s.lignes(); var loin=function(x){ return Math.abs(dt(x.fields.Quand)-dt(o.avant||o.apres)); }, f=s.info&&s.info.fields||{};
   var l=(s.lignes||[]).filter(function(x){ var y=x.fields||{}; return y.TypeInter==="Inhumation"&&dt(y.Quand||"")&&!/^(Annulé|Fait)$/.test(S(y.Statut)); }).sort(function(a,b){ return loin(a)-loin(b); })[0]||null;
   var inh=l?l.fields.Quand:/^inhum/i.test(S(f.Obseques))?deInfo(f.InhumLe,f.InhumA):null, x=inh&&inhumation({avant:o.avant,apres:o.apres,inh:inh}); if(!x) return null;
   var q={nom:o.nom,dosId:s.dosId||0,ligne:l,info:s.info||null,cer:o.apres,inh:inh,vers:x.vers,jeton:o.jeton,G:o.G,page:o.page,poser:o.poser,poserInfo:o.poserInfo};
   if(!x.seule){ if(o.sansQuestion) return {attente:true,dit:""}; var r=await demander(q); if(!r) return {attente:true,dit:"inhumation pas changée : "+dite(inh,o.apres)}; if(r==="garder") return await garderInh(q); }
   return await poserInh(q); }
  catch(e){ console.warn("heure partout : inhumation",e); return {ko:true,dit:"⚠️ inhumation pas changée, à vérifier"}; } }
 function gardee(J,c,i){ return (J||[]).some(function(x){ var m=S(x.Motif), a=/(?:^|;)cer=([^;]*)/.exec(m), b=/(?:^|;)inh=([^;]*)/.exec(m); return x.Etape==="HEURE"&&!/annul/i.test(S(x.Etat))&&/(^|;)garde=Inhumation(;|$)/.test(m)&&!!a&&!!b&&memeMinute(a[1],c)&&memeMinute(b[1],i); }); }
 function croisee(o){ var c=dt(o.cer||""), i=dt(o.inh||""); if(!c||!i||c<(o.maintenant||new Date())||!avecH(c)||!avecH(i)||suite(c,i)||gardee(o.J,c,i)) return null;
  if(i<c) return {vers:aLaSuite(c)};
  /* après la cérémonie, mais encore une heure après l'ANCIENNE, et personne n'a touché à l'inhumation depuis. Un autre jour choisi exprès n'est jamais signalé */
  var L=(o.J||[]).map(lire).filter(Boolean), ch=L.filter(function(x){ return x.type==="Cérémonie"&&x.avant&&avecH(dt(x.avant))&&suite(x.avant,i); }).sort(function(a,b){ return Date.parse(b.quand)-Date.parse(a.quand); })[0];
  return ch&&!L.some(function(x){ return x.type==="Inhumation"&&memeMinute(x.apres,i)&&Date.parse(x.quand)>=Date.parse(ch.quand); })?{vers:aLaSuite(c)}:null; }

 /* ---------- 29/12/2026 : LA FAMILLE SUIT LA MISE EN BIÈRE ----------
    La présentation est prévue 30 minutes après la mise en bière (règle du 21/12). La mise en bière passée de 14 h à 16 h laissait la famille à 14 h 30, dans le récap qu'elle reçoit.
    Même règle que l'inhumation : 30 minutes après (ou à la même heure), elle suit toute seule, dans l'Info de dossier et sur la ligne du Planning ; une autre heure tapée reste,
    et la question ne se pose que si la famille arriverait AVANT la mise en bière.
    famille({avant, apres, fam}) → null ou {vers: Date, seule} ; suivreFam(o, {lignes, info}) → comme suivre() */
 function famille(o){ var a=dt(o.avant||""), c=dt(o.apres||""), m=minutes(o.fam), n=function(d){ return d.getHours()*60+d.getMinutes(); }; if(!c||!avecH(c)||m===null) return null;
  var e=a&&avecH(a)?m-n(a):-1, seule=e===30||e===0, v=new Date(+c+(seule?e:30)*6e4); if(!memeJ(c,v)||m===n(v)) return null;
  return seule||m<n(c)?{vers:v,seule:seule}:null; }
 var famRem=function(r,h){ return String(r||"").replace(/famille présente(?: à [^·]*[^·\s])?/,"famille présente à "+h); };   /* la remarque de la mise en bière au Planning (et l'agenda) dit la même heure */
 async function suivreFam(o,s){ try{ var f=s.info&&s.info.fields||{}, x=S(f.PresenceFamille)==="Oui"&&famille({avant:o.avant,apres:o.apres,fam:f.FamilleArrive}); if(!x) return null;
   var c=dt(o.apres), h=new Date(c), av=S(f.FamilleArrive), rate=false; h.setHours(0,minutes(av),0,0);
   if(!x.seule){ if(o.sansQuestion) return {attente:true,dit:"famille à vérifier : "+hTxt(h)}; var r=await demander({nom:o.nom,cer:c,inh:h,vers:x.vers,mots:MOTS.fam});
    if(r!=="vers") return {attente:!r,garde:!!r,dit:"famille "+(r?"gardée":"pas changée")+" : "+hTxt(h)}; }
   if(typeof s.lignes==="function") s.lignes=await s.lignes(); var loin=function(y){ return Math.abs(dt(y.fields.Quand)-c); };
   var l=(s.lignes||[]).filter(function(y){ var z=y.fields||{}; return z.TypeInter==="Mise en bière"&&dt(z.Quand||"")&&!/^(Annulé|Fait)$/.test(S(z.Statut)); }).sort(function(a,b){ return loin(a)-loin(b); })[0]||null;
   var rem=String(l&&l.fields.Remarques||""), nr=famRem(rem,hh(x.vers)), E=ecrivain({ligne:l,info:s.info,poser:o.poser,poserInfo:o.poserInfo,jeton:o.jeton,G:o.G});
   var plan=async function(t){ if(nr!==rem) await E.plan({Quand:c.toISOString(),Remarques:t}); };
   await E.info({FamilleArrive:hh(x.vers)}); try{ await plan(nr); }catch(e){ console.warn("heure partout : remarque du Planning",e); rate=true; }   /* la fiche et le récap sont justes : la remarque se corrige à la prochaine Info de dossier */
   return {avant:h.toISOString(),apres:x.vers.toISOString(),dit:"famille aussi : "+hTxt(x.vers),defaire:async function(){ await E.info({FamilleArrive:av}); if(!rate) await plan(rem); }}; }
  catch(e){ console.warn("heure partout : famille",e); return {ko:true,dit:"⚠️ famille pas changée, à vérifier"}; } }

 /* ---------- 29/12/2026 : LE TRANSFERT SUIT LA CRÉMATION ---------- la règle et ses mots : PFCREMA.suit (lib/crema-trajet.js). Ici : la question s'il en faut une, et l'écriture
    dans l'Info de dossier (Notes, lues par la fiche de transfert et le bon de Saint-Avold), sur la crémation du Planning et, pour un départ un autre jour, sur sa ligne « Transfert ». */
 async function suivreTrf(o,s){ try{ if(!window.PFCREMA||!PFCREMA.suit) return null; if(typeof s.lignes==="function") s.lignes=await s.lignes();
   var f=s.info&&s.info.fields||{}, c=dt(o.apres), vif=(s.lignes||[]).filter(function(y){ var z=y.fields||{}; return dt(z.Quand||"")&&!/^(Annulé|Fait)$/.test(S(z.Statut)); }), loin=function(y){ return Math.abs(dt(y.fields.Quand)-c); };
   var l=vif.filter(function(y){ return y.fields.TypeInter==="Crémation"; }).sort(function(a,b){ return loin(a)-loin(b); })[0]||null, rem=String(l&&l.fields.Remarques||""), notes=String(f.Notes||"").replace(/\r/g,"");
   var x=PFCREMA.suit({avant:o.avant,apres:c,notes:notes,rem:rem,sar:PFCREMA.estSarre(S(f.Crema)||l&&l.fields.Lieu),plan:vif.map(function(y){ return Object.assign({_y:y},y.fields); })}); if(!x) return null;
   var nom=x.dep?"départ":"transfert", dit=function(d){ var j=x.h&&memeJ(d,c)&&memeJ(x.de,c)?"":leJ(d), h=x.h?(x.dep?"":"sur place avant ")+hTxt(d):""; return j+(j&&h?x.dep?" à ":", ":"")+h; }, garde={garde:true,dit:nom+" gardé : "+dit(x.de)}; if(x.garde) return garde;
   if(!x.seule){ if(o.sansQuestion) return {attente:true,dit:nom+" à vérifier : "+dit(x.de)}; var r=await demander({nom:o.nom,cer:c,inh:x.de,vers:x.vers,tard:!!x.tard,mots:MOTS[x.dep?"dep":"trf"]}); if(r!=="vers") return r?garde:{attente:true,dit:nom+" pas changé : "+dit(x.de)}; }
   var E=ecrivain({ligne:l,info:s.info,poser:o.poser,poserInfo:o.poserInfo,jeton:o.jeton,G:o.G}), T=x.ligne&&x.ligne._y&&ecrivain({ligne:x.ligne._y,poser:o.poser,jeton:o.jeton,G:o.G}), nn=notes!==x.notes, nr=S(rem)!==x.rem, rate=false;
   if(T) await T.plan({Quand:x.vers.toISOString()}); if(nn) await E.info({Notes:x.notes});
   if(nr) try{ await E.plan({Quand:c.toISOString(),Remarques:x.rem}); }catch(e){ console.warn("heure partout : remarque du Planning",e); rate=true; }   /* la fiche et le bon sont justes : la remarque se corrige à la prochaine Info de dossier */
   return {avant:x.de.toISOString(),apres:x.vers.toISOString(),dit:nom+" aussi : "+dit(x.vers),defaire:async function(){ if(T) await T.plan({Quand:x.de.toISOString()}); if(nn) await E.info({Notes:f.Notes||""}); if(nr&&!rate) await E.plan({Quand:c.toISOString(),Remarques:rem}); }}; }
  catch(e){ console.warn("heure partout : transfert",e); return {ko:true,dit:"⚠️ transfert pas changé, à vérifier"}; } }

 /* ---------- 29/12/2026 : LE TRANSFERT AVANT MISE EN BIÈRE SUIT LA MISE EN BIÈRE ---------- (l'agence : « quand on modifie l'un, que l'autre suive »)
    Le transfert est une ligne « Sortie de corps » du Planning. Une voiture et des porteurs y sont : il ne bouge JAMAIS seul, la question se pose à chaque fois.
    Proposé : le même écart qu'avant avec la mise en bière. « Fait » ou déjà passé : on n'en parle pas. Porteurs déjà notés : c'est dit, et « Garder » est en bleu tant qu'il tient encore.
    amener({avant, apres, sor, maintenant}) → null ou {vers: Date ou null (à fixer à la main : même écart impossible), tard: il ne tient plus} */
 function amener(o){ var a=dt(o.avant||""), c=dt(o.apres||""), s=dt(o.sor||""), now=o.maintenant||new Date(); if(!a||!c||!s) return null;
  var J=function(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()); }, n=function(d){ return d.getHours()*60+d.getMinutes(); }, h=avecH(a)&&avecH(c)&&avecH(s);
  if(avecH(s)?s<=now:J(s)<J(now)) return null; if(h?s>=a:J(s)>J(a)) return null;   /* déjà parti, ou noté après l'ancienne mise en bière : aucun écart à garder */
  var v=new Date(s.getFullYear(),s.getMonth(),s.getDate()+Math.round((J(c)-J(a))/864e5),s.getHours(),s.getMinutes()+(h?n(c)-n(a):0)), tard=avecH(s)&&avecH(c)?s>=c:J(s)>J(c); if(+v===+s) return tard?{vers:null,tard:true}:null;
  if((avecH(v)?v<=now:J(v)<J(now))||avecH(v)&&v.getHours()<6||avecH(v)&&avecH(c)&&v>=c) return tard?{vers:null,tard:true}:null;   /* une heure passée ou en pleine nuit ne se propose pas */
  return {vers:v,tard:tard}; }
 function ligneSor(L){ return (L||[]).filter(function(y){ var z=y.fields||{}; return z.TypeInter==="Sortie de corps"&&dt(z.Quand||"")&&!/^(Annulé|Fait)$/.test(S(z.Statut)); }).sort(function(a,b){ return dt(b.fields.Quand)-dt(a.fields.Quand); })[0]||null; }
 /* la question à poser, la même sur tous les écrans → les réglages de demander() */
 function questionSor(nom,c,l,x){ var por=S(l.fields.PorteursNoms); return {nom:nom,cer:c,inh:l.fields.Quand,vers:x.vers,tard:!!x.tard,bleu:x.tard||!por,note:por?"Porteurs déjà prévus.":"",mots:MOTS.sor}; }
 function noteSor(de,vers){ return {etape:"HEURE",etat:"Info",libelle:txt({type:"transfert avant mise en bière",avant:de,apres:vers}).replace(/^t/,"T"),motif:"suit=Mise en bière;avant="+dt(de).toISOString()+";apres="+dt(vers).toISOString()}; }
 var ditS=function(v,c){ return dite(v,c).replace(/, à la suite$/,""); };   /* « à la suite » ne se dit que de l'inhumation */
 async function suivreSor(o,s){ try{ if(typeof s.lignes==="function") s.lignes=await s.lignes(); var l=ligneSor(s.lignes), x=l&&amener({avant:o.avant,apres:o.apres,sor:l.fields.Quand,maintenant:o.maintenant}); if(!x) return null;
   var de=l.fields.Quand, q=questionSor(o.nom,o.apres,l,x), nom="transfert avant mise en bière"; if(!x.vers||o.sansQuestion) return {attente:true,dit:nom+" à vérifier : "+ditS(de,o.apres)};
   var r=await demander(q); if(r!=="vers") return {attente:!r,garde:!!r,dit:nom+(r?" gardé : ":" pas changé : ")+ditS(de,o.apres)};
   var E=ecrivain({nom:o.nom,dosId:s.dosId,ligne:l,poser:o.poser,jeton:o.jeton,G:o.G}); await E.plan({Quand:x.vers.toISOString()}); var f=await E.noter(noteSor(de,x.vers));
   return {id:l.id,avant:dt(de).toISOString(),apres:x.vers.toISOString(),f:f,dit:nom+" aussi : "+ditS(x.vers,o.apres)+(q.note?", porteurs à prévenir":""),defaire:async function(){ await E.plan({Quand:dt(de).toISOString()}); await E.oublier(f); }}; }
  catch(e){ console.warn("heure partout : transfert avant mise en bière",e); return {ko:true,dit:"⚠️ transfert avant mise en bière pas changé, à vérifier"}; } }
 /* la mise en bière emmène la famille ET le transfert : une seule phrase, un seul « Annuler » */
 async function suivreMeb(o,s){ var L=[await suivreFam(o,s),await suivreSor(o,s)].filter(Boolean).sort(function(a,b){ return !!(b.ko||b.attente)-!!(a.ko||a.attente); }), D=L.filter(function(x){ return x.defaire; }); if(L.length<2) return L[0]||null;
  return {ko:L.some(function(x){ return x.ko; }),attente:L.some(function(x){ return x.attente; }),garde:L.every(function(x){ return x.garde; }),dit:L.map(function(x){ return x.dit; }).join(" · "),
   defaire:D.length?async function(){ for(var i=D.length-1;i>=0;i--) await D[i].defaire(); }:undefined}; }
 var SUIT={"Cérémonie":suivreInh,"Mise en bière":suivreMeb,"Crémation":suivreTrf};
 async function suivre(o,s){ var f=SUIT[o.type||"Cérémonie"]; return f?f(o,s):null; }

 async function toutLire(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) throw new Error("lecture "+r.status); var j=await r.json(); (j.value||[]).forEach(function(x){ L.push(x); }); u=j["@odata.nextLink"]; } return L; }
 function demo(){ try{ return /[?&]demo/.test(location.search)||sessionStorage.getItem("pfb_demo")==="1"; }catch(e){ return /[?&]demo/.test(location.search); } }

 /* Une heure posée ou changée au Planning → l'Info de dossier du défunt + le Journal.
    o = {nom, type, avant (ISO ou "" pour une nouvelle mission), apres (ISO), jeton: async (portées) => jeton, G (…/lists/),
         seulementSiVide (nouvelle mission : on ne remplit l'Info que si la case est vide), lieu ("" = pas changé), page,
         poser(id, champs), poserInfo(champs) : l'écriture de la page pour l'inhumation qui suit, exemples : {lignes, info} en ?demo}
    Ne lance jamais d'erreur : le Planning est déjà enregistré. → {info:bool, journal:bool, erreur?, f: la ligne du Journal (24/12 : « Annuler » la défait aussi),
      inh: ce qui a suivi (29/12) : l'inhumation après la cérémonie, la famille après la mise en bière, dit: la phrase à montrer sous la confirmation, ou ""} */
 /* « 7 h 20 » et « jeu. 7 janv. » ne se coupent jamais en fin de ligne (téléphone) */
 function colle(t){ return t.replace(/((?:lun|mar|mer|jeu|ven|sam|dim)\.) (?=\d)/g,"$1\u00a0").replace(/(\d) (?=h\b|janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)/g,"$1\u00a0").replace(/(\u00a0h) (?=\d\d)/g,"$1\u00a0"); }
 async function apresPlanning(o){ var R={info:false,journal:false}; var c=CH[o.type]; if(!c||!dt(o.apres)) return R;
  var change=!!o.avant&&!memeMinute(o.avant,o.apres);
  var lieu=LIEU[o.type]&&S(o.lieu);
  if(!change&&!o.seulementSiVide&&!lieu) return R;
  var suit=change&&SUIT[o.type], fini=function(){ R.dit=colle([R.inh&&R.inh.dit,R.erreur&&"⚠️ pas repris dans l'Info de dossier"].filter(Boolean).join(" · ")); return R; };
  if(demo()){ if(suit&&o.exemples) R.inh=await suit(o,o.exemples); return fini(); }
  var dosId=0, INF=null;
  try{ var t=await o.jeton(["Sites.ReadWrite.All"]);
   var sel=["Title","DossierID",c[0],c[1]].concat(lieu?[LIEU[o.type]]:[]).concat(o.type==="Inhumation"?["CeremonieLe","CeremonieA"]:suit===suivreMeb?["PresenceFamille","FamilleArrive"]:suit===suivreTrf?["Notes","Crema"]:suit?["Ceremonie","Obseques","InhumLe","InhumA"]:[]).join(",");
   var L=(await toutLire(o.G+"InfoDossier/items?$expand=fields($select="+sel+")&$top=999",t)).filter(function(v){ return cle(v.fields&&v.fields.Title)===cle(o.nom); }).sort(function(a,b){ return b.id-a.id; });
   var it=L[0]; INF=it||null;
   if(it){ var f=it.fields||{}, nd=jj(o.apres), nh=avecH(dt(o.apres))?hh(o.apres):"", ad=S(f[c[0]]), ah=S(f[c[1]]); dosId=+f.DossierID||0;
    var pareil=ad===nd&&minutes(ah)===minutes(nh);
    /* inhumation « à la suite » de la cérémonie (heure vide dans l'Info, cérémonie + 1 h au Planning) : rien à changer */
    if(!pareil&&o.type==="Inhumation"&&!ah&&ad===nd&&S(f.CeremonieLe)===nd&&minutes(f.CeremonieA)!==null&&minutes(f.CeremonieA)+60===minutes(nh)) pareil=true;
    var vide=!ad;
    var ch={}; if(!pareil&&(change||o.seulementSiVide&&vide)){ ch[c[0]]=nd; ch[c[1]]=nh; }
    if(lieu&&S(f[LIEU[o.type]])!==lieu) ch[LIEU[o.type]]=lieu;
    if(Object.keys(ch).length){
     var r=await fetch(o.G+"InfoDossier/items/"+it.id+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(ch)});
     if(!r.ok) throw new Error("Info de dossier "+r.status); R.info=true;
     /* 26/12 : un lieu changé laisse aussi une trace, pour prévenir ceux qui ont l'ancien (lib/correction.js) */
     if(lieu&&ch[LIEU[o.type]]&&window.PFCORR) await PFCORR.tracer({nom:o.nom,dossierId:dosId},[{champ:PFCORR.COL[LIEU[o.type]],avant:f[LIEU[o.type]],apres:lieu}],{jeton:o.jeton}); } }
  }catch(e){ console.warn("heure partout : Info de dossier",e); R.erreur=String(e&&e.message||e); }
  if(change&&window.PFJOURNAL){ var x={type:o.type,avant:o.avant,apres:o.apres};
   try{ var rj=await PFJOURNAL.noter({nom:o.nom,dossierId:dosId,etape:"N0",etat:"Info",libelle:LIB+" : "+txt(x),motif:motif(x)+(o.page?";page="+o.page:"")},{jeton:o.jeton}); R.journal=!!(rj&&rj.ok); R.attente=!!(rj&&rj.attente); R.f=rj&&rj.f||null; }   // 21/12 lot béton : gardée sur le poste ≠ écrite
   catch(e){ console.warn("heure partout : Journal",e); } }
  if(suit) R.inh=await suit(o,{info:INF,dosId:dosId,lignes:async function(){ var T0=/SUPPRIMER/i, ess=T0.test(o.nom)||/[?&]test\b/.test(location.search);   /* le défunt inventé des essais et le vrai ne se mélangent jamais */
   return (await toutLire(o.G+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,Lieu,Statut,Remarques,PorteursNoms)&$top=999",await o.jeton(["Sites.ReadWrite.All"]))).filter(function(v){ var n=v.fields&&v.fields.Title; return cle(n)===cle(o.nom)&&T0.test(S(n))===ess; }); }});
  return fini(); }

 window.PFHEURE={LIB:LIB,CH:CH,LIEU:LIEU,cle:cle,jj:jj,hh:hh,minutes:minutes,memeMinute:memeMinute,txt:txt,motif:motif,lire:lire,reglee:reglee,regler:regler,aPrevenir:aPrevenir,aRefaire:aRefaire,apresPlanning:apresPlanning,famRem:famRem,
  suite:suite,suiteDe:suiteDe,dite:dite,inhumation:inhumation,demander:demander,suivre:suivre,poserInh:poserInh,garderInh:garderInh,croisee:croisee,famille:famille,amener:amener,ligneSor:ligneSor,questionSor:questionSor,noteSor:noteSor,ditS:ditS,suivreSor:suivreSor,MOTS:MOTS};
})();
