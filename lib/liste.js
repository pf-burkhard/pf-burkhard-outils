/* Style « liste » des outils PF BURKHARD (13/12/2026), d'après les maquettes validées.
   Ce script ne fait que DÉPLACER les éléments existants dans une mise en page façon Réglages :
   aucun identifiant, aucun envoi, aucune écriture Excel n'est modifié. */
(function(){
 var XL="https://pfburkhard-my.sharepoint.com/:x:/r/personal/contact_pf-burkhard_fr/_layouts/15/Doc.aspx?sourcedoc=%7BE64E30DB-386F-4C6A-8D78-AA868457A7C7%7D&file=Suivi_Gravures_Medaillons_Urnes_BURKHARD.xlsx&action=default&mobileredirect=true&activeCell=";
 var P={
  gravure:{t:"Gravure",s:"",nw:"＋ Nouvelle gravure",nid:"hNew",src:"#f",side:".wrap > .side",cap:"✏️ Ce qui sera gravé",
   note:"Modifiable dans « Texte à graver ».<br>📊 Noté tout seul dans le suivi.",go:"bLigne",goT:"Envoyer à JS Gravure",
   xl:XL+"%27%F0%9F%AA%A6%20Gravures%27%21A1"},
  medaillon:{t:"Médaillon",s:"",nw:"＋ Nouveau médaillon",nid:"mNew",src:"#pMed",cap:"🖼️ Où en est le médaillon",
   steps:"#pMed .pfSteps",go:"mGo",goT:"Noter dans le suivi",goC:"Noter",req:[["mPrenom","Prénom"],["mNom","NOM"],["mPar","Rempli par"]],xl:XL+"%27%F0%9F%96%BC%EF%B8%8F%20M%C3%A9daillons%27%21A1"},
  urne:{t:"Urne",s:"",nw:"＋ Nouvelle urne",nid:"uNew",src:"#pUrne",cap:"⚱️ Où en est l'urne",
   steps:"#uSteps",go:"uGo",goT:"Noter dans le suivi",goC:"Noter",req:[["uPrenom","Prénom"],["uNom","NOM"],["uDate","Date"]],xl:XL+"%27%E2%9A%B1%EF%B8%8F%20Urnes%27%21A1"},
  keskastel:{t:"Marbrerie de Keskastel",s:"",nw:"＋ Nouveau bon",nid:"hNew",src:"#f",side:".wrap > .side",cap:"🪨 Le bon",
   go:"bMail",goT:"Envoyer à Keskastel",hide:["#st2"],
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
  var head=el("div","lsHead","<small class=\"pfEye\" style=\"display:block;flex-basis:100%;color:#86868b;font-weight:600;font-size:13px;letter-spacing:.01em;margin:0 0 2px\">Pompes Funèbres BURKHARD</small><h1></h1><p></p>");head.querySelector("h1").textContent=c.t;head.querySelector("p").textContent=c.s||"";   /* 21/12 (l'agence, chasse aux mots) : plus de phrase sous le titre */L.appendChild(head);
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
  // Bas de page (20/12, règle de navigation unique, registre §11) : la barre Annuler · Enregistrer · Envoyer de lib/navigation.js.
  // Le gros bouton d'envoi de la page reste le seul à envoyer : la barre le clique. 🖨️ Imprimer le bon reste sous le formulaire.
  var g=document.getElementById(c.go);
  if(g){var mact=g.closest(".mact");
   var pb=c.side?document.getElementById("bPrint"):null;
   var ft=el("div","lsFoot");if(pb){pb.className="lsPr";ft.appendChild(pb)}else ft.style.display="none";L.appendChild(ft);
   if(mact){g.style.display="none";L.appendChild(mact)}else g.style.display="none";
   var DK="burkhard-brouillon-"+k;
   var manque=function(){var off=!!g.disabled||g.getAttribute("aria-disabled")==="true"||g.classList.contains("off")||g.style.pointerEvents==="none";if(!off)return[];
    var L2=[].slice.call(document.querySelectorAll("#ck li:not(.ok)")).map(function(li){return li.textContent.trim()}).filter(Boolean);
    if(!L2.length&&c.req)L2=c.req.filter(function(r){var x=document.getElementById(r[0]);return x&&!String(x.value||"").trim()}).map(function(r){return r[1]});
    return L2.length?L2:["les cases obligatoires"]};
   var nomP=function(){try{return (window.PFSAISIE&&PFSAISIE.nomActuel())||""}catch(e){return ""}};
   if(window.PFNAV){
    PFNAV.barre({
     simple:true,defunt:function(){return nomP()||PFNAV.defunt().nom},
     jeterTexte:"Ce bon est effacé. Ce qui est déjà envoyé ou noté dans le suivi ne bouge pas.",
     annuler:async function(){try{localStorage.removeItem(DK)}catch(e){}if(window.PFSAISIE)await PFSAISIE.jeter()},
     enregistrer:async function(){if(!nomP()){var nn=document.querySelector(".dosbar input,#prenom,#mPrenom,#uPrenom");if(nn)nn.focus();throw new Error("Tapez d'abord le nom du défunt : le bon est gardé en attendant")}
      if(window.PFSAISIE)await PFSAISIE.maintenant(true);return true},
     envoyer:{texte:c.goT||g.textContent.trim(),court:c.goC||"Envoyer",faire:function(){g.click();return false},manque:manque,
      montrer:function(){if(window.PFESS&&PFESS.aller())return;var li=document.querySelector("#ck li:not(.ok)");if(li)li.scrollIntoView({behavior:"smooth",block:"center"})}}
    });
    /* une fois noté dans le suivi (médaillon, urne) : « C'est fait », puis la page du défunt */
    document.addEventListener("pfb-suivi-ok",function(){var n=nomP()||PFNAV.defunt().nom;
     if(k==="medaillon")PFNAV.fait(PFNAV.profil(n,PFNAV.defunt().id),"Noté dans le suivi.",{texte:"Commander chez DT Céramic ↗",url:"https://dtceramic.fr/commande.asp"});
     else PFNAV.fait(PFNAV.profil(n,PFNAV.defunt().id),n?"Retour à la page "+PFNAV.de(n):"Retour à l'accueil")});
   }else{var ft2=el("div","lsFoot");g.style.display="";g.classList.add("lsGo");ft2.appendChild(g);L.appendChild(ft2)}}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(run,0)});else setTimeout(run,0);
})();
