/* 29/12/2026, 18 h 44 (l'agence : « une fois que les porteurs ils ont fini, ils les posent… qu'on les récupère, et on voit : c'est bien le porteur là
   qui a fait ça, tac tac, on valide, on clique, c'est fait ») : la pile des fiches de mission, reprise en main.
     - une ligne par fiche (cérémonie + inhumation = une seule), dans l'ordre du jour, les porteurs prévus déjà écrits ;
     - c'est juste : UN toucher sur ✓ ; le stylo dit autre chose : on touche le prénom, on choisit le bon, puis ✓. Rien à taper ;
     - une fiche validée reste à sa place, en vert, avec « Annuler » : rien ne bouge sous le doigt pendant qu'on tourne la pile.
   Ce n'est PAS un papier en plus, ni un deuxième circuit : même écriture que « C'est fait » (lib/qui-a-fait.js), donc fait ici = fait au Planning, à l'accueil,
   sur la page du défunt et dans la liste des porteurs. À l'accueil, dès 2 fiches en attente, UNE ligne remplace les questions une par une.
   Aucune heure n'est demandée : les heures réelles sont sur la feuille signée de la semaine, jamais ici.
   PFRENDUES.liste(planning) → [[mission, mission]…] à valider · PFRENDUES.ouvrir({plan, gens:[prénoms], demo, jeton, change:(missions)=>{…}, fin:()=>{…}})
   Aucun nom de personne ici (dépôt public). ?demo : rien n'est écrit. */
(function(){
 "use strict";
 if(window.PFRENDUES||!window.PFAFAIT) return;
 var A=window.PFAFAIT, DEPUIS=new Date(2026,11,21), MARGE=36e5, JL=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"], MO=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); }, norm=function(s){ return S(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); }, z=function(n){ return String(n).padStart(2,"0"); };
 var esc=function(s){ return S(s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); };
 /* la même règle que « qui l'a fait ? » (lib/obseques-controle.js) : une heure notée, passée depuis 1 h, jamais une personne d'office (Sarrebruck, urnes) */
 function liste(plan){ var lim=Date.now()-MARGE, L=(plan||[]).filter(function(p){ if(!S(p.Title)||p.Statut==="Fait"||p.Statut==="Annulé"||!p.Quand||(window.PFDEF&&PFDEF.office(p))) return false; var q=new Date(p.Quand); return !isNaN(q)&&q>=DEPUIS&&+q<=lim&&!!(q.getHours()||q.getMinutes()); });
  return A.grouper(L,plan).filter(function(g){ return g.every(function(p){ return +new Date(p.Quand)<=lim; }); }).sort(function(a,b){ return new Date(a[0].Quand)-new Date(b[0].Quand); }); }
 function jour(d){ var n=Math.round((new Date().setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/864e5); return (n===0?"Aujourd'hui · ":n===1?"Hier · ":"")+JL[d.getDay()]+" "+d.getDate()+" "+MO[d.getMonth()]; }

 var CSS="#pffr{position:fixed;inset:0;z-index:2147481000;background:#f5f5f7;overflow:auto;overscroll-behavior:contain;font:17px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif;color:#1d1d1f;padding:max(14px,env(safe-area-inset-top)) 18px max(28px,env(safe-area-inset-bottom));box-sizing:border-box}"
  +"#pffr *{box-sizing:border-box}#pffr .in{max-width:940px;margin:0 auto}#pffr button{font:inherit;border:0;cursor:pointer;color:inherit}#pffr button:focus{outline:none}#pffr button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}"
  +"#pffr .re{background:none;color:#0071e3;height:44px;padding:0;font-weight:600}#pffr .te{display:flex;align-items:baseline;gap:12px;margin:4px 0 0}#pffr h1{font-size:30px;line-height:1.15;margin:0;letter-spacing:-.02em;flex:1;min-width:0}#pffr .nb{font-weight:600;color:#5f5f66;white-space:nowrap}"
  +"#pffr h2{font-size:17px;margin:24px 0 8px;color:#5f5f66;font-weight:600}"
  +"#pffr .fi{background:#fff;border-radius:20px;padding:14px 14px 14px 18px;margin:0 0 10px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 14px;align-items:center}"
  +"#pffr .mi b{display:block;font-size:19px;line-height:1.25}#pffr .mi span{color:#5f5f66}#pffr .ps{display:flex;flex-wrap:wrap;align-items:center;gap:8px;grid-column:1;grid-row:2}"
  +"#pffr .ps button{margin:0;min-height:46px;padding:0 16px;border-radius:999px;background:#f0f0f3;font-weight:600}#pffr .ps .on{background:#1d1d1f;color:#fff}#pffr .ps .pl{color:#0071e3;background:#e3effd;min-width:46px;padding:0 14px}#pffr .ps.pro button:not(.pl):not(.on){background:#fff;box-shadow:inset 0 0 0 1.5px #c7c7cc}#pffr .ps em{font-style:normal;color:#5f5f66;align-self:center}"
  +"#pffr .ok{grid-column:2;grid-row:1/3;width:92px;height:92px;border-radius:24px;background:#0071e3;color:#fff;font-size:38px;font-weight:700;line-height:1}#pffr .ok:disabled{background:#d9d9df;color:#8a8a90;cursor:default}"
  +"#pffr .gr{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;border-top:1px solid #ececf0;padding-top:12px}#pffr .gr p{grid-column:1/-1;margin:0;font-weight:600}#pffr .gr button{min-height:54px;padding:4px 8px;border-radius:15px;background:#f5f5f7;font-weight:600;overflow-wrap:anywhere;line-height:1.15}#pffr .gr .au{grid-column:1/-1;display:flex;gap:8px;margin:0}#pffr .au input{flex:1;min-width:0;height:54px;border:1px solid #d2d2d7;border-radius:15px;padding:0 14px;font:inherit;font-size:17px;background:#fff}#pffr .au button{min-width:72px;color:#0071e3}#pffr .gr .no{color:#b3261e;background:#fdecea}"
  +"#pffr .fa{background:#e9f7ee}#pffr .fa .mi b:before{content:'✓ ';color:#1a7f37}#pffr .fa .mi span{color:#14612c}#pffr .an{background:none;color:#0071e3;font-weight:600;height:46px;padding:0 10px}"
  +"#pffr .er{grid-column:1/-1;color:#b3261e;font-weight:600;margin:0}#pffr .bra{text-align:center;padding:56px 0 24px}#pffr .bra i{font-style:normal;display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:#1a7f37;color:#fff;font-size:44px;margin:0 auto 16px}#pffr .bra b{font-size:24px}#pffr .fin{display:block;width:100%;height:60px;border-radius:16px;background:#0071e3;color:#fff;font-weight:700;font-size:19px;margin:20px 0 0}"
  +"@media(max-width:520px){#pffr .ok{grid-row:1/3;width:76px;height:88px;border-radius:22px}#pffr .fi{padding:14px 12px 14px 16px;gap:10px}#pffr h1{font-size:28px}}@media print{#pffr{display:none}}";
 function style(){ if(document.getElementById("pffrCss")) return; var s=document.createElement("style"); s.id="pffrCss"; s.textContent=CSS; document.head.appendChild(s); }

 function ouvrir(o){ if(document.getElementById("pffr")) return; style(); var retour=document.activeElement, w=document.createElement("div"); w.id="pffr"; w.className="no-pf"; w.setAttribute("role","dialog"); w.setAttribute("aria-modal","true"); w.setAttribute("aria-label","Fiches rendues");
  var plus=[], F=liste(o.plan).map(function(g){ var E=A.equipe([g]), pro=!E.length; if(pro) g.some(function(p){ E=A.gens(p).slice(); return E.length; }); var dit=!!E.length; if(!dit) E=A.proposer(g[0],o.plan,o.gens); return {g:g,L:E,pro:!dit,etat:"",err:"",ch:null}; });
  var tous=function(){ var V={}; return (o.gens||[]).concat(plus).concat(F.reduce(function(a,f){ return a.concat(f.L); },[])).filter(function(n){ var k=norm(n); return k&&!V[k]&&(V[k]=1); }); };
  function ligne(f,i){ var p=f.g[0], fait=f.etat==="fait", oc=f.etat==="attente", h='<div class="mi"><b>'+esc(S(p.Title).replace(/^SUPPRIMER TEST\s+/i,""))+'</b><span>'+esc(fait?f.L.join(", "):A.quoi(f.g).replace(/^[a-z]+\. [\d/]+ · /i,""))+'</span></div>';
   if(fait) h+='<button type="button" class="an no-pf" data-an="'+i+'">Annuler</button>';
   else { h+='<div class="ps'+(f.pro?" pro":"")+'">'+f.L.map(function(n,k){ return '<button type="button" class="no-pf'+(f.ch===k?" on":"")+'" data-i="'+i+'" data-c="'+k+'" aria-label="'+esc(n)+', changer">'+esc(n)+'</button>'; }).join("")+'<button type="button" class="pl no-pf'+(f.ch===-1?" on":"")+'" data-i="'+i+'" data-c="-1" aria-label="Ajouter un porteur">'+(f.L.length?"＋":"＋ Qui l'a fait ?")+'</button></div>'
     +'<button type="button" class="ok no-pf" data-ok="'+i+'"'+(f.L.length&&!oc?"":" disabled")+' aria-label="C\'est fait par '+esc(f.L.join(", "))+' : '+esc(p.Title)+'">'+(oc?"…":"✓")+'</button>';
     if(f.ch!=null){ var T=tous().filter(function(n){ return !f.L.some(function(x){ return norm(x)===norm(n); }); }); h+='<div class="gr"><p>'+(f.ch<0?"Ajouter":"À la place de "+esc(f.L[f.ch]))+'</p>'+T.map(function(n){ return '<button type="button" class="no-pf" data-i="'+i+'" data-n="'+esc(n)+'">'+esc(n)+'</button>'; }).join("")+(f.au?'<div class="au"><input class="no-garde" aria-label="Autre prénom" placeholder="Autre prénom" autocomplete="off"><button type="button" class="no-pf" data-plus>OK</button></div>':'<button type="button" class="no-pf" data-i="'+i+'" data-autre>Autre…</button>')+(f.ch<0?"":'<button type="button" class="no no-pf" data-i="'+i+'" data-no>Enlever</button>')+'</div>'; }
     if(f.err) h+='<p class="er" role="alert">'+esc(f.err)+'</p>'; }
   return '<div class="fi'+(fait?" fa":"")+'" data-f="'+i+'">'+h+'</div>'; }
  function dessiner(){ var n=F.filter(function(f){ return f.etat==="fait"; }).length, h="", j="", fini=n===F.length, y=w.scrollTop;
   F.forEach(function(f,i){ var d=jour(new Date(f.g[0].Quand)); if(d!==j){ j=d; h+="<h2>"+esc(d)+"</h2>"; } h+=ligne(f,i); });
   w.innerHTML='<div class="in"><button type="button" class="re no-pf" data-x>‹ Retour</button><div class="te"><h1>Fiches rendues</h1>'+(F.length?'<span class="nb" aria-live="polite">'+n+" / "+F.length+'</span>':"")+'</div>'
    +(F.length?h+(fini?'<button type="button" class="fin no-pf" data-x>Terminé</button>':""):'<div class="bra"><i>✓</i><b>Aucune fiche en attente</b></div>')+'</div>'; w.scrollTop=y; }
  function foc(q){ var b=w.querySelector(q); if(b) b.focus({preventScroll:true}); }
  function fermer(){ if(F.some(function(f){ return f.etat==="attente"; })) return; w.remove(); document.removeEventListener("keydown",clav,true); document.documentElement.style.overflow=""; try{ retour&&retour.isConnected&&retour.focus({preventScroll:true}); }catch(e){} o.fin&&o.fin(); }
  async function valider(i){ var f=F[i]; if(f.etat||!f.L.length) return; f.etat="attente"; f.err=""; f.ch=null; dessiner();
   var R=await A.noter(o,f.g,f.L); f.faits=(f.faits||[]).concat(R.faits); if(R.err){ f.etat=""; f.err="Pas enregistré : "+R.err+". Réessayez."; } else { f.etat="fait"; f.pro=false; }
   if(R.faits.length&&o.change) o.change(R.faits.map(function(x){ return x.p; })); dessiner(); if(f.etat) foc('[data-ok]:not(:disabled)')||foc(".fin"); }
  async function annuler(i){ var f=F[i]; if(f.etat!=="fait") return; f.etat="attente"; dessiner(); var R=await A.annuler(o,f.faits); f.faits=f.faits.filter(function(x){ return R.faits.indexOf(x)<0; }); if(R.err){ f.etat="fait"; } else f.etat=""; f.err=R.err?"":""; if(o.change) o.change(f.g); dessiner(); if(R.err){ var c=w.querySelector('[data-f="'+i+'"]'); if(c) c.insertAdjacentHTML("beforeend",'<p class="er" role="alert">Pas annulé : '+esc(R.err)+'. Réessayez.</p>'); } }
  w.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b||b.disabled) return; var d=b.dataset, f=F[d.i];
   if("x" in d) fermer(); else if("plus" in d) autre(b); else if("ok" in d) valider(+d.ok); else if("an" in d) annuler(+d.an); else if(!f||f.etat) return;
   else if("c" in d){ f.ch=f.ch===+d.c?null:+d.c; F.forEach(function(x){ x.au=false; if(x!==f) x.ch=null; }); dessiner(); foc('[data-i="'+d.i+'"][data-c="'+d.c+'"]'); }
   else if("autre" in d){ f.au=true; dessiner(); foc(".au input"); }
   else if("n" in d||"no" in d) poser(+d.i,"no" in d?null:d.n); });
  function poser(i,n){ var f=F[i]; if(n===null) f.L.splice(f.ch,1); else if(!f.L.some(function(x){ return norm(x)===norm(n); })){ if(f.ch<0) f.L.push(n); else f.L[f.ch]=n; } f.ch=null; f.au=false; f.pro=false; dessiner(); foc('[data-ok="'+i+'"]'); }
  /* un porteur qui n'est pas dans la liste : la seule chose qui se tape */
  function autre(el){ var i=+el.closest("[data-f]").dataset.f, v=S(el.closest(".au").querySelector("input").value).replace(/[;,].*$/,""); if(!v) return; var c=tous().filter(function(n){ return norm(n)===norm(v); })[0]; if(!c){ plus.push(v); c=v; } poser(i,c); }
  function clav(e){ if(e.key==="Enter"&&e.target.closest&&e.target.closest("#pffr .au input")){ e.preventDefault(); e.stopPropagation(); autre(e.target); return; } if(e.key==="Escape"){ e.stopPropagation(); var f=F.filter(function(x){ return x.ch!=null; })[0]; if(f){ f.ch=null; dessiner(); } else fermer(); } }
  document.addEventListener("keydown",clav,true); document.documentElement.style.overflow="hidden"; dessiner(); document.body.appendChild(w); foc("[data-ok]:not(:disabled)"); }
 window.PFRENDUES={liste:liste,ouvrir:ouvrir};
})();
