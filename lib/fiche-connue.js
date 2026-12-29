/* 29/12/2026 (contrôle de toute l'appli, dossiers inventés) : une fiche déjà chez Microsoft, que la page n'avait pas lue, était réécrite avec les cases
   vides d'ici, et ses étapes annulées au Planning. Trois façons d'y arriver : Microsoft absent à l'ouverture, « Nouveau défunt » tapé avec un nom déjà rentré,
   une case remplie par l'autre agence pendant qu'on avait la fiche ouverte.
   LA RÈGLE, case par case, avec ce que la page a MONTRÉ (vu), ce qui est à l'écran (ici) et ce qui est noté chez Microsoft (lu) :
     pas touché ici               → ce qui est noté
     changé ici seulement         → ce qui est ici, même vidé : la personne l'a vu et l'a effacé exprès
     changé des deux côtés        → une case vide ne gagne jamais ; deux réponses différentes = une personne choisit, jamais un écrasement en silence
   Rien n'est montré pour une fiche jamais lue : vu est vide, donc une case vide d'ici ne peut rien effacer.
     PFCONNU.fondre({ici, lu, vu, date, heure, meme, recent, choix}) → {d:la fiche complète, q:[{k, l, ici, lu}] les réponses différentes, n:cases reprises}
     PFCONNU.demander({nom, sous, q, nomSeul, mots:["tapé ici","déjà noté"]}) → {k:"ici" ou "lu"}, "autre" (ce n'est pas la même personne) ou null (fenêtre fermée : rien n'est écrit) */
(function(){
 "use strict";
 if(window.PFCONNU) return;
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var plat=function(v){ return S(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 /* une réponse, puis ses précisions : si la réponse n'est pas la même des deux côtés, ses précisions vont avec celle qui est gardée */
 var CASES=[["civ"],["nee"],["naiss"],["deces"],["fam"],["famTel"],["ava"],["repos","reposTxt"],["avm","avmDe","avmA"],["depK","depD"],["mebD","mebH"],["mebL"],["pf"],["famA"],["famL"],["cerc"],["cap"],["emb"],["soins"],["habil"],["habits"],["pap"],["tr"],
  ["cer"],["cerL"],["cerD","cerH"],["dons"],["type"],["crema"],["crD","crH"],["rec"],["trD","trH"],["trM","dpF"],["dpD","dpH"],["urne"],["urneC"],["urS","urL","urD"],["cim"],["inD","inH"],["conc"],["croix"],["emp"],["mar"],["apt"]];
 var LIB={civ:"Civilité",nee:"Nom de naissance",naiss:"Naissance",deces:"Décès",fam:"Famille",famTel:"Téléphone",ava:"N° AVA",repos:"Repose à",avm:"Transfert avant mise en bière",depK:"Départ du délai",mebD:"Mise en bière",mebL:"Lieu de la mise en bière",pf:"Famille à la mise en bière",famA:"La famille arrive",famL:"Lieu de présentation",
  cerc:"Cercueil",cap:"Capiton",emb:"Emblème",soins:"Soins",habil:"Habillage",habits:"Habits",pap:"Papiers",tr:"Après la mise en bière",cer:"Cérémonie",cerL:"Lieu de la cérémonie",cerD:"Cérémonie",dons:"Boîte à dons",type:"Obsèques",crema:"Crématorium",crD:"Crémation",rec:"Recueil de la famille",trD:"Transfert",trM:"Transfert",dpD:"Départ",
  urne:"Urne",urneC:"Cendrier",urS:"Après la crémation",cim:"Cimetière",inD:"Inhumation",conc:"Concession",croix:"Croix de remarque",emp:"Emplacement",mar:"Marbrier",apt:"Demandé par la famille"};
 /* DEUX LIEUX, UNE SEULE QUESTION : où repose la personne, où se fait la mise en bière. S'il y a un transfert, « repos » garde l'arrivée : on compare les lieux, pas les cases.
    « Hôpital de Forbach » tapé ici et « Hôpital de Forbach → Behren » noté, c'est la même réponse, la plus complète reste. */
 var LIEUX=["repos","reposTxt","avm","avmDe","avmA","mebL"];
 var deux=function(x){ var r=S(/^(Autre|Hôpital)$/.test(S(x.repos))?x.reposTxt:x.repos), m=S(x.mebL); return S(x.avm)==="Oui"?[S(x.avmDe),S(x.avmA)||m]:[r,m||(S(x.avm)==="Non"?r:"")]; };
 function lieux(ici,lu,meme,choix){ var A=deux(ici), B=deux(lu); if(!A.join("")||!B.join("")) return null;   /* un côté n'a rien dit : la règle de toutes les cases */
  var m=function(x,y){ return !!(x&&y&&meme(x,y)); }, ok=function(x,y){ return !x||!y||m(x,y); }, dit=function(P){ return P[1]&&!m(P[0],P[1])?(P[0]||"?")+" → "+P[1]:P[0]; };
  var c=ok(A[0],B[0])&&ok(A[1],B[1])?(A[1]&&!B[1]||A[0]&&!B[0]?"ici":"lu"):m(A[0],B[1])&&!A[1]?"lu":m(B[0],A[1])&&!B[1]?"ici":"";
  return {c:c||choix||"ici",q:c||choix?null:ok(A[0],B[0])?{k:"repos",l:"Où se fait la mise en bière",ici:A[1],lu:B[1]}:{k:"repos",l:"Où repose la personne",ici:dit(A),lu:dit(B)}}; }
 var DATES={naiss:1,deces:1,mebD:1,cerD:1,crD:1,inD:1,trD:1,dpD:1,urD:1,depD:1}, HEURES={mebH:1,famA:1,cerH:1,crH:1,inH:1,trH:1,dpH:1}, LISTES=["options","ac"], NOMS={fam:1,famL:1,mebL:1,cerL:1,cim:1};

 function fondre(o){ var ici=o.ici||{}, lu=o.lu||{}, vu=o.vu||{}, ch=o.choix||{}, r={}, q=[], n=0;
  var val=function(k,v){ v=S(v); if(!v) return ""; var x=DATES[k]&&o.date?o.date(k,v):HEURES[k]&&o.heure?o.heure(v):0; return x?S(x):k==="famTel"?v.replace(/\D/g,"").replace(/^(00)?33(?=\d{9}$)/,"0"):plat(v); };
  var cote=function(k){ var a=val(k,ici[k]), b=val(k,lu[k]), v=val(k,vu[k]);
   if(a===b) return "pareil"; if(a===v) return "lu"; if(b===v) return "ici"; if(!a) return "lu"; if(!b) return "ici";
   if(NOMS[k]){ if((" "+a+" ").indexOf(" "+b+" ")>=0) return "ici"; if((" "+b+" ").indexOf(" "+a+" ")>=0) return "lu"; }   /* « Mme EXEMPLE » et « Mme EXEMPLE, fille » : la même réponse, la plus complète reste */
   if(o.recent&&o.recent(k)) return "ici"; return ch[k]||"?"; };
  var prendre=function(k,c){ r[k]=c==="lu"?lu[k]:ici[k]; if(r[k]===undefined) r[k]=""; if(c==="lu"&&S(lu[k])&&!S(ici[k])) n++; };
  var dit=function(f,k){ var x=S(f[k]); return x&&o.dit?o.dit(k,x):x; }, dire=function(f,T){ return dit(f,T[0])+T.slice(1).map(function(p){ return S(f[p])?(HEURES[p]?" à ":" · ")+dit(f,p):""; }).join(""); };
  var X=o.meme&&!LIEUX.some(function(k){ return S(vu[k]); })?lieux(ici,lu,o.meme,ch.repos):null;   /* seulement si la page n'avait montré aucun lieu : sinon, case par case */
  if(X){ var de=X.c==="lu"?lu:ici, copie=function(f){ var y={}, k; for(k in f) y[k]=f[k]; LIEUX.forEach(function(k){ y[k]=de[k]; }); return y; }; ici=copie(ici); lu=copie(lu); if(X.q) q.push(X.q); }
  CASES.forEach(function(T){ var t=T[0], c=cote(t);
   if(c==="?"){ q.push({k:t,l:LIB[t],ici:dire(ici,T),lu:dire(lu,T)}); c="ici"; }
   prendre(t,c);
   /* la réponse est la même (ou pas touchée d'un côté, et pas répondue de l'autre) : chaque précision se regarde toute seule */
   var seules=c==="pareil"||!S(ici[t])||!S(lu[t]);
   T.slice(1).forEach(function(k){ var x=seules?cote(k):c; if(x==="?"){ q.push({k:k,l:LIB[k]||LIB[t]+(HEURES[k]?", heure":DATES[k]?", jour":""),ici:dit(ici,k),lu:dit(lu,k)}); x="ici"; } prendre(k,x); }); });
  /* cases à cocher et lignes de notes : ce que chacun a ajouté reste, ce que chacun a retiré part */
  var ens=function(a,b,v){ a=a||[]; b=b||[]; v=v||[]; var P=function(L){ return L.map(plat); }, A=P(a), B=P(b), V=P(v); return b.filter(function(x,i){ return A.indexOf(B[i])>=0||V.indexOf(B[i])<0; }).concat(a.filter(function(x,i){ return B.indexOf(A[i])<0&&V.indexOf(A[i])<0; })); };
  LISTES.forEach(function(k){ r[k]=ens(ici[k],lu[k],vu[k]); });
  var lignes=function(t){ return String(t||"").split(/\r?\n/).map(S).filter(Boolean); }; r.notes=plat(ici.notes)===plat(lu.notes)?ici.notes||"":ens(lignes(ici.notes),lignes(lu.notes),lignes(vu.notes)).join("\n"); if(S(lu.notes)&&!S(ici.notes)&&r.notes) n++;
  var d={}, k; for(k in ici) d[k]=ici[k]; for(k in r) d[k]=r[k];
  return {d:d,q:q,n:n}; }

 function style(){ if(document.getElementById("pfConnuCss")) return; var s=document.createElement("style"); s.id="pfConnuCss";
  s.textContent="#pfConnu{position:fixed;inset:0;z-index:2147482600;background:rgba(0,0,0,.36);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}"
  +"#pfConnu .c{background:#fff;color:#1d1d1f;border-radius:24px;padding:26px;width:100%;max-width:520px;max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.25);position:relative}"
  +"#pfConnu h3{font-size:24px;line-height:1.2;margin:0 48px 4px 0;color:#1d1d1f}#pfConnu .n{font-size:17px;line-height:1.4;color:#6e6e73;margin:0}"
  +"#pfConnu .q{margin-top:18px}#pfConnu .q>b{display:block;font-size:17px;font-weight:650;margin:0 0 8px}#pfConnu .s{display:grid;grid-template-columns:1fr 1fr;gap:8px}"
  +"#pfConnu .s button{font:inherit;font-size:17px;font-weight:600;line-height:1.3;min-height:56px;padding:10px 14px;border:1.5px solid #d2d2d7;border-radius:12px;background:#fff;color:#1d1d1f;cursor:pointer;text-align:left;overflow-wrap:anywhere}#pfConnu .s small{display:block;font-size:14px;font-weight:400;color:#6e6e73}"
  +"#pfConnu .s button[aria-pressed=true]{border-color:#0071e3;background:#e8f2fe;color:#0058b8}"
  +"#pfConnu .p{display:flex;flex-direction:column;gap:8px;margin-top:24px}#pfConnu .p button{font:inherit;font-size:18px;font-weight:650;min-height:54px;border:0;border-radius:14px;cursor:pointer;width:100%}#pfConnu .oui{background:#0071e3;color:#fff}#pfConnu .pas{background:#f0f0f3;color:#1d1d1f}"
  +"#pfConnu .x{position:absolute;top:16px;right:16px;width:44px;height:44px;border:0;border-radius:50%;background:#f0f0f3;color:#1d1d1f;font:inherit;font-size:20px;cursor:pointer}#pfConnu button:focus-visible{outline:3px solid rgba(0,113,227,.4);outline-offset:2px}"
  +"@media(max-width:560px){#pfConnu{align-items:flex-end;padding:0}#pfConnu .c{border-radius:24px 24px 0 0;padding:20px 18px 0;max-height:92dvh}#pfConnu h3{font-size:22px}#pfConnu .p{position:sticky;bottom:0;margin:18px -18px 0;padding:10px 18px calc(12px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e5e5ea}}";
  document.head.appendChild(s); }

 function demander(o){ if(document.getElementById("pfConnu")) return Promise.resolve(null);   /* deux touchers de suite : une seule fenêtre */
  style(); var q=o.q||[], R={}, avant=document.activeElement; q.forEach(function(x){ R[x.k]="ici"; });
  var b=document.createElement("div"); b.id="pfConnu"; b.className="no-pf no-garde"; b.setAttribute("role","dialog"); b.setAttribute("aria-modal","true"); b.setAttribute("aria-labelledby","pfcH");
  var bt=function(x,c,t){ return '<button type="button" data-k="'+x.k+'" data-c="'+c+'" aria-pressed="'+(c==="ici")+'">'+esc(x[c])+'<small>'+esc(t)+'</small></button>'; }, mots=o.mots||["tapé ici","déjà noté"];
  b.innerHTML='<div class="c"><h3 id="pfcH">'+esc(o.nom)+(o.nomSeul?" est déjà dans l'appli":" : quelle est la bonne réponse ?")+'</h3>'+(o.sous?'<p class="n">'+esc(o.sous)+'</p>':"")+'<button type="button" class="x" aria-label="Retour">✕</button>'
   +q.map(function(x){ return '<div class="q"><b>'+esc(x.l)+'</b><div class="s" role="group" aria-label="'+esc(x.l)+'">'+bt(x,"ici",mots[0])+bt(x,"lu",mots[1])+'</div></div>'; }).join("")
   +'<div class="p"><button type="button" class="oui">'+(o.nomSeul?"C'est la même personne":"Continuer")+'</button>'+(o.nomSeul?'<button type="button" class="pas">C\'est une autre personne</button>':"")+'</div></div>';
  document.body.appendChild(b); b.querySelector(".oui").focus({preventScroll:true});
  return new Promise(function(ok){ var fin=function(r){ b.remove(); document.removeEventListener("keydown",clav,true); try{ if(avant&&avant.isConnected) avant.focus({preventScroll:true}); }catch(e){} ok(r); };
   function clav(e){ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); fin(null); return; }
    if(e.key==="Tab"){ var T=[].slice.call(b.querySelectorAll("button")), a=document.activeElement; if(!b.contains(a)||e.shiftKey&&a===T[0]||!e.shiftKey&&a===T[T.length-1]){ e.preventDefault(); T[e.shiftKey?T.length-1:0].focus(); } } }
   document.addEventListener("keydown",clav,true);
   b.addEventListener("click",function(e){ var c=e.target.closest("[data-c]"); if(c){ R[c.dataset.k]=c.dataset.c; c.parentNode.querySelectorAll("[data-c]").forEach(function(y){ y.setAttribute("aria-pressed",String(y===c)); }); return; }
    if(e.target.closest(".oui")) fin(R); else if(e.target.closest(".pas")) fin("autre"); else if(e.target.closest(".x")||e.target===b) fin(null); }); }); }
 window.PFCONNU={fondre:fondre,demander:demander,CASES:CASES,LIEUX:LIEUX};
})();
