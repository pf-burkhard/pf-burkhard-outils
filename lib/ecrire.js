/* 24/12/2026 (l'agence, maquette validée 8 h 46) : « 💬 Écrire à l'équipe », sur l'accueil : un message ou une demande à un collègue.
   Remplace « ＋ Noter un rappel » (un seul bouton pour les deux) : « un autre jour » et « chaque semaine » restent des rappels 📌 (lib/rappels.js).
   « Il ne faut pas trop charger » : chez celui qui reçoit, UNE seule ligne en tête de « À faire aujourd'hui », un message à la fois.
     « ✓ Vu » (ou « ✓ C'est fait » pour une demande) ou « Répondre » en 1 toucher : la ligne part, celui qui a écrit voit la réponse.
   Pour un défunt : le message va dans son dossier (lib/mots.js, Journal, « 💬 Un mot »), sur la ligne de ce défunt, pas ici.
   Aucun mail, rien ne sonne. Le compte de l'agence est partagé : toute l'équipe peut lire, la fenêtre le dit.
   Rangé dans l'espace de l'agence : liste « Cache appli », ligne « rappels », clé « m » (relu avant d'écrire, jamais deux écritures qui s'écrasent) :
     {id, de:clé, a:[clés], t:texte, f:1 si demande, le, vu:{clé:{le, f:1 si faite}}, rep:[{id, de, t, le, vu}]}
   Une demande faite par l'un l'est pour tous. Un échange terminé s'efface 30 jours après ; jamais un message pas encore lu.
   PFECRIRE.attend(m, clé) → ce qui attend cette personne (simple calcul) · PFECRIRE.monter({bouton, box, demo, test}) */
(function(){
 "use strict";
 if(window.PFECRIRE) return;
 var MAX=200, JOURS=30, RAPIDES=["D'accord","Je m'en occupe","Appelez-moi"];
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var pad=function(n){ return String(n).padStart(2,"0"); }, iso=function(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); };
 var moi=function(){ try{ return (window.PFQUI&&PFQUI.get&&PFQUI.get())||""; }catch(e){ return ""; } };
 var N=function(k){ return PFEQUIPE.nom(k); }, ident=function(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); };
 var JL=["","lundi","mardi","mercredi","jeudi","vendredi","samedi"], ERR=function(e){ return window.PFLU?PFLU.dire(e):S(e&&e.message||e).slice(0,100); };
 function quand(iso){ var d=new Date(iso); if(isNaN(d)) return ""; return (d.toDateString()===new Date().toDateString()?"":d.getDate()+"/"+pad(d.getMonth()+1)+" · ")+d.getHours()+" h"+(d.getMinutes()?" "+pad(d.getMinutes()):""); }
 var faite=function(m){ return Object.keys(m.vu||{}).filter(function(k){ return m.vu[k].f; })[0]||""; };

 /* ---------- le calcul : ce qui attend une personne, le plus ancien d'abord ---------- */
 function attend(M,k){ var out=[]; if(!k) return out;
  (M||[]).forEach(function(m){ if((m.a||[]).indexOf(k)>=0&&!(m.vu||{})[k]&&!faite(m)) out.push({m:m,de:m.de,t:m.t,le:m.le});
   if(m.de===k) (m.rep||[]).forEach(function(r){ if(!r.vu) out.push({m:m,r:r,de:r.de,t:r.t,le:r.le}); }); });
  return out.sort(function(a,b){ return String(a.le).localeCompare(String(b.le)); }); }
 function finie(m){ return (!!faite(m)||(m.a||[]).every(function(k){ return (m.vu||{})[k]; }))&&(m.rep||[]).every(function(r){ return r.vu; }); }
 function ranger(M){ var lim=Date.now()-JOURS*864e5; return (M||[]).filter(function(m){ return !finie(m)||Date.parse(m.le)>lim; }); }

 /* ---------- les écritures (chaque fonction peut être rejouée sur une liste relue) ---------- */
 var changer=function(fn){ return PFRAPPELS.changer(function(s){ s.m=ranger(s.m); fn(s); }); };
 var un=function(s,id){ return s.m.filter(function(m){ return m.id===id; })[0]; };
 async function lu(x,fait){ var k=moi(), le=new Date().toISOString();
  await changer(function(s){ var m=un(s,x.m.id); if(!m) return; if(x.r){ (m.rep||[]).forEach(function(r){ if(r.id===x.r.id) r.vu=le; }); return; } m.vu=m.vu||{}; m.vu[k]=fait?{le:le,f:1}:{le:le}; });
  return function(){ return changer(function(s){ var m=un(s,x.m.id); if(!m) return; if(x.r) (m.rep||[]).forEach(function(r){ if(r.id===x.r.id) delete r.vu; }); else if(m.vu) delete m.vu[k]; }); }; }
 /* répondre, c'est avoir lu ; répondre à une réponse = un nouveau message */
 async function repondre(x,t){ var k=moi(), le=new Date().toISOString(), id=ident(); t=S(t).slice(0,MAX);
  await changer(function(s){ var m=un(s,x.m.id); if(!m) throw new Error("ce message n'existe plus");
   if(x.r){ m.rep.forEach(function(r){ if(r.id===x.r.id) r.vu=le; }); if(!un(s,id)) s.m.push({id:id,de:k,a:[x.de],t:t,le:le,vu:{},rep:[]}); return; }
   m.vu=m.vu||{}; m.vu[k]={le:le}; m.rep=m.rep||[]; if(!m.rep.some(function(r){ return r.id===id; })) m.rep.push({id:id,de:k,t:t,le:le}); });
  return function(){ return changer(function(s){ var m=un(s,x.m.id); if(x.r){ s.m=s.m.filter(function(y){ return y.id!==id; }); if(m) m.rep.forEach(function(r){ if(r.id===x.r.id) delete r.vu; }); }
   else if(m){ m.rep=(m.rep||[]).filter(function(r){ return r.id!==id; }); delete m.vu[k]; } }); }; }

 /* ---------- la fenêtre ---------- */
 var CSS="#pfec{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9997;padding:16px}"
  +"#pfec form{background:#fff;border-radius:24px;max-width:600px;width:100%;box-sizing:border-box;max-height:94vh;overflow:auto;padding:24px 28px;box-shadow:0 20px 60px rgba(0,0,0,.18);font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif;color:#1f2f4d;font-size:17px;line-height:1.4}"
  +"#pfec h3{margin:0;font-size:24px}#pfec .l{display:block;margin:18px 0 8px;color:#5b6b85;font-size:16px;font-weight:650}#pfec [hidden]{display:none!important}"
  +"#pfec input,#pfec textarea{box-sizing:border-box;width:100%;font:inherit;font-size:18px;color:inherit;padding:11px 14px;min-height:50px;border:1.5px solid #d2d2d7;border-radius:12px;background:#fff}#pfec textarea{display:block;resize:vertical}#pfec input:focus,#pfec textarea:focus{outline:0;border-color:#0071e3;box-shadow:0 0 0 3px rgba(0,113,227,.15)}"
  +"#pfec .p{display:flex;flex-wrap:wrap;gap:8px}#pfec .p button{font:inherit;font-size:16px;font-weight:600;color:inherit;border:1.5px solid #d2d2d7;background:#fff;border-radius:999px;min-height:46px;padding:0 16px;cursor:pointer}#pfec .p button[aria-pressed=true]{background:#0071e3;border-color:#0071e3;color:#fff}"
  +"#pfec .d{font:inherit;font-weight:600;color:#0071e3;background:none;border:0;padding:0;min-height:44px;margin-top:8px;cursor:pointer}#pfec .e{margin:12px 0 0;font-weight:600;color:#8a5a00}#pfec .e:empty{display:none}"
  +"#pfec .b{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:18px}#pfec .b small{flex:1 1 150px;color:#5b6b85;font-size:15px}#pfec .b button{font:inherit;font-weight:650;min-height:48px;border-radius:12px;padding:0 18px;border:0;background:none;color:#0071e3;cursor:pointer}#pfec .b .ok{background:#0071e3;color:#fff}#pfec .b .ok:disabled{opacity:.4;cursor:default}"
  +"#pfec .h{margin-top:18px;border-top:1px solid #e5e5ea}#pfec .h p{margin:0;padding:10px 0;border-bottom:1px solid #eef0f3;overflow-wrap:anywhere}#pfec .h p:last-child{border:0;padding-bottom:0}#pfec .h span{display:block;color:#5b6b85;font-size:15px}#pfec .h .v{color:#187a33;font-weight:650}"
  +"#pfec button:focus-visible{outline:3px solid #9cc9f7;outline-offset:2px}body:has(#pfec) #pfRetour{display:none!important}"
  +"#fbEq b{display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}"
  +"@media(max-width:700px){#pfec{align-items:flex-end;padding:0}#pfec form{max-width:none;border-radius:24px 24px 0 0;padding:20px 16px calc(16px + env(safe-area-inset-bottom))}#pfec .p{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}#pfec .p button{padding:0 6px}#pfec .p.s{grid-template-columns:repeat(3,minmax(0,1fr))}#pfec .l{margin-top:14px}#pfec .b{position:sticky;bottom:0;background:#fff;margin-top:8px;padding:8px 0;gap:4px 8px}#pfec .b small{flex-basis:100%}#pfec .b .ok{flex:1}}";
 function css(){ if(document.getElementById("pfecS")) return; var s=document.createElement("style"); s.id="pfecS"; s.textContent=CSS; document.head.appendChild(s); }

 function monter(o){ var box=o.box, bt=o.bouton; if(!box||!bt||!window.PFRAPPELS||!window.PFEQUIPE) return; css();
  var demo=!!o.demo, test=!!o.test, L=[], libre=0;
  var mien=function(t){ return test===/^SUPPRIMER TEST/i.test(t); }, net=function(t){ return S(t).replace(/^SUPPRIMER TEST\s+/i,""); }, marque=function(t){ return test&&mien(t)===false?"SUPPRIMER TEST "+t:t; };
  var messages=function(){ return PFRAPPELS.messages().filter(function(m){ return mien(m.t); }); };
  function dessiner(){ if(PFRAPPELS.pret()) bt.hidden=false; L=attend(messages(),moi()); var x=L[0], h="";
   if(x){ var n=L.length-1; h='<div data-id="eq-'+esc((x.r||x.m).id)+'" data-seul data-haut><i>💬</i><div><b>'+esc(net(x.t))+'</b><span>'+esc(N(x.de)||"L'équipe")+(x.r?" vous répond":"")+" · "+esc(quand(x.le))+(n?" · "+n+" autre"+(n>1?"s":"")+" ensuite":"")+'</span></div>'
     +'<div class="ac"><button type="button" class="trP" data-eq="lu">'+(!x.r&&x.m.f?"✓ C\'est fait":"✓ Vu")+'</button><button type="button" data-eq="rep">Répondre</button></div></div>'; }
   if(box.dataset.h!==h){ box.dataset.h=h; box.innerHTML=h; } }
  box.addEventListener("click",async function(e){ var b=e.target.closest("[data-eq]"), x=L[0]; if(!b||!x||b.disabled||Date.now()<libre) return;   /* double clic : ne valide pas le message suivant, arrivé sous le doigt */
   if(b.dataset.eq==="rep"){ var de=N(x.de)+" : « "+net(x.t)+" »", envoi=function(t){ return function(txt){ return repondre(x,t||txt); }; }, dit="✓ Réponse envoyée à "+PFEQUIPE.dit(x.de);
     PFPLUS.question({sur:de,titre:"Répondre",choix:RAPIDES.map(function(t){ return {t:t,dit:dit,fn:envoi(t)}; }).concat([{t:"Écrire une réponse",ouvre:function(){ PFPLUS.question({sur:de,titre:"Votre réponse",champ:"",choix:[{t:"Envoyer",go:1,dit:dit,fn:envoi()}]}); }}])}); return; }
   b.disabled=true; var fait=!x.r&&!!x.m.f;
   try{ PFPLUS.annulable(fait?"✓ Fait, "+PFEQUIPE.dit(x.de)+" le voit":"✓ C'est vu",await lu(x,fait)); libre=Date.now()+700; }
   catch(err){ console.warn("message",err); b.disabled=false; var s=box.querySelector("span"); if(s) s.textContent="⚠️ Pas enregistré : "+ERR(err); } });

  /* le défunt : seulement un nom déjà connu de l'agence, pour que le message arrive dans le bon dossier */
  function defunts(){ var P=function(n){ return PFJOURNAL.prenomNom(n); }; return demo?["Jean DUPONT","Paul MODÈLE","Lucie EXEMPLE","Jeanne EXEMPLE"]:(window.PFLISTE?PFLISTE.lire():[]).map(function(x){ return P(x.fields.Defunt); }).filter(Boolean); }
  function historique(){ var k=moi(), M=messages().filter(function(m){ return m.de===k; }).slice(-3).reverse(); if(!M.length) return "";
   return '<div class="h"><span class="l">Vos derniers messages</span>'+M.map(function(m){ var f=faite(m), V=m.vu||{}, R=m.rep||[], dit=R.map(function(r){ return r.de; });
     return '<p>'+esc(net(m.t))+'<span>'+esc(m.a.map(N).join(", "))+" · "+esc(quand(m.le))+'</span>'
      +(f?'<span class="v">✓ Fait par '+esc(N(f))+" · "+esc(quand(V[f].le))+'</span>':Object.keys(V).filter(function(x){ return dit.indexOf(x)<0; }).map(function(x){ return '<span class="v">✓ Vu par '+esc(N(x))+" · "+esc(quand(V[x].le))+'</span>'; }).join(""))
      +R.map(function(r){ return '<span>'+esc(PFEQUIPE.dit(r.de))+" : « "+esc(net(r.t))+' »</span>'; }).join("")+'</p>'; }).join("")+'</div>'; }

  function ouvrir(){ if(document.getElementById("pfec")) return; var k=moi();
   if(!k){ if(window.PFQUI) PFQUI.ask(); return; }
   var E=PFEQUIPE.cles().filter(function(x){ return x!==k; }), pour=[], q="info", sem=[], D=defunts(), avant=document.activeElement, w=document.createElement("div"); w.id="pfec";
   var Q=[["info","Non, pour info"],["auj","Oui, aujourd'hui"],["jour","Oui, un autre jour"],["sem","Chaque semaine"]];
   w.innerHTML='<form role="dialog" aria-modal="true" aria-labelledby="pfecT" autocomplete="off"><h3 id="pfecT">💬 Écrire à l\'équipe</h3>'
    +'<span class="l">Pour qui ?</span><div class="p" data-g="pour">'+E.map(function(x){ return '<button type="button" data-v="'+esc(x)+'">'+esc(N(x))+'</button>'; }).join("")+(E.length>1?'<button type="button" data-v="*">Toute l\'équipe</button>':"")+'</div>'
    +'<label class="l" for="pfecM">Votre message</label><textarea id="pfecM" rows="2" maxlength="'+MAX+'"></textarea>'
    +'<span class="l">Il y a quelque chose à faire ?</span><div class="p" data-g="q">'+Q.map(function(x){ return '<button type="button" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join("")+'</div>'
    +'<div data-s="jour"><label class="l" for="pfecJ">Quel jour ?</label><input type="text" id="pfecJ" value="'+iso(PFPLUS.matin(1)).split("-").reverse().join("/")+'"></div>'
    +'<div data-s="sem"><span class="l">Quel jour, chaque semaine ?</span><div class="p s" data-g="sem">'+[1,2,3,4,5,6].map(function(j){ return '<button type="button" data-v="'+j+'">'+JL[j].charAt(0).toUpperCase()+JL[j].slice(1)+'</button>'; }).join("")+'</div></div>'
    +(D.length?'<button type="button" class="d">＋ C\'est pour un défunt</button><div data-s="def" hidden><label class="l" for="pfecD">Nom du défunt</label><input type="text" id="pfecD" list="pfecL" autocapitalize="words"><datalist id="pfecL">'+D.map(function(n){ return '<option value="'+esc(n)+'">'; }).join("")+'</datalist></div>':"")
    +'<p class="e" role="alert">'+(E.length?"":"Les noms de l'équipe n'ont pas pu être lus : rechargez la page.")+'</p>'
    +'<div class="b"><small>Toute l\'équipe peut le lire.</small><button type="button" class="x">Annuler</button><button class="ok">Envoyer</button></div>'+historique()+'</form>';
   document.body.appendChild(w); var f=w.querySelector("form"), T=w.querySelector("#pfecM"), er=w.querySelector(".e"), ok=w.querySelector(".ok"), cours=false;
   var tous=function(){ return E.length>1&&pour.length===E.length; }; PFMASK.date(w.querySelector("#pfecJ"));
   function voir(){ w.querySelectorAll(".p button").forEach(function(b){ var g=b.parentNode.dataset.g, v=b.dataset.v; b.setAttribute("aria-pressed",String(g==="q"?v===q:g==="sem"?sem.indexOf(+v)>=0:v==="*"?tous():!tous()&&pour.indexOf(v)>=0)); });
    w.querySelector('[data-s="jour"]').hidden=q!=="jour"; w.querySelector('[data-s="sem"]').hidden=q!=="sem"; ok.disabled=cours||!pour.length||!S(T.value)||(q==="sem"&&!sem.length);
    ok.textContent=cours?"Envoi…":!pour.length?"Envoyer":tous()?"Envoyer à toute l'équipe":"Envoyer à "+pour.map(function(x){ return PFEQUIPE.dit(x); }).join(", "); }
   var esk=function(e){ if(e.key==="Escape") fermer(); }; function fermer(){ if(cours) return; w.remove(); document.removeEventListener("keydown",esk); try{ avant.focus({preventScroll:true}); }catch(e){} }
   document.addEventListener("keydown",esk); T.oninput=voir; voir();
   var clicFond=false; w.addEventListener("pointerdown",function(e){ clicFond=e.target===w; });
   w.addEventListener("click",function(e){ if((e.target===w&&clicFond&&!S(T.value))||e.target.closest(".x")) return fermer();   /* un message commencé ne se perd pas en touchant à côté */
    if(e.target.closest(".d")){ e.target.closest(".d").hidden=true; w.querySelector('[data-s="def"]').hidden=false; w.querySelector("#pfecD").focus(); return; }
    var b=e.target.closest(".p button"); if(!b||cours) return; var g=b.parentNode.dataset.g, v=b.dataset.v, tog=function(A,y){ return A.indexOf(y)>=0?A.filter(function(z){ return z!==y; }):A.concat(y); };
    if(g==="q") q=v; else if(g==="sem") sem=tog(sem,+v).sort(); else if(v==="*") pour=tous()?[]:E.slice(); else pour=tous()?[v]:tog(pour,v); er.textContent=""; voir(); if(g==="q"&&(v==="jour"||v==="sem")) w.querySelector('[data-s="'+v+'"]').scrollIntoView({block:"center"}); });
   f.addEventListener("submit",async function(e){ e.preventDefault(); if(ok.disabled) return; er.textContent="";
    var t=marque(S(T.value).slice(0,MAX)), d=w.querySelector("#pfecD"), def="", le=PFMASK.lire(w.querySelector("#pfecJ").value); le=le?iso(le):"";
    if(d&&S(d.value)){ var c=D.filter(function(n){ return PFNOM.meme(n,d.value); }); if(!c.length){ er.textContent="Choisissez le nom dans la liste."; d.focus(); return; } def=c[0]; }
    if(q==="jour"&&(!le||le<iso(new Date()))){ er.textContent="Choisissez un jour à venir."; return; }
    cours=true; voir();
    try{ var r=await envoyer({k:k,pour:pour.slice(),tous:tous(),t:t,q:q,le:le,sem:sem.slice(),def:def}); cours=false; fermer(); PFPLUS.annulable(r.dit,r.defaire); }
    catch(x){ console.warn("message",x); cours=false; voir(); er.textContent=x&&x.attente?"⚠️ Pas encore parti : cet ordinateur n'est pas relié à contact@. Il partira tout seul dès qu'il sera relié.":"⚠️ Pas envoyé : "+ERR(x); if(x&&x.attente) T.value="",voir(); } });
   T.focus({preventScroll:true}); }

  async function envoyer(x){ var qui=x.tous?"toute l'équipe":x.pour.map(N).join(" et "), id=ident(), le=new Date().toISOString();
   if(x.q==="jour"||x.q==="sem"){ var r={id:id,txt:x.t,pour:x.pour,le:x.q==="jour"?x.le:iso(new Date()),par:x.k,cree:le}; if(x.q==="sem") r.sem=x.sem; if(x.def) r.def=x.def;
    await PFRAPPELS.changer(function(s){ if(!s.r.some(function(y){ return y.id===id; })) s.r.push(r); });
    return {dit:"✓ Noté pour "+qui+", "+(x.q==="jour"?"le "+x.le.slice(8)+"/"+x.le.slice(5,7):"chaque "+x.sem.map(function(j){ return JL[j]; }).join(" et ")),defaire:function(){ return PFRAPPELS.changer(function(s){ s.r=s.r.filter(function(y){ return y.id!==id; }); }); }}; }
   if(x.def){ var j=await PFMOTS.envoyer(x.def,0,x.t,{jeton:PFRAPPELS.jeton,pour:PFMOTS.agence(x.pour[0]),qui:x.pour,faire:x.q==="auj",par:x.k,haut:1}), n=j&&j.f&&j.f._id;
    return {dit:"✓ Envoyé à "+qui+", dans le dossier de "+x.def,defaire:function(){ if(!n) throw new Error("à corriger dans son dossier"); return PFJOURNAL.changer(n,{Etat:"Annulé"},{jeton:PFRAPPELS.jeton}); }}; }
   var m={id:id,de:x.k,a:x.pour,t:x.t,le:le,vu:{},rep:[]}; if(x.q==="auj") m.f=1;
   await changer(function(s){ if(!un(s,id)) s.m.push(m); });
   return {dit:"✓ Envoyé à "+qui,defaire:function(){ return changer(function(s){ s.m=s.m.filter(function(y){ return y.id!==id; }); }); }}; }

  bt.addEventListener("click",ouvrir); document.addEventListener("pfrappels",dessiner); document.addEventListener("pfqui",dessiner); document.addEventListener("pfequipe",dessiner); dessiner(); }
 window.PFECRIRE={attend:attend,ranger:ranger,monter:monter};
})();
