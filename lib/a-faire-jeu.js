/* 21/12/2026 (l'agence, 12 h 31 et 12 h 36) : « À faire aujourd'hui » ne doit jamais faire peur, « il faut que ce soit vraiment un jeu ».
   - UNE ligne par défunt : son nom et UN bouton, la chose la plus pressée (29/12, l'agence : « diminuer le nombre de mots, le nombre de clics » ;
     avant, il fallait ouvrir la ligne puis toucher). On touche le nom : tout ce qu'il y a à régler s'ouvre dessous, comme le 28/12 ;
   - une barre « ✓ n faits aujourd'hui · m restent », un mot de félicitations à chaque chose réglée ;
   - quand tout est réglé : « Tout est fait. On est tranquille. »
   Rien n'est déplacé : chaque boîte (#fp, #fb, #fbDbl, #fbRap) garde ses lignes et ses boutons ; on les remet seulement dans l'ordre
   (CSS « order ») et on cache celles d'un défunt replié. 24/12 : « Faire › » ouvre le chemin de ce défunt quand ses choses y sont, et une
   réponse donnée là-bas (« Pas encore »…) vaut aussi ici (lib/chemin-accueil.js, chargé par l'accueil seulement). Les faits sont comptés sur ce poste et pour la personne choisie (« Qui êtes-vous ? »),
   jamais comparés entre collègues.
   29/12/2026 (l'agence : « c'est encore assez compliqué… on est surchargé là », dessin 1 « Une chose à la fois ») : À L'ÉCRAN, UNE SEULE CHOSE, la plus pressée,
   en grand, avec ses vrais boutons ; dessous « C'est fait » et « Plus tard ». La réponse donnée, la suivante arrive. « Voir les n autres » montre la liste
   d'avant, « Une chose à la fois » y ramène. Un délai légal ne se cache jamais : il garde sa ligne sous la carte, même remis à plus tard.
   Ne sont plus comptés pour aujourd'hui : « Urnes à relancer » (déjà dans « Appels et relances ») et le récap avant la veille. Les porteurs pas déclarés de
   plusieurs jours : une seule ligne. Le petit plus du jour (lib/petit-plus.js) attend que tout soit fait. */
(function(){
  "use strict";
  var EQUIPE={test:function(n){ return PFEQUIPE.membre(n); }};
  var NOM=/([A-ZÀ-Ý][a-zà-ÿ'’-]+(?:[ -][A-ZÀ-Ý][a-zà-ÿ'’-]+)* [A-ZÀ-ÝŒ][A-ZÀ-ÝŒ'’-]+(?: [A-ZÀ-ÝŒ][A-ZÀ-ÝŒ'’-]+)*)/g;
  var PORT="Porteurs", ouverts={}, equipe=null, voirF=false, gr=null, attente=0, dernierClic=0, avant=-1, UNE=null, vueK="", vueT=0, tient="", repondu="", voulu="", vouluT=0, occupe=false, DER=null;

  function jour(){ var d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
  function qui(){ try{ return localStorage.getItem("pfb_par")||""; }catch(e){ return ""; } }
  function cleJ(){ return "pfb_jeu:"+jour()+":"+qui(); }
  function lireJ(){ try{ return JSON.parse(localStorage.getItem(cleJ())||"{}"); }catch(e){ return {}; } }
  function ecrireJ(o){ try{ localStorage.setItem(cleJ(),JSON.stringify(o)); }catch(e){} }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }

  function boites(){ return [].slice.call(document.querySelectorAll(".haut .fb:not(#fbGrp)")); }
  function texte(x){ if(x.dataset.pfgT==null){ var b=x.querySelector("b"); x.dataset.pfgT=b?b.textContent:""; } return x.dataset.pfgT; }
  function nomDe(x){ if(x.dataset.alerte!=null) return ""; if(x.dataset.seul!=null) return "";   /* 24/12 : un message de l'équipe garde sa ligne, même s'il cite un nom */
    if(x.dataset.def) return x.dataset.def; var t=texte(x), m=t.match(NOM)||[]; for(var i=0;i<m.length;i++){ if(!EQUIPE.test(m[i])) return m[i]; }
    m=/(?:^| : )([a-zà-ÿ][a-zà-ÿ'’-]*(?:[ -][A-Za-zÀ-ÿ'’-]+)* [A-ZÀ-ÝŒ]{2,}[A-ZÀ-ÝŒ' ’-]*)(?: : |$)/.exec(t); return m?m[1].replace(/(^|[ -])([a-zà-ÿ])/g,function(x,a,b){ return a+b.toUpperCase(); }):""; }   /* 23/12 : « jerzy » = « Jerzy », une seule personne */
  function cle(x){ return (x.getAttribute("data-id")||"")+"|"+texte(x); }
  /* 21/12/2026 15 h 45 (l'agence : « seulement les 2-3 trucs à faire des dossiers qu'on a rentrés ») : « ✓ Tout le reste est fait » (lib/rappels.js)
     note les lignes d'alors comme déjà faites, pour toute l'agence. Jamais concernés : 🛡️ obsèques, 🧰 nouveaux dossiers et heures changées (#fb),
     📌 rappels de l'équipe (chacun a son ✓ Fait). Une ligne qui change (autre étape, autre mail) revient : c'est du nouveau. */
  var GARDE={fbEq:1,fbUrn:1,fbOub:1,fbMot:1,fbMai:1,fb:1,fbObs:1,fbGrp:1,fp:1};   /* 21/12 (grand audit 🟠 1-2) : 💌 familles à prévenir jamais mises de côté : elles restent jusqu'à l'envoi réel */
  GARDE.fbHom=1; GARDE.fbSbr=1;   /* 22/12 : le nom à Sarrebruck, jusqu'à l'envoi réel */
  GARDE.fbBon=1; GARDE.fbDem=1;   /* 29/12 : le bon du journal, jusqu'à la réponse */
  GARDE.fbCor=1;   /* 26/12 : une correction à envoyer, jusqu'à l'envoi réel */
  function zeroable(x,b){ return !GARDE[b.id]&&!x.classList.contains("rapZero")&&!/^((r|let|ref|pl):|urnes$)/.test(x.getAttribute("data-k")||"")&&!/pfg-(jeu|zen|t)\b/.test(x.className); }
  function cleZ(x,b){ texte(x); return b.id+"|"+x.dataset.pfgT.replace(/^Gravure finie : /,"Gravure terminée : ")+(b.id==="fbRap"?"|"+((x.querySelector("span")||{}).textContent||""):""); }   /* mails : l'objet compte (un autre mail du même expéditeur revient) ; ailleurs « demain » → « mar. 22 » ne doit pas faire revenir la ligne ; 24/12 : « Gravure finie » s'appelait « Gravure terminée », les lignes déjà mises de côté le restent */
  function aZeroter(){ var K=[]; boites().forEach(function(b){ [].slice.call(b.children).forEach(function(x){ if(x.nodeType===1&&x.tagName!=="SCRIPT"&&zeroable(x,b)) K.push(cleZ(x,b)); }); }); return K; }
  /* le petit nom de la chose, une fois rangée sous le défunt */
  /* 29/12/2026 (l'agence : « trop de petites annotations ») : une ligne peut donner son petit nom elle-même (data-court) ; son texte gris ne s'affiche alors que s'il compte vraiment (class="dit") */
  function court(x,nom){ var t=texte(x); if(x.dataset.court) return x.dataset.court; if(x._b&&x._b.id==="fbMot") return reste(t,nom);   /* 24/12 : le mot d'un collègue reste comme il l'a écrit (« la famille a posé une question » devenait « Fiche de mission ») */
    if(/^Pas au Planning/.test(t)) return "Pas au Planning"; if(/^Nom faux à Sarrebruck/.test(t)) return "Nom faux au crématorium"; if(/^Demander Sarrebruck/.test(t)) return "Demande au crématorium"; if(/^Bon à faire signer/.test(t)) return "Bon à faire signer";
    if(/rappel de demain/i.test(t)) return "Rappel de demain"; if(/récap/i.test(t)) return "Récap famille";
    if(/^Bon de travail/i.test(t)) return "Bon de travail"; if(/crémations? pour|inhumations? pour|doublon/i.test(t)) return "Doublon au Planning";
    var dm=/^(.+) à la demande de la famille/.exec(t); if(dm) return dm[1]+" demandé"+(/^(Gravure|Plaque)/.test(t)?"e":/^Fleurs/.test(t)?"es":"");   /* 23/12 : lib/services.js */
    if(/^Mail pas arrivé/i.test(t)) return "Mail pas arrivé"; if(/^Lettre à remettre/i.test(t)) return "Lettre à remettre"; if(/^Prendre des nouvelles/.test(t)) return "Prendre des nouvelles"; if(/^Laissez-passer de/.test(t)) return "Laissez-passer"; if(/^Obsèques d(e |')/.test(t)) return "Obsèques"+t.slice(t.lastIndexOf(" : ")); if(/^Acompte/i.test(t)) return /noter dans AVA/i.test(t)?"Acompte à noter dans AVA":"Acompte à trancher"; if(/^Sans réponse/i.test(t)||/^s:/.test(x.getAttribute("data-k")||"")) return "Mail sans réponse";
    return reste(t,nom); }
  function reste(t,nom){ var p=t.toLowerCase().indexOf(nom.toLowerCase()), c=(p<0?t:t.slice(0,p)+t.slice(p+nom.length)).replace(/\s*:\s*$/,"").replace(/^\s*:\s*/,"").replace(/\s+/g," ").trim(); return c? c.charAt(0).toUpperCase()+c.slice(1) : t; }
  /* un signe de couleur, rien d'écrit : l'heure est passée ou la limite légale est dépassée */
  function tard(x){ var l=Date.parse(x.dataset.lim||""); return (l&&l<Date.now())||/trop tard|hors délai|en retard/i.test(texte(x)); }
  function initiales(n){ return n.split(/\s+/).map(function(w){ return w.charAt(0); }).slice(0,2).join(""); }

  function rond(n){ return n===PORT?'<i>👷</i>':'<i class="pfg-av">'+esc(initiales(n))+'</i>'; }

  function toast(t){ var e=document.getElementById("pfgToast"); if(!e){ e=document.createElement("div"); e.id="pfgToast"; document.body.appendChild(e); }
    e.textContent=t; e.className="on"; clearTimeout(e._t); e._t=setTimeout(function(){ e.className=""; },2600); }

  /* 22/12/2026 (l'agence, « Faire, pas valider ») : 3 lignes à la fois, les plus pressées ; le reste derrière « Ensuite : n autres ».
     Le plus pressé : ce qui est proposé par un collègue, puis l'échéance du jour ou du lendemain, puis l'ordre ci-dessous. */
  /* 23/12/2026 16 h 46 (l'agence : « mettre un bon système en place, des choses pertinentes ») : LA RÈGLE.
     Une ligne est « pour aujourd'hui » si elle touche des obsèques d'ici 2 jours ouverts, ou une famille qui attend, ou la journée à finir.
     1. 👷🔔🕐🛡️🧰📅🔁 obsèques proches · 2. 📭📮⚱️💌🏛️ une famille (ou sa mairie) attend · 3. ⏳ qui l'a fait ? · 4. 💬📌 un mot, un rappel.
     Tout le reste est dans « Peut attendre ».
     29/12/2026 : ce qui a une heure aujourd'hui passe devant ; les porteurs à déclarer viennent après les obsèques du jour et du lendemain. */
  var ORDRE=["👷","🔔","🕐","🛡️","🧰","📅","🔁","🖨️","📨","📭","📮","⚱️","💌","🏛️","🏦","⏳","💬","📌","📞","🪦","🖼️","📬","📰","💶","👥"], liste=false, tout=false, GR={}, P=window.PFPLUS, CH=window.PFACCUEIL;
  function finie(x){ return x.dataset.suite==null&&((x.querySelector("i")||{}).textContent||"").trim()==="🪦"; }
  function presse(x,b){ if(x.dataset.alerte!=null) return -99; if(P&&P.aide(P.cle(x,b))) return -98; var k=x.getAttribute("data-k")||"", i=((x.querySelector("i")||{}).textContent||"").trim(), r=ORDRE.indexOf(i), l=Date.parse(x.dataset.lim||""), d=proche();
    if(b.id==="fbDem") return -97.5;   /* 29/12 : deux heures différentes se règlent AVANT de rappeler l'heure à la famille ou de sortir la fiche */
    if(/^port:/.test(k)) return 35; if(/^val:/.test(k)) return 34;   /* « qui l'a fait ? » : un toucher, juste avant de déclarer les porteurs */
     if(x.dataset.haut!=null) return -97; if(finie(x)) return 39;   /* 24/12 : une gravure finie s'annonce : juste après ce qui touche des obsèques proches */
    r=r<0?ORDRE.length:r; return (l<+soir(0)?-40:l<+d?2:40)+r; }
  /* la fin du 2e jour ouvert : le mercredi 23/12, jusqu'au lundi 28 (jeudi, puis le 25 et le 26 fériés) */
  function soir(n){ var d=n?P?P.matin(n):new Date(Date.now()+n*864e5):new Date(); d.setHours(24,0,0,0); return d; }
  function proche(){ return soir(2); }

  /* 23/12/2026 (l'agence : « je vois toujours plein de choses et je vois pas d'avancement ») : à l'écran, seulement ce qui est vraiment pour
     aujourd'hui (ou les 2 jours ouverts qui viennent). Le reste attend derrière « Peut attendre ». Dans le doute, c'est aujourd'hui. */
  var ATTEND=["⚱️","🖼️","🪨","📬","📰","📞","💌","💶","👥","📨"];
  /* 24/12 (l'agence : « une annonce à l'accueil quand la gravure elle est finie ») : 🪦 n'attend plus ; « Gravure à préciser » (data-suite), si */
  ORDRE.splice(ORDRE.indexOf("📞")+1,0,"🕊️"); ATTEND.push("🕊️");   /* 23/12 : prendre des nouvelles (lib/services.js), juste après les appels, jamais pressé */
  function auj(x,b){ if(x.tagName!=="DIV"||x.dataset.suite!=null) return false; if(P&&P.aide(P.cle(x,b))||x.dataset.haut!=null) return true;
    if(x.dataset.urnes!=null) return false;
    var l=Date.parse(x.dataset.lim||""); if(l) return l<+(/^recap:/.test(x.dataset.cle||"")?soir(1):proche());
    if(x===DER) return true;
    var j=Date.parse(x.dataset.jour||""); if(j) return j<=Date.now();   /* une urne : le jour de l'appel (PFMAILSFAM.appelUrne) */
    return ATTEND.indexOf(((x.querySelector("i")||{}).textContent||"").trim())<0; }
  /* ce que l'équipe a fait aujourd'hui (Journal), rangé par défunt, sans jamais dire qui */
  function listeF(){ var G={}, o=[]; (equipe||[]).forEach(function(f){ var k=f.nom.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(" "); if(!G[k]){ G[k]={n:f.nom,q:[]}; o.push(k); } G[k].q.push(f.quoi); });   /* « MODÈLE Jeanne » = « Jeanne MODÈLE » */
    return '<div class="pfg-fl" style="order:2">'+o.map(function(n){ return '<p><b>✓ '+esc(G[n].n)+'</b><span>'+esc(G[n].q.join(" · "))+'</span></p>'; }).join("")+'</div>'; }

  /* ⚱️ 23/12/2026 (l'agence : « pour moins encombrer… relance urne, tac, t'appuies dessus, ça ouvre ce qu'il faut faire ») : « Urnes à relancer » (lib/mails-familles.js)
     remplace les lignes « Urne à organiser » de ses familles (data-urnes). Jamais celle d'une famille qui a autre chose dans la liste (un seul appel pour tout), ni une ligne
     proposée par un collègue : elles restent à l'écran. Toutes ses familles sont déjà à l'écran, ou remises à plus tard : c'est elle qui s'en va. Rend les lignes à cacher. */
  function urnes(L,remis,caches){ var T=L.concat(remis,caches), u=T.filter(function(x){ return x.dataset.urnes!=null; })[0], N={}, H=[], porte=0;
    T.forEach(function(x){ x.classList.remove("pfg-un"); }); if(!u) return H;
    L.forEach(function(x){ var n=nomDe(x); if(n) N[n]=(N[n]||0)+1; });
    u.dataset.urnes.split("|").forEach(function(k){ var x=T.filter(function(y){ return y.parentNode===u.parentNode&&y.getAttribute("data-k")==="urne:"+k; })[0], n=x&&nomDe(x);
      if(!x||caches.indexOf(x)>=0) porte++; else if(L.indexOf(x)>=0&&!(N[n]>1)&&!(P&&P.aide(P.cle(x,x._b)))){ porte++; H.push(x); } });
    if(!porte) H=[u]; H.forEach(function(x){ x.classList.add("pfg-un"); }); return H; }

  var loi=function(x){ return /^delai:/.test(x.getAttribute("data-k")||""); }, port=function(x){ return /^port:/.test(x.getAttribute("data-k")||""); };
  function ranger(calme){ attente=0; if(!gr) return; equipe=window.PFFAITS||null; if(calme===true) dernierClic=0;
    var L=[], caches=[], remis=[], tues=[], R=window.PFRAPPELS, K=P&&window.PFCOINCE, alertes=[];
    boites().forEach(function(b){ [].slice.call(b.children).forEach(function(x){ if(x.nodeType!==1||x.tagName==="SCRIPT") return; x.classList.remove("pfg-ux","pfg-un1","pfg-pied","pfg-neuf");
      var z=zeroable(x,b)&&R&&R.dejaFait&&R.dejaFait(cleZ(x,b)); x.classList.toggle("pfz",!!z); if(z){ caches.push(x); return; }
      if(x.dataset.urnes==null&&window.PFNAV&&PFNAV.lieu.faite(x)) return;   /* 23/12 : en exemples, la ligne faite s'en va */
      /* 29/12 : un changement déjà réglé (« Fait », #fb) : jamais dans la liste, il se retrouve et se remet dans les lignes mises de côté */
      if(x.dataset.regle!=null){ x.classList.add("pfpt-c"); x._b=b; remis.push(x); return; }
      /* 22/12 : « Plus tard » : la ligne n'est ni là, ni comptée comme faite */
      var ra=K&&x.tagName==="DIV"&&!x.classList.contains("rapZero")?K.raison(x,b):null; if(ra) alertes.push(ra);   /* 23/12 : ce qui coince se reprend dans la vue d'ensemble (vue.html) ; ici, rien ne bouge */
      var pt=!!(P&&!x.classList.contains("rapZero")&&x.tagName==="DIV"&&(loi(x)?P.retiree(P.cle(x,b)):P.cache(P.cle(x,b)))); x.classList.toggle("pfpt-c",pt); if(pt){ remis.push(x); x._b=b; return; }
      x._b=b; if(x.dataset.info!=null){ x.style.order=99990; return; }
      /* 24/12 : sa réponse est déjà donnée dans le chemin, ou c'est à l'autre agence ; jamais une ligne proposée par un collègue */
      if(CH){ var ta=CH.tait(x,b,nomDe(x))&&!(P&&P.aide(P.cle(x,b))); x.classList.toggle("pfg-un",ta); if(ta){ tues.push(x); return; } } L.push(x); }); });
    var fondues=urnes(L,remis,caches), libre=function(x){ return fondues.indexOf(x)<0; }; L=L.filter(libre); remis=remis.filter(libre);
    L.concat(caches,remis,tues,fondues).forEach(function(x){ var a=x.querySelector(":scope>.pfg-act"); if(a&&nomDe(x)) a.remove(); });
    var J=lireJ(), lu=window.PFLU?PFLU.etat():{attente:0,ko:0}, pasLu=lu.attente||lu.ko, relier=document.getElementById("pqCo");
    var rv=P?remis.filter(function(x){ return x.dataset.regle==null&&!P.retiree(P.cle(x,x._b)); }).map(function(x){ return P.reprend(P.cle(x,x._b)); }).filter(function(t){ return t>Date.now()&&t<+soir(0); }).sort(function(a,b){ return a-b; }):[], hm=function(t){ var d=new Date(t), m=d.getMinutes(); return d.getHours()+" h"+(m?" "+(m<10?"0":"")+m:""); };
    /* 30/12/2026 : LA DERNIÈRE CARTE. La liste du jour finie, l'accueil disait « On est tranquille » pendant que des familles attendaient notre appel derrière « Peut attendre ».
       Celle qui attend depuis le plus longtemps (data-attend, lib/mails-familles.js) vient en grand, avec ses vrais boutons. Une par personne et par jour, jamais comptée dans « reste n » ;
       tant qu'il en reste une, on ne dit plus « On est tranquille ». Ni pendant une panne, ni quand une chose revient dans la journée, ni pour la fleuriste. */
    var FA=fondues.concat(L.filter(function(x){ return !auj(x,x._b); })).filter(function(x){ return x.dataset.attend!=null&&!(Date.parse(x.dataset.jour||"")>Date.now()); }).sort(function(a,b){ return (+a.dataset.attend||9e15)-(+b.dataset.attend||9e15); }),
      laMeme=function(k){ return k&&FA.filter(function(x){ return cle(x)===k; })[0]||null; };
    DER=null; if(FA.length&&!tout&&!relier&&!PFEQUIPE.est(qui(),"fleurs")) DER=laMeme(tient)||(pasLu||rv.length||L.some(function(x){ return !x.classList.contains("rapZero")&&auj(x,x._b); })?null:J.fam?laMeme(J.fam):FA[0]);
    if(DER){ J.fam=cle(DER); var seule=L.filter(function(x){ return x.dataset.urnes!=null&&"urne:"+x.dataset.urnes===DER.getAttribute("data-k"); })[0];
      if(!libre(DER)){ fondues.splice(fondues.indexOf(DER),1); DER.classList.remove("pfg-un"); L.push(DER); } if(seule){ seule.classList.add("pfg-un"); fondues.push(seule); L=L.filter(libre); } }   /* « Urnes à relancer » ne parlait que d'elle */
    /* par défunt */
    var G={}, ordre=[], seuls=[], PT=L.filter(port).length>1;
    L.forEach(function(x){ var n=nomDe(x)||(PT&&port(x)?PORT:""); if(n){ if(!G[n]){ G[n]=[]; ordre.push(n); } G[n].push(x); } else seuls.push(x); });
    GR=G; var html="";
    var restent=0;
    /* faits : ce qui a été vu aujourd'hui et n'est plus là */
    var vu=J.vu||{}, ici={};
    L.forEach(function(x){ if(x.classList.contains("rapZero")) return; var k=cle(x); ici[k]=1; if(vu[k]!==2) vu[k]=1; }); caches.concat(remis,fondues,tues).forEach(function(x){ var k=cle(x); ici[k]=1; delete vu[k]; });
    /* 23/12 : compté « fait » seulement si la personne a ouvert ou réglé la ligne (2), jamais une ligne annulée ou passée d'heure ;
       et seulement quand toutes les listes sont lues : une ligne absente pendant une panne n'est pas faite */
    var faits=pasLu?0:Object.keys(vu).filter(function(k){ return !ici[k]&&vu[k]===2; }).length; if(!pasLu&&equipe) faits=Math.max(faits,equipe.length); J.vu=vu; ecrireJ(J);
    var tete=[];
    L.forEach(function(x){ var rm=x.querySelector(".pfptR"); if(rm) rm.remove();   /* revenue d'elle-même : plus rien à remettre */
      if(P&&x.tagName==="DIV"&&!x.classList.contains("rapZero")&&x.dataset.alerte==null){ P.decorer(x,x._b,nomDe(x)); if(K) K.decorer(x,x._b); } }); if(K) K.alerter(alertes);
    /* les 3 plus pressées d'abord : un défunt (avec toutes ses choses) compte pour une */
    var U=ordre.map(function(n){ return {n:n,j:G[n].some(function(x){ return auj(x,x._b); }),r:Math.min.apply(null,G[n].map(function(x){ return presse(x,x._b); }))}; }).concat(seuls.filter(function(x){ return !x.classList.contains("rapZero"); }).map(function(x){ return {x:x,j:auj(x,x._b),r:presse(x,x._b)}; }));
    U.forEach(function(u,i){ u.i=i; }); U.sort(function(a,b){ return (b.j-a.j)||a.r-b.r||a.i-b.i; }); var nJ=U.filter(function(u){ return u.j; }).length;
    if(!nJ){ liste=false; } var une=nJ&&!liste&&!tout;
    var place={}, reste=nJ<U.length; U.forEach(function(u,i){ u.o=10+i*50; u.l=!tout&&(une||!u.j); if(u.n) place[u.n]=u; else { u.x.style.order=u.o; u.x._loin=u.l; } });
    ordre.forEach(function(n){ var I=G[n].sort(function(a,b){ return (b.dataset.haut!=null)-(a.dataset.haut!=null); }), rang=place[n].o, l=place[n].l; I.forEach(function(x){ x.classList.toggle("pfg-loin",l); });   /* ouverte : d'abord ce qu'un collègue a passé */
      var o=!!ouverts[n], base=rang, son=CH?CH.chemin(n,I,presse):"dossier.html"+location.search+"#defunt="+encodeURIComponent(n);   /* 28/12 (l'agence : « tu mets juste le nom, et quand t'appuies dessus, tu règles les problèmes ») : fermée, une ligne = un nom ; ouverte, chaque chose avec son bouton */
      if(n===PORT) son="porteurs.html"+location.search;
      if(!une) tete.push('<div class="pfg-t'+(o?" pfg-o":"")+(l?" pfg-loin":"")+(I.some(tard)?" pfg-r":"")+'" data-pfg="'+esc(n)+'" role="button" tabindex="0" aria-expanded="'+o+'" style="order:'+base+'">'+rond(n)+'<div><b>'+esc(n)+'</b>'+legal(I)+(o?"":equipeDe(pressee(n)))+'</div>'+(o?'<a class="pfg-b" href="'+esc(son)+'">'+(n===PORT?"Tout voir":"Sa page")+'</a>':bouton(pressee(n),n))+'</div>');
      I.forEach(function(x,k){ x.style.order=base+1+k; x.classList.add("pfg-sub"); x.classList.toggle("pfg-on",o); var b=x.querySelector("b"), c=court(x,n); if(b&&b.textContent!==c) b.textContent=c; }); });
    seuls.forEach(function(x){ var b=x.querySelector("b"), f=x.tagName==="DIV"&&x.querySelector(".ac")&&!x.classList.contains("rapZero")&&!x.querySelector(".maQ"), o=!!ouverts[cle(x)], t=x.dataset.pfgT; x.classList.remove("pfg-sub","pfg-on");
      x.classList.toggle("pfl",!!f); x.classList.toggle("pfl-o",!!f&&o); x.classList.toggle("pfg-r",!!f&&tard(x)); if(f){ x.setAttribute("role","button"); x.tabIndex=0; x.setAttribute("aria-expanded",o); if(!o&&/^port:/.test(x.getAttribute("data-k")||"")) t=/demain/.test(t)?"Porteurs de demain":/aujourd/.test(t)?"Porteurs":(/^Porteurs (?:du |de )?\S+(?: \d+)?/.exec(t)||[t])[0]; }
      var va=x.querySelector(":scope>.pfg-act"), h=f&&!o?bouton(x,""):""; if(va&&va.outerHTML!==h){ va.remove(); va=null; } if(h&&!va) x.insertAdjacentHTML("beforeend",h);
      if(b&&t!=null&&b.textContent!==t) b.textContent=t; x.classList.toggle("pfg-loin",!!x._loin&&!x.classList.contains("rapZero")); if(x.classList.contains("rapZero")) x.style.order=2; }); restent=DER?U.filter(function(u){ return u.n?G[u.n].some(function(x){ return x!==DER&&auj(x,x._b); }):u.x!==DER&&u.j; }).length:nJ;   /* 🧹 « Tout le reste est fait » en haut, et il ne compte pas comme une chose à faire */
    var tot=faits+restent, pc=tot?Math.round(100*faits/tot):0, seg="";
    if(tot<=12) for(var g=0;g<tot;g++) seg+='<i class="'+(g<faits?"ok":une&&g===faits?"on":"")+'"></i>';   /* une case par chose ; au-delà de 12, une barre */
    var bF=faits?(equipe&&equipe.length?'<button type="button" class="pfg-fb" aria-expanded="'+voirF+'">✓ '+faits+' faite'+(faits>1?"s":"")+(voirF?" ⌃":" ›")+'</button>':'<b>✓ '+faits+' faite'+(faits>1?"s":"")+'</b>'):"";
    var dem=window.PFDEMAIN&&!restent?esc(PFDEMAIN.phrase()):"";   /* 29/12 : « Demain est prêt ✓ », seulement si tout a été lu et que rien ne se contredit (lib/demain-pret.js) */
    var mot=DER?"Quand vous avez un moment, une famille attend notre appel.":dem, fam=parseInt((document.getElementById("apS")||{}).textContent,10)>0;   /* « Appels et relances » a encore une famille à rappeler : ni « Tout est fait », ni « On est tranquille » */
    if(restent) html='<div class="pfg-jeu" style="order:1">'+bF+(seg?'<i class="pfg-seg">'+seg+'</i>':'<i class="pfg-bar"><i style="width:'+pc+'%"></i></i>')+'<span>reste '+restent+'</span></div>';   /* 21/12 (l'agence, chasse aux mots) : « 8 à faire », sans « C'est parti » ni « aujourd'hui » */
    else if(relier) html="";   /* le bouton « Afficher le travail du jour » dit déjà tout */
    else if(lu.ko) html='<div class="pfg-zen" style="order:1"><b>La liste n\'a pas pu être lue</b><span>Il reste peut-être des choses à faire.</span><button type="button" class="pfg-re">Réessayer</button></div>';
    else if(lu.attente) html='<div class="pfg-zen" style="order:1" aria-live="polite"><span>Lecture en cours…</span></div>';
    else if(rv.length) html='<div class="pfg-zen" style="order:1">'+(faits?'<i class="pfg-ok">✓</i>':"")+'<b>Rien pour l\'instant</b><span>'+(rv.length>1?rv.length+" choses reviennent à partir de ":"Une chose revient à ")+hm(rv[0])+'</span>'+bF+'</div>';   /* 29/12 : remis à tout à l'heure, ce n'est pas fini */
    else if(faits) html='<div class="pfg-zen" style="order:1"><i class="pfg-ok">✓</i><b>'+(U.length||fam?"C\'est bon pour aujourd\'hui":"Tout est fait")+'</b>'+(mot||!FA.length&&!fam?'<span>'+(mot||"On est tranquille.")+'</span>':"")+bF+'</div>';
    else if(U.length) html='<div class="pfg-zen" style="order:1"><b>Rien de pressé aujourd\'hui</b>'+(mot?'<span>'+mot+'</span>':"")+'</div>';
    if(html&&voirF&&faits&&equipe&&equipe.length&&!pasLu) html+=listeF();
    if(html) html='<div class="pfg-titre" style="order:0">À faire aujourd\'hui</div>'+html;   /* téléphone : le titre reste, même pendant la lecture ou une panne */
    /* 21/12 (grand audit 🟠 1) : ce que la base blanche a mis de côté ne disparaît plus : une ligne « 👁 n déjà vues » les remontre (grisées) */
    if(tout&&nJ<U.length) tete.push('<div class="pfg-att" style="order:'+(9+nJ*50)+'">Peut attendre</div>');
    if(une) tete.push(carte(U,G,remis,reste));
    else { UNE=null; vueK=""; if(tout||liste||reste) tete.push('<div class="pfg-ens" style="order:9000">'+(tout||liste?'<button type="button" class="pfg-une">'+(nJ?"‹ Une chose à la fois":"Replier")+'</button>':"")+(reste&&!tout?'<button type="button" class="pfg-ensb">Peut attendre ›</button>':"")+'</div>'); }
    document.body.classList.toggle("pfg-reste",!!nJ||!!(tout&&laMeme(J.fam)));
    var cote=caches.length+remis.length; caches.concat(remis).forEach(function(x){ x.style.order=100000; x.classList.remove("pfg-loin","pfg-sub"); });
    remis.forEach(function(x){ var ac=x.querySelector(".ac"), k=P.cle(x,x._b); if(!ac||ac.querySelector(".pfptR")) return; var r=document.createElement("button"); r.type="button"; r.className="pfptR"; r.textContent="Remettre"; ac.appendChild(r);
      r.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); r.disabled=true; P.revenir(k).catch(function(){ r.disabled=false; r.textContent="⚠️ Réessayer"; }).then(function(){ if(r.disabled) r.remove(); }); }); });
    if(cote&&(tout||(!une&&!reste))) tete.push('<div class="pfg-vu" style="order:99999"><button type="button" class="pfg-vub">'+(document.body.classList.contains("pfzVoir")?"Cacher les lignes mises de côté":"👁 Lignes mises de côté · les revoir")+'</button></div>');
    if(restent&&lu.ko&&!relier) tete.push('<div class="pfg-pl" style="order:3"><span>⚠️ Une partie de la liste n\'a pas pu être lue</span><button type="button" class="pfg-re">Réessayer</button></div>');
    var foc=gr.contains(document.activeElement)&&/pfg-u(fait|tard)/.exec(document.activeElement.className); gr.innerHTML=html+tete.join("");
    if(foc){ foc=gr.querySelector("."+foc[0])||gr.querySelector(".pfg-utard"); if(foc) foc.focus({preventScroll:true}); }   /* au clavier, on reste sur le même bouton */
    /* félicitations : seulement juste après un geste de la personne (pas quand la page se recharge) */
    if(!pasLu&&!(rv.length&&!restent)&&avant>=0&&restent<avant&&Date.now()-dernierClic<8000) toast(restent?"✓ Bien joué · plus que "+restent:U.length||fam?"✓ C'est bon pour aujourd'hui":"✓ Tout est fait. On est tranquille.");
    avant=restent; }
  /* ---------- 29/12/2026 : LA GRANDE CARTE ----------
     La vraie ligne, avec ses vrais boutons, posée en grand entre deux morceaux d'ici : au-dessus le nom et le jour, au-dessous « C'est fait » et « Plus tard ».
     « C'est fait » n'est là que si la ligne sait le noter (« Fait », « Demandé », « Déjà déclaré ») : un dossier où il manque un papier se complète, il ne se coche pas. */
  function dite(x,n){ var i=((x.querySelector("i")||{}).textContent||"").trim(), c=n&&n!==PORT?court(x,n):texte(x);
    return c==="Rappel de demain"?"Rappeler l'heure et le lieu à la famille":c==="Récap famille"?"Envoyer le récap à la famille":c==="Nouveau dossier"?"Nouveau dossier à prendre":loi(x)?"Fixer la date des obsèques":/^val:(?!pile$)/.test(x.getAttribute("data-k")||"")?c+" : c'est fait ?":c==="Accord de la mairie"&&x.querySelector("[data-mad]")&&!x.querySelector(".maQ")?"Demander l'accord de la mairie":c; }
  /* le moment : celui de la ligne, sinon les obsèques telles qu'elles sont écrites dans « Obsèques en cours » */
  function moment(x,n){ var s=x.querySelector("div:not(.ac)>span"), t=s?s.textContent.trim():"", b=x._b.id, k=function(v){ return String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(" "); };
    if(loi(x)) return ""; if(x.dataset.moment) return x.dataset.moment; if(b==="fp") return t; if(b==="fbObs"&&/^obs:/.test(x.getAttribute("data-k")||"")&&/ · /.test(t)){ t=t.split(" · ")[0]; return t.charAt(0).toUpperCase()+t.slice(1); }
    var a=[].filter.call(document.querySelectorAll("#pqC a.pr"),function(y){ return k((y.querySelector("b")||{}).textContent)===k(n); })[0], q=a&&a.querySelector("span"); return q&&!q.querySelector("i")?"Obsèques "+q.textContent:""; }
  function fini(x){ var p=premier(x); return x.querySelector(".maQ")?null:[].filter.call(x.querySelectorAll(".ac [data-sortie],.ac [data-hfait],.ac [data-mad],.ac [data-refok],.ac [data-fin]:not([hidden])"),function(y){ return y!==p; })[0]||null; }
  function carte(U,G,remis,reste){ var T=[], D=[], h="", dem=Date.now()+864e5;
    U.forEach(function(u){ if(!u.j) return; (u.n?G[u.n].filter(function(x){ return auj(x,x._b); }):[u.x]).forEach(function(x){ T.push({x:x,n:u.n||"",r:presse(x,x._b)}); if(loi(x)) D.push(x); }); });
    var tardif=function(t){ return !!P&&P.cache(P.cle(t.x,t.x._b)); }, pret=function(t){ return !loi(t.x)||(!tardif(t)&&Date.parse(t.x.dataset.lim||"")<dem); };
    T.forEach(function(t,i){ t.i=i; }); T.sort(function(a,b){ return a.r-b.r||a.i-b.i; }); var sa=function(k){ return k&&T.filter(function(y){ return !tardif(y)&&cle(y.x)===k; })[0]; }, t=(Date.now()-vouluT<8000&&sa(voulu))||sa(tient)||T.filter(pret)[0]||T.filter(function(y){ return !tardif(y); })[0]||null; UNE=t;
    if(t){ var x=t.x, n=t.n===PORT?"":t.n, f=fini(x), p=premier(x), m=n?moment(x,n):"", k=cle(x), neuf=k!==vueK?" pfg-neuf":"", b=x.querySelector("b"), d=dite(x,t.n), plus=!!x.querySelector(".pfptB"); vueK=k; if(neuf) vueT=Date.now();
      /* la liste se relit toutes les 3 minutes : la chose affichée ne change jamais sous le doigt, elle reste jusqu'à sa réponse */
      if(!(window.PFLU&&PFLU.etat().attente)) tient=k;
      var va=x.querySelector(":scope>.pfg-act"); if(va) va.remove(); x.classList.remove("pfl","pfl-o","pfg-loin","pfg-sub","pfg-on"); x.removeAttribute("role"); x.removeAttribute("tabindex"); x.removeAttribute("aria-expanded");
      if(n) x.classList.add("pfg-sub","pfg-on"); x.classList.add("pfg-ux"); x.classList.toggle("pfg-un1",!n); x.classList.toggle("pfg-neuf",!!neuf); x.classList.toggle("pfg-pied",!!(f||plus)); x.style.order=6; if(b&&b.textContent!==d) b.textContent=d;
      /* un seul bouton bleu ; plusieurs réponses sans bouton principal (qui s'en occupe ? Oui / Non…) : le même poids */
      var V=[].filter.call(x.querySelectorAll(".ac>*"),function(y){ return y!==f&&!y.hidden&&!y.matches(".pfptB,.pfptR,[data-fin]"); });
      [].forEach.call(x.querySelectorAll(".ac>*"),function(y){ y.classList.toggle("pfg-ok1",y===p&&(p.matches("a.pr,.trP")||V.length<2)); y.classList.toggle("pfg-aut",y===f); });
      if(n) h+='<div class="pfg-uh'+neuf+'" style="order:5">'+rond(n)+'<div><b>'+esc(n)+'</b>'+(m?'<span>'+esc(m)+'</span>':"")+'</div></div>';
      if(f||plus) h+='<div class="pfg-uf'+neuf+'" style="order:7">'+(f?'<button type="button" class="pfg-ufait"'+(occupe?" disabled":"")+'>'+esc(f.dataset.choix?f.dataset.nom||"Pas besoin":"✓ C'est fait")+'</button>':"")+(plus?'<button type="button" class="pfg-utard"'+(occupe?" disabled":"")+'>'+esc(x.dataset.tard||"Plus tard")+'</button>':"")+'</div>'; }
    /* ⚖️ les délais légaux : toujours là, sauf celui qui est déjà dans la grande carte */
    D.forEach(function(x){ if(t&&t.x===x) return; var n=nomDe(x); h+='<div class="pfg-ul" data-loi="'+esc(n)+'" style="order:8">'+rond(n)+'<div><b>'+esc(n)+'</b>'+legal([x])+'</div><button type="button" class="pfg-uloi">Fixer la date</button></div>'; });
    /* les autres : un défunt compte pour un, comme dans la liste */
    var vus={}, A=[]; if(t) vus[t.n||cle(t.x)]=1; D.forEach(function(x){ vus[nomDe(x)]=1; });
    T.forEach(function(y){ var q=y.n||cle(y.x); if(vus[q]) return; vus[q]=1; A.push(y); });
    if(A.length||reste) h+='<div class="pfg-us" style="order:9"><button type="button" class="'+(A.length?"pfg-voir":"pfg-ensb")+'">'+(A.length?'<span class="pfg-pile" aria-hidden="true">'+A.slice(0,4).map(function(y){ return y.n?rond(y.n):'<i>'+esc((y.x.querySelector("i")||{}).textContent||"•")+'</i>'; }).join("")+'</span>'+(A.length>1?"Voir les "+A.length+" autres ›":"Voir l'autre ›"):"Peut attendre ›")+'</button></div>';
    return h; }
  /* un bouton d'en bas : une seule fois à la fois, et une panne se dit */
  function pied(voie){ var t=UNE; if(!t||occupe||Date.now()-vueT<350) return;   /* double toucher : jamais la chose d'après */
    repondu=cle(t.x); voulu="";
    var x=t.x, n=t.n===PORT?"":t.n, f=voie==="fait"?fini(x):null; if(voie==="fait"&&!f) return;
    gr.querySelectorAll(".pfg-uf button").forEach(function(b){ b.disabled=true; });
    if(f&&(f.dataset.fin==null||f.dataset.direct!=null)){ f.click(); setTimeout(ranger,4000); return; }   /* la ligne note et s'annule elle-même ; en cas de panne, ses boutons reviennent */
    occupe=true;
    Promise.resolve().then(function(){ return P.vite(x,x._b,x.dataset.pfptN||n,voie); }).catch(function(e){ console.warn("grande carte",e); if(window.PFCONFIRME) PFCONFIRME.toast("⚠️ Pas enregistré : "+(window.PFLU?PFLU.dire(e):e&&e.message||"réessayez")); }).then(function(){ occupe=false; ranger(); }); }

  /* ---------- 29/12/2026 : LE bouton d'une ligne fermée ----------
     Il touche pour vous le premier bouton de la chose (même geste, même page, même trace) et dit laquelle c'est.
     Un bouton qui NOTE un fait sans l'avoir montré (« Reçu », « Fait ») n'agit jamais d'ici : il ouvre la ligne. */
  function premier(x){ var ac=x.querySelector(".ac"), B=ac?[].filter.call(ac.querySelectorAll("a,button"),function(b){ return !b.hidden&&!b.matches(".pfptB,.pfptR"); }):[]; return B.filter(function(b){ return b.matches("a.pr,.trP"); })[0]||B[0]||null; }
  function geste(x,nom){ var a=premier(x); if(!a) return null; var k=x.getAttribute("data-k")||"", b=x._b.id, t=a.textContent.replace(/^[^\p{L}]+|[›↗\s]+$/gu,""), c=nom?court(x,nom):texte(x);
    if(a.dataset.afd!=null) return {t:a.textContent.trim(),eq:1};   /* 29/12 : les prénoms sont écrits, et l'étape sous le nom : on sait ce qu'on valide */
    if(x.dataset.quoi==="au stylo") return {t:"C'est fait"};   /* 29/12 : ce qu'il faut écrire est sous le nom ; un toucher, ça s'annule */
    if(a.tagName==="BUTTON"&&a.dataset.prendre==null) return {t:b==="fbMai"?"Mairie":b==="fb"?"Heure changée":c.length<25?c:"Voir",ouvre:1};
    if(/^delai:/.test(k)) t="Fixer la date"; else if(/^val:/.test(k)) t="C'est fait ?"; else if(b==="fbMai") t="Écrire à la mairie"; else if(/^port:/.test(k)) t=/pas choisis/.test(texte(x))?"Choisir":"Déclarer";
    else if(k==="urnes") t="Appeler"; else if(t==="Appeler") t="Appeler la famille"; else if(t==="Quoi lui dire") t="Préciser la gravure"; else if(/^(Voir|Envoyer|Corriger|Faire|Ouvrir)$/.test(t)&&c.length<25) t=c;
    return {t:t}; }
  function bouton(x,nom){ var g=geste(x,nom); return g?'<button type="button" class="pfg-act'+(g.eq?" pfg-eq":"")+'" aria-label="'+esc((g.eq?"C'est fait par "+g.t.replace(/^✓ /,"")+" : ":g.t+" : ")+(nom||texte(x)))+'">'+esc(g.t)+'</button>':""; }
  function agir(x,nom){ var g=geste(x,nom), a=premier(x); if(!g) return; if(g.ouvre){ if(!ouverts[nom||cle(x)]) ouvrir(nom||cle(x)); return; } a.click(); }
  function pressee(n){ var I=(GR[n]||[]).slice(), f=I.filter(function(x){ var a=premier(x); return a&&a.dataset.afd!=null; })[0]||I.filter(function(x){ return x.dataset.quoi==="au stylo"; })[0]; if(f) return f;   /* 29/12 : un toucher et c'est réglé, la suite se montre après */
    return I.sort(function(a,b){ return presse(a,a._b)-presse(b,b._b); })[0]; }
  /* une échéance légale se lit toujours, ligne fermée comprise */
  function equipeDe(x){ var a=x&&premier(x); return a&&a.dataset.afd!=null&&x.dataset.court?'<span class="pfg-loi pfg-et">'+esc(x.dataset.court)+'</span>':""; }
  function legal(I){ var x=I.filter(function(y){ return /^delai:/.test(y.getAttribute("data-k")||""); })[0], s=x&&x.querySelector("div:not(.ac)>span"), r=I.filter(function(y){ return y.dataset.quoi==="au stylo"; })[0]; if(!s&&r) return '<span class="pfg-loi">'+esc(r.dataset.court)+'</span>'; return s?'<span class="pfg-loi">'+esc(s.textContent.split(" · ")[0])+'</span>':""; }

  /* une seule ligne ouverte à la fois */
  function ouvrir(k){ var o=!ouverts[k]; ouverts={}; if(o) ouverts[k]=true; ranger(); }
  function bientot(){ if(!attente) attente=setTimeout(ranger,60); }

  /* la ligne touchée (son bouton, pas « ⋯ ») : si elle part ensuite, c'est qu'elle est faite */
  function toucher(el){ if(el.closest(".pfptB,.pfg-act")) return; var x=el; while(x&&x.parentNode&&!(x.parentNode.classList&&x.parentNode.classList.contains("fb"))) x=x.parentNode; if(!x||!x.parentNode) return; repondu=cle(x); var J=lireJ(); J.vu=J.vu||{}; J.vu[cle(x)]=2; ecrireJ(J); }

  /* « Faire › » d'un défunt : une chose qui ne sera plus là au retour a été faite dans sa page ; une nouvelle heure s'y lit, donc elle est vue */
  function versSaPage(n){ var J=lireJ(); J.vu=J.vu||{}; (GR[n]||[]).forEach(function(x){ J.vu[cle(x)]=2; var a=x.querySelector("a[data-lu]"); if(!a) return;
      a.addEventListener("click",function(e){ e.preventDefault(); },{once:true}); a.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true})); }); ecrireJ(J); dernierClic=Date.now(); }

  function enHaut(){ var N=document.getElementById("afN"); if(N&&N.contains(gr)){ N.scrollTop=0; return; } var y=gr.querySelector(".pfg-titre"); if(y&&y.getBoundingClientRect().top<0) y.scrollIntoView({block:"start"}); }
  function monter(){ var porte=document.querySelector(".haut .porte"); if(!porte||document.getElementById("fbGrp")) return;
    gr=document.createElement("div"); gr.className="fb"; gr.id="fbGrp"; porte.parentNode.insertBefore(gr,porte.nextSibling);
    var N=document.getElementById("afN"); if(N&&window.matchMedia("(min-width:1180px)").matches) N.insertBefore(gr,N.firstChild);   // ordinateur : dans la carte « À faire aujourd'hui »
    var mo=new MutationObserver(bientot); boites().forEach(function(b){ mo.observe(b,{childList:true}); }); var aps=document.getElementById("apS"); if(aps) mo.observe(aps,{childList:true});
    var oc=document.getElementById("pqC"); if(oc) mo.observe(oc,{childList:true});   /* la date des obsèques, dans la grande carte */
    /* on revient sur la page : la plus pressée reprend sa place ; on annule : la chose annulée revient à l'écran */
    document.addEventListener("visibilitychange",function(){ if(document.visibilityState==="hidden") tient=""; }); document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest("#pfptT button,#pfRefBarre button")&&repondu){ voulu=repondu; vouluT=Date.now(); } },true);
    setInterval(bientot,60000);   /* une ligne remise à plus tard revient à son heure */
    gr.addEventListener("click",function(e){ if(e.target.closest(".pfg-re")){ location.reload(); return; } if(e.target.closest(".pfg-fb")){ voirF=!voirF; ranger(true); return; } if(e.target.closest(".pfg-ufait")){ pied("fait"); return; } if(e.target.closest(".pfg-utard")){ pied("tard"); return; }
      if(e.target.closest(".pfg-uloi")){ var nl=e.target.closest(".pfg-ul").getAttribute("data-loi"), xl=(GR[nl]||[]).filter(loi)[0]; if(xl) agir(xl,nl); return; }
      if(e.target.closest(".pfg-voir")){ liste=true; ranger(true); enHaut(); return; } if(e.target.closest(".pfg-une")){ liste=tout=false; ouverts={}; tient=""; ranger(true); enHaut(); return; }
      if(e.target.closest(".pfg-ensb")){ tout=true; ranger(true);
      /* ordinateur : la liste défile dans son bloc, on amène devant les yeux ce qui vient de s'ouvrir */
      var N2=document.getElementById("afN"), v=gr.querySelector(".pfg-att"); if(N2&&N2.contains(gr)) N2.scrollTop=v?v.getBoundingClientRect().top-N2.getBoundingClientRect().top+N2.scrollTop-N2.clientHeight/3:0; return; }
      if(e.target.closest(".pfg-vub")){ document.body.classList.toggle("pfzVoir"); ranger(); return; }
      var t=e.target.closest(".pfg-t"); if(!t) return; var n=t.getAttribute("data-pfg"); if(e.target.closest(".pfg-act")){ agir(pressee(n),n); return; } if(e.target.closest("a")){ versSaPage(n); return; } ouvrir(n); });
    document.addEventListener("click",function(e){ var g=e.target.closest(".haut .fb>div.pfl>.pfg-act"); if(g){ agir(g.parentNode,""); return; } if(e.target.closest("a,button,input,textarea,select,label")) return; var x=e.target.closest(".haut .fb>div.pfl"); if(x) ouvrir(cle(x)); });
    document.addEventListener("keydown",function(e){ if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches(".haut .fb>.pfg-t,.haut .fb>.pfl")){ e.preventDefault(); var n=e.target.getAttribute("data-pfg"); e.target.click(); if(n) [].forEach.call(gr.querySelectorAll(".pfg-t"),function(y){ if(y.getAttribute("data-pfg")===n) y.focus(); }); } });
    document.addEventListener("click",function(e){ if(e.target.closest(".haut .fb:not(#fbGrp) button, .haut .fb:not(#fbGrp) a")) { dernierClic=Date.now(); toucher(e.target); } },true);
    ranger(); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",monter); else monter();
  if(!document.getElementById("pfzCss")){ var st=document.createElement("style"); st.id="pfzCss"; st.textContent=".haut .fb>div>.pfg-act.pfg-act{white-space:normal!important}.pfg-act.pfg-eq{white-space:normal!important;max-width:min(38vw,300px)!important;line-height:1.2;text-align:center}.fb .pfg-et.pfg-et.pfg-et.pfg-et:not(#pf){display:block!important;color:#5f5f66!important;font-weight:400!important;font-size:15px;line-height:1.3;margin-top:2px}@media(max-width:700px){.fb .pfg-act.pfg-eq{font-size:15px!important;padding:8px 10px!important;margin-left:8px}}.fb>.pfz,.fb>.pfpt-c{display:none!important}body.pfzVoir .fb>.pfpt-c{display:flex!important}body.pfzVoir .fb>.pfz{display:flex!important;opacity:.55}.fb>div.pfg-titre{display:none!important}@media(max-width:1179px){.fb>div.pfg-titre{display:block!important;background:none!important;border:0!important;box-shadow:none!important;padding:8px 6px 0!important;font-size:22px;font-weight:700;color:#1f2f4d}}.fb .pfg-zen .pfg-re,.fb .pfg-pl .pfg-re{font:inherit;font-size:16px;font-weight:600;color:#0071e3;background:#f0f6ff;border:0;border-radius:12px;min-height:44px;padding:8px 18px;cursor:pointer}.fb>div.pfg-pl{display:flex!important;align-items:center;justify-content:space-between;gap:12px;background:#fff8e6!important;padding:8px 16px!important}.fb .pfg-pl span{font-size:15px;color:#6b4e00}.fb>a.pfg-loin{display:none!important}.fb .pfg-fb{font:inherit;font-size:15px;font-weight:700;color:#187a33;background:#e9f8ee;border:0;border-radius:999px;min-height:44px;padding:6px 14px;cursor:pointer;white-space:nowrap}.fb>div.pfg-att{display:block!important;background:none!important;border:0!important;box-shadow:none!important;padding:14px 16px 4px!important;font-size:15px;font-weight:600;color:#6e6e73}.fb>div.pfg-fl{display:block!important;background:#f6fcf8!important;border:0!important;box-shadow:none!important;border-radius:14px!important;padding:6px 16px!important;margin:4px 6px 8px}.pfg-fl p{margin:10px 0}.fb .pfg-fl b{display:block;font-size:15px;color:#1f2f4d}.fb .pfg-fl span{display:block;font-size:14px;color:#6e6e73}.pfg-vu{display:flex;justify-content:center;padding:6px 0}.pfg-vu button{font:inherit;font-size:14px;font-weight:600;color:#0071e3;background:none;border:0;cursor:pointer;padding:8px 12px;border-radius:12px}.pfg-vu button:hover{background:#f5f5f7}"
    +".haut .fb>div.pfg-un.pfg-un{display:none!important}.fb>div.pfu-l{position:relative}.fb>div.pfu-l:hover{background:#fafafc!important}.fb .pfu-l b{display:inline}.fb .pfu-l em{display:inline-block;margin-left:8px;padding:1px 9px;border-radius:20px;background:#f2f2f7;color:#6e6e73;font-size:13px;font-weight:600;font-style:normal;vertical-align:2px}.fb .pfu-l .ac a{font-size:16px!important;padding:10px 14px!important;background:none!important}.afN .fb .pfu-l .ac a{font-size:16.5px!important;padding:9px 18px!important}.fb .pfu-l .ac a::after{content:'';position:absolute;inset:0}.fb .pfu-l .ac button{position:relative;z-index:1}.afN .fb>div.pfu-l{border-left-color:#0071e3!important}@media(max-width:700px){.fb>div.pfu-l:not(.pfg-loin):not(.pfg-un):not(.pfpt-c){grid-template-columns:38px minmax(0,1fr) auto!important;padding:12px 10px 12px 16px!important}.fb>div.pfu-l>i{align-self:center!important;text-align:center}.fb>div.pfu-l>.ac{grid-column:auto!important;width:auto;margin:0}}"; document.head.appendChild(st); }
  window.PFJEU={ranger:ranger,aZeroter:aZeroter};
  /* 29/12/2026 : on revient à l'accueil comme on l'avait laissé (« Peut attendre » ouvert, liste au même endroit), lib/navigation.js */
  if(!window.PFLIEU) window.PFLIEU={etat:function(){ var N=document.getElementById("afN"); return {tout:tout,liste:liste,y:N?N.scrollTop:0}; },
    poser:function(e){ tout=!!e.tout; liste=!!e.liste; ranger(true); if(!e.y) return; var n=0; (function tour(){ var N=document.getElementById("afN"); if(N&&N.scrollHeight-N.clientHeight>=e.y-2) N.scrollTop=e.y; if(N&&Math.abs(N.scrollTop-e.y)>2&&++n<40) setTimeout(tour,150); })(); }};
})();
