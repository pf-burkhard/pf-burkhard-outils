/* 29/12/2026 (l'agence : « elle retient, elle apprend » ; ce qui est aimé sur un écran est partout) : LA CASE QUI PROPOSE.
   Une seule façon de trouver un lieu, un cimetière ou un article : Info de dossier, page du défunt, Planning.
     1) on touche la case vide : les 3 choix habituels de l'agence (lib/habitudes.js) ;
     2) on tape : 3 réponses au plus, chaque mot compte, dans l'ordre qu'on veut (« remi forb », « st remi »). D'abord la commune tapée, puis l'habitude,
        une église pour une cérémonie, Forbach et Behren avant les autres.
   Rien n'est pris sans un choix : dans une case vide, Tab passe à la suivante. Ce qu'on a tapé reste si on ne choisit rien.
   PFPROPOSE.brancher(case, o) · PFPROPOSE.auFocus(sélecteur, o) pour une case redessinée par la page. o, ou une fonction qui le rend à chaque fois (rien = pas de boîte) :
     {k : le nom de la case (cerL, cim, cerc…), liste : () => [{t, s, e, k, v}], lieu : la liste est faite de lieux, brut : trop longue pour y retrouver l'habitude,
      vide : case vide et pas d'habitude = le début de la liste, saisie : () => les réponses d'avant ({cerL, cerc…}), pris : v => …}
   PFPROPOSE.lieux(chemin) → promesse : les lieux de l'Annuaire (liste de la page Nécro), lus une seule fois, seulement quand on en a besoin. */
(function(){ if(window.PFPROPOSE) return;
 const norm=t=>String(t==null?"":t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]/g,""), esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const ICO={cerL:"⛪",tr:"⛪",urL:"🪦"}, ICI=["forbach","behrenlesforbach"], val=o=>o.v||o.t, dans=(o,q)=>norm(o.t+" "+(o.s||"")).includes(q);
 let LX=null, LP=null;
 function lieux(chemin){ return LP||(LP=fetch((chemin||"")+"necro/index.html",{cache:"force-cache"}).then(r=>r.text()).then(t=>{ const m=t.match(/const ANNU=(\[.*?\]);\n/); return LX=m?JSON.parse(m[1]).map(a=>({t:a.l,s:a.c,e:a.e,v:a.l+(a.c?" · "+a.c:"")})):[]; }).catch(()=>{ LP=null; return LX=[]; })); }
 /* les choix habituels d'une case, écrits comme dans nos listes quand on les y retrouve ; « seuls » : au moins 2 fois. Cimetière : la commune de l'église aussi */
 function habitudes(o,L,seuls){ if(!window.PFHAB) return []; const k=o.k, d=o.saisie&&o.saisie()||{}, H=(seuls?PFHAB.trois(k,d):PFHAB.tous(k,d)).map(x=>x.v), src=o.brut?[]:L;
  if(seuls&&k==="cim"&&String(d.cerL||"").includes("·")){ const c=d.cerL.split("·").pop().trim(); if(c&&!H.some(v=>PFHAB.cle("cim",v)===PFHAB.cle("cim",c))) H.unshift(c); }
  return H.map(v=>{ const q=PFHAB.cle(k,v), x=v.split(/ · |, (?=[^,]+$)/); return src.find(o=>norm(val(o))===norm(v))||src.find(o=>PFHAB.cle(k,val(o))===q)||(k==="cerL"&&x.length===2?{t:x[0],s:x[1],v,e:/église|chapelle|temple/i.test(v)?"⛪":"🏛️"}:{t:v}); }).slice(0,seuls?3:60); }
 function chercher(o,texte){ const L=o.liste&&o.liste()||[], t=String(texte||"").replace(/(^|\s)st(e?)[\s.-]+(?=\S)/gi,"$1saint$2 "), q=norm(t), M=window.PFHAB?PFHAB.mots(t).split(" ").filter(Boolean):[], vus=new Set(), R=[], met=x=>{ const c=norm(val(x)); if(R.length<3&&!vus.has(c)){ vus.add(c); R.push(x); } };
  if(!q){ (o.vide?L:habitudes(o,L,true)).slice(0,3).forEach(met); return R; } if(q.length===1) return R;
  const va=x=>dans(x,q)||M.length>1&&M.every(m=>dans(x,m)), deb=x=>norm(x.t).startsWith(q), mot=x=>!!M.length&&(" "+PFHAB.mots(x.t+" "+(x.s||""))).includes(" "+M.join(" ")), H=habitudes(o,L).filter(va);
  if(o.lieu){ const p=x=>(norm(x.s).startsWith(q)?16:0)+(H.includes(x)?8:0)+(ICO[o.k]===x.e?4:0)+(mot(x)?3:0)+(ICI.includes(norm(x.s))?2:0)+(deb(x)||/^église/i.test(x.t)?1:0);
   [...H,...L.filter(va)].map((x,i)=>({x,i,p:p(x)})).sort((a,b)=>b.p-a.p||a.i-b.i).slice(0,9).forEach(y=>met(y.x)); return R; }
  H.filter(deb).forEach(met); L.filter(deb).slice(0,6).forEach(met); if(R.length<3){ H.forEach(met); L.filter(va).slice(0,6).forEach(met); } return R; }
 function style(){ if(document.getElementById("pfPrS")) return; const s=document.createElement("style"); s.id="pfPrS"; s.textContent=".acl{position:absolute;z-index:20;left:0;right:0;top:100%;margin-top:4px;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.15);overflow:hidden;text-align:left}.acl div{padding:11px 14px;border-top:1px solid #f0f0f2;cursor:pointer;color:#1d1d1f;font-weight:400}.acl div:first-child{border-top:0}.acl div.on,.acl div:hover{background:#e8f1fd}.acl.acl div>span,.acl.acl div small{display:inline-block;margin:0 6px 0 0}.acl.acl div small{font-size:.86em;font-weight:400;color:#6e6e73!important}"; document.head.appendChild(s); }
 /* jamais cachée sous le bas de l'écran, le clavier du téléphone ou la barre « Enregistrer », même dans une fiche ouverte dans une page */
 function voir(b){ b.scrollIntoView({block:"nearest"}); try{ let T=window; while(T!==T.parent&&T.frameElement) T=T.parent;
   const bas=()=>{ let W=window, y=b.getBoundingClientRect().bottom; while(W!==T){ y+=W.frameElement.getBoundingClientRect().top; W=W.parent; } return y; }, V=T.visualViewport, H=V&&V.height<T.innerHeight-120?V.offsetTop+V.height-8:T.innerHeight-(T.innerWidth<900?96:12);
   [window,T].forEach(W=>{ const d=bas()-H; if(d>0) W.scrollBy(0,d); }); }catch(e){} }
 function brancher(i,o){ if(!i||i._pfPr) return null; i._pfPr=1; style(); let box=null, idx=0, L=[]; const O=()=>(typeof o==="function"?o(i):o)||null;
  const close=()=>{ if(box){ box.remove(); box=null; } };
  const pick=x=>{ close(); const v=val(x), p=(O()||{}).pris; i.value=v; if(p) p(v); else i.dispatchEvent(new Event("input",{bubbles:true})); close(); };
  const ouvre=()=>{ close(); const w=O(); if(!w||i.readOnly||i.disabled||document.activeElement!==i) return; L=chercher(w,i.value); if(!L.length) return;
   idx=i.value.trim()?0:-1; box=document.createElement("div"); box.className="acl"; box.innerHTML=L.map((x,j)=>`<div class="${j===idx?"on":""}" data-n="${j}"><span>${x.e?x.e+" ":""}${esc(x.t)}</span>${x.s||x.k?`<small>${esc(x.s||x.k)}</small>`:""}</div>`).join("");
   const par=i.parentNode; if(getComputedStyle(par).position==="static") par.style.position="relative";
   /* juste sous la case, assez large pour lire un lieu même si la case est étroite, sans sortir de l'écran */
   const r=i.getBoundingClientRect(), W=document.documentElement.clientWidth, l=Math.max(r.width,Math.min(280,W-24)); Object.assign(box.style,{top:i.offsetTop+i.offsetHeight+4+"px",margin:0,right:"auto",width:l+"px",left:i.offsetLeft-Math.max(0,r.left+l-(W-12))+"px"}); par.appendChild(box); voir(box); setTimeout(()=>{ if(box) voir(box); },400);
   box.querySelectorAll("div").forEach(x=>x.onmousedown=ev=>{ ev.preventDefault(); pick(L[+x.dataset.n]); }); };
  i.addEventListener("input",ouvre); i.addEventListener("focus",()=>{ if(!i.value) ouvre(); }); i.addEventListener("click",()=>{ if(!i.value&&!box) ouvre(); });
  i.addEventListener("keydown",ev=>{ if(!box) return; if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); idx=(Math.max(idx,ev.key==="ArrowDown"?-1:0)+(ev.key==="ArrowDown"?1:-1)+L.length)%L.length; box.querySelectorAll("div").forEach((x,j)=>x.classList.toggle("on",j===idx)); }
   else if((ev.key==="Enter"||ev.key==="Tab")&&idx>=0){ ev.preventDefault(); ev.stopPropagation(); pick(L[idx]); } else if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); close(); } else if(ev.key==="Tab") close(); });
  i.addEventListener("blur",()=>setTimeout(close,150));
  return {ouvre}; }
 /* une case que la page redessine : on s'y branche quand on la touche */
 function auFocus(sel,o,prepare){ document.addEventListener("focusin",ev=>{ const i=ev.target; if(!i.matches||!i.matches(sel)) return; const b=brancher(i,o); if(!b) return; const v=()=>{ if(document.activeElement===i&&!i.value) b.ouvre(); }; v(); if(prepare) Promise.resolve(prepare()).then(v); }); }
 window.PFPROPOSE={brancher,auFocus,chercher,lieux,liste:()=>LX||[]};
})();
