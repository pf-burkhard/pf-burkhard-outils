/* 23/12/2026 (l'agence : « le nombre de fois où ils ont travaillé, pour qu'on puisse à peu près équilibrer les tâches ») :
   combien de missions pour chaque porteur. Un repère pour choisir l'équipe, PAS un classement : ordre alphabétique, aucun rouge, aucun rang.
     - on compte des MISSIONS, jamais des heures ; cérémonie + inhumation (ou convoi) du même défunt le même jour = une seule ;
     - 30 derniers jours (ou 3 mois) ET ce qui est déjà prévu ;
     - une mission donnée d'office à la ⭐ personne par défaut (Sarrebruck, urnes) est montrée à part : elle ne fausse pas l'équilibre ;
     - rien d'avant le 21/12/2026 : les porteurs n'étaient pas notés partout. Une mission passée sans porteur est dite, jamais oubliée ;
     - les « moins pris » ne sont proposés qu'à partir de 10 missions notées.
     - 23/12/2026 22 h 49 (l'agence : « un tableau de bord pour voir qui a fait quoi ») : la SEMAINE d'abord, une ligne par personne, un jour par colonne,
       missions et autres tâches (plein = passé, pointillés = prévu). Les autres tâches restent à part des nombres. L'équilibre = « 30 jours » et « 3 mois ».
   LECTURE SEULE : rien n'est écrit ici, rien n'est gardé sur le poste. Aucun nom de personne dans ce fichier (dépôt public).
   Une ligne l = {title, type, sar, start:Date, statut, q:[prénoms]}. Chargé par porteurs.html, après lib/defauts.js.
   PFEQ.compter(lignes, {jours, tout, cle}) · PFEQ.moins(compte, clés) · PFEQ.ouvrir({...}) */
(function(){
 "use strict";
 if(window.PFEQ) return;
 var DEBUT=new Date(2026,11,21), MINI=10;
 var SUITE=["Cérémonie","Inhumation","Convoi"];
 var GENRES=[["cer","⛪","cérémonie","cérémonies"],["meb","⚰️","mise en bière","mises en bière"],["cre","🔥","crémation","crémations"],["urn","⚱️","urne","urnes"]];
 var GENRE={"Cérémonie":"cer","Inhumation":"cer","Convoi":"cer","Mise en bière":"meb","Avant mise en bière":"meb","Sortie de corps":"meb","Transfert":"meb","Crémation":"cre",
  "Inhumation d'urne":"urn","Columbarium":"urn","Dispersion":"urn","Scellement sur monument":"urn"};
 var norm=function(s){ return String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim(); };
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); };
 var jour0=function(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()); };
 var etoiles=function(l){ return window.PFDEF&&l.type!=="Cérémonie"&&l.type!=="Inhumation"?PFDEF.de(PFDEF.cleLigne(l.type,l.lieu)):[]; };

 /* cérémonie + inhumation (ou convoi) du même défunt le même jour = un seul groupe */
 function groupes(L){ var M={}; L.forEach(function(l,i){ var k=SUITE.indexOf(l.type)>=0?norm(l.title)+"|"+l.start.toDateString():"l"+i; (M[k]=M[k]||[]).push(l); });
  return Object.keys(M).map(function(k){ return M[k].sort(function(x,y){ return x.start-y.start; }); }); }
 /* → {n:{clé:{total, venir, cer, meb, cre, urn}}, office:{clé:{…}}, missions, sans:[[lignes]…], depuis:Date} */
 function compter(L,o){ o=o||{}; var cle=o.cle||norm, now=o.now||new Date(), a=jour0(now); a.setDate(a.getDate()-(o.jours||30)); var depuis=!o.tout&&a<DEBUT?DEBUT:a;
  var C={n:{},office:{},missions:0,sans:[],depuis:depuis};
  groupes(L.filter(function(l){ return GENRE[l.type]&&l.start&&l.start>=depuis&&l.statut!=="Annulé"; })).forEach(function(g){ var l=g[0], venir=l.start>now, P={};
   g.forEach(function(x){ x.q.forEach(function(n){ P[cle(n)]=1; }); }); P=Object.keys(P);
   if(!P.length){ if(!venir&&!(l.type==="Crémation"&&!l.sar)) C.sans.push(g); return; }
   var E=etoiles(l).map(function(n){ return cle(n); }), compte=false;
   P.forEach(function(p){ var off=E.indexOf(p)>=0, B=off?C.office:C.n, x=B[p]=B[p]||{total:0,venir:0,cer:0,meb:0,cre:0,urn:0}; x.total++; x[GENRE[l.type]]++; if(venir) x.venir++; if(!off) compte=true; });
   if(compte) C.missions++; });
  C.sans.sort(function(x,y){ return y[0].start-x[0].start; });
  return C; }
 /* la semaine qui commence le lundi « lun » : {gens:[{k, j:[[…] × 7]}], sans:[groupes passés sans personne]} */
 function semaine(L,T,lun,o){ var cle=o.cle||norm, now=o.now||new Date(), fin=new Date(lun.getFullYear(),lun.getMonth(),lun.getDate()+7), P={}, sans=[];
  var ici=function(l){ return l.start&&l.start>=lun&&l.start<fin&&l.statut!=="Annulé"; };
  var mettre=function(q,x){ var vus={}; q.forEach(function(n){ var k=cle(n); if(vus[k]) return; vus[k]=1; (P[k]=P[k]||[[],[],[],[],[],[],[]])[(x.d.getDay()+6)%7].push(x); }); };
  groupes(L.filter(function(l){ return GENRE[l.type]&&ici(l); })).forEach(function(g){ var l=g[0], q=[], fait=l.start<=now||l.statut==="Fait"; g.forEach(function(x){ q=q.concat(x.q); });
   if(!q.length){ if(fait&&!(l.type==="Crémation"&&!l.sar)) sans.push(g); return; }
   mettre(q,{d:l.start,ico:GENRES.filter(function(y){ return y[0]===GENRE[l.type]; })[0][1],nom:l.title,quoi:g.map(function(x){ return x.sar?"Accompagnement Sarrebruck":x.type; }).join(" puis "),fait:fait,q:q}); });
  T.filter(ici).forEach(function(l){ mettre(l.q,{d:l.start,ico:"🧰",nom:l.tache,quoi:"Autre tâche",fait:l.start<=now,q:l.q}); });
  sans.sort(function(x,y){ return x[0].start-y[0].start; });
  return {gens:Object.keys(P).map(function(k){ return {k:k,j:P[k].map(function(c){ return c.sort(function(a,b){ return a.d-b.d; }); })}; }),sans:sans}; }
 /* les moins pris parmi ces clés : les 3 plus petits nombres (moins s'il y a des égalités) ; rien si trop peu de missions notées ou si presque tout le monde est à égalité */
 function moins(C,cles){ if(C.missions<MINI||cles.length<4) return []; var t=function(k){ return C.n[k]?C.n[k].total:0; };
  var s=cles.map(t).sort(function(a,b){ return a-b; });
  for(var i=2;i>=0;i--){ var L=cles.filter(function(k){ return t(k)<=s[i]; }); if(L.length*2<=cles.length) return L; } return []; }

 var CSS="#pfeq{position:fixed;inset:0;z-index:2147481000;background:#f5f5f7;overflow:auto;overscroll-behavior:contain;font:17px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f;padding:max(14px,env(safe-area-inset-top)) 16px max(32px,env(safe-area-inset-bottom))}"
  +"#pfeq *{box-sizing:border-box}#pfeq .in{max-width:640px;margin:0 auto}#pfeq button{font:inherit;border:0;cursor:pointer;margin:0;width:auto}"
  +"#pfeq .re{height:46px;background:none;color:#0071e3;font-weight:600;padding:0}#pfeq .hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4px 0 16px}#pfeq h1{font-size:34px;line-height:1.1;letter-spacing:-.02em;margin:0}"
  +"#pfeq .sg{display:inline-flex;background:#e8e8ed;border-radius:14px;padding:4px}#pfeq .sg button{min-height:44px;padding:0 16px;border-radius:11px;background:none;color:#424245;font-weight:600}#pfeq .sg .on{background:#fff;color:#1d1d1f;box-shadow:0 1px 3px rgba(0,0,0,.12)}"
  +"#pfeq .eqC{background:#fff;border-radius:22px;padding:6px 18px}#pfeq .eqR{display:grid;grid-template-columns:minmax(0,1fr) 40px;gap:0 12px;align-items:center;padding:11px 0}#pfeq .eqR+.eqR{border-top:1px solid #f0f0f2}"
  +"#pfeq .eqR b{font-size:18px;font-weight:600}#pfeq .eqR small{color:#5f5f66;font-size:15px;margin-left:8px;white-space:nowrap}#pfeq .eqR em{font-style:normal;font-size:24px;font-weight:700;text-align:right;grid-row:1/3;grid-column:2}"
  +"#pfeq .ba{height:8px;border-radius:9px;background:#f0f0f2;overflow:hidden;margin-top:7px;display:flex}#pfeq .ba i{background:#0071e3}#pfeq .ba i+i{background:#a8cdf7}"
  +"#pfeq h2{font-size:17px;margin:24px 4px 8px;color:#1d1d1f}#pfeq .eqA{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:58px}#pfeq .eqA+.eqA{border-top:1px solid #f0f0f2}#pfeq .eqA b{display:block;font-weight:600}#pfeq .eqA span{color:#5f5f66;font-size:15px}"
  +"#pfeq .eqA button{flex:none;min-height:44px;padding:0 16px;border-radius:12px;background:#e3effd;color:#0071e3;font-weight:700}#pfeq .pl{min-height:48px;background:none;color:#0071e3;font-weight:600;padding:0}"
  +"#pfeq .in.lg{max-width:1240px}#pfeq .sm{display:flex;align-items:center;gap:6px;margin:0 0 12px;font-weight:600;font-size:18px}#pfeq .sm button{width:46px;height:46px;border-radius:12px;background:#fff;color:#0071e3;font-size:22px;font-weight:600}#pfeq .sm button:disabled{opacity:.35;cursor:default}#pfeq .sm span{min-width:200px;text-align:center}"
  +"#pfeq table{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border-radius:22px;table-layout:fixed;overflow:hidden}#pfeq th,#pfeq td{padding:8px 5px;border-top:1px solid #f0f0f2;vertical-align:top;text-align:left;font-weight:600}#pfeq thead th{border:0;color:#5f5f66;font-size:15px;padding:13px 5px 9px 12px}#pfeq th.p{width:12%;padding:16px 6px 14px 18px;font-size:17px;overflow-wrap:anywhere}#pfeq .auj{background:#f3f8ff}#pfeq thead .auj{color:#0071e3}"
  +"#pfeq .ch{background:#e3effd;border:1.5px solid #e3effd;border-radius:12px;padding:6px 8px;font-size:15px;line-height:1.25}#pfeq .ch+.ch{margin-top:5px}#pfeq .ch span{display:block;font-weight:500;font-size:14px;overflow-wrap:anywhere}#pfeq .ch.t{background:#f1f1f5;border-color:#f1f1f5}#pfeq .ch.v{background:#fff;border-style:dashed;border-color:#a8cdf7}#pfeq .ch.t.v{border-color:#c4c4cc}#pfeq .rie{background:#fff;border-radius:22px;padding:26px 18px;color:#5f5f66}"
  +"@media(max-width:760px){#pfeq .sm{justify-content:space-between}#pfeq table,#pfeq tbody{display:block;background:none;border-radius:0}#pfeq thead{display:none}#pfeq tr{display:block;background:#fff;border-radius:20px;padding:12px 16px 14px;margin-bottom:10px}#pfeq th.p{display:block;width:auto;border:0;padding:0 0 4px;font-size:19px}#pfeq td{display:grid;grid-template-columns:66px minmax(0,1fr);gap:0 8px;border:0;padding:4px 0;background:none!important}#pfeq td:empty{display:none}#pfeq td::before{content:attr(data-d);color:#5f5f66;font-size:15px;padding-top:7px;grid-row:1/9}#pfeq td .ch{grid-column:2}}"
  +"#pfeq .no{color:#5f5f66;font-size:15px;margin:16px 4px 0}#pfeq button:focus{outline:none}#pfeq button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}";
 var detail=function(x){ return GENRES.filter(function(g){ return x[g[0]]; }).map(function(g){ return '<span title="'+x[g[0]]+" "+(x[g[0]]>1?g[3]:g[2])+'">'+g[1]+" "+x[g[0]]+"</span>"; }).join("&ensp;"); };

 var NJ=["lun.","mar.","mer.","jeu.","ven.","sam.","dim."], MOIS=["janv.","févr.","mars","avril","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
 var hTx=function(d){ return d.getHours()||d.getMinutes()?d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""):""; };
 /* o = {lignes:()=>[…], taches:()=>[{tache, q, start:Date}…] ou null (pas lues), gens:[{k:clé, n:nom affiché}], nom:clé=>nom affiché, cle, tout, noter:(groupe de lignes, suite)=>{} } */
 function ouvrir(o){ if(document.getElementById("pfeq")) return; var J=7, plus=false, retour=document.activeElement, a0=jour0(new Date()), LUN=new Date(a0.getFullYear(),a0.getMonth(),a0.getDate()-(a0.getDay()+6)%7);
  if(!document.getElementById("pfeqCss")){ var s=document.createElement("style"); s.id="pfeqCss"; s.textContent=CSS; document.head.appendChild(s); }
  var w=document.createElement("div"); w.id="pfeq"; w.className="no-pf"; w.setAttribute("role","dialog"); w.setAttribute("aria-modal","true"); w.setAttribute("aria-label","Qui a fait quoi");
  var tete=function(){ return '<button type="button" class="re no-pf" data-x>‹ Retour</button><div class="hd"><h1>Qui a fait quoi</h1><div class="sg no-pf" role="group" aria-label="Période">'+[[7,"Semaine"],[30,"30 jours"],[90,"3 mois"]].map(function(p){ return '<button type="button" class="no-pf'+(J===p[0]?" on":"")+'" data-j="'+p[0]+'" aria-pressed="'+(J===p[0])+'">'+p[1]+"</button>"; }).join("")+"</div></div>"; };
  var Z=function(n){ return String(n).padStart(2,"0"); };
  var blocSans=function(S,tot){ return tot.length?"<h2>"+tot.length+" mission"+(tot.length>1?"s":"")+' sans porteur noté</h2><div class="eqC">'+S.map(function(g){ var q=g[0].start; return '<div class="eqA"><div><b>'+esc(g[0].title)+"</b><span>"+esc(g[0].type)+" · "+Z(q.getDate())+"/"+Z(q.getMonth()+1)+'</span></div><button type="button" class="no-pf" data-s="'+tot.indexOf(g)+'">Noter</button></div>'; }).join("")+(tot.length>S.length?'<button type="button" class="pl no-pf" data-plus>Voir les '+tot.length+"</button>":"")+"</div>":""; };
  var pasLu=function(){ return o.taches&&!o.taches()?'<p class="no">⚠️ Autres tâches : pas lues.</p>':""; };
  /* la semaine : seulement ceux qui ont quelque chose */
  function dessinerSemaine(){ var R=semaine(o.lignes(),o.taches&&o.taches()||[],LUN,{cle:o.cle}), D=NJ.map(function(n,i){ var d=new Date(LUN.getFullYear(),LUN.getMonth(),LUN.getDate()+i); return {t:n+" "+d.getDate(),a:+d===+a0,d:d}; });
   R.gens.forEach(function(g){ g.n=o.nom(g.k); }); R.gens.sort(function(a,b){ return a.n.localeCompare(b.n,"fr"); });
   var f=D[6].d, m=LUN.getMonth()!==f.getMonth();
   w.innerHTML='<div class="in lg">'+tete()+'<div class="sm no-pf"><button type="button" class="no-pf" data-w="-7" aria-label="Semaine d\'avant"'+(!o.tout&&LUN<=DEBUT?" disabled":"")+'>‹</button><span>'+LUN.getDate()+(m?" "+MOIS[LUN.getMonth()]:"")+" au "+f.getDate()+" "+MOIS[f.getMonth()]+'</span><button type="button" class="no-pf" data-w="7" aria-label="Semaine d\'après">›</button></div>'
    +(R.gens.length?'<table><thead><tr><th class="p"></th>'+D.map(function(d){ return '<th scope="col"'+(d.a?' class="auj"':"")+">"+d.t+"</th>"; }).join("")+"</tr></thead><tbody>"+R.gens.map(function(g){ return '<tr><th class="p" scope="row">'+esc(g.n)+"</th>"+g.j.map(function(c,i){ return '<td data-d="'+D[i].t+'"'+(D[i].a?' class="auj"':"")+">"+c.map(function(x){ return '<div class="ch'+(x.ico==="🧰"?" t":"")+(x.fait?"":" v")+'" title="'+esc(x.quoi+" · "+x.nom+" · "+x.q.join(", "))+'">'+x.ico+" "+hTx(x.d)+"<span>"+esc(x.nom)+"</span></div>"; }).join("")+"</td>"; }).join("")+"</tr>"; }).join("")+"</tbody></table>":'<div class="rie">Personne de noté cette semaine.</div>')
    +blocSans(R.sans,R.sans)+pasLu()+(R.gens.some(function(g){ return g.j.some(function(c){ return c.some(function(x){ return !x.fait; }); }); })?'<p class="no">En pointillés : prévu.</p>':"")+"</div>";
   w._s=R.sans; }
  /* les autres tâches passées et prévues de la période, à part des missions */
  function blocTaches(dd){ var P={}; (o.taches&&o.taches()||[]).filter(function(l){ return l.start>=dd; }).forEach(function(l){ l.q.forEach(function(n){ var k=o.cle(n), x=P[k]=P[k]||{}; x[l.tache]=(x[l.tache]||0)+1; }); });
   var K=Object.keys(P).map(function(k){ return {n:o.nom(k),x:P[k]}; }).sort(function(a,b){ return a.n.localeCompare(b.n,"fr"); });
   return K.length?'<h2>À part : autres tâches</h2><div class="eqC">'+K.map(function(g){ return '<div class="eqA"><b>'+esc(g.n)+"</b><span>"+Object.keys(g.x).map(function(t){ return esc(t)+" "+g.x[t]; }).join(" · ")+"</span></div>"; }).join("")+"</div>":""; }
  function dessiner(){ if(J===7) return dessinerSemaine(); var C=compter(o.lignes(),{jours:J,cle:o.cle,tout:o.tout}), vus={}, T=[];
   o.gens.forEach(function(g){ vus[g.k]=1; T.push(g); }); Object.keys(C.n).forEach(function(k){ if(!vus[k]) T.push({k:k,n:o.nom(k)}); });
   T.sort(function(a,b){ return a.n.localeCompare(b.n,"fr"); });
   var mx=Math.max.apply(null,[1].concat(T.map(function(g){ return C.n[g.k]?C.n[g.k].total:0; }))), OF=Object.keys(C.office), S=plus?C.sans:C.sans.slice(0,3), dd=C.depuis, z=function(n){ return String(n).padStart(2,"0"); };
   w.innerHTML='<div class="in">'+tete()
    +'<div class="eqC">'+T.map(function(g){ var x=C.n[g.k]||{total:0,venir:0}, f=x.total-x.venir; return '<div class="eqR"><div><b>'+esc(g.n)+"</b><small>"+detail(x)+(x.venir?"&ensp;dont "+x.venir+" à venir":"")+"</small></div><em>"+x.total+'</em><div class="ba" aria-hidden="true"><i style="width:'+100*f/mx+'%"></i><i style="width:'+100*x.venir/mx+'%"></i></div></div>'; }).join("")+"</div>"
    +(OF.length?'<h2>À part : attribuées d\'office</h2><div class="eqC">'+OF.map(function(k){ return '<div class="eqA"><b>'+esc(o.nom(k))+"</b><span>"+detail(C.office[k])+"</span></div>"; }).join("")+"</div>":"")
    +blocTaches(dd)+blocSans(S,C.sans)+pasLu()
    +'<p class="no">Des missions, pas des heures. Depuis le '+z(dd.getDate())+"/"+z(dd.getMonth()+1)+", et ce qui est déjà prévu.</p></div>";
   w._s=C.sans; }
  function fermer(){ w.remove(); document.removeEventListener("keydown",clav,true); document.documentElement.style.overflow=""; if(o.ferme) o.ferme(); try{ retour&&retour.isConnected&&retour.focus({preventScroll:true}); }catch(e){} }
  function clav(e){ if(e.key==="Escape"&&!document.getElementById("pfqf")){ e.stopPropagation(); fermer(); } }
  w.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var d=b.dataset;
   if("x" in d) fermer(); else if(d.j){ J=+d.j; dessiner(); } else if(d.w){ LUN=new Date(LUN.getFullYear(),LUN.getMonth(),LUN.getDate()+ +d.w); dessiner(); var y=w.querySelector('[data-w="'+d.w+'"]'); y&&y.focus({preventScroll:true}); } else if("plus" in d){ plus=true; dessiner(); } else if(d.s) o.noter(w._s[+d.s],function(){ document.documentElement.style.overflow="hidden"; dessiner(); }); });
  document.addEventListener("keydown",clav,true); document.documentElement.style.overflow="hidden"; dessiner(); document.body.appendChild(w); w.querySelector("[data-x]").focus({preventScroll:true}); }

 window.PFEQ={compter:compter,semaine:semaine,moins:moins,ouvrir:ouvrir};
})();
