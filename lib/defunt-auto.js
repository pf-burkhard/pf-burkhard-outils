/* 15/12/2026 : pas de double saisie du défunt.
   Quand le défunt vient d'un dossier (recherche « Tapez le nom du défunt » ou lien de l'appli ?defunt=…),
   ses cases (civilité, prénom, NOM, naissance, décès, cimetière) se replient en UNE ligne « ✅ … · modifier ».
   Bon Keskastel : la date du bon est celle du jour, repliée elle aussi (« changer » pour la modifier). */
(function(){
 var IDS=["sexe","prenom","nom","nee","dn","dd","cim","mPrenom","mNom","mCim","uPrenom","uNom"];
 var $=function(i){return document.getElementById(i)};
 function row(el){return el.closest(".g > div")||el.parentNode}
 function vis(el){var r=row(el);return r&&(r.offsetParent!==null||r.classList.contains("daHide")||r.closest(".esF"))}
 function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function fr(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");return m?m[3]+"/"+m[2]+"/"+m[1]:v}
 function renum(){var i=0;[].forEach.call(document.querySelectorAll(".nl2N"),function(x){var c=x.closest(".nl2Card,fieldset");if(c&&c.offsetParent!==null)x.textContent=++i})}
 function btn(t){return '<button type="button" style="border:0;background:none;color:#0071e3;font-weight:700;cursor:pointer;font-size:14px;padding:0;display:inline;min-height:0;width:auto">'+t+'</button>'}
 function line(cls,html,rows){var old=document.querySelector("."+cls);if(old)old.remove();
  var p=document.createElement("p");p.className=cls;p.style.cssText="margin:6px 0 0;font-size:15px;color:#1d1d1f;padding:0";p.innerHTML=html;
  p.querySelector("button").onclick=function(){rows.forEach(function(r){r.classList.remove("daHide","nl2Hide");r.style.removeProperty("display");var c=r.closest(".nl2Card");if(c)c.style.removeProperty("display")});renum();p.remove()};
  var a=document.querySelector(".dosbar");if(a)a.parentNode.insertBefore(p,a.nextSibling);return p}
 function fold(){
  var f=IDS.map($).filter(function(e){return e&&e.value&&vis(e)}),v={};if(!f.length)return;
  f.forEach(function(e){v[e.id.replace(/^[mu](?=[A-Z])/,"").toLowerCase()]=esc(e.value.trim())});
  if(!(v.nom||v.prenom))return;
  var rows=[];f.forEach(function(e){var r=row(e);if(rows.indexOf(r)<0)rows.push(r)});
  rows.forEach(function(r){r.classList.add("daHide");r.style.setProperty("display","none","important")});
  [].forEach.call(document.querySelectorAll(".nl2Card"),function(c){if(c.querySelector(".dosbar"))return;if(!c.querySelector(".g > div:not(.daHide):not(.nl2Hide)"))c.style.setProperty("display","none","important")});renum();
  var civ=/^m(me|adame)/i.test(v.sexe||"")?"Madame":(/^m/i.test(v.sexe||"")?"Monsieur":"");
  var t="✅ <b>"+[civ,v.prenom,(v.nom||"").toUpperCase()].filter(Boolean).join(" ")+"</b>"+(v.nee?" née "+v.nee.toUpperCase():"")
   +(v.dn?" · né(e) le "+fr(v.dn):"")+(v.dd?" · décès le "+fr(v.dd):"")+(v.cim?" · cimetière de "+v.cim:"")+" · "+btn("modifier");
  line("daLine",t,rows)}
 /* date du bon (Keskastel) */
 function dateBon(){var d=$("date");if(!d||!d.value||!document.body.classList||!/keskastel/i.test(location.pathname))return;var r=row(d);if(r.dataset.daDone)return;r.dataset.daDone=1;
  r.classList.add("daHide");r.style.setProperty("display","none","important");
  var p=document.createElement("p");p.className="daDate";p.style.cssText="margin:4px 0 0;font-size:14px;color:#6e6e73;padding:0";p.innerHTML="📅 Bon du <b style=\"color:#1d1d1f\">"+esc(fr(d.value))+"</b> · "+btn("changer");
  p.querySelector("button").onclick=function(){r.classList.remove("daHide");r.style.removeProperty("display");p.remove()};
  var a=document.querySelector(".dosbar");if(a)a.parentNode.insertBefore(p,a.nextSibling)}
 /* ?defunt= : retrouver le dossier dans la liste et tout remplir */
 var want=new URLSearchParams(location.search).get("defunt"),tried=false;
 function norm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z ]/g," ").split(/\s+/).filter(Boolean)}
 function fromApp(){if(!want||tried)return;var q=$("dosQ"),L=$("dosL");if(!q||!L||!L.options.length)return;tried=true;
  var w=norm(want),hit=[].filter.call(L.options,function(o){if(window.PFNOM)return PFNOM.ok(want,o.value.split(" · ")[0]+" "+(o.getAttribute("data-k")||""));var t=norm(o.value.split(" · ")[0]);return w.every(function(x){return t.indexOf(x)>=0})});   /* 16/12 : même règle que la recherche (lib/nom-cherche.js) */
  if(hit.length===1){q.value=hit[0].value;q.dispatchEvent(new Event("change",{bubbles:true}))}}
 /* déclencheur : « ✅ … : rempli » dans la barre Dossier */
 var lastOk="";
 function watch(){var n=$("dosN");if(n&&/^✅/.test(n.textContent)&&n.textContent!==lastOk){lastOk=n.textContent;setTimeout(fold,150)}}
 var k=0,iv=setInterval(function(){fromApp();watch();dateBon();if(++k>900)clearInterval(iv)},500);
 if(want)setTimeout(function(){if(!document.querySelector(".daLine"))fold()},2500);
})();
