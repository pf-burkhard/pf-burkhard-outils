/* 24/12/2026 — La remise en banque, chèques et espèces (l'agence : « les fameux trucs d'encaissement, pour les remises de chèques »).
   Se charge après lib/encaissements.js et travaille sur les mêmes lignes de la liste « Encaissements » : aucune liste ni colonne en plus.
   Une remise = une agence, un passage à la banque, un numéro (« B-2026-04 » pour Behren, « F-2026-04 » pour Forbach) :
     à déposer (« [À déposer] ») → preparer() : NumRemise + RemisePreteLe → deposer() : DeposeLe + Statut « Déposé »
     → noterAva() : « [Noté dans AVA le …] » sur chaque ligne → terminée.
   29/12/2026 (l'agence : une seule personne passe prendre les remises des deux agences ; « qu'on sache tout ce qu'on lui a donné, avec les noms ») :
     confier() écrit « [Confié le … · Nom] » entre la préparation et le dépôt ; ce qui n'est pas parti à la banque passe dans une nouvelle remise,
     toujours chez elle (deposer(), restent) ; lieux() dit où est chaque somme : à l'agence, chez elle, à la banque. Elle n'a rien à faire dans l'appli.
   Chaque étape se défait : defaire() remet tout « à déposer », annulerDepot() revient à « préparée ».
   Rien n'est supprimé, aucun mail ne part, rien n'est écrit dans AVA ni envoyé à la banque.
   Pour ne pas déposer deux fois : la liste est relue avant CHAQUE geste ; si l'autre poste a déjà pris un chèque ou déposé, rien n'est fait.
   preparer() écrit avec la version lue (If-Match), puis relit : deux postes qui préparent ensemble sont séparés, une colonne absente est vue.
   Un numéro ne ressert jamais : defaire() laisse « [Défaite B-2026-04 le …] » dans Note. Les espèces se comptent billet par billet, toujours.
   Une panne au milieu de preparer() remet les lignes déjà écrites comme avant. deposer() et noterAva() se relancent : ce qui est fait est sauté. */
(function(){
 if(window.PFREMISE||!window.PFENC) return;
 var E=PFENC, O=E.outils, S=O.S, COUPURES=[200,100,50,20,10,5,2,1,0.5,0.2,0.1,0.05,0.02,0.01], CENT=function(n){ return Math.round((+n||0)*100); };
 var somme=function(l){ return l.reduce(function(s,k){ return s+CENT(k.e.montant); },0)/100; };
 var panne=function(e){ return window.PFLU?PFLU.dire(e,1):"Microsoft ne répond pas"; };
 function lignes(L){ var r=[]; (L||[]).forEach(function(x){ x.enc.forEach(function(e){ if(!e.annule) r.push({x:x,e:e,agence:e.agence||x.agence||""}); }); }); return r; }
 var parDate=function(a,b){ return a.e.date<b.e.date?-1:a.e.date>b.e.date?1:0; };
 /* ce qui attend une remise ; sans agence notée, la ligne se voit dans les deux */
 function plateau(L,agence){ return lignes(L).filter(function(k){ return E.aDeposer(k.e)&&(!agence||!k.agence||k.agence===agence); }).sort(parDate); }
 function resume(l){ var c=l.filter(function(k){ return k.e.mode==="Chèque"; }), s=l.filter(function(k){ return k.e.mode==="Espèces"; });
  return {cheques:c,especes:s,totC:somme(c),totE:somme(s),total:somme(l),n:l.length}; }
 /* « 3 chèques et des espèces » */
 function mots(r){ var n=r.cheques.length; return [n?n+" chèque"+(n>1?"s":""):"",r.especes.length?"espèces":""].filter(Boolean).join(" et "); }
 function remises(L){ var m={}; lignes(L).forEach(function(k){ if(k.e.numRemise) (m[k.e.numRemise]=m[k.e.numRemise]||[]).push(k); });
  return Object.keys(m).map(function(n){ return fiche(n,m[n]); }).sort(function(a,b){ return a.prete<b.prete?1:a.prete>b.prete?-1:a.num<b.num?1:-1; }); }
 function fiche(num,l){ l.sort(parDate); var r=resume(l), dep=l.filter(function(k){ return k.e.deposeLe; }), av=l.filter(function(k){ return k.e.ava||k.e.etat==="rejete"; });
  r.num=num; r.lignes=l; r.agence=/^F-/.test(num)?"Forbach":/^B-/.test(num)?"Behren":l[0].agence; r.prete=l[0].e.prete||""; r.deposeLe=dep.length?dep[0].e.deposeLe:"";
  r.nDep=dep.length; r.nAva=av.length; r.etat=dep.length<l.length?"prete":av.length<l.length?"ava":"finie"; r.billets=null; r.confie=l.every(function(k){ return k.e.confie; })?l[0].e.confie:null;
  l.forEach(function(k){ if(k.e.billets) r.billets=k.e.billets; }); return r; }
 function remise(L,num){ return remises(L).filter(function(r){ return r.num===num; })[0]||null; }
 function numero(L,agence){ var a=(agence==="Forbach"?"F-":"B-")+new Date().getFullYear()+"-", n=0;
  (L||[]).forEach(function(x){ x.enc.forEach(function(e){ if(String(e.numRemise||"").indexOf(a)===0) n=Math.max(n,parseInt(e.numRemise.slice(a.length),10)||0);
   String(e.note||"").replace(/\[Défaite ([BF]-\d{4}-)(\d+)/g,function(z,b,c){ if(b===a) n=Math.max(n,+c); return z; }); }); });
  return a+("0"+(n+1)).slice(n<99?-2:-3); }
 function totalBillets(b){ return Object.keys(b||{}).reduce(function(s,k){ return s+CENT(k)*(+b[k]||0); },0)/100; }
 /* ce qui gêne à la banque : dit en orange, jamais bloquant */
 function manque(k){ var e=k.e, r=[]; if(e.mode!=="Chèque") return ""; if(!e.num) r.push("n° du chèque"); if(!e.banque) r.push("banque"); if(!e.payeur) r.push("signé par");
  var j=Math.round((new Date(E.jIso(0)+"T12:00:00")-new Date(e.date+"T12:00:00"))/864e5);
  return j>373?"Reçu il y a plus d'un an : la banque va sûrement le refuser":r.length?"Il manque : "+r.join(", "):""; }
 var champsBillets=function(b){ return "[Billets "+Object.keys(b).filter(function(k){ return +b[k]; }).sort(function(a,c){ return c-a; }).map(function(k){ return k+"x"+b[k]; }).join(" ")+"]"; };
 var sansConfie=function(n){ return String(n||"").replace(/\s*\[Confié le [^\]]*\]/g,"").trim(); };
 var sansBillets=function(n){ return String(n||"").replace(/\s*\[Billets [^\]]*\]/g,"").trim(); };

 /* ids : les lignes cochées ; billets : {50:4,…} ou null (pas compté). Rend {ok,msg,num,L} : L = la liste relue. */
 async function relue(L){ if(!S.live) return {L:L}; try{ return {L:await O.relire()}; }catch(e){ return {msg:"⚠️ La liste n'a pas pu être relue : "+panne(e)+". Rien n'a changé, recommencez."}; } }
 /* les colonnes sans lesquelles une remise se perdrait en silence */
 function trou(){ if(!S.live||!S.cols) return ""; return ["NumRemise","RemisePreteLe","DeposeLe","Note"].filter(function(k){ return !O.col(k); }).concat(["Dans remise","Déposé","Reçu"].filter(function(v){ return !O.choixOk("Statut",v); })).join(", "); }
 async function preparer(L,ids,agence,billets){
  if(!ids.length) return {ok:false,msg:"Cochez au moins une ligne."};
  var t=trou(); if(t) return {ok:false,msg:"⚠️ La liste « Encaissements » n'est pas prête : il manque "+t+". Rien n'a été préparé."};
  var z=await relue(L); if(z.msg) return {ok:false,msg:z.msg}; L=z.L;
  var l=plateau(L,agence).filter(function(k){ return ids.indexOf(k.e.id)>=0; });
  if(l.length!==ids.length) return {ok:false,L:L,msg:"La liste a changé pendant ce temps (sûrement sur un autre poste). Rien n'a été préparé : vérifiez les lignes puis recommencez."};
  var r=resume(l), nb=billets&&totalBillets(billets)>0;
  if(r.especes.length&&!nb) return {ok:false,L:L,msg:"Comptez d'abord les billets."};
  if(nb&&CENT(totalBillets(billets))!==CENT(r.totE)) return {ok:false,L:L,msg:"Les billets comptés ne tombent pas juste."};
  var num=numero(L,agence), j=E.jIso(0), faites=[], premiere=r.especes[0];
  var retour=async function(){ var reste=0; for(var k=0;k<faites.length;k++){ try{ await O.patcher(faites[k].e.sp,{Statut:faites[k].st||"Dans remise",Note:faites[k].note},["NumRemise","RemisePreteLe"].concat(faites[k].note?[]:["Note"])); }catch(z){ reste++; } }
   return reste?". "+reste+" ligne"+(reste>1?"s sont restées":" est restée")+" dans la remise "+num+" : ouvrez-la et défaites-la.":". Rien n'a changé, recommencez."; };
  for(var i=0;i<l.length;i++){ var e=l[i].e, note=sansBillets(e.note); if(nb&&l[i]===premiere) note=O.noteAjout(note,champsBillets(billets));
   if(S.live){ try{ await O.patcher(e.sp,{NumRemise:num,RemisePreteLe:O.isoJ(j),Statut:"Dans remise",Note:note,Agence:e.agence?undefined:agence},[],e.tag); faites.push({e:e,note:e.note,st:e.st}); }
    catch(err){ var dit=await retour(); return {ok:false,L:await O.relire().catch(function(){ return L; }),msg:"⚠️ Remise pas préparée : "+(err.status===412?"une ligne vient de changer sur un autre poste":panne(err))+dit}; } }
   e._note=note; }
  if(S.live){ var v=await relue(L), w=v.L&&remise(v.L,num);   // relu : tout y est, et rien d'un autre poste
   if(v.L&&(!w||w.n!==l.length)){ var suite=await retour(); return {ok:false,L:await O.relire().catch(function(){ return v.L; }),msg:"⚠️ Remise pas préparée : "+(w&&w.n>l.length?"un autre poste en préparait une au même moment":"la liste ne l'a pas gardée en entier")+suite}; }
   if(v.L) return {ok:true,num:num,L:v.L,msg:""}; }
  l.forEach(function(k){ var e=k.e; e.note=e._note; delete e._note; e.numRemise=num; e.prete=j; e.deposeLe=""; e.st="Dans remise"; e.billets=nb&&k===premiere?billets:null; });
  E.garder(); return {ok:true,num:num,L:L,msg:""}; }

 /* une même écriture sur chaque ligne ; une panne s'arrête là et le dit : on touche à nouveau, seul le reste est refait */
 async function chacune(L,l,fn,quoi){ var n=0; for(var i=0;i<l.length;i++){ try{ await fn(l[i]); n++; }catch(e){ E.garder(); return {ok:false,L:L,msg:"⚠️ "+n+" sur "+l.length+" "+quoi+" : "+panne(e)+". Touchez à nouveau : seul le reste sera fait."}; } }
  E.garder(); return {ok:true,L:L,msg:""}; }
 var jour=function(iso){ return iso.split("-").reverse().join("/"); };
 /* chaque geste relit d'abord la liste : l'autre poste a pu défaire ou déposer entre-temps */
 var PLUS="Cette remise a été défaite sur un autre poste : rien n'a été noté.";
 async function confier(L,num){ var z=await relue(L); if(z.msg) return {ok:false,msg:z.msg}; L=z.L; var r=remise(L,num), j=E.jIso(0), a=E.banquier(); if(!r) return {ok:false,L:L,msg:PLUS};
  if(r.nDep) return {ok:false,L:L,msg:"Déjà notée à la banque, sur un autre poste."}; if(r.confie) return {ok:true,L:L,msg:""};
  return chacune(L,r.lignes.filter(function(k){ return !k.e.confie; }),async function(k){ var n=O.noteAjout(k.e.note,"[Confié le "+jour(j)+(a?" · "+a:"")+"]"); if(S.live) await O.patcher(k.e.sp,{Note:n},[],k.e.tag); k.e.note=n; k.e.confie={le:j,a:a}; },"confiés"); }
 async function reprendre(L,num){ var z=await relue(L); if(z.msg) return {ok:false,msg:z.msg}; L=z.L; var r=remise(L,num); if(!r) return {ok:false,L:L,msg:PLUS};
  if(r.nDep) return {ok:false,L:L,msg:"Déjà notée à la banque : annulez d'abord le dépôt."};
  return chacune(L,r.lignes.filter(function(k){ return k.e.confie; }),async function(k){ var n=sansConfie(k.e.note); if(S.live) await O.patcher(k.e.sp,{Note:n},n?[]:["Note"],k.e.tag); k.e.note=n; k.e.confie=null; },"repris"); }
 /* ce qui n'est pas parti à la banque : une nouvelle remise, chez la même personne. Tout ou rien : une panne remet l'ancien numéro. */
 async function separer(L,r,ids){ var l=r.lignes.filter(function(k){ return ids.indexOf(k.e.id)>=0; }), es=l.filter(function(k){ return k.e.mode==="Espèces"; }).length, n2=numero(L,r.agence), faites=[];
  if(!l.length) return ""; if(l.length!==ids.length||l.length===r.n) return "Cochez au moins ce qui est à la banque."; if(es&&es!==r.especes.length) return "Les espèces partent ensemble.";
  for(var i=0;i<l.length;i++){ try{ if(S.live) await O.patcher(l[i].e.sp,{NumRemise:n2},[],l[i].e.tag); faites.push(l[i]); }
   catch(e){ var q=0; for(var j=0;j<faites.length;j++){ try{ await O.patcher(faites[j].e.sp,{NumRemise:r.num}); faites[j].e.numRemise=r.num; }catch(z){ q++; } } return "⚠️ Rien n'a été noté à la banque : "+panne(e)+(q?". "+q+" ligne"+(q>1?"s sont":" est")+" dans la remise "+n2+".":". Recommencez."); }
   l[i].e.numRemise=n2; }
  E.garder(); return ""; }
 async function deposer(L,num,iso,restent){ var z=await relue(L); if(z.msg) return {ok:false,msg:z.msg}; L=z.L; var r=remise(L,num); if(!r) return {ok:false,L:L,msg:PLUS};
  if(r.nDep===r.n) return {ok:false,L:L,msg:"Déjà notée à la banque le "+jour(r.deposeLe)+", sur un autre poste."};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||"")||iso>E.jIso(0)||iso<(r.prete||"")) return {ok:false,L:L,msg:"Vérifiez la date du dépôt."};
  if(restent&&restent.length){ var sp=await separer(L,r,restent); if(sp) return {ok:false,L:L,msg:sp}; r=remise(L,num); }
  return chacune(L,r.lignes.filter(function(k){ return !k.e.deposeLe; }),async function(k){
   if(S.live) await O.patcher(k.e.sp,{DeposeLe:O.isoJ(iso),Statut:"Déposé"}); k.e.deposeLe=iso; k.e.st="Déposé";
   if(S.live) await O.journal(k.x,O.quoi(k.e)+" de "+E.eur(k.e.montant)+" ("+E.motMode(k.e.mode)+") déposé à la banque le "+jour(iso)+" · remise "+num,"Fait"); },"notés à la banque"); }
 async function annulerDepot(L,num){ var z=await relue(L); if(z.msg) return {ok:false,msg:z.msg}; L=z.L; var r=remise(L,num); if(!r) return {ok:false,L:L,msg:PLUS};
  if(r.nAva) return {ok:false,L:L,msg:"Déjà notée dans AVA : corrigez d'abord dans AVA."};
  return chacune(L,r.lignes.filter(function(k){ return k.e.deposeLe; }),async function(k){ if(S.live){ await O.patcher(k.e.sp,{Statut:"Dans remise"},["DeposeLe"]);
    await O.journal(k.x,O.quoi(k.e)+" de "+E.eur(k.e.montant)+" : dépôt à la banque annulé (remise "+num+")","Info"); } k.e.deposeLe=""; k.e.st="Dans remise"; },"remis"); }
 /* id : une seule ligne ; sans id, tout ce qui reste */
 async function noterAva(L,num,id){ var z=await relue(L); if(z.msg) return {ok:false,msg:z.msg}; L=z.L; var r=remise(L,num); if(!r) return {ok:false,L:L,msg:PLUS};
  if(r.nDep<r.n) return {ok:false,L:L,msg:"Le dépôt a été annulé sur un autre poste : rien n'a été noté."}; var l=r.lignes.filter(function(k){ return !k.e.ava&&k.e.etat!=="rejete"&&(!id||k.e.id===id); });
  return chacune(L,l,async function(k){ var z=await E.noteAva(k.x,k.e.id); if(!z.ok) throw new Error(z.msg.replace(/^⚠️ Pas enregistré : /,"")); },"notés"); }
 /* la remise n'est pas partie : tout redevient « à déposer » */
 async function defaire(L,num){ var z=await relue(L); if(z.msg) return {ok:false,msg:z.msg}; L=z.L; var r=remise(L,num); if(!r) return {ok:false,L:L,msg:"Déjà défaite sur un autre poste."};
  if(r.nDep) return {ok:false,L:L,msg:"Déjà déposée : annulez d'abord le dépôt."};
  return chacune(L,r.lignes,async function(k){ var e=k.e, n=sansConfie(sansBillets(e.note)); if(!/\[À déposer\]/.test(n)&&S.live) n=O.noteAjout(n,O.A_DEPOSER);
   n=O.noteAjout(n,"[Défaite "+num+" le "+O.auj()+(O.quiEst()?" · "+O.quiEst():"")+"]");
   if(S.live) await O.patcher(e.sp,{Statut:e.type==="Paiement"?"Reçu":"Dans remise",Note:n},["NumRemise","RemisePreteLe"]);
   e.note=n; e.numRemise=""; e.prete=""; e.billets=null; e.confie=null; e.deposer=true; },"remises « à déposer »"); }

 /* où est chaque somme : {Behren, Forbach, chez, banque (ce mois-ci), autre (sans agence)} → la liste des lignes */
 function lieux(L){ var o={Behren:[],Forbach:[],chez:[],banque:[],autre:[]}, m=E.jIso(0).slice(0,7);
  lignes(L).sort(parDate).forEach(function(k){ var e=k.e; if(!/^(Chèque|Espèces)$/.test(e.mode)||(e.type!=="Acompte"&&!e.suivi)) return;
   if(e.deposeLe){ if(e.etat!=="rejete"&&e.deposeLe.slice(0,7)===m) o.banque.push(k); } else if(e.numRemise) (e.confie?o.chez:o[k.agence]||o.autre).push(k); else if(E.aDeposer(e)||e.etat==="garde") (o[k.agence]||o.autre).push(k); });
  return o; }
 var ouCa=function(k){ var e=k.e; return e.confie&&!e.deposeLe?"depuis le "+E.dTxt(e.confie.le):e.numRemise?"remise "+e.numRemise+" prête":e.etat==="garde"?"au coffre":"à déposer"; };

 /* ---------- la feuille A4, noir et blanc : pour le dossier de l'agence et la comptable, jointe au bordereau de la banque ---------- */
 /* ce qui manque s'écrit à la main sur la feuille */
 var vu=function(t){ return t?esc(t):'<span class="tr"></span>'; };
 var esc=E.esc, eur=E.eur, coupure=function(c){ return c>=1?c+" €":String(Math.round(c*100))+" cts"; };
 function feuille(r){ var F=r.agence==="Forbach", b=r.billets, h='<div class="rm"><div class="rmT"><div><b>Pompes Funèbres BURKHARD</b><br>Agence de '+(F?"Forbach":"Behren-lès-Forbach")+'</div><div class="d">Préparée le '+(r.prete?jour(r.prete):"")+'<br>À joindre au bordereau de la banque</div></div>'
   +'<h2>Remise en banque '+esc(r.num)+'</h2>';
  if(r.cheques.length) h+='<table><caption>Chèques</caption><thead><tr><th class="n"></th><th>Signé par</th><th>Obsèques de</th><th>Banque</th><th>N° du chèque</th><th class="m">Montant</th><th class="ck">En banque</th></tr></thead><tbody>'
   +r.cheques.map(function(k,i){ return '<tr><td class="n">'+(i+1)+'</td><td>'+vu(k.e.payeur)+'</td><td>'+esc(k.x.nom)+'<br><small>'+O.quoi(k.e)+' reçu le '+jour(k.e.date)+'</small></td><td>'+vu(k.e.banque)+'</td><td>'+vu(k.e.num)+'</td><td class="m">'+eur(k.e.montant)+'</td><td class="ck"><i></i></td></tr>'; }).join("")
   +'</tbody><tfoot><tr><td colspan="5">'+r.cheques.length+' chèque'+(r.cheques.length>1?"s":"")+'</td><td class="m">'+eur(r.totC)+'</td><td></td></tr></tfoot></table>';
  if(r.especes.length){ h+='<table><caption>Espèces</caption><thead><tr><th>Obsèques de</th><th>Reçu</th><th class="m">Montant</th><th class="ck">En banque</th></tr></thead><tbody>'
    +r.especes.map(function(k){ return '<tr><td>'+esc(k.x.nom)+'</td><td>'+O.quoi(k.e)+' reçu le '+jour(k.e.date)+'</td><td class="m">'+eur(k.e.montant)+'</td><td class="ck"><i></i></td></tr>'; }).join("")+'</tbody><tfoot><tr><td colspan="2">Total des espèces</td><td class="m">'+eur(r.totE)+'</td><td></td></tr></tfoot></table>';
   var C=b?COUPURES.filter(function(c){ return +b[c]; }):COUPURES.slice(0,11);
   h+='<div class="bl">'+C.map(function(c){ return '<span><i>'+coupure(c)+'</i><b>'+(b?"× "+b[c]:"×")+'</b></span>'; }).join("")+'</div>'; }
  return h+'<div class="to"><span>Total de la remise</span><b>'+eur(r.total)+'</b></div><div class="sg"><div>Préparé par</div><div>'+(E.banquier()?"Confié à "+esc(E.banquier())+", le":"Confié le")+'</div><div>Déposé à la banque le</div><div>Compte crédité</div></div></div>'; }
 /* le relevé d'un lieu : ce qui est à Behren, à Forbach ou chez la personne qui va à la banque, avec les noms */
 function releve(titre,l){ var r=resume(l); return '<div class="rm"><div class="rmT"><div><b>Pompes Funèbres BURKHARD</b><br>Chèques et espèces</div><div class="d">Le '+jour(E.jIso(0))+'</div></div><h2>'+esc(titre)+'</h2><table><thead><tr><th>Obsèques de</th><th>Chèque ou espèces</th><th>Reçu le</th><th>Où</th><th class="m">Montant</th></tr></thead><tbody>'
  +l.map(function(k){ var e=k.e; return '<tr><td>'+esc(k.x.nom)+'</td><td>'+(e.mode==="Chèque"?esc(["Chèque"+(e.num?" n° "+e.num:""),e.banque,e.payeur?"signé par "+e.payeur:""].filter(Boolean).join(", ")):"Espèces")+'</td><td>'+jour(e.date)+'</td><td>'+esc(ouCa(k))+'</td><td class="m">'+eur(e.montant)+'</td></tr>'; }).join("")
  +'</tbody></table><div class="to"><span>'+esc(mots(r)||"Rien")+'</span><b>'+eur(r.total)+'</b></div></div>'; }
 var CSS=".rm{color:#000;font:11.5pt/1.35 Arial,sans-serif;text-align:left}.rm .rmT{display:flex;justify-content:space-between;gap:10mm}.rm h2{margin:8mm 0 2mm;font-size:22pt;line-height:1.15;color:#000}.rm table{width:100%;border-collapse:collapse;margin:6mm 0 0}.rm caption{text-align:left;font-weight:700;font-size:14pt;padding:0 0 2mm}"
  +".rm th{font-size:10pt;font-weight:400;text-align:left;border-bottom:1.2pt solid #000;padding:1mm 2mm 1mm 0;vertical-align:bottom}.rm td{border-bottom:.5pt solid #777;padding:2.2mm 2mm 2.2mm 0;vertical-align:top;overflow-wrap:anywhere}.rm tr{break-inside:avoid}.rm .m{text-align:right;white-space:nowrap;padding-right:0}.rm .n{width:8mm}.rm .ck{width:23mm;text-align:center;padding:0}.rm td.ck i{display:inline-block;width:5.5mm;height:5.5mm;border:1pt solid #000;border-radius:1mm}.rm tfoot{display:table-row-group}.rm tfoot td{border-bottom:0;font-weight:700}"
  +".rm .tr{display:block;min-width:16mm;height:5mm;border-bottom:.8pt dotted #000}.rm .bl{display:flex;flex-wrap:wrap;gap:2mm;margin-top:3mm}.rm .bl span{display:flex;justify-content:space-between;gap:4mm;border:.5pt solid #777;border-radius:1.5mm;padding:1.5mm 2.5mm;min-width:31mm}.rm .bl i{font-style:normal}"
  +".rm .to{display:flex;justify-content:space-between;align-items:baseline;margin-top:8mm;padding-top:3mm;border-top:1.6pt solid #000;font-size:14pt;break-inside:avoid}.rm .to b{font-size:22pt}.rm .sg{display:flex;gap:4mm;margin-top:8mm;break-inside:avoid}.rm .sg div{flex:1;height:24mm;border:.8pt solid #000;border-radius:2mm;padding:2mm 3mm;font-size:10.5pt}";
 function style(){ if(document.getElementById("rmCss")) return; var s=document.createElement("style"); s.id="rmCss"; s.textContent=CSS; document.head.appendChild(s); }

 window.PFREMISE={COUPURES:COUPURES,coupure:coupure,plateau:plateau,resume:resume,mots:mots,remises:remises,remise:remise,numero:numero,manque:manque,totalBillets:totalBillets,
  preparer:preparer,confier:confier,reprendre:reprendre,lieux:lieux,ouCa:ouCa,releve:releve,deposer:deposer,annulerDepot:annulerDepot,noterAva:noterAva,defaire:defaire,feuille:feuille,style:style};
})();
