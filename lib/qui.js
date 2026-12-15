/* 15/12/2026 : plus de « Qui remplit ? » : la personne vient de l'appli (?qui=…), sinon du dernier choix sur ce poste.
   La rangée reste accessible par « changer » (poste partagé). */
(function(){
 var OK=["Denis","M. Burkhard","Nathan","Fabienne"];
 var q=new URLSearchParams(location.search).get("qui");
 try{if(q&&OK.indexOf(q)>=0)localStorage.setItem("pfb_par",q)}catch(e){}
 function who(){try{var p=localStorage.getItem("pfb_par");return OK.indexOf(p)>=0?p:null}catch(e){return null}}
 var G=[["par","parPicks","data-par"],["mPar","mParPicks","data-mp"]];
 function fill(){var w=who();if(!w)return;G.forEach(function(g){var h=document.getElementById(g[0]),pk=document.getElementById(g[1]);if(!h||!pk)return;
   if(h.value!==w&&!pk.dataset.manual){var b=pk.querySelector("["+g[2]+'="'+w+'"]');if(b)b.click()}
   var row=pk.closest(".g > div")||pk.parentNode;if(!row||row.dataset.quiDone)return;row.dataset.quiDone=1;
   if(pk.dataset.manual)return;var vis=row.offsetParent!==null;row.classList.add("nl2Hide");row.style.setProperty("display","none","important");var cd=row.closest(".nl2Card");if(cd&&!cd.querySelector(".g > div:not(.nl2Hide)")){cd.style.setProperty("display","none","important");renum()}
   var line=document.createElement("p");line.className="quiLine";line.style.cssText="margin:4px 0 0;font-size:14px;color:#6e6e73";
   line.innerHTML='👤 Rempli par <b style="color:#1d1d1f">'+w+'</b> · <button type="button" style="border:0;background:none;color:#0071e3;font-weight:700;cursor:pointer;font-size:14px;padding:0;display:inline;min-height:0;width:auto">changer</button>';
   line.querySelector("button").onclick=function(){pk.dataset.manual=1;row.classList.remove("nl2Hide");row.style.removeProperty("display");if(cd)cd.style.removeProperty("display");renum();line.remove()};
   if(vis&&!document.querySelector(".quiLine")){var anchor=document.querySelector(".dosbar")||row;anchor.parentNode.insertBefore(line,anchor.nextSibling);}
   pk.addEventListener("click",function(){setTimeout(function(){var v=document.getElementById(g[0]).value;if(OK.indexOf(v)>=0)try{localStorage.setItem("pfb_par",v)}catch(e){}},0)})})}
 function renum(){var i=0;[].forEach.call(document.querySelectorAll(".nl2N"),function(x){var c=x.closest(".nl2Card,fieldset");if(c&&c.offsetParent!==null)x.textContent=++i})}
 var n=0,iv=setInterval(function(){fill();if(++n>600)clearInterval(iv)},700);
})();
