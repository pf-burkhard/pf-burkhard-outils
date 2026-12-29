/* 15/12/2026 nuit (l'agence) : « on ne retape rien », et on le VOIT.
   Sur la ligne du libellé (au-dessus de la case, la case ne bouge pas) :
   - une petite « ✓ » verte quand la case a été remplie par le dossier (pas tapée ici). 29/12/2026 : la coche seule, sans les mots ;
     l'œil va à ce qui manque, et on sait encore quoi relire avant d'envoyer ;
   - « ✎ à compléter » en orange quand le dossier est connu mais que cette case-là est vide.
   La marque verte disparaît dès qu'on modifie la case. Ne touche à aucune donnée ni à l'enregistrement. */
(function(){
 if(window.PFDR)return;window.PFDR=1;
 var KEYS=["prenom","nom","nomNaiss","nee","dob","dod","naiss","deces","dn","dd","cimetiere","cim","cerDate","cerHeure","cerD","cerH","cerL","cerLieu","cerCommune","inD","inH","mPrenom","mNom","uPrenom","uNom","fam"];
 var st=document.createElement("style");
 st.textContent=".pfdr{display:inline-block;margin-left:10px;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:600;line-height:1.5;vertical-align:1px;white-space:nowrap;letter-spacing:0}"
  +".pfdr.ok{margin-left:6px;padding:0;font-size:15px;font-weight:700;color:#1d7a3a}.pfdr.todo{color:#a55b00;background:#fff3e0}"
  +"@media print{.pfdr{display:none!important}}";
 document.head.appendChild(st);
 var tape={};
 function cle(el){if(!el||!el.dataset)return "";return el.dataset.k||el.dataset.dk||el.dataset.hd||el.dataset.cal||el.id||""}
 function champDe(t){if(!t||!t.closest)return null;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&KEYS.indexOf(cle(t))>=0)return t;
  var w=t.closest(".ac,.dwrap");if(w){var i=w.querySelector("input[data-k],input[data-dk],input[id]");if(i)return i}
  if(t.dataset&&(t.dataset.cal||t.dataset.hd))return t;return null}
 function note(e){if(!e.isTrusted)return;if(e.type==="mousedown"&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;var c=champDe(e.target);if(!c)return;var k=cle(c);if(KEYS.indexOf(k)<0)return;
  tape[k]=1;var l=lib(c.dataset.cal||c.dataset.hd?(document.querySelector('[data-k="'+k+'"],[data-dk="'+k+'"]')||c):c);if(l){var m=l.querySelector(".pfdr.ok");if(m)m.remove()}}
 ["input","change","mousedown"].forEach(function(t){document.addEventListener(t,note,true)});
 function lib(el){if(el.id){var f=document.querySelector('label[for="'+el.id+'"]');if(f)return f}
  var w=el.closest(".ac,.dwrap")||el,p=w.previousElementSibling;
  while(p&&p.tagName!=="LABEL"&&(p.tagName==="SMALL"||p.classList.contains("pfdOr")))p=p.previousElementSibling;
  return p&&p.tagName==="LABEL"&&!p.classList.contains("toggle")&&!p.classList.contains("cb")?p:null}
 function vis(el){return el.offsetParent!==null||(el.type==="date"&&el.parentNode&&el.parentNode.offsetParent!==null)}
 function poser(l,cls,txt){var m=l.querySelector(".pfdr");if(m&&m.classList.contains(cls))return;if(m)m.remove();
  if(!cls)return;m=document.createElement("span");m.className="pfdr "+cls;m.textContent=txt;if(cls==="ok"){m.title="Repris du dossier, à relire";m.setAttribute("role","img");m.setAttribute("aria-label",m.title)}l.appendChild(m)}
 function scan(){
  var els=[].filter.call(document.querySelectorAll("input,textarea,select"),function(e){return e.type!=="hidden"&&!e.classList.contains("hd")&&KEYS.indexOf(cle(e))>=0&&!e.closest("#pfdBan,.dosbar,dialog,.daHide")&&vis(e)});
  var repris=els.filter(function(e){return e.value.trim()&&!tape[cle(e)]});
  els.forEach(function(e){var l=lib(e);if(!l)return;var k=cle(e);
   if(e.value.trim())poser(l,tape[k]?"":"ok","✓");
   else poser(l,repris.length?"todo":"","✎ à compléter")})}
 var rq=0;function plus(){if(rq)return;rq=requestAnimationFrame(function(){rq=0;scan()})}
 new MutationObserver(plus).observe(document.documentElement,{childList:true,subtree:true});
 setInterval(scan,700);document.addEventListener("input",function(){setTimeout(scan,0)});
})();
