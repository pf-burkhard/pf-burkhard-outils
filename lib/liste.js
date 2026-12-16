/* Style « liste » des outils PF BURKHARD (13/12/2026), d'après les maquettes validées.
   Ce script ne fait que DÉPLACER les éléments existants dans une mise en page façon Réglages :
   aucun identifiant, aucun envoi, aucune écriture Excel n'est modifié. */
(function(){
 var XL="https://pfburkhard-my.sharepoint.com/:x:/r/personal/contact_pf-burkhard_fr/_layouts/15/Doc.aspx?sourcedoc=%7BE64E30DB-386F-4C6A-8D78-AA868457A7C7%7D&file=Suivi_Gravures_Medaillons_Urnes_BURKHARD.xlsx&action=default&mobileredirect=true&activeCell=";
 var P={
  gravure:{t:"Gravure",s:"Le texte se compose tout seul à partir du dossier.",nw:"＋ Nouvelle gravure",nid:"hNew",src:"#f",side:".wrap > .side",cap:"✏️ Ce qui sera gravé",
   note:"Modifiable dans « Texte à graver ».<br>📊 Noté tout seul dans le suivi.",go:"bLigne",goT:"📨 Envoyer à JS Gravure",
   xl:XL+"%27%F0%9F%AA%A6%20Gravures%27%21A1"},
  medaillon:{t:"Médaillon",s:"Dès que la famille a donné la photo : on remplit, puis 1 clic.",nw:"＋ Nouveau médaillon",nid:"mNew",src:"#pMed",cap:"🖼️ Où en est le médaillon",
   steps:"#pMed .pfSteps",go:"mGo",xl:XL+"%27%F0%9F%96%BC%EF%B8%8F%20M%C3%A9daillons%27%21A1"},
  urne:{t:"Urne",s:"L'étape et « où est l'urne » se calculent toutes seules.",nw:"＋ Nouvelle urne",nid:"uNew",src:"#pUrne",cap:"⚱️ Où en est l'urne",
   steps:"#uSteps",go:"uGo",xl:XL+"%27%E2%9A%B1%EF%B8%8F%20Urnes%27%21A1"},
  keskastel:{t:"Marbrerie de Keskastel",s:"1 clic : le mail part à la Marbrerie de Keskastel et la ligne s'ajoute seule au suivi.",nw:"＋ Nouveau bon",nid:"hNew",src:"#f",side:".wrap > .side",cap:"🪨 Le bon",
   go:"bMail",goT:"📨 Envoyer à la Marbrerie de Keskastel",hide:["#st2"],
   xl:"https://pfburkhard-my.sharepoint.com/personal/contact_pf-burkhard_fr/Documents/6%20-%20MARBRERIE/Marbrerie%20de%20KESKASTEL/Suivi%20PF%20BURKHARD%20-%20Keskastel.xlsx?web=1"}
 };
 var k=(location.pathname.split("/").pop()||"").replace(/\.html$/,""),c=P[k];if(!c)return;
 function $(s){return document.querySelector(s)}
 function el(t,cl,h){var e=document.createElement(t);if(cl)e.className=cl;if(h!=null)e.innerHTML=h;return e}
 function run(){
  var src=$(c.src);if(!src)return;var ST=c.steps?$(c.steps):null;
  document.body.classList.add("ls");
  var main=el("div","lsMain"),L=el("div","lsL"),R=el("aside","lsR");main.appendChild(L);main.appendChild(R);
  var hd=$("header");hd.parentNode.insertBefore(main,hd.nextSibling);
  // En-tête : titre + boutons
  var head=el("div","lsHead","<small class=\"pfEye\" style=\"display:block;flex-basis:100%;color:#86868b;font-weight:600;font-size:13px;letter-spacing:.01em;margin:0 0 2px\">Pompes Funèbres BURKHARD</small><h1></h1><p></p>");head.querySelector("h1").textContent=c.t;head.querySelector("p").textContent=c.s;L.appendChild(head);
  var bt=el("div","lsBtns");L.appendChild(bt);
  function btn(txt,cls,fn){var b=el("button",cls);b.type="button";b.textContent=txt;b.onclick=fn;bt.appendChild(b);return b}
  btn(c.nw,"p",function(){var n=document.getElementById(c.nid);if(n)n.click();scrollTo({top:0,behavior:"smooth"})});
  btn("📊 Tableau de suivi ↗","",function(){window.open(c.xl,"_blank","noopener")});
  var pr=hd.querySelector(".hbtn.pr")||[].filter.call(hd.querySelectorAll(".hbtn"),function(x){return /vierge/i.test(x.textContent)})[0];
  if(pr)btn("🖨️ Bon vierge","",function(){pr.click()});
  // Carte Défunt (barre de recherche existante)
  var db=$(".dosbar");
  if(db){L.appendChild(el("div","lsCap","Défunt"));L.appendChild(db);
   L.appendChild(el("p","lsHint","Choisi dans la liste : tout ce qui est déjà connu se remplit seul <i>du dossier</i>"))}
  else{var w=0,iv=setInterval(function(){var d=$(".dosbar");if(d||++w>20){clearInterval(iv);if(d){var hint=el("p","lsHint","Choisi dans la liste : tout ce qui est déjà connu se remplit seul <i>du dossier</i>");L.insertBefore(hint,L.children[2]||null);L.insertBefore(d,hint);L.insertBefore(el("div","lsCap","Défunt"),d)}}},250)}
  // Sections du formulaire
  var form=src.tagName==="FORM"?src:null,box=form||src;
  [].forEach.call(box.querySelectorAll(".snav"),function(x){x.remove()});
  var fsets=[].slice.call(box.querySelectorAll("fieldset"));fsets.forEach(function(f){f.hidden=false});
  if(form)L.appendChild(form);else fsets.forEach(function(f){L.appendChild(f)});
  var n=0;fsets.forEach(function(f){var lg=f.querySelector("legend");if(lg){n++;var b=lg.querySelector("b");if(b)b.remove();lg.textContent=n+" · "+lg.textContent.trim()}});
  [].forEach.call(L.querySelectorAll(".g > div"),function(d){if(d.querySelector("textarea")||d.querySelector("ol")||d.querySelector(".pfSteps"))d.classList.add("lsCol")});
  // Panneau droit
  var card=el("div","lsCard");var h3=el("h3");h3.textContent=c.cap;card.appendChild(h3);R.appendChild(card);
  if(c.side){var sd=$(c.side);if(sd){[].slice.call(sd.children).forEach(function(x){card.appendChild(x)});sd.remove()}
   if(c.note){var nt=card.querySelector(".stone");var p=el("p","lsSmall",c.note);if(nt&&nt.nextSibling)card.insertBefore(p,nt.nextSibling);else card.appendChild(p)}}
  if(c.steps){var st=ST;if(st){var row=st.closest(".g > div, .full");card.appendChild(st);var rule=document.getElementById("uRule");if(rule)card.appendChild(rule);
    if(row&&!row.querySelector("input,select,textarea,.picks"))row.remove()}}
  (c.hide||[]).forEach(function(s){var x=$(s);if(x)x.style.display="none"});
  // Bas de page : Annuler + 1 gros bouton
  var g=document.getElementById(c.go);
  if(g){var ft=el("div","lsFoot"),no=el("button","lsNo","Annuler");no.type="button";no.onclick=function(){var nn=document.getElementById(c.nid);if(nn)nn.click()};ft.appendChild(no);
   var mact=g.closest(".mact");
   if(c.goT){var go=el("button","lsGo");go.type="button";go.textContent=c.goT;go.onclick=function(e){e.preventDefault();if(go.disabled)return;g.click()};ft.appendChild(go);
    var sync=function(){var off=!!g.disabled||g.getAttribute("aria-disabled")==="true"||g.classList.contains("off");go.disabled=off};sync();
    new MutationObserver(sync).observe(g,{attributes:true,attributeFilter:["disabled","class","aria-disabled","style"]})}
   else{g.classList.add("lsGo");ft.appendChild(g)}
   /* 15/12 : 🖨️ Imprimer le bon, à côté de l'envoi (pages qui ont un bon : gravure, Keskastel) */
   var pb=c.side?document.getElementById("bPrint"):null;
   if(pb){pb.className="lsPr";if(k==="keskastel")ft.appendChild(pb);else ft.insertBefore(pb,ft.lastChild)}
   L.appendChild(ft);if(mact)L.appendChild(mact)}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(run,0)});else setTimeout(run,0);
})();
