/* 29/12/2026 (l'agence : « peut-être qu'il a demandé les choses directement par mail ») : ce que les mails disent tout seuls, par des règles, sans IA.
   Lignes ajoutées dans la boîte « Sarrebruck » de l'accueil (lib/sarrebruck.js appelle PFSUIVIS.suite) : aucun écran de plus.
     1) Crémation confirmée   le crématorium donne un autre jour ou une autre heure que le dossier → « Noter » (dossier + Planning), une personne valide, s'annule.
     2) Pas de réponse        demande ou bon parti depuis 2 jours, crémation à venir, aucun mail qui en parle → relance prête à relire. Lecture ratée = rien n'est dit.
     3) Mail parti d'Outlook  un mail de contact@ au crématorium, au marbrier ou au journal → « Mail envoyé à 14 h 12 » noté au Journal. Sûr = noté, s'annule ; doute = une question.
   Avis réglementaire (29/12/2026) : TOUT est fermé tant que l'équipe n'est pas prévenue (PFPRIVE.ouvert), Sarrebruck compris.
   Les mails de Sarrebruck sont déjà lus pour le nom (lib/sarrebruck.js) : rien de plus n'est demandé à Microsoft. Pour les mails partis : destinataire (liste fermée ci-dessous), objet, heure, pièce jointe oui ou non.
   Jamais le texte ni la pièce jointe, jamais qui a envoyé, « Personnel » et « Privé » écartés (lib/mails-prives.js). « Mail envoyé » ne veut pas dire « accordé ».
   Journal : N2 / N4 / AVIS / SBR (dem=1), Motif « mail=<empreinte> » · ENV = pas ça, ou annulé · CRE « conf=<empreinte> » (garder l'heure du dossier), « rel=1 », « rep=1 ».
     PFSUIVIS.confirmation(mail)          mail de Saint-Avold → {qui, q}   · PFSUIVIS.heure(texte, jour)   l'heure écrite à côté de ce jour
     PFSUIVIS.classer(mails, D, J, now)   → {surs, doutes}                 · PFSUIVIS.lignes(…)            les lignes 1) et 2)   (simples calculs, testables) */
(function(){
 "use strict";
 if(window.PFSUIVIS) return;
 var GR="https://graph.microsoft.com/v1.0/", G=GR+"sites/pfburkhard.sharepoint.com:/sites/PFBurkhard:/lists/", BOITE="contact@pf-burkhard.fr", JR=864e5;
 var CIBLES=[{id:"sta",dom:"crematoriums.fr",mot:"au crématorium",re:/avold/i,etape:"N2",a:"saint-avold@crematoriums.fr"},{id:"sbr",dom:"feuerbestattung-saar.de",mot:"au crématorium",re:/sarre?br|saarbr/i,etape:"N2",a:"krematorium-saarbruecken@feuerbestattung-saar.de"},
   {id:"mar",dom:"lamarbreriedekeskastel.fr",mot:"au marbrier",etape:"N4"},{id:"jou",dom:"republicain-lorrain.fr",mot:"au journal",etape:"AVIS"},{id:"jou",dom:"libramemoria.com",mot:"au journal",etape:"AVIS"}];
 var S=function(v){ return String(v==null?"":v).replace(/\s+/g," ").trim(); }, z=function(n){ return String(n).padStart(2,"0"); };
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var nu=function(n){ return S(n).replace(/^SUPPRIMER TEST\s+/i,""); }, cle=function(n){ return PFNOM.cle(nu(n)); }, actif=function(f){ return !/annul/i.test(S(f.Etat)); };
 var lu=function(m,k){ var r=new RegExp("(?:^|;)\\s*"+k+"=([^;]*)").exec(S(m)); return r?r[1].trim():""; };
 var minuit=function(t){ var d=new Date(t); d.setHours(0,0,0,0); return +d; }, memeJour=function(a,b){ return minuit(a)===minuit(b); };
 var hTxt=function(d){ d=new Date(d); return d.getHours()+" h"+(d.getMinutes()?" "+z(d.getMinutes()):""); };
 var jTxt=function(d,now){ d=new Date(d); return memeJour(d,now)?"":memeJour(d,now-JR)?"hier ":"le "+z(d.getDate())+"/"+z(d.getMonth()+1)+" "; };
 var JF=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MF=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var long=function(d,h){ d=new Date(d); return JF[d.getDay()]+" "+d.getDate()+" "+MF[d.getMonth()]+(h===false?"":" à "+hTxt(d)); };
 var empreinte=function(t){ var h=5381; t=String(t); for(var i=0;i<t.length;i++) h=((h*33)^t.charCodeAt(i))>>>0; return h.toString(36); };

 /* ---------- la confirmation ---------- */
 function confirmation(m){ var t=S(m.objet)+" \n "+S(m.corps), d=/date et heure de r[ée]servation\s*:?\s*(?:le\s*)?(\d{1,2})\/(\d{1,2})\/(\d{4})\s*(?:[àa]|,)?\s*(\d{1,2})\s*[:hH]\s*(\d{2})?/i.exec(t); if(!d||!/confirm/i.test(t)) return null;
  var q=new Date(+d[3],+d[2]-1,+d[1],+d[4],+(d[5]||0)); if(q.getDate()!==+d[1]||+d[4]>23||+(d[5]||0)>59) return null;
  var n=/pour le d[ée]funte?\s+(.+?)\s+(?:a [ée]t[ée]|est) confirm/i.exec(S(m.corps))||/pour le d[ée]funte?\s+(.+)$/i.exec(S(m.objet)); return n?{qui:S(n[1]),q:q}:null; }
 /* l'heure écrite à côté du jour (« 17.12 14 Uhr », « 22.12. 12:00hrs ») → minutes, ou null dès qu'il y en a deux, ou aucune */
 function heure(t,jour){ var J=new RegExp("(?:^|[^\\d.])0?"+jour.getDate()+"\\.\\s?0?"+(jour.getMonth()+1)+"(?:\\.\\s?(?:20)?\\d{2}(?![\\d:.]|\\s?(?:uhr|h)))?\\.?(?=\\D|$)","i"), L=String(t||"").replace(/\r/g,"").split("\n"), H=[];
  L.forEach(function(l,i){ var p=J.exec(l); if(!p) return; var lire=function(s){ var R=[], x, re=/(?:^|[^\d.,\/])(\d{1,2})(?:\s?[:.hH]\s?(\d{2})(?!\d|\.)|\s?(?:uhr|hrs?|h)(?![a-z]))/gi; while((x=re.exec(s))) if(+x[1]>5&&+x[1]<21&&+(x[2]||0)<60) R.push(+x[1]*60+ +(x[2]||0)); return R; };
    var r=lire(l.replace(J," ").replace(/\d{1,2}\.\s?\d{1,2}\.(\s?\d{2,4}(?![\d:.]|\s?(?:uhr|h)))?/gi," ")); if(!r.length&&L[i+1]&&!/\d{1,2}\.\s?\d{1,2}/.test(L[i+1].replace(/\d{1,2}[.:]\d{2}\s?(uhr|h)/i,""))) r=lire(L[i+1]); H=H.concat(r); });
  H=H.filter(function(h,i){ return H.indexOf(h)===i; }); return H.length===1?H[0]:null; }

 /* 30/12/2026 : Sarrebruck confirme un AUTRE JOUR que le dossier. Avant, ce mail était ignoré : l'appli se taisait, ou disait « Pas de réponse ».
    Une date écrite « 08/01 », « 8 janvier » ou « 8. Januar » se lit comme « 08.01 ». */
 var MOIS="jan f[ée]v|feb m[aä]r avr|apr mai jui?n jui?l ao[uû]|aug sep o[ck]t nov d[ée][cz]".split(" ");
 function clair(m){ var f=function(t){ return String(t||"").replace(/(^|[^\d.\/])(\d{1,2})\/(\d{1,2})(?:\/((?:20)?\d{2}))?(?![\d\/])/g,function(a,p,j,o,y){ return p+j+"."+o+"."+(y||""); })
   .replace(/(^|[^\d.])(\d{1,2})(?:er)?\.?\s+(\p{L}{3,9})\.?(?:\s+(20\d{2}))?(?!\p{L})/gu,function(a,p,j,o,y){ var i=MOIS.findIndex(function(r){ return new RegExp("^(?:"+r+")","i").test(o); }); return i<0||!/^(jan|f[ée]v|feb|mars?$|m[aä]rz|avr|apr|mai$|jui|jun|jul|ao[uû]t|aug|sept|o[ck]t|nov|d[ée][cz])/i.test(o)?a:p+j+"."+(i+1)+"."+(y||" "); }); };
  return {id:m.id,objet:f(m.objet),corps:f(m.corps),recu:m.recu}; }
 var PASRDV=/\burnen?\b|abhol|retrait|rechnung|facture|\bfrist\b|sp[äa]testens|\bbis zum\b|avant le|au plus tard|\bgeb\b|geboren|\bn[ée]e? le\b|verstorben|d[ée]c[ée]d[ée]e? le/i, NON=/\bnicht\b|\bleider\b|\babgesagt|storn|annul|impossible|pas possible|malheureusement|\bkein/i, BOUGE=/neue[rn]? termin|verschob|verleg|\bstatt\b|report[ée]|d[ée]plac[ée]|au lieu|nouve(?:au|lle) (?:rendez|date|rdv)/i;
 /* les jours à venir écrits dans ces lignes : ni une naissance, ni un décès, ni l'urne, ni une limite */
 function jours(L,x,now){ var R=[], auj=minuit(now), hors=[x.naiss,x.deces].map(function(v){ var p=/^\s*0?(\d{1,2})[\/.]0?(\d{1,2})/.exec(S(v))||/^\d{4}-0?(\d{1,2})-0?(\d{1,2})/.exec(S(v)); return p?(/^\d{4}/.test(S(v))?p[2]+"."+p[1]:p[1]+"."+p[2]):""; });
  L.forEach(function(l){ if(PASRDV.test(l)) return; var re=/(?:^|[^\d.])(\d{1,2})\.\s?(\d{1,2})(?:\.\s?((?:20)?\d{2})(?![\d:.]|\s?(?:uhr|h)))?(?=\D|$)/gi, p; while((p=re.exec(l))){ if(hors.indexOf(+p[1]+"."+ +p[2])>=0) continue; if(/^\.\s?(19|20)\d{2}/.test(l.slice(p.index+p[0].length))) continue;
    var an=p[3]?+p[3]%100+2000:new Date(auj).getFullYear(), d=new Date(an,+p[2]-1,+p[1]); if(!p[3]&&+d<auj-60*JR) d=new Date(an+1,+p[2]-1,+p[1]);
    if(d.getMonth()===+p[2]-1&&d.getDate()===+p[1]&&+d>=auj&&+d<auj+60*JR&&R.indexOf(+d)<0) R.push(+d); } });
  return R; }
 /* le mail m donne-t-il un autre jour à x ? → null (il ne parle pas de lui) · {} (il en parle, le jour n'est pas sûr) · {q, sansH, ecrit (si le nom n'est pas juste)} */
 function ailleurs(m,x,D,now){ var L=PFSBR.corpsSeul(m.corps), O=S(m.objet), t=O+"\n"+L.join("\n"), J=jours([O].concat(L),x,now), dos=x.quand?minuit(x.quand):0, r=null, Z=[];
  if(J.length<2||BOUGE.test(t)&&J.length===2&&J.indexOf(dos)>=0){ r=PFSBR.chercher(x,L)||PFSBR.chercher(x,[O]); Z=J.filter(function(j){ return j!==dos; }); }
  else L.some(function(l,i){ var j=jours([l],x,now); if(!j.length) return false; r=PFSBR.chercher(x,[l])||(i&&!jours([L[i-1]],x,now).length?PFSBR.chercher(x,[L[i-1]]):null); if(r) Z=j; return !!r; });
  if(!r){ r=PFSBR.chercher(x,L.concat(O)); return r?{}:null; }
  /* un autre défunt porte mieux ce nom, ou aussi bien : ce mail n'est pas pour lui */
  if(D.some(function(y){ if(y===x) return false; var s=PFSBR.chercher(y,[r.ecrit]); return s&&s.score>r.score; })) return null;
  if(D.some(function(y){ if(y===x) return false; var s=PFSBR.chercher(y,[r.ecrit]); return s&&s.score===r.score; })||Z.length!==1||NON.test(t)||/\?/.test(t)) return {};
  /* « 08.01 14 Uhr statt 06.01 11 Uhr », « vom 06.01 11 Uhr auf den 08.01 14 Uhr » : l'heure du nouveau jour, pas l'ancienne */
  if(BOUGE.test(t)) t=t.split(/(?=\bstatt\b|\bau lieu\b|\bauf\b|\bvom\b|\bdu \d|\bau \d)/i).filter(function(p){ return jours([p],x,now).indexOf(Z[0])>=0; }).join("\n");
  var q=new Date(Z[0]), h=J.length<2||J.length===2&&J.indexOf(dos)>=0||L.filter(function(l){ return jours([l],x,now).indexOf(Z[0])>=0; }).length===1?heure(t,q):null; if(h!==null) q.setHours(0,h,0,0);
  return {q:q,sansH:h===null,ecrit:r.ok?"":r.ecrit}; }

 /* D = défunts ({k, titre, nom, prenom, nee, quand, h, crema}) ; J = Journal ; M = {sta:[mails]|null, sbr:[mails]|null} (null = pas lu : rien n'est dit) */
 function lignes(D,J,M,now){ now=now||Date.now(); var out=[], auj=minuit(now), par={}; J.forEach(function(f){ if(actif(f)){ var k=cle(f.Title); (par[k]=par[k]||[]).push(f); } });
  /* chaque confirmation de Saint-Avold va au défunt dont le nom colle ; deux possibles ou aucun : personne ne reçoit cette heure */
  var A={}, perdus=0; (M.sta||[]).forEach(function(m){ var c=confirmation(m); if(!c) return; var L=D.filter(function(x){ return /avold/i.test(x.crema)&&PFSBR.comparer(x,c.qui).ok; }); if(L.length===1) A[L[0].k]={q:c.q,id:m.id}; else if(+c.q>=auj) perdus++; });
  D.forEach(function(x){ var L=par[x.k]||[], C=L.filter(function(f){ return f.Etape==="CRE"; }), sa=/avold/i.test(x.crema), ici=sa?M.sta:M.sbr; if(!ici||x.quand&&+x.quand<auj) return; var c=null, parle=false;
    if(sa) c=A[x.k]||null;
    else ici.forEach(function(m){ m=clair(m); var t=S(m.objet)+"\n"+PFSBR.corpsSeul(m.corps).join("\n"); var la=x.quand&&PFSBR.dates(t).indexOf(x.quand.getDate()+"."+(x.quand.getMonth()+1))>=0;
      if(!la||BOUGE.test(t)){ var w=ailleurs(m,x,D.filter(function(y){ return PFSBR&&!/avold/i.test(y.crema); }),now); if(w) parle=true; if(w&&w.q){ c={q:w.q,id:m.id,sansH:w.sansH,ecrit:w.ecrit}; return; } if(!la) return; }
      { parle=true; var r=PFSBR.confronter([m],[x])[x.k]; if(!r) return;
        var seul=PFSBR.dates(t).every(function(q,i,T){ return q===T[0]; }), h=seul||D.filter(function(y){ return y.quand&&memeJour(y.quand,x.quand); }).length<2?heure(t,x.quand):null; if(h!==null){ var q=new Date(x.quand); q.setHours(0,h,0,0); c={q:q,id:m.id}; } else c=null; } });
    if(c&&+c.q>=auj){ var e=empreinte(c.id+"|"+(+c.q)); if((!x.quand||!x.h||c.sansH&&!memeJour(c.q,x.quand)||Math.floor(+c.q/6e4)!==Math.floor(+x.quand/6e4))&&!C.some(function(f){ return lu(f.Motif,"conf")===e; })) out.push({t:"conf",x:x,q:c.q,e:e,sansH:!!c.sansH,ecrit:c.ecrit||""}); return; }
    if(c||parle||!x.quand||C.some(function(f){ return lu(f.Motif,"rep"); })) return;
    /* Saint-Avold : ses confirmations arrivent parfois sur une autre adresse. Aucune vue ici depuis 3 semaines, ou un nom pas reconnu : on ne prétend pas qu'il n'a pas répondu */
    if(sa&&(!Object.keys(A).length&&!(M.sta||[]).some(confirmation)||perdus)) return;
    var P=L.filter(function(f){ return f.Etape==="N2"||f.Etape==="SBR"&&lu(f.Motif,"dem")==="1"||f.Etape==="CRE"&&lu(f.Motif,"rel"); }).map(function(f){ return Date.parse(f.Quand)||0; }), d=P.length?Math.max.apply(null,P):0;
    if(d&&now-d>=2*JR&&now-d<30*JR) out.push({t:"att",x:x,depuis:d}); });
  return out.sort(function(p,q){ return (p.t==="conf"?0:1)-(q.t==="conf"?0:1)||(p.x.quand||0)-(q.x.quand||0); }); }

 /* ---------- les mails partis d'Outlook ---------- */
 function cible(m){ var R=(m.toRecipients||[]).concat(m.ccRecipients||[]).map(function(r){ return S(r.emailAddress&&r.emailAddress.address).toLowerCase(); }); return CIBLES.filter(function(c){ return R.some(function(a){ var d=a.split("@")[1]||""; return d===c.dom||d.slice(-c.dom.length-1)==="."+c.dom; }); })[0]||null; }
 var DE_L_APPLI=/ – .+ – |^(TEST – )?(Demande de rendez-vous, crémation|Correction du nom|Crémation, petite relance|Dossier de crémation) ?[:–]/i;
 var FAITE={sta:/R[EÉ]SERVATION|\bBON\b/i,sbr:/R[EÉ]SERVATION|\bBON\b|EIN[AÄ]SCHERUNG/i,mar:/\bBON\b|INHUMATION|OUVERTURE|CREUSEMENT|FOSSOYAGE/i,jou:/AVIS|PARUTION|N[EÉ]CROLOGIE/i}, HORS=/FACTURE|DEVIS|V[OŒ]E?UX|REMERCIEMENT|HORAIRE|CONG[EÉ]S|MESSE|SOUVENIR|ANNIVERSAIRE/i;
 var MOTS=/r[ée]servations?|\bavis\b|parutions?|n[ée]crologies?|ouvertures?|creusement|fossoyage|commandes?|marbr\w+|journal|krematorium|ein[aä]scherung/gi;
 function reste(c,x,L){ var ok=actif;
  if(c.id==="sta"||c.id==="sbr") return /cr[ée]m/i.test(x.type)&&c.re.test(x.crema)&&!L.some(function(f){ return ok(f)&&(f.Etape==="N2"||/^Bon cr[ée]matorium/i.test(S(f.Libelle))||f.Etape==="SBR"&&lu(f.Motif,"bon")); });
  if(c.id==="mar") return /inhum/i.test(x.type)&&!L.some(function(f){ return ok(f)&&(f.Etape==="N4"||/marbrier pr[ée]venu/i.test(S(f.Libelle))); });
  return !L.some(function(f){ return ok(f)&&(f.Etape==="AVIS"||/avis.*envoy|n[ée]cro.*envoy/i.test(S(f.Libelle))); }); }
 /* D : défunts à venir ({k, titre, d (PFPARTIS.gens), type, crema, cree}) → {surs:[{m, c, x}], doutes:[{m, c, X:[possibles]}]} */
 function classer(M,D,J,now){ now=now||Date.now(); var pris={}, par={}, R={surs:[],doutes:[]}; J.forEach(function(f){ var m=lu(f.Motif,"mail"); if(m) pris[m]=1; var k=cle(f.Title); (par[k]=par[k]||[]).push(f); });
  M.forEach(function(m){ var o=S(m.subject), c=cible(m), t=Date.parse(m.sentDateTime); if(!c||m.isDraft||PFPRIVE.mot(o)||DE_L_APPLI.test(o)||HORS.test(o)||now-t<12e4||pris[m.cle=empreinte(m.id)]) return;
    if(/^\s*(re|rép|rep|aw)\s*:/i.test(o)&&!m.hasAttachments) return;
    var P=D.map(function(x){ return {x:x,n:PFPARTIS.niveau(x.d,o)}; }).filter(function(y){ return y.n&&t>=y.x.de; }), n3=P.filter(function(y){ return y.n===3; }), n=n3.length?n3:P, ouvert=function(x){ return t>=x.de&&reste(c,x,par[x.k]||[]); };
    if(P.length){ var X=n.map(function(y){ return y.x; }).filter(ouvert); if(!X.length) return; if(n.length===1&&n[0].n>1&&m.hasAttachments&&FAITE[c.id].test(o)) R.surs.push({m:m,c:c,x:X[0]}); else if(now-t<4*JR) R.doutes.push({m:m,c:c,X:X}); return; }
    if(now-t>4*JR||!m.hasAttachments||PFPARTIS.inconnu(o.replace(MOTS," "))) return;   /* un nom qu'on ne connaît pas, ou rien de joint : on ne demande pas */
    var Y=D.filter(ouvert); if(Y.length&&Y.length<6) R.doutes.push({m:m,c:c,X:Y}); });
  /* deux mails sûrs pour la même étape : le premier suffit ; un doute sur une étape déjà sûre disparaît */
  var fait={}; R.surs.sort(function(a,b){ return Date.parse(a.m.sentDateTime)-Date.parse(b.m.sentDateTime); }); R.surs=R.surs.filter(function(s){ var k=s.c.id+s.x.k; if(fait[k]) return false; return fait[k]=1; });
  var vu={}; R.doutes=R.doutes.map(function(d){ return {m:d.m,c:d.c,X:d.X.filter(function(x){ return !fait[d.c.id+x.k]; })}; }).filter(function(d){ var k=d.c.id+d.X.map(function(x){ return x.k; }).join(); if(!d.X.length||vu[k]) return false; return vu[k]=1; });
  return R; }

 /* ---------- Microsoft ---------- */
 async function gx(u,t,x){ var r=await fetch(u,Object.assign({cache:"no-store"},x,{headers:Object.assign({Authorization:"Bearer "+t},x&&x.headers)})); if(!r.ok) throw new Error("Microsoft "+r.status); return r.status===204?null:r.json(); }
 async function tout(u,t,h){ var L=[], n=0; while(u&&n++<12){ var j=await gx(u,t,{headers:h}); L=L.concat(j.value||[]); u=j["@odata.nextLink"]; } return L; }
 var CONTACT=null;
 async function contact(t){ if(CONTACT===null){ var me=await gx(GR+"me?$select=mail,userPrincipalName",t); CONTACT=[me.mail,me.userPrincipalName].some(function(x){ return S(x).toLowerCase()===BOITE; }); } return CONTACT; }
 async function mailsSta(o,t){ var de=new Date(minuit(Date.now())-21*JR).toISOString(), H={Prefer:'outlook.body-content-type="text"'};
  return (await PFPRIVE.suite({get:async function(a){ return {value:await tout(a,t,H)}; },url:GR+"me/messages?$filter="+encodeURIComponent("receivedDateTime ge "+de+" and contains(from/emailAddress/address,'"+CIBLES[0].dom+"')")+"&$top=50",sel:"id,subject,receivedDateTime,body,isDraft,parentFolderId"}))
   .filter(function(m){ return !m.isDraft; }).sort(function(a,b){ return String(a.receivedDateTime).localeCompare(String(b.receivedDateTime)); }).map(function(m){ return {id:m.id,objet:m.subject,corps:m.body&&m.body.content,recu:m.receivedDateTime}; }); }
 var partis=function(o,t){ return PFPRIVE.periode({get:function(u){ return gx(u,t); },base:"me/mailFolders/sentitems/messages",champ:"sentDateTime",de:Math.max(PFPRIVE.depuis(),Date.now()-10*JR),max:12,sel:"id,subject,toRecipients,ccRecipients,sentDateTime,hasAttachments,isDraft,parentFolderId"}); };

 /* noter le jour confirmé : tout est relu juste avant (un autre poste a pu changer) → la fonction qui remet comme avant */
 async function noterJour(l,o){ var x=l.x, iso=l.q.toISOString();
  if(o.demo){ var r0=await PFJOURNAL.noter({nom:x.titre,etape:"CRE",etat:"Fait",libelle:"Crémation confirmée : "+long(l.q),motif:"conf="+l.e},o); return function(){ return PFJOURNAL.changer(r0.f._id,{Etat:"Annulé"},o); }; }
  var t=await o.jeton(["Sites.ReadWrite.All"]), pat=function(u,f){ return gx(G+u+"/fields",t,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(f)}); }, D=[];
  var garde=function(i){ return i.fields&&cle(i.fields.Title)===x.k&&(!!o.test===/SUPPRIMER/i.test(S(i.fields.Title))); };
  var R=await Promise.all([tout(G+"Planning/items?$expand=fields($select=Title,TypeInter,Quand,Statut,DateAConfirmer,Lieu,Remarques)&$top=999",t),tout(G+"InfoDossier/items?$expand=fields($select=Title,DossierID,Crema,CremaLe,CremaA,Notes)&$top=999",t)]);
  var P=R[0].filter(function(i){ return garde(i)&&i.fields.TypeInter==="Crémation"&&!/annul|fait/i.test(S(i.fields.Statut)); }), I=R[1].filter(garde).sort(function(a,b){ return b.id-a.id; })[0];
  if(P.length>1) throw new Error("deux crémations au Planning, à voir là-bas"); if(!P.length&&!I) throw new Error("dossier introuvable");
  try{
   if(P[0]){ var f=P[0].fields; await pat("Planning/items/"+P[0].id,{Quand:iso,DateAConfirmer:false}); D.push(function(){ return pat("Planning/items/"+P[0].id,{Quand:f.Quand||null,DateAConfirmer:!!f.DateAConfirmer}); }); }
   if(I){ var g=I.fields; await pat("InfoDossier/items/"+I.id,{CremaLe:PFHEURE.jj(l.q),CremaA:PFHEURE.hh(l.q)}); D.push(function(){ return pat("InfoDossier/items/"+I.id,{CremaLe:g.CremaLe||"",CremaA:g.CremaA||""}); }); }
  }catch(e){ for(var i=0;i<D.length;i++) await D[i]().catch(function(){}); throw e; }   /* jamais une moitié changée */
  var c={type:"Crémation",avant:x.quand&&x.h?x.quand.toISOString():"",apres:iso}, n=c.avant?{etape:"N0",etat:"Info",libelle:PFHEURE.LIB+" : "+PFHEURE.txt(c),motif:PFHEURE.motif(c)}:{etape:"CRE",etat:"Fait",libelle:"Crémation confirmée : "+long(l.q),motif:"le="+iso};
  var j=await PFJOURNAL.noter(Object.assign({nom:x.titre,dossierId:x.id||I&&+I.fields.DossierID||0},n),{jeton:o.jeton}); if(j&&j.f&&j.f._id) D.push(function(){ return PFJOURNAL.changer(j.f._id,{Etat:"Annulé"},{jeton:o.jeton}); });
  /* cette heure vient du crématorium : lib/correction.js ne doit pas demander de le prévenir */
  if(c.avant) try{ var w=await PFJOURNAL.noter({nom:x.titre,dossierId:x.id||0,etape:"COR",etat:"Fait",libelle:"Heure donnée par le crématorium",motif:"dest=crema|"+(/avold/i.test(x.crema)?"Saint-Avold":"Sarrebruck")+";champs=cre"},{jeton:o.jeton}); if(w&&w.f&&w.f._id) D.push(function(){ return PFJOURNAL.changer(w.f._id,{Etat:"Annulé"},{jeton:o.jeton}); }); }catch(e){ console.warn("crématorium déjà au courant",e); }
  /* le transfert suit la crémation, la règle commune (lib/heure-partout.js) ; un départ choisi à la main ne se devine pas : l'appli dit lequel revoir */
  var y=c.avant&&PFHEURE.suivre?await PFHEURE.suivre({type:"Crémation",nom:x.titre,avant:c.avant,apres:iso,G:G,jeton:o.jeton,sansQuestion:true},{info:I||null,lignes:R[0].filter(garde)}):null; if(y&&y.defaire) D.unshift(y.defaire);
  var def=async function(){ for(var i=0;i<D.length;i++) await D[i](); o.apres(); }; def.dit=y&&y.dit?". "+y.dit.charAt(0).toUpperCase()+y.dit.slice(1):""; return def; }

 function relance(x){ var c=/^(M\.?|Mr\.?|Monsieur)$/i.test(x.civ)?"Monsieur ":/^(Mme|Mlle|Madame|Mademoiselle)$/i.test(x.civ)?"Madame ":""; return {objet:"Crémation, petite relance : "+x.nom+" "+x.prenom,
  html:"<p>Bonjour,</p><p>Petite relance pour la crémation de <b>"+esc(c+x.prenom+" "+x.nom)+"</b>, prévue "+esc(long(x.quand,x.h))+" : pouvez-vous nous confirmer le rendez-vous ?</p><p>Merci beaucoup !</p>"}; }
 function ouvrirRelance(l,o){ var x=l.x, a=/avold/i.test(x.crema)?CIBLES[0].a:CIBLES[1].a, m=relance(x);
  PFPLUS.question({sur:"À "+(/@/.test(o.test||"")?o.test:a),titre:m.objet,html:'<div class="o">'+m.html+"</div>",choix:[{t:"Envoyer",go:1,dit:(o.demo?"Exemple, rien n'est parti · ":"")+"✓ Relance envoyée",fn:async function(){
    if(!o.demo){ await o.jeton(["Mail.Send"]); if(o.test&&!/@/.test(o.test)) throw new Error("essai sans adresse"); var r=await PFJOURNAL.recent(o.test?"SUPPRIMER TEST "+x.titre:x.titre,/^Crématorium relancé/,60,{jeton:o.jeton}); if(r) throw new Error("déjà relancé il y a moins d'une heure"); }
    await PFCONFIRME.envoyer({a:o.test||a,objet:m.objet,html:m.html},o); try{ await PFJOURNAL.noter({nom:x.titre,dossierId:x.id,etape:"CRE",etat:"Fait",libelle:"Crématorium relancé",motif:"rel=1"},{jeton:o.jeton}); }catch(e){ console.warn("relance",e); } o.apres(); }}]}); }

 /* ---------- l'accueil ---------- */
 var V=[], OCC=false, DEMO=/[?&]demo/.test(location.search||"");
 var perso=function(x){ return {nom:x.titre,dossierId:x.id||0}; };
 async function noterMail(d,x,o){ var h="Mail envoyé "+d.c.mot+" "+jTxt(d.m.sentDateTime,Date.now()).replace("hier ","le "+z(new Date(d.m.sentDateTime).getDate())+"/"+z(new Date(d.m.sentDateTime).getMonth()+1)+" ")+"à "+hTxt(d.m.sentDateTime);
  var rdv=d.c.id==="sbr"&&!d.m.hasAttachments; return PFJOURNAL.noter(Object.assign(perso(x),{etape:rdv?"SBR":d.c.etape,etat:"Fait",libelle:h,motif:(rdv?"dem=1;":"")+"mail="+d.m.cle,par:false,quand:new Date(d.m.sentDateTime).toISOString(),origine:"Mail contact@"}),{jeton:o.jeton,direct:true}); }
 var annuleMail=function(f,o){ return PFJOURNAL.changer(f._id,{Etat:"Annulé",Etape:"ENV"},{jeton:o.jeton}); };   /* l'étape redevient à faire ; l'empreinte reste : ce mail ne revient pas */
 async function pasCa(d,o){ return PFJOURNAL.noter(Object.assign(perso(d.X[0]),{etape:"ENV",etat:"Info",libelle:"Mail "+d.c.mot+" : autre sujet",motif:"mail="+d.m.cle,par:false}),{jeton:o.jeton,direct:true}); }

 /* data-lim seulement si la crémation est proche : une heure qui ne va pas, ou un silence, se règle aujourd'hui, pas la veille (lib/a-faire-jeu.js, auj) */
 function html(){ var now=Date.now(); return V.map(function(l,i){ var x=l.x, n=x&&esc(x.titre), t, s, b, k;
   if(l.t==="conf"){ t=(l.ecrit?"Crémation, autre jour ? ":"Crémation confirmée : ")+n; s=long(l.q,!l.sansH)+(x.quand&&x.h?". Le dossier dit "+(memeJour(x.quand,l.q)?"":long(x.quand,false)+" à ")+hTxt(x.quand):"")+(l.ecrit?". Nom écrit : « "+l.ecrit+" »":"")+(l.sansH?". Heure à lire dans le mail":"");
     b=(l.sansH?'<a class="pr" href="dossier.html'+(DEMO?"?demo=1":"")+'#defunt='+encodeURIComponent(x.titre)+'">Ouvrir le dossier</a>':'<a class="pr" href="#" role="button" data-svo="'+i+'">Noter '+(x.quand&&memeJour(x.quand,l.q)?esc(hTxt(l.q)):"ce jour")+"</a>")+(x.quand&&x.h?'<button type="button" data-svn="'+i+'">Garder '+esc(memeJour(x.quand,l.q)?hTxt(x.quand):"l'ancien jour")+"</button>":""); k="Crémation confirmée"; }
   else if(l.t==="att"){ t="Pas de réponse du crématorium : "+n; s="Mail parti il y a "+Math.floor((now-l.depuis)/JR)+" jours"; b='<a class="pr" href="#" role="button" data-svo="'+i+'">Relire et relancer</a><button type="button" data-svn="'+i+'">Réponse reçue</button>'; k="Pas de réponse du crématorium"; }
   else { var un=l.X.length===1; x=l.X[0]; t="Mail envoyé "+l.c.mot+" : "+(un?esc(x.titre):"pour qui ?"); s=(jTxt(l.m.sentDateTime,now)+"à "+hTxt(l.m.sentDateTime)).replace(/^./,function(c){ return c.toUpperCase(); })+(un?". "+({sta:"C'était le bon ?",sbr:l.m.hasAttachments?"C'était le bon ?":"Le rendez-vous est demandé ?",mar:"Il est prévenu ?",jou:"L'avis est parti ?"})[l.c.id]:"");
     b=un?'<button type="button" class="trP" data-svo="'+i+'">Oui</button><button type="button" data-svn="'+i+'">Non</button>':'<a class="pr" href="#" role="button" data-svo="'+i+'">Choisir</a>'; k="Mail envoyé "+l.c.mot; }
   return '<div data-court="'+esc(k)+'" data-id="sv-'+l.t+"-"+esc(l.m?l.m.cle:x.k)+'" data-cle="sv-'+l.t+":"+esc(l.m?l.m.cle:l.e||x.k+":"+l.depuis)+'"'+(l.x&&l.x.quand&&+l.x.quand>now&&+l.x.quand-now<2*JR?' data-lim="'+l.x.quand.toISOString()+'"':"")+"><i>"+(l.t==="conf"?"📅":l.t==="att"?"📭":"📨")+"</i><div><b>"+t+'</b><span class="dit">'+esc(s).replace(/(\d) h/g,"$1&nbsp;h")+'</span></div><div class="ac">'+b+"</div></div>"; }).join(""); }

 function brancher(o){ if(o.box._sv) return; o.box._sv=1; o.box.addEventListener("click",async function(e){ var b=e.target.closest("[data-svo],[data-svn]"); if(!b) return; e.preventDefault(); if(b.dataset.occ) return; var oui=b.dataset.svo!=null, l=V[+(oui?b.dataset.svo:b.dataset.svn)]; if(!l) return;
   if(l.t==="att"&&oui) return ouvrirRelance(l,o);
   if(l.X&&l.X.length>1){ PFPLUS.question({sur:"Mail envoyé "+l.c.mot+", "+jTxt(l.m.sentDateTime,Date.now())+"à "+hTxt(l.m.sentDateTime),titre:"C'était pour qui ?",choix:l.X.map(function(x){ return {t:x.titre,dit:"✓ C'est noté",fn:async function(){ var r=await noterMail(l,x,o); await o.apres(); return async function(){ await annuleMail(r.f,o); o.apres(); }; }}; }).concat({t:"Autre sujet",dit:"✓ C'est noté",fn:async function(){ await pasCa(l,o); o.apres(); }})}); return; }
   var B=b.parentNode.querySelectorAll("[data-svo],[data-svn]"); B.forEach(function(y){ y.dataset.occ=1; y.setAttribute("aria-disabled","true"); });
   try{ var dit, def; if(l.t==="conf"){ if(oui){ def=await noterJour(l,o); dit="✓ "+l.x.titre+" : "+long(l.q)+(def.dit||""); } else { var g=await PFJOURNAL.noter(Object.assign(perso(l.x),{etape:"CRE",etat:"Info",libelle:"Crémation : l'heure du dossier est la bonne",motif:"conf="+l.e}),{jeton:o.jeton,direct:true}); dit="✓ Rien n'est changé"; def=function(){ return PFJOURNAL.changer(g.f._id,{Etat:"Annulé"},{jeton:o.jeton}); }; } }
     else if(l.t==="att"){ var r=await PFJOURNAL.noter(Object.assign(perso(l.x),{etape:"CRE",etat:"Fait",libelle:"Réponse du crématorium reçue",motif:"rep=1"}),{jeton:o.jeton,direct:true}); dit="✓ Réponse reçue, c'est noté"; def=function(){ return PFJOURNAL.changer(r.f._id,{Etat:"Annulé"},{jeton:o.jeton}); }; }
     else { var q=oui?await noterMail(l,l.X[0],o):await pasCa(l,o); dit="✓ C'est noté"; def=function(){ return oui?annuleMail(q.f,o):PFJOURNAL.changer(q.f._id,{Etat:"Annulé",Motif:""},{jeton:o.jeton}); }; }
     PFPLUS.annulable(dit,async function(){ await def(); o.apres(); }); o.apres(); }
   catch(y){ console.warn("suivi",y); B.forEach(function(q){ delete q.dataset.occ; q.removeAttribute("aria-disabled"); }); var s=b.closest("[data-id]").querySelector("span"); if(s) s.textContent="⚠️ Pas noté : "+(window.PFLU?PFLU.dire(y):y&&y.message||y); } }); }

 /* d = {info (éléments), plan, jou, sbr (mails de Sarrebruck, null = pas lus)} ; dit() = redessiner. Jamais une erreur à l'écran. */
 async function suite(o,d,dit){ if(!o.demo&&!PFPRIVE.ouvert()) return; brancher(o); if(OCC) return; OCC=true; try{ var T=PFSBR.defunts(d.info,d.plan,/./), M={sbr:d.sbr,sta:null}, E=null, t=null;
   if(o.demo){ M.sta=d.sta||[]; E=d.partis||[]; }
   else { t=await o.jeton(["Mail.ReadWrite"]); if(await contact(t)){ try{ M.sta=await mailsSta(o,t); }catch(e){ console.warn("Saint-Avold",e); } try{ E=await partis(o,t); }catch(e){ console.warn("mails partis",e); } } }
   var L=lignes(T,d.jou,M).slice(0,4);
   if(E){ var X=aVenir(d), R=classer(E,X,d.jou); if(R.surs.length) await noterSurs(R.surs,o,d); L=L.concat(R.doutes.slice(0,2).map(function(q){ return {t:"doute",m:q.m,c:q.c,X:q.X}; })); }
   V=L; dit(); }catch(e){ console.warn("suivi des mails",e); V=[]; dit(); } finally{ OCC=false; } }
 /* les défunts dont les obsèques ne sont pas passées ; un mail d'avant le décès n'est pas pour eux */
 function aVenir(d){ var auj=minuit(Date.now()), vu={}; return d.info.slice().reverse().map(function(it){ var f=it.fields||{}, k=cle(f.Title); if(!k||vu[k]) return null; vu[k]=1; var D=[f.MEBDate,f.CeremonieLe,f.CremaLe,f.InhumLe].map(PFOBS.pJ).filter(Boolean).map(Number), cr=Date.parse(it.createdDateTime)||0; if(D.length?Math.max.apply(null,D)<auj:Date.now()-cr>14*JR) return null;
   var g=PFPARTIS.gens([{titre:nu(f.Title),nee:f.NeeNom,civ:f.Civilite}])[0], dc=PFOBS.pJ(f.Deces); return g?{k:k,titre:nu(f.Title),id:+f.DossierID||0,d:g,type:S(f.Obseques),crema:S(f.Crema),de:dc?Math.min(+dc,cr||+dc):cr-4*JR}:null; }).filter(Boolean); }
 async function noterSurs(L,o,d){ var F=[], faire=async function(){ var J=o.demo?PFJOURNAL.demoLignes():(await tout(G+encodeURIComponent("Journal dossiers")+"/items?$expand=fields($select=Title,Etape,Motif,Etat)&$top=999",await o.jeton(["Sites.Read.All"]))).map(function(i){ return i.fields||{}; });
     for(var i=0;i<L.length;i++){ var s=L[i]; if(J.some(function(f){ return lu(f.Motif,"mail")===s.m.cle||actif(f)&&f.Etape===s.c.etape&&cle(f.Title)===s.x.k; })) continue; var r=await noterMail(s,s.x,o); if(r&&r.f){ d.jou.push(r.f); F.push({s:s,f:r.f}); } } };
   try{ await (navigator.locks&&navigator.locks.request?navigator.locks.request("pfb-mails-suivis",faire):faire()); }catch(e){ console.warn("mail parti, pas noté",e); }
   if(!F.length||!window.PFPLUS) return; var un=F[0]; if(F.length===1) PFPLUS.annulable("✓ "+un.s.x.titre+" : mail envoyé "+un.s.c.mot,async function(){ await annuleMail(un.f,o); o.apres(); });
   else PFPLUS.annulable("✓ "+F.length+" mails partis d'Outlook, notés",function(){ PFPLUS.question({titre:"Lequel n'est pas le bon ?",choix:F.map(function(y){ return {t:y.s.x.titre+", "+y.s.c.mot,dit:"✓ Annulé",fn:async function(){ await annuleMail(y.f,o); o.apres(); }}; })}); return false; }); }
 /* ?demo&mails : une confirmation, un silence, deux mails partis d'Outlook (noms inventés) */
 function exemples(J){ var j=function(n,h,m){ var d=new Date(minuit(Date.now())); d.setDate(d.getDate()+n); d.setHours(h||0,m||0); return d; }, f=function(i,n,c,o){ return {id:i,createdDateTime:j(-3).toISOString(),fields:Object.assign({Title:n,Civilite:c,Obseques:"Crémation",Deces:PFHEURE.jj(j(-4))},o)}; }, q=j(5,10);
  var P=function(id,a,s,t){ return {id:id,subject:s,toRecipients:[{emailAddress:{address:a}}],sentDateTime:new Date(t).toISOString(),hasAttachments:true}; };
  return {info:[f(31,"Louis MODÈLE","Monsieur",{Crema:"Saint-Avold",CremaLe:PFHEURE.jj(q),CremaA:"14h00"}),f(32,"Sacha DÉMO","Monsieur",{Crema:"Sarrebruck",CremaLe:PFHEURE.jj(j(4)),CremaA:"11h00"}),f(33,"Rose SPÉCIMEN","Madame",{Crema:"Saint-Avold",CremaLe:PFHEURE.jj(j(6)),CremaA:"15h00"}),f(34,"Odile EXEMPLE","Madame",{Obseques:"Inhumation",InhumLe:PFHEURE.jj(j(3)),InhumA:"15h00"})],plan:[],sbr:[],
   sta:[{id:"c1",objet:"Confirmation de votre réservation 1 pour le défunt MODÈLE Louis",corps:"Votre demande de réservation 1 pour le défunt MODÈLE Louis a été confirmée. Date et heure de réservation: le "+PFHEURE.jj(q)+" à 10:00"}],
   jou:[{Title:"Sacha DÉMO",Etape:"SBR",Etat:"Fait",Motif:"dem=1",Quand:new Date(Date.now()-2.2*JR).toISOString()}].concat(J),
   partis:[P("e1",CIBLES[0].a,"Bon de réservation SPÉCIMEN Rose",Date.now()-36e5),P("e2","contact@"+CIBLES[2].dom,"Mme EXEMPLE Odile",Date.now()-2*36e5)]}; }
 window.PFSUIVIS={exemples:exemples,confirmation:confirmation,heure:heure,lignes:lignes,classer:classer,relance:relance,suite:suite,html:html,CIBLES:CIBLES};
})();
