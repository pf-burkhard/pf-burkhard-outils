/* 21/12/2026 (l'agence, mission « Un seul circuit », carte « OK, avec les 3 choix ⭐ ») : la boucle entre les 2 agences.
   le responsable de Forbach (Forbach) remplit l'Info de dossier et clique « Envoyer » : c'est « Transmis à Behren ». Pas de mail, pas d'appel.
   - Chez les autres (Behren) : UNE ligne par dossier dans « À faire aujourd'hui » (règle l'agence 12 h 31 : un récap par dossier,
     jamais une ligne par action) : « 🧰 Nouveau dossier : Jeanne EXEMPLE », ce qu'il manque (2 au plus), 🖨️ Fiches, ✋ Je m'en occupe.
   - « ✋ Je m'en occupe » = UNE ligne au « Journal dossiers » (Etape PRISE, Motif pour=… ; info=… ; mod=…) : la ligne disparaît
     pour TOUT Behren (pas seulement ce poste), et le dossier garde qui l'a pris et quand (visible en appuyant, dans « Ce qui a été fait »).
   - Chez celui qui a transmis : « 👍 Alix EXEMPLE s'occupe de Jeanne EXEMPLE » pendant 24 h, sans bouton (22/12 : à savoir, rien à valider).
   - Une Info de dossier corrigée après la prise en charge revient (mod plus récent) : elle a changé, quelqu'un doit la relire.
   Rien n'est envoyé hors de l'agence. ?demo : exemples inventés, rien n'est écrit. ?test : seulement les « SUPPRIMER TEST ». */
(function(){
 "use strict";
 if(window.PFTRANSMIS) return;
 var J="https://graph.microsoft.com/v1.0/sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/"+encodeURIComponent("Journal dossiers")+"/items";
 var S=function(v){ return String(v==null?"":v).trim(); };
 var nom=function(k){ return PFEQUIPE.nom(k)||"Quelqu'un"; };
 /* l'agence de celui qui transmet : le responsable de Forbach est à Forbach, l'équipe à Behren */
 /* 21/12 15 h 39 (l'agence, carte « Toujours vers Behren ») : on transmet seulement de Forbach ou par l'agence, vers Behren */
 var TRANSMET={indexOf:function(k){ return PFEQUIPE.est(k,"forbach","appli")?0:-1; }};
 function versOu(){ return "Behren"; }

 /* ce qu'il manque dans une Info de dossier (champs SharePoint InfoDossier), les 2 plus utiles d'abord */
 function manque(f){ var M=[], aconf=/À confirmer : (.+)/.exec(S(f.Notes))||[];
  if(!S(f.Repos)) M.push("où repose le défunt");
  if(!S(f.MEBDate)||!S(f.MEBHeure)) M.push(/mise en bi/i.test(aconf[1]||"")?"heure de mise en bière à confirmer":"jour et heure de la mise en bière");
  if(/^oui$/i.test(S(f.Ceremonie))&&(!S(f.CeremonieLe)||!S(f.CeremonieA))) M.push(/c[ée]r[ée]monie/i.test(aconf[1]||"")?"heure de cérémonie à confirmer":"jour et heure de la cérémonie");
  if(!S(f.Obseques)) M.push("crémation ou inhumation");
  else if(/cr[ée]mation/i.test(f.Obseques)&&(!S(f.CremaLe)||!S(f.CremaA))) M.push("jour et heure de la crémation");
  else if(/inhumation/i.test(f.Obseques)&&!S(f.Cimetiere)) M.push("cimetière");
  if(!S(f.FamilleTel)) M.push("téléphone de la famille");
  return M; }

 /* les prises en charge des 5 derniers jours : {cle défunt → [{par, quand, pour, info, mod}]} */
 async function prises(t,test){ var u=J+"?$expand=fields($select=Title,Etape,Par,Quand,Motif)&$top=999", L=[], lim=Date.now()-5*864e5, n=0;
  while(u&&n++<30){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t}}); if(!r.ok) break; var j=await r.json();
   (j.value||[]).forEach(function(it){ var f=it.fields||{}; if(f.Etape!=="PRISE"||Date.parse(f.Quand||it.createdDateTime)<lim) return;
    var tn=S(f.Title); if(test?!/SUPPRIMER/i.test(tn):/SUPPRIMER/i.test(tn)) return;
    var m={}; S(f.Motif).split(";").forEach(function(x){ var p=x.indexOf("="); if(p>0) m[x.slice(0,p).trim()]=x.slice(p+1).trim(); });
    L.push({id:it.id,nom:tn,par:S(f.Par),quand:f.Quand||it.createdDateTime,pour:m.pour||"",info:m.info||"",mod:m.mod||""}); });
   u=j["@odata.nextLink"]; }
  return L; }
 /* une Info de dossier (id, lastModified) déjà prise en charge ? */
 function prise(P,id,mod){ for(var i=0;i<P.length;i++) if(P[i].info===String(id)&&Date.parse(P[i].mod)>=Date.parse(mod)-1000) return P[i]; return null; }

 /* la ligne « Nouveau dossier » (HTML, même forme que les autres lignes de « À faire aujourd'hui ») */
 function ligne(it,o){ o=o||{}; var f=it.f, esc=o.esc, n=S(f.Title), M=manque(f), d=new Date(it.mod);
  var quand=isNaN(d)?"":(new Date().toDateString()===d.toDateString()?"aujourd'hui":"le "+d.getDate()+"/"+(d.getMonth()+1))+" à "+d.getHours()+" h "+String(d.getMinutes()).padStart(2,"0");
  var vu=n.replace(/^SUPPRIMER TEST\s+/i,"");
  var sous=M.length?"Il manque : "+M.slice(0,2).join(", ")+(M.length>2?" (+"+(M.length-2)+")":""):"✓ Tout est là : les fiches sont prêtes";
  /* 2 boutons seulement (règle l'agence 12 h 31) : ✋ Je m'en occupe (le geste attendu) et 🖨️ Fiches ; le nom ouvre sa page (pour compléter) */
  return '<div data-id="'+esc(it.id)+'" data-tr="1"><i>🧰</i><div><b>Nouveau dossier : <a class="trN" href="'+esc(o.page(vu))+'">'+esc(vu)+'</a></b><span>'+esc(sous)+'</span>'
   +'<small class="trQ">Transmis par '+esc(nom(f.EnvoyePar))+' '+esc(quand)+'</small></div>'
   +'<div class="ac"><button class="trP" data-prendre="'+esc(it.id)+'" data-mod="'+esc(it.mod)+'" data-pour="'+esc(f.EnvoyePar)+'" data-nom="'+esc(n)+'" data-dos="'+esc(f.DossierID||0)+'">✋ Je m\'en occupe</button>'
   +'<a href="'+esc(o.fiches(vu))+'">🖨️ Fiches</a></div></div>'; }
 /* chez celui qui a transmis : « 👍 Alix EXEMPLE s'occupe de Jeanne EXEMPLE » */
 function retour(p,o){ var esc=o.esc, vu=p.nom.replace(/^SUPPRIMER TEST\s+/i,""), d=new Date(p.quand);
  var h=isNaN(d)?"":" · "+(new Date().toDateString()===d.toDateString()?"":d.getDate()+"/"+(d.getMonth()+1)+" ")+d.getHours()+" h "+String(d.getMinutes()).padStart(2,"0");
  return '<div data-id="r-'+esc(p.id)+'" data-info><i>👍</i><div><b>'+esc(nom(p.par))+' s\'occupe de '+esc(vu)+'</b><span>Pris en charge à '+esc(versOu(p.pour))+esc(h)+'</span></div></div>'; }

 /* « ✋ Je m'en occupe » : la ligne au Journal (jeton Sites.ReadWrite.All demandé en silence) */
 async function prendre(b,o){ var moi=o.moi||"";
  var x={nom:b.getAttribute("data-nom"),dossierId:+b.getAttribute("data-dos")||0,etape:"PRISE",etat:"Fait",
   libelle:"Pris en charge par "+nom(moi),motif:"pour="+b.getAttribute("data-pour")+";info="+b.getAttribute("data-prendre")+";mod="+b.getAttribute("data-mod")};
  if(o.demo) return true;
  if(window.PFJOURNAL){ var res=await PFJOURNAL.noter(x,{jeton:o.jeton});
   /* 21/12 (audit, lot béton) : gardée sur ce poste = l'autre agence ne le voit PAS encore : on le dit, on ne dit pas « C'est noté » */
   if(res&&res.attente){ var er=new Error("gardé sur cet ordinateur"); er.attente=true; throw er; } return true; }
  var t=await o.jeton(["Sites.ReadWrite.All"]); var r=await fetch(J,{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},
   body:JSON.stringify({fields:{Title:x.nom,DossierID:x.dossierId,Etape:x.etape,Etat:x.etat,Libelle:x.libelle,Motif:x.motif,Par:moi,Quand:new Date().toISOString(),Origine:"Appli"}})});
  if(!r.ok) throw new Error("Journal "+r.status); return true; }

 window.PFTRANSMIS={TRANSMET:TRANSMET,manque:manque,prises:prises,prise:prise,ligne:ligne,retour:retour,prendre:prendre,versOu:versOu,nom:nom};
})();
