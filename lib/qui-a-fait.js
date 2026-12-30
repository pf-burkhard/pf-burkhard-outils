/* 23/12/2026 (l'agence : « pour valider les porteurs, qui l'a fait, il faudrait ouvrir un autre menu un peu plus simple ») :
   l'écran « Qui l'a fait ? », le même depuis l'accueil et depuis le Planning. Il se pose par-dessus la page : fermé, on est resté où on était.
     - les porteurs prévus sont écrits en grand, UN bouton « ✓ C'est fait » ; « Changer les porteurs » montre tous les prénoms ;
     - cérémonie + inhumation du même défunt le même jour = une seule question (toujours la même équipe), sauf équipes différentes ;
     - après le dernier : « ✓ … · Annuler » pendant 6 secondes, qui remet tout comme avant.
   Écrit : la mission au Planning (Statut Fait, PorteursNoms ou Accompagnant pour Sarrebruck) et une ligne au Journal (lib/fait-journal.js).
   PFAFAIT.grouper(lignes, planning) → [[ligne, ligne]…] ; une ligne = {_id, Title, TypeInter, Lieu, Quand, Statut, PorteursNoms, Accompagnant}
   29/12/2026, 17 h 27 (l'agence : « valider les personnes, enregistrer, le C'est fait… un peu trop long à chaque fois ») :
     - l'équipe est notée : UN toucher sur les prénoms (accueil) note tout, sans ouvrir d'écran (PFAFAIT.direct) ; « Changer » ouvre l'écran ;
     - rien n'est noté : la dernière équipe du même genre de mission est déjà cochée (PFAFAIT.proposer), jamais écrite sans un toucher.
   PFAFAIT.equipe(groupes) → les prénoms, si toutes les missions ont la même équipe ; sinon []
   PFAFAIT.proposer(mission, planning, gens) → [prénoms]
   PFAFAIT.direct(comme ouvrir) → Promise (rejette si rien n'a pu être noté)
   PFAFAIT.ouvrir({nom, plan, groupes, gens:[prénoms], demo, jeton, change:(lignes changées)=>{…}})
   Aucun nom de personne ici (dépôt public). ?demo : rien n'est écrit. */
(function(){
 "use strict";
 if(window.PFAFAIT) return;
 var panne=function(e,seul){ return window.PFLU?PFLU.dire(e,seul):"réessayez"; };   // la phrase simple (lib/etat-lecture.js)
 var LISTE="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/Planning/items/";
 var ICO={"Mise en bière":"⚰️","Sortie de corps":"⚰️","Cérémonie":"⛪","Inhumation":"🪦","Convoi":"🚗","Transfert":"🚐","Avant mise en bière":"🚐","Crémation":"🔥","Inhumation d'urne":"⚱️","Columbarium":"⚱️","Dispersion":"⚱️","Scellement sur monument":"⚱️"};
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); };
 var esc=function(s){ return S(s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); };
 var noms=function(v){ return S(v).split(/[;,]/).map(S).filter(Boolean); };
 var sarre=function(p){ return p.TypeInter==="Crémation"&&/sarre|saar/i.test(p.Lieu||""); };
 var gens=function(p){ return window.PFDEF?PFDEF.qui(p):noms(sarre(p)?p.Accompagnant:p.PorteursNoms); };
 var cleE=function(L){ return L.map(norm).sort().join("|"); };
 var pareil=function(a,b){ return a===b||(a._id!=null&&a._id===b._id); };
 function grouper(L,plan){ var pris=[], out=[], deja=function(p){ return pris.some(function(x){ return pareil(x,p); }); };
  L.slice().sort(function(a,b){ return new Date(a.Quand)-new Date(b.Quand); }).forEach(function(p){ if(deja(p)) return; var g=[p]; pris.push(p);
   if(p.TypeInter==="Cérémonie") (plan||L).forEach(function(x){ if(deja(x)||!/^(Inhumation|Convoi)$/.test(x.TypeInter)||x.Statut==="Fait"||x.Statut==="Annulé"||norm(x.Title)!==norm(p.Title)||!x.Quand||new Date(x.Quand).toDateString()!==new Date(p.Quand).toDateString()) return;
     var a=gens(p), b=gens(x); if(a.length&&b.length&&cleE(a)!==cleE(b)) return; g.push(x); pris.push(x); });
   out.push(g); });
  return out; }
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], z=function(n){ return String(n).padStart(2,"0"); };
 var h=function(q){ return q.getHours()||q.getMinutes()?" "+q.getHours()+" h"+(q.getMinutes()?" "+z(q.getMinutes()):""):""; };
 function quoi(g){ var q=new Date(g[0].Quand), t=g.map(function(p,i){ var ty=sarre(p)?"Crémation à Sarrebruck":p.TypeInter; return (i?"puis "+ty.toLowerCase():ty)+h(new Date(p.Quand)); }).join(" ");
  return (isNaN(q)||q.toDateString()===new Date().toDateString()?"":JC[q.getDay()]+" "+z(q.getDate())+"/"+z(q.getMonth()+1)+" · ")+t; }

 var CSS="#pfqf{position:fixed;inset:0;z-index:2147482000;background:#f5f5f7;overflow:auto;overscroll-behavior:contain;font:17px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f;padding:max(14px,env(safe-area-inset-top)) 18px max(24px,env(safe-area-inset-bottom))}"
  +"#pfqf *{box-sizing:border-box}#pfqf .in{max-width:480px;margin:0 auto}#pfqf button{font:inherit;border:0;cursor:pointer;margin:0;width:auto}"
  +"#pfqf .re{height:46px;background:none;color:#0071e3;font-weight:600;padding:0}#pfqf h1{font-size:34px;line-height:1.1;letter-spacing:-.02em;margin:4px 0 0}"
  +"#pfqf .mi{display:flex;gap:14px;align-items:center;margin:16px 0 20px}#pfqf .mi i{font-style:normal;font-size:30px}#pfqf .mi b{display:block;font-size:20px}#pfqf .mi span{display:block;color:#5f5f66;font-size:16px}"
  +"#pfqf .wh{background:#fff;border-radius:24px;padding:8px 20px}#pfqf .wh div{display:flex;align-items:center;justify-content:space-between;min-height:58px;font-size:24px;font-weight:700}#pfqf .wh div+div{border-top:1px solid #ececf0}#pfqf .wh em{font-style:normal;color:#0071e3}"
  +"#pfqf .gr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#pfqf .gr button{min-height:58px;padding:4px;border-radius:15px;background:#fff;color:#1d1d1f;font-weight:600;overflow-wrap:anywhere;line-height:1.15}#pfqf .gr .on{background:#0071e3;color:#fff}"
  +"#pfqf .au{display:flex;gap:8px;margin-top:10px}#pfqf .au input{flex:1;min-width:0;height:50px;border:1px solid #d2d2d7;border-radius:14px;padding:0 14px;font:inherit;background:#fff}#pfqf .au button{padding:0 14px;background:none;color:#0071e3;font-weight:700}"
  +"#pfqf .bi{display:grid;gap:10px;margin-top:20px}#pfqf .ok,#pfqf .pfch{border-radius:16px;font-weight:700}#pfqf .ok{height:66px;font-size:21px;background:#0071e3;color:#fff}#pfqf .ok:disabled{background:#d9d9df;color:#5f5f66;cursor:default}#pfqf .pfch{height:56px;background:#e3effd;color:#0071e3}"
  +"#pfqf button:focus{outline:none}#pfqf button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}#pfqf .gr button{min-height:58px!important}"
  +"#pfqf .er{color:#b3261e;font-weight:600;margin:12px 0 0}#pfqf .er:empty{display:none}"
  +"#pfqfT{position:fixed;left:50%;transform:translateX(-50%);width:min(430px,calc(100% - 32px));bottom:max(24px,env(safe-area-inset-bottom));z-index:2147482001;background:#fff;border-radius:18px;box-shadow:0 8px 30px rgba(0,0,0,.2);padding:8px 8px 8px 18px;display:flex;align-items:center;gap:10px;min-height:62px;box-sizing:border-box;font:600 17px/1.3 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f}#pfqfT span{flex:1;min-width:0}#pfqfT button{border:0;background:none;height:46px;padding:0 14px;color:#0071e3;font:inherit;font-weight:700;cursor:pointer}";
 function style(){ if(document.getElementById("pfqfCss")) return; var s=document.createElement("style"); s.id="pfqfCss"; s.textContent=CSS; document.head.appendChild(s); }

 async function ecrire(o,p,ch){ if(!o.demo){ var t=await o.jeton(["Sites.ReadWrite.All"]);
   var r=await fetch(LISTE+encodeURIComponent(p._id)+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(ch)}); if(!r.ok) throw new Error("Microsoft "+r.status); }
  Object.assign(p,ch); }
 function journal(o,p,defaire){ if(!o.demo&&window.PFFAIT) PFFAIT.noter({nom:p.Title,type:p.TypeInter,prevue:null,faite:new Date(p.Quand),par:gens(p),defaire:!!defaire},o.jeton); }

 function toast(t,annuler){ var v=document.getElementById("pfqfT"); if(v) v.remove(); v=document.createElement("div"); v.id="pfqfT"; v.className="no-pf"; v.setAttribute("role","status"); v.innerHTML="<span>"+esc(t)+"</span>"+(annuler?'<button type="button" class="no-pf">Annuler</button>':"");
  document.body.appendChild(v); var k=setTimeout(function(){ v.remove(); },6000); if(annuler) v.querySelector("button").onclick=function(){ clearTimeout(k); v.remove(); annuler(); }; }

 function equipe(G){ var E=[]; (G||[]).forEach(function(g){ g.forEach(function(p){ E.push(gens(p)); }); }); E=E.filter(function(x,i){ return x.length||G.length>1; });
  return E.length&&E.every(function(x){ return x.length&&cleE(x)===cleE(E[0]); })?E[0].slice():[]; }
 /* la dernière équipe du même genre de mission, sans ceux qui sont ailleurs à la même heure : le calcul commun « déjà pris » (lib/creneau.js, 29/12/2026) si la page l'a,
    sinon à 2 heures près. Sans lui, une équipe cochée d'avance pouvait être aussitôt signalée « déjà prise » */
 function ailleurs(p,T){ var C=window.PFCRENEAU, m=function(x){ return {id:x._id,nom:S(x.Title),type:x.TypeInter,quand:new Date(x.Quand),lieu:S(x.Lieu),qui:gens(x),statut:x.Statut||"Prévu"}; }, un=function(n){ return norm(n).split(" ")[0]; };
  if(!C) return function(){ return false; }; var L=T.map(m), x=m(p), t; L.push(x); t=C.suite(x,L)||x; var c=C.creneau(t,L), eux=L.filter(function(y){ return C.norm(y.nom)===C.norm(x.nom); });
  return function(n){ return C.chocs(c,L,{qui:n,sauf:eux,meme:function(a,b){ return un(a)===un(b); }}).length>0; }; }
 function proposer(p,plan,G){ var q=+new Date(p.Quand), T=(plan||[]).filter(function(x){ return !pareil(x,p)&&x.Statut!=="Annulé"&&x.Quand; });
  /* 29/12/2026 : le même défunt, le même jour, à la cérémonie ou au cimetière : c'est cette équipe-là (la règle de « grouper »), avant la dernière d'un autre dossier */
  var CI=/^(Cérémonie|Inhumation|Convoi)$/, m=CI.test(p.TypeInter)&&T.filter(function(x){ return CI.test(x.TypeInter)&&norm(x.Title)===norm(p.Title)&&new Date(x.Quand).toDateString()===new Date(p.Quand).toDateString()&&gens(x).length; })[0];
  var d=m||T.filter(function(x){ return x.TypeInter===p.TypeInter&&sarre(x)===sarre(p)&&+new Date(x.Quand)<q&&gens(x).length; }).sort(function(a,b){ return new Date(b.Quand)-new Date(a.Quand); })[0]; if(!d) return [];
  var pris=T.filter(function(x){ return norm(x.Title)!==norm(p.Title)&&Math.abs(+new Date(x.Quand)-q)<72e5; }).map(gens).reduce(function(a,b){ return a.concat(b); },[]).map(norm), la=ailleurs(p,T);
  return gens(d).map(function(n){ return (G||[]).filter(function(g){ return norm(g)===norm(n)||norm(g).split(" ")[0]===norm(n); })[0]; }).filter(function(n,i,L){ return n&&L.indexOf(n)===i&&!la(n)&&pris.indexOf(norm(n))<0&&pris.indexOf(norm(n).split(" ")[0])<0; }); }
 async function remettre(o,faits){ try{ for(var k=0;k<faits.length;k++){ var x=faits[k]; await ecrire(o,x.p,x.avant); journal(o,x.p,true); } o.change&&o.change(faits.map(function(y){ return y.p; })); toast("↩︎ Annulé"); }
  catch(e){ o.change&&o.change(faits.map(function(y){ return y.p; })); toast("⚠️ Pas annulé : "+panne(e)); } }
 async function direct(o){ style(); var faits=[], L=equipe(o.groupes), rate=null; if(!L.length) return ouvrir(o);
  try{ for(var i=0;i<o.groupes.length;i++) for(var k=0;k<o.groupes[i].length;k++){ var p=o.groupes[i][k]; if(p.Statut==="Fait") continue; var av=p.Statut||"Prévu"; await ecrire(o,p,{Statut:"Fait"}); faits.push({p:p,avant:{Statut:av}}); journal(o,p); } }catch(e){ rate=e; }
  if(faits.length&&o.change) o.change(faits.map(function(x){ return x.p; }));
  if(rate) toast("⚠️ Pas enregistré : "+panne(rate)); else if(faits.length) toast("✓ C'est fait · "+L.join(", "),function(){ remettre(o,faits); });
  if(rate&&!faits.length) throw rate; }

 function ouvrir(o){ var G=(o.groupes||[]).filter(function(g){ return g.length; }), i=0, faits=[], L=[], tout=false, err="", occupe=false, retour=document.activeElement; if(!G.length||document.getElementById("pfqf")) return;
  style(); var vt=document.getElementById("pfqfT"); if(vt) vt.remove(); var w=document.createElement("div"); w.id="pfqf"; w.className="no-pf"; w.setAttribute("role","dialog"); w.setAttribute("aria-modal","true"); w.setAttribute("aria-label","Qui l'a fait ?");
  var a=function(n){ return L.some(function(x){ return norm(x)===norm(n); }); }, plus=[];
  function prendre(){ L=[]; G[i].some(function(p){ L=gens(p).slice(); return L.length; }); plus=L.slice(); tout=!L.length; if(tout) L=proposer(G[i][0],o.plan,o.gens); err=""; }
  function dessiner(){ var g=G[i], vus={}, T=(o.gens||[]).concat(plus).filter(function(n){ var k=norm(n); if(!k||vus[k]) return false; return vus[k]=1; });
   w.innerHTML='<div class="in"><button type="button" class="re no-pf" data-x>‹ Retour</button><h1>Qui l\'a fait ?</h1><div class="mi"><i>'+(ICO[g[0].TypeInter]||"📌")+'</i><div><b>'+esc(o.nom)+'</b><span>'+esc(quoi(g))+'</span></div></div>'
    +(tout?'<div class="gr no-pf">'+T.map(function(n){ return '<button type="button" class="no-pf'+(a(n)?" on":"")+'" data-n="'+esc(n)+'" aria-pressed="'+a(n)+'">'+esc(n)+'</button>'; }).join("")+'</div><div class="au"><input class="no-garde" aria-label="Autre porteur" placeholder="Autre porteur" autocomplete="off"><button type="button" class="no-pf" data-plus>Ajouter</button></div>'
      :'<div class="wh">'+L.map(function(n){ return "<div>"+esc(n)+"<em>✓</em></div>"; }).join("")+'</div>')
    +'<div class="bi"><button type="button" class="ok no-pf" data-ok'+(L.length&&!occupe?"":" disabled")+'>'+(occupe?"Un instant…":L.length?"✓ C'est fait":"Touchez les prénoms")+'</button>'+(tout?"":'<button type="button" class="pfch no-pf" data-ch>Changer les porteurs</button>')+'</div><p class="er" role="alert">'+esc(err)+'</p></div>'; }
  function fermer(){ w.remove(); document.removeEventListener("keydown",clav,true); document.documentElement.style.overflow=""; try{ retour&&retour.focus&&retour.focus({preventScroll:true}); }catch(e){}
   if(!faits.length) return; o.change&&o.change(faits.map(function(x){ return x.p; }));
   var N=[]; faits.forEach(function(x){ gens(x.p).forEach(function(n){ if(N.indexOf(n)<0) N.push(n); }); });
   toast("✓ C'est fait · "+N.join(", "),defaire); }
  function defaire(){ return remettre(o,faits); }
  async function ok(){ if(occupe||!L.length) return; occupe=true; err=""; dessiner(); var g=G[i];
   try{ for(var k=0;k<g.length;k++){ var p=g[k], c=sarre(p)?"Accompagnant":"PorteursNoms", ch={Statut:"Fait"}, av={Statut:p.Statut||"Prévu"}; if(faits.some(function(x){ return x.p===p; })) continue; ch[c]=L.join(", "); av[c]=S(p[c]); await ecrire(o,p,ch); faits.push({p:p,avant:av}); journal(o,p); }
    occupe=false; i++; if(i>=G.length) return fermer(); prendre(); dessiner(); w.scrollTop=0; }
   catch(e){ occupe=false; err="Pas enregistré : "+panne(e)+"."; dessiner(); } }
  function ajouter(){ var v=S(w.querySelector(".au input").value); if(!v) return; v.split(/[;,]/).map(S).filter(Boolean).forEach(function(n){ var d=(o.gens||[]).concat(plus).find(function(x){ return norm(x)===norm(n); }); if(!d){ plus.push(n); d=n; } if(!a(d)) L.push(d); }); dessiner(); }
  function clav(e){ if(e.key==="Escape"){ e.stopPropagation(); if(!occupe) fermer(); } else if(e.key==="Enter"&&e.target.closest&&e.target.closest(".au input")){ e.preventDefault(); ajouter(); } }
  w.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b||occupe) return; var d=b.dataset;
   if("x" in d) fermer(); else if("ch" in d){ tout=true; dessiner(); } else if("plus" in d) ajouter(); else if("ok" in d) ok();
   else if("n" in d){ L=a(d.n)?L.filter(function(x){ return norm(x)!==norm(d.n); }):L.concat([d.n]); dessiner(); } });
  document.addEventListener("keydown",clav,true); document.documentElement.style.overflow="hidden"; prendre(); dessiner(); document.body.appendChild(w); var f=w.querySelector("[data-ok]"); if(f) f.focus({preventScroll:true}); }

 /* 29/12, 18 h 44 : la même écriture, sans écran ni message, pour « Fiches rendues » (lib/fiches-rendues.js). Rendent {faits, err} : ce qui a été écrit, et la panne s'il y en a une. */
 async function noterG(o,g,L){ var faits=[], err=""; try{ for(var k=0;k<g.length;k++){ var p=g[k]; if(p.Statut==="Fait") continue; var c=sarre(p)?"Accompagnant":"PorteursNoms", av={Statut:p.Statut||"Prévu"}, ch={Statut:"Fait"}; av[c]=S(p[c]); if(cleE(gens(p))!==cleE(L)||!S(p[c])) ch[c]=L.join(", "); await ecrire(o,p,ch); faits.push({p:p,avant:av}); journal(o,p); } }catch(e){ err=panne(e); } return {faits:faits,err:err}; }
 async function annulerG(o,F){ var faits=[], err=""; try{ for(var k=0;k<F.length;k++){ await ecrire(o,F[k].p,F[k].avant); faits.push(F[k]); journal(o,F[k].p,true); } }catch(e){ err=panne(e); } return {faits:faits,err:err}; }
 window.PFAFAIT={gens:gens,noter:noterG,annuler:annulerG,grouper:grouper,equipe:equipe,proposer:proposer,direct:direct,ouvrir:ouvrir,quoi:quoi};
})();
