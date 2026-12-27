/* 23/12/2026 (l'agence : « que l'application tous les jours, elle met un petit truc à faire, un petit truc sympa, pour qu'on puisse petit à
   petit rattraper les problèmes » ; maquette, carte « Oui, en essai ») : ☕ LE PETIT PLUS DU JOUR, sur l'accueil.
   UNE seule chose par jour et par agence. Aucun total, aucun retard, aucun nom d'employé, aucune comparaison. Rien le dimanche ni un jour férié.
   Ordre (l'agence, carte « Oui, presque fini d'abord », puis 23/12 « Petit plus du jour, go essai » pour les nouvelles) :
    -1 une famille attend des nouvelles de sa gravure ou de son médaillon (lib/nouvelles.js) : on relance, puis on lui écrit ou on l'appelle
     0 presque fini : médaillon à poser · tombe à refermer · famille à prévenir (gravure faite, médaillon posé) · urne à planifier
     1 urne dont la destination est choisie, mais on ne sait pas où elle est      2 autre urne à situer
     3 famille à appeler pour une urne (règles de lib/urnes-stock.js : 2 appels au plus)      4 photo à DT, bon à JS Gravure
   Jamais proposé : un encaissement, un devis pas validé, une gravure « en attente », une urne « Remise à la famille » (pas une destination du
   Code des collectivités, L. 2223-18-2), une famille qui a déjà sa ligne dans « À faire aujourd'hui ».
   « Pas aujourd'hui » : plus rien ce jour-là pour l'agence, et cette ligne passe derrière les autres pendant 7 jours. Rien n'est noté ailleurs.
   Agence : Forbach = le poste du responsable de Forbach (même règle que lib/mots.js), Behren = les autres. Une ligne va à l'agence de « Chargé »,
   sinon à celle du cimetière. Une urne à situer est proposée aux deux, chacune par un bout de la liste ;
   « Non » d'une agence : l'autre la voit en premier. « Non » des deux : « Elle est au crématorium ? » (Behren). Pas de tour des urnes en une fois
   (l'agence, 23/12, carte « Non, pas de tour ») : elles se situent ici, une par une, celles dont la destination est choisie d'abord.
   Mémoire : liste « Cache appli », avec « Plus tard » (PFPLUS.noter), clé « petit|Behren » : {jour, fait, k, passe:{clé:jour}, non:{clé:1}}.
   Mémoire illisible, tableau illisible : rien ne s'affiche.
   PFPETIT.candidats({gravures, medaillons, tombes, urnes, jou, test, maintenant}) → lignes · PFPETIT.choisir(lignes, agence, mémoire, maintenant, prise(nom), mémoire de l'autre agence) → une ligne ou null */
(function(){
 "use strict";
 if(window.PFPETIT) return;
 var S=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var cle=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim().split(" ").sort().join(" "); };
 var z=function(n){ return String(n).padStart(2,"0"); }, iso=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); };
 var ferme=function(d){ return !d.getDay()||!!(window.PFOUBLI&&PFOUBLI.ferie(d)); };
 var DESTOK=/columbarium|s[ée]pulture|tombe|scellement|dispersion/i, ATTENTE=/en attente/i;
 var de=function(n){ return (/^[aeiouyhàâéèêëîïôöûü]/i.test(n)?"d'":"de ")+n; };

 /* ---------- le calcul ---------- */
 function lignes(R,test){ if(!R||!R.values) return []; var h=R.values[0].map(function(x){ return S(x).toLowerCase(); }), c=function(p){ return h.findIndex(function(x){ return x.indexOf(p)===0; }); };
  return R.values.slice(1).map(function(v,i){ var g=function(p){ var k=c(p); return k<0?"":S(v[k]); }; return {i:i,brut:g("défunt"),etape:g("étape"),action:g("prochaine action")||g("où en est-on"),obs:g("observation"),charge:g("chargé"),cim:g("cimetière"),prest:g("prestation"),clos:g("clôturé le")||g("fermeture"),statut:g("statut")||g("suivi")}; })
   .filter(function(l){ return l.brut&&/SUPPRIMER/i.test(l.brut)===!!test&&!l.clos&&!/termin/i.test(l.statut); }); }
 function agence(l){ if(l.charge) return /burkhard/i.test(l.charge)?"Forbach":"Behren"; return /forbach/i.test(l.cim.replace(/behren[\s-]*l[èe]s[\s-]*forbach/i,""))?"Forbach":"Behren"; }
 function candidats(a){ var C=[], N=PFAPPELS.prenomNom, D=PFGESTE.devis, now=a.maintenant||new Date();
  var met=function(gr,src,l,x){ C.push(Object.assign({gr:gr,src:src,k:src+":"+cle(l.brut)+(src==="tombe"?":"+l.i:""),i:l.i,brut:l.brut,etape:l.etape,nom:N(l.brut),ag:[agence(l)],note:l.obs},x)); };
  if(window.PFNOUV&&a.jou) PFNOUV.lignes(a).forEach(function(x){ var g=x.t==="g", f=g?"JS Gravure":"DT Céramique"; if(PFNOUV.cachee(x)) return;
   met(-1,"nouv",x,{x:x,k:"nouv:"+x.t+":"+cle(x.brut),ico:x.tel?"📞":g?"🪦":"🖼️",titre:x.tel?"La famille "+de(x.nom):(g?"La gravure ":"Le médaillon ")+de(x.nom),
    sous:x.tel?(g?"Sa gravure":"Son médaillon")+" prend plus de temps que prévu. "+(x.relance?"Un appel lui fera du bien.":"On relance, puis on l'appelle."):x.relance?f+" est relancé, il reste à donner des nouvelles à la famille":"Commandé"+(g?"e":"")+" il y a un mois. On relance, puis on donne des nouvelles à la famille.",va:!x.relance?"Relancer "+f:x.tel?"Appeler":"Écrire à la famille"}); });
  lignes(a.medaillons,a.test).forEach(function(l){ var n=N(l.brut);
   if(/à poser/i.test(l.etape)) met(0,"medaillon",l,{ico:"🔧",titre:"Le médaillon "+de(n),sous:"Il est arrivé, il reste à le poser"+(l.cim?" : "+l.cim:""),fait:"C'est posé"});
   else if(/famille à appeler/i.test(l.etape)) met(0,"appel",l,{ico:"📞",titre:"La famille "+de(n),sous:"Le médaillon est posé, il reste à la prévenir",va:"Appeler"});
   else if(/ébauche/i.test(l.etape)&&!D(l.obs)) met(4,"suivi",l,{ico:"📷",titre:"Le médaillon "+de(n),sous:"La photo part chez DT Céramique",va:"Voir"}); });
  lignes(a.tombes,a.test).forEach(function(l){ if(!/🔴|en retard/i.test(l.action)) return; var cav=/^caveau/i.test(l.prest);
   met(0,"tombe",l,{ico:"🪨",titre:(cav?"Le caveau ":"La tombe ")+de(N(l.brut)),sous:(cav?"Il est posé ?":"Elle est refermée ?")+(l.cim?" · "+l.cim:""),fait:cav?"Oui, posé":"Oui, refermée",non:"Pas encore"}); });
  lignes(a.gravures,a.test).forEach(function(l){ var n=N(l.brut);
   if(/famille à prévenir/i.test(l.etape)){ if(!ATTENTE.test(l.obs)) met(0,"appel",l,{ico:"📞",titre:"La famille "+de(n),sous:"La gravure est terminée, il reste à la prévenir",va:"Appeler"}); }
   else if(/bon à envoyer/i.test(l.etape)&&!D(l.obs)) met(4,"suivi",l,{ico:"📨",titre:"La gravure "+de(n),sous:"Le bon part chez JS Gravure",va:"Voir"}); });
  var j=iso(now), touche=(a.urnes||[]).some(function(u){ return u.touche.indexOf(j)>=0; });
  (a.urnes||[]).forEach(function(u){ var l={brut:u.brut,i:u.i,etape:u.etape,charge:"",cim:"",obs:""}, lieu=u.lieu&&PFURNES.LIEU[u.lieu]?PFURNES.LIEU[u.lieu][1]:"", ag=u.lieu==="forbach"?["Forbach"]:["Behren"], x={u:u,ico:"⚱️",titre:"L'urne "+de(u.nom),ag:ag};
   if(u.etat==="planifier"&&DESTOK.test(u.dest)) met(0,"plan",l,Object.assign(x,{sous:u.dest+" · "+lieu+", il reste la date",va:"Choisir la date"}));
   else if(u.etat==="situer") met(u.dest?1:2,"ou",l,Object.assign(x,{sous:"Elle est à l'agence ?",fait:"Oui, ici",non:"Non",ag:["Behren","Forbach"]}));
   else if(u.etat==="appeler"&&!touche&&(!u.revient||u.revient<=j)) met(3,"urne",l,Object.assign(x,{sous:"Elle est "+lieu+", la famille est à appeler",va:"Appeler",tel:u.tels.length})); });
  return C; }
 /* m = la mémoire de l'agence ; prise(nom) = la famille a déjà sa ligne dans « À faire » */
 function choisir(C,ag,m,now,prise,m2){ now=now||new Date(); m=m||{}; var N2=(m2||{}).non||{}; if(ferme(now)) return null; var j=iso(now), P=m.passe||{}, NON=m.non||{}, lim=iso(new Date(now.getFullYear(),now.getMonth(),now.getDate()-7));
  if(m.jour===j&&m.fait) return null;
  /* déjà ouverte aujourd'hui (l'appel, la date) : la même tant qu'elle n'est pas réglée ; réglée = c'est tout pour aujourd'hui */
  if(m.jour===j&&m.k) return C.find(function(x){ return x.k===m.k; })||null;
  var L=C.map(function(x){ return x.src==="ou"&&NON[x.k]&&N2[x.k]&&ag==="Behren"?Object.assign({},x,{crema:true,sous:"Elle est au crématorium ?",fait:"Oui, au crématorium",non:"Je ne sais pas"}):x; }).filter(function(x){ return x.ag.indexOf(ag)>=0&&(!NON[x.k]||x.crema)&&!((x.src==="appel"||x.src==="nouv")&&prise&&prise(x.nom)); }), bas=function(x){ return P[x.k]&&P[x.k]>lim?1:0; }, sens=ag==="Forbach"?-1:1;
  return L.sort(function(x,y){ return bas(x)-bas(y)||x.gr-y.gr||(y.tel?1:0)-(x.tel?1:0)||(x.src==="ou"&&y.src==="ou"?(N2[y.k]?1:0)-(N2[x.k]?1:0)||sens*(x.i-y.i):0); })[0]||null; }

 /* ---------- la carte ---------- */
 var CSS="#petit{padding:16px 22px 20px;border-top:1px solid #f0f0f2;color:#1d1d1f}#petit[hidden]{display:none}#petit .k{margin:0 0 8px;font-size:15px;font-weight:600;color:#6e6e73}#petit .l{display:flex;gap:14px;align-items:flex-start}#petit .l>i{font-style:normal;font-size:30px;line-height:1.1}#petit b{display:block;font-size:20px;line-height:1.25;overflow-wrap:anywhere}#petit .s,#petit .n{display:block;font-size:16px;color:#5f5f66;margin-top:2px}#petit .n{font-size:15px}"
  +"#petit .a{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}#petit .a>*{font:inherit;font-weight:600;font-size:16px;min-height:46px;padding:0 18px;border:0;border-radius:12px;background:#f0f0f2;color:#1d1d1f;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}#petit .a>.p{background:#0071e3;color:#fff}#petit .a>*:disabled{opacity:.5}#petit .er{color:#a85200;font-weight:600;font-size:15px;margin:10px 0 0}"
  +"@media(max-width:1179px){#petit{grid-column:1/-1;background:#fff;border:0;border-radius:20px;padding:18px}}@media(max-width:700px){#petit .a{display:grid;grid-template-columns:1fr 1fr}#petit .a>.p{grid-column:1/-1}#petit .a>:last-child:nth-child(2){grid-column:1/-1}}";
 function monter(o){ var box=o.box, moi=o.qui||"", ag=PFEQUIPE.est(moi,"forbach")?"Forbach":"Behren", K="petit|"+ag+(o.test?"|test":""), X=null, C=[], LU=0, FIN="", ATT=null, W=PFURNES.outils(o), UM=null;
  if(!box||PFEQUIPE.est(moi,"fleurs")) return {charger:function(){}};   /* la fleuriste a ses choses à elle (même règle que l'urne du jour) */
  if(!document.getElementById("petitCss")){ var st=document.createElement("style"); st.id="petitCss"; st.textContent=CSS; document.head.appendChild(st); }
  var mem=function(){ return PFRAPPELS.tard()[K]||{}; }, suite=o.demo?"demo=1&":o.test?"test="+encodeURIComponent(o.test)+"&":"";
  var prise=function(nom){ var n=cle(nom); return [].some.call(document.querySelectorAll(".haut .fb>div b, .haut .fb>div[data-def]"),function(b){ var t=" "+cle(b.dataset.def||b.textContent)+" "; return n.split(" ").every(function(m){ return t.indexOf(" "+m+" ")>=0; }); }); };
  function noter(ch){ return PFPLUS.noter(K,function(e){ var j=iso(new Date()), lim=iso(new Date(Date.now()-7*864e5)); if(e.jour!==j){ e.jour=j; delete e.fait; delete e.k; } e.passe=e.passe||{}; Object.keys(e.passe).forEach(function(k){ if(e.passe[k]<=lim) delete e.passe[k]; }); ch(e,j); }); }
  function dessiner(er){ if(FIN){ box.hidden=false; box.innerHTML='<div class="l" role="status"><i>'+(FIN==="ok"?"🌿":"☕")+'</i><div><b>'+(FIN==="ok"?"Merci, c'est fait.":"Pas de souci.")+'</b><span class="s">'+(FIN==="ok"?"C'est tout pour aujourd'hui.":"On verra ça un autre jour.")+'</span></div></div>'+(ATT?'<div class="a"><button type="button" data-p="annuler">Annuler</button></div>':""); return; }
   if(!X){ box.hidden=true; box.innerHTML=""; return; }
   var note=X.note&&X.note.length>90?X.note.slice(0,88)+"…":X.note;
   var va=X.src==="nouv"?'<button type="button" class="p" data-p="nouv">'+esc(X.va)+'</button>':X.src==="plan"?'<a class="p" data-p="va" href="dossier.html?'+suite+'#defunt='+encodeURIComponent(X.nom)+'&urne='+encodeURIComponent((PFURNES.DEST.find(function(d){ return d[1]===X.u.dest; })||[])[2]||"1")+'">'+esc(X.va)+'</a>'
    :X.src==="urne"?'<button type="button" class="p" data-p="urne">'+esc(X.va)+'</button>':X.va?'<a class="p" data-p="va" href="suivi/?'+suite+'pan=1#defunt='+encodeURIComponent(X.brut)+'">'+esc(X.va)+'</a>':'<button type="button" class="p" data-p="fait">'+esc(X.fait)+'</button>';
   box.hidden=false; box.innerHTML='<p class="k">Le petit plus du jour</p><div class="l"><i>'+X.ico+'</i><div><b>'+esc(X.titre)+'</b><span class="s">'+esc(X.sous)+'</span>'+(note?'<span class="n">Noté au suivi : '+esc(note)+'</span>':"")+'</div></div><div class="a">'+va+(X.non?'<button type="button" data-p="non">'+esc(X.non)+'</button>':"")+'<button type="button" data-p="passe">Pas aujourd\'hui</button></div>'+(er?'<p class="er" role="alert">'+esc(er)+'</p>':""); }
  /* le geste : 4 secondes pour annuler, puis l'écriture ; si elle échoue, la ligne revient et on le dit */
  async function ecrire(x){ if(x.src==="ou"){ await W.situer(x.u,x.crema?"crema":ag.toLowerCase()); return; }
   var r=await PFAPPELS.suivis.noter(x,{demo:o.demo,jeton:o.jeton}); if(!r.ok) throw new Error(r.msg); }
  function geste(x){ FIN="ok"; ATT={x:x}; ATT.t=setTimeout(function(){ partir(x); },4000); dessiner(); }
  async function partir(x){ ATT=null; dessiner(); try{ await ecrire(x); }catch(e){ FIN=""; X=x; dessiner("Pas noté : "+(e&&e.message||e)); return; }
   try{ await noter(function(e){ e.fait="ok"; e.k=x.k; }); }catch(e){ console.warn("petit plus",e); } }
  async function repos(b,ch,fin){ [].forEach.call(box.querySelectorAll("button"),function(y){ y.disabled=true; }); try{ await noter(ch); FIN=fin; dessiner(); }catch(e){ dessiner("Pas noté : "+(e&&e.message||e)); } }
  box.addEventListener("click",async function(ev){ var b=ev.target.closest("[data-p]"), p=b&&b.dataset.p, x=X; if(!p) return;
   if(p==="annuler"){ if(!ATT) return; clearTimeout(ATT.t); ATT=null; FIN=""; return dessiner(); }
   if(!x) return;
   if(p==="passe") return repos(b,function(e,j){ e.fait="non"; e.passe[x.k]=j; },"non");
   if(p==="non"&&x.crema){ b.disabled=true; try{ if(!o.demo) await o.jeton(["Sites.ReadWrite.All"]); await W.inconnue(x.u); }catch(e){ return dessiner("Pas noté : "+(e&&e.message||e)); } return repos(b,function(e){ e.fait="ok"; e.k=x.k; },"ok"); }   /* elle reste visible dans Suivis › Urnes, « Partie, on ne sait pas où » */
   if(p==="non") return repos(b,function(e,j){ e.fait="non"; if(x.src==="ou"){ e.non=e.non||{}; e.non[x.k]=1; } else e.passe[x.k]=j; },x.src==="ou"?"ok":"non");
   if(p==="va"){ noter(function(e){ e.k=x.k; }).catch(function(){}); return; }   /* le lien s'ouvre ; au retour, la même ligne, ou « c'est tout » si elle est réglée */
   if(p==="urne"){ await noter(function(e){ e.k=x.k; }).catch(function(){}); if(!UM) UM=PFURNES.monter(Object.assign({},o,{box:document.createElement("div"),apres:function(){ LU=0; charger(); }})); return UM.appeler(x.u); }
   if(p==="nouv"){ b.disabled=true; noter(function(e){ e.k=x.k; }).catch(function(){}); return nouvelles(x,b); }
   if(p==="fait"){ b.disabled=true; try{ if(!o.demo) await o.jeton(["Sites.ReadWrite.All"]); geste(x); }catch(e){ dessiner("Pas noté : la fenêtre Microsoft s'est fermée. Réessayez."); } } });
  /* nouvelles à la famille : le fournisseur d'abord s'il n'est pas relancé ; relance notée = le mail s'ouvre, déjà écrit (ou l'appel, à 2 mois) */
  async function nouvelles(x,b){ var y=x.x, fini=async function(){ FIN="ok"; dessiner(); try{ await noter(function(e){ e.fait="ok"; e.k=x.k; }); }catch(e){ console.warn("petit plus",e); } }, O={demo:o.demo,test:o.test,jeton:o.jeton,qui:moi,fin:fini,rate:fini};
   if(y.relance){ try{ await PFNOUV.donner(y,O); }finally{ b.disabled=false; } return; }
   b.disabled=false; PFRELANCE.ouvrir({t:y.t,f:y.t==="g"?"js":"dt",nom:y.nom,cimetiere:y.cim,depuis:PFCONFIRME.jma(y.depuis)},{demo:o.demo,qui:moi,jeton:o.jeton},async function(r){ if(!r.rel&&!r.test){ dessiner(r.msg); return; }
    y.relance=true; C=candidats(Object.assign({},DER,{jou:DER.jou.concat({Title:y.nom,Etape:"REL",Motif:y.t==="g"?"JS Gravure · gravure":"DT Céramic · médaillon",Quand:new Date().toISOString()})})); X=C.find(function(c){ return c.k===x.k; })||x; dessiner(); if(!y.tel) await PFNOUV.donner(y,O); }); }
  /* Journal illisible : pas de nouvelles à donner aujourd'hui (on ne sait pas ce qui a déjà été dit), le reste continue */
  var DER={jou:[]};
  async function lire(){ var R=await Promise.all([PFAPPELS.suivis.lire(o),PFURNES.lire(o),window.PFNOUV?PFNOUV.journal(o).catch(function(e){ console.warn("nouvelles",e); return null; }):null]); if(o.demo&&window.PFNOUV) PFNOUV.exemple(R[0]); return candidats(DER={jou:R[2],gravures:R[0].gravures,medaillons:R[0].medaillons,tombes:R[0].tombes,urnes:R[1],test:!!o.test}); }
  /* la mémoire d'abord : réglé ou remis pour aujourd'hui = aucun tableau n'est lu */
  async function charger(){ if(FIN||ATT) return; if(ferme(new Date())) return; for(var i=0;i<40&&!PFRAPPELS.pret();i++) await new Promise(function(r){ setTimeout(r,500); }); if(!PFRAPPELS.pret()) return;
   var m=mem(); if(m.jour===iso(new Date())&&m.fait){ X=null; return dessiner(); }
   try{ if(Date.now()-LU>6e5){ C=await lire(); LU=Date.now(); } if(FIN||ATT) return; var g=X&&C.find(function(y){ return y.k===X.k; }); X=g&&!mem().k&&!(g.src==="appel"&&prise(g.nom))?g:choisir(C,ag,mem(),new Date(),prise,PFRAPPELS.tard()[K.replace(ag,ag==="Behren"?"Forbach":"Behren")]); dessiner(); }catch(e){ console.warn("petit plus",e); if(!FIN){ X=null; dessiner(); } } }
  charger(); return {charger:charger}; }
 window.PFPETIT={candidats:candidats,choisir:choisir,monter:monter};
})();
