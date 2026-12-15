/* Nécro & avis en style « liste » (14/12/2026) : ne fait que DÉPLACER les éléments existants (mêmes identifiants, mêmes clics). */
(function(){
 function $(s){return document.querySelector(s)}
 function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
 function run(){
  var hd=$("header"),pr=$(".prog");if(!hd||!pr||$(".nlTop"))return;
  document.body.classList.add("nl");
  var top=el("div","nlTop"),col=el("div","nlCol");top.appendChild(col);
  col.appendChild(el("small","pfEye","Pompes Funèbres BURKHARD"));
  col.appendChild(el("h1",null,"Nécro &amp; avis"));
  col.appendChild(el("p","nlSub","On choisit le défunt : il ne reste que sa vie et la parution."));
  var B=el("div","nlBtns");col.appendChild(B);
  [["btnNew","🆕 Nouveau défunt","p"],["btnReg","🗂 Registre"],["btnRead","⛶ Relire en grand"]].forEach(function(x){var b=$("#"+x[0]);if(!b)return;b.textContent=x[1];if(x[2])b.classList.add(x[2]);B.appendChild(b)});
  var m=$("#modes");if(m){col.appendChild(el("div","nlCap","Quoi ?"));col.appendChild(m)}
  var db=$(".dosbar");
  function putDos(d){if(d.parentNode===col)return;col.appendChild(el("div","nlCap","Défunt"));col.appendChild(d);col.appendChild(el("div","nlHint","Choisi dans la liste : tout ce qui est déjà connu se remplit seul<i>du dossier</i>"))}
  pr.parentNode.insertBefore(top,pr);
  if(db)putDos(db);else{var n=0,iv=setInterval(function(){var d=$(".dosbar");if(d||++n>50){clearInterval(iv);if(d)putDos(d)}},100)}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
})();
