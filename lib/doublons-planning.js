/* 21/12/2026 (l'agence : « faut faire une alerte doublon, ça c'est bien »).
   Ce matin, c'est l'agence qui a vu le défunt M. X. avec 3 crémations au Planning et un défunt écrit sous 2 prénoms
   (Odile Marie / Claire Marie, même nom, même crémation). L'appli le dit maintenant toute seule, dans le centre de
   notifications de l'accueil (carte « À faire aujourd'hui » sur ordinateur, sous la case du défunt sur téléphone).

   Deux alertes, lues dans la liste SharePoint « Planning » (lignes non annulées) :
     🔁 « 2 crémations pour Paul MODÈLE »   : le même défunt a 2 lignes (ou plus) du même type parmi Crémation, Cérémonie,
                                              Mise en bière, Inhumation (un seul de chaque par défunt). Transferts et urnes : jamais.
     👥 « 2 défunts qui se ressemblent »     : 2 noms différents, le même NOM de famille, le même type, le même jour.
   On ne parle que de ce qui compte encore : au moins une des lignes est d'hier ou plus tard.
   Les noms sont comparés avec LA règle commune (lib/nom-cherche.js, PFNOM.norm) : sans accents ni majuscules, dans n'importe quel ordre.

   « Vérifier » ouvre un petit panneau : chaque ligne avec son jour, son heure, son lieu et qui l'a posée.
     · « Garder celle-ci » (ou « Garder ce nom ») : les AUTRES lignes passent en « Annulé » (elles quittent le Planning et le
       calendrier ; rien n'est effacé, tout se remet depuis la liste) + une ligne au Journal qui dit qui et quand.
     · « Ce n'est pas un doublon » : l'alerte se tait sur ce poste, tant que les mêmes lignes restent les mêmes.
   Jamais rien d'automatique : rien ne change sans un clic et une confirmation. Rien n'est écrit en ?demo.
   ?test : ne regarde que les lignes « SUPPRIMER TEST … » (comme les autres pages).

   PFDBL.analyser(lignes)  → [{k:"meme"|"proche", sig, lignes:[…], titre, detail, noms?}]   (simple calcul, testable)
   PFDBL.monter({box, demo, test, lire:async()=>lignes, jeton:async(scopes)=>token, par}) */
(function(){ if(window.PFDBL) return;
 var SITE="pfburkhard.sharepoint.com:/sites/PFBurkhard:", G="https://graph.microsoft.com/v1.0/sites/"+SITE+"/lists/";
 var UNIQUES={"Crémation":["crémation","crémations","🔥"],"Cérémonie":["cérémonie","cérémonies","⛪"],"Mise en bière":["mise en bière","mises en bière","⚰️"],"Inhumation":["inhumation","inhumations","🪦"]};
 var VIDES={NEE:1,NE:1,EPOUSE:1,EP:1,VEUVE:1,VVE:1,DITE:1,DIT:1,M:1,MR:1,MME:1,MLLE:1,MONSIEUR:1,MADAME:1,MADEMOISELLE:1};
 var OK_CLE="pfb_doublons_ok";
 var JC=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], MC=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
 function nrm(s){ return window.PFNOM?PFNOM.norm(s):String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim(); }
 function sansTest(s){ return String(s||"").replace(/^SUPPRIMER\s+TEST\s+/i,"").replace(/\s+/g," ").trim(); }
 function mots(s){ var w=nrm(sansTest(s)).split(" ").filter(Boolean), u=w.filter(function(x){ return !VIDES[x]; }); return u.length?u:w; }
 var cle=(window.PFNOM&&PFNOM.garde||function(f){ return f; })(function(s){ return mots(s).slice().sort().join(" "); });
 /* le NOM de famille : les mots écrits en MAJUSCULES (« Jean EXEMPLE » → EXEMPLE) ; à défaut, le dernier mot */
 function noms(s){ var x=sansTest(s), w=(window.PFNOM?PFNOM.sansNee(x):x).split(" ").filter(Boolean),
     N=w.filter(function(m){ return m.length>1&&m===m.toUpperCase()&&/\p{L}/u.test(m); });
   if(!N.length&&w.length) N=[w[w.length-1]]; return N.map(nrm).filter(function(x){ return x.length>=3&&!VIDES[x]; }); }
 function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
 function jour(d){ return JC[d.getDay()]+" "+d.getDate()+" "+MC[d.getMonth()]; }
 function heure(d){ return d.getHours()||d.getMinutes()?d.getHours()+" h"+(d.getMinutes()?" "+String(d.getMinutes()).padStart(2,"0"):""):""; }
 function quand(l){ var d=new Date(l.Quand); if(isNaN(d)) return "date ?"; var h=heure(d); return jour(d)+(h?" à "+h:""); }

 /* lignes = [{id, Title, TypeInter, Quand, Lieu, Statut, Source, SaisiPar}] ; test : seulement les lignes « SUPPRIMER TEST » */
 function analyser(L,test){
   var hier=new Date(); hier.setDate(hier.getDate()-1); hier.setHours(0,0,0,0);
   var A=(L||[]).filter(function(l){ var t=String(l.Title||""); return l&&l.Statut!=="Annulé"&&UNIQUES[l.TypeInter]&&(test?/^SUPPRIMER\s+TEST/i.test(t):!/SUPPRIMER/i.test(t))&&cle(t); });
   var vivant=function(g){ return g.some(function(l){ var d=new Date(l.Quand); return isNaN(d)||d>=hier; }); };
   var trie=function(g){ return g.slice().sort(function(a,b){ return (Date.parse(a.Quand)||0)-(Date.parse(b.Quand)||0); }); };
   var out=[], G={};
   /* 🔁 le même défunt, le même type, 2 fois ou plus */
   A.forEach(function(l){ var k=cle(l.Title)+"|"+l.TypeInter; (G[k]=G[k]||[]).push(l); });
   Object.keys(G).forEach(function(k){ var g=trie(G[k]); if(g.length<2||!vivant(g)) return; var u=UNIQUES[g[0].TypeInter];
     out.push({k:"meme",sig:"m:"+g.map(function(l){ return l.id; }).sort().join(","),lignes:g,type:g[0].TypeInter,
       titre:g.length+" "+u[1]+" pour "+sansTest(g[g.length-1].Title),icone:"🔁",
       detail:g.map(quand).join(" · ")}); });
   /* 👥 2 noms différents, même NOM de famille, même type, même jour */
   /* 30/12/2026 (un an de Planning : toutes les lignes comparées deux à deux, un demi-million de dates refaites) : on ne compare plus que les lignes du même type et du même jour, dans le même ordre */
   var vu={}, MJ={}, K=A.map(function(l,i){ var d=new Date(l.Quand), x={i:i,l:l,k:cle(l.Title),j:isNaN(d)?"":d.toDateString()}, g=l.TypeInter+"|"+x.j; if(x.j) (MJ[g]=MJ[g]||[]).push(x); return x; });
   K.forEach(function(x){ if(x.j) MJ[x.l.TypeInter+"|"+x.j].forEach(function(y){ if(y.i<=x.i||x.k===y.k) return; var a=x.l, b=y.l, ka=x.k, kb=y.k;
     var na=noms(a.Title), nb=noms(b.Title); if(!na.some(function(m){ return nb.indexOf(m)>=0; })) return;
     var kk=[ka,kb].sort().join("|")+"|"+x.j;
     if(vu[kk]||!vivant([a,b])) return; vu[kk]=1;
     /* toutes les lignes de ces 2 noms ce jour-là (cérémonie, mise en bière… du même faux défunt) */
     var jourL=function(kx){ return trie(K.filter(function(z){ return z.k===kx&&z.j===x.j; }).map(function(z){ return z.l; })); };
     var la=jourL(ka), lb=jourL(kb), tous=la.concat(lb);
     out.push({k:"proche",sig:"p:"+tous.map(function(l){ return l.id; }).sort().join(","),lignes:tous,type:a.TypeInter,
       noms:[{nom:sansTest(a.Title),lignes:la},{nom:sansTest(b.Title),lignes:lb}],
       titre:"2 défunts qui se ressemblent",icone:"👥",
       detail:sansTest(a.Title)+" · "+sansTest(b.Title)+" · "+UNIQUES[a.TypeInter][0]+" le "+jour(new Date(a.Quand))}); }); });
   return out; }

 function okLus(){ try{ return JSON.parse(localStorage.getItem(OK_CLE)||"{}")||{}; }catch(e){ return {}; } }
 function okPoser(sig){ var o=okLus(); o[sig]=new Date().toISOString(); try{ localStorage.setItem(OK_CLE,JSON.stringify(o)); }catch(e){} }

 var CSS=".dblP{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}"
  +".dblP>div{background:#fff;border-radius:24px;max-width:640px;width:100%;max-height:90vh;overflow:auto;padding:26px 28px;box-shadow:0 20px 60px rgba(0,0,0,.25);font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif;color:#1d1d1f}"
  +".dblP h3{margin:0 0 4px;font-size:24px}.dblP p{margin:0 0 16px;color:#6e6e73;font-size:15px}"
  +".dblP h4{margin:18px 0 6px;font-size:17px}"
  +".dblL{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #eef0f3}.dblL:first-of-type{border-top:0}"
  +".dblL div{flex:1;min-width:0}.dblL b{display:block;font-size:17px}.dblL span{display:block;color:#6e6e73;font-size:14px}"
  +".dblP button{font:inherit;cursor:pointer;border:0;border-radius:12px;font-weight:700;font-size:15px;padding:10px 14px;white-space:nowrap}"
  +".dblP .g{background:#0071e3!important;color:#fff!important}.dblP .g:disabled{opacity:.5}"
  +".dblP .bas{display:flex;gap:10px;justify-content:space-between;align-items:center;margin-top:18px;flex-wrap:wrap}"
  +".dblP .bas button,.dblP .bas a{background:none;color:#0071e3;padding:8px 0;font-weight:600;font-size:15px;text-decoration:none}"
  +".dblP .msg{margin-top:12px;font-weight:600}";
 function css(){ if(document.getElementById("dblCss")) return; var s=document.createElement("style"); s.id="dblCss"; s.textContent=CSS; document.head.appendChild(s); }

 function monter(o){ var box=o.box; if(!box) return; css(); var ALL=[], LISTE=[];
   function suite(){ return o.demo?"?demo=1":o.test?"?test="+encodeURIComponent(o.test):""; }
   function dessiner(){ var ok=okLus(); LISTE=analyser(ALL,!!o.test).filter(function(x){ return !ok[x.sig]; });
     box.innerHTML=LISTE.map(function(x,i){ return '<div data-dbl="'+i+'" data-cle="'+esc(x.sig)+'"><i>'+x.icone+'</i><div><b>'+esc(x.titre)+'</b><span>'+esc(x.detail)+'</span></div>'
       +'<div class="ac"><a class="pr" href="#" data-v="'+i+'">Vérifier</a></div></div>'; }).join(""); }
   function ligneHtml(l,bouton){ var u=UNIQUES[l.TypeInter]||["","",""], par=l.SaisiPar?"posée par "+l.SaisiPar:(l.Source?"depuis "+l.Source:"");
     return '<div class="dblL"><i style="font-style:normal;font-size:22px">'+u[2]+'</i><div><b>'+esc(quand(l))+'</b><span>'+esc([l.TypeInter,l.Lieu,par,l.Statut==="Fait"?"✓ fait":""].filter(Boolean).join(" · "))+'</span></div>'+(bouton||"")+'</div>'; }
   function ouvrir(x){ var p=document.createElement("div"); p.className="dblP"; var c='<div role="dialog" aria-modal="true"><h3>'+esc(x.icone+" "+x.titre)+'</h3>';
     if(x.k==="meme"){ c+='<p>Gardez la bonne ligne : les autres passent en « Annulé ». Elles quittent le Planning, rien n\'est effacé.</p>';
       c+=x.lignes.map(function(l){ return ligneHtml(l,'<button class="g" data-g="'+esc(l.id)+'">Garder celle-ci</button>'); }).join(""); }
     else { c+='<p>Même NOM, même '+esc(UNIQUES[x.type][0])+', même jour. Si c\'est la même personne, gardez le bon nom : les lignes de l\'autre passent en « Annulé ».</p>';
       c+=x.noms.map(function(n,i){ return '<h4>'+esc(n.nom)+'</h4>'+n.lignes.map(function(l){ return ligneHtml(l,""); }).join("")
         +'<div style="text-align:right;margin-top:6px"><button class="g" data-n="'+i+'">Garder '+esc(n.nom)+'</button></div>'; }).join(""); }
     c+='<div class="msg" id="dblMsg"></div><div class="bas"><button data-ok>Ce n\'est pas un doublon</button><a href="planning/'+suite()+'">Ouvrir le Planning ›</a><button data-x>Fermer</button></div></div>';
     p.innerHTML=c; document.body.appendChild(p);
     var fermer=function(){ p.remove(); };
     p.addEventListener("click",async function(e){
       if(e.target===p||e.target.closest("[data-x]")){ fermer(); return; }
       var bo=e.target.closest("[data-ok]"); if(bo){ if(!confirm("Ce ne sont pas des doublons ?\n\nL'alerte ne reviendra plus, pour toute l'équipe.")) return;
         /* 23/12 : rangé avec « Plus tard » (lib/plus-tard.js), donc vu par tous les postes ; avant : ce poste seulement */
         bo.disabled=true; try{ if(window.PFPLUS) await PFPLUS.pourTous(box.id+"|"+x.sig,PFPLUS.TOUJOURS); okPoser(x.sig); fermer(); dessiner(); }
         catch(err){ console.warn("doublon",err); bo.disabled=false; p.querySelector("#dblMsg").textContent="⚠️ Pas enregistré : "+(window.PFLU?PFLU.dire(err):"réessayez")+"."; } return; }
       var bg=e.target.closest("[data-g]"), bn=e.target.closest("[data-n]"); if(!bg&&!bn) return;
       var garder, retirer, nomG;
       if(bg){ garder=x.lignes.filter(function(l){ return String(l.id)===bg.dataset.g; }); retirer=x.lignes.filter(function(l){ return String(l.id)!==bg.dataset.g; }); nomG=sansTest(garder[0].Title); }
       else { var n=x.noms[+bn.dataset.n], autre=x.noms[1-(+bn.dataset.n)]; garder=n.lignes; retirer=autre.lignes; nomG=n.nom; }
       var txt=retirer.map(function(l){ return "· "+sansTest(l.Title)+" — "+l.TypeInter+" "+quand(l); }).join("\n");
       if(!confirm("Garder « "+nomG+" » ?\n\nCes lignes passent en « Annulé » (rien n'est effacé) :\n"+txt)) return;
       p.querySelectorAll("button").forEach(function(b){ b.disabled=true; }); var M=p.querySelector("#dblMsg");
       try{ await annuler(retirer,nomG,x); M.textContent=o.demo?"👀 Exemple : rien n'est enregistré.":"✅ Un seul reste au Planning : "+nomG+".";
         ALL=ALL.map(function(l){ return retirer.indexOf(l)>=0?Object.assign({},l,{Statut:"Annulé"}):l; }); dessiner();
         if(x.k!=="proche"||o.demo) setTimeout(fermer,1600);
         else { p.querySelectorAll("[data-x]").forEach(function(b){ b.disabled=false; }); var faux=retirer[0]&&sansTest(retirer[0].Title);
           M.innerHTML='✅ Fait. Son dossier existe encore ? <a href="dossier.html'+suite()+'#defunt='+encodeURIComponent(faux)+'">Ouvrir « '+esc(faux)+' » pour le supprimer ›</a>'; }
       }catch(err){ console.error(err); M.textContent="⚠️ Pas enregistré : "+(window.PFLU?PFLU.dire(err):String(err.message||err).slice(0,120))+". Rien n'a changé ; réessayez depuis le Planning.";
         p.querySelectorAll("button").forEach(function(b){ b.disabled=false; }); } }); }
   async function annuler(L,nomG,x){ if(o.demo) return;
     var t=await o.jeton(["Sites.ReadWrite.All"]);
     for(var i=0;i<L.length;i++){ var r=await fetch(G+"Planning/items/"+encodeURIComponent(L[i].id)+"/fields",{method:"PATCH",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({Statut:"Annulé"})});
       if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,100)); }
     try{ await fetch(G+"Journal%20dossiers/items",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},
       body:JSON.stringify({fields:{Title:(o.test?"SUPPRIMER TEST ":"")+nomG,DossierID:0,Etape:"N0",Libelle:"Doublon retiré du Planning",
         Motif:(x.k==="meme"?x.titre:"2 défunts qui se ressemblent")+" · lignes annulées n° "+L.map(function(l){ return l.id; }).join(", "),
         Etat:"Info",Par:(o.par&&o.par())||"Accueil",Quand:new Date().toISOString(),Origine:"Appli"}})}); }catch(e){} }
   box.addEventListener("click",function(e){ var a=e.target.closest("[data-v]"); if(!a) return; e.preventDefault(); var x=LISTE[+a.dataset.v]; if(x) ouvrir(x); });
   async function charger(){ try{ ALL=await o.lire(); dessiner(); if(window.PFLU) PFLU.ok(box.id); }catch(e){ console.warn("doublons",e); if(window.PFLU) PFLU.ko(box.id); } }
   charger(); return {charger:charger}; }

 window.PFDBL={analyser:analyser,monter:monter,cle:cle,noms:noms};
})();
