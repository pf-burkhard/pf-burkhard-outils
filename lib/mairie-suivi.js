/* 22/12/2026 (l'agence, maquette validée 7 h 19) : la mairie, du mail prêt jusqu'au dernier papier reçu.
   1) « À faire aujourd'hui » : « 🏛️ Paul MODÈLE : 5 demandes à la mairie » → « Relire et envoyer » (mairie.html, déjà rempli) ;
   2) à l'envoi, mairie.html note UNE ligne au Journal (Etape MAI) avec ce qui est demandé ;
   3) la page du défunt montre « 🏛️ Mairie » : ✅ reçu / ⏳ attendu, « ✓ Reçu » se coche à la main, « Relancer pour le reste » ;
   4) 2 jours après, s'il manque encore quelque chose, la ligne revient dans « À faire aujourd'hui ».
   Rangé au « Journal dossiers », aucune colonne ni liste créée :
     demandé  Motif « ou=<commune>;dem=acte de décès,inhumation »  Preuve « conv=<conversationId du mail> » (pour retrouver la réponse plus tard)
     reçu     Motif « recu=inhumation » (Etat « Annulé » = décoché)
     relance  Motif « ou=…;relance=inhumation »
     la commune du décès manquait  « …;acte=plus » : l'acte reste à demander, l'accueil et la page du défunt le rappellent
     la mairie veut un autre moyen  « …;moyen=en ligne » (par courrier, sur place) : demandé, sans mail
     déjà fait autrement (téléphone, guichet)  Motif « fait=1 »
     réponse de la mairie lue et réglée  Motif « vu=1 »
   22/12 8 h 11 (carte « Oui, en essai ») : 📎 un scan reçu pour la mairie se lit tout seul (lib/scan-lecture.js, dans l'appareil) et arrive ici au nom
   (23/12 : ces scans ne sont plus dans « À faire » ; ils restent dans « Scans à ranger » et sur la page mairie)
   du défunt ; la réponse de la mairie revient ici aussi, retrouvée par le fil du mail (conversationId).
   Rien n'est coché « reçu » tout seul. Rien ne part sans clic.
   29/12 (« rendre l'application plus intelligente ») : ⏰ la mairie ferme avant les obsèques ? La ligne dit jusqu'à quand demander et passe devant (lib/mairie-ouverte.js).
     Deux mairies = deux mails (mairie.html) : UNE ligne « dem= » par mail, chacune avec sa commune ; tant que l'un des deux n'est pas parti, la ligne reste et dit lequel.
     Demandé à une mairie, puis le lieu de fermeture du cercueil change : la ligne le dit, « C'est voulu » la retire (Motif « lieu=<commune> »).
     Déjà demandé, pas tout reçu : la ligne n'attend plus 2 jours quand la mairie ouvre pour la dernière fois aujourd'hui (2 h après la demande).
   23/12 (carte « L'appli voit les mails d'Outlook ») : ✉️ un mail parti d'Outlook compte aussi. lib/mails-partis.js le reconnaît ; ici on le note, on le montre, on l'annule.
     UNE ligne par mail, l'heure du mail, jamais la personne :
       Motif « outlook=1;ou=<commune>;pour=fermeture du cercueil,crémation;le=<le mail> »   Quand = l'heure du mail, Par vide, Origine « Mail contact@ »
       Etat « Annulé » = ce mail ne coche plus rien : outlook=1 annulé à la main · outlook=non « ce n'est pas le sien » · outlook=refus mail revenu · outlook=vide ignoré (réponse annulée, doublon)
     Sûr = la ligne d'« À faire » part toute seule, « Annuler » 10 secondes, puis toujours sur la page du défunt. Pas sûr = elle demande, Oui ou Non.
     Une partie seulement (« Décès déclaré ») = la ligne reste, avec ce qui manque. */
(function(){
 "use strict";
 if(window.PFMAIRIE) return;
 var G="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var DEBUT=Date.UTC(2026,11,22);   /* jamais réclamé pour ce qui a été rentré avant */
 var NOMS={"acte de décès":"Acte de décès","acte international":"Acte de décès international","fermeture du cercueil":"Autorisation de fermeture du cercueil","inhumation":"Autorisation d'inhumation","crémation":"Autorisation de crémation",
   "scellés":"Rendez-vous pour les scellés","emplacement de l'urne":"Emplacement de l'urne","transport après mise en bière":"Déclaration de transport enregistrée","admission en chambre funéraire":"Admission en chambre funéraire enregistrée"};
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var cle=(window.PFNOM&&PFNOM.garde||function(f){ return f; })(function(s){ return S(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/^SUPPRIMER TEST\s+/,"").replace(/[^A-Z0-9]+/g," ").trim().split(" ").filter(Boolean).sort().join(" "); });
 var sansTest=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); };
 function motif(m){ var o={}; String(m||"").split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[x.slice(0,i).trim()]=x.slice(i+1).trim(); }); return o; }
 var liste=function(t){ return String(t||"").split(",").map(S).filter(Boolean); };
 function quand(iso,court){ var d=new Date(iso); if(isNaN(d)) return ""; var j=d.toDateString()===new Date().toDateString()?"aujourd'hui":"le "+d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0"); return court?j:j+" à "+d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""); }
 var estO=function(f){ return /^outlook=/.test(S(f.Motif)); };
 /* les lignes du Journal d'UN défunt → {ou, quand, par, items:[{k,l,recu}], reste:[k], relance} ou null */
 function lire(L){ var A=(L||[]).filter(function(f){ return f&&f.Etape==="MAI"&&!estO(f); }).sort(function(a,b){ return String(a.Quand).localeCompare(String(b.Quand)); }), R={ou:"",quand:"",par:"",items:[],relance:null,rel:[],cou:{},vus:[]}, I={};
   R.convs=[]; R.vu="";
   A.forEach(function(f){ var m=motif(f.Motif), cv=/^conv=(.+)$/.exec(S(f.Preuve)); if(cv&&R.convs.indexOf(cv[1])<0) R.convs.push(cv[1]); if(cv&&m.ou) R.cou[cv[1]]=m.ou;
     if(m.vu){ R.vu=f.Quand; R.vus.push({ou:m.ou||"",quand:f.Quand}); return; }
     if(m.dem){ if(f.Etat==="Annulé") return; R.ou=m.ou||R.ou; R.quand=f.Quand; R.par=S(f.Par); if(m.acte==="plus") R.acte=true; liste(m.dem).forEach(function(k){ if(!I[k]) R.items.push(I[k]={k:k,l:NOMS[k]||k}); I[k].recu=null; I[k].ou=m.ou||""; I[k].moyen=m.moyen||""; I[k].quand=f.Quand; I[k].par=S(f.Par); }); }
     else if(m.recu){ liste(m.recu).forEach(function(k){ if(I[k]) I[k].recu=f.Etat==="Annulé"?null:{par:S(f.Par),quand:f.Quand}; }); }
     else if(m.relance){ R.relance={par:S(f.Par),quand:f.Quand}; R.rel.push({ou:m.ou||"",par:S(f.Par),quand:f.Quand}); } });
   if(!R.items.length) return null; R.reste=R.items.filter(function(x){ return !x.recu; }).map(function(x){ return x.k; }); return R; }
 /* un mail par mairie → une réponse attendue par mairie ; une seule mairie = [R], comme avant */
 var ck=function(c){ return window.PFSCEL?PFSCEL.cleCommune(c):S(c).toUpperCase(); }, cc=function(c){ return window.PFSCEL?PFSCEL.cleCim(c):ck(c); };   /* cc : la case « Cimetière » */
 function parMairie(R){ var G=[]; R.items.forEach(function(x){ var g=G.filter(function(y){ return ck(y.ou)===ck(x.ou); })[0]; if(!g) G.push(g={ou:x.ou,quand:"",par:"",items:[],relance:null,cou:R.cou,plus:true}); g.items.push(x); if(x.quand>g.quand){ g.quand=x.quand; g.par=x.par; } });
   if(G.length<2) return [R]; G.forEach(function(g){ g.reste=g.items.filter(function(x){ return !x.recu; }).map(function(x){ return x.k; }); g.relance=R.rel.filter(function(r){ return (!r.ou||ck(r.ou)===ck(g.ou))&&r.quand>g.quand; }).pop()||null;
     var v=R.vus.filter(function(r){ return !r.ou||ck(r.ou)===ck(g.ou); }).pop(); g.vu=v?v.quand:""; g.convs=R.convs.filter(function(c){ return !R.cou[c]||ck(R.cou[c])===ck(g.ou); }); }); return G; }
 /* « Cimetière de l'Église d'Exempleville » → la commune, seulement si on la connaît (liste des cimetières, Annuaire) ; sinon "" et rien n'est séparé */
 function communeCim(c,connue){ return window.PFSCEL?PFSCEL.cimetiere(c,connue):""; }   /* 30/12/2026 : lib/scelles.js, la même commune que pour les scellés */
 async function noter(x,o){ var r=await PFJOURNAL.noter(Object.assign({etape:"MAI",etat:"Fait"},x),{jeton:o.jeton}); if(r&&r.attente){ var e=new Error("attente"); e.attente=true; throw e; } return r; }
 function envoye(x,o){ var L=(x.L||[]).join(","); return noter(x.relance?{nom:x.nom,dossierId:x.dossierId,libelle:"Mairie relancée : "+(x.L||[]).join(", "),motif:"ou="+S(x.ou)+";relance="+L,preuve:x.conv?"conv="+x.conv:""}
   :{nom:x.nom,dossierId:x.dossierId,libelle:"Demandé "+(x.moyen?x.moyen+" ":"")+"à la mairie"+(x.ou?" ("+x.ou+")":"")+" : "+(x.L||[]).join(", "),motif:"ou="+S(x.ou)+";dem="+L+(x.acte?";acte=plus":"")+(x.moyen?";moyen="+x.moyen:""),preuve:x.conv?"conv="+x.conv:""},o); }
 /* ---------- ✉️ les mails partis d'Outlook, notés au Journal ---------- */
 var SAR=/sarrebr|saarbr/i, ACTE="acte de décès", FERM="fermeture du cercueil", SCEL="scellés";
 function outlook(L){ return (L||[]).filter(function(f){ return f&&f.Etape==="MAI"&&estO(f); }).map(function(f){ var m=motif(f.Motif); return {f:f,nom:f.Title,ou:m.ou||"",pour:liste(m.pour),cle:m.le||"",le:String(m.le||"").split("/")[0],sorte:m.outlook,actif:m.outlook==="1"&&!/annul/i.test(S(f.Etat))}; })
   .sort(function(a,b){ return a.cle.localeCompare(b.cle); }); }
 var besoins=function(ty){ return ty==="Crémation"?[FERM,"crémation"]:ty==="Inhumation"?[FERM,"inhumation"]:[]; };
 /* 29/12/2026 : les obsèques passées, un accord ne sert plus (cercueil fermé, crémation ou inhumation faite) : on n'attend plus que les actes et la place de l'urne */
 var encore=function(L,passe){ return passe?L.filter(function(k){ return !/^(fermeture|cr[ée]mation|inhumation|scell|transport|admission)/.test(k); }):L; };
 /* {act: les mails d'Outlook qui comptent, R: ce qui est parti de l'appli, deja: tout ce qui est demandé, reste: ce qui ne l'est pas, clos: fait autrement (téléphone, guichet, un autre mail de l'appli)} */
 /* la ligne parle de la mairie. 29/12/2026 : « Autorisation de la mairie » dans la liste des papiers envoyés (lib/papiers-envoi.js) n'est pas une demande à la mairie */
 function mairie(f){ return /mairie/i.test(S(f.Libelle)+" "+S(f.Motif).replace(/(^|;)papiers=[^;]*/,"")); }
 function bilan(L,ty,sar){ var A=outlook(L).filter(function(y){ return y.actif; }), R=lire(L), D=[], met=function(k){ if(D.indexOf(k)<0) D.push(k); }, X=(L||[]).filter(function(f){ return f&&!estO(f)&&!/annul/i.test(S(f.Etat)); }), M=X.filter(function(f){ return f.Etape==="MAI"&&motif(f.Motif).dem; });
   A.forEach(function(y){ y.pour.forEach(met); }); if(R) R.items.forEach(function(x){ met(x.k); });
   var clos=X.some(function(f){ return f.Etape==="MAI"?!!motif(f.Motif).fait:(/^E1[012]$/.test(S(f.Etape))||mairie(f))&&!M.some(function(d){ return Math.abs(Date.parse(d.Quand)-Date.parse(f.Quand))<36e5; }); });   /* le flux note aussi le mail de l'appli (E10) : le même, pas un autre */
   return {act:A,R:R,deja:D,reste:besoins(ty).filter(function(k){ return D.indexOf(k)<0&&!(sar&&k==="crémation"); }),clos:clos}; }
 /* l'appli a envoyé un mail, mais pas à toutes les mairies : l'inhumation manque (autre commune), ou l'acte seul est parti */
 function manque(b,cim){ var R=b.R; if(!R||b.act.length||b.clos) return []; var A=R.acte&&!R.items.some(function(x){ return /^acte /.test(x.k); })?["acte de décès","acte international"]:[], L=b.reste.filter(function(k){ return k==="inhumation"&&cim&&R.items.every(function(x){ return x.ou&&ck(x.ou)!==cc(cim); }); });
   if(A.length) return A.concat(L);
   return R.items.every(function(x){ return /^acte /.test(x.k); })?b.reste.filter(function(k){ return k!=="inhumation"||!cim||L.length; }):L; }
 /* ce qui reste, et à quelle mairie : l'inhumation se demande à celle du cimetière (CGCT R. 2213-31), le reste à celle qui a déjà reçu un mail → {dem (à cocher), ou, dit} */
 function suite(b,ty,cim,sc,ferme){ if(b.R&&b.R.acte&&manque(b,"").some(function(k){ return /^acte /.test(k); })){ var A=manque(b,ty==="Inhumation"?cim:""), I=A.indexOf("inhumation")>=0; return {dem:A,ou:"",dit:"acte de décès, à la mairie du décès"+(I?", et inhumation à la mairie"+deCom(cim):"")}; }
   var C=window.PFSCEL?PFSCEL.cleCommune:function(){ return ""; }, com=ty==="Inhumation"&&window.PFSCEL?cc(cim):"", O=b.act.map(function(y){ return y.ou; }).concat(b.R?[b.R.ou]:[]), nom=communeCim(cim)||S(cim).replace(/^cimeti[èe]re( communal)?( de | d['’]| du )?/i,"");
   var loin=!!com&&b.reste.indexOf("inhumation")>=0&&O.every(function(c){ return c&&C(c)!==com; }), ici=b.reste.filter(function(k){ return !loin||k!=="inhumation"; });
   if(!b.act.length&&b.R&&ici.length){ loin=!!com&&b.reste.indexOf("inhumation")>=0&&!!ferme&&C(ferme)!==com; ici=b.reste.filter(function(k){ return !loin||k!=="inhumation"; }); return {dem:ici.concat(sc&&b.deja.indexOf(SCEL)<0?[SCEL]:[]),ou:ferme||"",dit:ici.map(court).join(", ")+(ferme?" à la mairie"+deCom(ferme):"")}; }   /* l'acte seul est parti : la fermeture va là où le cercueil sera fermé */
   return {dem:ici.length?ici.concat(sc&&b.deja.indexOf(SCEL)<0?[SCEL]:[]):b.reste,ou:ici.length?O.filter(Boolean).pop()||"":nom,dit:ici.map(court).join(", ")+(loin?(ici.length?", puis inhumation":"inhumation,")+" à la mairie"+deCom(nom):"")}; }
 /* la tuile 🏛️ de la page du défunt : tout est demandé (dans l'appli, au téléphone ou par Outlook) ? sinon ce qui reste, si un mail est déjà parti */
 function tuile(L,ty,cim){ var b=bilan(L,ty), mq=manque(b,communeCim(cim)); if(mq.length) return {fait:false,reste:mq.filter(function(k){ return k!=="acte international"; })}; if(b.act.length&&b.reste.length&&!b.clos) return {fait:false,reste:b.reste};
   if((L||[]).some(function(f){ return !estO(f)&&/mairie/i.test(S(f.Libelle)+" "+S(f.Motif))&&!/annul/i.test(S(f.Etat)); })) return {fait:true,reste:[]};
   return {fait:!!(b.act.length&&ty),reste:[]}; }
 var court=function(k){ return k===FERM?"fermeture":k===ACTE?"acte de décès":k; }, maj1=function(s){ return s.charAt(0).toUpperCase()+s.slice(1); };
 var etDe=function(L){ return L.length>1?L.slice(0,-1).join(", ")+" et "+L[L.length-1]:L[0]||""; };
 var aCom=function(c){ return !c?"à la mairie":/^le /i.test(c)?"au "+c.slice(3):/^les /i.test(c)?"aux "+c.slice(4):"à "+c; };
 var deCom=function(c){ return !c?"":(/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(c)?" d'":" de ")+c; };
 /* « Décès déclaré à Forbach », « Fermeture demandée à Forbach » */
 function dejaDit(b){ var D=b.deja.filter(function(k){ return !/^acte /.test(k)&&k!==SCEL; }).map(court), ou=b.act.filter(function(y){ return y.ou; }).pop()||b.R, a=!b.act.length&&b.R&&parMairie(b.R).length>1?"":" "+aCom(ou?ou.ou:"");
   return D.length?maj1(etDe(D))+" demandée"+(D.length>1?"s":"")+a:b.deja.indexOf(ACTE)>=0?"Décès déclaré"+a:"Un mail est déjà parti"+a; }
 /* noter un mail : sorte « 1 » (il compte) ou « non » (pas pour ce défunt). Personne n'est noté. */
 async function noterMail(x,m,pour,sorte,o){ var non=sorte!=="1", r=await PFJOURNAL.noter({nom:x.nom,dossierId:x.dossierId,etape:"MAI",etat:non?"Annulé":"Fait",par:false,quand:m.le,origine:"Mail contact@",
     libelle:"Mail à la mairie"+deCom(m.ou)+(non?" : pas pour ce dossier":pour.length?" : "+pour.join(", "):""),motif:"outlook="+sorte+";ou="+m.ou+";pour="+pour.join(",")+";le="+m.cle},{jeton:o.jeton,direct:true}); return r.f; }
 async function journal(o){ if(o.demo||PFJOURNAL.demo()) return PFJOURNAL.demoLignes(); return (await tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,DossierID,Etape,Libelle,Etat,Motif,Preuve,Par,Quand)&$top=999",await o.jeton(["Sites.Read.All"]))).map(function(x){ var y=x.fields||{}; y._id=x.id; return y; }); }
 /* changer ce qui a été noté pour ce mail et ce défunt (toutes ses lignes : deux postes ont pu l'écrire en même temps) → les lignes changées */
 async function changerMail(nom,cleM,etat,sorte,o){ var k=cle(nom), L=outlook(await journal(o)).filter(function(y){ return y.cle===cleM&&y.sorte!=="vide"&&(!nom||cle(y.nom)===k); }), out=[];
   for(var i=0;i<L.length;i++){ var c={Etat:etat,Motif:L[i].f.Motif.replace(/^outlook=[^;]*/,"outlook="+sorte)}; await PFJOURNAL.changer(L[i].f._id,c,{jeton:o.jeton}); out.push(Object.assign(L[i].f,c)); } return out; }
 function css(){ if(document.getElementById("pfmaS")) return; var s=document.createElement("style"); s.id="pfmaS";
  s.textContent=".pfma{padding:18px 22px;margin:14px 0}.pfma h2{margin:0}.pfma>p{margin:2px 0 8px;color:#5b6b85;font-size:15px}.pfmaL{display:flex;align-items:center;gap:14px;min-height:56px;border-top:1px solid #f0f0f2}.pfmaL i{font-style:normal;font-size:22px;width:28px;text-align:center}.pfmaL b{flex:1;min-width:0;font-size:17px;font-weight:600}.pfmaL b small{display:block;font-weight:400;font-size:14px;color:#5b6b85}"
   +".pfma button,.pfma a.rl{font:inherit;font-weight:650;font-size:16px;min-height:44px;border-radius:12px;padding:0 16px;cursor:pointer;border:1.5px solid #d2d2d7;background:#fff;color:#0071e3;text-decoration:none;display:inline-flex;align-items:center}.pfma .an{border:0;color:#5b6b85;font-weight:500;padding:0 8px}.pfma a.rl{margin-top:12px;border-color:#0071e3}.pfma .tt{color:#187a33;font-weight:700;margin:12px 0 0;font-size:17px}.pfmaM{color:#8a5a00!important;font-weight:600}.pfmaM:empty{display:none}.pfmaL.rem b{color:#8e8e93;text-decoration:line-through}.pfmaL.rem b small{text-decoration:none}.pfma h2+.pfmaL{border-top:0}@media(max-width:600px){.pfma{padding:16px}}";
  document.head.appendChild(s); }
 var REMIS={};   /* les mails annulés pendant cette visite : « Remettre » reste sous la main */
 /* la carte de la page du défunt ; o = {nom, dossierId, jou, nomDe, jeton, lien (mairie.html déjà rempli), apres, ty, cim, sc (scellés utiles), passe (obsèques finies)} */
 function carte(el,o){ if(!el) return; var R=lire(o.jou), N=o.nomDe||S, O=outlook(o.jou).filter(function(y){ return y.actif||(y.sorte==="1"&&REMIS[y.cle]); }); if(!R&&!O.length){ el.hidden=true; el.innerHTML=""; return; } css(); el.hidden=false; el.className="card pfma";
   var B=bilan(o.jou,o.ty,SAR.test(o.crema)), cimC=o.ty==="Inhumation"?communeCim(o.cim):"", MQ=manque(B,cimC), GM=R?parMairie(R):[], ous=O.map(function(y){ return y.ou; }).filter(function(c,i,L){ return c&&L.indexOf(c)===i; }), un=R?R.ou:ous.length===1?ous[0]:"";
   var mails=O.map(function(y,i){ return '<div class="pfmaL'+(y.actif?"":" rem")+'"><i>✉️</i><b>'+esc(y.pour.length?maj1(y.pour.map(court).join(", ")):"Mail à la mairie")+'<small>'+(y.actif?"parti d'Outlook":"annulé, parti d'Outlook")+(y.ou&&y.ou!==un?" "+esc(aCom(y.ou)):"")+" "+esc(quand(y.le))+'</small></b><button type="button" class="an" data-mo="'+i+'" aria-label="'+(y.actif?"Annuler":"Remettre")+' le mail '+esc(quand(y.le))+'">'+(y.actif?"Annuler":"Remettre")+'</button></div>'; }).join("");
   var U=(B.act.length&&B.reste.length&&!B.clos||MQ.length)&&o.lien&&!o.passe?suite(B,o.ty,MQ.length?cimC||o.cim:o.cim,o.sc):null, plus=U?'<a class="rl" href="'+esc(o.lien+"&dem="+encodeURIComponent(U.dem.join(","))+(U.ou?"&ou="+encodeURIComponent(U.ou):""))+'">Reste à demander : '+esc(U.dit)+'</a>':"";
   if(!R) el.innerHTML='<h2>🏛️ Mairie'+esc(deCom(un))+'</h2>'+mails+plus+'<p class="pfmaM" role="status"></p>';
   else el.innerHTML='<h2>🏛️ Mairie'+(GM.length>1?"s"+esc(GM.map(function(g){ return deCom(g.ou); }).join(" et")):esc(deCom(R.ou)))+'</h2><p>Envoyé '+esc([quand(R.quand),N(R.par)].filter(Boolean).join(" · "))+(R.relance?"<br>Relancée "+esc([quand(R.relance.quand),N(R.relance.par)].filter(Boolean).join(" · ")):"")+'</p>'
    +mails+R.items.map(function(x){ return '<div class="pfmaL"><i>'+(x.recu?"✅":"⏳")+'</i><b>'+esc(x.l)+'<small>'+(x.recu?"reçu "+esc(quand(x.recu.quand,1))+(N(x.recu.par)?" · "+esc(N(x.recu.par)):""):"attendu"+(x.moyen?", demandé "+esc(x.moyen):""))+(GM.length>1&&x.ou?" · "+esc(x.ou):"")+'</small></b>'+(x.recu?'<button type="button" class="an" data-ma="non" data-k="'+esc(x.k)+'" aria-label="Annuler « reçu » : '+esc(x.l)+'">Annuler</button>':'<button type="button" data-ma="oui" data-k="'+esc(x.k)+'" aria-label="Reçu : '+esc(x.l)+'">✓ Reçu</button>')+'</div>'; }).join("")
    +(R.reste.length?(o.lien?GM.filter(function(g){ return encore(g.reste,o.passe).length; }).map(function(g){ return '<a class="rl" href="'+esc(o.lien+"&relance="+encodeURIComponent(encore(g.reste,o.passe).join(","))+(g.ou?"&ou="+encodeURIComponent(g.ou):"")+(g.reste.length<g.items.length?"&recu="+encodeURIComponent(g.items.filter(function(x){ return x.recu; }).map(function(x){ return x.k; }).join(",")):""))+'">Relancer '+(GM.length>1?esc(g.ou?aCom(g.ou).replace(/^à /,""):"la mairie"):"pour le reste")+'</a>'; }).join(" "):""):(MQ.length?"":'<p class="tt">✓ '+(GM.length>1?"Les mairies ont":"La mairie a")+' tout envoyé</p>'))+(SAR.test(o.crema)?'<p style="margin:12px 0 0"><b>Sarrebruck, à vérifier par le conseiller</b><br>Sortie du corps hors de France, autorisation de crémation, papiers du crématorium. L\'accord de la mairie ne les remplace pas.</p>':"")+(plus?"<div>"+plus+"</div>":"")+'<p class="pfmaM" role="status"></p>';
   el.onclick=async function(e){ var mo=e.target.closest("[data-mo]"), b=e.target.closest("[data-ma]"); if(mo&&!mo.disabled){ var y=O[+mo.dataset.mo]; mo.disabled=true;
       try{ await changerMail(o.nom,y.cle,y.actif?"Annulé":"Fait","1",o); REMIS[y.cle]=1; if(o.apres) await o.apres(); }catch(x){ mo.disabled=false; el.querySelector(".pfmaM").textContent="⚠️ Pas enregistré : réessayez."; } return; }
     if(!b||b.disabled) return; b.disabled=true; var oui=b.dataset.ma==="oui", k=b.dataset.k;
     try{ await noter({nom:o.nom,dossierId:o.dossierId,libelle:(oui?"Reçu de la mairie : ":"Pas encore reçu de la mairie : ")+k,motif:"recu="+k,etat:oui?"Fait":"Annulé"},o); if(o.apres) await o.apres(); }
     catch(x){ b.disabled=false; el.querySelector(".pfmaM").textContent=x&&x.attente?"⚠️ Pas encore enregistré : cet ordinateur n'est pas relié à contact@. Ce sera fait dès qu'il sera relié.":"⚠️ Pas enregistré : réessayez."; } }; }

 /* ---------- l'accueil ---------- */
 function pJ(s){ return window.PFOBS?PFOBS.pJ(s):null; }
 /* ce qu'on demande d'habitude (même règle que mairie.html, ttDef) */
 function defaut(ty,sc){ var L=["acte de décès","acte international","fermeture du cercueil"]; if(ty==="Crémation"){ L.push("crémation"); if(sc) L.push("scellés"); } else if(ty==="Inhumation"){ L.push("inhumation"); if(sc==="sans famille") L.push("scellés"); } return L; }   /* sc : utiles ; « sans famille » = certains, même pour une inhumation */
 function aFaire(D){ var auj=new Date(); auj.setHours(0,0,0,0); var J={}, vus={}, out=[];
   D.jou.forEach(function(f){ var c=cle(f.Title); (J[c]=J[c]||[]).push(f); });
   D.info.slice().reverse().forEach(function(f){ var c=cle(f.Title); if(!c||vus[c]) return; vus[c]=1; var jl=J[c]||[], R=lire(jl), nom=sansTest(f.Title);
     var ds=["MEBDate","CeremonieLe","InhumLe","CremaLe"].map(function(k){ return pJ(f[k]); }).filter(Boolean), fin=ds.length?Math.max.apply(null,ds):0;
     var ty=/cr[ée]m/i.test(f.Obseques||"")?"Crémation":/inhum/i.test(f.Obseques||"")?"Inhumation":"";
     var cimC=ty==="Inhumation"?communeCim(f.Cimetiere,D.mairies):"", LF=window.PFOUVRE?PFOUVRE.lieu(f):{}, b=bilan(jl,ty,SAR.test(f.Crema)), partie=(b.act.length>0&&b.reste.length>0&&!b.clos||manque(b,cimC).length>0)&&fin>=auj;   /* 23/12 : un mail parti d'Outlook ne demandait qu'une partie */
     /* la porte qui ferme ; horaires inconnus : dit seulement dans les 3 jours d'avant */
     var porte=function(L,ou){ return window.PFOUVRE&&D.mairies?PFOUVRE.voir(f,L,D.mairies,D.maintenant||new Date(),ou).filter(function(x){ return x.k==="porte"||(x.k==="inconnu"&&x.avant-(D.maintenant||new Date())<3*864e5); })[0]||null:null; };
     /* le lieu a changé après la demande : fermeture et crémation vont à la mairie du lieu où le cercueil sera fermé */
     if(window.PFOUVRE&&fin>=auj){ var DM=jl.filter(function(x){ return x.Etape==="MAI"&&!/annul/i.test(S(x.Etat))&&!estO(x)&&/fermeture du cercueil|crémation/.test(motif(x.Motif).dem||""); }).sort(function(a,b){ return String(a.Quand).localeCompare(String(b.Quand)); }).pop(), vers=DM?PFOUVRE.change(f,motif(DM.Motif).ou):"";
       if(vers&&!jl.some(function(x){ return x.Etape==="MAI"&&!/annul/i.test(S(x.Etat))&&motif(x.Motif).lieu===vers&&x.Quand>DM.Quand; })){ out.push({k:"chg",nom:nom,f:f,ty:ty,de:motif(DM.Motif).ou,ou:vers,dem:liste(motif(DM.Motif).dem).filter(function(k){ return k===FERM||k==="crémation"; }),quand:0}); return; } }
     if(R&&!partie){ var GR=parMairie(R); for(var gi=0;gi<GR.length;gi++) if(relancer(GR[gi])) return; return; }
     function relancer(R){ var du=encore(R.reste,fin>0&&fin<auj&&!(ty==="Crémation"&&!pJ(f.CremaLe))); if(!du.length) return; var der=Date.parse(R.relance?R.relance.quand:R.quand); if(!der||Date.now()-der>30*864e5) return;
       /* 22/12 : la veille à partir de 16 h et le jour même, on n'attend plus les 2 jours. 23/12 : dans la vue d'ensemble seulement (o.veille) ; l'accueil ne bouge pas */
       var pd=ds.filter(function(d){ return d>=auj; }), dem=new Date(auj); dem.setDate(dem.getDate()+1); var p1=pd.length?Math.min.apply(null,pd):0, v=!D.veille||!p1||p1>+dem?null:p1<+dem?0:new Date().getHours()>=16?1:null;
       var po=porte(du,R.ou), der1=!!po&&po.k==="porte"&&(!po.fin||po.fin.toDateString()===(D.maintenant||new Date()).toDateString())&&(D.maintenant||new Date())-der>=2*36e5;
       if(v===null&&!der1&&Date.now()-der<2*864e5) return;
       out.push({k:"rel",porte:der1||v!==null||Date.now()-der>=2*864e5?po:null,nom:nom,f:f,R:Object.assign({},R,{reste:du}),ty:ty,veille:v,quand:p1||0}); return true; }
     if(!ty||!fin||fin<auj||(D.depuis&&D.depuis(f)<DEBUT)) return;
     if(!partie&&jl.some(function(x){ return !estO(x)&&!/annul/i.test(S(x.Etat))&&(x.Etape==="MAI"||/^E1[012]$/.test(S(x.Etape))||mairie(x)); })) return;   /* déjà demandé, dans l'appli ou par un mail de contact@ */
     var sc=window.PFSCEL?PFSCEL.utile({type:ty,repos:f.Repos,notes:f.Notes||"",cim:f.Cimetiere,pf:f.PresenceFamille}).utile:ty==="Crémation";
     if(b.act.length&&!partie) return;   /* tout est demandé, par un ou plusieurs mails partis d'Outlook */
     var u=partie?suite(b,ty,b.act.length?f.Cimetiere:cimC||f.Cimetiere,sc,LF.commune):null;
     var sq=sc&&ty==="Inhumation"&&/^non/i.test(f.PresenceFamille||"")?"sans famille":sc; out.push({k:"env",nom:nom,f:f,ty:ty,sc:sc,b:partie?b:null,u:u,porte:porte(b.reste,u?u.ou:""),L:defaut(ty,sq),deux:!partie&&cimC&&window.PFOUVRE?PFOUVRE.partage(f,defaut(ty,sq),{cim:cimC}):[],reste:b.reste,vus:outlook(jl).filter(function(y){ return y.sorte!=="vide"; }).map(function(y){ return y.cle; }),quand:Math.min.apply(null,ds.filter(function(d){ return d>=auj; }))}); });
   return out.sort(function(a,b){ return RG[a.k]-RG[b.k]||(limite(a)-limite(b))||(a.quand||0)-(b.quand||0); }); }
 var RG={chg:0,rel:1,env:2};
 /* ⏰ la mairie qui ferme d'abord ; pas de porte qui ferme = comme avant */
 function limite(x){ return x.porte&&x.porte.k==="porte"?+(x.porte.lim||0):9e15; }
 /* plus de porte, ou plus la bonne mairie : à régler aujourd'hui */
 var soir=function(){ var d=new Date(); d.setHours(23,59,0,0); return d; };
 function limT(x){ return x.porte&&x.porte.k==="porte"?' data-auj data-lim="'+(x.porte.lim||soir()).toISOString()+'"':""; }   /* data-auj (30/12) : sans lui, la mairie qui ferme bientôt se cachait, et pas les autres */
 var portT=function(x){ var p=x.porte&&PFOUVRE.phrase(x.porte); return p?'<span class="dit">'+(p.ferme||x.porte.k==="inconnu"?"📞":"⏰")+' <strong style="color:#1d1d1f">'+esc(x.k==="rel"?p.titre.replace("À demander","À relancer"):p.titre)+'</strong><br>'+esc(p.suite)+(p.ferme&&x.porte.tel?" "+esc(x.porte.tel):"")+(p.note&&x.porte.k==="porte"?"<br>"+esc(p.note):"")+"</span>":""; };
 async function tout(u,t){ var L=[]; while(u){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok) throw new Error(r.status); var j=await r.json(); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 function exemples(partis){ var j=function(n){ var d=new Date(); d.setDate(d.getDate()+n); return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear(); };
   if(partis) return {info:[["Odile DÉMO","Madame",3],["Louis ESSAI","Monsieur",4],["Alice SPÉCIMEN","Madame",5]].map(function(x){ return {Title:x[0],Civilite:x[1],Obseques:"Crémation",Crema:"Sarrebruck",CremaLe:j(x[2]),MEBDate:j(x[2]-1),Repos:"Behren",PresenceFamille:"Non"}; }).reverse(),jou:[]};
   return {info:[{Title:"Paul MODÈLE",Civilite:"Monsieur",Obseques:"Crémation",Crema:"Saint-Avold",CremaLe:j(3),MEBDate:j(2),Repos:"Behren",PresenceFamille:"Non"}],jou:[]}; }
 var BOITE="contact@pf-burkhard.fr", GR="https://graph.microsoft.com/v1.0/";
 /* ---------- 📬 la réponse de la mairie ---------- */
 var debut=function(t){ return S(String(t||"").replace(/^\s*(bonjour|bonsoir|madame|monsieur|mesdames|messieurs|cher[es]*|,|\/|\s)+/i,"")).replace(/^./,function(c){ return c.toUpperCase(); }).slice(0,110); };
 /* 29/12/2026 : la réponse dite en une action (lib/mairie-dit.js) ; pas sûr = ses mots, comme avant */
 var agir=function(t,pj,R,le){ return window.PFMAIDIT&&PFMAIDIT.ouvert(le)?PFMAIDIT.lire(t,{pj:pj,debut:true,attendus:R.reste||[]}):null; };
 /* « Reçu » a été touché : la réponse est réglée (annulé = elle revient) */
 var rangee=function(x,L){ if(!x.a||x.a.t!=="recu") return false; var R=lire(L.filter(function(f){ return cle(f.Title)===cle(x.nom); })); return !!R&&x.a.actes.every(function(k){ return R.reste.indexOf(k)<0; }); };
 async function lireReponses(o,D){ var J={}, C=[]; D.jou.forEach(function(f){ if(f.Etape==="MAI"){ var c=cle(f.Title); (J[c]=J[c]||[]).push(f); } });
   Object.keys(J).forEach(function(c){ var T=lire(J[c]); if(T) parMairie(T).forEach(function(R){ if(R.convs.length&&Date.now()-Date.parse(R.relance?R.relance.quand:R.quand)<30*864e5) C.push({nom:sansTest(J[c][0].Title),id:J[c][0].DossierID,R:R}); }); });   /* chaque mairie a son fil : la réponse de l'une ne se perd pas quand on écrit à l'autre */
   if(!C.length) return []; var t=await o.jeton(["Mail.ReadWrite"]), out=[];
   for(var i=0;i<C.length&&i<15;i++){ try{ var M=[]; for(var k=0;k<C[i].R.convs.length;k++) M=M.concat(await PFPRIVE.suite({get:async function(u){ return {value:await tout(u,t)}; },url:GR+"me/messages?$filter="+encodeURIComponent("conversationId eq '"+C[i].R.convs[k].replace(/'/g,"''")+"'")+"&$top=50",sel:"id,from,receivedDateTime,bodyPreview,hasAttachments,isDraft,subject,parentFolderId"}));   /* 27/12 : « personnel », « privé » : seul l'objet est lu */
       
       M=M.filter(function(m){ return !m.isDraft&&m.from&&m.from.emailAddress; }).sort(function(a,b){ return String(b.receivedDateTime).localeCompare(String(a.receivedDateTime)); });
       var m=M[0]; if(!m||(!o.test&&String(m.from.emailAddress.address).toLowerCase()===BOITE)||Date.parse(m.receivedDateTime)<=Date.parse(C[i].R.quand)+(o.test?6e4:0)||(C[i].R.vu&&Date.parse(m.receivedDateTime)<=Date.parse(C[i].R.vu))) continue;   /* le dernier mot est à nous, ou déjà réglé */
       out.push({k:"rep",nom:C[i].nom,f:{DossierID:C[i].id},R:C[i].R,id:m.id,dit:debut(m.bodyPreview),pj:m.hasAttachments,a:agir(m.bodyPreview,m.hasAttachments,C[i].R,m.receivedDateTime)}); }catch(e){ console.warn("réponse mairie",e); } }
   return out; }
 function exReponse(J){ return J.some(function(f){ return f.Etape==="MAI"&&/vu=1/.test(f.Motif)&&/EXEMPLE/.test(f.Title); })?[]:[{k:"rep",nom:"Jeanne EXEMPLE",f:{},R:{ou:"Exempleville",items:[{k:"acte de décès"},{k:"fermeture du cercueil"}]},id:"demo",dit:"Il manque le certificat de décès.",a:agir("Il manque le certificat de décès.",false,{})}]; }

 /* o = {box, demo, test, jeton, veille, muet (jeton sans jamais ouvrir de fenêtre), outlook (exemples : les mails de window.PFBOITE)} */
 function monter(o){ var box=o.box, D=null, L=[], V=[], RP=[]; if(!box||!window.PFJOURNAL) return null; var qs=o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):"", h=function(P){ return "#"+P.filter(function(x){ return x[1]; }).map(function(x){ return x[0]+"="+encodeURIComponent(x[1]); }).join("&"); };
   var Q={}, EN={}, MIENS=[], MAILS=[], T=[], PT={}, HT=null, pret=false, tour=0, suivi=0, vu=0, minuteur=0;   /* Q : les questions · EN : lignes en cours de notation · MIENS : ce que cette page vient d'écrire · T, PT : les défunts récents */
   var FOND=Object.assign({},o,{jeton:o.muet||o.jeton});   /* ce qui se fait tout seul n'ouvre jamais de fenêtre Microsoft */
   if(o.demo&&o.outlook) window.PFBOITE=Object.assign({mails:[],scans:{},lus:{},attente:1500},window.PFBOITE,{relire:function(){ return suivre(); }});
   /* le Journal, avec ce que cette page vient d'écrire : une lecture partie juste avant ne l'efface pas */
   function jou(){ MIENS=MIENS.filter(function(f){ return Date.now()-f._t<3*6e4; }); return D.jou.map(function(f){ return MIENS.filter(function(y){ return y._id&&y._id===f._id; })[0]||f; }).concat(MIENS.filter(function(y){ return !D.jou.some(function(f){ return f._id===y._id; }); })); }
   function retenir(f){ if(!f) return; f._t=Date.now(); MIENS=MIENS.filter(function(y){ return y._id!==f._id; }).concat(f); var n=sansTest(f.Title), P=window.PFFAITS; if(!Array.isArray(P)) return;   /* « ✓ n faites » */
     P=P.filter(function(y){ return !(cle(y.nom)===cle(n)&&y.quoi===f.Libelle); }); if(f.Etat==="Fait"&&new Date(f.Quand).toDateString()===new Date().toDateString()) P.push({nom:n,quoi:f.Libelle}); window.PFFAITS=P; if(window.PFJEU) PFJEU.ranger(true); }
   function question(q){ var R=q.reste.map(court), a="Un mail est parti "+aCom(q.m.ou)+" "+quand(q.m.le).replace(/^aujourd'hui /,"").replace(/ (?=h|\d)/g,"\u00a0")+(q.type==="faux"?", avec un scan au nom de "+q.m.faux.prenom+" "+q.m.faux.nom:"")+". "; a=q.m.lien?'<a href="'+esc(q.m.lien)+'" target="_blank" rel="noopener">Un mail</a>'+esc(a.slice(7)):esc(a);
     return a+esc(q.type==="faux"?"C'est bon\u00a0?":q.type==="nom"?"C'est pour "+etDe(R.map(function(k){ return (/^[aeiou]/.test(k)?"son ":"sa ")+k; }))+"\u00a0?":maj1(etDe(R))+" demandée"+(R.length>1?"s":"")+(q.pour.length?" aussi":"")+"\u00a0?"); }
   function dessiner(){ if(!pret||!D) return; L=aFaire({info:D.info,jou:jou(),depuis:D.depuis,veille:!!o.veille,mairies:D.mairies}); var a=function(x,y){ return cle(x.nom)===cle(y.nom); };
      /* une seule ligne « mairie » par défunt : sa réponse d'abord, puis le mail prêt.
         23/12 (l'agence : « les scans, t'as pas besoin de les mettre dedans ») : les scans restent dans « Scans à ranger » et sur la page mairie */
      var RV=RP.filter(function(x){ return !rangee(x,jou()); }); V=RV.concat(L.filter(function(x){ return !(x.k==="env"&&EN[cle(x.nom)])&&!RV.some(function(y){ return a(x,y); }); }).slice(0,3));
      var ht=V.map(function(x,i){
      if(x.k==="rep"&&x.a){ var dm=x.a.t==="demande", pour=(x.R.items||[]).map(function(y){ return y.k; }), pm=dm?PFMAIDIT.parMail(x.a.papiers,pour):[], voir='mairie.html'+qs+h([["defunt",x.nom],["rep",x.id],["ou",x.R.ou],["pour",pour.join(",")]]);
        return '<div data-id="mai-r'+i+'" data-cle="rep:'+esc(x.id)+'"><i>🏛️</i><div><b>'+esc(x.nom)+' : la mairie '+esc(PFMAIDIT.phrase(x.a))+'</b>'+(dm&&x.a.papiers.length>2?'<span class="dit">'+esc(x.a.papiers.join(", "))+'</span>':"")+'</div><div class="ac"><a class="pr" href="'+voir+'">'+(!dm?"Voir":pm.length?"Relire et envoyer":"Répondre")+'</a>'+(dm?'<button data-fin data-comment="Rien à répondre" data-mad="'+i+'">Réglé</button>':'<button type="button" data-mrc="'+i+'">Reçu</button>')+'</div></div>'; }
      if(x.k==="rep") return '<div data-id="mai-r'+i+'" data-cle="rep:'+esc(x.id)+'"><i>🏛️</i><div><b>'+esc(x.nom)+' : la mairie'+(x.R.ou?(/^[aeiouyéèê]/i.test(x.R.ou)?" d'":" de ")+esc(x.R.ou):"")+' a répondu</b><span>'+esc(x.dit||"")+(x.pj?" 📎":"")+'</span></div><div class="ac"><a class="pr" href="mairie.html'+qs+h([["defunt",x.nom],["rep",x.id],["ou",x.R.ou]])+'">Répondre</a><button data-fin data-comment="Rien à répondre" data-mad="'+i+'">Réglé</button></div></div>';
      if(x.k==="chg") return '<div data-court="Mairie : le lieu a changé" data-id="mai-'+i+'" data-cle="chg:'+esc(cle(x.nom))+'" data-lim="'+soir().toISOString()+'"><i>🏛️</i><div><b>'+esc(x.nom)+' : ce n\'est plus la même mairie</b><span>Demandé '+esc(aCom(x.de))+'. Le cercueil sera fermé '+esc(aCom(x.ou))+'.</span></div><div class="ac"><a class="pr" href="mairie.html'+qs+h([["defunt",x.nom],["type",x.ty],["demande","tt"],["dem",x.dem.join(",")],["ou",x.ou]])+'">Écrire '+esc(aCom(x.ou))+'</a><button type="button" data-voulu="'+i+'">C\'est voulu</button></div></div>';
      if(x.k==="rel") return '<div data-court="'+esc("Mairie, attendu : "+x.R.reste.slice(0,2).map(court).join(", ")+(x.R.reste.length>2?" +"+(x.R.reste.length-2):""))+'" data-id="mai-'+i+'" data-cle="'+x.k+':'+esc(cle(x.nom))+'"'+(x.veille!=null?' data-veille="'+x.veille+'" data-lim="'+new Date(x.quand+8*36e5).toISOString()+'"':limT(x))+'><i>🏛️</i><div><b>'+esc(x.nom)+' : la mairie'+(x.R.plus?esc(deCom(x.R.ou)):"")+' n\'a pas tout envoyé</b><span>Attendu : '+esc(x.R.reste.slice(0,2).join(", "))+(x.R.reste.length>2?" +"+(x.R.reste.length-2):"")+'</span>'+portT(x)+'</div><div class="ac"><button type="button" class="trP" data-mar="'+i+'">Reçu</button></div></div>';
      var c=x.ty==="Inhumation"?S(x.f.Cimetiere):"", q=Q[cle(x.nom)], tete='<div data-id="mai-'+i+'" data-cle="'+x.k+':'+esc(cle(x.nom))+'"'+limT(x)+'><i>🏛️</i><div><b>'+esc(x.nom)+' : mail à la mairie'; x.q=q&&x.vus.indexOf(q.m.cle)<0?q:null;
      /* un mail est parti d'Outlook, pas sûr : elle demande */
      if(x.q) return tete+' parti&nbsp;?</b><span class="maQ">'+question(q)+'</span></div><div class="ac"><button type="button" class="trP" data-maq="oui" data-i="'+i+'">Oui</button><button type="button" data-maq="non" data-i="'+i+'">Non</button><button data-fin data-mad="'+i+'">Déjà fait</button></div></div>';
      /* une partie seulement est demandée : ce qui reste */
      return tete.replace("<div ",'<div data-court="'+esc(x.u?"Mairie, il reste : "+x.u.dit:"Accord de la mairie")+'" ')+'</b><span>'+(x.b?esc(dejaDit(x.b)+". Reste : "+x.u.dit):x.deux.length>1?"2 mails prêts"+esc(" : "+x.deux.map(function(g){ return g.ou; }).join(" et ")):x.L.length+' demandes à envoyer')+'</span>'+portT(x)+'</div><div class="ac"><a class="pr" href="mairie.html'+qs+h([["defunt",x.nom],["type",x.ty],["scel",x.sc?"1":"0"],["demande","tt"],["cim",c],["dem",x.b?x.u.dem.join(","):""],["ou",x.b?x.u.ou:""]])+'">Relire et envoyer</a><button type="button" data-mad="'+i+'">Demandé</button></div></div>'; }).join("");
      if(ht!==HT){ HT=ht; box.innerHTML=ht; } }

   /* ---------- ✉️ les mails partis d'Outlook ---------- */
   function defunts(){ T=[]; PT={}; D.info.slice().reverse().forEach(function(f){ var c=cle(f.Title); if(!c||PT[c]||(f._cree&&Date.now()-Date.parse(f._cree)>60*864e5)) return; var d=PFPARTIS.gens([{titre:sansTest(f.Title),nee:f.NeeNom,civ:f.Civilite}])[0]; if(d){ PT[c]=d; T.push(d); } }); }
   function chercher(){ var pris={}, non={}; outlook(jou()).forEach(function(y){ if(y.actif) pris[y.cle]=PT[cle(y.nom)]||null; else if(y.sorte==="non") non[y.cle]=(non[y.cle]||0)+1; }); return {pris:pris,non:non,lignes:aFaire({info:D.info,jou:jou(),depuis:D.depuis,veille:!!o.veille}).filter(function(x){ return x.k==="env"&&PT[cle(x.nom)]; }).map(function(x){ var f=x.f, cr=Date.parse(f._cree)||Date.now()-4*864e5, dc=pJ(f.Deces);
        return {k:cle(x.nom),x:x,d:PT[cle(x.nom)],ty:x.ty,cim:window.PFSCEL&&x.ty==="Inhumation"?PFSCEL.cleCim(f.Cimetiere):"",repos:window.PFSCEL?PFSCEL.lieu(f).commune||PFSCEL.communeRepos(f.Repos):"",besoin:x.reste,vus:x.vus,de:dc?Math.min(+dc,cr):cr-4*864e5}; }),
      tous:T,notes:outlook(jou()).filter(function(y){ return y.actif&&Date.now()-Date.parse(y.le)<2*864e5; }).map(function(y){ return y.cle; }),jeton:FOND.jeton,test:o.test,
      demo:o.demo?{mairies:[["Exempleville","etat.civil@exempleville.example"]],mails:PFBOITE.mails,lus:PFBOITE.lus,scans:PFBOITE.scans,attente:PFBOITE.attente}:null}; }
   function prendre(r,X){ X.lignes.forEach(function(x){ var y=r.R[x.k]; Q[x.k]=y.question; if(y.fini) EN[x.k]=1; }); }
   /* ce qui est sûr : relire le Journal (un autre poste vient peut-être de le faire), écrire, puis vérifier qu'il n'y a qu'une ligne */
   async function noterSurs(r,X){ var N=[]; X.lignes.forEach(function(x){ r.R[x.k].surs.forEach(function(s){ N.push({x:x.x,k:x.k,m:s.m,pour:s.pour}); }); }); if(!N.length) return;
     var F=[], faire=async function(){ var J=outlook(await journal(FOND)); for(var i=0;i<N.length;i++){ var n=N[i], la=J.filter(function(y){ return y.cle===n.m.cle&&y.sorte!=="vide"&&cle(y.nom)===n.k; })[0]; if(la){ retenir(la.f); continue; }
         var f=await noterMail(perso(n.x),n.m,n.pour,"1",FOND); retenir(f); F.push({nom:n.x.nom,cle:n.m.cle,f:f}); } };
     try{ await (navigator.locks&&navigator.locks.request?navigator.locks.request("pfb-mails-partis",faire):faire()); }catch(e){ console.warn("mail parti, pas noté",e); }
     N.forEach(function(n){ delete EN[n.k]; }); dessiner(); annoncer(F); if(F.length&&!o.demo) setTimeout(function(){ doublons(F).catch(function(e){ console.warn("doublon",e); }); },2500); }
   /* deux postes à la même seconde : la première ligne écrite reste, l'autre est ignorée */
   async function doublons(F){ var J=outlook(await journal(FOND)); for(var i=0;i<F.length;i++){ var L=J.filter(function(y){ return y.cle===F[i].cle&&y.actif&&cle(y.nom)===cle(F[i].nom); }).sort(function(a,b){ return a.f._id-b.f._id; });
       if(L.length>1&&L.slice(1).some(function(y){ return y.f._id===F[i].f._id; })){ var c={Etat:"Annulé",Motif:F[i].f.Motif.replace(/^outlook=1/,"outlook=vide")}; await PFJOURNAL.changer(F[i].f._id,c,{jeton:FOND.jeton}); retenir(L[0].f); retenir(Object.assign({},F[i].f,c)); } } }
   var perso=function(x){ return {nom:x.nom,dossierId:+x.f.DossierID||0}; };
   async function defaire(n,sorte){ (await changerMail(n.nom,n.cle,"Annulé",sorte,o)).forEach(retenir); rejuger(); }
   function annoncer(F){ if(!F.length||!window.PFPLUS) return; if(F.length===1){ PFPLUS.annulable("✓ "+F[0].nom+" : mail à la mairie parti d'Outlook",function(){ return defaire(F[0],"1"); }); return; }
     PFPLUS.annulable("✓ "+F.length+" mails à la mairie partis d'Outlook",function(){ PFPLUS.question({titre:"Lequel n'est pas le bon ?",choix:F.map(function(n){ return {t:n.nom,dit:"✓ Annulé",fn:async function(){ await defaire(n,"1"); }}; })}); return false; }); }
   /* après une réponse : le même calcul, sans rien relire */
   function rejuger(){ if(window.PFPARTIS&&MAILS.length){ var X=chercher(), r=PFPARTIS.revoir(X,MAILS); X.lignes.forEach(function(x){ Q[x.k]=r.R[x.k].question; }); } dessiner(); }
   async function repondre(x,oui){ var q=x.q, nom=q.type!=="contenu", U=q.pour.concat(oui?q.reste:[]).filter(function(k,i,L){ return L.indexOf(k)===i; }), f=await noterMail(perso(x),q.m,oui||!nom?U:[],oui||!nom?"1":"non",o); retenir(f); rejuger();
     if(window.PFPLUS) PFPLUS.annulable(oui?"✓ "+x.nom+" : mail à la mairie, c'est noté":q.type==="nom"?"✓ Pas pour "+x.nom+", c'est noté":"✓ "+x.nom+" : c'est noté",function(){ return defaire({nom:x.nom,cle:q.m.cle},"vide"); }); }
   /* un passage : les mails, puis les scans qu'il faut lire. dit() = la liste peut s'afficher. Jamais une erreur à l'écran : la ligne reste comme d'habitude. */
   async function passage(dit){ if(!window.PFPARTIS||!D||(o.demo&&!o.outlook)) return; defunts(); var X=chercher(), r=await PFPARTIS.voir(X); if(!r) return; MAILS=r.mails; prendre(r,X); dit(); dessiner(); await noterSurs(r,X);
     if(r.revenus.length){ for(var i=0;i<r.revenus.length;i++) (await changerMail("",r.revenus[i].cle,"Annulé","refus",FOND)).forEach(retenir); dessiner(); }
     if(r.lire.length){ X=chercher(); r=await PFPARTIS.lireScans(r.lire,X,MAILS); prendre(r,X); dessiner(); await noterSurs(r,X); }
     clearTimeout(minuteur); if(r.apres) minuteur=setTimeout(suivre,r.apres+1500); }
   function suivre(dit){ dit=typeof dit==="function"?dit:function(){}; if(suivi&&Date.now()-suivi<12e4){ dit(); return Promise.resolve(); } var moi=suivi=vu=Date.now(); return passage(dit).catch(function(e){ console.warn("mails partis",e); }).then(function(){ if(suivi===moi) suivi=0; dit(); }); }

   async function charger(){ if(tour&&Date.now()-tour<12e4) return; var moi=tour=Date.now(); try{
      var hor=o.demo?null:window.PFOUVRE?PFOUVRE.annuaire(FOND.jeton).catch(function(e){ console.warn("horaires des mairies",e); return function(){ return null; }; }):null;   /* pas lus : « Horaires inconnus, appelez la mairie », jamais « ouvert » */
      if(o.demo){ D=exemples(o.outlook); if(window.PFOUVRE&&!o.outlook) D.mairies=function(c){ return c?{c:c,h:PFOUVRE.exemple(),tel:""}:null; }; D.jou=PFJOURNAL.demoLignes?PFJOURNAL.demoLignes():[]; RP=o.outlook?[]:exReponse(D.jou); }
      else { var t=await o.jeton(["Sites.Read.All"]), R=await Promise.all([tout(G+"InfoDossier/items?$expand=fields&$top=999",t),tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,DossierID,Etape,Libelle,Etat,Motif,Preuve,Par,Quand)&$top=999",t)]);
        var f=function(L){ return L.map(function(x){ var y=x.fields||{}; y._cree=x.createdDateTime; y._id=x.id; return y; }).filter(function(y){ return o.test?/SUPPRIMER/i.test(S(y.Title)):!/SUPPRIMER/i.test(S(y.Title)); }); };
        D={info:f(R[0]),jou:f(R[1]),depuis:function(y){ return Date.parse(y._cree)||0; }}; }
      /* les mails d'abord, 4 secondes au plus : une ligne déjà réglée ne se montre pas */
      var fin; await new Promise(function(ok){ setTimeout(ok,4000); fin=suivre(ok); });
      if(hor) D.mairies=await Promise.race([hor,new Promise(function(ok){ setTimeout(ok,1500); })])||null;
      pret=true; dessiner(); if(hor&&!D.mairies) hor.then(function(m){ if(m){ D.mairies=m; dessiner(); } }); (window.PFVERIF=window.PFVERIF||{}).mairie=Date.now(); if(window.PFLU) PFLU.ok(box.id); if(o.demo) return;
      try{ RP=await lireReponses(o,D); dessiner(); }catch(e){ console.warn("réponses mairie",e); }
      await fin; }catch(e){ console.warn("mairie",e); if(window.PFLU) PFLU.ko(box.id); } finally{ if(tour===moi) tour=0; } }
   function annuler(dit,f){ if(!window.PFPLUS||!f||!f._id) return; PFPLUS.annulable("✓ "+dit,async function(){ await PFJOURNAL.changer(f._id,{Etat:"Annulé"},{jeton:o.jeton}); retenir(Object.assign({},f,{Etat:"Annulé"})); dessiner(); }); }
   var rate=function(b,y){ b.disabled=false; HT=null; var s=b.closest("[data-id]").querySelector("span"); s.className="dit"; s.textContent=y&&y.attente?"⚠️ Cet ordinateur n'est pas relié à contact@ : ce sera noté dès qu'il sera relié.":"⚠️ Pas noté : réessayez"; };
   box.addEventListener("click",async function(e){ var q=e.target.closest("[data-maq]"), b=e.target.closest("[data-mad]"), rc=e.target.closest("[data-mar],[data-mrc]");
     /* 29/12/2026 (l'agence : « des fois on les demande direct via la boîte mail… faut encore qu'on simplifie ») : « Demandé » et « Reçu » en un toucher, chacun s'annule */
     if(rc){ var xr=V[+(rc.dataset.mar||rc.dataset.mrc)], rL=rc.dataset.mrc?xr.a.actes:xr.R.reste; if(rc.disabled) return; rc.disabled=true; try{ var rr=await noter({nom:xr.nom,dossierId:+xr.f.DossierID||0,libelle:"Reçu de la mairie : "+rL.join(", "),motif:"recu="+rL.join(",")},o); retenir(rr&&rr.f); dessiner(); annuler(xr.nom+" : reçu de la mairie",rr&&rr.f); }catch(y){ rate(rc,y); } return; }
     var vl=e.target.closest("[data-voulu]"); if(vl){ var xv=V[+vl.dataset.voulu]; if(vl.disabled) return; vl.disabled=true; try{ var rv=await noter({nom:xv.nom,dossierId:+xv.f.DossierID||0,libelle:"Mairie"+deCom(xv.de)+" gardée",motif:"lieu="+xv.ou},o); retenir(rv&&rv.f); dessiner(); annuler(xv.nom+" : on garde la mairie"+deCom(xv.de),rv&&rv.f); }catch(y){ rate(vl,y); } return; }
     if(q){ var B=q.parentNode.querySelectorAll("[data-maq]"); B.forEach(function(z){ z.disabled=true; }); try{ await repondre(V[+q.dataset.i],q.dataset.maq==="oui"); }catch(y){ console.warn("réponse",y); B.forEach(function(z){ z.disabled=false; }); rate(q,y); } return; }
     if(!b) return; var x=V[+b.dataset.mad]; b.disabled=true;
     try{ var r=await noter({nom:x.nom,dossierId:+x.f.DossierID||0,libelle:x.k==="rep"?"Réponse de la mairie : réglé":"Mairie : déjà demandé",motif:(x.k==="rep"?"vu=1"+(x.R.ou?";ou="+x.R.ou:""):"fait=1")+(b.dataset.dit?";comment="+b.dataset.dit:"")},o); retenir(r&&r.f); RP=RP.filter(function(y){ return y!==x; }); dessiner(); if(x.k!=="rep"&&!b.dataset.dit) annuler(x.nom+" : demandé à la mairie",r&&r.f); else if(window.PFNAV) PFNAV.fait(null,"",null,"✅ C'est noté"); }
     catch(y){ rate(b,y); } });
   /* de retour d'Outlook : les mails seulement, tout de suite */
   if(!o.demo){ var retour=function(){ if(document.visibilityState==="visible"&&D&&Date.now()-vu>15e3) suivre(); }; document.addEventListener("visibilitychange",retour); window.addEventListener("focus",retour); }
   charger(); return {charger:charger,suivre:suivre}; }
 window.PFMAIRIE={parMairie:parMairie,communeCim:communeCim,manque:manque,NOMS:NOMS,lire:lire,envoye:envoye,carte:carte,aFaire:aFaire,monter:monter,outlook:outlook,bilan:bilan,tuile:tuile};
})();
