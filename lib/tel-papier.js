/* 29/12/2026 (l'agence : « un système plus lisible sur les feuilles, avec les tirets, mais que ça sorte juste sur les feuilles, pour copier-coller facilement les numéros ») :
   un téléphone français à dix chiffres s'imprime 06-12-34-56-78 ; à l'écran et dans les données, il reste comme il a été tapé.
   Tout le reste (numéro étranger, incomplet, date, nom) sort tel quel.
   PFTELP.papier(texte) → le texte avec les tirets (Word, PDF) · PFTELP.html(texte) → HTML déjà protégé : les tirets n'apparaissent qu'à l'impression (.tp) et ne se copient pas. */
(function(){ if(typeof window==="undefined"||window.PFTELP) return;
 /* collé (0612345678), ou par deux avec toujours le même séparateur ; jamais après un indicatif (+49, 0049) */
 var N="0[1-9]\\d{8}(?!\\d)|0[1-9](?:([ .\\u00A0-])\\d\\d)(?:\\1\\d\\d){3}(?!\\d|[ .\\u00A0-]\\d{1,3}(?![\\d ]*\\d))", RE=new RegExp("(^|[^\\d+])("+N.replace(/\\1/g,"\\3")+")","g");
 function part(t,f,g){ t=String(t==null?"":t); var o="",i=0,m; RE.lastIndex=0;
  while((m=RE.exec(t))){ var d=m.index+m[1].length; if(/(?:\+|(?:^|\D)00)\d{1,3}[\s.\-()]*(?:\(0\)\s*)?$/.test(t.slice(0,d))) continue; o+=g(t.slice(i,d))+f(m[2],m[3]||""); i=d+m[2].length; }
  return o+g(t.slice(i)); }
 function deux(n){ return n.replace(/\D/g,"").match(/\d\d/g); }
 var esc=function(s){ return s.replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 window.PFTELP={ papier:function(t){ return part(t,function(n){ return deux(n).join("-"); },function(x){ return x; }); },
  html:function(t){ return part(t,function(n,s){ return deux(n).join('<i class="tp">'+(s?"<i>"+s+"</i>":"")+"</i>"); },esc); } };
})();
