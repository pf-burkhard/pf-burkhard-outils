/* 29/12/2026 (un bon de Saint-Avold refait à la main) : l'appli demandait bien le pouvoir, le lieu de naissance ou la destination des cendres,
   mais laissait partir le bon vide, avec une arrivée après le recueillement. Avant d'envoyer ou d'imprimer un bon de crématorium :
   une seule fenêtre, seulement ce qui manque ou se contredit, à remplir sur place. « Je ne sais pas encore » laisse partir une case vide ;
   une contradiction (heures, cendres autres que dans le dossier) se règle toujours. Rien n'est deviné, rien n'est envoyé ici.
     PFBONC.manque(id, T, C, V) → [{k, l, …}] · T(case) = texte, C(case) = cochée, V = ce que le dossier sait (contrôle : controle/bon-complet.js)
     PFBONC.mots(L) → la liste en mots, pour « À vérifier avant d'envoyer »
     PFBONC.demander(o) → true (on continue) ou false (retour au bon) ; o = {id, lire, coche, V, defunt, poser(case, texte), cocher(case)} */
(function(){
 "use strict";
 var W=typeof window==="undefined"?globalThis:window; if(W.PFBONC) return;
 var S=function(v){ return String(v==null?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var CP=function(v){ return /(^|\D)\d{5}(\D|$)/.test(v); };
 var R={
  sta:[{k:"nele",l:"Lieu de naissance",f:"Défunt - Lieu de naissance"},{k:"naiss",l:"Date de naissance",f:"Défunt - Date de naissance",num:1},{k:"deces",l:"Date du décès",f:"Défunt - Date du décès",num:1},{k:"dcLieu",l:"Lieu du décès",f:"Défunt - Lieu du décès"},
   {k:"adr",l:"Adresse du défunt",f:"Défunt - Adresse",cp:1},
   {k:"pNom",l:"Pouvoir : NOM et prénom",m:"personne qui a le pouvoir",f:"PAQPF - NOM et Prénom"},{k:"pLien",l:"Pouvoir : lien de parenté",m:"lien de parenté",f:"PAQPF - Lien de parenté"},
   {k:"pAdr",l:"Pouvoir : adresse",m:"adresse du pouvoir",f:"PAQPF - Adresse",cp:1,meme:"Défunt - Adresse"},{k:"pTel",l:"Pouvoir : téléphone ou mail",m:"téléphone du pouvoir",f:"PAQPF - Mail et téléphone"}],
  sbr:[{k:"nele",l:"Lieu de naissance",f:"Défunt - Lieu de naissance"},{k:"naiss",l:"Date de naissance",f:"Défunt - Date de naissance",num:1},{k:"deces",l:"Date du décès",f:"Défunt - Date du décès",num:1},
   {k:"pNom",l:"Pouvoir : NOM",m:"personne qui a le pouvoir",f:"Mandataire - Nom"},{k:"pPre",l:"Pouvoir : prénom",m:"prénom du pouvoir",f:"Mandataire - Prénom"},{k:"pLien",l:"Pouvoir : lien de parenté",m:"lien de parenté",f:"Mandataire - Degré de parenté"},
   {k:"pAdr",l:"Pouvoir : numéro et rue",m:"adresse du pouvoir",f:"Mandataire - Rue et numéro"},{k:"pVille",l:"Pouvoir : code postal et ville",m:"ville du pouvoir",f:"Mandataire - Code postal et lieu",cp:1},
   {k:"ou",l:"Où vont les cendres ?",m:"destination des cendres",f:"Lieu de sépulture - Administration du cimetière"}]};
 var A="Arrivée du défunt - ", B="Recueillement - ", INH="Destination Inhumation", DIS="Destination Dispersion", OU="Lieu de destination des cendres";
 function minutes(v){ var m=/^\s*(\d{1,2})\s*(?:[:hH.]\s*(\d{2})?)?\s*$/.exec(S(v)); return m&&+m[1]<24&&+(m[2]||0)<60?+m[1]*60+ +(m[2]||0):null; }
 function jour(v){ var m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})$/.exec(S(v)); return m?+m[3].slice(-2)*1e4+ +m[2]*100+ +m[1]:null; }
 /* les heures : "" = rien à dire · "vide" · "ordre" = l'arrivée est après le recueillement · "lu" = une heure pas comprise */
 function heures(a,b,ja,jb,famille){ var x=minutes(a), y=minutes(b), c=jour(ja), d=jour(jb);
  if(S(a)&&x==null||S(b)&&y==null) return "lu"; if(c!=null&&d!=null&&c>d) return "ordre";
  if(x!=null&&y!=null&&x>y&&(c==null||d==null||c===d)) return "ordre"; return x==null||famille&&y==null?"vide":""; }
 function manque(id,T,C,V){ var L=[]; V=V||{};
  (R[id]||[]).forEach(function(q){ var v=S(T(q.f)); if(!v) L.push(Object.assign({},q)); else if(q.cp&&!CP(v)) L.push(Object.assign({},q,{note:"Le code postal manque",m:"code postal "+(q.k==="adr"?"du défunt":"du pouvoir")})); });
  if(id!=="sta") return L;
  var h=heures(T(A+"heure"),T(B+"heure"),T(A+"date"),T(B+"date"),C("Présence famille OUI"));
  if(h) L.push({k:"heures",l:"Les heures au crématorium",m:h==="ordre"?"arrivée après le recueillement":h==="lu"?"heure pas comprise":"heures au crématorium",dur:h!=="vide",note:h==="ordre"?"L'arrivée du défunt est après le recueillement":h==="lu"?"Une heure n'est pas comprise":"",
   dates:h==="ordre"&&jour(T(A+"date"))!=null&&jour(T(B+"date"))!=null&&jour(T(A+"date"))>jour(T(B+"date"))});
  if(!C("Présence famille OUI")&&!C("Présence famille NON")) L.push({k:"fam",l:"La famille sera présente ?",m:"présence de la famille",ch:[["Présence famille OUI","Oui"],["Présence famille NON","Non"]]});
  if(!C("Cercueil Standard")&&!C("Cercueil Hors cote")) L.push({k:"cerc",l:"Taille du cercueil",m:"taille du cercueil",ch:[["Cercueil Standard","Standard"],["Cercueil Hors cote","Hors cote"]]});
  if(C("Cercueil Hors cote")&&!S(T("Cercueil L x l x h"))) L.push({k:"dim",l:"Dimensions du cercueil",m:"dimensions du cercueil",f:"Cercueil L x l x h"});
  var c=C(DIS)?"Dispersion":C(INH)?"Inhumation":"", su=S(V.cendres), autre=!!(c&&su&&su!==c), ou=!S(T(OU))&&!(c==="Dispersion"&&C("Dispersion par crématorium OUI"));
  if(!C("Urne conservée OUI")&&(!c||ou)||autre) L.push({k:"cendres",l:"Les cendres",m:autre?"cendres : "+su.toLowerCase()+" dans le dossier":c?"lieu de "+(c==="Dispersion"?"dispersion":"l'inhumation des cendres"):"destination des cendres",dur:autre,
   note:autre?"Le dossier dit : "+su.toLowerCase():"",ch:[[INH,"Inhumation"],[DIS,"Dispersion"]],f:OU,ouLib:"Où ? (cimetière, jardin du souvenir…)"});
  return L.filter(function(q){ return q.dur; }).concat(L.filter(function(q){ return !q.dur; })); }   // ce qui se contredit d'abord
 function mots(L){ return L.map(function(q){ return q.m||q.l.toLowerCase(); }); }

 function demander(o){ var L=manque(o.id,o.lire,o.coche,o.V); if(!L.length) return Promise.resolve(true); if(document.getElementById("pfIndis")) return Promise.resolve(false);
  PFINDIS.style(); var avant=document.activeElement, CH={};
  var champ=function(f,l,q){ return '<input data-f="'+esc(f)+'" aria-label="'+esc(l)+'" autocomplete="off"'+(q&&q.num?' inputmode="numeric"':/heure$/.test(f)?' data-h="1" inputmode="numeric"':/date$/i.test(f)?' data-d="1" inputmode="numeric"':"")+' value="'+esc(o.lire(f))+'">'; };
  var deux=function(a,b){ return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+[[a,"Arrivée du défunt"],[b,"Recueillement"]].map(function(x){ return '<label style="font-size:15px;font-weight:600;color:#424245">'+x[1]+champ(x[0],x[1])+'</label>'; }).join("")+'</div>'; };
  var corps=function(q){ var h='<label>'+esc(q.l)+'</label>'+(q.note?'<div style="color:#8a4b00;font-weight:600;font-size:16px;margin:-4px 0 8px">'+esc(q.note)+'</div>':"");
   if(q.k==="heures") return h+(q.dates?deux(A+"date",B+"date"):"")+deux(A+"heure",B+"heure");
   if(q.ch){ q.ch.forEach(function(c){ if(o.coche(c[0])) CH[q.k]=c[0]; }); h+='<div class="s" role="group" aria-label="'+esc(q.l)+'">'+q.ch.map(function(c){ return '<button type="button" data-c="'+esc(c[0])+'" aria-pressed="'+(CH[q.k]===c[0])+'">'+esc(c[1])+'</button>'; }).join("")+'</div>'; }
   if(q.f) h+=(q.ouLib?'<div style="font-size:15px;font-weight:600;color:#424245;margin:10px 0 6px">'+q.ouLib+'</div>':"")+champ(q.f,q.ouLib||q.l,q);
   if(q.meme) h+='<div class="s" style="margin-top:8px"><button type="button" data-meme="1" style="flex:0 1 auto">Même adresse que le défunt</button></div>';
   return h; };
  var b=document.createElement("div"); b.id="pfIndis"; b.className="no-pf no-garde"; b.setAttribute("role","dialog"); b.setAttribute("aria-modal","true"); b.setAttribute("aria-labelledby","pfiH");
  b.innerHTML='<div class="c"><h3 id="pfiH">'+(L.some(function(q){ return q.dur; })?"À corriger sur le bon":L.length>1?"Il manque "+L.length+" réponses":"Il manque une réponse")+'</h3><p class="n">'+esc(o.defunt)+'</p><button type="button" class="x" aria-label="Retour au bon">✕</button>'
   +L.map(function(q){ return '<div class="q" data-q="'+q.k+'">'+corps(q)+'<div class="er" role="alert"></div></div>'; }).join("")
   +'<div class="p"><button type="button" class="oui">Continuer</button><button type="button" class="pas">Je ne sais pas encore</button></div></div>';
  document.body.appendChild(b);
  var $=function(s){ return b.querySelector(s); }, cas=function(f){ return [].filter.call(b.querySelectorAll("input"),function(i){ return i.dataset.f===f; })[0]; };
  var T=function(f){ var i=cas(f); return i?S(i.value):S(o.lire(f)); };
  var C=function(n){ var q=L.filter(function(x){ return x.ch&&x.ch.some(function(c){ return c[0]===n; }); })[0]; return q?CH[q.k]===n:o.coche(n); };
  return new Promise(function(ok){
   var fin=function(r){ b.remove(); document.removeEventListener("keydown",clav,true); try{ if(avant&&avant.focus) avant.focus({preventScroll:true}); }catch(e){} ok(r); };
   /* toutes = « Continuer » : tout est attendu. Sinon seulement les contradictions ; choisir encore la même réponse qu'on vient de lire la confirme. */
   function valider(toutes){ var ko=null, N=manque(o.id,T,C,o.V);
    b.querySelectorAll(".q").forEach(function(q){ q.classList.remove("ko"); });
    N.forEach(function(n){ if(n.k==="cendres"&&n.dur){ if(CH.ok&&S(T(OU))) return; if(CH.ok) n=Object.assign({},n,{dur:false}); } if(!toutes&&!n.dur) return; var q=$('[data-q="'+n.k+'"]'); if(!q) return;
     q.classList.add("ko"); q.querySelector(".er").textContent=n.k==="cendres"&&n.dur?"Touchez la bonne réponse":n.note||"À remplir"; ko=ko||q; });
    if(ko){ ko.scrollIntoView({block:"nearest"}); var f=ko.querySelector("input,button"); if(f) f.focus({preventScroll:true}); return; }
    Object.keys(CH).forEach(function(k){ if(k!=="ok"&&CH[k]&&!o.coche(CH[k])) o.cocher(CH[k]); });
    b.querySelectorAll("input").forEach(function(i){ if(S(i.value)!==S(o.lire(i.dataset.f))) o.poser(i.dataset.f,S(i.value)); }); fin(true); }
   function clav(e){ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); fin(false); return; }
    if(e.key==="Enter"&&e.target.tagName==="INPUT"&&b.contains(e.target)){ e.preventDefault(); var I=[].slice.call(b.querySelectorAll("input")), n=I[I.indexOf(e.target)+1]; if(n) n.focus(); else b.querySelector(".oui").focus(); return; }   /* 29/12/2026 : Entrée ne valide plus tout seul, elle amène au bouton */
    if(e.key==="Tab"){ var Z=[].slice.call(b.querySelectorAll("button,input")), a=document.activeElement; if(!b.contains(a)||e.shiftKey&&a===Z[0]||!e.shiftKey&&a===Z[Z.length-1]){ e.preventDefault(); Z[e.shiftKey?Z.length-1:0].focus(); } } }
   document.addEventListener("keydown",clav,true);
   b.addEventListener("input",function(e){ var q=e.target.closest(".q"); if(q) q.classList.remove("ko"); });
   b.addEventListener("click",function(e){ var c=e.target.closest("[data-c]"), q=e.target.closest(".q");
    if(c){ CH[q.dataset.q]=c.dataset.c; if(q.dataset.q==="cendres") CH.ok=1; q.querySelectorAll("[data-c]").forEach(function(x){ x.setAttribute("aria-pressed",String(x===c)); }); q.classList.remove("ko"); return; }
    if(e.target.closest("[data-meme]")){ var i=q.querySelector("input"); i.value=T("Défunt - Adresse"); q.classList.remove("ko"); if(!i.value) i.focus(); return; }
    if(e.target.closest(".oui")) valider(true); else if(e.target.closest(".pas")) valider(false); else if(e.target.closest(".x")||e.target===b) fin(false); });
   var doigt=W.matchMedia&&matchMedia("(pointer:coarse)").matches, f=$(doigt?".c":".q input,.q button"); if(f){ if(doigt){ f.tabIndex=-1; f.style.outline="none"; } f.focus({preventScroll:true}); } }); }
 W.PFBONC={manque:manque,mots:mots,heures:heures,demander:demander};
})();
