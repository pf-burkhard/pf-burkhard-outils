/* 29/12/2026 (l'agence : « faciliter l'utilisation de Libra Memoria avec l'application ») : LE BON DU JOURNAL, comparé à l'Info de dossier.
   Le journal renvoie un bon à tirer (PDF) sur contact@. L'appli lit le bon et le compare toute seule au dossier du même défunt.
   Chaque bon = UNE ligne dans « À faire aujourd'hui », jusqu'à ce que quelqu'un l'ait vu. Une vraie différence passe devant : fenêtre « Lequel est juste ? ».
     « Info de dossier » est juste → le mail de correction au journal est déjà écrit ; une personne le relit et l'envoie.
     « Le journal » est juste      → l'appli dit de corriger l'Info de dossier. L'appli ne décide jamais seule.
   Tout colle (29/12/2026, l'agence : « essayer de simplifier la chose encore ») : la même ligne, plus bas, pour la photo et la famille que personne d'autre
     ne relit. Le bon s'ouvre dans l'appli, sans chercher le mail : « C'est bon » (rien ne part, le journal fait paraître sans réponse) ou « Corriger ».
   Comparés : nom, nom de naissance, décès, âge, jour et heure de la cérémonie, lieu, date de parution, photo présente ou absente.
   JAMAIS comparés : le culte, le visage sur la photo, la famille citée.
   - Seulement les mails du journal (deux adresses), jamais le reste de la boîte ; un bon refait remplace l'ancien : le DERNIER d'un même numéro compte.
   - Seulement ce qui est écrit des DEUX côtés ; au moindre doute sur la lecture, rien n'est dit (une fausse alerte userait la confiance).
   - Seulement tant que le journal n'est pas paru. Les corrections se demandent la veille avant 17 h.
   - Le texte lu reste dans l'onglet ouvert (sessionStorage), jamais dans une liste, et disparaît quand on le ferme.
   Rangé au « Journal dossiers » (Etape BON), aucune liste ni colonne créée : Motif « avis=<n°>;cor=<empreinte> » (corrigé), « avis=<n°>;juste=<empreinte> » ou « avis=<n°>;vu=<ce bon-là> ».
     PFBON.lire(pages) → ce que dit le bon · PFBON.comparer(bon, dossier, demande) → les différences · PFBON.monter({box, demo, test, jeton}) */
(function(){
 "use strict";
 if(window.PFBON) return;
 var GR="https://graph.microsoft.com/v1.0/", G=GR+"sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/";
 var JOURNAL="ebracarneterv@ebraservices.fr", DE=[JOURNAL,"noreply@libramemoria.com"], KS="pfb_bons_lus2";
 var BASE=(typeof document!=="undefined"&&document.currentScript&&document.currentScript.src||"").replace(/[^/]*$/,"");
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var nu=function(t){ return PFNOM.norm(t).replace(/\bSTE?\b/g,"SAINT").replace(/\bSAINTE\b/g,"SAINT"); };
 var sansTest=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); };
 var cle=function(n){ return PFNOM.cle(sansTest(n)); };
 var MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"], JF=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
 var iso=function(d){ return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()); }, jourDe=function(i){ var p=i.split("-"); return new Date(+p[0],p[1]-1,+p[2]); };
 function dit(i,court){ var d=jourDe(i); return (court?"":JF[d.getDay()]+" ")+(d.getDate()===1?"1er":d.getDate())+" "+MOIS[d.getMonth()]+(court==="an"||d.getFullYear()!==new Date().getFullYear()?" "+d.getFullYear():""); }
 function heure(h){ var p=h.split(":"); return +p[0]+" h"+(+p[1]?" "+p[1]:""); }
 function empreinte(t){ var h=5381; t=String(t); for(var i=0;i<t.length;i++) h=((h*33)^t.charCodeAt(i))>>>0; return h.toString(36); }
 function motif(m){ var o={}; String(m||"").split(";").forEach(function(x){ var i=x.indexOf("="); if(i>0) o[x.slice(0,i).trim()]=x.slice(i+1).trim(); }); return o; }

 /* ---------- lire le bon ---------- */
 /* « lundi 4 janvier 2027 », « 1er mars », sans année : la plus proche de la date du bon */
 var RE_D=/(?:(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+)?(\d{1,2})(?:er)?\s+(janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre)(?:\s+(\d{4}))?/gi;
 var RE_H=/(\d{1,2})\s?(?:h|heures?)(?:\s?(\d{2}))?(?![\p{L}\d])/giu;
 function dates(t,pres){ var R=[], m; RE_D.lastIndex=0; while((m=RE_D.exec(t))){ var mo=MOIS.findIndex(function(x){ return PFNOM.norm(x)===PFNOM.norm(m[3]); }), j=+m[2], a=+m[4]||0; if(!j||j>31) continue;
    if(!a){ var b=pres?jourDe(pres):new Date(), best=null; [-1,0,1].forEach(function(k){ var y=b.getFullYear()+k, e=Math.abs(new Date(y,mo,j)-b); if(!best||e<best.e) best={y:y,e:e}; }); a=best.y; }
    var d=new Date(a,mo,j); if(d.getDate()!==j) continue; R.push({j:iso(d),faux:!!m[1]&&JF[d.getDay()]!==m[1].toLowerCase(),txt:S(m[0]),i:m.index}); } return R; }
 function heures(t){ var R=[], m; RE_H.lastIndex=0; while((m=RE_H.exec(t))){ if(+m[1]<24&&+(m[2]||0)<60) R.push(z(+m[1])+":"+(m[2]||"00")); } return R; }
 /* pages = le texte de chaque page, une ligne du bon par ligne */
 function lire(pages){ var P=pages.map(function(p){ return String(p).replace(/\r/g,"").normalize("NFC").replace(/[\u00a0\u202f]/g," "); }), un=P[0]||"", tout=S(P.join(" ")), B={};
   var n=/N°\s*d[’']ordre\s*:?\s*(\d{9})/i.exec(tout)||/\b(99\d{7})\b/.exec(tout); if(!n) return null; B.num=n[1];
   B.type=S((/Type d[’']avis\s*:?\s*(.+)/i.exec(un)||[])[1]); B.avis=!/remerciement|anniversaire|souvenir/i.test(B.type);
   var p=/Date\(s\) de parution\s*:?\s*((?:\d\d\/\d\d\/\d{4}[\s,;et]*)+)/i.exec(tout); B.paru=p?p[1].match(/\d\d\/\d\d\/\d{4}/g).map(function(x){ return x.split("/").reverse().join("-"); }).sort():[];
   B.photo=/Forfait photo/i.test(tout);
   /* le texte de l'avis : la dernière page, mots coupés recollés (« Saint-⏎Sauveur ») */
   var L=(P[P.length-1]||"").replace(/([\p{L}])-[ \t]*\n[ \t]*(?=\p{L})/gu,"$1-").split("\n").map(function(x){ return S(x).replace(/^\s*\.\s*$/,""); }).filter(Boolean);
   var fin=L.findIndex(function(x){ return /^De la part\b/i.test(x); }), corps=fin>=0?L.slice(0,fin):L, sou=corps.findIndex(function(x){ return /(rappel|souvenir|m[ée]moire|associe)/i.test(x)&&/(époux|épouse|mari|femme|fils|fille|parents|frère|s[œo]e?ur|souvenir)/i.test(x); }); if(sou>0) corps=corps.slice(0,sou);
   B.texte=S(L.join(" ")); var pres=B.paru[0]||iso(new Date());
   /* son nom : une ligne « Madame Alix EXEMPLE », seule, souvent suivie de « née MODÈLE » */
   B.noms=[]; corps.forEach(function(x,i){ var s=L[i+1]||"", t=x.replace(/\s*\.$/,""), m=/^(Monsieur|Madame|Mademoiselle|Mme|Mlle|M\.)\s+(.+?)(?:\s+(n[ée]e?)\s+(.+))?$/.exec(t); if(!m||/[,;:]$/.test(t)||!/\p{Lu}{2,}/u.test(m[2])||/[a-zà-ÿ]$/.test(m[2])||/\d/.test(m[2])) return;
     var ne=m[4]||(/^n[ée]e?\s+(.+)$/.exec(s)||[])[1]||""; if(/[,;:]/.test(ne)) return;
     B.noms.push({nom:S(m[2]),nee:S(ne.replace(/[.\s]+$/,"")),h:/^M(onsieur|\.)/.test(m[1])}); });
   var plat=S(corps.join(" ")), c=/(c[ée]r[ée]monie|obs[èe]ques|c[ée]l[ée]br|fun[ée]railles|inhumation|b[ée]n[ée]diction|dernier hommage)/i.exec(plat), av=c?plat.slice(0,c.index):plat, ap=c?plat.slice(c.index):"";
   B.deces=dates(av,pres); var g=/[aâ]g[ée]e?\s+de\s+(\d{1,3})\s+ans/i.exec(plat)||/l[’']\s*[âa]ge\s+de\s+(\d{1,3})\s+ans/i.exec(plat), h=/dans\s+sa\s+(\d{1,3})\s?e?(?:me|ème)?\s+ann[ée]e/i.exec(plat); B.age=g?+g[1]:h?+h[1]-1:null;
   /* la phrase de la cérémonie, et elle seule : l'heure de la chambre funéraire est dans la suivante */
   var f=ap?ap.split(/\.\s+(?=\p{Lu})|\.$/u)[0]:""; B.cer=c?{t:f,dates:dates(f,pres),heures:heures(f),lieu:lieuDe(f)}:null;
   return B; }
 var RE_L=/(?:en|à|au|dans)\s+(?:la\s+|l[’']\s*)?((?:[ée]glise|chapelle|temple|basilique|cath[ée]drale|coll[ée]giale|salle|chambre fun[ée]raire|cr[ée]matorium|cimeti[èe]re|parvis)\b[^,;.]*)/i;
 function lieuDe(t){ var m=RE_L.exec(t); return m?S(m[1].replace(/\s+(suivie?s?|à\s+\d|le\s+(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)|o[ùu]\b).*$/i,"")):""; }

 /* ---------- comparer ---------- */
 function hm(v){ var s=S(v).toLowerCase().replace(/\s/g,"").replace("h",":").replace(".",":"); if(/^\d{3,4}$/.test(s)) s=s.slice(0,-2)+":"+s.slice(-2); if(/^\d{1,2}$/.test(s)) s+=":00"; if(/:$/.test(s)) s+="00"; var m=/^(\d{1,2}):(\d{2})$/.exec(s); return m&&+m[1]<24&&+m[2]<60?z(+m[1])+":"+m[2]:""; }
 function jourF(v){ var d=PFOBS.pJ(v); return d&&!isNaN(d)?iso(d):""; }
 /* mots qui disent quelle sorte de lieu ou quel culte : jamais comparés */
 var GEN=/^(EGLISE|CHAPELLE|TEMPLE|BASILIQUE|CATHEDRALE|COLLEGIALE|SALLE|CHAMBRE|FUNERAIRE|CREMATORIUM|CIMETIERE|PARVIS|MORTUAIRE|PAROISSE|PAROISSIALE|CATHOLIQUE|PROTESTANT|PROTESTANTE|EVANGELIQUE|REFORMEE|LUTHERIENNE|ORTHODOXE|MOSQUEE|SYNAGOGUE|COMMUNAL|COMMUNALE|MUNICIPAL|SAINT|NOTRE|DAME|DE|DU|DES|D|L|LA|LE|LES|EN|A|AU|SUR|SOUS|ET|OMNICULTE|POLYVALENTE|CEREMONIE)$/;
 var propres=function(t){ return nu(t).split(" ").filter(function(w){ return w.length>1&&!GEN.test(w); }); };
 function ecart(a,b){ var p=[],i,j; for(j=0;j<=b.length;j++) p[j]=j; for(i=1;i<=a.length;i++){ var q=[i]; for(j=1;j<=b.length;j++) q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=q; } return p[b.length]; }
 var pareil=function(a,b){ return a===b||a.length>4&&ecart(a,b)<=1; };
 function lieuCommune(v){ v=S(v); var i=v.lastIndexOf(" · "); if(i>0) return {l:v.slice(0,i).trim(),c:v.slice(i+3).trim()}; var m=/^(.*\S),\s*([^,\d]+)$/.exec(v); return m&&m[2].length<40?{l:m[1],c:m[2].trim()}:{l:v,c:""}; }
 var dans=function(t,c){ return !!c&&(" "+nu(t)+" ").indexOf(" "+nu(c)+" ")>=0; };
 function dossier(it){ var f=it.fields||it, t=sansTest(f.Title).replace(/\s+n[ée]e?\s.*$/i,""), N=[], P=[]; t.split(" ").forEach(function(w){ (w.length>1&&w===w.toUpperCase()&&/\p{L}/u.test(w)?N:P).push(w); });
   var oui=f.Ceremonie==="Oui", inh=f.Ceremonie==="Non"&&f.Obseques==="Inhumation";
   return {k:cle(f.Title),titre:PFNOM.beau(PFNOM.sansNee(sansTest(f.Title))),nom:N.join(" "),prenom:P.join(" "),nee:S(f.NeeNom).toUpperCase(),civ:S(f.Civilite),naiss:jourF(f.Naissance),deces:jourF(f.Deces),
    j:oui?jourF(f.CeremonieLe):inh?jourF(f.InhumLe):"",h:oui?hm(f.CeremonieA):inh?hm(f.InhumA):"",lieu:oui?S(f.CeremonieLieu):"",id:+f.DossierID||0,infoId:it.id,inh:inh,nomInfo:sansTest(f.Title)}; }
 function age(n,d){ var a=jourDe(n), b=jourDe(d), r=b.getFullYear()-a.getFullYear(); return b.getMonth()<a.getMonth()||b.getMonth()===a.getMonth()&&b.getDate()<a.getDate()?r-1:r; }
 /* le défunt de ce bon : même nom, ou nom mal écrit si une date est la même et s'il n'y a qu'un dossier possible */
 function trouver(B,D){ var i, r=null; for(i=0;i<B.noms.length;i++){ var n=B.noms[i], k=cle(n.nom), x=D.filter(function(y){ return y.k===k; }); if(x.length) return {x:x[0],n:n}; }
   B.noms.forEach(function(n){ if(r===false) return; var C=D.filter(function(y){ if(!y.nom||!y.prenom) return false; var c=PFSBR.comparer(y,n.nom), sur=B.deces.some(function(q){ return q.j===y.deces; })||!!(B.cer&&y.j&&B.cer.dates.some(function(q){ return q.j===y.j; })&&(!y.h||B.cer.heures.indexOf(y.h)>=0));
       return sur&&(c.ok&&c.la||c.score>=.72&&c.bas>=.5); }); if(C.length===1&&!r) r={x:C[0],n:n}; else if(C.length) r=false; });
   return r||null; }
 /* x = le dossier, n = son nom sur le bon, dem = {paru, photo} ce qui a été demandé, V = communes connues → [{k, lib, bon, dos, faux}] ; faux : le bon se contredit tout seul, l'Info de dossier n'y est pour rien */
 function comparer(B,x,n,dem,V){ var R=[], plus=function(k,lib,bon,dos,o){ R.push(Object.assign({k:k,lib:lib,bon:bon,dos:dos},o||{})); }; dem=dem||{};
   var c=PFSBR.comparer(x,n.nom); if(!(c.ok&&(c.la||cle(n.nom)===x.k))) plus("nom","Le nom",n.nom,S(x.prenom+" "+x.nom));
   if(!n.h&&n.nee&&x.nee&&!/^monsieur/i.test(x.civ)&&PFNOM.norm(n.nee)!==PFNOM.norm(x.nee)) plus("nee","Le nom de naissance",n.nee.toUpperCase(),x.nee);
   var mort=B.deces.filter(function(q){ return q.j<=(B.paru[0]||"9"); }); if(x.deces&&mort.length===1&&mort[0].j!==x.deces) plus("deces","La date du décès",dit(mort[0].j),dit(x.deces));
   if(B.age!=null&&x.naiss&&x.deces){ var a=age(x.naiss,x.deces); if(a>=0&&a!==B.age) plus("age","L'âge",B.age+" ans",a+" ans"); }
   var C=B.cer; if(C){ var q=C.dates[0];
     if(x.j&&q&&!C.dates.some(function(y){ return y.j===x.j; })) plus("jour","Le jour de la cérémonie",dit(q.j),dit(x.j));
     else if(q&&q.faux) plus("semaine","Le jour de la semaine",q.txt,x.j?dit(x.j):"",{faux:"Le "+dit(q.j,1)+" est un "+JF[jourDe(q.j).getDay()]+"."});
     if(x.h&&C.heures.length&&C.heures.indexOf(x.h)<0) plus("heure","L'heure de la cérémonie",heure(C.heures[0]),heure(x.h));
     if(x.lieu&&C.lieu){ var L=lieuCommune(x.lieu), a1=propres(L.l).filter(function(w){ return !dans(L.c,w); }), tout=propres(C.t), b1=propres(C.lieu).filter(function(w){ return !(V||[]).some(function(v){ return dans(v,w); }); });
       var autre=(V||[]).filter(function(v){ return dans(C.lieu,v)&&!dans(L.c,v)&&!dans(v,L.c); }), commune=!L.c||dans(C.t,L.c)||!autre.length, nom=!a1.length||!b1.length||a1.some(function(w){ return tout.some(function(y){ return pareil(w,y); }); });
       if(!nom||!commune) plus("lieu","Le lieu",C.lieu,PFNOM.lieu(x.lieu)); } }
   var der=B.paru[0]; if(der){ var ferme=window.PFFERIE&&PFFERIE.sansJournal?PFFERIE.sansJournal(der):"";
     if(dem.paru&&B.paru.indexOf(dem.paru)<0) plus("paru","La date de parution",dit(der),dit(dem.paru),{la:"Demandé"});
     else if(ferme) plus("ferme","La date de parution",dit(der),"",{faux:"Le journal ne paraît pas "+ferme+"."});
     else if(x.j&&der>x.j) plus("apres","La date de parution",dit(der),"",{faux:"L'avis paraîtrait après la cérémonie du "+dit(x.j,1)+"."}); }
   if(dem.photo!=null&&dem.photo!==B.photo) plus("photo","La photo",B.photo?"Avec photo":"Sans photo",dem.photo?"Avec photo":"Sans photo",{la:"Demandé"});
   return R; }
 /* « parution du 30/12 · avec photo », écrit au Journal quand l'avis est parti de l'appli */
 function demande(J,x){ var f=J.filter(function(y){ return y.Etat!=="Annulé"&&/^Avis mortuaire envoyé/i.test(S(y.Libelle))&&cle(y.Title)===x.k; }).sort(function(a,b){ return Date.parse(b.Quand)-Date.parse(a.Quand); })[0]; if(!f) return {};
   var m=S(f.Motif), p=/parution du (\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i.exec(m); return {paru:p?jourF(p[1]):"",photo:/avec photo/i.test(m)?true:/sans photo/i.test(m)?false:null}; }

 /* les bons encore utiles → une ligne chacun */
 function limite(B){ var d=jourDe(B.paru[0]); d.setDate(d.getDate()-1); d.setHours(17,0,0,0); return d; }
 function dernier(L){ var R={}; L.forEach(function(b){ if(b&&(!R[b.num]||b.recu>R[b.num].recu)) R[b.num]=b; }); return Object.keys(R).map(function(k){ return R[k]; }); }   /* un bon refait remplace l'ancien */
 function lignes(L,I,J,maintenant){ var auj=maintenant||new Date(), jour=iso(auj), D=I.map(dossier).filter(function(x){ return x.k; }).sort(function(a,b){ return b.infoId-a.infoId; }), vu={}, V=[];
   D=D.filter(function(x){ if(vu[x.k]) return false; return vu[x.k]=1; }); D.forEach(function(x){ var c=lieuCommune(x.lieu).c; if(c&&V.indexOf(c)<0) V.push(c); });
   var fait=J.filter(function(f){ return f.Etape==="BON"&&f.Etat!=="Annulé"; }).map(function(f){ return motif(f.Motif); });
   return dernier(L).filter(function(b){ return b.avis&&b.paru.length&&b.paru[0]>jour; }).map(function(b){ var t=trouver(b,D); if(!t) return null; var E=comparer(b,t.x,t.n,demande(J,t.x),V), rc=empreinte(b.recu);
     if(!E.length) return fait.some(function(m){ return m.avis===b.num&&(m.vu===rc||S(m.cor).split(".")[1]===rc); })?null:{b:b,x:t.x,E:E,id:b.num+"."+rc,recu:rc,lim:limite(b)};   /* tout colle : une personne le relit une fois */
     var id=empreinte([b.num].concat(E.map(function(e){ return e.k+"|"+e.bon+"|"+e.dos; })).join(";")); if(fait.some(function(m){ return m.avis===b.num&&(m.cor===id+"."+rc||m.juste===id); })) return null;
     return {b:b,x:t.x,E:E,id:id,recu:rc,lim:limite(b)}; }).filter(Boolean).sort(function(a,b){ return !a.E.length-!b.E.length||a.lim-b.lim; }); }

 /* ---------- le mail au journal : court, un tableau, relu et envoyé par une personne ---------- */
 function mail(l,F,libre){ var td='<td style="padding:3px 18px 3px 0;vertical-align:top', B=l.b;
   return {objet:"AVIS N° "+B.num+" : correction avant parution du "+B.paru[0].split("-").reverse().join("/"),
    html:"<p>Bonjour,</p><p>Dans le bon à tirer de l'avis <b>N° "+esc(B.num)+"</b> ("+esc(l.x.titre)+"), merci de corriger avant la parution du <b>"+esc(dit(B.paru[0]))+"</b> :</p>"
     +(F.length?'<table style="border-collapse:collapse;margin:0 0 14px"><tr>'+td+';color:#444"></td>'+td+';color:#444">Vous avez écrit</td>'+td+';color:#444">Il faut écrire</td></tr>'
     +F.map(function(e){ return "<tr>"+td+';color:#444">'+esc(e.lib)+"</td>"+td+'"><s>'+esc(e.bon)+"</s></td>"+td+'"><b>'+esc(e.dos||e.faux)+"</b></td></tr>"; }).join("")+"</table>":"")+(S(libre)?"<p>"+esc(String(libre).trim()).replace(/\n/g,"<br>")+"</p>":"")
     +"<p>Merci de nous renvoyer le bon à tirer corrigé.</p>"}; }

 /* ---------- la fenêtre « Lequel est juste ? » ---------- */
 function css(){ if(document.getElementById("pfbjS")) return; var s=document.createElement("style"); s.id="pfbjS"; s.textContent=
  "#pfbj{position:fixed;inset:0;outline:0;display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;border:0;margin:0;width:auto;height:auto;max-width:none;max-height:none;background:rgba(245,245,247,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}#pfbj::backdrop{background:none}#pfbj.fi{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}"
  +"#pfbj .w{background:#fff;color:#1d2b4a;border-radius:24px;width:100%;max-width:600px;max-height:calc(100dvh - 32px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(29,43,74,.18);font:17px/1.4 Inter,-apple-system,Helvetica,Arial,sans-serif;text-align:left}"
  +"#pfbj .hd{display:flex;gap:10px;padding:22px 22px 8px}#pfbj h2{flex:1;margin:0;font-size:25px;line-height:1.15;letter-spacing:-.01em;color:#1d2b4a}#pfbj h2 small{display:block;margin-top:5px;font-size:16px;font-weight:500;letter-spacing:0;color:#5f6677}#pfbj .x{border:0;background:#eef0f4;color:#5f6677;width:44px;height:44px;border-radius:50%;font:inherit;cursor:pointer;flex:none}"
  +"#pfbj .co{overflow:auto;flex:1;padding:0 22px 6px}#pfbj .l{margin-top:16px}#pfbj .l>b{display:block;margin-bottom:8px}#pfbj .c{display:grid;grid-template-columns:1fr 1fr;gap:10px}"
  +"#pfbj .c button{min-height:76px;margin:0;width:auto;border:1.5px solid #d2d2d7;background:#fff;color:#1d2b4a;border-radius:16px;padding:10px 12px;font:inherit;font-weight:650;line-height:1.25;text-align:left;cursor:pointer;overflow-wrap:anywhere;min-width:0}#pfbj .c small{display:block;font-size:14px;font-weight:500;color:#5f6677;margin-bottom:3px}#pfbj .c button[aria-pressed=true]{border-color:#0071e3;background:#e8f1fd;color:#0058b0}"
  +"#pfbj .n{margin:8px 0 0;font-size:15px;color:#8f4a00}#pfbj .ma{margin-top:14px;background:#f5f5f7;border-radius:18px;padding:16px 18px;overflow-wrap:anywhere}#pfbj .ma .a{color:#5f6677;border-bottom:1px solid #e0e2e8;padding-bottom:9px;margin-bottom:11px;font-size:15px}#pfbj .ma .ob{font-weight:700;margin-bottom:10px}#pfbj .ma p{margin:0 0 10px}#pfbj .ma td{font-size:16px}#pfbj .ma s{color:#a3231a}"
  +"#pfbj .er{padding:0 22px;color:#a85200;font-weight:600;font-size:15px}#pfbj .er:empty{display:none}#pfbj .bt{display:flex;gap:10px;padding:14px 22px 20px}#pfbj .bt .b{min-height:52px;margin:0;width:auto;border-radius:14px;border:0;padding:0 18px;font:inherit;font-weight:650;cursor:pointer;background:#eef0f4;color:#1d2b4a;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}#pfbj .bt .k{flex:1;background:#0071e3;color:#fff}#pfbj .bt .k:disabled{background:#e3e5ea;color:#5f6677;cursor:default}"
  +"#pfbj .ok{margin:6px 0 12px;color:#1a7f37;font-weight:650}#pfbj .pg canvas,#pfbj .pg .ex{display:block;width:100%;height:auto;margin:0 0 10px;border:1px solid #e0e2e8;border-radius:10px;background:#fff;box-sizing:border-box}#pfbj .pg .ex{padding:22px 18px;font:17px/1.5 Georgia,serif;text-align:center;white-space:pre-line}#pfbj .pg .at{padding:34px 10px;text-align:center;color:#5f6677}#pfbj .pg a{color:#0071e3;font-weight:650}#pfbj .lb{display:block;margin:16px 0 8px;font-weight:650}#pfbj textarea{display:block;width:100%;box-sizing:border-box;border:1.5px solid #d2d2d7;border-radius:14px;padding:12px 14px;background:#fff;color:#1d2b4a;font:inherit;font-size:17px}"
  +"#pfbj button:focus-visible,#pfbj a:focus-visible{outline:3px solid #8ec3f8;outline-offset:2px}@media(max-width:700px){#pfbj{padding:0;align-items:flex-end}#pfbj .w{border-radius:24px 24px 0 0;max-height:94dvh}#pfbj .bt{padding-bottom:calc(16px + env(safe-area-inset-bottom))}}";
  document.head.appendChild(s); }
 function fermer(){ var w=document.getElementById("pfbj"); if(w) w.remove(); }
 var rate=function(e){ return e&&e.attente?"Pas encore noté : cet ordinateur n'est pas relié à contact@. Ce sera fait dès qu'il le sera.":"Pas noté : réessayez."; };
 async function noter(l,lib,mo,o){ var r=await PFJOURNAL.noter({nom:l.x.titre,dossierId:l.x.id,etape:"BON",etat:"Fait",libelle:lib,motif:"avis="+l.b.num+";"+mo},{jeton:o.jeton}); if(r&&r.attente){ var e=new Error("attente"); e.attente=true; throw e; } }
 /* son nom et le n° de son DOSSIER (jamais le n° de la ligne Info de dossier : ce serait un autre défunt), ouverte au bon endroit */
 function versInfo(x,R,o){ var k=R[0].k, et=/^(jour|heure|lieu|semaine)$/.test(k)?(x.inh?"ensuite":"cer"):k==="deces"?"repos":"defunt"; return "info-dossier/"+(o.demo?"?demo":o.test?"?test="+encodeURIComponent(o.test):"")+"#defunt="+encodeURIComponent(x.nomInfo)+(x.id?"&id="+x.id:"")+"&page=1&etape="+et; }
 function ouvrir(l,o){ css(); fermer(); var w=document.createElement("dialog"), choix={}, tout=!l.E.length, vue=tout?"bon":"choix", libre="", dessin=null, calme=Date.now()+400, $=function(q){ return w.querySelector(q); }; w.id="pfbj"; w.setAttribute("aria-labelledby","pfbjT"); document.body.appendChild(w); if(w.showModal) w.showModal(); else w.setAttribute("open","");
  w.addEventListener("cancel",function(){ setTimeout(fermer,0); });
  var aCorriger=function(){ return l.E.filter(function(e,i){ return choix[i]==="dos"; }); }, aRevoir=function(){ return l.E.filter(function(e,i){ return choix[i]==="bon"&&!e.faux&&!e.la; }); };
  var tete=function(t,s){ return '<div class="hd"><h2 id="pfbjT">'+t+"<small>"+s+'</small></h2><button type="button" class="x" data-a="x" aria-label="Fermer">✕</button></div>'; };
  /* double clic : le 2e clic tombait sur le bouton arrivé à la même place (« Préparer » puis « Envoyer »), ou sur l'accueil une fois la fenêtre fermée */
  function aller(v){ vue=v; calme=Date.now()+400; dessiner(); }
  function finir(){ w.innerHTML=""; w.className="fi"; setTimeout(function(){ w.remove(); },400); }
  function dessiner(){ var tot=l.E.length, n=Object.keys(choix).length, F=aCorriger();
    if(vue==="choix") w.innerHTML='<div class="w">'+tete(l.E.every(function(e){ return e.faux; })?"À vérifier sur le bon":"Lequel est juste ?",esc(l.x.titre)+" · avis N° "+esc(l.b.num))+'<div class="co">'
      +l.E.map(function(e,i){ var b=function(c,p,t){ return '<button type="button" data-i="'+i+'" data-c="'+c+'" aria-pressed="'+(choix[i]===c)+'"><small>'+p+"</small>"+esc(t)+"</button>"; };
        return '<div class="l"><b>'+esc(e.lib)+"</b>"+'<div class="c">'+(e.faux?b("bon",esc(e.bon),"C'est voulu")+b("dos",esc(e.faux),"À corriger"):b("bon","Le journal",e.bon)+b("dos",e.la||"Info de dossier",e.dos))+"</div>"+(choix[i]==="bon"&&!e.faux&&!e.la?'<p class="n">Pensez à corriger l\'Info de dossier.</p>':"")+"</div>"; }).join("")
      +'</div><div class="er" role="alert"></div><div class="bt"><button type="button" class="b" data-a="bon">Voir le bon</button><button type="button" class="b k" data-a="suite"'+(n<tot?" disabled":"")+">"+(n<tot?"Choisissez":F.length?"Préparer la correction":"C'est noté")+"</button></div></div>";
    else if(vue==="bon"){ w.innerHTML='<div class="w">'+tete(tout?"Le bon du journal":"Le bon",esc(l.x.titre)+" · paraît "+esc(dit(l.b.paru[0],0)))+'<div class="co">'+(tout?'<p class="ok">✓ Tout correspond au dossier. Regardez la photo et la famille.</p>':"")+'<div class="pg"></div></div><div class="er" role="alert"></div><div class="bt">'
      +(tout?'<button type="button" class="b" data-a="corriger">Corriger</button><button type="button" class="b k" data-a="vu">C\'est bon</button>':'<button type="button" class="b k" data-a="retour">Retour</button>')+"</div></div>"; if(!dessin) dessin=document.createElement("div"), dessiner1(l,o,dessin); $(".pg").appendChild(dessin); }
    else { var m=mail(l,F); w.innerHTML='<div class="w">'+tete("Correction au journal",esc(l.x.titre))+'<div class="co"><div class="ma"><div class="a">À <b>'+esc(/@/.test(o.test||"")?o.test:JOURNAL)+'</b></div><div class="ob">'+esc(m.objet)+"</div>"+(tout?"":m.html)+'</div><label class="lb" for="pfbjL">'+(tout?"Que faut-il corriger ?":"Autre chose (facultatif)")+'</label><textarea id="pfbjL" rows="'+(tout?4:2)+'" spellcheck="true" lang="fr">'+esc(libre)+"</textarea>"
      +(new Date()>l.lim?'<p class="n">Il est plus de 17 h la veille de la parution : appelez aussi le journal.</p>':"")+'</div><div class="er" role="alert"></div><div class="bt"><button type="button" class="b" data-a="retour">Retour</button><button type="button" class="b k" data-a="envoi"'+(tout&&!S(libre)?" disabled":"")+'>Envoyer la correction</button></div></div>'; } }
  dessiner();
  w.addEventListener("input",function(ev){ if(ev.target.id!=="pfbjL") return; libre=ev.target.value; if(tout) $('[data-a="envoi"]').disabled=!S(libre); });
  w.addEventListener("click",async function(ev){ if(Date.now()<calme){ ev.preventDefault(); return; } var b=ev.target.closest("[data-a],[data-c]"); if(!b||b.disabled) return; var a=b.dataset.a;
    if(b.dataset.c){ var sc=$(".co").scrollTop; choix[b.dataset.i]=b.dataset.c; dessiner(); $(".co").scrollTop=sc; $('[data-i="'+b.dataset.i+'"][data-c="'+b.dataset.c+'"]').focus(); return; }
    if(a==="x") return finir(); if(a==="bon") return aller("bon");
    if(a==="retour") return aller(tout?"bon":"choix"); if(a==="corriger"){ aller("mail"); $("#pfbjL").focus(); return; } if(a==="suite"&&aCorriger().length) return aller("mail");
    var er=$(".er"), R=aRevoir(), info=R.length?" · à corriger dans l'Info de dossier : "+R.map(function(e){ return e.lib.replace(/^(le|la|les) |^l'/i,""); }).join(", "):""; er.textContent=""; b.disabled=true;
    if(a==="vu"){ try{ await noter(l,"Bon du journal relu","vu="+l.recu,o); }catch(y){ b.disabled=false; er.textContent=rate(y); return; } fin("✓ Bon relu, rien à envoyer",[]); return; }
    if(a!=="suite"&&a!=="envoi"){ b.disabled=false; return; }
    if(a==="suite"){ try{ await noter(l,"Bon du journal vérifié"+info,"juste="+l.id,o); }catch(y){ b.disabled=false; er.textContent=rate(y); return; } fin("✓ C'est noté",R); return; }
    b.textContent="Envoi…"; var F=aCorriger();
    try{ if(!o.demo){ await o.jeton(["Mail.Send"]);   /* le droit d'abord : une fenêtre Microsoft demandée après une attente serait bloquée */
        var d=await PFJOURNAL.recent(o.test?"SUPPRIMER TEST "+l.x.titre:l.x.titre,/^Bon du journal : correction/,30,{jeton:o.jeton}); if(d){ er.textContent="Déjà envoyé"+(d.Par?" par "+d.Par:"")+" il y a moins de 30 minutes."; b.textContent="Déjà envoyé"; return; } }
      if(o.test&&!/@/.test(o.test)) throw new Error("essai sans adresse");
      var m=mail(l,F,libre); await PFCONFIRME.envoyer({a:o.test||JOURNAL,objet:m.objet,html:m.html},o); }
    catch(y){ b.disabled=false; b.textContent="Envoyer la correction"; er.textContent=(window.PFLU&&PFLU.mail?PFLU.mail(y):"Le mail n'est pas parti : réessayez."); return; }
    var souci=""; try{ await noter(l,"Bon du journal : correction demandée"+info,"cor="+(tout?"libre":l.id)+"."+l.recu,o); }catch(y){ souci="Mail parti. "+rate(y); }
    fin(souci?"⚠️ "+souci:(o.demo?"Exemple, rien n'est parti · ":"")+"✓ Correction envoyée",R); });
  function fin(t,R){ o.apres(); if(!R.length){ finir(); PFCONFIRME.toast(t); return; } calme=Date.now()+400;
    w.innerHTML='<div class="w">'+tete(esc(t),"Il reste l'Info de dossier")+'<div class="co">'+R.map(function(e){ return '<div class="l"><b>'+esc(e.lib)+'</b><span>Mettre « '+esc(e.bon)+" »</span></div>"; }).join("")+'</div><div class="bt"><button type="button" class="b" data-a="x">Plus tard</button><a class="b k" href="'+esc(versInfo(l.x,R,o))+'">Ouvrir l\'Info de dossier</a></div></div>'; } }

 /* ---------- la boîte contact@ : les mails du journal, et eux seuls ---------- */
 async function gx(u,t,brut){ var r=await fetch(u,{headers:{Authorization:"Bearer "+t},cache:"no-store"}); if(!r.ok){ var e=new Error("Microsoft "+r.status); e.status=r.status; throw e; } return brut?r.arrayBuffer():r.json(); }
 async function tout(u,t){ var L=[]; while(u){ var j=await gx(u,t); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 var J=null;
 async function pdfjs(){ if(!J){ J=await import(BASE+"pdfjs/pdf.min.mjs"); if(!J.GlobalWorkerOptions.workerSrc) J.GlobalWorkerOptions.workerSrc=BASE+"pdfjs/pdf.worker.min.mjs"; } return J; }
 /* le bon, tel que le journal l'a envoyé : la page de l'avis d'abord (la dernière), puis la feuille de commande */
 async function dessiner1(l,o,Z){ var b=l.b; Z.innerHTML='<div class="at">Le bon arrive…</div>';
   if(o.demo){ Z.innerHTML='<div class="ex">'+esc(b.exemple||"")+"</div>"; return; }
   try{ if(!b.m) throw new Error("bon sans mail"); var X=await gx(GR+"me/messages/"+encodeURIComponent(b.m)+"/attachments/"+encodeURIComponent(b.pj)+"/$value",await o.jeton(["Mail.ReadWrite"]),true), D=await (await pdfjs()).getDocument({data:new Uint8Array(X),isEvalSupported:false}).promise, C=[];
     for(var i=Math.min(D.numPages,6);i>=1;i--){ var p=await D.getPage(i), v=p.getViewport({scale:1}); v=p.getViewport({scale:1400/v.width}); var c=document.createElement("canvas"); c.width=Math.round(v.width); c.height=Math.round(v.height); await p.render({canvasContext:c.getContext("2d"),viewport:v}).promise; C.push(c); }
     Z.replaceChildren.apply(Z,C); D.destroy(); }
   catch(e){ console.warn("bon",e); Z.innerHTML='<div class="at">Le bon ne s\'affiche pas ici.<br><a href="'+esc(b.lien||"#")+'" target="_blank" rel="noopener">Ouvrir le mail</a></div>'; } }
 async function textePdf(octets){ await pdfjs();
   var D=await J.getDocument({data:new Uint8Array(octets),isEvalSupported:false}).promise, P=[]; try{ for(var i=1;i<=Math.min(D.numPages,6);i++) P.push((await (await D.getPage(i)).getTextContent()).items.map(function(x){ return x.str+(x.hasEOL?"\n":""); }).join("")); } finally{ D.destroy(); } return P; }
 var lus=function(){ try{ return JSON.parse(sessionStorage.getItem(KS)||"{}"); }catch(e){ return {}; } };
 async function bons(o){ var t=await o.jeton(["Mail.ReadWrite"]), de=new Date(Date.now()-10*864e5).toISOString(), qui=/@/.test(o.test||"")?DE.concat(o.test):DE;
   var suite=function(q){ return PFPRIVE.suite({get:function(u){ return gx(u,t); },url:GR+"me/messages?"+q+"&$top=50",sel:"id,subject,receivedDateTime,webLink,isDraft,hasAttachments",max:3}); }, M;   /* « personnel », « privé » : jamais ouverts */
   try{ M=await suite("$filter="+encodeURIComponent("receivedDateTime ge "+de+" and ("+qui.map(function(q){ return "from/emailAddress/address eq '"+q.replace(/'/g,"''")+"'"; }).join(" or ")+")")); }
   catch(e){ if(e.status!==400) throw e; M=(await suite("$search="+encodeURIComponent('"'+qui.map(function(q){ return "from:"+q; }).join(" OR ")+'"'))).filter(function(m){ return m.receivedDateTime>=de; }); }   /* même recherche, écrite autrement */
   M=M.filter(function(m){ return !m.isDraft&&m.hasAttachments; }).sort(function(a,b){ return String(b.receivedDateTime).localeCompare(String(a.receivedDateTime)); });
   var K=lus(), N={}, vus={}, R=[]; for(var i=0;i<M.length;i++){ var m=M[i], num=(/\b(99\d{7})\b/.exec(m.subject||"")||[])[1]; if(num&&vus[num]) continue;   /* un plus récent a déjà ce numéro */
     var L=K[m.id]; if(!L){ L=[]; var A=(await gx(GR+"me/messages/"+encodeURIComponent(m.id)+"/attachments?$select=id,name,contentType,size",t)).value||[];
       for(var k=0;k<A.length;k++){ if(!/\.pdf$/i.test(A[k].name||"")||A[k].size>8e6) continue; try{ var B=lire(await textePdf(await gx(GR+"me/messages/"+encodeURIComponent(m.id)+"/attachments/"+encodeURIComponent(A[k].id)+"/$value",t,true))); if(B){ B.recu=m.receivedDateTime; B.lien=m.webLink; B.m=m.id; B.pj=A[k].id; L.push(B); } }catch(e){ if(e.status) throw e; console.warn("bon illisible",e.name); } } }
     N[m.id]=L; L.forEach(function(b){ vus[b.num]=1; R.push(b); }); }
   try{ sessionStorage.setItem(KS,JSON.stringify(N)); }catch(e){} return R; }

 /* ---------- l'accueil ---------- */
 function exemples(){ var j=function(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return d; }, f=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); }, long=function(d){ return dit(iso(d)).replace(/ \d{4}$/,"")+" "+d.getFullYear(); }, paru=j(1);
   while(window.PFFERIE&&PFFERIE.sansJournal&&PFFERIE.sansJournal(iso(paru))) paru.setDate(paru.getDate()+1); var c=new Date(+paru); c.setDate(c.getDate()+3);
   var un=function(num,qui,nee,e,h){ var t="FORBACH\nNous avons la profonde tristesse de vous faire part du décès de\nMadame "+qui+"\nnée "+nee+"\nsurvenu le "+long(j(-2))+".\nLa cérémonie religieuse sera célébrée le "+long(c)+", à "+h+", en l’église Saint-Rémi de Forbach.\nDe la part de :\n"+e; return Object.assign(lire(["N° d’ordre "+num+"\nType d’avis Avis de Décès\nDate(s) de parution "+f(paru)+"\n",t]),{recu:iso(new Date()),lien:"#",exemple:t}); };
   var dos=function(id,t,nee){ return {id:id,fields:{Title:t,Civilite:"Madame",NeeNom:nee,Naissance:"02/03/1941",Deces:f(j(-2)),Ceremonie:"Oui",CeremonieLieu:"Église Saint-Rémi · Forbach",CeremonieLe:f(c),CeremonieA:"14h30",Obseques:"Crémation"}}; };
   return {info:[dos(41,"Alix EXEMPLE","MODÈLE"),dos(42,"Sacha DÉMO","SPÉCIMEN")],bons:[un(990000001,"Alix EXEMPLE","MODÈLE","Paul EXEMPLE, son époux.","15 h 30"),un(990000002,"Sacha DÉMO","SPÉCIMEN","Louis DÉMO, son époux ;\nJulien et Claire, ses enfants ;\nainsi que de toute la famille.","14 h 30")]}; }
 var NOM={nom:"le nom",nee:"le nom de naissance",deces:"la date du décès",age:"l'âge",jour:"le jour",semaine:"le jour",heure:"l'heure",lieu:"le lieu",paru:"la parution",ferme:"la parution",apres:"la parution",photo:"la photo"};
 function monter(o){ var box=o.box, V=[], occupe=false; if(!box||!window.PFJOURNAL||!window.PFNOM||!window.PFOBS||!window.PFSBR||!window.PFCONFIRME) return null; o.apres=function(){ charger(); };
   function dessiner(){ box.innerHTML=V.slice(0,6).map(function(l,i){
      if(!l.E.length) return '<div data-id="bon-'+esc(l.b.num)+'" data-cle="'+esc(l.id)+'" data-court="Bon du journal à relire" data-lim="'+l.lim.toISOString()+'"><i>📰</i><div><b>Bon du journal à relire : '+esc(l.x.titre)+"</b><span>Paraît "+esc(dit(l.b.paru[0]))+'</span></div><div class="ac"><a class="pr" href="#" role="button" data-bjo="'+i+'">Relire</a></div></div>';
      var q=l.E.map(function(e){ return NOM[e.k]; }).filter(function(x,k,T){ return T.indexOf(x)===k; }), e=l.E[0], t=l.E.length>1?q.join(", "):e.faux||q[0]+" : "+e.bon+" ou "+e.dos+" ?";
      return '<div data-id="bon-'+esc(l.b.num)+'" data-cle="'+esc(l.id)+'" data-court="Avis du journal à vérifier" data-haut data-lim="'+l.lim.toISOString()+'"><i>📰</i><div><b>Avis du journal à vérifier : '+esc(l.x.titre)+"</b><span>"+esc(t.replace(/^./,function(c){ return c.toUpperCase(); }))+'</span></div><div class="ac"><a class="pr" href="#" role="button" data-bjo="'+i+'">Vérifier</a></div></div>'; }).join(""); }
   async function charger(){ if(occupe) return; occupe=true; try{ var I, L, Jo;
      if(o.demo){ var E=exemples(); I=E.info; L=E.bons; Jo=PFJOURNAL.demoLignes(); }
      else { L=await bons(o); if(L.length){ var t=await o.jeton(["Sites.Read.All"]), R=await Promise.all([tout(G+"InfoDossier/items?$expand=fields($select=Title,Civilite,NeeNom,Naissance,Deces,Ceremonie,CeremonieLieu,CeremonieLe,CeremonieA,Obseques,InhumLe,InhumA,DossierID)&$top=999",t),tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,Etape,Libelle,Etat,Motif,Quand)&$top=999",t)]);
          var garde=function(i){ var x=/SUPPRIMER/i.test(S((i.fields||{}).Title)); return o.test?x:!x; }; I=R[0].filter(garde); Jo=R[1].filter(garde).map(function(i){ return i.fields; }); } else { I=[]; Jo=[]; } }
      V=lignes(L,I,Jo); dessiner(); if(window.PFLU) PFLU.ok(box.id); }catch(e){ console.warn("bon du journal",e); if(window.PFLU) PFLU.ko(box.id); } occupe=false; }
   box.addEventListener("click",function(e){ var b=e.target.closest("[data-bjo]"); if(b){ e.preventDefault(); ouvrir(V[+b.dataset.bjo],o); } });
   charger(); return {charger:charger}; }
 window.PFBON={lire:lire,comparer:comparer,trouver:trouver,dossier:dossier,lignes:lignes,mail:mail,versInfo:versInfo,monter:monter,textePdf:textePdf};
})();
