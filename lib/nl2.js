/* 15/12/2026 : Médaillon + Keskastel au design Nécro. Ne fait que regrouper / renommer l'existant : mêmes champs, mêmes envois. */
(function(){
 var k=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");if(k!=="medaillon"&&k!=="keskastel")return;
 function $(s){return document.querySelector(s)}
 function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
 function head(n,t){return el("div","nl2H",'<span class="nl2N">'+n+'</span>'+t)}
 function row(id){var x=document.getElementById(id);return x?x.closest(".g > div"):null}
 function card(n,t,kids,before){var c=el("div","nl2Card");c.appendChild(head(n,t));var g=el("div","g");kids.forEach(function(x){if(x)g.appendChild(x)});c.appendChild(g);before.parentNode.insertBefore(c,before);return c}
 function med(){var fs=$("#pMed fieldset")||$(".lsL fieldset");if(!fs)return false;var L=$(".lsL"),db=$(".dosbar");
  var c1=el("div","nl2Card");c1.appendChild(head(1,"👤 Le défunt"));if(db)c1.appendChild(db);var g1=el("div","g");[row("mPrenom"),row("mNom")].forEach(function(x){if(x)g1.appendChild(x)});c1.appendChild(g1);fs.parentNode.insertBefore(c1,fs);
  var q=row("mPar");if(q)q.classList.add("nl2Q");card(2,"✋ Qui remplit ?",[q],fs);card(3,"🪦 Cimetière",[row("mCim"),row("mObs")],fs);
  fs.style.display="none";
  var R=$(".lsR"),ft=$(".lsFoot");if(R&&ft){var m=ft.nextSibling;ft.parentNode.insertBefore(R,m)}
  var go=$("#mGo");if(go)go.textContent="✓ Enregistrer · puis commander chez DT Céramic";return true}
 function kes(){if(!row("trav"))return false;
  var t=row("trav"),f=row("fam");t.querySelector("label").innerHTML="Travaux, monument, demandes de la famille <small>(une seule case)</small>";
  if(f){var fa=document.getElementById("fam");if(!fa.value)f.classList.add("nl2Hide")}
  /* une seule pièce jointe */
  var pjRow=document.querySelector('input[name=pj]');pjRow=pjRow?pjRow.closest(".g > div"):null;var ph=document.getElementById("ph"),phRow=row("ph");
  if(ph&&phRow){ph.setAttribute("accept","image/*,application/pdf");ph.hidden=true;phRow.querySelector("label").innerHTML="📎 Pièce jointe";
   var dr=el("label","nl2Drop",'📎 PIÈCE JOINTE (PHOTO OU PLAN)<small id="nl2PjN">Toucher pour choisir le fichier · une photo va aussi dans le bon</small>');dr.setAttribute("for","ph");phRow.appendChild(dr);
   if(pjRow)pjRow.classList.add("nl2Hide");
   ph.addEventListener("change",function(ev){var fl=ph.files[0],n=document.getElementById("nl2PjN");
    document.querySelectorAll('input[name=pj]').forEach(function(c){c.checked=false});
    if(!fl){window.PFPLAN=null;n.textContent="Toucher pour choisir le fichier · une photo va aussi dans le bon";return}
    var isPdf=/pdf$/i.test(fl.type)||/\.pdf$/i.test(fl.name),box=document.querySelector('input[name=pj][value="'+(isPdf?"Plan":"Photo")+'"]');if(box){box.checked=true;box.dispatchEvent(new Event("change",{bubbles:true}))}
    n.textContent="✅ "+fl.name+(isPdf?" (plan, joint au mail)":" (photo, dans le bon et jointe au mail)");
    if(isPdf){ev.stopImmediatePropagation();var r=new FileReader();r.onload=function(){window.PFPLAN={name:fl.name,b64:String(r.result).split(",")[1]}};r.readAsDataURL(fl)}else window.PFPLAN=null},true)}
  /* remarque repliée */
  var ob=row("obs");if(ob&&!document.getElementById("obs").value){ob.classList.add("nl2Hide");var a=el("button","nl2Add","＋ Remarque pour le suivi");a.type="button";a.onclick=function(){ob.classList.remove("nl2Hide");a.remove();document.getElementById("obs").focus()};ob.parentNode.insertBefore(a,ob)}
  return true}
 function run(){document.body.classList.add("nl2");if(k==="medaillon")document.body.classList.add("nl2m");
  var n=0;[].forEach.call(document.querySelectorAll(".lsL fieldset legend"),function(lg){n++;var t=lg.textContent.replace(/^\d+\s*·\s*/,"");lg.innerHTML='<span class="nl2N">'+n+'</span>'+t})}
 var w=0,iv=setInterval(function(){if(document.querySelector(".lsMain")&&document.querySelector(".lsFoot")){clearInterval(iv);if(k==="medaillon")med();else kes();run()}else if(++w>40)clearInterval(iv)},150);
})();
