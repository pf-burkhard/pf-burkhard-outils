/* 28/12/2026 (l'agence : « fais un document plus beau, avec le logo, enlève les petites annotations dans les coins ; si on veut juste l'imprimer,
   il ne faut pas que ça sorte sous forme de mail ») : la feuille A4 remise à la famille, en noir et blanc.
   Un titre, le défunt, chaque étape avec son jour et son heure en gros, l'urne, ce qui est à prévoir, nos deux agences. Aucune formule de mail.
   La marge est dans la page (@page à 0) : le navigateur n'a plus la place d'écrire la date, le titre, l'adresse ni « 1/1 ».
   PFFEUILLE.html({qui, vie, titre, base, lignes:[[étape, lieu, jour, heure]…], urne:{titre, texte (HTML)}, plus:[…], part:{titre, texte}, photo}) → la page entière. Rien n'est lu ni envoyé.
   29/12/2026 (l'agence : « il faudrait qu'il s'envoie pareil par mail que sous feuille ») : PFFEUILLE.mail(o, img) rend la même feuille pour le corps d'un mail, lisible sur un téléphone.
   img(nom) → l'adresse de l'image (« logo », ou une des ICONES), "" si elle manque : le texte suffit alors. Images : logo-feuille.png et icones-mail/, fond blanc pour les mails en mode sombre.
   30/12/2026 : o.dos = la page du dos (lib/retrouver.js, à garder pour plus tard) ; o.face = "dos" ne montre qu'elle, pour l'aperçu. */
(function(){ if(window.PFFEUILLE) return;
 var esc=function(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 var D={ repos:'<path d="M4 11 12 5l8 6v8H4z"/><path d="M9.5 19v-5h5v5"/>', meb:'<path d="M12 21v-9"/><path d="M12 12c-3.2 0-5-2-5-4.6V4l2.7 1.9L12 3l2.3 2.9L17 4v3.4c0 2.6-1.8 4.6-5 4.6z"/><path d="M12 19c-.3-2.500-1.9-3.900-4.6-4 .1 2.6 1.700 4 4.6 4zM12 17.500c.3-2 1.600-3.200 4-3.300 0 2.200-1.400 3.300-4 3.300z"/>', fam:'<circle cx="8.5" cy="8.5" r="3"/><circle cx="16" cy="9.5" r="2.4"/><path d="M3 19c0-3.4 2.4-5.5 5.5-5.5S14 15.6 14 19M15.5 14.2c3 0 5.5 1.7 5.5 4.8"/>',
  cer:'<path d="M12 21v-8"/><path d="M12 13c-4.5 0-6-2.8-6-6 3 .4 6 2.2 6 6z"/><path d="M12 13c0-5 2.5-7.5 6.5-8 .3 4.5-2 8-6.5 8z"/>', cre:'<path d="M12 3c.6 3.5 5.5 5.8 5.5 11A5.5 5.5 0 0 1 12 20.5 5.5 5.5 0 0 1 6.5 14c0-2.2 1-3.8 2.2-5 .4 1.5 1.1 2.3 2 2.7C10.3 8.5 10.6 5.5 12 3z"/>',
  inh:'<path d="M6 20v-9a6 6 0 0 1 12 0v9"/><path d="M3.5 20h17M10 11h4"/>', lieu:'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  urne:'<path d="M8.5 4h7M9.5 4v2.5C7 8 6 10.2 6 12.5c0 3.5 2 6 3.5 7.5h5c1.5-1.5 3.5-4 3.5-7.5 0-2.3-1-4.5-3.5-6V4M8 20h8"/>', gra:'<path d="M5.5 20.500V10a6.5 6.5 0 0 1 13 0v10.500z"/><path d="M9 10.500h6M9 13.500h6M10.500 16.500h3"/>', plus:'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.5 2.5 4.6-5"/>' };
 var ico=function(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+D[k]+"</svg>"; };
 var quel=function(t){ return /urne|dispersion/i.test(t)?"urne":/^repos/i.test(t)?"repos":/mise en bi/i.test(t)?"meb":/famille/i.test(t)?"fam":/c[ée]r[ée]monie/i.test(t)?"cer":/cr[ée]mation/i.test(t)?"cre":/inhumation/i.test(t)?"inh":"lieu"; };
 var maj=function(t){ return String(t||"").replace(/^./,function(c){ return c.toUpperCase(); }); };
 /* 29/12/2026 (capture d'un iPhone : le bas de la feuille coupé) : les lettres n'ont pas la même largeur sur chaque appareil ; une feuille trop longue rapetisse un peu, elle tient toujours sur une page */
 var UNE="(function(){var F=document.querySelectorAll('.f'),m=document.createElement('div');function t(){m.style.cssText='position:absolute;visibility:hidden;height:296mm';document.body.appendChild(m);var H=m.offsetHeight;m.remove();F.forEach(function(f){f.style.zoom='';f.style.width='';f.style.minHeight='';for(var z=1;z>.6&&f.getBoundingClientRect().height>H+1;){z-=.02;f.style.zoom=z;f.style.width=210/z+'mm';f.style.minHeight=296/z+'mm'}})}t();addEventListener('load',t)})()";
 function html(o){
  var L=(o.lignes||[]).map(function(r){ return '<div class="et"><i>'+ico(quel(r[0]))+'</i><div class="q"><b>'+esc(r[0])+"</b>"+(r[1]?"<span>"+esc(maj(r[1]))+"</span>":"")+"</div>"
    +(r[2]||r[3]?'<div class="j">'+(r[2]?"<span>"+esc(maj(r[2]))+"</span>":"")+(r[3]?"<b>"+esc(r[3])+"</b>":"")+"</div>":"")+"</div>"; }).join("");
  var n=(o.lignes||[]).length+(o.urne?1.5:0)+(o.plus&&o.plus.length?1+o.plus.length*.4:0)+(o.photo?3:0)+(o.part?.8:0);
  var bas=function(k,t,h){ return '<div class="nb"><i>'+ico(k)+"</i><div><b>"+esc(t)+"</b>"+h+"</div></div>"; };
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="format-detection" content="telephone=no"><title>'+esc(o.titre||"Récapitulatif des obsèques")+"</title><style>"
   +"@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#000}"
   +"body{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:13pt;line-height:1.35}"
   +".f{width:210mm;min-height:296mm;padding:13mm 17mm 11mm;display:flex;flex-direction:column;margin:0 auto}"
   +".f>img.lo{display:block;width:78mm;margin:0 auto}.ti{text-align:center;margin:"+(n>8?6:9)+"mm 0 "+(n>8?5:8)+"mm}.ti small{display:block;font-size:12pt;letter-spacing:.2em;text-transform:uppercase}"
   +".ti h1{font:400 32pt/1.12 Georgia,'Times New Roman',serif;margin:3mm 0 1.5mm}.ti span{font-size:13pt}"
   +".pr{flex:1 1 auto;display:flex;flex-direction:column;border-top:.35mm solid #000;max-height:"+Math.max(30,Math.round((o.lignes||[]).length*(n<=3?40:n<=5?33:27)))+"mm}"
   +".et{flex:1 1 auto;display:flex;align-items:center;gap:5mm;border-bottom:.2mm solid #999;padding:2.2mm 0;min-height:15mm;break-inside:avoid}"
   +"i{flex:none;width:11mm;height:11mm}i svg{width:100%;height:100%;display:block}.q{flex:1;min-width:0}.q b{display:block;font-size:"+(n<=5?18:15.5)+"pt;font-weight:600}.q span{display:block;font-size:"+(n<=5?14:12.5)+"pt}"
   +".j{flex:none;text-align:right;max-width:70mm}.j span{display:block;font-size:"+(n<=5?16:14)+"pt}.j b{display:block;font-size:"+(n<=5?27:22)+"pt;line-height:1.1;font-weight:700;white-space:nowrap}"
   +".nb{display:flex;gap:5mm;margin-top:6mm;break-inside:avoid}.nb b{font-size:14pt}.nb>div>b:first-child{display:block;margin-bottom:.8mm}.nb p{margin:0;font-size:13pt}.nb p b{font-size:inherit}.nb img{display:block;max-width:90mm;max-height:58mm;margin-top:2mm}"
   +".ag{margin-top:auto;padding-top:7mm;break-inside:avoid}.ag>div{border-top:.35mm solid #000;padding-top:4mm;display:flex;justify-content:space-between;gap:6mm;font-size:11.5pt}.ag b{display:block;font-size:12.5pt}.ag .t{font-size:15pt;font-weight:700;white-space:nowrap}.ag .c{text-align:center}.ag .d{text-align:right}"
   +(o.dos?".f+.f{break-before:page}"+(o.face==="dos"?".f:not(.dos){display:none}":"")+window.PFRETROUVER.CSS:"")
   +"@media screen and (min-width:900px){body{background:#eee}.f{background:#fff;margin:10mm auto;box-shadow:0 2px 14px rgba(0,0,0,.15)}}</style></head><body><div class=\"f\">"
   +'<img class="lo" src="'+esc(o.base||"")+'logo-feuille.png" alt="Pompes Funèbres BURKHARD">'
   +'<div class="ti"><small>Récapitulatif des obsèques</small><h1>'+esc(o.qui||"")+"</h1>"+(o.vie?"<span>"+esc(o.vie)+"</span>":"")+"</div>"
   +'<div class="pr">'+(L||'<div class="et"><div class="q">Les dates vous seront précisées.</div></div>')+"</div>"
   +(o.urne?bas("urne",o.urne.titre,"<p>"+o.urne.texte+"</p>"):"")
   +(o.photo?bas("inh","La sépulture",'<p>Pour vérifier avec nous que c’est bien la bonne.</p><img src="'+esc(o.photo)+'" alt="Photo de la sépulture">'):"")
   +(o.plus&&o.plus.length?bas("plus","De votre côté","<p>"+o.plus.map(function(x){ return "• "+esc(x); }).join("<br>")+"</p>"):"")
   +(o.part?bas("gra",o.part.titre,"<p>"+esc(o.part.texte)+"</p>"):"")
   +'<div class="ag"><div><span><b>Behren-lès-Forbach</b>15 rue d’Etzling<br><span class="t">03 87 87 00 21</span></span><span class="c"><b>Permanence</b>24 h/24, 7 j/7</span><span class="d"><b>Forbach</b>35 rue Sainte-Croix<br><span class="t">03 87 88 29 64</span></span></div></div>'
   +"</div>"+(o.dos||"")+"<script>"+UNE+"<\/script></body></html>"; }
 /* le corps du mail : des tableaux simples (Outlook, Gmail, iPhone). Le lieu et la date ne sont pas sur la même ligne : un lieu long garde sa place, même à 320 px. */
 function mail(o,img){ img=img||function(){ return ""; };
  var P="font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#000;", T='<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%', N="white-space:nowrap;text-align:right;";
  var td=function(st,x,at){ return "<td"+(at||"")+' style="'+P+st+'">'+x+"</td>"; };
  var im=function(k){ var u=img(k); return td("width:34px;vertical-align:middle;padding:0",u?'<img src="'+esc(u)+'" width="26" height="26" alt="" style="display:block;border:0;width:26px;height:26px">':"",' width="34"'); };
  var deux=function(a,b){ return T+'"><tr>'+a+(b||"")+"</tr></table>"; };
  var L=(o.lignes||[]).map(function(r){ var j=!!(r[2]||r[3]);
   return "<tr>"+td("padding:9px 0;border-bottom:1px solid #999",deux(im(quel(r[0])),td("padding:0;vertical-align:middle",
     deux(td("padding:0;font-size:15px;line-height:20px;font-weight:bold;vertical-align:bottom",esc(r[0])),r[2]?td(N+"padding:0 0 0 8px;font-size:13px;line-height:20px;vertical-align:bottom",esc(maj(r[2]))):"")
    +(r[1]||r[3]?deux(td("padding:0;font-size:13px;line-height:18px;vertical-align:top",esc(maj(r[1]))),r[3]?td(N+"padding:0 0 0 8px;font-size:19px;line-height:23px;font-weight:bold;vertical-align:top",esc(r[3])):""):""))))+"</tr>"; }).join("");
  var bas=function(k,t,h){ return deux(im(k).replace("vertical-align:middle","vertical-align:top"),td("padding:0;font-size:14px;line-height:21px",'<b style="font-size:15px">'+esc(t)+"</b><br>"+h)).replace("width:100%","width:100%;margin-top:18px"); };
  var tel=function(n){ return '<a href="tel:+33'+n.replace(/\D/g,"").slice(1)+'" style="color:#000;text-decoration:none;font-size:15px;line-height:24px;font-weight:bold;white-space:nowrap">'+n+"</a>"; };
  var ag=function(al,x){ return td("padding:12px 0 0;border-top:1px solid #000;font-size:12px;line-height:17px;vertical-align:top;text-align:"+al,x); }, G='<b style="font-size:13px">', lo=img("logo");
  return T+';max-width:600px;background:#fff" bgcolor="#ffffff" align="center"><tr>'+td("padding:22px 0 14px",
    '<div style="text-align:center">'+(lo?'<img src="'+esc(lo)+'" width="230" height="68" alt="Pompes Funèbres BURKHARD" style="display:inline-block;border:0;width:230px;height:68px;font-size:18px;font-weight:bold;color:#000">':'<b style="font-size:18px">Pompes Funèbres BURKHARD</b>')
    +'<div style="font-size:12px;line-height:18px;letter-spacing:2px;margin-top:18px">RÉCAPITULATIF DES OBSÈQUES</div>'
    +"<div style=\"font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:32px;margin-top:6px\">"+esc(o.qui||"")+"</div>"+(o.vie?'<div style="font-size:13px;line-height:20px;margin-top:4px">'+esc(o.vie)+"</div>":"")+"</div>"
    +T+';margin-top:18px;border-top:1px solid #000">'+(L||"<tr>"+td("padding:12px 0;font-size:15px;border-bottom:1px solid #999","Les dates vous seront précisées.")+"</tr>")+"</table>"
    +(o.urne?bas("urne",o.urne.titre,o.urne.texte):"")
    +(o.photo?bas("inh","La sépulture",'Pour vérifier avec nous que c’est bien la bonne.<br><img src="'+esc(o.photo)+'" alt="Photo de la sépulture" width="300" style="display:block;border:0;width:100%;max-width:300px;height:auto;margin-top:8px">'):"")
    +(o.plus&&o.plus.length?bas("plus","De votre côté",o.plus.map(function(x){ return "• "+esc(x); }).join("<br>")):"")
    +(o.part?bas("gra",o.part.titre,esc(o.part.texte)):"")
    +T+';margin-top:22px"><tr>'+ag("left",G+"Behren-lès-Forbach</b><br>15 rue d’Etzling<br>"+tel("03 87 87 00 21"))+ag("center",G+"Permanence</b><br>24 h/24, 7 j/7")+ag("right",G+"Forbach</b><br>35 rue Sainte-Croix<br>"+tel("03 87 88 29 64"))+"</tr></table>")+"</tr></table>"; }
 /* les images dont ce mail a besoin, et rien d'autre */
 function images(o){ var K={logo:1}; (o.lignes||[]).forEach(function(r){ K[quel(r[0])]=1; }); if(o.urne) K.urne=1; if(o.photo) K.inh=1; if(o.plus&&o.plus.length) K.plus=1; if(o.part) K.gra=1; return Object.keys(K); }
 var fichier=function(k){ return k==="logo"?"logo-feuille.png":"icones-mail/"+k+".png"; };
 window.PFFEUILLE={html:html,mail:mail,images:images,fichier:fichier,ICONES:D};
})();
