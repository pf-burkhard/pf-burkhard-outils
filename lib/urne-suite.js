/* 23/12/2026 (l'agence : « 24 heures après, on appelle les gens… on prend un rendez-vous, on confirme par mail, ça se met direct au planning et ça
   nous fait une fiche de mission » ; « qu'on puisse faire des retours en arrière plus facilement si on se trompe ») :
   LE panneau d'une urne. La liste « À faire aujourd'hui » ne change pas ; « Appeler » ouvre ce panneau à sa place, une seule action à la fois.
     Pas jointe → petit mail, 2e appel dans 7 jours, 2 au plus · Elle réfléchit → mail · Rendez-vous → mail, PUIS Planning, PUIS fiche prête.
   « ↩ Annuler : … » reste là tant que le parcours n'est pas fini, sur tous les postes : chaque geste note au Journal ce qu'il a changé
   (Motif « geste=<n°>;sur=<geste> », Preuve « p=<ligne du Planning>;x=<cases du tableau avant>après> ») ; annuler remet le tableau et le Planning comme
   avant et ajoute « annule=<n°> » : la trace reste, plus rien ne la compte (PFMAILSFAM.vivantes). Un mail parti ne se rattrape pas : on le dit.
   Rien n'est écrit au Planning tant que la famille n'a pas été confirmée (mail, lettre ou téléphone). Le délai : PFMAILSFAM.appelUrne, seul.
   PFURNE.ouvrir(l, {demo, test, jeton, qui, apres, aussi:[…], vue:"appel"|"rdv"|"undo" (écran de départ), api et depart (exemples de Suivis)}) ;
   Suivis, une famille à la fois (23/12, « Les 4 boîtes ») : direct:true = la carte de la famille est déjà à l'écran, on n'ouvre que le geste touché
   (vue "rdv", "injoignable", "reflechir", "fait", "urne", "sup", "undo"), au milieu, puis tout se referme ; apres(ce qui a été fait, "" = rien ; l'erreur, si une partie a manqué) ; part(geste) = l'écriture commence. PFURNE.etat(x), casier(a), toutes(a), coder / decoder : simples calculs, testables. */
(function(){
 "use strict";
 if(window.PFURNE) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var URN=["Inhumation d'urne","Columbarium","Dispersion","Scellement sur monument"];
 var TYPES=[["Inhumation d'urne","🪦","Tombe","Inhumation dans une sépulture"],["Columbarium","🏛️","Columbarium","Inhumation en columbarium"],["Dispersion","🌿","Dispersion","Dispersion"],["Scellement sur monument","🔩","Scellée sur le monument","Scellement sur monument"]];
 var MAX=2, ECART=7, KD="pfb_demo_urne_suite";
 var M=window.PFMAILSFAM, CF=window.PFCONFIRME, cle=M.cle, motif=M.motif;
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var z=function(n){ return String(n).padStart(2,"0"); }, iso=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); };
 var majus=function(t){ return S(t).replace(/^./,function(c){ return c.toUpperCase(); }); };
 var quandTxt=function(q){ q=new Date(q); var h=CF.heureTxt(q); return CF.jourTxt(q)+(h?" à "+h:""); };
 var minute=function(q){ return new Date(q).toISOString().slice(0,16); };

 /* ---------- ce qu'un geste a changé dans le tableau : « E1>2|D>46379 » ---------- */
 var COL={E:"étape",R:"urne reçue",O:"où est l'urne",D:"dernier appel",G:"destination",K:"clôturé le"}, DATES={R:1,D:1,K:1};
 var propre=function(v){ return S(v).replace(/[;=|>]/g," "); };
 function coder(avant,apres){ return Object.keys(COL).filter(function(k){ return COL[k] in apres&&propre(avant[COL[k]])!==propre(apres[COL[k]]); }).map(function(k){ return k+propre(avant[COL[k]])+">"+propre(apres[COL[k]]); }).join("|"); }
 function decoder(x){ return S(x).split("|").filter(Boolean).map(function(p){ var i=p.indexOf(">"), k=p.charAt(0), v=function(t){ return t===""?"":k==="E"||DATES[k]?(isNaN(+t)?t:+t):t; }; return {col:COL[k],avant:v(p.slice(1,i)),apres:v(p.slice(i+1))}; }); }

 /* ---------- où en est cette urne ---------- */
 /* x = {nom, jou:[champs du Journal], plan:[{id, fields}], ligne:{etape:0..3, ou, …}|null} */
 function etat(x){ var k=cle(x.nom), J=M.vivantes(x.jou).filter(function(f){ return cle(f.Title)===k; }).sort(function(a,b){ return Date.parse(a.Quand||0)-Date.parse(b.Quand||0); });
  var GS=J.filter(function(f){ return motif(f.Motif,"geste"); }), der=GS[GS.length-1]||null, sur=function(f){ return f?motif(f.Motif,"sur"):""; };
  var P=x.plan.filter(function(p){ return URN.indexOf(p.fields.TypeInter)>=0&&cle(p.fields.Title)===k&&p.fields.Statut!=="Annulé"; }).sort(function(a,b){ return (a.fields.Statut==="Fait")-(b.fields.Statut==="Fait")||Date.parse(a.fields.Quand||0)-Date.parse(b.fields.Quand||0); });
  var l=x.ligne, pl=P[0]||null, A=J.filter(function(f){ return /^(rdv|reflechir|injoignable)$/.test(sur(f)); }), a=A[A.length-1];
  var o={plan:pl,dernier:der,essais:J.filter(function(f){ return motif(f.Motif,"urne")==="essai"; }).length,rentree:!!l&&(l.etape>0||/agence/i.test(S(l.ou)))||GS.some(function(f){ return sur(f)==="urne"; }),faits:{}};
  o.etape=l&&l.etape===3||pl&&pl.fields.Statut==="Fait"?3:pl?2:1;
  o.attend=o.etape===1&&a&&sur(a)!=="rdv"?{sur:sur(a),revient:motif(a.Motif,"revient"),voie:/Mail/.test(a.Libelle)?"mail envoyé":/Lettre/.test(a.Libelle)?"lettre imprimée":"sans écrit"}:null;
  if(pl) J.forEach(function(f){ if((f.Etape==="Urne-mairie"||f.Etape==="Urne-marbrier")&&new RegExp("#"+pl.id+"(?!\\w)").test(S(f.Preuve))) o.faits[f.Etape]=f.Etat==="Fait"; });
  return o; }
 function prochain(){ var d=new Date(); d.setDate(d.getDate()+ECART); d.setHours(8,0,0,0); while(!d.getDay()||(window.PFOUBLI&&PFOUBLI.ferie(d))) d.setDate(d.getDate()+1); return d; }

 /* ---------- à qui de jouer ----------
    23/12/2026 : UNE règle pour Suivis › Urnes et pour « Urnes à relancer » (À faire aujourd'hui, lib/mails-familles.js) : les mêmes familles, le même nombre.
    a = {nom, jou:[champs], plan:[{id, fields}], etape:-1..3, u (la ligne de PFURNES.calculer, ou null), appel (« Dernier appel » en clair), recue (n° d'Excel), action, maintenant}
    → {g, s : la phrase, e : etat(), le : depuis quand c'est à nous, premier : le tout premier appel, 24 heures après la crémation} ; g = appel, date (à nous) · rdv, att, bientot, vieux (on attend).
    Ce que le Journal et le Planning disent passe avant le tableau. */
 var NOUS=["appel","date"];
 var DES=new Date(2026,11,29);   /* premier appel « pour aujourd'hui » : depuis ce jour-là, pas d'arriéré d'un coup à l'accueil */
 function casier(a){ var now=a.maintenant||new Date(), u=a.u, J=CF.jourTxt, k=cle(a.nom), e=etat({nom:a.nom,jou:a.jou,plan:a.plan,ligne:{etape:a.etape,ou:u&&u.lieu||""}}), x=function(g,s,le){ return {g:g,s:s,e:e,le:+le||0}; };
  if(e.plan){ var f=e.plan.fields; return x("rdv",[f.Quand?majus(quandTxt(f.Quand)):"Date à poser",M.lieuUrne(f.TypeInter,f.Lieu)].filter(Boolean).join(" · ")); }
  if(e.attend){ var r=e.attend.revient&&new Date(e.attend.revient+"T08:00"); if(e.attend.sur==="reflechir") return x("att","Elle réfléchit"); if(e.essais>=MAX) return x("att","Pas jointe, elle a notre message");
   return r&&r<=now?x("appel","Pas jointe la dernière fois",r):x("att","Pas jointe"+(r?", on rappelle "+J(r):"")); }
  if(!u) return x("bientot",a.action);
  var neuve=typeof a.recue==="number"&&PFAPPELS.serie(now)-a.recue<60, flou=u.etat==="situer"&&neuve;   /* rentrée depuis moins de 60 jours : la famille passe d'abord, même si personne n'a noté où est l'urne */
  if(u.etat==="planifier"||u.etat==="planifiee"||flou&&u.dest) return x("date",u.dest);
  if(a.appel) return x("att","Appelée le "+a.appel.slice(0,5));
  if(u.creme){ if(u.etat!=="recente") return x("vieux","Crémation "+J(u.creme));
   /* prévenue avant ce parcours (mail, lettre ou appel sans « geste= ») : on ne la rappelle pas */
   var T=M.vivantes(a.jou).filter(function(f){ return cle(f.Title)===k&&!motif(f.Motif,"geste")&&(CF.meme(f.Libelle,"urne")||CF.meme(f.Libelle,"rdvurne"))&&Date.parse(f.Quand)>=+u.creme; }).sort(function(p,q){ return Date.parse(q.Quand)-Date.parse(p.Quand); })[0];
   if(T) return x("att",(CF.meme(T.Libelle,"rdvurne")?"Rendez-vous confirmé le ":"Prévenue le ")+CF.jma(new Date(T.Quand)).slice(0,5));
   /* 24 heures après : l'heure est au Planning, le tableau n'a que le jour */
   var C=a.plan.map(function(p){ return p.fields; }).filter(function(f){ return f.TypeInter==="Crémation"&&f.Statut!=="Annulé"&&cle(f.Title)===k&&Math.abs(Date.parse(f.Quand)-u.creme)<90*864e5; }).sort(function(p,q){ return Date.parse(q.Quand)-Date.parse(p.Quand); })[0];
   var h=C?new Date(C.Quand):u.creme, du=M.appelUrne(h); return du<=now?Object.assign(x("appel","Crémation "+J(h)+(a.etape?"":" · urne à récupérer"),du),{premier:du>=DES}):x("bientot","Crémation "+J(h)); }
  if(u.etat==="suivie"&&neuve||flou) return x("appel","Urne récupérée",new Date(1899,11,30+a.recue));
  return x("vieux",u.etat==="situer"?"À situer":u.etat==="inconnue"?"Partie, on ne sait pas où":u.deces?"Décès en "+u.deces.toLocaleDateString("fr-FR",{month:"long",year:"numeric"}):""); }
 /* tout le tableau d'un coup. a = {tableau (les valeurs), jou et plan (les champs), test, maintenant, visite (exemples)} → [{k, nom, g, s, le, creme}] */
 function toutes(a){ var v=a.tableau, h=v[0].map(function(x){ return S(x).toLowerCase(); }), c=function(p){ return h.findIndex(function(x){ return x.indexOf(p)===0; }); }, bon=function(n){ return /SUPPRIMER/i.test(S(n))===!!a.test; };
  var iD=c("défunt"), iE=c("étape"), iS=h.indexOf("statut")<0?h.indexOf("suivi"):h.indexOf("statut"), iC=c("dernier appel"), iR=c("urne reçue"), iA=c("prochaine action"), K={}, J=[], P=[];
  var R=v.slice(1).map(function(r,i){ return {r:r,i:i,nom:S(r[iD]),k:cle(r[iD])}; }).filter(function(x){ return x.nom&&bon(x.nom); }); R.forEach(function(x){ K[x.k]={jou:[],plan:[]}; });
  (a.jou||[]).forEach(function(f){ var y=K[cle(f.Title)]; if(y){ J.push(f); if(bon(f.Title)) y.jou.push(f); } }); (a.plan||[]).forEach(function(f){ var y=K[cle(f.Title)]; if(y){ P.push(f); if(bon(f.Title)) y.plan.push({id:f.id,fields:f}); } });
  var U=PFURNES.calculer({tableau:v,jou:J,plan:P,test:a.test,maintenant:a.maintenant});
  return R.map(function(x){ var r=x.r, t=S(r[iE]), n=t.normalize("NFD").replace(/[\u0300-\u036f]/g,""), et=/destination faite/i.test(n)?3:/famille a appeler/i.test(n)?2:/recuperee/i.test(n)?1:/cremation faite/i.test(n)?0:-1, u=U.find(function(y){ return y.i===x.i; })||null, o={k:x.k,nom:x.nom,g:"fini",s:"",le:0,creme:u&&u.creme?+u.creme:0};
   if(et===3||/^✖/.test(t)||/termin/i.test(S(r[iS]))) return o;
   var d=a.visite&&a.visite(x.nom)||K[x.k], y=casier({nom:x.nom,jou:d.jou,plan:d.plan,etape:et,u:u,action:S(r[iA]),appel:typeof r[iC]==="number"?CF.jma(new Date(1899,11,30+r[iC])):"",recue:r[iR],maintenant:a.maintenant}); o.g=y.g; o.s=y.s; o.le=y.le; o.premier=!!y.premier; return o; }); }
 /* celles qui sont à nous, dans l'ordre de Suivis : à appeler (la plus ancienne crémation d'abord), puis les dates à fixer */
 function aFaire(L){ return L.filter(function(x){ return NOUS.indexOf(x.g)>=0; }).sort(function(p,q){ return NOUS.indexOf(p.g)-NOUS.indexOf(q.g)||p.creme-q.creme; }); }

 /* ---------- lire et écrire ---------- */
 async function gx(m,u,t,b){ var r=await fetch(u,{method:m,cache:"no-store",headers:Object.assign({Authorization:"Bearer "+t},b?{"Content-Type":"application/json"}:{}),body:b?JSON.stringify(b):undefined}); if(!r.ok) throw new Error("Microsoft "+r.status); return r.status===204?{}:r.json(); }
 async function tout(u,t){ var L=[]; while(u){ var j=await gx("GET",u,t); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 function trouver(v,nom,test){ var h=v[0].map(function(x){ return S(x).toLowerCase(); }), c=function(p){ return h.findIndex(function(x){ return x.indexOf(p)===0; }); }, k=cle(nom), iD=c("défunt"), iK=c("clôturé le");
  var L=v.slice(1).map(function(r,i){ return {r:r,i:i}; }).filter(function(x){ return S(x.r[iD])&&cle(x.r[iD])===k&&/SUPPRIMER/i.test(S(x.r[iD]))===!!test; }), A=L.filter(function(x){ return !S(x.r[iK]); }), x=A.length===1?A[0]:!A.length&&L.length?L[L.length-1]:null;
  if(!x) return null; var e=S(x.r[c("étape")]), n=e.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  return {i:x.i,brut:S(x.r[iD]),libelle:e,etape:/destination faite/i.test(n)?3:/famille a appeler/i.test(n)?2:/recuperee/i.test(n)?1:0,ou:S(x.r[c("où est l'urne")]),recue:x.r[c("urne reçue")],dest:S(x.r[c("destination")])}; }
 function vrai(o){ return {
  lire:async function(nom){ var t=await o.jeton(["Sites.Read.All"]), R=await Promise.all([tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,Etape,Libelle,Etat,Motif,Preuve,Par,Quand)&$top=999",t),
     tout(G+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,DateAConfirmer,Lieu,Emplacement,Remarques,Statut,PorteursNoms)&$top=999",t),PFAPPELS.urnes.lire({jeton:o.jeton}),
     window.PFDEF?tout(G+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200",t).catch(function(){ return []; }):[]]);
    if(window.PFDEF) PFDEF.lire(R[3]); var bon=function(x){ return /SUPPRIMER/i.test(S(x.fields&&x.fields.Title))===!!o.test; };
    return {nom:nom,jou:R[0].filter(bon).map(function(x){ return x.fields; }),plan:R[1].filter(bon),ligne:trouver(R[2],nom,o.test)}; },
  excel:async function(l,vals){ var r=await PFAPPELS.urnes.ecrire({i:l.i,brut:l.brut,etape:l.libelle},vals,{jeton:o.jeton,api:o.api,close:true}); if(!r.ok) throw new Error(r.msg); return r; },
  planning:async function(id,f){ var t=await o.jeton(["Sites.ReadWrite.All"]), r=await gx(id?"PATCH":"POST",G+"Planning/items"+(id?"/"+id+"/fields":""),t,id?f:{fields:f}); return id||r.id; },
  noter:function(x){ return PFJOURNAL.noter(x,{jeton:o.jeton}); }}; }
 /* exemples : tout reste dans l'onglet, rien n'est lu ni écrit ailleurs */
 function exemple(o){ var lireD=function(){ try{ return JSON.parse(sessionStorage.getItem(KD)||"{}"); }catch(e){ return {}; } }, D=lireD(), sauve=function(){ try{ sessionStorage.setItem(KD,JSON.stringify(D)); }catch(e){} };
  var de=function(n){ var k=cle(n); return D[k]||(D[k]={jou:[],plan:o.depart||[],ligne:{i:0,brut:n,libelle:"",etape:0,ou:"🔥 Crématorium",recue:"",dest:""}}); };
  return { lire:async function(nom){ if(o.api) de(nom).ligne=trouver(await PFAPPELS.urnes.lire({demo:true,api:o.api}),nom,o.test); if(window.PFDEF&&!PFDEF.de("urne").length) PFDEF.lire([{fields:{Title:"reglages",Json:'{"defaut":{"urne":["Alex"]}}'}}]); var d=de(nom); return JSON.parse(JSON.stringify({nom:nom,jou:d.jou,plan:d.plan,ligne:d.ligne})); },
   excel:async function(l,vals){ if(o.api){ var x=await PFAPPELS.urnes.ecrire({i:l.i,brut:l.brut,etape:l.libelle},vals,{demo:true,api:o.api,close:true}); if(!x.ok) throw new Error(x.msg); return x; } var d=de(l.brut).ligne, avant={}, apres={}, N={étape:"etape","où est l'urne":"ou","urne reçue":"recue","dernier appel":"appel","destination":"dest","clôturé le":"clos"};
     Object.keys(vals).forEach(function(p){ avant[p]=d[N[p]]===undefined?"":d[N[p]]; d[N[p]]=apres[p]=vals[p]==="jour"?PFAPPELS.serie():vals[p]; }); sauve(); return {ok:true,avant:avant,vals:apres}; },
   planning:async function(id,f){ var k=Object.keys(D).find(function(k){ return D[k].plan.some(function(p){ return p.id===id; }); }), p=k&&D[k].plan.find(function(p){ return p.id===id; }); if(p) Object.assign(p.fields,f); else { id="d"+Date.now(); de(f.Title).plan.push({id:id,fields:Object.assign({},f)}); } sauve(); return id; },
   noter:async function(x){ de(x.nom).jou.push({Title:x.nom,Etape:x.etape,Libelle:x.libelle,Etat:x.etat||"Fait",Motif:x.motif,Preuve:x.preuve,Quand:new Date().toISOString()}); sauve(); if(window.PFJOURNAL) return PFJOURNAL.noter(Object.assign({},x,{etape:"MAIL"}),{}); }}; }

 /* ---------- l'apparence ---------- */
 var CSS="#pfus{box-sizing:border-box;display:flex;flex-direction:column;background:#fff;color:#1d1d1f;font:17px/1.4 Inter,-apple-system,Helvetica,Arial,sans-serif;text-align:left;overflow:auto;padding:14px 22px 16px;z-index:900}#pfus *{box-sizing:border-box;min-width:0}"
  +"#pfus.ici{position:absolute;inset:0;border-radius:24px}#pfus.plein{position:fixed;top:0;right:0;bottom:0;width:min(600px,100%);box-shadow:-12px 0 50px rgba(0,0,0,.14)}#pfus.plein .tt{padding-top:env(safe-area-inset-top)}"
  +"#pfus button,#pfus .li{font:inherit;cursor:pointer;border:0;background:none;color:inherit;text-decoration:none;width:auto;margin:0}#pfus :focus-visible{outline:3px solid rgba(0,113,227,.5);outline-offset:2px}#pfus button:disabled{opacity:.5}"
  +"#pfus .bk{color:#0071e3;font-weight:600;font-size:16px;min-height:44px;padding:0}#pfus h2{font-size:26px;line-height:1.15;letter-spacing:-.01em;margin:2px 0;color:#1f2f4d;overflow-wrap:anywhere}#pfus .s{font-size:16px;color:#5f5f66;margin:0}#pfus .s a{color:#0071e3;font-weight:600;text-decoration:none;white-space:nowrap}"
  +"#pfus ol{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;list-style:none;margin:16px 0 18px;padding:0;font-size:14px;color:#6e6e73}#pfus ol li{border-top:4px solid #e3e3e8;padding-top:6px}#pfus ol .f{border-color:#34c759;color:#187a33}#pfus ol .c{border-color:#0071e3;color:#1d1d1f;font-weight:600}"
  +"#pfus .q{font-size:21px;font-weight:600;line-height:1.25;margin:0 0 4px}#pfus .p,#pfus .n{display:flex;align-items:center;width:100%;min-height:52px;border-radius:14px;font-weight:600;font-size:17px;padding:0 18px;margin-top:10px;text-align:left}#pfus .p{background:#0071e3;color:#fff}#pfus .n{background:#eef5ff;color:#0062c4}#pfus .n.ok{background:#eefaf1;color:#187a33}"
  +"#pfus .b{display:flex;align-items:center;gap:8px;background:#f5f5f7;border-radius:14px;padding:8px 8px 8px 16px;margin-top:14px;min-height:58px;font-size:16px}#pfus .b span{flex:1}#pfus .b button{background:#fff;color:#0062c4;font-weight:600;min-height:44px;border-radius:11px;padding:0 14px;flex:none}"
  +"#pfus .pied{margin-top:auto;padding-top:16px;display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap}#pfus .pied button{min-height:46px;font-weight:600;font-size:16px;border-radius:12px;padding:0 14px}#pfus .un{border:1.5px solid #c7c7cc}#pfus .di{display:block;width:100%;min-height:46px;margin-top:8px;color:#5f5f66;font-weight:600;font-size:16px;text-align:center}#pfus .pied .re{color:#6e6e73;padding:0 4px;margin-left:auto}"
  +"#pfus .m{background:#f5f5f7;border-radius:16px;padding:14px 16px;margin:12px 0 0;font-size:16px}#pfus .m p{margin:0 0 9px}#pfus .m p:last-child{margin:0}#pfus .w{color:#8a4b00;background:#fff4e5}#pfus .er{color:#a85200;font-weight:600;margin:10px 0 0}#pfus .er:empty{display:none}"
  +"#pfus .ty{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}#pfus .ty button{min-height:52px;border:1.5px solid #d2d2d7;border-radius:13px;font-weight:600;font-size:16px;padding:4px 8px}#pfus .ty [aria-pressed=true]{border-color:#0071e3;background:#eef5ff;color:#0062c4}"
  +"#pfus label{display:block;font-size:15px;font-weight:400;color:#5f5f66;margin:0}#pfus input{display:block;font:inherit;width:100%;max-width:none;min-height:48px;border:1.5px solid #d2d2d7;border-radius:12px;padding:0 12px;margin:3px 0 8px;background:#fff;color:#1d1d1f}#pfus .g{display:grid;grid-template-columns:1fr 1fr;gap:10px}"
  +"@media(max-width:700px){#pfus{padding:10px 18px calc(16px + env(safe-area-inset-bottom))}#pfus ol{font-size:12.5px}#pfus .pied button{flex:1 1 auto}}#pfus .pfRac{display:none}@media print{#pfus{display:none}}"
  +"#pfusV{position:fixed;inset:0;background:rgba(29,43,74,.28);z-index:9499}#pfus.plein.centre{inset:auto;top:50%;left:50%;transform:translate(-50%,-50%);width:min(680px,calc(100% - 32px));max-height:calc(100dvh - 32px);border-radius:30px;padding:22px 38px 34px;z-index:9500;box-shadow:0 24px 70px rgba(20,30,60,.28)}#pfus.centre h2{font-size:32px}#pfus.centre .p,#pfus.centre .n{justify-content:center;text-align:center;min-height:60px;border-radius:16px;font-size:18px}"
  +"@media(max-width:700px){#pfus.plein.centre{top:auto;left:0;right:0;bottom:0;transform:none;width:100%;max-height:94dvh;border-radius:28px 28px 0 0;padding:14px 20px calc(22px + env(safe-area-inset-bottom))}#pfus.centre h2{font-size:26px}}";
 var EFF={urne:"📦 L'urne redevient « au crématorium ».",rdv:"📅 Le rendez-vous est retiré du Planning.",change:"📅 Le Planning reprend l'ancien rendez-vous.",injoignable:"📞 La famille redevient « à appeler ».",reflechir:"📞 La famille redevient « à appeler ».",fait:"📅 Le rendez-vous redevient « à faire ».",retire:"📅 Le rendez-vous revient au Planning."};
 var sorte=function(f){ return motif(f.Motif,"sur")==="rdv"&&motif(f.Preuve,"pa")?"change":motif(f.Motif,"sur"); };
 var NOMG={urne:"urne récupérée",rdv:"rendez-vous pris",change:"rendez-vous changé",injoignable:"pas jointe",reflechir:"elle réfléchit",fait:"c'est fait",retire:"rendez-vous supprimé"};

 function ouvrir(l,o){
  var A=o.demo?exemple(o):vrai(o), nom=l.nomDossier||l.defunt, X=null, E=null, R=null, OCC=false, titreJ=o.demo?nom:(o.test&&!/SUPPRIMER/i.test(nom)?"SUPPRIMER TEST ":"")+nom;
  if(!document.getElementById("pfusCss")){ var st=document.createElement("style"); st.id="pfusCss"; st.textContent=CSS; document.head.appendChild(st); }
  var vieux=document.getElementById("pfus"); if(vieux) vieux.remove();
  var af=document.getElementById("afw"), ici=!o.direct&&af&&matchMedia("(min-width:1180px)").matches, D=document.createElement("section"), avant=document.activeElement; D.id="pfus"; D.className=ici?"ici":o.direct?"plein centre":"plein"; D.setAttribute("role","dialog"); D.setAttribute("aria-label","Urne : "+l.defunt);
  var VO=null, CLOS=false; if(o.direct){ VO=document.createElement("div"); VO.id="pfusV"; VO.addEventListener("click",function(){ if(!OCC) fermer(""); }); document.body.appendChild(VO); }
  if(ici){ if(getComputedStyle(af).position==="static") af.style.position="relative"; af.appendChild(D); } else { document.body.appendChild(D); document.documentElement.style.overflow="hidden"; }
  function fermer(s,mal){ if(CLOS) return; CLOS=true; D.remove(); if(VO) VO.remove(); if(!ici) document.documentElement.style.overflow=""; document.removeEventListener("keydown",esk); if(o.apres){ if(o.direct) o.apres(typeof s==="string"?s:"",mal); else o.apres(); } try{ if(avant&&avant.isConnected) avant.focus({preventScroll:true}); }catch(e){} }
  function esk(e){ if(e.key==="Escape"&&!document.getElementById("pfmf")&&!(o.direct&&OCC)) fermer(); } document.addEventListener("keydown",esk);
  function poser(h){ D.innerHTML=h; D.scrollTop=0; var b=D.querySelector(".bk"); if(b) b.focus({preventScroll:true}); }
  function erreur(t){ var e=D.querySelector(".er"); if(e) e.textContent=t; OCC=false; [].forEach.call(D.querySelectorAll("button"),function(b){ b.disabled=false; }); }
  var tete=function(t){ return '<div class="tt"><button type="button" class="bk" data-v="base">‹ Retour</button></div><h2>'+t+'</h2><p class="s">'+esc(l.defunt)+"</p>"; }, er='<p class="er" role="alert"></p>';
  var tel=l.numero?'<a href="tel:'+esc(S(l.numero).replace(/[^\d+]/g,""))+'">'+esc(l.numero)+"</a>":"numéro à chercher dans AVA", fam=esc(S(l.famille).split(",")[0]||"La famille");
  var typ=function(t){ return TYPES.find(function(x){ return x[0]===t; })||TYPES[0]; };

  var V={
   base:function(){ var h="", f=E.plan&&E.plan.fields;
    if(E.etape===1&&!E.attend) h='<p class="q">Appeler la famille</p><p class="s">'+fam+" · "+tel+"</p>"+((o.aussi||[]).length?'<p class="s">Dans le même appel : '+o.aussi.map(esc).join(", ")+"</p>":"")+'<button type="button" class="p" data-v="appel">📞 Appeler</button>';
    else if(E.etape===1){ var rf=E.attend.sur==="reflechir", du=E.attend.revient&&E.attend.revient<=iso(new Date());
     h='<p class="q">'+(rf?"La famille réfléchit":E.essais>=MAX?"On n'appelle plus : elle a notre message":du?"Rappeler la famille":"Pas jointe : on rappelle "+CF.jourTxt(new Date(E.attend.revient+"T08:00")))+'</p><p class="s">'+majus(E.attend.voie)+" · "+fam+" · "+tel+'</p><button type="button" class="'+(du&&!rf&&E.essais<MAX?"p":"n")+'" data-v="appel">📞 '+(rf||E.essais>=MAX?"Elle a rappelé":"Rappeler")+"</button>"; }
    else if(E.etape===2){ var T=typ(f.TypeInter), L=PFGESTES.liens({nom:nom,demo:o.demo,test:o.test},E.plan), por=window.PFDEF?PFDEF.qui(f).join(", "):S(f.PorteursNoms), bt=function(k,ic,t,u,ok){ return '<a class="'+k+(ok?" ok":"")+' li" href="'+esc(u)+'">'+(ok?"✓":ic)+"&nbsp; "+t+"</a>"; };
     h='<p class="q">'+esc(f.Quand?majus(quandTxt(f.Quand)):"Date à poser")+'</p><p class="s">'+[T[1]+" "+esc(M.lieuUrne(f.TypeInter,f.Lieu)||T[2]),esc(por),"✓ au Planning"].filter(Boolean).join(" · ")+"</p>"
      +bt("p","🖨️","Fiche de mission",L.fiche)+bt("n","🏛️","Écrire à la mairie",L.mairie,E.faits["Urne-mairie"])+(L.keskastel?bt("n","🪨","Bon Keskastel",L.keskastel,E.faits["Urne-marbrier"]):"")
      +'<button type="button" class="n" data-v="rdv">🕐&nbsp; Changer l\'heure ou le lieu</button><button type="button" class="n" data-a="fait">✓&nbsp; C\'est fait</button><button type="button" class="di" data-v="sup">🗑️ Supprimer le rendez-vous</button>'; }
    else h='<p class="q">✓ C\'est terminé</p>'+(f?'<p class="s">'+esc(M.lieuUrne(f.TypeInter,f.Lieu))+", "+esc(quandTxt(f.Quand))+"</p>":"");
    var u=E.etape===3?"":'<div class="b"><span>'+(E.rentree?"📦 Urne récupérée":"📦 Urne récupérée ?")+"</span>"+(E.rentree?"":'<button type="button" data-u="behren">Behren</button><button type="button" data-u="forbach">Forbach</button>')+"</div>";
    return '<div class="tt"><button type="button" class="bk" data-a="fermer">‹ '+(ici||af?"À faire aujourd'hui":"Retour")+"</button></div><h2>"+esc(l.defunt)+'</h2><p class="s">⚱️ Urne'+(l.cremeLe?" · crémation "+esc(CF.jourTxt(new Date(l.cremeLe))):"")+"</p><ol>"
     +["Crémation","Appel","Rendez-vous","Terminé"].map(function(t,i){ return '<li class="'+(i<E.etape||E.etape===3?"f":i===E.etape?"c":"")+'">'+t+"</li>"; }).join("")+"</ol>"+h+(X.ligne?u:'<p class="m w">Pas trouvée dans le tableau des urnes : il ne sera pas mis à jour.</p>')+er
     +'<div class="pied">'+(E.dernier?'<button type="button" class="un" data-v="undo">↩ Annuler : '+NOMG[sorte(E.dernier)]+"</button>":"")+(l.k&&o.boite&&E.etape===1?'<button type="button" class="re" data-a="retirer">Retirer de la liste</button>':"")+"</div>"; },
   appel:function(){ return tete("La famille a répondu ?")+'<div class="m"><b>'+fam+"</b><br>"+tel.replace("<a ",'<a style="color:#0062c4;font-weight:600;text-decoration:none" ')+'</div><p class="s" style="margin-top:12px">« Souhaitez-vous que nous planifiions la suite pour l\'urne ? »</p>'
     +'<button type="button" class="p" data-v="rdv">📅&nbsp; Oui, rendez-vous pris</button><button type="button" class="n" data-m="injoignable">📵&nbsp; Pas réussi à joindre</button><button type="button" class="di" data-m="reflechir">🕊️ Elle réfléchit</button>'; },
   rdv:function(){ var f=E.plan&&E.plan.fields, q=f&&f.Quand?new Date(f.Quand):null; if(!R) R={t:f?f.TypeInter:o.direct&&X.ligne&&(TYPES.find(function(x){ return x[3]===X.ligne.dest; })||[])[0]||"",j:q?iso(q):"",h:q&&CF.heureTxt(q)?z(q.getHours())+":"+z(q.getMinutes()):"",c:f?S(f.Lieu):S(l.cimetiere).replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d')?/i,"")};
    return tete(f?"Changer le rendez-vous":"Le rendez-vous")+'<div class="ty">'+TYPES.map(function(t){ return '<button type="button" data-t="'+esc(t[0])+'" aria-pressed="'+(R.t===t[0])+'">'+t[1]+" "+t[2]+"</button>"; }).join("")+'</div><div class="g"><label>Jour<input type="date" id="usJ" min="'+iso(new Date())+'" value="'+R.j+'"></label><label>Heure<input type="time" id="usH" value="'+R.h+'"></label></div>'
     +'<label>Cimetière de<input id="usC" list="usCL" autocomplete="off" value="'+esc(R.c)+'"></label><datalist id="usCL">'+(window.PFCIM?PFCIM.liste:[]).map(function(c){ return '<option value="'+esc(c)+'">'; }).join("")+"</datalist>"
     +(E.rentree?"":'<p class="m w">📦 L\'urne n\'est pas encore rentrée : gardez de la marge.</p>')+er+'<button type="button" class="p" data-a="voir">Voir le mail</button>'; },
   urne:function(){ return tete("L'urne est récupérée")+'<p class="q" style="margin-top:18px">Dans quelle agence ?</p><button type="button" class="n" data-u="behren">Behren</button><button type="button" class="n" data-u="forbach">Forbach</button>'+er; },
   sup:function(){ return tete("Supprimer ce rendez-vous ?")+'<div class="m"><p>📅 Il est retiré du Planning.</p><p>📞 La famille redevient « à appeler ».</p></div><p class="m w">Si la famille a déjà reçu la confirmation, prévenez-la : '+tel+"</p>"+er
     +'<button type="button" class="p" data-a="sup">🗑️&nbsp; Oui, supprimer</button><button type="button" class="n" data-v="base">Non, garder</button>'; },
   undo:function(){ var f=E.dernier, k=sorte(f), mail=motif(f.Motif,"mail"), let_=motif(f.Motif,"lettre");
    return tete("Annuler « "+NOMG[k]+" » ?")+'<div class="m"><p>'+EFF[k]+"</p>"+(k==="rdv"?"<p>📞 La famille redevient « à appeler ».</p>":"")+(motif(f.Preuve,"x")?"<p>📊 Le tableau des urnes redevient comme avant.</p>":"")+"</div>"
     +(mail?'<p class="m w">✉️ <b>Le mail est déjà parti</b>, il ne se rattrape pas. Prévenez la famille : '+tel+"</p>":let_?'<p class="m w">✉️ <b>Une lettre a été imprimée</b> : si elle n\'est pas partie, jetez-la.</p>':"")+er
     +'<button type="button" class="p" data-a="undo">↩&nbsp; Oui, revenir en arrière</button><button type="button" class="n" data-v="base">Non, laisser comme ça</button>'; }};
  function voir(v){ if(o.direct&&v==="base") return fermer(""); if(v!=="rdv") R=null; poser(V[v]()); }
  var instant=function(){ return '<div class="tt"></div><h2>'+esc(l.defunt)+'</h2><p class="s">Un instant…</p>'+er; };
  async function relire(){ X=await A.lire(nom); E=etat(X); }
  var lireF=function(){ R.j=D.querySelector("#usJ").value; R.h=D.querySelector("#usH").value; R.c=S(D.querySelector("#usC").value).replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d'\s*)?/i,""); };

  /* un geste = tableau, Planning, puis Journal (une seule ligne, qui sait tout remettre). Le Journal est noté même si le tableau a refusé. */
  async function geste(sur,x){ var gid=Date.now().toString(36), mo=[x.motif,"geste="+gid,"sur="+sur].filter(Boolean), pb=[], pr=[], p=E.plan;   /* « Motif » est limité à 255 caractères : ce qu'il faut pour revenir va dans « Preuve » */
   if(x.plan){ try{ var id=await A.planning(p&&p.id,x.plan); pr.push("p="+id); if(p) pr.push("pa="+URN.indexOf(p.fields.TypeInter)+","+(p.fields.Quand?minute(p.fields.Quand):"")+","+propre(p.fields.Lieu).replace(/,/g," ")+","+propre(p.fields.Statut)); if(x.plan.Quand) pr.push("q="+minute(x.plan.Quand)); }catch(e){ pb.push("pas au Planning ("+(e.message||e)+")"); } }
   if(x.excel&&X.ligne){ try{ var r=await A.excel(X.ligne,x.excel); var cx=coder(r.avant,r.vals); if(cx) pr.push("x="+cx); }catch(e){ pb.push("pas dans le tableau des urnes ("+(e.message||e)+")"); } }
   await A.noter({nom:titreJ,etape:x.etape||"MAIL",etat:x.etat||"Fait",par:o.qui||"",libelle:x.lib,motif:mo.join(";"),preuve:pr.join(";")});
   if(pb.length) throw new Error(pb.join(" et ")); }
  async function annuler(){ var f=E.dernier, gid=motif(f.Motif,"geste"), id=motif(f.Preuve,"p"), pa=motif(f.Preuve,"pa"), q=motif(f.Preuve,"q"), x=decoder(motif(f.Preuve,"x")); await relire(); if(!E.dernier||motif(E.dernier.Motif,"geste")!==gid) throw new Error("quelqu'un vient de changer cette urne, regardez où elle en est");
   var p=id&&X.plan.find(function(y){ return String(y.id)===id; }), et=x.find(function(y){ return y.col==="étape"; });
   if(p&&q&&p.fields.Quand&&minute(p.fields.Quand)!==q) throw new Error("le rendez-vous a été changé au Planning depuis, corrigez-le là-bas");
   if(x.length&&(!X.ligne||et&&X.ligne.etape!==et.apres)) throw new Error("l'étape a changé dans le tableau depuis, corrigez-la là-bas");
   if(x.length){ var v={}; x.forEach(function(y){ v[y.col]=y.avant; }); await A.excel(X.ligne,v); }
   if(p){ var a=pa.split(","); await A.planning(p.id,pa?Object.assign({TypeInter:URN[+a[0]],Lieu:a[2],Statut:a[3]||"Prévu"},a[1]?{Quand:a[1]+":00.000Z"}:{}):{Statut:"Annulé"}); }
   await A.noter({nom:titreJ,etape:"MAIL",etat:"Annulé",par:o.qui||"",libelle:"Annulé : "+S(f.Libelle),motif:"annule="+gid}); return sorte(f); }

  /* le mail : la fenêtre de toujours (relire, modifier, lettre, téléphone), puis tout s'enchaîne */
  function ecrire(type,p){ var x=Object.assign({},l,{type:type,tel:type!=="injoignable",titreF:type==="rdvurne"?"Rendez-vous de l'urne":type==="injoignable"?"Pas réussi à joindre":"La famille réfléchit",ico:"",guide:!!M.guideDu(nom,X.plan.map(function(y){ return y.fields; }),X.jou)||o.demo&&l.guide&&!X.jou.some(function(f){ return motif(f.Motif,"guide"); })},p||{});   /* 23/12 : le livret « Après les obsèques » part avec le 1er mail */
   CF.ouvrir(x,{demo:o.demo,test:o.test,jeton:o.jeton,qui:o.qui,noter:async function(c){ var k=type==="rdvurne"?"rdv":type, et=X.ligne&&X.ligne.etape===1?{étape:2}:{}, g;
     if(k==="rdv"){ var f=E.plan&&E.plan.fields, T=typ(R.t); g={excel:Object.assign({"dernier appel":"jour",destination:T[3]},et),plan:Object.assign({TypeInter:R.t,Quand:p.quand.toISOString(),DateAConfirmer:false,Lieu:R.c},f?{}:{Title:titreJ,Statut:"Prévu",SaisiPar:o.qui||"À faire",Source:"Planning",Remarques:o.qui?"Papiers : "+(window.PFQUI?PFQUI.nom(o.qui):o.qui):""},!f&&l.numero?{ContactFamille:l.numero}:{})}; }
     else if(k==="reflechir") g={excel:Object.assign({"dernier appel":"jour"},et)}; else g={etat:"Info"};
     g.lib=k==="injoignable"&&c.voie==="sans"?"Appel pour l'urne : pas de réponse":CF.libelle(type,c.voie); g.motif=(c.motif||"")+(k==="injoignable"?";urne=essai;revient="+iso(prochain()):k==="reflechir"?";urne=reflechit":"");
     var mal=null, neuf=k==="rdv"&&E.plan?"change":k; if(o.direct){ OCC=true; if(k==="rdv") poser(instant()); if(o.part) o.part(neuf); }
     try{ await geste(k,g); }catch(e){ mal=e; }
     if(o.direct){ OCC=false; if(mal&&document.getElementById("pfmf")){ if(k==="rdv") voir("rdv"); throw mal; } fermer(neuf,mal); if(mal) throw mal; return; }   /* fenêtre du mail encore ouverte : elle dit ce qui a manqué */
     R=null; try{ await relire(); voir("base"); }catch(e){ mal=mal||e; } if(mal) throw mal; }}); }

  D.addEventListener("click",async function(e){ var b=e.target.closest("button"); if(!b||OCC) return; var d=b.dataset, a=d.a;
   if(d.v) return voir(d.v); if(a==="fermer") return fermer();
   if(d.t){ lireF(); R.t=d.t; return voir("rdv"); }
   if(d.m) return ecrire(d.m);
   if(a==="voir"){ lireF(); var m=[!R.t&&"où va l'urne",!R.j&&"le jour",!R.h&&"l'heure",!R.c&&"le cimetière"].filter(Boolean); if(m.length) return erreur("Il manque : "+m.join(", ")+"."); if(window.PFCIM) R.c=PFCIM.commune(R.c);
     var q=new Date(R.j+"T"+R.h), f=E.plan&&E.plan.fields; if(isNaN(q)||q<new Date()) return erreur("Ce rendez-vous est déjà passé."); if(f&&f.TypeInter===R.t&&S(f.Lieu)===R.c&&f.Quand&&minute(f.Quand)===minute(q)) return erreur("Rien n'a changé.");
     return ecrire("rdvurne",{quand:q,jour:CF.jma(q),lieu:M.lieuUrne(R.t,R.c),remplace:!!f,grav:window.PFOUBLI?PFOUBLI.phraseMail(R.t,nom,X.jou):""}); }
   return agir(d); });
  async function agir(d){ var a=d.a, fait=d.u?"urne":a==="sup"?"retire":a; OCC=true; [].forEach.call(D.querySelectorAll("button"),function(y){ y.disabled=true; });
   try{ var dit="";
    if(d.u){ await relire(); if(E.rentree){ dit="Déjà noté."; } else { var li=X.ligne; await geste("urne",{etape:"INFO",etat:"Info",lib:"Urne récupérée : agence de "+majus(d.u),motif:"urne="+d.u,excel:Object.assign({"où est l'urne":"🏠 Agence"},li&&li.etape===0?{étape:1}:{},li&&!S(li.recue)?{"urne reçue":"jour"}:{})}); } }
    else if(a==="fait"){ var pf=E.plan.fields; await geste("fait",{etape:"INFO",lib:"Urne : "+typ(pf.TypeInter)[2].toLowerCase()+", c'est fait",plan:{Statut:"Fait"},excel:{destination:typ(pf.TypeInter)[3],étape:3,"clôturé le":"jour"}}); }
    else if(a==="sup") await geste("retire",{etape:"INFO",etat:"Info",lib:"Rendez-vous de l'urne supprimé",plan:{Statut:"Annulé"}});
    else if(a==="undo"){ dit="↩ Annulé : "+NOMG[await annuler()]; }
    else if(a==="retirer"){ var remet=await PFPLUS.pourTous(o.boite+"|"+l.k,PFPLUS.TOUJOURS); fermer(); return PFPLUS.annulable("✓ Retirée de la liste",remet); }
    if(o.direct){ OCC=false; fermer(fait); if(dit) CF.toast(dit); return; }
    await relire(); OCC=false; voir("base"); if(dit) CF.toast(dit); }
   catch(x){ erreur("Pas noté : "+(x&&x.message||x)); } }
  /* Suivis : la fenêtre du mail s'ouvre seule ; refermée sans rien envoyer, rien n'est noté */
  function guetter(){ if(document.getElementById("pfmf")){ setTimeout(guetter,200); return; } if(!OCC) fermer(""); }
  function direct(v){ if(E.etape===3&&v!=="undo") return fermer("relire");
   if(v==="injoignable"||v==="reflechir"){ D.style.display=VO.style.display="none"; ecrire(v); return guetter(); }
   if(v==="fait") return E.plan?agir({a:"fait"}):fermer("relire");
   if(v==="undo"&&!E.dernier||v==="sup"&&!E.plan||v==="urne"&&E.rentree) return fermer("relire");
   voir(v); }

  poser(o.direct?'<div class="tt"><button type="button" class="bk" data-a="fermer">‹ Retour</button></div>'+instant().slice(22):'<div class="tt"><button type="button" class="bk" data-a="fermer">‹ '+(af?"À faire aujourd'hui":"Retour")+"</button></div><h2>"+esc(l.defunt)+'</h2><p class="s">Un instant…</p>'+er);
  return relire().then(function(){ if(CLOS) return; if(o.direct) return direct(o.vue); voir(o.vue==="undo"&&E.dernier||/^(appel|rdv)$/.test(o.vue||"")&&E.etape===1?o.vue:"base"); }).catch(function(e){ console.warn("urne",e); erreur("Lecture impossible pour l'instant : rien n'est changé. Fermez, puis réessayez."); }); }

 /* exemples : ce qui a été touché pendant la visite (Suivis) */
 var visite=function(nom){ try{ return JSON.parse(sessionStorage.getItem(KD)||"{}")[cle(nom)]||null; }catch(e){ return null; } };
 window.PFURNE={visite:visite,ouvrir:ouvrir,etat:etat,NOUS:NOUS,casier:casier,toutes:toutes,aFaire:aFaire,dit:function(f){ return NOMG[sorte(f)]||"la dernière action"; },coder:coder,decoder:decoder,trouver:trouver,MAX:MAX};
})();
