/* 23/12/2026 (l'agence : « le nombre de fois où ils ont travaillé, pour qu'on puisse à peu près équilibrer les tâches ») :
   combien de missions pour chaque porteur. Un repère pour choisir l'équipe, PAS un classement : ordre alphabétique, aucun rouge, aucun rang.
     - on compte des MISSIONS, jamais des heures ; cérémonie + inhumation (ou convoi) du même défunt le même jour = une seule ;
     - 30 derniers jours (ou 3 mois) ET ce qui est déjà prévu ;
     - une mission donnée d'office à la ⭐ personne par défaut (Sarrebruck, urnes) est montrée à part : elle ne fausse pas l'équilibre ;
     - rien d'avant le 21/12/2026 : les porteurs n'étaient pas notés partout. Une mission passée sans porteur est dite, jamais oubliée ;
     - les « moins pris » ne sont proposés qu'à partir de 10 missions notées.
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

 /* → {n:{clé:{total, venir, cer, meb, cre, urn}}, office:{clé:{…}}, missions, sans:[[lignes]…], depuis:Date} */
 function compter(L,o){ o=o||{}; var cle=o.cle||norm, now=o.now||new Date(), a=jour0(now); a.setDate(a.getDate()-(o.jours||30)); var depuis=!o.tout&&a<DEBUT?DEBUT:a;
  var C={n:{},office:{},missions:0,sans:[],depuis:depuis}, M={};
  L.forEach(function(l,i){ if(!GENRE[l.type]||!l.start||l.start<depuis||l.statut==="Annulé") return;
   var k=SUITE.indexOf(l.type)>=0?norm(l.title)+"|"+l.start.toDateString():"l"+i; (M[k]=M[k]||[]).push(l); });
  Object.keys(M).forEach(function(k){ var g=M[k].sort(function(x,y){ return x.start-y.start; }), l=g[0], venir=l.start>now, P={};
   g.forEach(function(x){ x.q.forEach(function(n){ P[cle(n)]=1; }); }); P=Object.keys(P);
   if(!P.length){ if(!venir&&!(l.type==="Crémation"&&!l.sar)) C.sans.push(g); return; }
   var E=etoiles(l).map(function(n){ return cle(n); }), compte=false;
   P.forEach(function(p){ var off=E.indexOf(p)>=0, B=off?C.office:C.n, x=B[p]=B[p]||{total:0,venir:0,cer:0,meb:0,cre:0,urn:0}; x.total++; x[GENRE[l.type]]++; if(venir) x.venir++; if(!off) compte=true; });
   if(compte) C.missions++; });
  C.sans.sort(function(x,y){ return y[0].start-x[0].start; });
  return C; }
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
  +"#pfeq .no{color:#5f5f66;font-size:15px;margin:16px 4px 0}#pfeq button:focus{outline:none}#pfeq button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}";
 var detail=function(x){ return GENRES.filter(function(g){ return x[g[0]]; }).map(function(g){ return '<span title="'+x[g[0]]+" "+(x[g[0]]>1?g[3]:g[2])+'">'+g[1]+" "+x[g[0]]+"</span>"; }).join("&ensp;"); };

 /* o = {lignes:()=>[…], gens:[{k:clé, n:nom affiché}], nom:clé=>nom affiché, cle, tout, noter:(groupe de lignes, suite)=>{} } */
 function ouvrir(o){ if(document.getElementById("pfeq")) return; var J=30, plus=false, retour=document.activeElement;
  if(!document.getElementById("pfeqCss")){ var s=document.createElement("style"); s.id="pfeqCss"; s.textContent=CSS; document.head.appendChild(s); }
  var w=document.createElement("div"); w.id="pfeq"; w.className="no-pf"; w.setAttribute("role","dialog"); w.setAttribute("aria-modal","true"); w.setAttribute("aria-label","Équilibre entre les porteurs");
  function dessiner(){ var C=compter(o.lignes(),{jours:J,cle:o.cle,tout:o.tout}), vus={}, T=[];
   o.gens.forEach(function(g){ vus[g.k]=1; T.push(g); }); Object.keys(C.n).forEach(function(k){ if(!vus[k]) T.push({k:k,n:o.nom(k)}); });
   T.sort(function(a,b){ return a.n.localeCompare(b.n,"fr"); });
   var mx=Math.max.apply(null,[1].concat(T.map(function(g){ return C.n[g.k]?C.n[g.k].total:0; }))), OF=Object.keys(C.office), S=plus?C.sans:C.sans.slice(0,3), dd=C.depuis, z=function(n){ return String(n).padStart(2,"0"); };
   w.innerHTML='<div class="in"><button type="button" class="re no-pf" data-x>‹ Retour</button><div class="hd"><h1>Équilibre</h1><div class="sg no-pf" role="group" aria-label="Période">'+[[30,"30 jours"],[90,"3 mois"]].map(function(p){ return '<button type="button" class="no-pf'+(J===p[0]?" on":"")+'" data-j="'+p[0]+'" aria-pressed="'+(J===p[0])+'">'+p[1]+"</button>"; }).join("")+"</div></div>"
    +'<div class="eqC">'+T.map(function(g){ var x=C.n[g.k]||{total:0,venir:0}, f=x.total-x.venir; return '<div class="eqR"><div><b>'+esc(g.n)+"</b><small>"+detail(x)+(x.venir?"&ensp;dont "+x.venir+" à venir":"")+"</small></div><em>"+x.total+'</em><div class="ba" aria-hidden="true"><i style="width:'+100*f/mx+'%"></i><i style="width:'+100*x.venir/mx+'%"></i></div></div>'; }).join("")+"</div>"
    +(OF.length?'<h2>À part : attribuées d\'office</h2><div class="eqC">'+OF.map(function(k){ return '<div class="eqA"><b>'+esc(o.nom(k))+"</b><span>"+detail(C.office[k])+"</span></div>"; }).join("")+"</div>":"")
    +(C.sans.length?"<h2>"+C.sans.length+" mission"+(C.sans.length>1?"s":"")+' sans porteur noté</h2><div class="eqC">'+S.map(function(g){ var q=g[0].start; return '<div class="eqA"><div><b>'+esc(g[0].title)+"</b><span>"+esc(g[0].type)+" · "+z(q.getDate())+"/"+z(q.getMonth()+1)+'</span></div><button type="button" class="no-pf" data-s="'+C.sans.indexOf(g)+'">Noter</button></div>'; }).join("")+(C.sans.length>S.length?'<button type="button" class="pl no-pf" data-plus>Voir les '+C.sans.length+"</button>":"")+"</div>":"")
    +'<p class="no">Des missions, pas des heures. Depuis le '+z(dd.getDate())+"/"+z(dd.getMonth()+1)+", et ce qui est déjà prévu.</p></div>";
   w._s=C.sans; }
  function fermer(){ w.remove(); document.removeEventListener("keydown",clav,true); document.documentElement.style.overflow=""; if(o.ferme) o.ferme(); try{ retour&&retour.isConnected&&retour.focus({preventScroll:true}); }catch(e){} }
  function clav(e){ if(e.key==="Escape"&&!document.getElementById("pfqf")){ e.stopPropagation(); fermer(); } }
  w.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var d=b.dataset;
   if("x" in d) fermer(); else if(d.j){ J=+d.j; dessiner(); } else if("plus" in d){ plus=true; dessiner(); } else if(d.s) o.noter(w._s[+d.s],function(){ document.documentElement.style.overflow="hidden"; dessiner(); }); });
  document.addEventListener("keydown",clav,true); document.documentElement.style.overflow="hidden"; dessiner(); document.body.appendChild(w); w.querySelector("[data-x]").focus({preventScroll:true}); }

 window.PFEQ={compter:compter,moins:moins,ouvrir:ouvrir};
})();
