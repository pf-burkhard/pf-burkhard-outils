/* 24/12/2026 (l'agence, carte « Le chemin, avec les 5 blocages ») : L'ÉCRAN du chemin (les règles sont dans lib/etapes.js).
   Ordinateur : le chemin à gauche, UNE carte à droite. Téléphone : la carte s'ouvre à sa place dans le chemin.
   Une carte = une chose à faire, un bouton bleu, et des réponses à côté (« Pas encore », « Pas concerné »…). Un cadenas dit toujours
   ce qui manque et y mène. Rien n'est écrit ici : chaque réponse passe par o.agir, donné par la page.

   PFCHEMIN.dessiner(el, C, o)   C = PFETAPES.calcul(…) ; o = {cle (du défunt), moi ("Behren"|"Forbach"), gens:[prénoms] (null = lecture en cours), jours:{sor, meb, cer, cre, inh},
                                 avis(étape, geste, saisie) → "" ou la règle à dire avant d'enregistrer (2e toucher = quand même),
                                 poser(étape, saisie, prénoms) → PFPOSER.plan(…) : les heures proposées (lib/poser-obseques.js),
                                 agir(étape, action, saisie, ligne) → promesse (false = rien de fait, {dit} = refus), corriger(étape) → oui ou non, suite:{l, href}, now}
   PFCHEMIN.sujet(el, L, o)      le même écran, une famille par ligne : L = [{cle, nom, ini, C, e (l'étape du sujet)}] ; o + {t, i, dossier(cle) → adresse}
   PFCHEMIN.message(el, {i, t, s, b})   une seule carte : la lecture en cours, ou ratée
   PFCHEMIN.montrer(cle, étape) · ouvert(cle)   ouvrir une étape depuis la page ; l'étape affichée */
(function(){
 "use strict";
 if(typeof document==="undefined"||window.PFCHEMIN||!window.PFETAPES) return;
 var P=window.PFETAPES, O=P.outils, S=O.S, esc=O.esc, fr=O.fr, maj=O.maj, mini=O.mini, FINI=O.FINI, ACT=O.ACT, petit=window.matchMedia("(max-width:820px)");

 /* ---------- les dessins : ceux de lib/style.js, et ceux que lui n'a pas ---------- */
 var LOC={
  passe:'<rect x="5" y="3" width="14" height="18" rx="2.600"/><circle cx="12" cy="10.200" r="3.600"/><path d="M8.400 10.200h7.200M12 6.600c1.300 1 1.900 2.200 1.900 3.600s-.6 2.600-1.900 3.600c-1.300-1-1.900-2.200-1.900-3.600s.6-2.600 1.900-3.600M9.200 17.300h5.600"/>',
  gravure:'<rect x="3.200" y="7" width="17.600" height="12" rx="2.200"/><path d="M7 11h10M7 14.800h6M6.600 7V4.800M17.400 7V4.800"/>',
  marbrier:'<path d="M12.600 6.300l5 5M14.900 3.200l5.900 5.900-2 2-5.900-5.900zM14 8.900L4.900 18a1.700 1.700 0 0 0 0 2.400l-.1.100a1.700 1.700 0 0 0 2.400-.1L16.300 11.200"/>',
  agence:'<path d="M4 20.500V9l8-5 8 5v11.500M2.500 20.500h19M9.500 20.500V14h5v6.500"/>', ouvert:'<rect x="5" y="10.400" width="14" height="10.400" rx="2.800"/><path d="M8.200 10.400V6.800a3.800 3.800 0 0 1 7.400-1.200M12 14.300v2.600"/>',
  suite:'<path d="M9.500 5.500L16 12l-6.500 6.500"/>', rien:'<path d="M7 12h10"/>', oui:'<path d="M5.200 12.600l4.400 4.400L18.900 7.300"/>', horloge:'<circle cx="12" cy="12" r="8.600"/><path d="M12 7.400V12l3.200 2"/>'};
 var COUL={passe:"#4f4dc9",gravure:"#8a45b8",marbrier:"#53637d",agence:"#7a34a6",ouvert:"#187a33",oui:"#1f9d55",cadenas:"#6b7789",horloge:"#c76a00"};
 function ic(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(LOC[n]||(window.PFICONES&&PFICONES.dessin?PFICONES.dessin(n):"")||LOC.suite)+'</svg>'; }
 function coul(n){ return COUL[n]||(window.PFICONES&&PFICONES.couleur?PFICONES.couleur(n):"")||"#0071e3"; }

 /* ---------- ce qui est ouvert à l'écran, par défunt (rien n'est enregistré) ---------- */
 var ETAT={};
 function etat(k){ return ETAT[k]||(ETAT[k]={voir:null,v:null,pose:null,force:null,faits:false,autres:false,val:{},sel:{},err:"",neuf:null}); }
 function courant(C,o,u){ if(u.v&&C.V[u.v]&&!C.V[u.v].fait) return null; if(u.voir&&C.par[u.voir]) return C.par[u.voir]; return P.courante(C,o.moi); }

 /* ---------- quand y revenir ---------- */
 function revenir(now,lim){ var d=function(n,h){ var x=new Date(now); x.setDate(x.getDate()+n); x.setHours(h,0,0,0); if(!x.getDay()) x.setDate(x.getDate()+1); return x; }, L=[], dem=d(1,8);
  if(now.getHours()<17){ var h2=new Date(now); h2.setHours(h2.getHours()+2); L.push(["Dans 2 heures",h2]); }
  L.push([O.nJours(dem,now)===1?"Demain matin":"Lundi matin",dem]);
  var s=d(O.nJours(dem,now)===1?2:3,8); if(O.nJours(s,now)>O.nJours(dem,now)) L.push([maj(O.jour(s,now)),s]);
  var l=new Date(now); l.setDate(l.getDate()+((8-l.getDay())%7||7)); l.setHours(8,0,0,0); if(O.nJours(l,now)>O.nJours(s,now)) L.push(["La semaine prochaine",l]);
  /* avant les obsèques, on ne repousse jamais après la mission suivante */
  return L.filter(function(x,i){ return !i||!lim||x[1]<lim; }).slice(0,4); }

 /* ---------- les morceaux ---------- */
 function bt(a,l,cl,plus){ return '<button type="button" class="pcB'+(cl?" "+cl:"")+'" data-a="'+a+'"'+(plus?" "+plus:"")+'>'+l+'</button>'; }
 function geste(x,cl,i,occupe){ var d=i===null?"":' data-i="'+i+'"', n=cl==="p"?"b":"alt";
  if(x.a==="go"&&x.href) return '<a class="pcB'+(cl?" "+cl:"")+'" href="'+esc(x.href)+'"'+(/^https?:/.test(x.href)?' target="_blank" rel="noopener"':"")+'>'+fr(x.l)+'</a>';
  return bt(n,occupe?"…":fr(x.l),cl,d+(occupe?" disabled":"")); }
 function pastille(i,cl){ return '<span class="pcQ'+(cl?" "+cl:"")+'" style="--co:'+coul(i)+'">'+ic(i)+'</span>'; }
 function coque(i,h,cl,k,u){ return '<article class="pcC'+(cl?" "+cl:"")+'" data-k="'+esc(k||"")+'" style="--co:'+coul(i)+'"><i class="pcF">'+ic(i)+'</i>'+h+'</article>'; }
 function tete(i,h,s,tag,av){ return '<div class="pcH">'+(av?'<span class="pcAv">'+esc(av)+'</span>':pastille(i))+'<div>'+(tag||"")+'<h2 tabindex="-1">'+h+'</h2>'+(s?'<p>'+s+'</p>':"")+'</div></div>'; }
 function tag(t,cl){ return t?'<span class="pcT'+(cl?" "+cl:"")+'">'+(cl==="v"?ic("agence"):ic("horloge"))+fr(t)+'</span>':""; }
 function prets(n){ return n?'<li class="f nb">'+ic("oui")+n+(n>1?" prêts":" prêt")+'</li>':""; }
 function champ(id,l,cl){ return '<label>'+l+'<input data-ch="'+id+'" inputmode="numeric" autocomplete="off"'+(cl?' class="'+cl+'"':"")+'></label>'; }
 function puces(L,sel,nom,plus){ return '<div class="pcP" role="group" aria-label="'+esc(nom)+'">'+L.map(function(n){ var on=sel.indexOf(n)>=0; return '<button type="button" data-a="puce" data-v="'+esc(n)+'" aria-pressed="'+on+'">'+(on?ic("oui"):"")+'<span>'+fr(n)+'</span></button>'; }).join("")+(plus||"")+'</div>'; }

 /* 24/12 : les choix de la famille, un sujet par ligne ; ce qui est déjà connu est coché et ne se redemande pas */
 var REP=[["oui","Oui"],["non","Non"],["plus","À redemander"]];
 function repDe(s,sel){ var R={}; s.L.forEach(function(x){ if(!x.su&&x.v) R[x.k]=x.v; }); sel.forEach(function(y){ var i=y.indexOf("="); R[y.slice(0,i)]=y.slice(i+1); }); return R; }
 function sujets(s,sel){ var R=repDe(s,sel); return '<ul class="pcK">'+s.L.map(function(x){ return x.su?'<li class="f"><span class="pcD v">'+ic("oui")+'</span><b>'+fr(maj(x.court))+'</b><em>'+fr(x.su)+'</em></li>'
   :'<li><b id="pcK'+x.k+'">'+fr(x.n)+'</b><div role="group" aria-labelledby="pcK'+x.k+'">'+REP.map(function(r){ return '<button type="button" data-a="rep" data-k="'+x.k+'" data-v="'+r[0]+'" aria-pressed="'+(R[x.k]===r[0])+'">'+r[1]+'</button>'; }).join("")+'</div></li>'; }).join("")+'</ul>'; }

 /* 25/12 (essai) : les obsèques posées d'un coup. La carte ne bouge pas quand on tape : majPoser() remplit les lignes à leur place */
 function poserCarte(e,o,u){ var s=e.saisie, sel=selDe(e,u), li=function(id,n,x){ return '<li data-l="'+id+'"><span class="pcD" style="--co:'+coul(x)+'">'+ic(x)+'</span><p><b>'+fr(n)+'</b><small data-s></small></p>'; };
  var deux=function(id,n){ return li(id,n,{meb:"cercueil",cre:"flamme",inh:"tombe"}[id])+'<div class="pcJi"><input data-ch="'+id+'J" inputmode="numeric" autocomplete="off" aria-label="'+esc(n)+', jour" placeholder="Jour ?"><input data-ch="'+id+'H" inputmode="numeric" autocomplete="off" aria-label="'+esc(n)+', heure" placeholder="Heure ?"></div><em data-e></em>'+tel(id)+'</li>'; };
  var tel=function(id){ return '<button type="button" class="pcTe" data-a="telok" data-v="'+id+'" hidden></button>'; }, seul=function(id,n,x){ return li(id,n,x)+'<em data-e></em>'+tel(id)+'</li>'; };
  return (s.su?"":'<div class="pcI">'+champ("jour","Jour")+champ("heure","Heure")+'</div>')
   +'<div class="pcO1" hidden><ul class="pcJ">'+deux("meb","Mise en bière")+seul("scelles","Scellés","scelle")+(s.cer?seul("depart","Départ des porteurs","equipe")+seul("cer","Cérémonie","bougie"):"")+(s.cer?deux(s.fin,s.fin==="cre"?"Crémation":"Inhumation"):seul(s.fin,s.fin==="cre"?"Crémation":"Inhumation",s.fin==="cre"?"flamme":"tombe"))+'</ul>'
   +'<div class="pcQe"><h3>'+fr("Les porteurs")+'</h3>'+(o.gens?puces(o.gens.concat(sel.filter(function(n){ return o.gens.indexOf(n)<0; })),sel,"Les porteurs"):'<p class="pcM">Un instant…</p>')+'</div><p class="pcFe pcM" hidden></p><div class="pcAv1" role="status"></div></div>'; }
 function majPoser(el,x){ var e=x&&(x.type==="s"?x.x&&x.x.e:courant(x.C,x.o,x.u)), z=el.querySelector(".pcO1"); if(!z||!e||!e.saisie||e.saisie.type!=="obseques"||!x.o.poser) return null;
  var u=x.u, v=Object.assign({},u.val[e.cle]); ["jour","heure"].forEach(function(n){ var i=el.querySelector('input[data-ch="'+n+'"]'); if(i) v[n]=i.value; });
  var p=x.o.poser(e,v,selDe(e,u)), a=document.activeElement, b=el.querySelector(".pcB.p"); z.hidden=!p.pret; x.pl=p; if(b&&!b.disabled) b.textContent=!p.pret?"Continuer":p.alertes.length&&!p.bloc&&!p.max?"Poser quand même":e.b.l; if(!p.pret) return p;
  var ligne=function(id){ return z.querySelector('[data-l="'+id+'"]'); }, dit=function(l,s,t){ var y=l.querySelector("[data-s]"), m=l.querySelector("[data-e]"); if(y){ y.innerHTML=fr(s||""); y.hidden=!s; } if(m){ m.innerHTML=fr(t||""); m.hidden=!t; } };
  p.L.forEach(function(l){ var li=ligne(l.id); if(!li) return; var fixe=l.fixe, J=li.querySelector(".pcJi"); if(J) J.hidden=fixe;
   if(J&&!fixe) [["J",l.j,l.tj],["H",l.h,l.th]].forEach(function(y){ var i=J.querySelector('[data-ch="'+l.id+y[0]+'"]'); if(i&&i!==a&&!y[2]&&i.value!==y[1]) i.value=y[1]; });
   dit(li,l.s,fixe&&l.quand?(l.su?maj(O.quand(l.quand,true,x.o.now||new Date())):O.heure(l.quand)):""); var t=li.querySelector(".pcTe"); if(t){ t.hidden=!l.avec||l.su||l.fait||!l.quand; t.classList.toggle("v",!l.conf); t.setAttribute("aria-pressed",String(!l.conf)); t.innerHTML=l.conf?ic("horloge")+fr("À confirmer avec "+l.avec):ic("oui")+fr("Confirmé par "+l.avec); } });
  var sc=ligne("scelles"), de=ligne("depart"); if(sc){ sc.hidden=!p.scelles; if(p.scelles) dit(sc,"Police ou mairie à prévenir",p.scelles.q?"Vers "+O.heure(p.scelles.q):"À la fermeture"); } if(de&&p.depart) dit(de,"",O.heure(p.depart));
  z.querySelector(".pcQe").hidden=!!p.ferme; var f=z.querySelector(".pcFe"); f.hidden=!p.ferme; f.innerHTML=fr(p.ferme);
  z.querySelectorAll('[data-a="puce"]').forEach(function(y){ var t=p.pris[y.dataset.v]; y.classList.toggle("pris",!!t); y.title=t?"Pris : "+t:""; var m=y.querySelector("small"); if(t&&!m) y.insertAdjacentHTML("beforeend","<small>pris</small>"); if(!t&&m) m.remove(); });
  var h=(p.bloc?'<p class="pcAl1 r">'+fr(p.bloc)+'</p>':"")+p.alertes.map(function(y){ if(y.motifs) return '<div class="pcAl1 pcMo'+(y.r?" r":"")+'"><p>'+fr(y.t)+'<small>'+fr(y.s)+'</small></p>'+(y.autre?'<div><button type="button" class="pcB" data-a="autrequi" data-de="'+esc(y.autre.de)+'" data-v="'+esc(y.autre.v)+'">'+fr(y.autre.l)+'</button></div>':"")+(y.motifs.length?'<div role="group" aria-label="Pourquoi garder ces horaires"><h4>'+fr("Ou garder, pourquoi ?")+'</h4>':'<div>')+y.motifs.map(function(m){ return '<button type="button" class="pcB" data-a="pourquoi" data-v="'+esc(m)+'" data-de="'+esc(y.t)+'" aria-pressed="'+(p.motif===m)+'">'+(p.motif===m?ic("oui"):"")+fr(m)+'</button>'; }).join("")+'</div></div>'; return '<div class="pcAl1"><p>'+fr(y.t+(y.s?" "+y.s:""))+'</p>'+(y.b?'<button type="button" class="pcB" data-a="plutot" data-ch="'+y.b.ch+'" data-v="'+esc(y.b.v)+'">'+fr(y.b.l)+'</button>':"")+'</div>'; }).join(""), A=z.querySelector(".pcAv1"); if(A._h!==h){ A.innerHTML=h; A._h=h; }
  return p; }

 /* ---------- la carte : une seule chose à faire ---------- */
 function selDe(e,u){ var s=u.sel[e.cle]; return s||(e.saisie&&e.saisie.sel)||[]; }
 function carte(e,C,o,u,sj){ var autre=e.q!==o.moi, st=e.st, force=u.force===e.id, ag=autre&&!sj?tag(e.q+" s'en occupe","v"):"", T=fr(e.t), sous=fr(e.s), av="";
  if(sj){ av=sj.ini; sous='<b>'+T+'</b>'+(e.s?'<br>'+sous:""); T=esc(sj.nom); }
  var pied=sj?'<a class="pcLn d" href="'+esc(o.dossier(sj))+'">'+fr("Tout son dossier ›")+'</a>':"";
  if(FINI.test(st)&&!(e.modif&&force)) return coque("oui",tete("oui",sj?T:fr(e.n),(st==="na"?"Pas concerné"+(e.mot&&e.mot!=="Pas concerné"?" · "+fr(e.mot):""):fr(e.mot||"C'est fait"))+(e.papier&&e.mot!=="Le papier arrive"?"<br>Le papier arrive":""),ag,av)
    +'<div class="pcAl">'+(e.alt||[]).map(function(a,i){ return e.papier?geste(a,"",i):""; }).join("")+(e.go&&e.go.href?geste(e.go,"",null):"")+(e.modif&&!e.repris?bt("force","Modifier"):o.corriger&&o.corriger(e)?bt("corriger","Corriger"):"")+'</div>'+pied,"ok",e.id);
  if(st==="bloque"&&C.V[e.v]) return verrou(C.V[e.v],C,o,u,e.id,e);
  if((st==="jour"||st==="plus")&&!force){ var peut=st==="plus"||(e.r?e.deja:e.b&&!e.attendre);
    return coque(e.i,tete(e.i,sj?T:fr(e.n),st==="plus"&&!sj?fr(e.t):"",ag||tag(e.mot),av)+(peut?'<div class="pcAl">'+bt("force",e.modif&&!e.repris?"Modifier":st==="plus"||!e.r?"Le faire maintenant":"C'est déjà fait")+'</div>':"")+pied,"att",e.id); }
  if(st==="attente"&&!e.b) return coque(e.i,tete(e.i,sj?T:fr(e.n),fr(e.s),ag||tag(e.mot),av)+(e.go&&e.go.href?'<div class="pcAl">'+geste(e.go,"",null)+'</div>':"")+pied,"att",e.id);
  var h="", bas="", s=e.saisie, occ=u.occ===e.id, loi=e.loi&&P.LOI[e.loi];
  if(e.tel) h+='<a class="pcTel" href="tel:'+esc(e.tel.replace(/[^\d+]/g,""))+'">'+ic("tel")+'<span>'+esc(e.tel)+(e.fam?'<small>'+esc(e.fam)+'</small>':"")+'</span></a>';
  if(e.dire) h+='<blockquote>'+fr(e.dire)+'</blockquote>';
  /* sur téléphone, les papiers déjà là se résument à « 3 prêts » : on ne lit que ce qui manque */
  if(e.pieces&&!u.pose) h+='<ul class="pcPi" aria-label="Les papiers à réunir">'+e.pieces.map(function(p){ return '<li'+(p.ok?' class="f"':p.man?' class="m" aria-label="Manque : '+esc(p.n)+'"':'')+'>'+(p.ok?ic("oui"):p.man?ic("horloge"):"")+fr(p.n)+(p.ava&&!p.ok?'<small>AVA</small>':"")+'</li>'; }).join("")+prets(e.pieces.filter(function(p){ return p.ok; }).length)+'</ul>';
  if(e.accords&&!u.pose) h+='<ul class="pcU" aria-label="Les papiers de la mairie">'+e.accords.map(function(x,i){ var q='<span class="pcD '+(x.ok?'v':'a')+'">'+ic(x.ok?"oui":"horloge")+'</span><b>'+fr(x.n)+'</b><em>'+fr(x.a?"Reçu ?":x.mot)+'</em>'; return '<li'+(x.ok?' class="f"':'')+'>'+(x.a?'<button type="button" data-a="acc" data-i="'+i+'" aria-label="'+esc(x.n)+' : reçu"'+(occ?' disabled':'')+'>'+q+'</button>':q)+'</li>'; }).join("")+'</ul>';
  if(!u.pose||u.pose==="loi"){
   if(s&&s.type==="date") h+='<div class="pcI'+(s.jour?" un":"")+'">'+(s.jour?"":champ("jour","Jour"))+champ("heure","Heure")+'</div>';
   if(s&&s.type==="rdv") h+='<div class="pcI">'+champ("jour","Jour")+champ("heure","Heure")+'</div>'+puces(s.qui,selDe(e,u),"Qui les pose");
   if(s&&s.type==="qui"){ var sel=selDe(e,u), gens=(o.gens||[]).concat(sel.filter(function(n){ return (o.gens||[]).indexOf(n)<0; }));
     if(s.replie&&!u.sel[e.cle]) h+='<div class="pcG2">'+ic("equipe")+'<b>'+esc(sel.join(", "))+'</b>'+bt("changer","Changer","l")+'</div>';
     else h+=o.gens?puces(gens,sel,e.groupe&&e.groupe.acc?"Qui accompagne":"Les porteurs",u.plus?'<input data-ch="nom" aria-label="Prénom" autocomplete="off">':'<button type="button" data-a="plusnom" aria-label="Ajouter un prénom">＋</button>'):'<p class="pcM">Un instant…</p>'; }
   if(s&&s.type==="obseques") h+=poserCarte(e,o,u);
   if(s&&s.type==="choix") h+=sujets(s,u.sel[e.cle]||[]);
   if(e.choix) h+=puces(e.choix.L,[],e.t).replace(/data-a="puce"/g,'data-a="choix"').replace(/ aria-pressed="false"/g,""); }
  if(u.pose==="plus") bas='<div class="pcR"><h3 tabindex="-1">'+fr("On y revient quand ?")+'</h3><div class="pcP">'+revenir(o.now||new Date(),limite(C,e,o)).map(function(r){ return '<button type="button" data-a="revenir" data-v="'+r[1].toISOString()+'"><span>'+fr(r[0])+'</span></button>'; }).join("")+'</div>'+bt("retour","Annuler","l")+'</div>';
  else if(u.pose==="non") bas='<div class="pcR"><h3 tabindex="-1">'+fr("Pas concerné : pourquoi ?")+'</h3><div class="pcP">'+(e.non||[]).map(function(r){ return '<button type="button" data-a="motif" data-v="'+esc(r)+'"><span>'+fr(r)+'</span></button>'; }).join("")+'</div>'+bt("retour","Annuler","l")+'</div>';
  else if(/^s\d$/.test(u.pose||"")&&e.alt&&e.alt[+u.pose[1]]){ var su=e.alt[+u.pose[1]]; bas='<div class="pcR"><h3 tabindex="-1">'+fr(su.t)+'</h3><div class="pcSu">'+su.L.map(function(x,i){ var q='<span><b>'+fr(x.l)+'</b>'+(x.d?'<small>'+fr(x.d)+'</small>':"")+'</span>'+ic("suite"); return x.a==="go"&&x.href?'<a href="'+esc(x.href)+'">'+q+'</a>':'<button type="button" data-a="sous" data-i="'+i+'">'+q+'</button>'; }).join("")+'</div>'+bt("retour","Revenir","l")+'</div>'; }
  else if(u.pose==="aide") bas='<div class="pcR"><h3 tabindex="-1">'+fr("Qui peut les poser ?")+'</h3><ol class="pcO">'+S(e.aide).split(". ").map(function(x){ return '<li>'+fr(x.replace(/\.$/,""))+'</li>'; }).join("")+'</ol>'+bt("retour","Revenir","l")+'</div>';
  else if(u.pose==="prefet"&&e.prefet){ var pf=e.prefet; bas='<div class="pcR"><h3 tabindex="-1">'+fr("Demander au préfet")+'</h3><a class="pcTel" href="tel:'+esc(pf.tel.replace(/\D/g,""))+'">'+ic("tel")+'<span>'+esc(pf.tel)+'<small>'+fr(pf.n)+'</small></span></a>'
    +(pf.ferme?'<p class="pcM">'+fr(pf.ferme)+'</p>':"")+bt("prefMail",pf.dem?"Renvoyer le mail":"Préparer le mail","p")+'<div class="pcAl">'+(pf.dem?"":bt("prefDem","C'est déjà demandé")+bt("prefOk","Il est déjà d'accord"))+'</div>'+bt("retour","Revenir","l")+'</div>'; }
  else if(u.pose==="jeter") bas='<div class="pcR"><h3 tabindex="-1">'+fr("Supprimer ce qui est commencé ?")+'</h3><div class="pcAl">'+bt("jeter","Supprimer","r")+bt("retour","Annuler")+'</div></div>';
  else bas='<p class="pcEr'+(u.sur?" doux":"")+'" role="alert">'+fr(u.err)+'</p>'+(e.b?geste(u.sur&&u.err?Object.assign({},e.b,{l:"Enregistrer quand même"}):e.b,"p",null,occ):"")+(e.alt&&e.alt.length?'<div class="pcAl">'+e.alt.map(function(a,i){ return geste(a,"",i); }).join("")+(e.sortie?geste(e.sortie,"","s"):"")+'</div>':"");
  if(loi) bas+=u.pose==="loi"?'<div class="pcR pcLoi"><b>'+fr(loi[0])+'</b><small>'+fr(loi[1])+'</small></div>':u.pose?"":'<button type="button" class="pcLn" data-a="loi">'+fr("Pourquoi ?")+'</button>';
  return coque(e.i,tete(e.i,T,sous,ag||(/^(relance|attente)$/.test(st)?tag(e.mot,e.grave?"r":""):""),av)+h+bas+pied,"",e.id); }
 /* jusqu'où on peut repousser : la mission suivante, tant que les obsèques ne sont pas passées */
 function limite(C,e,o){ if(C.finObs) return null; var now=o.now||new Date(), q=["sor","meb","cer","cre","inh"].map(function(i){ return o.jours&&o.jours[i]; }).filter(function(x){ return x&&x>now; }).sort(function(a,b){ return a-b; })[0]; return q||null; }

 /* un cadenas : ce qu'il faut d'abord, et le bouton pour y aller */
 function signe(e){ return e.st==="fait"?["v","oui"]:e.st==="na"?["n","rien"]:e.st==="bloque"?["g","cadenas"]:/^(attente|relance|plus|jour)$/.test(e.st)?["a","horloge"]:["",e.i]; }
 function verrou(v,C,o,u,k,etape){ var L=v.b, M=L.filter(function(x){ return !x.ok; });
  var fait=v.fermer&&!v.fait&&(!v.clos||v.passe)?v.fermer:null, occ=u.occ===v.id;   /* le geste a pu avoir lieu : « Fait », en un toucher */
  if(!M.length) return coque("ouvert",tete("ouvert",fr(v.t),fr("C'est bon, tout y est"))+(fait?bt("fermer",occ?"…":fr(fait.l),"p",occ?"disabled":""):""),"ok",k||v.id);
  var li=function(x){ var e=C.par[x.e]||{st:"dispo",i:"suite",q:o.moi,n:x.n}, g=x.ok?["v","oui"]:e.q!==o.moi?["m",e.i]:signe(e), t=x.ok?(FINI.test(e.st)?e.mot:""):e.q!==o.moi?e.q+" s'en occupe":/^(attente|relance|plus)$/.test(e.st)?e.mot:"";
    return '<li class="'+(x.ok?"f":"")+'"><span class="pcD '+g[0]+'" style="--co:'+coul(e.i)+'">'+ic(g[1])+'</span><b>'+fr(x.n)+'</b><em>'+fr(t)+'</em></li>'; };
  var p=M.filter(function(x){ var e=C.par[x.e]; return e&&e.q===o.moi; })[0]||M[0], e=C.par[p.e], moi=e&&e.q===o.moi;
  return coque("cadenas",tete("cadenas",fr(v.t),fr(fait?"Il manque encore":"Il faut d'abord"))+'<ul class="pcU">'+L.map(li).join("")+'</ul>'+(fait?bt("fermer",occ?"…":fr(fait.l),"p",occ?"disabled":"")+'<div class="pcAl">':"")
   +(e?bt("voir",fr(!moi?"Le faire à la place de "+e.q:/^(attente|relance)$/.test(e.st)?"Répondre":"Compléter"),moi&&!fait?"p":"",'data-k="'+e.id+'" aria-label="'+esc((moi?"Compléter : ":"Le faire à la place de "+e.q+" : ")+p.n)+'"'):"")+(fait?"</div>":"")
   +(etape&&etape.sortie?'<div class="pcAl">'+geste(etape.sortie,"","s")+'</div>':""),"ver",k||v.id); }

 /* plus rien à faire : on dit ce qu'on attend, ou que c'est à l'autre agence */
 function liste(L){ return L.length?'<ul class="pcU">'+L.map(function(e){ return '<li><button type="button" data-a="voir" data-k="'+e.id+'"><span class="pcD a">'+ic("horloge")+'</span><b>'+fr(e.st==="attente"&&e.attend||e.n)+'</b><em>'+fr(e.st==="attente"?e.b?"C'est arrivé ?":"":e.mot)+'</em></button></li>'; }).join("")+'</ul>':""; }
 function repos(C,o,qui){ var L=P.miennes(C,o.moi).filter(function(e){ return /^(attente|plus|jour)$/.test(e.st); }).sort(function(a,b){ return (b.st==="attente")-(a.st==="attente"); }).slice(0,3), clos=!!C.clos;
  if(clos) return coque("colombe",tete("colombe",fr("Dossier terminé"),C.clos.le?maj(O.quand(new Date(C.clos.le),false,o.now||new Date())):"")+'<div class="pcAl">'+bt("rouvrir","Rouvrir")+'</div>',"fin","repos");
  var A=C.S.filter(function(e){ return e.q!==o.moi&&!FINI.test(e.st); })[0], M=P.miennes(C,o.moi), suite=o.suite?'<a class="pcB p" href="'+esc(o.suite.href)+'">'+fr(o.suite.l)+'</a>':"";
  /* 29/12/2026 : à Behren, l'accueil montre aussi les appels de Forbach (urne, gravure, médaillon) : la page dit lesquels, au lieu de « Rien à faire ici » ; un toucher ouvre l'étape */
  var X=o.moi==="Behren"?C.S.filter(function(e){ return e.q!==o.moi&&/^(dispo|relance|attente|jour)$/.test(e.st); }).slice(0,3):[];
  if(A&&!M.some(function(e){ return !FINI.test(e.st); })) return coque("agence",tete("agence",fr(A.q+" s'en occupe"),fr(M.length?"Votre partie est faite":X.length?"":"Rien à faire ici pour l'instant"))+liste(X)+suite,"fin","repos");
  return coque("colombe",tete("colombe",fr("C'est tout pour aujourd'hui"),"")+liste(L)
   +suite,"fin","repos"); }

 /* ---------- le chemin ---------- */
 function ligne(e,cur,C,o,u,dans){ var g=signe(e), on=cur&&e.id===cur.id, m=e.st==="fait"||e.st==="na"||e.st==="dispo"&&!e.mot?e.mot:e.mot;
  return '<li class="pcE '+g[0]+(on?" on":"")+(u.neuf===e.id?" pcN":"")+(direct(e)&&!on?" avecV":"")+'" style="--co:'+coul(e.i)+'"><button type="button" data-a="voir" data-k="'+e.id+'"'+(on?' aria-current="step"':"")+'><span class="pcD '+g[0]+'">'+ic(on&&!g[0]?e.i:g[1])+'</span><span class="pcX"><b>'+fr(e.n)+'</b>'+(m?'<small>'+fr(m)+'</small>':"")+'</span></button>'+(direct(e)&&!on?'<button type="button" class="pcVi" data-a="vite" data-k="'+e.id+'" aria-label="'+esc(e.n+" : fait")+'">'+fr(e.vite)+'</button>':"")+(on&&dans?carte(e,C,o,u):"")+'</li>'; }
 function direct(e){ return e.vite&&/^(dispo|relance|attente)$/.test(e.st)?e.vite:""; }
 function porte(v,C,o,u,dans){ var M=v.b.filter(function(x){ return !x.ok; }), sur=u.vv===v.id;
  var att=!v.clos&&M.length>0, vite=v.fermer&&!v.fait&&(!v.clos||v.passe)&&!sur;
  return '<li class="pcV'+(v.clos?"":att?" att":" open")+(vite?" avecV":"")+'"><button type="button" data-a="verrou" data-v="'+v.id+'"'+(sur?' aria-current="step"':"")+'><span class="pcD '+(v.clos?"g":att?"a":"v")+'">'+ic(v.clos?"cadenas":att?"horloge":"ouvert")+'</span><span class="pcX"><b>'+fr(v.t)+'</b><small>'+fr(v.clos||att?(att||v.passe?"Il manque : ":"D'abord : ")+M.map(function(x){ return mini(x.n); }).join(", "):"C'est bon")+'</small></span></button>'+(vite?'<button type="button" class="pcVi" data-a="fermer" data-v="'+v.id+'" aria-label="'+esc(v.t+" : fait")+'">Fait</button>':"")+(sur&&dans?verrou(v,C,o,u):"")+'</li>'; }
 function page(C,o,u,cur,dans){ var moi=P.miennes(C,o.moi), F=moi.filter(function(e){ return FINI.test(e.st); }), T=moi.filter(function(e){ return e.tard&&!FINI.test(e.st)&&e!==cur; }), h="", ferme=false, li=function(e){ return ligne(e,cur,C,o,u,dans); }, vv=devant(C,o,u,cur); u.vv=vv?vv.id:"";
  if(F.length) h+='<li class="pcE v tot'+(F.some(function(e){ return e.id===u.neuf; })?" pcN":"")+'"><button type="button" data-a="faits" aria-expanded="'+(u.faits||!!(cur&&FINI.test(cur.st)))+'"><span class="pcD v">'+ic("oui")+'</span><span class="pcX"><b>'+O.pl(F.length,"faite","faites")+'</b></span><i class="pcW">'+ic("suite")+'</i></button></li>'+(u.faits||cur&&FINI.test(cur.st)?F.map(li).join(""):"");
  C.phases.forEach(function(p){ if(ferme) return; var m=p.e.map(function(i){ return C.par[i]; }).filter(function(e){ return e&&e.q===o.moi&&!FINI.test(e.st)&&T.indexOf(e)<0; }), v=p.v&&C.V[p.v]; if(!m.length) return;
   if(v&&!v.fait&&!v.remplace&&(v.clos||p.v!=="fin")){ h+=porte(v,C,o,u,dans);
    if(v.clos){ var s=C.phases.slice(C.phases.indexOf(p)).reduce(function(a,q){ return a.concat(q.e); },[]).map(function(i){ return C.par[i]; }).filter(function(e){ return e&&e.q===o.moi&&!FINI.test(e.st)&&e.id!=="fin"&&T.indexOf(e)<0; });
     /* une étape ouverte de force plus loin que le cadenas : elle garde sa ligne */
     if(cur&&s.indexOf(cur)>=0){ h+=li(cur); s=s.filter(function(e){ return e!==cur; }); }
     /* 29/12/2026 : l'heure de la mise en bière est passée : « Scellés posés » se dit ici aussi, en un toucher (il ferme le cercueil du même coup) */
     if(v.passe){ var d1=s.filter(function(e){ return e.v===v.id&&direct(e); }); h+=d1.map(li).join(""); s=s.filter(function(e){ return d1.indexOf(e)<0; }); }
     if(s.length) h+=ensuite(s.map(function(e){ return [e.n,e.i]; })); ferme=true; return; } }
   h+=m.map(li).join(""); });
  /* 29/12/2026 : ce qui ne presse pas, ou dont le moment est passé, tient en une ligne ; rien n'est perdu, un toucher les montre */
  if(T.length) h+='<li class="pcE tot pcTa"><button type="button" data-a="tard" aria-expanded="'+!!u.tard+'"><span class="pcD m">'+ic("suite")+'</span><span class="pcX"><b>Plus tard · '+T.length+'</b></span><i class="pcW">'+ic("suite")+'</i></button></li>'+(u.tard?T.map(li).join(""):"");
  if(C.ensuite&&!ferme) h+=ensuite(C.ensuite.filter(function(i){ return !C.par[i]||C.par[i].q!==o.moi; }).map(function(i){ return [P.E[i][0],P.E[i][1]]; }));
  var A=C.S.filter(function(e){ return e.q!==o.moi; }), ouv=u.autres||!!(cur&&cur.q!==o.moi),
   /* 29/12/2026 : la carte dit déjà « Behren s'en occupe » (voir repos) : la ligne du chemin ne le répète pas */
   dit=!cur&&!vv&&moi.every(function(e){ return FINI.test(e.st); })&&A.some(function(e){ return !FINI.test(e.st); });
  if(A.length&&!C.clos){ var n=A.filter(function(e){ return FINI.test(e.st); }).length;
   h+='<li class="pcA"><button type="button" data-a="autres" aria-expanded="'+ouv+'"><span class="pcD m">'+ic("agence")+'</span><span class="pcX"><b>'+(dit?"Les étapes de "+esc(A[0].q):esc(A[0].q)+" s'en occupe")+'</b><small>'+n+" sur "+A.length+'</small></span><i class="pcW">'+ic("suite")+'</i></button>'
    +(ouv?'<ul>'+A.map(function(e){ var f=FINI.test(e.st), g=f?"oui":e.st==="bloque"?"cadenas":/^(attente|relance|plus|jour)$/.test(e.st)?"horloge":e.i; return '<li class="'+(f?"f":"")+'"><button type="button" data-a="voir" data-k="'+e.id+'"'+(cur&&cur.id===e.id?' aria-current="step"':"")+'>'+ic(g)+'<span>'+fr(e.n)+'</span></button>'+(cur&&cur.id===e.id&&dans?carte(e,C,o,u):"")+'</li>'; }).join("")+'</ul>':"")+'</li>'; }
  var c=vv?verrou(vv,C,o,u):cur?carte(cur,C,o,u):repos(C,o);
  return '<div class="pcG"><ol class="pcL">'+(dans&&!cur&&!vv?'<li class="seul">'+c+'</li>':"")+h+'</ol>'+(dans?"":'<div class="pcY">'+c+'</div>')+'</div>'; }
 /* le cadenas qu'on montre : celui qu'on a touché, ou celui dont le jour est venu quand il n'y a rien d'autre à faire */
 function devant(C,o,u,cur){ return u.v&&C.V[u.v]&&!C.V[u.v].fait&&C.V[u.v]||!cur&&P.cadenas(C,o.moi)||null; }
 function ensuite(L){ return L.length?'<li class="pcS"><span>Ensuite</span>'+L.map(function(x){ return '<i title="'+esc(x[0])+'">'+ic(x[1])+'</i>'; }).join("")+'</li>':""; }

 /* ---------- poser à l'écran sans rien perdre de ce qui se tape ---------- */
 function defaut(e,id){ var s=e&&e.saisie, q=s&&s.jour; if(!q) return ""; return id==="jour"?String(q.getDate()).padStart(2,"0")+"/"+String(q.getMonth()+1).padStart(2,"0"):id==="heure"&&s.type==="rdv"&&O.aH(s.vers||q)?(s.vers||q).getHours()+":"+String((s.vers||q).getMinutes()).padStart(2,"0"):""; }
 function mettre(el,h,u,cur,k){ if(el._h===h) return; var a=document.activeElement, dedans=a&&el.contains(a), id=dedans&&a.dataset?a.dataset.ch||"":"", ss=id?[a.selectionStart,a.selectionEnd]:null, change=el._k!==k;
  el.innerHTML=h; el._h=h; el._k=k; var c=el.querySelector(".pcC"); if(c&&change&&el._vu) c.classList.add("entre"); el._vu=1;
  el.querySelectorAll("input[data-ch]").forEach(function(i){ var n=i.dataset.ch, v=cur&&(u.val[cur.cle]||{})[n]; i.value=v!==undefined?v:defaut(cur,n);
   if(window.PFMASK&&n!=="nom"){ (n==="heure"||/H$/.test(n)?PFMASK.heure:PFMASK.date)(i); if(n==="jour"&&cur&&cur.saisie&&/^(date|obseques)$/.test(cur.saisie.type)) i.dataset.loin="1"; } });
  if(id){ var j=el.querySelector('input[data-ch="'+id+'"]'); if(j){ j.focus(); try{ j.setSelectionRange(ss[0],ss[1]); }catch(x){} } }
  else if(el._foc){ var t=el._foc==="nom"?el.querySelector('input[data-ch="nom"]'):el.querySelector(".pcR h3")||el.querySelector(".pcC h2"); if(t) t.focus({preventScroll:true}); if(c&&el._foc!=="nom"){ var r=c.getBoundingClientRect(), hh=window.innerHeight; if(r.top<80||r.top>hh*.6) c.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); } }
  el._foc=null; }
 function dessiner(el,C,o){ brancher(el); css(); el.hidden=false; el.classList.add("no-pf","pfCh"); var u=etat(o.cle); el._x={C:C,o:o,u:u,type:"d"}; if(u.voir&&!C.par[u.voir]) u.voir=null;
  var cur=courant(C,o,u), h=page(C,o,u,cur,petit.matches); mettre(el,h,u,cur,o.cle+"|"+(u.vv?"v:"+u.vv:cur?cur.id+":"+cur.cle:"repos")); majPoser(el,el._x); return cur; }
 function refaire(el){ var x=el._x; if(!x) return; if(x.type==="s") sujet(el,x.L,x.o); else dessiner(el,x.C,x.o); }
 petit.addEventListener("change",function(){ document.querySelectorAll(".pfCh").forEach(function(el){ el._h=""; refaire(el); }); });

 /* ---------- par sujet : le même écran, une famille par ligne ---------- */
 var SUJ={};
 function sujet(el,L,o){ brancher(el); css(); el.hidden=false; el.classList.add("no-pf","pfCh"); var s=SUJ[o.sujet]||(SUJ[o.sujet]={}), dans=petit.matches, x=L.filter(function(y){ return y.cle===s.cle; })[0]||L.filter(function(y){ return ACT.test(y.e.st); })[0]||null, u=etat((x?x.cle:"")+"|"+o.sujet);
  el._x={L:L,o:o,u:u,type:"s",x:x,C:x&&x.C}; var ou=Object.assign({},o,{cle:x&&x.cle});
  var li=function(y){ var e=y.e, on=y===x, g=signe(e), m=ACT.test(e.st)&&!on?e.mot||e.t:e.mot; return '<li class="pcE '+g[0]+(on?" on":"")+'" style="--co:'+coul(e.i)+'"><button type="button" data-a="famille" data-k="'+esc(y.cle)+'"'+(on?' aria-current="step"':"")+'>'+(g[0]&&!(on&&!FINI.test(e.st))?'<span class="pcD '+g[0]+'">'+ic(g[1])+'</span>':'<span class="pcD pcAv">'+esc(y.ini)+'</span>')+'<span class="pcX"><b>'+esc(y.nom)+'</b>'+(m?'<small>'+fr(m)+'</small>':"")+'</span></button>'+(on&&dans?carte(e,y.C,ou,u,y):"")+'</li>'; };
  var fin=coque(o.i,tete("oui",fr("C'est bon"),fr(L.length?"Rien d'autre à faire ici aujourd'hui":"Personne pour l'instant"))+(o.suite?'<a class="pcB p" href="'+esc(o.suite.href)+'">'+fr(o.suite.l)+'</a>':""),"fin","repos"), c=x?carte(x.e,x.C,ou,u,x):fin;
  mettre(el,'<div class="pcG"><ol class="pcL">'+(dans&&!x?'<li class="seul">'+c+'</li>':"")+L.map(li).join("")+'</ol>'+(dans?"":'<div class="pcY">'+c+'</div>')+'</div>',u,x&&x.e,o.sujet+"|"+(x?x.cle+x.e.id:"")); }

 function message(el,m){ brancher(el); css(); el.hidden=false; el.classList.add("no-pf","pfCh"); el._x=null; var h='<div class="pcG un"><div class="pcY">'+coque(m.i||"horloge",tete(m.i||"horloge",fr(m.t),fr(m.s))+(m.b?'<a class="pcB p" href="'+esc(m.b.href)+'"'+(m.b.a?' data-m="'+esc(m.b.a)+'"':"")+'>'+fr(m.b.l)+'</a>':""),"fin","message")+'</div></div>'; if(el._h!==h){ el.innerHTML=h; el._h=h; el._k="message"; } }

 /* ---------- les gestes ---------- */
 function brancher(el){ if(el._pf) return; el._pf=1;
  el.addEventListener("input",function(ev){ var i=ev.target.closest("input[data-ch]"), x=el._x, e=x&&(x.type==="s"?x.x&&x.x.e:courant(x.C,x.o,x.u)); if(!i||!e) return; var v=x.u.val[e.cle]||(x.u.val[e.cle]={}); v[i.dataset.ch]=i.value; majPoser(el,x); if(x.u.err){ x.u.err=""; var p=el.querySelector(".pcEr"); if(p) p.textContent=""; el._h=""; } });
  el.addEventListener("keydown",function(ev){ var i=ev.target.closest&&ev.target.closest("input[data-ch]"); if(!i||ev.key!=="Enter") return; ev.preventDefault(); if(i.dataset.ch==="nom") ajouter(el,i.value); else if(!(window.PFMASK&&PFMASK.suivant&&PFMASK.suivant(i))){ var b=el.querySelector(".pcB.p"); if(b) b.focus(); } });   /* 29/12/2026 : Entrée = case suivante ; après la dernière, le bouton est prêt (une 2e fois Entrée le touche), il ne part plus tout seul */
  el.addEventListener("click",function(ev){ var b=ev.target.closest("[data-a],a"); if(!b||!el.contains(b)) return; var x=el._x;
   /* le 2e clic d'un double clic ne répond pas à la carte suivante */
   if(el._garde&&Date.now()<el._garde){ ev.preventDefault(); ev.stopPropagation(); return; }
   var a=b.dataset.a; if(!a||!x) return; ev.preventDefault(); var u=x.u, C=x.C, e=x.type==="s"?x.x&&x.x.e:courant(C,x.o,u), v=b.dataset.v, voir=function(){ el._foc=el._foc||1; refaire(el); };
   if(a==="voir"){ if(x.type==="s") return; u.voir=b.dataset.k; u.v=null; u.pose=null; u.force=null; u.err=""; u.neuf=null; if(C.par[u.voir]&&FINI.test(C.par[u.voir].st)) u.faits=u.faits||C.par[u.voir].q===x.o.moi; return voir(); }
   if(a==="tard"){ u.tard=!u.tard; el._foc=0; return refaire(el); }
   if(a==="famille"){ SUJ[x.o.sujet].cle=b.dataset.k; el._foc=1; return refaire(el); }
   if(a==="verrou"){ u.v=u.v===v?null:v; u.voir=null; u.pose=null; return voir(); }
   /* 29/12/2026 : « Fait » sur la ligne même, sans l'ouvrir */
   if(a==="vite"){ var ev2=C.par[b.dataset.k]; return ev2&&ev2.b?lancer(el,ev2,ev2.viteG||ev2.b,{}):undefined; }
   if(a==="fermer"){ var vf=C.V[v||u.vv]||e&&C.V[e.v]; return vf&&vf.fermer?lancer(el,{id:vf.id,cle:"et:ferme"},vf.fermer,{}):undefined; }
   if(a==="faits"||a==="autres"){ u[a]=!(b.getAttribute("aria-expanded")==="true"); if(!u[a]&&u.voir&&C.par[u.voir]&&(a==="faits"?FINI.test(C.par[u.voir].st):C.par[u.voir].q!==x.o.moi)) u.voir=null; return refaire(el); }
   if(a==="retour"){ u.pose=null; return voir(); }
   if(a==="loi"){ u.pose="loi"; return refaire(el); }
   if(a==="rouvrir") return lancer(el,{id:"fin",cle:"fin"},{a:"rouvrir"},{});
   if(!e) return;
   if(a==="force"){ if(e.st==="plus"&&(!e.modif||e.repris)) return lancer(el,e,{a:"rep",rep:"annule"},{},true); u.force=e.id; u.voir=e.id; return voir(); }
   if(a==="changer"){ u.sel[e.cle]=(e.saisie.sel||[]).slice(); return refaire(el); }
   if(a==="plusnom"){ u.plus=true; el._foc="nom"; return refaire(el); }
   if(a==="puce"){ var s=selDe(e,u).slice(), i=s.indexOf(v), un=e.saisie.type==="rdv"||e.groupe&&e.groupe.acc; if(un) s=i>=0?[]:[v]; else if(i>=0) s.splice(i,1); else s.push(v); u.sel[e.cle]=s; u.err=""; refaire(el); var r=[].filter.call(el.querySelectorAll('[data-a="puce"]'),function(y){ return y.dataset.v===v; })[0]; if(r) r.focus({preventScroll:true}); return; }
   if(a==="rep"){ var sk=b.dataset.k; u.sel[e.cle]=(u.sel[e.cle]||[]).filter(function(y){ return y.indexOf(sk+"=")!==0; }).concat(sk+"="+v); u.err=""; refaire(el); var rb=el.querySelector('.pcK [data-k="'+sk+'"][data-v="'+v+'"]'); if(rb) rb.focus({preventScroll:true}); return; }
   if(a==="autrequi"){ var sq=selDe(e,u).slice(), iq=sq.indexOf(b.dataset.de); if(iq>=0) sq.splice(iq,1,v); u.sel[e.cle]=sq; u.err=""; refaire(el); var rq=[].filter.call(el.querySelectorAll('[data-a="puce"]'),function(y){ return y.dataset.v===v; })[0]; if(rq) rq.focus({preventScroll:true}); return; }
   if(a==="pourquoi"){ var W=u.val[e.cle]||(u.val[e.cle]={}); W.motif=b.getAttribute("aria-pressed")==="true"?"":v; W.motifDe=b.dataset.de; u.err=""; var er0=el.querySelector(".pcEr"); if(er0) er0.textContent=""; majPoser(el,x); var r0=[].filter.call(el.querySelectorAll('[data-a="pourquoi"]'),function(y){ return y.dataset.v===v; })[0]; if(r0) r0.focus({preventScroll:true}); return; }
   if(a==="telok"||a==="plutot"){ var V=u.val[e.cle]||(u.val[e.cle]={}), c=a==="telok"?"ok_"+v:b.dataset.ch; V[c]=a==="telok"?(V[c]==="1"?"":"1"):v; var ci=el.querySelector('input[data-ch="'+c+'"]'); if(ci) ci.value=v; u.err=""; majPoser(el,x); return; }
   if(a==="choix") return lancer(el,e,e.choix,{v:v});
   if(a==="revenir") return lancer(el,e,{a:"rep",rep:"tard"},{jusqu:v,dit:S(b.textContent)});
   if(a==="motif") return lancer(el,e,{a:"rep",rep:"non"},{pq:v});
   if(a==="prefMail") return lancer(el,e,{a:"pref",cas:"delai"},{});
   if(a==="prefDem") return lancer(el,e,{a:"obs",q:"prefDem",m:"jour="+e.cle.replace(/^delai:/,"")},{});
   if(a==="prefOk") return lancer(el,e,{a:"rep",rep:"fait"},{});
   if(a==="corriger"||a==="jeter") return lancer(el,e,{a:a},{});
   if(a==="acc"){ var ac=(e.accords||[])[+b.dataset.i]; return ac&&ac.a?lancer(el,e,ac.a,{}):undefined; }
   var g=a==="b"?e.b:a==="sous"?((e.alt[+S(u.pose)[1]]||{}).L||[])[+b.dataset.i]:b.dataset.i==="s"?e.sortie:e.alt[+b.dataset.i]; if(!g) return;
   if(g.a==="suite"){ u.pose="s"+b.dataset.i; u.err=""; return voir(); }
   if(/^(plus|non|aide|jeter|prefet)$/.test(g.a)){ u.pose=g.a; u.err=""; return voir(); }
   /* tout poser : le 1er toucher montre les heures proposées si elles ne se voient pas encore, le suivant les pose */
   if(g.a==="poser"&&!u.pose){ var z=el.querySelector(".pcO1"), vu=z&&!z.hidden, pl=majPoser(el,x), vv=u.val[e.cle]||{}, ko=!pl?"Un instant…":!pl.pret?(!(window.PFMASK&&PFMASK.lire(S(vv.jour||(el.querySelector('input[data-ch="jour"]')||{}).value)))?"Quel jour ?":"Quelle heure ?"):pl.bloc||(!window.PFPOSER.dates(pl).length?"Il manque une heure.":pl.max?"Choisissez un autre porteur.":pl.motifKo?"Dites pourquoi vous gardez ces horaires.":"");
    if(ko){ u.err=ko; var pe=el.querySelector(".pcEr"); if(pe) pe.textContent=pl&&pl.bloc?"":ko; var f1=el.querySelector('input[data-ch="'+(/heure \?/.test(ko)&&!(pl&&pl.pret)?"heure":"jour")+'"]'); if(!(pl&&pl.pret)&&f1) f1.focus(); return; }
    if(!vu) return; return lancer(el,e,g,Object.assign({},vv,{pl:pl,L:window.PFPOSER.dates(pl),sel:pl.ferme?[]:selDe(e,u).slice()})); }
   var val=Object.assign({},u.val[e.cle]); el.querySelectorAll("input[data-ch]").forEach(function(i){ val[i.dataset.ch]=i.value; }); val.sel=selDe(e,u).slice(); if(e.saisie&&e.saisie.type==="choix") val.rep=repDe(e.saisie,val.sel);
   var er=a==="b"?verifier(e,g,val,x.o.now||new Date()):"", sg=""; u.sur=er?"":u.sur;
   /* une règle à dire avant d'enregistrer (lib/regles.js) : on la dit une fois, le 2e toucher enregistre quand même */
   if(!er&&a==="b"&&x.o.avis){ var av=x.o.avis(e,g,val); sg=av?e.cle+"|"+(+val.q||"")+"|"+val.sel.join(","):""; if(av&&!(u.err&&u.sur===sg)){ er=av; u.sur=sg; } }
   if(er){ u.err=er; el._h=""; refaire(el); var j=el.querySelector("input[data-ch]"), p=el.querySelector(".pcB.p"); if(p) p.classList.add("sec"); if(j) j.focus(); return; }
   lancer(el,e,g,val); }); }
 function ajouter(el,v){ var x=el._x, e=x&&(x.type==="s"?x.x&&x.x.e:courant(x.C,x.o,x.u)), n=S(v).replace(/^./,function(c){ return c.toUpperCase(); }); if(!e) return; x.u.plus=false; if(n){ var s=selDe(e,x.u).slice(); if(s.indexOf(n)<0) s=e.groupe&&e.groupe.acc?[n]:s.concat(n); x.u.sel[e.cle]=s; if(x.o.gens&&x.o.gens.indexOf(n)<0) x.o.gens.push(n); } if(x.u.val[e.cle]) delete x.u.val[e.cle].nom; refaire(el); }
 /* avant d'enregistrer : ce qui manque, en deux mots */
 function verifier(e,g,v,now){ var h=function(){ return window.PFMASK&&/^\s*\d{1,2}\s*(h|:|H)?\s*\d{0,2}\s*$/.test(S(v.heure))&&+S(v.heure).match(/\d{1,2}/)[0]<24; }, j=function(){ return window.PFMASK&&PFMASK.lire(S(v.jour).replace(/\/$/,"")); };
  if(g.a==="dates"){ if(!(e.saisie.jour||j())) return "Quel jour ?"; if(!h()) return "Quelle heure ?"; v.q=joindre(e.saisie.jour||j(),v.heure); }   /* 28/12/2026 (l'agence : « c'était hier, la famille on l'a reçue aujourd'hui, c'est bloquant ») : un jour passé est accepté, il compte comme fait (chemin-dossier.js, dates) */
  if(g.a==="rdv"){ if(!j()) return "Quel jour ?"; if(!h()) return "Quelle heure ?"; v.q=joindre(j(),v.heure); var a=e.saisie.avant; if(a&&(a.avecH?v.q>=a.q:O.nJours(v.q,a.q)>0)) return a.t; if(!v.sel.length) return "La police ou la mairie ?"; }
  if(g.a==="choix"){ var mq=e.saisie.L.filter(function(x){ return !x.su&&!v.rep[x.k]; }); if(mq.length) return "Il manque : "+mq.map(function(x){ return x.court; }).join(", ")+"."; }
  if(g.a==="porteurs"&&!v.sel.length) return e.groupe&&e.groupe.acc?"Qui accompagne ?":"Qui y va ?";
  return ""; }
 function joindre(j,h){ var q=new Date(j), m=S(h).match(/(\d{1,2})\D*(\d{0,2})/); q.setHours(+m[1],+(m[2]||0),0,0); return q; }
 /* une réponse part : la carte suivante arrive tout de suite ; si l'enregistrement échoue, elle revient avec ce qui était tapé */
 function lancer(el,e,g,v,rester){ if(el._run) return; var x=el._x, u=x.u, av={voir:u.voir,v:u.v,pose:u.pose,force:u.force}; el._run=true; u.occ=e.id; u.err=""; refaire(el);
  u.voir=rester?e.id:null; u.v=null; u.pose=null; u.force=null; u.plus=false; u.neuf=e.id; el._foc=1; if(x.type==="s"&&!rester) SUJ[x.o.sujet].cle=null;
  Promise.resolve().then(function(){ return x.o.agir(e,g,v,x.type==="s"?x.x:null); }).then(function(r){ el._run=false; u.occ=null;
    if(r===false){ Object.assign(u,av); u.neuf=null; if(x.type==="s") SUJ[x.o.sujet].cle=x.x&&x.x.cle; } else { delete u.val[e.cle]; delete u.sel[e.cle]; el._garde=Date.now()+350; } el._foc=el._foc||(r===false?null:1); refaire(el); },
   function(er){ el._run=false; u.occ=null; Object.assign(u,av); u.neuf=null; u.err=er&&er.dit||"Pas enregistré : vérifiez la connexion et réessayez."; if(x.type==="s") SUJ[x.o.sujet].cle=x.x&&x.x.cle; el._h=""; refaire(el); console.warn("chemin",er); }); }

 /* ===================== la mise en forme ===================== */
 var CSS=`@media screen{
 &{display:block;color:#1d2b4a;font-size:17px;line-height:1.4;margin:0 0 22px;--doux:#53637d;--trait:#e4e7ee;--bT:#0062c4}
 & *{box-sizing:border-box}& svg{width:24px;height:24px;flex:none;display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 & :is(ol,ul){list-style:none;margin:0;padding:0}& :is(h2,h3,p,blockquote){margin:0;border:0;background:none}& :is(em,i){font-style:normal}& button{font:inherit;color:inherit;cursor:pointer;text-align:left;border:0;background:none;padding:0;margin:0;width:auto;min-height:0;box-shadow:none}
 & :focus-visible{outline:3px solid #8cc0f7;outline-offset:3px}& :is(h2,h3):focus{outline:0}
 & .pcG{display:grid;grid-template-columns:minmax(300px,5fr) minmax(0,8fr);gap:22px;align-items:start}& .pcG.un{grid-template-columns:minmax(0,1fr)}& .pcY{position:sticky;top:18px;min-width:0}
 /* le chemin */
 & .pcL{background:#fff;border-radius:28px;box-shadow:0 1px 2px rgba(29,43,74,.05),0 6px 22px rgba(29,43,74,.06);padding:14px 12px}
 & .pcL>li{position:relative;isolation:isolate}& .pcL>li>button{display:flex;align-items:center;gap:16px;width:100%;min-height:62px;padding:8px 14px;border-radius:18px;transition:background .15s}
 & :is(.pcE,.pcV)::before{content:"";position:absolute;z-index:1;left:34px;top:0;bottom:0;width:4px;background:#dfe4ed;pointer-events:none}& :is(.pcE.v,.pcV.open)::before{background:#a9e3b9}& .pcL>li:first-child::before{top:50%}
 & .pcD{position:relative;z-index:2;flex:none;width:44px;height:44px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--co) 13%,#fff);color:var(--co)}& .pcD svg{width:25px;height:25px}
 & .pcD.v{background:#e3f6e9;color:#187a33}& .pcD.v svg{stroke-width:2.6}& .pcD.a{background:#fff1dc;color:#b45f00}& .pcD.m{background:#e6daf3;color:#7a34a6}& .pcD:is(.g,.n){background:#e9edf4;color:#6b7789}
 & .pcX{flex:1;min-width:0}& .pcX b{display:block;font-size:18px;font-weight:700;letter-spacing:-.01em;line-height:1.25}& .pcX small{display:block;font-size:15.5px;font-weight:400;color:var(--doux);margin-top:1px;line-height:1.3}
 & .pcE:is(.v,.n) .pcX b{color:var(--doux);font-weight:600}& .pcE.a .pcX small{color:#8f4a00}& .pcE.g .pcX b{color:#6b7789;font-weight:600}
 & .pcE.on>button{background:#eef5ff}& .pcE.on .pcX b{font-weight:800;color:#1d2b4a}& .pcE.on .pcD:not(.v,.a,.g,.n,.pcAv){background:linear-gradient(160deg,color-mix(in srgb,var(--co) 78%,#fff),var(--co));color:#fff}
 & .pcV>button{margin:8px 0;background:#eef0f5;min-height:68px}& .pcV .pcD{background:#fff}& .pcV.open>button{background:#eaf8ee}& .pcV.open .pcX small{color:#187a33;font-weight:600}& .pcV.att>button{background:#fff6e6}& .pcV.att .pcX small{color:#8f4a00;font-weight:600}& .avecV>button:first-child{padding-right:104px}& .pcL>li>button.pcVi{position:absolute;z-index:4;right:12px;top:50%;transform:translateY(-50%);display:flex;justify-content:center;width:auto;min-width:76px;min-height:44px;margin:0;padding:6px 16px;border-radius:14px;background:#fff;color:var(--bT);font-weight:700;font-size:17px;box-shadow:inset 0 0 0 1.5px #c9d8ee}& .pcV>button[aria-current]{box-shadow:inset 0 0 0 2.5px #9aa6bb}
 & .pcS{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:8px 18px 12px;color:#7d889b}& .pcS span{font-size:16px;font-weight:600;margin-right:2px}& .pcS i{display:inline-flex}
 & .pcA{margin-top:8px}& .pcA>button{background:#f4effa}& .pcA>button b{color:#5b2a80}& .pcA ul{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;padding:8px 4px 6px}& .pcA ul button{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:4px 10px;border-radius:12px;font-size:16px;line-height:1.25;color:var(--doux)}& .pcA ul svg{width:20px;height:20px}& .pcA .f button{color:#187a33}& .pcA ul button[aria-current]{background:#efe6f8;font-weight:700;color:#5b2a80}
 & .pcW{color:#9aa6bb;transition:transform .2s}& [aria-expanded=true] .pcW{transform:rotate(90deg)}& .pcW svg{width:22px;height:22px;stroke-width:2.2}
 /* la carte */
 & .pcC{scroll-margin-top:84px;position:relative;overflow:hidden;padding:42px 46px 32px;border-radius:32px;background:linear-gradient(180deg,color-mix(in srgb,var(--co) 9%,#fff),#fff 60%);box-shadow:0 2px 4px rgba(29,43,74,.05),0 18px 50px rgba(29,43,74,.12)}
 & .pcC>*{position:relative}& .pcF{position:absolute;right:-56px;top:-46px;color:var(--co);opacity:.1;pointer-events:none}& .pcF svg{width:300px;height:300px;stroke-width:.9}
 & .pcQ{flex:none;width:80px;height:80px;border-radius:24px;display:inline-flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,color-mix(in srgb,var(--co) 76%,#fff),var(--co));box-shadow:0 8px 20px color-mix(in srgb,var(--co) 30%,transparent)}& .pcQ svg{width:46px;height:46px;stroke-width:1.6}
 & .pcAv{flex:none;border-radius:50%;background:#e6e5fb;color:#4240b8;font-weight:700;font-size:16px;display:inline-flex;align-items:center;justify-content:center}& .pcH .pcAv{width:80px;height:80px;font-size:27px}
 & .pcH{display:flex;align-items:center;gap:24px;margin-bottom:26px}& .pcH>div{min-width:0}& .pcH h2{font-size:33px!important;font-weight:800!important;letter-spacing:-.03em;line-height:1.13;color:#1d2b4a;text-wrap:balance}& .pcH p{margin-top:8px;font-size:19px;line-height:1.4;color:var(--doux)}& .pcH p b{color:#1d2b4a}
 & .pcT{display:inline-flex;align-items:center;gap:6px;padding:4px 13px 4px 9px;border-radius:99px;font-weight:600;font-size:16px;margin:0 0 8px;background:#fff1dc;color:#8f4a00}& .pcT svg{width:19px;height:19px}& .pcT.v{background:#efe6f8;color:#7a34a6}
 & .pcB{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:8px 22px;border-radius:16px;background:#fff;color:var(--bT);font-weight:600;font-size:17.5px;line-height:1.2;text-align:center;text-decoration:none;box-shadow:inset 0 0 0 1.5px #d5d9e2;transition:background .15s,transform .1s}& .pcB:active{transform:scale(.985)}
 & .pcB.p{display:flex;width:100%;min-height:66px;padding:10px 32px;border-radius:20px;background:#0071e3;color:#fff;font-size:21px;box-shadow:0 8px 22px rgba(0,113,227,.26)}& .pcB[disabled]{opacity:.6;cursor:default}& .pcB.r{color:#b3261e}
 & :is(.pcB.l,.pcLn){display:inline-flex;align-items:center;box-shadow:none;background:none;min-height:44px;padding:4px 6px;font-size:17px;font-weight:600;color:var(--bT);text-decoration:none}& .pcLn{margin:12px 0 -8px -6px;color:#5f6b7f}& .pcLn.d{float:right;margin-right:-6px;color:var(--bT)}
 & .pcSu{display:grid;gap:10px;margin:14px 0 8px}& .pcSu>*{display:flex;align-items:center;gap:14px;width:100%;min-height:68px;padding:12px 16px 12px 20px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1.5px #d5d9e2;color:#1d2b4a;text-decoration:none}& .pcSu span{flex:1;min-width:0}& .pcSu b{display:block;font-size:19px;font-weight:700;color:var(--bT);line-height:1.25}& .pcSu small{display:block;margin-top:2px;font-size:16px;color:var(--doux);line-height:1.3}& .pcSu svg{width:20px;height:20px;color:#9aa6bb}
 & .pcAl{display:flex;flex-wrap:wrap;gap:12px;margin-top:16px}& .pcAl:empty{display:none}
 & .pcC blockquote{padding:18px 22px;border-radius:20px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--trait);font-size:20px;line-height:1.45;font-weight:500;margin:0 0 22px;text-wrap:pretty}
 & .pcTel{display:inline-flex;align-items:center;gap:12px;min-height:48px;margin:0 0 14px;color:var(--bT);font-weight:700;font-size:22px;text-decoration:none}& .pcTel svg{width:28px;height:28px}& .pcTel small{display:block;font-size:16px;font-weight:500;color:var(--doux)}
 & .pcI{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:0 0 20px}& .pcI.un{grid-template-columns:minmax(0,1fr)}& .pcI label{display:block;font-weight:600;font-size:17px;color:var(--doux)}
 & input[data-ch]{display:block;width:100%;height:64px;margin:8px 0 0;padding:0 20px;border:1.5px solid #cfd4de;border-radius:18px;background:#fff;color:#1d2b4a;font-size:25px;font-weight:600;letter-spacing:.01em;box-shadow:none}& input[data-ch]:focus{outline:3px solid #b9d9fb;border-color:#0071e3}
 & .pcP{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 22px}& .pcP>button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:58px;min-height:56px;padding:8px 22px;border-radius:17px;background:#fff;box-shadow:inset 0 0 0 1.5px #cfd4de;font-weight:600;font-size:18.5px;text-align:center;line-height:1.2}& .pcP>button[aria-pressed=true]{background:#eef5ff;box-shadow:inset 0 0 0 2.5px #0071e3;color:var(--bT)}& .pcP svg{width:21px;height:21px;stroke-width:2.6}& .pcP>input[data-ch]{width:170px;height:56px;margin:0;font-size:19px}
 & .pcK{display:grid;gap:10px;margin:0 0 22px}& .pcK>li{display:flex;align-items:center;gap:10px 16px;flex-wrap:wrap;min-height:72px;padding:10px 12px 10px 20px;border-radius:20px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--trait)}& .pcK b{flex:1 1 150px;font-size:19px;font-weight:700;line-height:1.25}& .pcK>li.f{min-height:60px;padding-left:12px;flex-wrap:nowrap}& .pcK>li.f b{flex:0 1 auto}& .pcK em{margin-left:auto;color:var(--doux);font-size:16.5px;text-align:right;padding-right:8px}
 & .pcA .pcK{grid-template-columns:minmax(0,1fr);gap:10px;padding:0}& .pcK div{display:flex;gap:4px;padding:4px;border-radius:16px;background:#eef0f5}& .pcK div button{display:inline-flex;align-items:center;justify-content:center;min-width:66px;min-height:46px;padding:6px 16px;border-radius:12px;font-weight:600;font-size:17.5px;line-height:1.15;text-align:center;color:#3d4a63;transition:background .15s}& .pcK div button[aria-pressed=true]{background:#fff;color:var(--bT);box-shadow:0 1px 4px rgba(29,43,74,.18),inset 0 0 0 2px #0071e3}
 & .pcJ{display:grid;gap:0;margin:0 0 22px;border-radius:22px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--trait)}& .pcJ>li{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:4px 14px;padding:12px 18px;border-top:1.5px solid var(--trait)}& .pcJ>li:first-child{border-top:0}& .pcJ>li[hidden],& .pcJ [hidden],& [hidden].pcO1,& .pcO1 [hidden]{display:none!important}& .pcJ p b{display:block;font-size:19px;font-weight:700;line-height:1.25}& .pcJ small{display:block;font-size:16px;color:var(--doux);line-height:1.3}& .pcJ em{font-size:19px;font-weight:600;text-align:right}
 & .pcJi{display:grid;grid-template-columns:148px 112px;gap:8px}& .pcJi input[data-ch]{height:52px;margin:0;padding:0 10px;font-size:19px;border-radius:14px;text-align:center}
 & .pcTe{grid-column:2/-1;justify-self:start;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:6px 16px 6px 12px;border-radius:14px;background:#fff1dc;color:#8f4a00;font-weight:600;font-size:16px}& .pcTe.v{background:#e3f6e9;color:#187a33}& .pcTe svg{width:20px;height:20px}
 & .pcQe h3{font-size:18px;font-weight:600;color:var(--doux);margin:0 0 10px}& .pcP>button.pris:not([aria-pressed=true]){background:#f4f5f8;color:#6b7789}& .pcP>button small{font-size:14px;font-weight:600;color:#8f4a00;margin-left:2px}
 & .pcAl1{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 16px;padding:14px 18px;margin:0 0 14px;border-radius:18px;background:#fff1dc;color:#8f4a00;font-weight:600;font-size:17.5px}& .pcAl1 p{flex:1 1 240px}& .pcMo p{flex:1 1 100%}& .pcMo small{display:block;margin-top:6px;font-size:16px;font-weight:500}& .pcMo h4{flex:1 1 100%;margin:0;font-size:16px;font-weight:600}& .pcMo div:empty{display:none}& .pcMo div{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:10px}& .pcMo .pcB[aria-pressed=true]{background:#eef5ff;box-shadow:inset 0 0 0 2.5px #0071e3;color:var(--bT)}& .pcAl1.r{background:#fde8e6;color:#b3261e}
 & .pcG2{display:flex;align-items:center;gap:12px;margin:0 0 20px;font-size:20px;color:var(--doux)}& .pcG2 b{color:#1d2b4a}& .pcM{margin:0 0 20px;color:var(--doux)}
 & .pcR h3{font-size:21px;font-weight:700;margin-bottom:14px}& .pcR .pcP{margin-bottom:6px}& .pcLoi{margin-top:16px;padding:16px 20px;border-radius:18px;background:#f5f7fb}& .pcLoi b{display:block;font-size:18px;font-weight:600}& .pcLoi small{display:block;margin-top:6px;font-size:15.5px;color:var(--doux)}
 & .pcO{counter-reset:q;display:grid;gap:10px;margin:0 0 10px}& .pcO li{counter-increment:q;position:relative;padding:14px 18px 14px 64px;border-radius:18px;background:#f5f7fb;font-size:18.5px;font-weight:600}& .pcO li::before{content:counter(q);position:absolute;left:14px;top:50%;width:36px;height:36px;margin-top:-18px;border-radius:50%;background:#e6e5fb;color:#4240b8;font-weight:700;display:flex;align-items:center;justify-content:center}
 & .pcEr{color:#b3261e;font-weight:600;font-size:18px}& .pcEr:not(:empty){margin:0 0 12px}
 & .pcPi{display:flex;flex-wrap:wrap;gap:8px;margin:-4px 0 22px}& .pcPi .nb{display:none!important}& .pcPi li{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:5px 14px;border-radius:12px;background:#f2f4f9;color:#3c4a66;font-size:16.5px;font-weight:600}& .pcPi .f{background:#e3f6e9;color:#187a33}& .pcPi .m{background:#fff0dc;color:#8a4b00}& .pcPi svg{width:18px;height:18px;stroke-width:2.6}& .pcPi small{font-size:13.5px;font-weight:700;color:#4240b8;background:#e6e5fb;border-radius:7px;padding:1px 7px}
 & .pcEr.doux:not(:empty){display:flex;padding:14px 18px;border-radius:18px;background:#fff1dc;color:#8f4a00}& .pcT.r{background:#fde8e6;color:#b3261e}
 & .pcU{margin:-4px 0 24px;display:grid;gap:10px}& .pcU>li:not(:has(>button)),& .pcU>li>button{display:grid;grid-template-columns:auto auto minmax(0,1fr);align-items:center;gap:2px 14px;width:100%;min-height:66px;padding:10px 20px 10px 12px;border-radius:20px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--trait)}& .pcU b{font-size:19px;font-weight:700}& .pcU em{color:var(--doux);font-size:16.5px;text-align:right}& .pcU .f{opacity:.8}& .pcU button em{color:var(--bT);font-weight:600}
 @media(hover:hover){& .pcB:hover{background:#f6f9ff}& .pcB.p:hover{background:#0068d2}& :is(.pcB.l,.pcLn):hover{background:none;text-decoration:underline}& .pcL>li>button:hover{background:#f6f8fc}& .pcV.att>button:hover{background:#ffefd3}& .pcL>li>button.pcVi:hover{background:#f0f6ff}& .pcE.on>button:hover{background:#eef5ff}& .pcV>button:hover{background:#e8ebf2}& .pcV.open>button:hover{background:#e2f5e8}& .pcA>button:hover{background:#efe6f8}& .pcA ul button:hover{background:#f8f4fc}& .pcP>button:hover{background:#f6f9ff}& .pcU button:hover{background:#f6f9ff}}
 @media(prefers-reduced-motion:no-preference){& .pcC.entre{animation:pcEntre .36s cubic-bezier(.2,.8,.25,1) both}& .pcR{animation:pcMonte .24s ease-out both}& .pcN .pcD{animation:pcPop .5s cubic-bezier(.3,1.6,.5,1) both}& .sec{animation:pcSec .36s}}
 @media(max-width:1100px){& .pcG{grid-template-columns:minmax(260px,2fr) minmax(0,3fr);gap:16px}& .pcC{padding:30px 28px 24px}& .pcH h2{font-size:28px!important}}
 @media(max-width:820px){&{font-size:16px;margin-bottom:16px}& .pcG{display:block}& .pcY{position:static}& .pcL{padding:4px 0;background:none;box-shadow:none}& .pcL>li>button{min-height:58px;padding:7px 10px}& :is(.pcE,.pcV)::before{left:30px;background:#dfe3ec}& .pcE.on::before{display:none}& .pcE.on>button:not(:only-child){display:none}& :is(.pcE.on,.seul,.pcV,.pcA) .pcC{margin:6px 0 14px;z-index:3}& .pcV>button{background:#e7eaf1}& .pcA ul{grid-template-columns:1fr}& .pcE.tot>button{min-height:46px}& .pcE.tot .pcD{width:34px;height:34px;margin:0 5px}
  & .pcC{padding:24px 18px 18px;border-radius:26px}& .pcF{right:-46px;top:-40px}& .pcF svg{width:200px;height:200px}& .pcH{gap:14px;margin-bottom:16px}& .pcH h2{font-size:24px!important;letter-spacing:-.02em}& .pcH p{font-size:16.5px;margin-top:4px}& .pcQ,& .pcH .pcAv{width:56px;height:56px;border-radius:17px}& .pcH .pcAv{border-radius:50%;font-size:19px}& .pcQ svg{width:33px;height:33px}
  & .pcC blockquote{font-size:18px;padding:15px 16px;margin-bottom:18px}& .pcB{font-size:16.5px;padding:8px 12px}& .pcB.p{min-height:62px;font-size:19.5px;padding:8px 16px}& .pcAl{gap:10px;margin-top:12px}& .pcAl .pcB{flex:1 1 calc(50% - 10px)}& .pcI{gap:12px}& input[data-ch]{height:58px;font-size:22px;padding:0 16px}& .pcPi{gap:6px;margin-bottom:18px}& .pcPi li{min-height:32px;padding:3px 10px;gap:5px;border-radius:10px;font-size:14.5px}& .pcPi svg{width:15px;height:15px}& .pcPi small{font-size:12px;padding:0 5px}& .pcPi .f{display:none}& .pcPi .nb{display:inline-flex!important}& .pcP{gap:10px}& .pcP>button{min-height:52px;font-size:17px;padding:8px 14px}& .pcR .pcP{display:grid;grid-template-columns:1fr 1fr}& .pcR .pcP>button:only-child{grid-column:1/-1}
  & .pcU>li:not(:has(>button)),& .pcU>li>button{grid-template-columns:auto minmax(0,1fr);padding:10px 14px 10px 10px}& .pcU b{font-size:17.5px}& .pcU em{grid-column:2;text-align:left;font-size:15.5px}& .pcU em:empty{display:none}& .pcU .pcD{grid-row:1/3}& .pcU b:has(+em:empty){grid-row:1/3}
  & .pcJ>li{grid-template-columns:36px minmax(0,1fr) auto;gap:6px 12px;padding:12px 14px}& .pcJ .pcD{width:36px;height:36px}& .pcJ .pcD svg{width:21px;height:21px}& .pcJ p b,& .pcJ em{font-size:17.5px}& .pcJi{grid-column:1/-1;grid-template-columns:3fr 2fr;margin-top:4px}& .pcJi input[data-ch]{height:52px;font-size:19px}& .pcTe{grid-column:1/-1}
  & .pcK>li:not(.f){display:block;padding:12px 10px 10px}& .pcK b{display:block;padding:0 6px 8px;font-size:18px}& .pcK>li.f b{padding:0}& .pcK div button{flex:1 1 0;min-width:0;padding:6px 4px;font-size:16.5px}& .pcK div button:last-child{flex:1.7 1 0}}
 }
 @keyframes pcEntre{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}@keyframes pcMonte{from{opacity:0;transform:translateY(10px)}}@keyframes pcPop{from{transform:scale(.4)}to{transform:none}}@keyframes pcSec{25%{transform:translateX(-7px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}
 @media print{.pfCh{display:none!important}}`;
 function css(){ if(document.getElementById("pfChCss")) return; var s=document.createElement("style"); s.id="pfChCss"; s.textContent=CSS.replace(/&/g,".pfCh:not(#pf):not(#pf_)"); document.head.appendChild(s); }

 window.PFCHEMIN={dessiner:dessiner,sujet:sujet,message:message,revenir:revenir,
  montrer:function(k,id){ var u=etat(k); u.voir=id; u.v=null; u.pose=null; u.force=null; u.err=""; }, porte:function(k,v){ var u=etat(k); u.v=v; u.voir=null; u.pose=null; }, ouvert:function(k){ return etat(k).voir; }, oublier:function(k){ delete ETAT[k]; }, famille:function(s,k){ (SUJ[s]||(SUJ[s]={})).cle=k; }};
})();
