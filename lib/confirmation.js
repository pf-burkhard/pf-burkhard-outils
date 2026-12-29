/* 22/12/2026 (l'agence : « on règle certaines choses par téléphone, mais j'aimerais que par derrière tout se confirme par écrit.
   On appelle le client et on renvoie une confirmation par mail ») : LA fenêtre qui écrit à une famille, partout dans l'appli.
   « Appelée » n'éteint plus la ligne : la confirmation s'ouvre, déjà écrite, il reste « Envoyer ». L'appel et l'écrit sont notés
   ENSEMBLE, en une seule ligne au Journal. RIEN ne part tout seul : toujours un clic.
     Pas de mail → 1) on tape l'adresse, 2) 🖨️ la lettre (elle reste « 📮 Lettre à remettre » dans À faire jusqu'à « Postée ou remise ✓ »),
                   3) « Seulement l'appel » : noté « sans écrit », pour que ça se voie.
   Règles des textes (l'agence 21 et 22/12) : familles endeuillées, donc court, doux, l'essentiel en gras ; jamais « belle journée » ni
   formule du même genre, aucune date proposée, pas de « appelez-nous », pas d'offre ; « Prenez soin de vous. » puis la signature de l'agence.

   Une ligne l = {type, tel (vrai : on vient d'appeler), defunt, nomDossier, qui (« Monsieur Henri LAMBERT »), salut (« Madame LAMBERT »),
                  mail, cimetiere, …les champs du type}
     types : urne, reflechir, injoignable, rdvurne (remplace : vrai = le rendez-vous a changé), heure, rdv, papiers, texte, doc, gravure, medaillon, travaux, ebauche, renvoi (un mail refusé)
     guide : le livret « Après les obsèques » (guide/apres-les-obseques.pdf), le lendemain. Crémation : l.guide = vrai, il part avec le mail de l'urne
             (une phrase et la pièce jointe, « Retirer » possible). Trace au Journal : Motif « guide=1 ».
             23/12 : gcom, mcom (commandé), gatt, matt (un mois), glong, mlong (deux mois et plus) : voir lib/nouvelles.js ; l.relance = le fournisseur
             est vraiment relancé (noté au Journal), sinon le mail ne le dit pas. Gravure et médaillon posé : une photo facultative.
   PFCONFIRME.texte(l) → {objet, html}
   PFCONFIRME.ouvrir(l, o) : o = {demo, test, jeton, qui, noter: async ({voie:"mail"|"lettre"|"sans", mail, motif, l}) }
   PFCONFIRME.appel(l, o)  : après « Appelée » ; pour une urne, demande d'abord « rendez-vous pris » ou « la famille réfléchit »
   PFCONFIRME.suite(x, o)  : page du défunt › ✉️ Envoyer › « 📞 Suite à un appel » ; x = ce que le dossier sait déjà
   PFCONFIRME.sujet / libelle / meme : les libellés du Journal (lus par lib/mails-familles.js). Aucun nom écrit en dur. */
(function(){
 "use strict";
 if(window.PFCONFIRME) return;
 var panne=function(e,seul){ return window.PFLU?PFLU.dire(e,seul):"réessayez"; };   // la phrase simple (lib/etat-lecture.js)
 var BASE=(function(){ try{ var s=document.currentScript&&document.currentScript.src; return s?new URL("../",s).href:""; }catch(e){ return ""; } })();
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var esc=function(x){ return S(x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
 var z=function(n){ return String(n).padStart(2,"0"); };
 var jma=function(d){ return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear(); };
 var debut=function(d){ var x=new Date(d); x.setHours(0,0,0,0); return x; };
 var maj=function(t){ return S(t).replace(/^./,function(x){ return x.toUpperCase(); }); };
 var JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
 var jourTxt=function(d){ return JOURS[d.getDay()]+" "+(d.getDate()===1?"1er":d.getDate())+" "+MOIS[d.getMonth()]; };
 var heureTxt=function(d){ return d.getHours()||d.getMinutes()?d.getHours()+" h"+(d.getMinutes()?" "+z(d.getMinutes()):""):""; };
 var MAIL_OK=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

 /* ---------- les libellés du Journal ---------- */
 var SUJET={urne:"urne à organiser",reflechir:"urne à organiser",injoignable:"famille pas jointe pour l'urne",rdvurne:"rendez-vous de l'urne",ebauche:"ébauche du médaillon",gravure:"gravure terminée",medaillon:"médaillon posé",
  travaux:"travaux au cimetière terminés",gcom:"gravure commandée",mcom:"médaillon commandé",gatt:"nouvelles de la gravure",glong:"nouvelles de la gravure",matt:"nouvelles du médaillon",mlong:"nouvelles du médaillon",heure:"heure changée",rdv:"rendez-vous à l'agence",papiers:"papiers à donner",texte:"texte à graver",doc:"document envoyé",guide:"guide après les obsèques"};
 var VOIE={mail:"Mail à la famille",lettre:"Lettre à la famille",sans:"Famille appelée, sans écrit"};
 var RE_L=/^(Mail à la famille|Lettre à la famille|Famille appelée, sans écrit|Famille prévenue par mail) : /;
 function libelle(type,voie){ return VOIE[voie]+" : "+(SUJET[type]||"nouvelles"); }
 /* « Lettre à la famille : gravure terminée » → « gravure terminée » ; "" si ce n'est pas une de ces lignes */
 function sujet(lib){ var t=S(lib); return RE_L.test(t)?t.replace(RE_L,""):""; }
 function meme(lib,type){ return !!SUJET[type]&&sujet(lib)===SUJET[type]; }

 /* ---------- les textes ---------- */
 var BOX='style="background:#f5f5f7;border-radius:12px;padding:12px 16px;margin:0 0 14px;line-height:1.6"';
 var GROS='<b style="font-size:20px;line-height:1.5">';   /* 29/12/2026 (l'agence : « que la date sorte en gros aussi ») : le jour, dans tous les mails qui en donnent un */
 var AGENCES={Behren:"15 rue d'Etzling, Behren-lès-Forbach",Forbach:"35 rue Sainte-Croix, Forbach"};
 var liste=function(L,gras){ return "<ul>"+L.map(function(x){ return "<li>"+(gras?"<b>"+esc(x)+"</b>":esc(x))+"</li>"; }).join("")+"</ul>"; };
 var PHOTO="<p>Vous trouverez une photo en pièce jointe, si vous ne pouvez pas vous déplacer tout de suite.</p>";
 var EVT={"Crémation":["🔥","de la crémation"],"Inhumation":["🪦","de l'inhumation"],"Cérémonie":["⛪","de la cérémonie"],"Mise en bière":["🕊️","de la mise en bière"]};
 function texte(l){
  var N=l.qui||l.defunt, qui=esc(N), bj="<p>"+(l.salut?"Bonjour "+esc(l.salut)+",":"Bonjour,")+"</p>", fin="<p>Prenez soin de vous.</p>", ob="", c="";
  var cim=l.cimetiere?(/^cimeti|^columb/i.test(l.cimetiere)?esc(l.cimetiere):"cimetière de "+esc(l.cimetiere)):"";
  var conv="Comme convenu "+(l.tel?"au téléphone":"ensemble")+", ", dit=l.tel?"Comme nous vous l'avons dit au téléphone, ":"", M=function(t){ return dit?t:maj(t); };
  var q=l.quand?new Date(l.quand):null, ht=q?heureTxt(q):"", quand=q?maj(jourTxt(q))+(ht?" à "+ht:""):"";
  if(l.type==="renvoi") return {objet:l.objet||"",html:l.html||""};
  if(l.type==="urne"){ var h=debut(new Date(l.cremeLe)), n=Math.round((debut(new Date())-h)/864e5);
   ob="L'urne de "+N;
   c="<p>La crémation de "+qui+" a eu lieu "+(n===1?"hier":"le "+jourTxt(h))+".</p><p><b>À partir d'aujourd'hui, nous pouvons organiser la suite pour son urne.</b></p>"; }
  else if(l.type==="reflechir"){ ob="L'urne de "+N;
   c="<p>"+conv+"<b>prenez le temps qu'il vous faut</b> pour l'urne de "+qui+".</p><p>Quand vous saurez ce que vous souhaitez, <b>répondez simplement à ce mail</b>. Nous nous occupons du reste.</p>"; }
  else if(l.type==="injoignable"){ ob="L'urne de "+N;   /* 23/12 (l'agence) : on ne dit JAMAIS où est l'urne, seulement qu'on peut programmer sa destination */
   c="<p>Nous avons essayé de vous joindre par téléphone, sans succès.</p><p><b>À partir d'aujourd'hui, nous pouvons programmer la destination finale de l'urne</b> de "+qui+".</p><p>Prenez le temps d'en parler en famille. Quand vous saurez ce que vous souhaitez, <b>répondez simplement à ce mail</b>. Nous nous occupons du reste.</p>"; }
  else if(l.type==="rdvurne"){ ob="L'urne de "+N+(q?" : "+jourTxt(q)+(ht?" à "+ht:""):"");
   c="<p>"+conv+"voici le "+(l.remplace?"nouveau ":"")+"rendez-vous pour l'urne de "+qui+" :</p><div "+BOX+">📅 "+GROS+esc(quand||"…")+"</b>"+(l.lieu?"<br>📍 <b>"+esc(l.lieu)+"</b>":"")+"</div>"+(l.grav?"<p>"+esc(l.grav)+"</p>":"")+(l.remplace?"<p>Ce mail remplace le précédent.</p>":"")+"<p>Nous serons là pour vous accueillir.</p>"; }   /* l.grav : gravure pas comprise, dit avant (lib/rien-oublie.js) */
  else if(l.type==="heure"){ var e=EVT[l.evt]||["📅","de la cérémonie"]; ob="Nouvelle heure "+e[1]+" de "+N;
   c="<p>"+conv+"<b>l'heure "+e[1]+"</b> de "+qui+" <b>a changé</b> :</p><div "+BOX+">📅 "+GROS+esc(q?maj(jourTxt(q)):"…")+"</b>"
    +(l.arrivee?"<br>👪 <b>"+esc(l.arrivee)+"</b> · votre arrivée, pour le recueillement":"")
    +"<br>"+e[0]+" <b>"+esc(ht||"…")+"</b>"+(l.evt?" · "+esc(l.evt.toLowerCase()):"")+(l.avant&&l.avant!==ht?" <s>"+esc(l.avant)+"</s>":"")+(l.lieu?"<br>📍 <b>"+esc(l.lieu)+"</b>":"")+"</div><p>Ce mail remplace le précédent.</p>"; }
  else if(l.type==="rdv"){ ob="Notre rendez-vous"+(q?" : "+jourTxt(q)+(ht?" à "+ht:""):"");
   c="<p>"+conv+"nous vous attendons :</p><div "+BOX+">📅 "+GROS+esc(quand||"…")+"</b><br>📍 <b>"+esc(l.lieu||"…")+"</b></div>"+((l.liste||[]).length?"<p>Si vous les avez, prenez avec vous :</p>"+liste(l.liste):""); }
  else if(l.type==="papiers"){ ob="Les papiers pour "+N;
   c="<p>"+conv+"voici <b>ce qu'il nous manque encore</b> pour "+qui+" :</p>"+liste((l.liste||[]).length?l.liste:["…"],true)+"<p>Une photo bien lisible, en réponse à ce mail, suffit pour avancer.</p>"; }
  else if(l.type==="texte"){ ob="Le texte à graver pour "+N;
   c="<p>Voici le texte que nous avons noté ensemble"+(l.tel?" au téléphone":"")+" :</p><div "+BOX+">"+gravure(l.texte||"…")+"</div><p><b>Est-ce que tout est juste ?</b> Relisez bien les noms et les dates : nous lançons la gravure dès votre réponse.</p>"; }
  else if(l.type==="doc"){ var d=l.doc||"le document"; ob=maj(d)+" de "+N;
   c="<p>Ci-joint <b>"+esc(d)+"</b> de "+qui+(l.tel?", comme demandé au téléphone":"")+".</p><p>Gardez bien ce mail : vous pourrez réimprimer le document quand vous en aurez besoin.</p>"; }
  else if(l.type==="gravure"){ ob="La gravure pour "+N+" est terminée";
   c="<p>"+dit+"<b>"+M("la gravure est terminée")+"</b>"+(cim?" au <b>"+cim+"</b>":" sur le monument")+". Vous pouvez aller la voir dès aujourd'hui.</p>"
    +(l.texte?"<div "+BOX+">"+gravure(l.texte)+"</div>":"")+"<p>Si un détail ne vous convient pas, dites-le-nous simplement, nous nous en occupons.</p>"; }
  else if(l.type==="medaillon"){ ob="Le médaillon de "+N+" est posé";
   c="<p>"+dit+"<b>"+M("le médaillon est posé")+"</b>"+(cim?" au <b>"+cim+"</b>":"")+". Vous pouvez aller le voir dès aujourd'hui.</p>"; }
  else if(l.type==="travaux"){ ob="Les travaux au cimetière sont terminés";
   c="<p>"+dit+"<b>"+M("les travaux sont terminés")+"</b> sur la sépulture de "+qui+(cim?", au <b>"+cim+"</b>":"")+". Vous pouvez y aller dès aujourd'hui.</p>"; }
  /* 23/12 (textes de l'agence, « Les messages aux familles qui attendent », n° 1 à 4) : jamais de date, jamais « relancé » si ce n'est pas noté */
  else if(l.type==="gcom"){ ob="La gravure pour "+N+" est commandée";
   c="<p>La gravure pour "+qui+" est commandée.</p><p><b>Vous n'avez rien à faire.</b> Nous vous écrivons dès qu'elle est terminée. Si elle ne l'est pas dans un mois, nous vous donnons quand même des nouvelles.</p>"; }
  else if(l.type==="mcom"){ ob="Le médaillon de "+N+" est commandé";
   c="<p>Merci pour votre accord. <b>Le médaillon de "+qui+" est commandé.</b></p><p>La prochaine fois que nous vous écrirons, ce sera pour vous dire qu'il est posé, ou pour faire le point dans un mois.</p>"; }
  else if(l.type==="gatt"||l.type==="matt"){ var gr=l.type==="gatt"; ob=(gr?"La gravure pour ":"Le médaillon de ")+N;
   c="<p>"+esc(ob).replace(esc(N),qui)+" n'est <b>pas encore "+(gr?"faite":"prêt")+"</b>."+(l.relance?" Nous avons relancé "+(gr?"le graveur":"l'atelier")+".":"")+"</p><p>Nous vous redonnons des nouvelles dans un mois au plus tard, même si rien n'a changé.</p>"; }
  else if(l.type==="glong"||l.type==="mlong"){ var gl=l.type==="glong"; ob=(gl?"La gravure pour ":"Le médaillon de ")+N;
   c="<p>"+dit+M(gl?"la gravure pour":"le médaillon de")+" "+qui+" prend <b>plus de temps que prévu</b>. Nous en sommes désolés.</p><p>Nous suivons la commande et nous vous rappelons dans un mois "+(gl?"si elle n'est toujours pas faite":"s'il n'est toujours pas prêt")+".</p>"; }
  else if(l.type==="ebauche"){ ob="Le médaillon de "+N+" : l'ébauche";
   c="<p>Voici <b>l'ébauche du médaillon</b> de "+qui+", en pièce jointe.</p><p><b>Est-ce qu'elle vous convient ?</b> Une correction ? Répondez simplement à ce mail.</p>"; }
  else if(l.type==="guide"){ ob="Après les obsèques, un petit guide";
   c="<p>Toute l'équipe pense à vous et à votre famille.</p><p>Voici, en pièce jointe, un <b>petit guide</b> des démarches après les obsèques de "+qui+".</p><p><b>Gardez-le</b>, et avancez à votre rythme.</p>"+LIEN_G; }
  if(avecGuide(l)) c+='<p data-guide="1">Vous trouverez aussi, en pièce jointe, un <b>petit guide</b> des démarches après les obsèques.</p>'+LIEN_G;
  return {objet:ob,html:bj+c+fin+(l.type==="guide"||avecGuide(l)?LOI_G:"")}; }   /* 24/12 : phrase exacte de PF - Réglementation, en bas du mail */
 /* 23/12/2026 : le guide accompagne le 1er mail de l'urne, jamais un rendez-vous changé */
 function avecGuide(l){ return !!l.guide&&!l.remplace&&/^(injoignable|reflechir|rdvurne)$/.test(l.type); }
 var RE_G=/<p data-guide="[123]">[\s\S]*?<\/p>/g, LIEN_G='', LOI_G='<p data-guide="3" style="font-size:9.5pt;color:#555">Vous recevez ce guide gratuit parce que vous nous avez confié l&#39;organisation des obsèques. Votre adresse n&#39;est pas utilisée ici pour de la publicité. Pour ne plus recevoir de message de ce type ou exercer vos droits sur vos données : contact@pf-burkhard.fr.</p>', GUIDE=BASE+"guide/apres-les-obseques.pdf", NOM_G="Après les obsèques - PF BURKHARD.pdf";
 async function lireGuide(){ var r=await fetch(GUIDE); if(!r.ok) throw new Error("le guide est illisible, réessayez"); return new File([await r.blob()],NOM_G,{type:"application/pdf"}); }
 function gravure(t){ return S(t).split(/\s*[\/\n]\s*/).filter(Boolean).map(function(x,i){ return i===0?"<b>"+esc(x)+"</b>":esc(x); }).join("<br>"); }
 /* le même texte sur papier : on ne « répond » pas à une lettre */
 function pourLettre(h){ return [["<b>répondez simplement à ce mail</b>","<b>dites-le-nous simplement</b>"],["répondez simplement à ce mail","dites-le-nous simplement"],["Répondez simplement à ce mail.","Dites-le-nous simplement."],
   ["Ce mail remplace le précédent.","Cette lettre remplace ce que nous vous avons envoyé avant."],["Une photo bien lisible, en réponse à ce mail, suffit pour avancer.","Une copie suffit pour avancer."],
   ["Gardez bien ce mail : vous pourrez réimprimer le document quand vous en aurez besoin.","Gardez-le bien, il vous sera demandé pour vos démarches."],["Voici, en pièce jointe, un <b>petit guide</b>","Voici un <b>petit guide</b>"],[PHOTO,""],[", en pièce jointe",", jointe à cette lettre"]]
   .reduce(function(t,r){ return t.split(r[0]).join(r[1]); },h.replace(/<p data-guide="2">[\s\S]*?<\/p>/g,"")); }   /* un lien ne sert à rien sur du papier */
 var SIGN='<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt"><br>Bien cordialement,<br><br><b>L&#39;équipe des Pompes Funèbres BURKHARD</b><br><br></div><table style="border-collapse:collapse;font-family:Arial,sans-serif"><tbody><tr><td style="padding:0 14px 0 0;vertical-align:middle"><img src="cid:logo-pfb" width="170" alt="Pompes Funèbres BURKHARD" style="display:block;border:0"></td><td style="border-left:2px solid #7C693E;padding:0 0 0 14px;vertical-align:middle"><div style="font-size:13px;font-weight:bold;color:#7C693E;line-height:18px">Permanence 24h/24 · 7j/7</div><div style="font-size:20px;font-weight:bold;color:#000;line-height:26px"><a href="tel:+33387870021" style="color:#000;text-decoration:none">03 87 87 00 21</a></div><div style="font-size:13px;color:#555;line-height:18px">Forbach – Behren</div></td></tr></tbody></table>';   // même bloc que l'Info de dossier et mairie.html

 /* au nom de la personne identifiée (l'agence 22/12, lib/qui.js) ; sinon « L'équipe » */
 function signe(x){ return window.PFQUI&&PFQUI.signe?PFQUI.signe(x):x; }

 /* ---------- l'envoi ---------- */
 async function gx(m,u,t,body){ var r=await fetch(u,{method:m,headers:Object.assign({Authorization:"Bearer "+t},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
  if(!r.ok) throw new Error(r.status+" "+(await r.text()).slice(0,160)); if(r.status===202||r.status===204) return {}; var x=await r.text(); return x?JSON.parse(x):{}; }
 function b64(b){ return new Promise(function(ok,ko){ var r=new FileReader(); r.onload=function(){ ok(String(r.result).split(",")[1]); }; r.onerror=ko; r.readAsDataURL(b); }); }
 async function logo(){ try{ var b=await (await fetch(BASE+"logo-signature.png",{cache:"force-cache"})).blob(); return [{"@odata.type":"#microsoft.graph.fileAttachment",name:"logo.png",contentType:"image/png",contentBytes:await b64(b),isInline:true,contentId:"logo-pfb"}]; }catch(e){ return []; } }
 /* ?test=adresse : l'essai part à CETTE adresse, jamais à la famille ; sans adresse, rien ne part (comme lib/relance.js) */
 function destinataire(a,o){ if(!o.test) return a; var q=S(new URLSearchParams(location.search).get("test"));
  if(!MAIL_OK.test(q)) throw new Error("Essai : ajoutez votre adresse (?test=vous@exemple.fr), rien n'est parti."); return q; }
 async function envoyer(m,o){ if(o.demo) return; var A=destinataire(m.a,o), t=await o.jeton(["Mail.Send"]), pj=await logo();   /* le droit d'abord : une fenêtre Microsoft demandée après une attente serait bloquée */
  for(var i=0;i<(m.fichiers||[]).length;i++){ var f=m.fichiers[i]; pj.push({"@odata.type":"#microsoft.graph.fileAttachment",name:f.name,contentType:f.type||"application/octet-stream",contentBytes:await b64(f)}); }
  var relie=navigator.onLine!==false;
  try{ await gx("POST","https://graph.microsoft.com/v1.0/me/sendMail",t,{message:{subject:(o.test?"TEST – ":"")+m.objet,
   body:{contentType:"HTML",content:'<div style="font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.45">'+m.html+"</div>"+signe(SIGN)},
   toRecipients:[{emailAddress:{address:A}}],attachments:pj.concat(m.pj||[])},saveToSentItems:true}); }
  catch(e){ if(relie&&e&&!/^\d{3}/.test(e.message)) e.doute=true; throw e; } }   /* 29/12/2026 : aucune réponse = la connexion a coupé, le mail est peut-être parti (PFLU.mail) */

 /* ---------- la lettre : A4, noir et blanc, elle s'imprime toute seule ---------- */
 var LOGO=null;   /* le logo est mis DANS la lettre : l'onglet d'impression n'a rien à attendre */
 function logoLettre(){ try{ if(LOGO&&LOGO.naturalWidth){ var c=document.createElement("canvas"); c.width=LOGO.naturalWidth; c.height=LOGO.naturalHeight; c.getContext("2d").drawImage(LOGO,0,0); return c.toDataURL("image/png"); } }catch(e){} return esc(BASE)+"logo-signature.png"; }
 function lettreHTML(l,m){ var j=new Date();
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Lettre – '+esc(l.defunt)+'</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}'
   +'body{margin:0;padding:22mm 22mm 18mm;-webkit-box-decoration-break:clone;box-decoration-break:clone;font:13.5pt/1.55 Calibri,Arial,sans-serif;color:#000;background:#fff}@media screen{body{max-width:210mm;margin:auto;padding:22mm}}'
   +'.h{display:flex;justify-content:space-between;align-items:flex-start;gap:12mm}.h img{width:58mm;filter:grayscale(1) contrast(1.3)}.h div{text-align:right;font-size:11.5pt;line-height:1.45}'
   +'.d{margin:18mm 0 0 95mm;font-weight:700}.j{margin:8mm 0 12mm 95mm}.o{font-weight:700;margin:0 0 8mm}p{margin:0 0 5mm}.c div{background:none!important;border:1.2pt solid #000!important;border-radius:3mm!important;padding:4mm 6mm!important;margin:0 0 5mm!important}ul{margin:0 0 5mm;padding-left:7mm}'
   +'.s{margin-top:12mm;break-inside:avoid}</style></head><body><div class="h"><img src="'+logoLettre()+'" alt="Pompes Funèbres BURKHARD"><div>15 rue d\'Etzling, 57460 Behren-lès-Forbach<br>35 rue Sainte-Croix, 57600 Forbach<br><b>03 87 87 00 21</b> · 24h/24, 7j/7</div></div>'
   +'<div class="d">'+esc(l.salut||"La famille de "+(l.qui||l.defunt))+'</div><div class="j">Le '+jourTxt(j)+" "+j.getFullYear()+'</div><div class="o">'+esc(m.objet)+'</div><div class="c">'+pourLettre(m.html)+'</div>'
   +'<div class="s"><p>Bien cordialement,</p><p>'+signe("<b>L'équipe des Pompes Funèbres BURKHARD</b>")+'</p></div></body></html>'; }
 function imprimer(l,m){ var w=null; try{ w=window.open("","_blank"); }catch(e){} if(!w) return false;
  w.document.open(); w.document.write(lettreHTML(l,m)); w.document.close();
  var fait=false, go=function(){ if(fait) return; fait=true; try{ w.focus(); w.print(); }catch(e){} }, im=w.document.images[0];
  if(im&&!im.complete){ im.onload=im.onerror=function(){ setTimeout(go,150); }; setTimeout(go,2500); } else setTimeout(go,300); return true; }

 /* ---------- la fenêtre ---------- */
 function style(){ if(document.getElementById("pfcfStyle")) return; var st=document.createElement("style"); st.id="pfcfStyle"; st.textContent=
  "#pfmf{position:fixed;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;border:0;margin:0;width:auto;height:auto;max-width:none;max-height:none}#pfmf::backdrop{background:none}"
  +"#pfmf .w{background:#f5f5f7;border-radius:24px;max-width:760px;width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.18);font-family:Inter,-apple-system,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45;color:#1f2f4d;text-align:left}"
  +"#pfmf .hd{display:flex;align-items:center;gap:10px;padding:18px 24px 12px}#pfmf h3{margin:0;font-size:22px;line-height:1.2;flex:1;color:#1f2f4d}#pfmf h3 small{display:block;font-size:14px;font-weight:500;color:#5f6677;margin-top:3px}"
  +"#pfmf .x{border:0;background:#e8e9ee;color:#5f6677;width:44px;height:44px;border-radius:50%;font:inherit;font-size:17px;cursor:pointer;flex:none}"
  +"#pfmf .co{overflow:auto;padding:0 24px 8px;flex:1}#pfmf .ca{background:#fff;border-radius:18px;padding:16px 18px;margin:0 0 12px}"
  +"#pfmf label,#pfmf .lb{display:block!important;width:auto!important;font-size:14px;color:#5f6677;font-weight:600;margin:0 0 5px}#pfmf .ch{display:block!important;margin:0 0 14px}#pfmf .ch:last-child{margin-bottom:0}#pfmf .du{display:grid;grid-template-columns:1fr 1fr;gap:12px}"
  +"#pfmf input:not([type=file]),#pfmf textarea{display:block;width:100%!important;max-width:none!important;margin:0;box-sizing:border-box;border:1.5px solid #d2d2d7;border-radius:12px;padding:10px 12px;min-height:46px;font:inherit;font-size:16px;color:inherit;background:#fff}#pfmf textarea{min-height:96px;resize:vertical}"
  +"#pfmf .pu{display:flex;flex-wrap:wrap;gap:8px}#pfmf .pu button{border:1.5px solid #dfe2e8;background:#fff;color:#1f2f4d;border-radius:12px;min-height:44px;padding:0 14px;font:inherit;font-weight:600;cursor:pointer}#pfmf .pu button[aria-pressed=true]{border-color:#0071e3;background:#e8f2fd;color:#0059b3}"
  +"#pfmf .ty{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#pfmf .ty button{border:0;background:#fff;border-radius:18px;padding:18px 10px;min-height:104px;font:inherit;font-weight:650;color:#1f2f4d;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}#pfmf .ty span{font-size:28px;line-height:1}"
  +"#pfmf .li{display:flex;align-items:center;gap:12px;padding:8px 0;min-height:60px;border-top:1px solid #eceef2}#pfmf .li:first-child{border-top:0}#pfmf .li i{font-style:normal;font-size:22px;width:30px;text-align:center}#pfmf .li div{flex:1;min-width:0}#pfmf .li b{display:block}#pfmf .li small{color:#5f6677;font-size:14px}"
  +"#pfmf .en{display:flex;gap:10px}#pfmf .en input{flex:1;width:auto!important;min-width:0}"
  +"#pfmf .mA{display:flex;gap:10px;align-items:baseline;border-bottom:1px solid #eceef2;padding-bottom:10px;margin-bottom:10px;overflow-wrap:anywhere}#pfmf .mA span{color:#5f6677}#pfmf .mO{font-weight:700;font-size:17px;margin-bottom:12px}"
  +"#pfmf .c{font-family:Calibri,Arial,sans-serif;font-size:16px;line-height:1.5;outline:none;color:#000;overflow-wrap:anywhere}#pfmf .c p{margin:0 0 10px}#pfmf .c ul{margin:0 0 10px;padding-left:22px}#pfmf .c[contenteditable=true]{border:1.5px solid #0071e3;border-radius:12px;padding:12px 14px}"
  +"#pfmf .sg{margin-top:4px;pointer-events:none}#pfmf .er{color:#a85200;font-weight:600;font-size:15px;padding:0 24px}#pfmf .er:empty{display:none}#pfmf .no{color:#a85200;font-weight:600;font-size:15px;margin:10px 0 0}"
  +"#pfmf .bt{display:flex;gap:10px;justify-content:flex-end;padding:14px 24px 18px;flex-wrap:wrap}#pfmf .b{width:auto;margin:0;flex:none;border:1.5px solid #dfe2e8;background:#fff;color:#0062c4;border-radius:12px;min-height:46px;padding:0 18px;font:inherit;font-weight:650;cursor:pointer;white-space:nowrap}#pfmf .b.go{background:#0071e3;border-color:#0071e3;color:#fff}#pfmf .b:disabled{background:#e4e5ea;border-color:#e4e5ea;color:#6b7080;cursor:default}"
  +"#pfmf .cs{display:flex!important;align-items:center;gap:12px;margin:0;min-height:44px;font-size:16px;font-weight:600;color:#1f2f4d;cursor:pointer}#pfmf .cs small{display:block;font-weight:500;font-size:14px;color:#5f6677}#pfmf .cs input[type=checkbox]{width:22px!important;height:22px;min-height:0;flex:none;margin:0;padding:0;accent-color:#0071e3}#pfmf .ph{display:flex;gap:14px;align-items:center;flex-wrap:wrap}#pfmf .ph img{width:96px;height:96px;object-fit:cover;border-radius:12px}#pfmf .ph div{flex:1;min-width:180px;font-size:14px;color:#5f6677}#pfmf .ph div b{display:block;font-size:16px;color:#1f2f4d}#pfmf .ph input{display:none}"
  +"#pfmf [hidden]{display:none!important}"
  +"@media(max-width:700px){#pfmf{padding:0;align-items:flex-end}#pfmf .w{border-radius:24px 24px 0 0;max-height:94vh}#pfmf .hd{padding:16px 16px 10px}#pfmf .co{padding:0 16px 6px}#pfmf .er{padding:0 16px}#pfmf .ty{grid-template-columns:1fr 1fr}#pfmf .bt{padding:10px 16px calc(14px + env(safe-area-inset-bottom));display:grid;grid-auto-flow:column;grid-auto-columns:auto}#pfmf .bt .b{padding:0 10px}#pfmf .bt .go{font-size:17px}#pfmf .li{flex-wrap:wrap}}";
  document.head.appendChild(st); }
 function toast(m){ var d=document.createElement("div"); d.textContent=m; d.setAttribute("role","status"); d.style.cssText="position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#fff;color:#177a37;border:1.5px solid #177a37;border-radius:14px;padding:12px 18px;font:600 15px Inter,-apple-system,Arial,sans-serif;z-index:10000;box-shadow:0 8px 30px rgba(29,43,74,.2);max-width:90vw";
  d.style.pointerEvents="none"; if(document.getElementById("pfus")){ d.style.bottom="auto"; d.style.top="12px"; }   /* l'urne ouverte : jamais par-dessus « ↩ Annuler » */
  if(/^⚠️/.test(m)){ d.style.color="#a85200"; d.style.borderColor="#a85200"; } document.body.appendChild(d); setTimeout(function(){ d.remove(); },5000); }
 /* une seule fenêtre ; les écrans s'y succèdent. <dialog> : passe devant « ✉️ Envoyer » (une fenêtre du navigateur déjà ouverte) */
 function cadre(){ style(); var w=document.getElementById("pfmf"); if(w) return w; w=document.createElement("dialog"); w.id="pfmf"; w.setAttribute("aria-label","Écrire à la famille"); document.body.appendChild(w);
  if(w.showModal) w.showModal(); else w.setAttribute("open",""); w.addEventListener("cancel",function(){ setTimeout(fermer,0); });
  w.addEventListener("click",function(e){ if(e.target.closest(".x")) fermer(); }); return w; }
 function fermer(){ var w=document.getElementById("pfmf"); if(w) w.remove(); }
 function ecran(titre,sous,corps,boutons){ var w=cadre();
  w.innerHTML='<div class="w"><div class="hd"><h3>'+titre+(sous?"<small>"+esc(sous)+"</small>":"")+'</h3><button type="button" class="x" aria-label="Fermer">✕</button></div><div class="co">'+corps+'</div><div class="er" role="alert"></div>'+(boutons?'<div class="bt">'+boutons+'</div>':"")+"</div>"; return w; }
 var bt=function(a,t,c){ return '<button type="button" class="b '+(c||"")+'" data-a="'+a+'">'+t+"</button>"; };
 function clic(w,F){ w.querySelector(".w").addEventListener("click",function(e){ var b=e.target.closest("[data-a]"); if(b&&F[b.dataset.a]) F[b.dataset.a](b); }); }

 function preparerLogo(){ if(!LOGO){ LOGO=new Image(); LOGO.src=BASE+"logo-signature.png"; } }
 /* la photo d'un téléphone (souvent plus de 3 Mo) : réduite ici, et sans le lieu ni l'heure que le téléphone y cache */
 async function reduire(f){ var u=URL.createObjectURL(f); try{ var im=new Image(); im.src=u; await im.decode(); var k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement("canvas"); c.width=Math.round(im.naturalWidth*k); c.height=Math.round(im.naturalHeight*k);
   var x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); var b=await new Promise(function(ok){ c.toBlob(ok,"image/jpeg",.85); }); if(!b) throw new Error("photo"); return new File([b],"Photo.jpg",{type:"image/jpeg"}); }finally{ URL.revokeObjectURL(u); } }
 function ouvrir(l,o){ o=o||{}; preparerLogo();
  var champs=FORM[l.type]&&l.saisie?FORM[l.type](l):"", m=texte(l), modif=false, fich=[], arret=false, avecPhoto=l.type==="gravure"||l.type==="medaillon", nouv=/^[gm](com|att|long)$/.test(l.type), etat={a:S(l.mail),objet:m.objet,html:m.html};
  function gd(){ return l.type==="guide"||avecGuide(l); }
  function mail(){ var pj=l.type==="ebauche"||l.type==="doc", w=ecran((l.ico?l.ico+" ":"")+esc(l.titreF||l.defunt),l.titreF?l.defunt:l.tel?"📞 Appelée":"",
    (champs?'<div class="ca" id="pfF">'+champs+"</div>":"")
    +'<div class="ca">'+(MAIL_OK.test(etat.a)&&!modif?'<div class="mA"><span>À</span><b>'+esc(etat.a)+"</b></div>":'<div class="ch"><label for="pfmfTo">Adresse mail de la famille</label><input id="pfmfTo" type="email" inputmode="email" autocapitalize="off" autocomplete="off" placeholder="nom@exemple.fr" value="'+esc(etat.a)+'"></div>')
    +(l.refuse?'<p class="no" style="margin:0 0 12px">Refusée : '+esc(l.refuse)+"</p>":"")+((l.pj||[]).filter(function(p){ return !p.isInline; }).map(function(p){ return '<p style="margin:0 0 10px">📎 '+esc(p.name)+"</p>"; }).join(""))
    +(gd()?'<div class="mA" style="align-items:center;border:0;padding:0"><b style="flex:1">📎 Après les obsèques</b><a class="b" style="display:inline-flex;align-items:center;text-decoration:none" href="'+esc(GUIDE)+'" target="_blank" rel="noopener">Voir</a>'+(l.type==="guide"?"":bt("sansG","Retirer"))+"</div>":"")
    +(pj?'<div class="ch"><label for="pfmfPj">'+(l.type==="doc"?"Le document":"L'ébauche")+' à joindre</label><input id="pfmfPj" type="file" accept="image/*,.pdf"'+(l.type==="doc"?" multiple":"")+"></div>":"")
    +(modif?'<div class="ch"><label for="pfmfOb">Objet</label><input id="pfmfOb" type="text" value="'+esc(etat.objet)+'"></div>':'<div class="mO">'+esc(etat.objet)+"</div>")
    +'<div class="c" id="pfmfC"'+(modif?' contenteditable="true" role="textbox" aria-multiline="true" aria-label="Le mail"':"")+">"+etat.html+'</div><div class="sg">'+signe(SIGN).replace("cid:logo-pfb",BASE+"logo-signature.png")+"</div></div>"
    +(avecPhoto?'<div class="ca ph">'+(fich.length?'<img alt="La photo jointe" src="'+URL.createObjectURL(fich[0])+'">':"")+'<div><b>'+(fich.length?"Photo jointe":"Une photo, si vous en avez une")+"</b>Seulement la tombe de la famille : aucun autre nom ni visiteur visible.</div>"+(fich.length?bt("phx","Retirer"):bt("ph","📷 Ajouter"))+'<input id="pfmfPh" type="file" accept="image/*" aria-label="Photo"></div>':"")
    +(nouv?'<div class="ca"><label class="cs"><input type="checkbox" id="pfmfStop"'+(arret?" checked":"")+"><span>La famille ne veut plus de nouvelles<small>Rien ne part. On la prévient seulement quand c'est fini.</small></span></label></div>":""),
    (l.type==="ebauche"?"":bt("sans",l.tel||l.refuse||l.type==="injoignable"?"Pas de mail":"Lettre"))+(modif?"":bt("mod","Modifier"))+bt("go",l.refuse?"Renvoyer":"Envoyer","go"));
   var $=function(i){ return w.querySelector("#"+i); }, go=w.querySelector(".go");
   var ok=function(){ var t=$("pfmfTo"); if(t) etat.a=S(t.value).toLowerCase(); if($("pfmfOb")) etat.objet=S($("pfmfOb").value); if(modif) etat.html=$("pfmfC").innerHTML;
     var lourd=fich.reduce(function(n,f){ return n+f.size; },0)>2.9e6; w.querySelector(".er").textContent=lourd?"Document trop lourd : 3 Mo au plus. Envoyez-le depuis Outlook.":"";
     go.disabled=!MAIL_OK.test(etat.a)||etat.a===l.refuse||!complet(l)||(pj&&!fich.length)||lourd; if($("pfmfStop")){ arret=$("pfmfStop").checked; go.textContent=arret?"Noter":"Envoyer"; if(arret) go.disabled=false; [].forEach.call(w.querySelectorAll('[data-a="mod"],[data-a="sans"]'),function(x){ x.hidden=arret; }); }
     var s=w.querySelector('[data-a="sans"]'); if(s) s.disabled=!complet(l); };
   var redite=function(){ if(!modif){ var x=texte(l); etat.objet=x.objet; etat.html=x.html; w.querySelector(".mO").textContent=x.objet; $("pfmfC").innerHTML=x.html; } ok(); };
   if(pj&&fich.length) try{ var dt=new DataTransfer(); fich.forEach(function(f){ dt.items.add(f); }); $("pfmfPj").files=dt.files; }catch(e){}
   w.querySelector(".co").addEventListener("input",ok);
   w.querySelector(".co").addEventListener("change",function(e){ if(e.target.id==="pfmfPh"){ var ph=e.target.files[0]; if(!ph) return; reduire(ph).then(function(p){ ok(); fich=[p]; etat.html=etat.html.split(PHOTO).join("").replace(/(<p>Prenez soin de vous\.<\/p>)?\s*$/,function(z){ return PHOTO+z; }); mail(); },function(){ w.querySelector(".er").textContent="Cette photo ne s'ouvre pas ici : essayez avec une photo JPG."; }); return; }
     if(e.target.type==="file"){ fich=[].slice.call(e.target.files); ok(); } });
   if($("pfF")) lier($("pfF"),l,redite); ok();
   clic(w,{sansG:function(){ ok(); etat.html=etat.html.replace(RE_G,""); l.guide=false; mail(); }, ph:function(){ $("pfmfPh").click(); }, phx:function(){ ok(); fich=[]; etat.html=etat.html.split(PHOTO).join(""); mail(); }, mod:function(){ ok(); modif=true; mail(); document.getElementById("pfmfC").focus(); }, sans:function(){ ok(); sansMail(); },
    go:async function(b){ ok(); if(b.disabled) return; b.disabled=true;
     if(arret){ try{ await o.noter({voie:"stop",motif:motif("nouvelles=non"),l:l}); fermer(); toast((o.demo?"Exemple · ":"")+"✓ C'est noté, plus de nouvelles avant la fin"); }catch(e){ b.disabled=false; w.querySelector(".er").textContent="Pas noté : "+panne(e); } return; }
     b.textContent="Envoi…"; var er=w.querySelector(".er"); er.textContent="";
     try{ if(o.envoyer) await o.envoyer(etat); else await envoyer({a:etat.a,objet:etat.objet,html:etat.html,fichiers:gd()&&!o.demo?fich.concat([await lireGuide()]):fich,pj:l.pj},o); }
     catch(e){ b.disabled=false; b.textContent=l.refuse?"Renvoyer":"Envoyer"; er.textContent=(window.PFLU&&PFLU.mail?PFLU.mail(e):"Le mail n'est pas parti : réessayez."); return; }
     fermer(); try{ await o.noter({voie:"mail",mail:etat.a,motif:motif("mail="+etat.a+(gd()?";guide=1":"")),l:l}); toast((o.demo?"Exemple, rien n'est parti · ":"")+(l.tel?"✓ Appel et mail notés":"✓ Mail envoyé")); }
     catch(e){ toast("⚠️ Mail parti, mais pas noté : "+panne(e,1)); } } }); }
  function motif(x){ return [l.jour&&"jour="+l.jour,l.type==="rdvurne"&&l.quand&&"h="+heureTxt(new Date(l.quand)),l.sig&&"sig="+l.sig,l.tel?"appel=1":"",l.grav&&/^(mail|lettre)=/.test(x)&&/ne comprend pas la gravure/.test(etat.html)&&"gravure=dite",x].filter(Boolean).join(";"); }
  function sansMail(){ var imp=false, w=ecran(esc(l.defunt),"Pas de mail",
    '<div class="ca"><label for="pfmfN">Adresse mail de la famille</label><div class="en"><input id="pfmfN" type="email" inputmode="email" autocapitalize="off" autocomplete="off" placeholder="nom@exemple.fr">'+bt("adr","Utiliser")+"</div></div>"
    +'<div class="ca"><div class="li"><i>🖨️</i><div><b>Imprimer la lettre</b><small>à poster ou à remettre à la famille</small></div>'+bt("imp","Imprimer")+"</div>"
    +(l.type==="guide"?'<div class="li"><i>📖</i><div><b>Imprimer le guide</b><small>7 feuilles A4 recto verso, bord court, à plier</small></div><a class="b" style="display:inline-flex;align-items:center;text-decoration:none" href="'+esc(BASE)+'guide/apres-les-obseques-a-plier.pdf" target="_blank" rel="noopener">Ouvrir</a></div>':"")
    +(l.tel||l.type==="injoignable"?'<div class="li"><i>📞</i><div><b>'+(l.type==="rdvurne"?"Confirmé au téléphone seulement":"Seulement l\'appel")+'</b><small>le dossier gardera « sans écrit »</small></div>'+bt("seul","Garder")+"</div>":"")+"</div>",
    bt("ret","‹ Le mail"));
   var noter=async function(b,x,dit){ b.disabled=true; try{ await o.noter(x); fermer(); toast(dit); }catch(e){ b.disabled=false; w.querySelector(".er").textContent="Pas noté : "+panne(e); } };
   clic(w,{ret:mail, adr:function(){ var v=S(w.querySelector("#pfmfN").value).toLowerCase(); if(!MAIL_OK.test(v)){ w.querySelector(".er").textContent="Cette adresse n'est pas complète."; return; } etat.a=v; mail(); },
    imp:function(b){ if(!imprimer(l,Object.assign({},etat,{html:etat.html.replace(RE_G,"")}))){ w.querySelector(".er").textContent="La fenêtre d'impression est bloquée : autorisez-la, puis réessayez."; return; } w.querySelector(".er").textContent=""; if(imp) return; imp=true; b.textContent="Réimprimer";
     var f=w.querySelector(".bt"); f.insertAdjacentHTML("beforeend",bt("limp","Lettre imprimée ✓","go")); },
    limp:function(b){ noter(b,{voie:"lettre",motif:motif("lettre="+Date.now().toString(36)+(l.type==="guide"?";guide=1":"")),l:l},"✓ Lettre à poster ou à remettre"); },
    seul:function(b){ noter(b,{voie:"sans",motif:motif("ecrit=non"),l:l},"✓ Appel noté, sans écrit"); } }); }
  mail(); }

 /* ---------- les cases à remplir, seulement celles qu'il faut ---------- */
 var PAPIERS=["le livret de famille","une pièce d'identité","le titre de concession","la carte Vitale","une photo"], DOCS=["l'acte de décès","le certificat de crémation","le devis","la facture"];
 var ch=function(i,t,v,p){ return '<div class="ch"><label for="pf_'+i+'">'+t+'</label><input id="pf_'+i+'" data-c="'+i+'" autocomplete="off" value="'+esc(v)+'"'+(p?' placeholder="'+esc(p)+'"':"")+"></div>"; };
 var puces=function(k,t,L,V,multi){ return '<div class="ch"><span class="lb">'+t+'</span><div class="pu" data-p="'+k+'"'+(multi?" data-multi":"")+">"+L.map(function(x){ return '<button type="button" data-v="'+esc(x)+'" aria-pressed="'+(multi?(V||[]).indexOf(x)>=0:V===x)+'">'+esc(maj(x))+"</button>"; }).join("")+"</div></div>"; };
 var dh=function(l){ var q=l.quand?new Date(l.quand):null; return '<div class="du">'+ch("date","Jour",q?jma(q):"","21/12")+ch("heure","Heure",q?heureTxt(q):"","10:30")+"</div>"; };
 var FORM={
  rdvurne:function(l){ return dh(l)+ch("lieu","Lieu",l.lieu,"Columbarium du cimetière de Forbach"); },
  heure:function(l){ return ((l.evts||[]).length>1?puces("evt","Quoi",l.evts.map(function(e){ return e.type; }),l.evt):"")+dh(l)+'<div class="du">'+ch("arrivee","Arrivée de la famille",l.arrivee,"14 h 20")+ch("lieu","Lieu",l.lieu)+'</div><p class="no" id="pfNo" hidden></p>'; },
  rdv:function(l){ return dh(l)+puces("ag","Agence",["Behren","Forbach"],l.ag)+puces("liste","À apporter",PAPIERS,l.liste,true); },
  papiers:function(l){ return puces("liste","Ce qui manque",PAPIERS,l.liste,true)+ch("autre","Autre papier",""); },
  texte:function(l){ return '<div class="ch"><label for="pf_texte">Le texte à graver, une ligne par ligne</label><textarea id="pf_texte" data-c="texte" rows="4">'+esc(S(l.texte).split(/\s*\/\s*/).join("\n"))+"</textarea></div>"; },
  doc:function(l){ return puces("doc","Quel document",DOCS,l.doc)+ch("autreDoc","Autre document","","le permis d'inhumer"); }};
 function complet(l){ if(!l.saisie) return true; var q=l.quand&&new Date(l.quand), h=q&&heureTxt(q); return l.type==="rdvurne"?!!(h&&l.lieu):l.type==="heure"?!!(h&&l.evt):l.type==="rdv"?!!(h&&l.lieu):l.type==="papiers"?!!(l.liste||[]).length:l.type==="texte"?!!S(l.texte):l.type==="doc"?!!l.doc:true; }
 function lireDH(b){ var d=S(b.querySelector("#pf_date").value), h=S(b.querySelector("#pf_heure").value).toLowerCase().replace(/\s/g,"").replace("h",":").replace(/^(\d{1,2})(\d{2})$/,"$1:$2"), x=window.PFMASK?PFMASK.lire(d):null, m=/^(\d{1,2})(?::(\d{0,2}))?$/.exec(h);
  if(!x||!m||+m[1]>23||+(m[2]||0)>59) return null; x.setHours(+m[1],+(m[2]||0),0,0); return x; }
 function lier(b,l,maj2){
  if(window.PFMASK&&b.querySelector("#pf_date")){ PFMASK.date(b.querySelector("#pf_date")); PFMASK.heure(b.querySelector("#pf_heure"),function(v){ return v?PFMASK.hTxt(v).replace(/ h 00$/," h"):v; }); if(b.querySelector("#pf_arrivee")) PFMASK.heure(b.querySelector("#pf_arrivee"),function(v){ return v?PFMASK.hTxt(v).replace(/ h 00$/," h"):v; }); }
  var voir=function(){ if(b.querySelector("#pf_date")){ l.quand=lireDH(b); if(l.type==="rdvurne"||l.type==="heure") l.jour=l.quand?jma(l.quand):""; }
   if(l.type==="heure"){ var e=(l.evts||[]).find(function(x){ return x.type===l.evt; }), n=b.querySelector("#pfNo"), dif=e&&l.quand&&+new Date(e.quand)!==+l.quand; n.hidden=!dif; if(dif) n.textContent=(e.info?"Dans le dossier":"Au Planning")+", c'est encore "+jourTxt(new Date(e.quand))+(heureTxt(new Date(e.quand))?" à "+heureTxt(new Date(e.quand)):"")+" : changez-le aussi."; l.sig=dif?"":l.sig0; }
   maj2(); };
  b.addEventListener("input",function(e){ var k=e.target.dataset.c; if(!k) return; var v=S(e.target.value);
   if(k==="autre"){ l.liste=(l.liste||[]).filter(function(x){ return PAPIERS.indexOf(x)>=0; }).concat(v?[v]:[]); } else if(k==="autreDoc"){ if(v){ l.doc=v; [].forEach.call(b.querySelectorAll('[data-p="doc"] button'),function(x){ x.setAttribute("aria-pressed","false"); }); } else l.doc=""; }
   else if(k!=="date"&&k!=="heure"){ l[k]=v; if(k==="arrivee") l.arrMain=true; }
   /* crémation : l'arrivée de la famille suit l'heure (40 min avant, lib/recap-famille.js), sauf si on l'a tapée */
   if(k==="heure"&&l.type==="heure"&&l.evt==="Crémation"&&!l.arrMain&&l.suit){ var q=lireDH(b), A=b.querySelector("#pf_arrivee"); l.arrivee=q&&window.PFRECAP?PFRECAP.arrivee(q.getHours()+"h"+z(q.getMinutes())):""; A.value=l.arrivee; }
   voir(); });
  b.addEventListener("click",function(e){ var x=e.target.closest("[data-v]"); if(!x) return; var p=x.closest("[data-p]"), k=p.dataset.p, v=x.dataset.v;
   if(p.hasAttribute("data-multi")){ var L=(l[k]||[]).slice(), i=L.indexOf(v); if(i>=0) L.splice(i,1); else L.push(v); l[k]=L; x.setAttribute("aria-pressed",i<0); }
   else { l[k]=v; [].forEach.call(p.children,function(y){ y.setAttribute("aria-pressed",y===x); });
    if(k==="ag") l.lieu=AGENCES[v]; if(k==="doc"){ var ad=b.querySelector("#pf_autreDoc"); if(ad) ad.value=""; }
    if(k==="evt"){ var ev=l.evts.find(function(y){ return y.type===v; }), q=new Date(ev.quand); b.querySelector("#pf_date").value=jma(q); b.querySelector("#pf_heure").value=heureTxt(q); b.querySelector("#pf_lieu").value=l.lieu=ev.lieu||""; b.querySelector("#pf_arrivee").value=l.arrivee=ev.arrivee||""; l.suit=!!ev.arrivee; l.arrMain=false; l.avant=ev.avant||""; } }
   voir(); }); voir(); }

 /* ---------- « Appelée » ---------- */
 function copie(l,p){ return Object.assign({},l,{tel:true},p||{}); }
 function appel(l,o){ if(l.type!=="urne") return ouvrir(copie(l),o);
  var w=ecran("⚱️ "+esc(l.defunt),"📞 Appelée",'<div class="ca"><div class="li"><i>📅</i><div><b>Rendez-vous pris</b></div>'+bt("rdv","Choisir")+'</div><div class="li"><i>🕊️</i><div><b>La famille réfléchit</b></div>'+bt("ref","Choisir")+"</div></div>");
  clic(w,{rdv:function(){ ouvrir(copie(l,{type:"rdvurne",saisie:true,titreF:"Rendez-vous de l'urne",quand:null,lieu:""}),o); }, ref:function(){ ouvrir(copie(l,{type:"reflechir"}),o); }}); }

 /* ---------- « 📞 Suite à un appel » (page du défunt) ----------
    x = {defunt, nomDossier, qui, salut, mail, cimetiere, texte, manque:[papiers], evts:[{type,quand,lieu,arrivee,avant}], urne:{quand,lieu}, sig} */
 function suite(x,o){ var C=[["heure","🕐","L'heure","Nouvelle heure"],["rdv","🤝","Rendez-vous","Rendez-vous à l'agence"],["papiers","📄","Papiers","Papiers à nous donner"],["urne","⚱️","L'urne","L'urne"],["texte","✍️","Texte à graver","Texte à graver"],["doc","📎","Document","Un document"]];
  var w=ecran("📞 "+esc(x.defunt),"De quoi a-t-on parlé ?",'<div class="ty">'+C.map(function(c){ return '<button type="button" data-a="'+c[0]+'"><span aria-hidden="true">'+c[1]+"</span>"+c[2]+"</button>"; }).join("")+'</div><div style="height:14px"></div>');
  var F={}; C.forEach(function(c){ F[c[0]]=function(){ var l=Object.assign({},x,{type:c[0],tel:true,saisie:true,ico:c[1],titreF:c[3]});
    if(c[0]==="urne"){ if(x.urne) return ouvrir(Object.assign(l,{type:"rdvurne",titreF:"Rendez-vous de l'urne",quand:x.urne.quand,lieu:x.urne.lieu,jour:jma(new Date(x.urne.quand))}),o); return appel(Object.assign(l,{type:"urne",saisie:false}),o); }
    if(c[0]==="heure"){ var e=(x.evts||[])[0]; l.sig0=x.sig||""; Object.assign(l,e?{evt:e.type,quand:e.quand,lieu:e.lieu,arrivee:e.arrivee,suit:!!e.arrivee,avant:e.avant}:{evt:x.type||"Crémation"}); }
    if(c[0]==="doc"&&o.papiers){ fermer(); return o.papiers(); }   /* 24/12 : le document est pris dans son dossier (lib/papiers-envoi.js), plus à chercher sur l'ordinateur */
    if(c[0]==="papiers") l.liste=(x.manque||[]).slice();
    ouvrir(l,o); }; });
  clic(w,F); }

 window.PFCONFIRME={signature:function(){ return signe(SIGN); },logo:logo,envoyer:envoyer,imprimer:imprimer,preparerLogo:preparerLogo,texte:texte,ouvrir:ouvrir,appel:appel,suite:suite,sujet:sujet,libelle:libelle,meme:meme,SUJET:SUJET,pourLettre:pourLettre,lettreHTML:lettreHTML,toast:toast,fermer:fermer,jma:jma,heureTxt:heureTxt,jourTxt:jourTxt,MAIL_OK:MAIL_OK,BASE:BASE};
})();
