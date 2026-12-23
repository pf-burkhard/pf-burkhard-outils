/* 22/12/2026 (l'agence, carte « Oui, en essai ») : vérifier avant d'envoyer.
   Au moment d'envoyer la nécro (journal ou famille), d'envoyer l'avis ou de l'imprimer, la page relit l'Info de dossier du défunt et compare
   les noms, les dates, l'heure et inhumation / crémation. Tout colle : on ne voit rien. Sinon : une fenêtre, une ligne par différence,
   et on touche la bonne réponse. L'appli ne décide jamais seule laquelle est juste.
   - Seulement ce qui est rempli des DEUX côtés. Les lieux ne sont pas comparés (« Église St-Rémi » / « église Saint-Rémi » : fausses alertes).
   - Une réponse gardée n'est pas redemandée tant que les deux valeurs ne bougent pas (d._verif).
   - Nom mal tapé d'un côté (une ou deux lettres, un prénom oublié) : reconnu seulement si une date est la même, ou si la page a été ouverte
     depuis ce défunt, et s'il n'y a qu'UN dossier possible.
   - Lecture impossible : on le dit, et l'envoi continue comme avant.
   Rien n'est écrit dans l'Info de dossier. ?demo : exemple inventé de lib/necro-depuis-info.js.
     PFNECVER.passe() → Promise(true = continuer l'envoi, false = on s'arrête)
     PFNECVER.calculer(d, fiches, nomOuvert) → les différences (simple calcul, testable) */
(function(){
 "use strict";
 if(window.PFNECVER||!window.PFNECINFO) return;
 var I=window.PFNECINFO, ouvert=false;
 var T=function(v){ return String(v===null||v===undefined?"":v).replace(/\s+/g," ").trim(); };
 var norm=function(v){ return T(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); };
 function lettres(a,b){ var L=[], i, j; for(j=0;j<=b.length;j++) L[j]=j;
  for(i=1;i<=a.length;i++){ var p=L[0]; L[0]=i; for(j=1;j<=b.length;j++){ var x=L[j]; L[j]=Math.min(L[j]+1,L[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=x; } } return L[b.length]; }
 /* deux clés de défunt qui se ressemblent : mêmes mots à une ou deux lettres près, ou un seul mot en plus d'un côté */
 function proche(a,b){ var A=a.split(" ").filter(Boolean), B=b.split(" ").filter(Boolean), R=B.slice(), reste=[];
  A.forEach(function(x){ var i=R.indexOf(x); if(i>=0) R.splice(i,1); else reste.push(x); });
  if(!reste.length||!R.length) return Math.max(reste.length,R.length)===1&&Math.min(A.length,B.length)>=2;
  if(reste.length!==R.length||reste.length>2) return false;
  return reste.every(function(x){ var k=-1, m=9; R.forEach(function(y,i){ var e=lettres(x,y); if(e<m){ m=e; k=i; } }); if(m>(x.length>4?2:1)) return false; R.splice(k,1); return true; }); }
 function separer(t){ t=T(t).replace(/^SUPPRIMER\s*-?\s*TEST\s*[–-]?\s*/i,"").replace(/\s+n[ée]e?\s+.*$/i,"").replace(/^(monsieur|madame|mme\.?|m\.)\s+/i,""); var N=[], P=[];
  t.split(" ").forEach(function(x){ (x.length>1&&x===x.toUpperCase()&&/[A-ZÀ-Ý]/.test(x)?N:P).push(x); }); return {t:t,p:P.join(" "),n:N.join(" ")}; }
 function trouver(d,L,nomOuvert){ var k=I.cle(d.prenom+" "+d.nom); if(k.indexOf(" ")<0) return null;
  L=(L||[]).filter(function(v){ return v&&v.fields&&T(v.fields.Title); }).slice().sort(function(a,b){ return b.id-a.id; });
  var m=L.find(function(v){ return I.cle(v.fields.Title)===k; }); if(m) return m.fields;
  var ouv=nomOuvert?I.cle(nomOuvert):"", vus={}, C=L.filter(function(v){ var c=I.cle(v.fields.Title); if(vus[c]||!proche(k,c)) return false; vus[c]=1; if(ouv&&ouv===c) return true;
   var o=I.cases(v.fields); return !!((d.dod&&d.dod===o.dod)||(d.dob&&d.dob===o.dob)||(d.cerDate&&d.cerHeure&&d.cerDate===o.cerDate&&d.cerHeure===o.cerHeure)); });
  return C.length===1?C[0].fields:null; }
 function calculer(d,L,nomOuvert){ var f=trouver(d,L,nomOuvert), R=[]; if(!f) return R; var o=I.cases(f), s=separer(f.Title);
  var plus=function(k,lib,ici,la,val,dire){ R.push({k:k,lib:lib,ici:dire?dire(ici):ici,la:dire?dire(la):la,val:val,sceau:ici+"|"+la}); };
  if(I.cle(d.prenom+" "+d.nom)!==I.cle(f.Title)&&s.p&&s.n) plus("nom","Le nom",cap(d.prenom)+" "+up(d.nom),s.p+" "+s.n,{prenom:s.p,nom:s.n});
  if(d.sexe==="F"&&T(d.nomNaiss)&&o.nomNaiss&&norm(d.nomNaiss)!==norm(o.nomNaiss)) plus("nomNaiss","Le nom de naissance",up(d.nomNaiss),o.nomNaiss,{nomNaiss:o.nomNaiss});
  var dif=function(k,lib,dire){ if(T(d[k])&&o[k]&&d[k]!==o[k]){ var v={}; v[k]=o[k]; plus(k,lib,d[k],o[k],v,dire); } };
  dif("dob","La date de naissance",fdNoDay); dif("dod","La date du décès",fdLong);
  if(["none","intim"].indexOf(d.ceremType)<0&&(d.ceremType==="ent")===(o.ceremType==="ent")){ dif("cerDate","Le jour des obsèques",fdLong); dif("cerHeure","L'heure des obsèques",fHeure); }
  if(["inh","crem"].indexOf(d.suite)>=0) dif("suite","Ensuite",function(v){ return v==="crem"?"Crémation":"Inhumation"; });
  var vu=d._verif||{}; return R.filter(function(x){ return vu[x.k]!==x.sceau; }); }

 var css=document.createElement("style"); css.textContent=
   ".nvF{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(245,245,247,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}"
  +".nvB{background:#fff;color:#1d2b4a;border-radius:24px;width:100%;max-width:560px;max-height:calc(100dvh - 32px);overflow:auto;padding:24px 20px 20px;box-shadow:0 20px 60px rgba(29,43,74,.18)}"
  +".nvB h2{margin:0;font-size:25px;line-height:1.15;letter-spacing:-.01em;color:#1d2b4a}.nvB>p{margin:6px 0 0;font-size:16px;color:#5f6677}"
  +".nvL{margin-top:18px}.nvL b{display:block;font-size:17px;margin-bottom:8px}.nvC{display:grid;grid-template-columns:1fr 1fr;gap:10px}"
  +".nvC button{min-height:76px;border:1.5px solid #d2d2d7;background:#fff;color:#1d2b4a;border-radius:16px;padding:10px 12px;font:inherit;font-size:17px;font-weight:650;line-height:1.25;text-align:left;cursor:pointer;overflow-wrap:break-word;min-width:0}"
  +".nvC small{display:block;font-size:14px;font-weight:500;color:#5f6677;margin-bottom:3px}.nvC button[aria-pressed=true]{border-color:#0071e3;background:#e8f1fd;color:#0058b0}.nvC button:focus-visible,.nvA button:focus-visible{outline:3px solid #8ec3f8;outline-offset:2px}"
  +".nvR{margin:8px 0 0;font-size:15px;color:#8f4a00}.nvA{display:flex;gap:10px;margin-top:22px}.nvA button{min-height:52px;border-radius:14px;border:0;padding:0 18px;font:inherit;font-size:17px;font-weight:650;cursor:pointer;background:#eef0f4;color:#1d2b4a}"
  +".nvA .k{flex:1;background:#0071e3;color:#fff}.nvA .k:disabled{background:#e3e5ea;color:#5f6677;cursor:default}";
 document.head.appendChild(css);

 /* la fenêtre : toujours les deux réponses, aucune n'est mise en avant */
 function demander(R){ return new Promise(function(fin){ var F=document.createElement("div"), choix={}, avant=document.activeElement; F.className="nvF";
  var ici=MODE==="avis"?"Sur l'avis":"Sur cette page";
  F.innerHTML='<div class="nvB" role="dialog" aria-modal="true" aria-labelledby="nvT"><h2 id="nvT">Lequel est juste ?</h2><p>L\'Info de dossier dit autre chose.</p>'
   +R.map(function(x,i){ return '<div class="nvL"><b>'+esc(x.lib)+'</b><div class="nvC"><button type="button" data-i="'+i+'" data-c="ici" aria-pressed="false"><small>'+ici+'</small>'+esc(x.ici)+'</button><button type="button" data-i="'+i+'" data-c="la" aria-pressed="false"><small>Info de dossier</small>'+esc(x.la)+'</button></div><p class="nvR" hidden>Pensez à corriger l\'Info de dossier.</p></div>'; }).join("")
   +'<div class="nvA"><button type="button" data-a="non">Annuler</button><button type="button" class="k" data-a="oui" disabled>Continuer</button></div></div>';
  function fermer(v){ document.removeEventListener("keydown",clavier,true); F.remove(); try{ avant&&avant.focus(); }catch(e){} fin(v); }
  function clavier(e){ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); fermer(null); return; } if(e.key!=="Tab") return;
   var B=[].slice.call(F.querySelectorAll("button:not(:disabled)")), i=B.indexOf(document.activeElement); e.preventDefault(); B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus(); }
  F.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; if(b.dataset.a==="non") return fermer(null); if(b.dataset.a==="oui") return fermer(choix);
   choix[b.dataset.i]=b.dataset.c; b.parentNode.querySelectorAll("button").forEach(function(y){ y.setAttribute("aria-pressed",String(y===b)); }); b.parentNode.nextElementSibling.hidden=b.dataset.c!=="ici";
   F.querySelector(".k").disabled=Object.keys(choix).length<R.length; });
  document.addEventListener("keydown",clavier,true); document.body.appendChild(F); F.querySelector("[data-c]").focus(); }); }

 async function passe(){ if(ouvert) return false; ouvert=true;
  try{ var L; try{ L=await Promise.race([I.relire(),new Promise(function(x,non){ setTimeout(function(){ non(new Error("trop long")); },6000); })]); }catch(e){ console.warn("vérifier avant d'envoyer",e); L=null; }
   if(!L){ toast("Info de dossier pas lue : relisez le nom, le jour et l'heure",9000); return true; }
   var R=calculer(d,L,new URLSearchParams(location.search).get("defunt")||new URLSearchParams(location.hash.slice(1)).get("defunt")); if(!R.length) return true;
   var c=await demander(R); if(!c) return false; var change=false; d._verif=Object.assign({},d._verif);
   R.forEach(function(x,i){ if(c[i]==="la"){ Object.assign(d,x.val); change=true; } else d._verif[x.k]=x.sceau; });
   save(); renderStep();
   /* un texte retouché à la main ne suit pas la correction : on ne l'envoie pas, on le montre */
   if(change&&(T(d.override)||(d.avisOv&&Object.keys(d.avisOv).length))){ toast("✏️ Corrigé. Mais le texte a été modifié à la main : corrigez-le aussi, puis envoyez.",12000); return false; }
   return true; }
  finally{ ouvert=false; } }
 window.PFNECVER={passe:passe,calculer:calculer};
})();
