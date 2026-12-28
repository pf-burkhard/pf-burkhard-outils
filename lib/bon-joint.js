/* 23/12/2026 : la même fenêtre avant chaque envoi
   qui part avec un bon. « Le mail » | « Le bon joint » : le bon se voit tel qu'il part (on dessine le fichier joint lui-même, pas
   une copie), « ✏️ Modifier le bon » rend les cases de la page, « Voir le bon » le redessine. Rien n'est envoyé ici.
   PFJOINT.ouvrir({a, de, to, test, sujet, texte, relire, fichiers, modifier, manque, envoyer}) → {subject, text, attachments} ou « annulé »
     a         qui reçoit (« JS Gravure »)
     relire    ()=>({sujet,texte}) : le mail refait après une correction du bon (ce qui a été tapé à la main est gardé)
     fichiers  async ()=>[{Name,ContentBytes}] : les pièces jointes, refaites après chaque correction
     modifier  {champs:()=>[éléments de la page], dans:élément, etat, remettre, fin} : les vraies cases viennent dans la fenêtre, puis
               retournent à leur place ; etat et remettre gardent et rendent ce qui n'est pas une case (la photo)
     manque    ()=>"ce qui manque" ou "" : tant qu'il manque quelque chose, on ne revient pas au bon
     rappel    ()=>["…"] (facultatif) : ce qui mérite un coup d'œil, écrit au-dessus d'« Envoyer » ; ne bloque jamais
     envoyer   async q=>… (facultatif) : l'envoi se fait fenêtre ouverte ; une erreur s'y affiche et rien n'est perdu
   PFJOINT.apercu(fichiers, {images:{nom:url}}) → un élément à poser dans une fenêtre existante (page Nécro). */
(function(){
 "use strict";
 if(window.PFJOINT) return;
 var BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,"");
 var esc=function(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 var CSS=".pfj{border:0;padding:0;margin:auto;width:min(820px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 40px);border-radius:26px;background:#fff;color:#1d1d1f;box-shadow:0 30px 80px rgba(20,30,60,.28);overflow:auto;font:17px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif}"
  +".pfj::backdrop{background:rgba(120,128,145,.38);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}"
  +".pfj:focus{outline:none}.pfj [hidden]{display:none!important}"
  +".pfj .pfjC{padding:20px 26px 26px}"
  +".pfj .pfjC h2.pfjT{margin:0 48px 0 0!important;padding:0;font-size:24px!important;line-height:1.2;font-weight:700;color:#1d1d1f;border:0;background:none;text-transform:none}"
  +".pfj button.pfjX{position:absolute;right:12px;top:9px;z-index:2;width:44px;height:44px;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.9);color:#424245;font-size:18px;cursor:pointer}"
  +".pfjS{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin:14px 0;padding:4px;border-radius:14px;background:#e8e8ed}"
  +".pfjS button{min-height:48px;margin:0;padding:0 6px;border:0;border-radius:11px;background:none;color:#424245;font:inherit;font-size:16px;font-weight:600;cursor:pointer}"
  +".pfjS button[aria-pressed=true]{background:#fff;color:#1d1d1f;box-shadow:0 1px 3px rgba(0,0,0,.12)}"
  +".pfjA{margin:0 0 4px;overflow-wrap:anywhere}.pfjA span{color:#6e6e73}"
  +".pfj label.pfjL{display:block;margin:14px 0 6px;font-size:15px;font-weight:600;color:#6e6e73}"
  +".pfj input.pfjI,.pfj textarea.pfjI{display:block;box-sizing:border-box;width:100%;min-height:50px;margin:0;padding:12px 14px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:#1d1d1f;font:inherit;font-size:17px;line-height:1.45}"
  +".pfj textarea.pfjI{min-height:230px;resize:vertical}"
  +".pfjP{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}"
  +".pfjP button{min-height:44px;max-width:100%;margin:0;padding:8px 12px;border:1px solid #d2d2d7;border-radius:10px;background:#fff;color:#1d1d1f;font:inherit;font-size:16px;font-weight:600;text-align:left;overflow-wrap:anywhere;cursor:pointer}"
  +".pfj button.pfjM{display:block;width:100%;min-height:52px;margin:0 0 12px;padding:0 12px;border:1.5px solid #d2d2d7;border-radius:14px;background:#fff;color:#0060c0;font:inherit;font-weight:600;cursor:pointer}"
  +".pfj button.pfjG{position:sticky;bottom:14px;z-index:1;box-shadow:0 0 0 8px rgba(255,255,255,.92)!important;display:block;width:100%;min-height:54px;margin:16px 0 0;padding:8px 12px;border:0;border-radius:14px;background:#0071e3;color:#fff;font:inherit;font-size:18px;font-weight:700;cursor:pointer}"
  +".pfj button.pfjG:disabled{opacity:.6;cursor:default}"
  +".pfj button.pfjN{display:block;width:100%;min-height:48px;margin:6px 0 0;border:0;background:none;color:#0060c0;font:inherit;font-weight:600;cursor:pointer}"
  +".pfj button:focus-visible{outline:3px solid rgba(0,113,227,.45);outline-offset:2px}"
  +".pfjE{margin:12px 0 0;color:#8a4b00;font-weight:600}.pfjE:empty{display:none}"
  +".pfjR{margin:14px 0 0;padding:12px 16px;border-radius:14px;background:#fff7e6;color:#5c3b00;font-size:16px}.pfjR ul{margin:4px 0 0;padding-left:20px}"
  +".pfjTest{margin:12px 0 0;padding:9px 14px;border-radius:12px;background:#fff4e5;color:#8a4b00;font-weight:600}"
  +".pfjF{margin-top:14px}.pfjF>*{margin-bottom:14px}"
  /* la fiche des bons crématoriums, une fois dans la fenêtre : toute sa hauteur, sans son propre bouton Envoyer */
  +".pfj #fiche{position:static!important;max-height:none!important;overflow:visible!important;padding:0!important;box-shadow:none!important}.pfj .fb{padding:0!important}.pfj .fbFin,.pfj .fbHelp{display:none!important}"
  +".pfjDoc+.pfjDoc{margin-top:18px}.pfjDoc>b{display:block;margin:0 0 8px;font-size:15px;font-weight:600;color:#6e6e73;overflow-wrap:anywhere}"
  +".pfjZ{overflow-x:auto;-webkit-overflow-scrolling:touch}.pfjZ.gros>*{width:220%}"
  +".pfjPg{position:relative;display:block;width:100%;overflow:hidden;margin:0 0 10px;border:1px solid #d2d2d7;border-radius:6px;background:#fff;box-sizing:border-box}"
  +"canvas.pfjPg,img.pfjPg{height:auto;max-width:none}"
  +".pfjW{padding:26px 14px;border:1px solid #d2d2d7;border-radius:12px;color:#6e6e73;text-align:center}.pfjW a{color:#0060c0;font-weight:600}"
  +"@media(max-width:600px){.pfj{width:100%;margin:auto 0 0;border-radius:26px 26px 0 0;max-height:92dvh}.pfj .pfjC{padding:18px 20px calc(24px + env(safe-area-inset-bottom))}.pfj .pfjC h2.pfjT{font-size:22px!important}.pfjDoc .pfjZ{cursor:zoom-in}}";
 function style(){ if(document.getElementById("pfjCss")) return; var s=document.createElement("style"); s.id="pfjCss"; s.textContent=CSS; document.head.appendChild(s); }
 var octets=function(b){ var s=atob(b), u=new Uint8Array(s.length); for(var i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; };

 /* ---------- le Word joint, dessiné : ce que nos bons utilisent (tableaux, textes, images), relu dans le fichier lui-même ---------- */
 async function ouvrirZip(u){
  var d=new DataView(u.buffer,u.byteOffset,u.byteLength), T=new TextDecoder(), F={}, e=u.length-22;
  while(e>=0&&d.getUint32(e,true)!==0x06054b50) e--;
  if(e<0) throw new Error("fichier illisible");
  for(var n=d.getUint16(e+10,true), p=d.getUint32(e+16,true); n--;){
   var m=d.getUint16(p+10,true), t=d.getUint32(p+20,true), ln=d.getUint16(p+28,true), o=d.getUint32(p+42,true);
   var deb=o+30+d.getUint16(o+26,true)+d.getUint16(o+28,true);
   F[T.decode(u.subarray(p+46,p+46+ln))]={m:m,b:u.subarray(deb,deb+t)};
   p+=46+ln+d.getUint16(p+30,true)+d.getUint16(p+32,true); }
  return async function(nom){ var f=F[nom]; if(!f) return null; if(!f.m) return f.b;
   return new Uint8Array(await new Response(new Blob([f.b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()); }; }
 var enfants=function(x,n){ return x?[].filter.call(x.childNodes,function(c){ return c.nodeType===1&&(!n||c.localName===n); }):[]; };
 var enfant=function(x,n){ return enfants(x,n)[0]||null; };
 var att=function(x,n){ return x?x.getAttribute("w:"+n):null; };
 var pt=function(tw){ return (+tw||0)/20+"pt"; };
 var POL=/georgia|times|garamond|cambria/i;
 function texteDe(r,im){
  var p=enfant(r,"rPr"), s=document.createElement("span"), f=att(enfant(p,"rFonts"),"ascii")||"Times New Roman", oui=function(n){ var x=enfant(p,n); return !!x&&!/^(0|false)$/.test(att(x,"val")||""); };
  s.style.cssText="font-family:'"+f.replace(/['"\\;]/g,"")+"',"+(POL.test(f)?"serif":"Arial,Helvetica,sans-serif")+";font-size:"+(+att(enfant(p,"sz"),"val")||20)/2+"pt";
  if(oui("b")) s.style.fontWeight="700"; if(oui("i")) s.style.fontStyle="italic"; if(enfant(p,"u")) s.style.textDecoration="underline";
  var c=att(enfant(p,"color"),"val"); if(/^[0-9a-f]{6}$/i.test(c||"")) s.style.color="#"+c;
  enfants(r).forEach(function(x){
   if(x.localName==="t") s.appendChild(document.createTextNode(x.textContent));
   else if(x.localName==="tab") s.appendChild(document.createTextNode("\t"));
   else if(x.localName==="br") s.appendChild(document.createElement("br"));
   else if(x.localName==="drawing"){ var b=x.getElementsByTagNameNS("*","blip")[0], e=x.getElementsByTagNameNS("*","extent")[0], u=b&&im[b.getAttribute("r:embed")];
    if(u&&e){ var i=new Image(); i.alt=""; i.src=u; i.style.cssText="width:"+e.getAttribute("cx")/12700+"pt;height:"+e.getAttribute("cy")/12700+"pt;vertical-align:bottom"; s.appendChild(i); } } });
  return s; }
 function paragraphe(p,im){
  var q=enfant(p,"pPr"), sp=enfant(q,"spacing"), jc=att(enfant(q,"jc"),"val"), R=[].slice.call(p.getElementsByTagNameNS("*","r")), d=document.createElement("div");
  var ln=+att(sp,"line")||0, ex=att(sp,"lineRule")==="exact";
  d.style.cssText="margin:"+pt(att(sp,"before"))+" 0 "+pt(att(sp,"after"))+";text-align:"+({center:"center",right:"right",end:"right",both:"justify"}[jc]||"left")+";line-height:"+(ln&&ex?pt(ln):1.15*(ln?ln/240:1));
  R.forEach(function(r){ d.appendChild(texteDe(r,im)); });
  d.style.fontSize=d.firstChild?d.firstChild.style.fontSize:(+att(enfant(enfant(q,"rPr"),"sz"),"val")||20)/2+"pt";
  if(!d.textContent&&!d.querySelector("img")) d.textContent="\u200b";
  return d; }
 function tableau(t,im){
  var q=enfant(t,"tblPr"), B=enfant(q,"tblBorders"), M=enfant(q,"tblCellMar"), T=document.createElement("table"), cg=document.createElement("colgroup"), L=enfants(t,"tr");
  var bord=function(n){ var b=enfant(B,n), v=att(b,"val"); return !b||v==="nil"||v==="none"?"0":(+att(b,"sz")||4)/8+"pt solid #"+(/^[0-9a-f]{6}$/i.test(att(b,"color")||"")?att(b,"color"):"000"); };
  var marge=function(n,d){ var m=enfant(M,n); return pt(m?att(m,"w"):d); };
  T.style.width=pt(att(enfant(q,"tblW"),"w")); enfants(enfant(t,"tblGrid"),"gridCol").forEach(function(g){ var c=document.createElement("col"); c.style.width=pt(att(g,"w")); cg.appendChild(c); }); T.appendChild(cg);
  L.forEach(function(r,i){ var R=document.createElement("tr"), h=att(enfant(enfant(r,"trPr"),"trHeight"),"val"), C=enfants(r,"tc"); if(h) R.style.height=pt(h);
   C.forEach(function(c,j){ var D=document.createElement("td"), s=att(enfant(enfant(c,"tcPr"),"gridSpan"),"val"); if(s) D.colSpan=+s;
    D.style.cssText="padding:"+[marge("top",0),marge("right",108),marge("bottom",0),marge("left",108)].join(" ")+";border-top:"+bord(i?"insideH":"top")+";border-bottom:"+bord(i<L.length-1?"insideH":"bottom")+";border-left:"+bord(j?"insideV":"left")+";border-right:"+bord(j<C.length-1?"insideV":"right");
    blocs(c,im).forEach(function(b){ D.appendChild(b); }); R.appendChild(D); });
   T.appendChild(R); });
  return T; }
 function blocs(x,im){ return enfants(x).map(function(b){ return b.localName==="p"?paragraphe(b,im):b.localName==="tbl"?tableau(b,im):null; }).filter(Boolean); }
 async function word(u){
  var lire=await ouvrirZip(u), T=new TextDecoder(), xml=function(b){ return new DOMParser().parseFromString(T.decode(b),"application/xml"); };
  var corps=await lire("word/document.xml"); if(!corps) throw new Error("fichier illisible");
  var B=xml(corps).getElementsByTagNameNS("*","body")[0], rels=await lire("word/_rels/document.xml.rels"), im={};
  if(rels) for(var r of xml(rels).getElementsByTagNameNS("*","Relationship")) if(/\/image$/.test(r.getAttribute("Type"))){ var c=r.getAttribute("Target"), b=await lire("word/"+c);
   if(b) im[r.getAttribute("Id")]=await new Promise(function(ok,ko){ var f=new FileReader(); f.onload=function(){ ok(f.result); }; f.onerror=ko; f.readAsDataURL(new Blob([b],{type:/png$/i.test(c)?"image/png":"image/jpeg"})); }); }
  var S=enfant(B,"sectPr"), Z=enfant(S,"pgSz"), G=enfant(S,"pgMar"), px=function(tw){ return tw/15; };
  var L=px(att(Z,"w")||11906), H=px(att(Z,"h")||16838), mg=["top","right","bottom","left"].map(function(n){ return px(att(G,n)||1134); }), haut=H-mg[0]-mg[2]+2;
  /* mis en pages hors de l'écran, comme Word : ce qui ne tient plus passe à la feuille suivante, une ligne de tableau ne se coupe pas */
  var hote=document.createElement("div"), O=hote.attachShadow({mode:"open"}), P=[];
  hote.style.cssText="position:absolute;left:-9999px;top:0;width:"+L+"px;visibility:hidden";
  O.innerHTML="<style>*{box-sizing:border-box}.pg{width:"+L+"px;height:"+H+"px;padding:"+mg.map(function(m){ return m+"px"; }).join(" ")+";background:#fff;color:#000;white-space:pre-wrap;overflow-wrap:break-word;overflow:hidden;tab-size:35.4pt;-webkit-text-size-adjust:none;text-size-adjust:none}.co{display:flow-root}table{table-layout:fixed;border-collapse:collapse;border-spacing:0}td{vertical-align:top}</style>";
  document.body.appendChild(hote);
  try{
   var page=function(){ var g=document.createElement("div"), k=document.createElement("div"); g.className="pg"; k.className="co"; g.appendChild(k); O.appendChild(g); P.push(g); return k; }, k=page(), file=blocs(B,im);
   file.forEach(function(b){ b.querySelectorAll("img").forEach(function(i){ i.loading="eager"; }); });
   while(file.length){ var x=file.shift(); k.appendChild(x); if(k.offsetHeight<=haut) continue;
    if(x.tagName==="TABLE"&&x.rows.length>1){ var y=x.cloneNode(false); y.appendChild(x.querySelector("colgroup").cloneNode(true));
     while(x.rows.length>1&&k.offsetHeight>haut) y.insertBefore(x.rows[x.rows.length-1],y.rows[0]||null);
     if(k.offsetHeight>haut&&k.children.length>1){ while(y.rows.length) x.appendChild(y.rows[0]); x.remove(); file.unshift(x); } else file.unshift(y); k=page(); continue; }
    if(k.children.length>1){ x.remove(); file.unshift(x); k=page(); } }
  } finally{ hote.remove(); }
  var css=O.querySelector("style").textContent;
  return P.map(function(g){ var v=document.createElement("div"), o=v.attachShadow({mode:"open"}), s=document.createElement("style"); v.className="pfjPg"; v.style.aspectRatio=L+"/"+H; s.textContent=css+".pg{position:absolute;left:0;top:0;transform-origin:0 0}";
   o.appendChild(s); o.appendChild(g); var aj=function(){ var w=v.clientWidth; if(w) g.style.transform="scale("+w/L+")"; }; new ResizeObserver(aj).observe(v); return v; }); }

 /* ---------- le PDF joint (bons crématoriums, plan) ---------- */
 async function pdf(u){
  var J=await import(BASE+"pdfjs/pdf.min.mjs"); if(!J.GlobalWorkerOptions.workerSrc) J.GlobalWorkerOptions.workerSrc=BASE+"pdfjs/pdf.worker.min.mjs";
  var D=await J.getDocument({data:u.slice(),isEvalSupported:false}).promise, L=[];
  try{ for(var n=1;n<=Math.min(D.numPages,12);n++){ var g=await D.getPage(n), v=g.getViewport({scale:1}), c=document.createElement("canvas"); v=g.getViewport({scale:1500/v.width});
    c.className="pfjPg"; c.width=v.width; c.height=v.height; await g.render({canvasContext:c.getContext("2d"),viewport:v}).promise; L.push(c); } }
  finally{ D.destroy(); }
  return L; }

 async function dessin(a,url){
  var x=(String(a.Name).match(/\.(\w+)$/)||[])[1]||"", img=url||(/^(jpe?g|png|gif|webp)$/i.test(x)?"data:image/"+x.toLowerCase().replace("jpg","jpeg")+";base64,"+a.ContentBytes:"");
  if(img){ var i=new Image(); i.className="pfjPg"; i.alt=a.Name; i.src=img; return [i]; }
  if(/^docx$/i.test(x)) return word(octets(a.ContentBytes));
  if(/^pdf$/i.test(x)) return pdf(octets(a.ContentBytes));
  throw new Error("format"); }
 async function apercu(F,o){ style(); o=o||{};
  var D=document.createElement("div");
  for(var a of F){ var d=document.createElement("div"), z=document.createElement("div"), b=document.createElement("b"); d.className="pfjDoc"; b.textContent=a.Name; z.className="pfjZ"; d.appendChild(b); d.appendChild(z); D.appendChild(d);
   try{ (await dessin(a,o.images&&o.images[a.Name])).forEach(function(p){ z.appendChild(p); }); z.onclick=function(){ if(matchMedia("(max-width:600px)").matches) this.classList.toggle("gros"); }; }
   catch(e){ console.warn("aperçu",e); z.innerHTML='<div class="pfjW">Ce fichier ne s\'affiche pas ici, mais il est bien joint.<br><a>Ouvrir le fichier</a></div>'; var l=z.querySelector("a"); l.href=URL.createObjectURL(new Blob([octets(a.ContentBytes)])); l.download=a.Name; } }
  if(!F.length) D.innerHTML='<div class="pfjW">Aucune pièce jointe.</div>';
  return D; }

 /* ---------- les vraies cases de la page, prêtées à la fenêtre : la page garde ses calculs, ses contrôles et son brouillon ---------- */
 function emprunter(M,boite){
  var R=M.champs().filter(Boolean).map(function(e){ var r=document.createComment("pfj"), h=e.hidden; e.parentNode.insertBefore(r,e); e.hidden=false; boite.appendChild(e); return function(){ e.hidden=h; r.parentNode.replaceChild(e,r); }; });
  var I=[].map.call(boite.querySelectorAll("input:not([type=file]),textarea,select"),function(i){ return [i,/checkbox|radio/.test(i.type)?"checked":"value"]; }).map(function(x){ return x.concat(x[0][x[1]]); });
  var B=[].map.call(boite.querySelectorAll("button[aria-pressed]"),function(b){ return [b,b.getAttribute("aria-pressed")]; }), E=M.etat&&M.etat();
  return {rendre:function(){ R.forEach(function(f){ f(); }); if(M.fin) M.fin(); },
   annuler:function(){
    I.forEach(function(x){ if(x[0][x[1]]===x[2]) return; x[0][x[1]]=x[2]; ["input","change"].forEach(function(t){ x[0].dispatchEvent(new Event(t,{bubbles:true})); }); });
    ["true","false"].forEach(function(v){ B.forEach(function(x){ if(x[1]===v&&x[0].getAttribute("aria-pressed")!==v) x[0].click(); }); });
    if(M.remettre) M.remettre(E); }}; }

 function ouvrir(o){ style(); return new Promise(function(ok,ko){
  var D=document.createElement("dialog"), $=function(s){ return D.querySelector(s); }, pret=null, F=[], vue="mail", emp=null, tour=0, envoi=false, fini=false;
  var auto={sujet:o.sujet||"",texte:o.texte||""};
  D.className="pfj"; D.setAttribute("aria-labelledby","pfjT");
  D.innerHTML='<button type="button" class="pfjX no-pf" aria-label="Fermer">✕</button><div class="pfjC">'
   +'<div data-e="lire"><h2 class="pfjT" id="pfjT">Ce que '+esc(o.a)+' va recevoir</h2>'+(o.test?'<p class="pfjTest">🧪 Mode test : le mail part à '+esc(o.test)+'</p>':"")
   +'<div class="pfjS no-pf"><button type="button" data-v="mail">Le mail</button><button type="button" data-v="bon">Le bon joint</button></div>'
   +'<div data-p="mail"><p class="pfjA"><span>De :</span> '+esc(o.de)+'</p><p class="pfjA"><span>À :</span> '+esc(o.to)+'</p>'
   +'<label class="pfjL" for="pfjO">Objet</label><input class="pfjI" id="pfjO"><label class="pfjL" for="pfjB">Message</label><textarea class="pfjI" id="pfjB"></textarea><div class="pfjP no-pf"></div></div>'
   +'<div data-p="bon" hidden>'+(o.modifier?'<button type="button" class="pfjM no-pf">✏️ Modifier le bon</button>':"")+'<div class="pfjD"></div></div>'
   +'<div class="pfjR" hidden></div><p class="pfjE" role="alert"></p><button type="button" class="pfjG" data-a="go">Envoyer à '+esc(o.a)+'</button></div>'
   +'<div data-e="modif" hidden><h2 class="pfjT">Modifier le bon</h2><div class="pfjF"></div><p class="pfjE" role="alert"></p><button type="button" class="pfjG" data-a="voir">Voir le bon</button><button type="button" class="pfjN no-pf" data-a="non">Annuler les changements</button></div></div>';
  var err=function(t){ D.querySelectorAll(".pfjE").forEach(function(e){ e.textContent=t||""; }); }, haut=function(){ D.scrollTop=0; };
  var montrer=function(v){ vue=v; D.querySelectorAll("[data-v]").forEach(function(b){ b.setAttribute("aria-pressed",String(b.dataset.v===v)); }); D.querySelectorAll("[data-p]").forEach(function(p){ p.hidden=p.dataset.p!==v; }); haut(); };
  /* les pièces jointes se refont, puis on dessine exactement celles-là : ce qu'on voit est ce qui part */
  function refaire(){ var t=++tour, V=o.rappel?o.rappel():[], r=$(".pfjR"); r.hidden=!V.length; r.innerHTML="<b>À vérifier avant d'envoyer</b><ul>"+V.map(function(x){ return "<li>"+esc(x)+"</li>"; }).join("")+"</ul>"; $(".pfjD").innerHTML='<div class="pfjW">⏳ Le bon arrive…</div>';
   pret=Promise.resolve().then(o.fichiers).then(function(f){ if(t===tour){ F=f; $(".pfjP").innerHTML=f.map(function(a){ return '<button type="button" data-v="bon">📎 '+esc(a.Name)+'</button>'; }).join(""); } return f; });
   pret.then(function(f){ return apercu(f); }).then(function(e){ if(t===tour) $(".pfjD").replaceChildren(e); }).catch(function(x){ console.warn("bon joint",x); if(t===tour) $(".pfjD").innerHTML='<div class="pfjW">⚠️ Le bon n\'a pas pu être préparé. Fermez, puis recommencez.</div>'; }); }
  function modifier(){ err(""); $("[data-e=lire]").hidden=true; $("[data-e=modif]").hidden=false; emp=emprunter(o.modifier,$(".pfjF")); haut(); }
  function revenir(garde){
   if(garde){ var m=o.manque&&o.manque(); if(m){ err("Il manque : "+m+"."); return; } } else emp.annuler();
   emp.rendre(); emp=null; err(""); $("[data-e=modif]").hidden=true; $("[data-e=lire]").hidden=false; montrer("bon");
   if(!garde) return;
   if(o.relire){ var n=o.relire(), s=$("#pfjO"), b=$("#pfjB"), main=false;
    if(s.value===auto.sujet) s.value=n.sujet; else main=main||n.sujet!==auto.sujet;
    if(b.value===auto.texte) b.value=n.texte; else main=main||n.texte!==auto.texte;
    auto=n; if(main) err("Le bon a changé. Relisez le mail : vous l'aviez retouché à la main."); }
   refaire(); }
  function fermer(){ if(emp){ emp.annuler(); emp.rendre(); emp=null; } fini=true; D.close(); D.remove(); }
  function annuler(){ if(envoi) return; if(emp) return revenir(false); fermer(); ko(new Error("annulé")); }
  async function envoyer(){ if(envoi) return; envoi=true; var b=$("[data-a=go]"), lib=b.textContent; b.disabled=true; b.textContent=o.envoyer?"⏳ Envoi en cours…":lib; err("");
   try{ await pret; var q={subject:$("#pfjO").value,text:$("#pfjB").value,attachments:F}; if(o.envoyer) await o.envoyer(q); fermer(); ok(q); }
   catch(x){ console.warn("bon joint",x); envoi=false; b.disabled=false; b.textContent=lib; err(x&&x.dire||"Rien n'est parti. Recommencez dans un instant."); } }
  D.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b||!D.contains(b)) return;
   if(b.classList.contains("pfjX")) annuler(); else if(b.dataset.v&&!emp) montrer(b.dataset.v); else if(b.classList.contains("pfjM")) modifier();
   else if(b.dataset.a==="go") envoyer(); else if(b.dataset.a==="voir") revenir(true); else if(b.dataset.a==="non") revenir(false); });
  D.addEventListener("cancel",function(e){ if(e.target!==D) return; e.preventDefault(); annuler(); });
  D.addEventListener("close",function(e){ if(e.target===D&&!fini){ if(envoi) D.showModal(); else { fermer(); ko(new Error("annulé")); } } });   /* deux fois « retour » sur Android ferme sans demander */
  /* la fenêtre vit dans le formulaire de la page : ce qui est tapé dans les cases prêtées remonte comme d'habitude */
  (o.modifier&&o.modifier.dans||document.body).appendChild(D);
  $("#pfjO").value=auto.sujet; $("#pfjB").value=auto.texte;
  ["input","change"].forEach(function(t){ D.addEventListener(t,function(e){ if(!emp) e.stopPropagation(); }); });
  D.tabIndex=-1; D.showModal(); D.focus(); montrer("mail"); refaire(); }); }

 window.PFJOINT={ouvrir:ouvrir,apercu:apercu};
})();
