/* 29/12/2026 (l'agence : « un système plus lisible sur les feuilles, avec les tirets, mais que ça sorte juste sur les feuilles, pour copier-coller facilement les numéros ») :
   un téléphone français à dix chiffres s'imprime 06-12-34-56-78 ; à l'écran et dans les données, il reste comme il a été tapé.
   Tout le reste (numéro étranger, incomplet, date, nom) sort tel quel.
   29/12/2026 (fiche au tableau de Behren) : deux numéros collés (« 06…-06… », vingt chiffres d'affilée, ou séparés d'une espace) ressortent séparés par « / » :
   on ne sait plus lire où l'un finit. PFTELP.lignes(texte) → un morceau par numéro, pour les cases qui en mettent un par ligne.
   PFTELP.papier(texte) → le texte avec les tirets (Word, PDF) · PFTELP.html(texte) → HTML déjà protégé : les tirets n'apparaissent qu'à l'impression (.tp) et ne se copient pas. */
(function(){ if(typeof window==="undefined"||window.PFTELP) return;
 /* collé (0612345678), ou par deux avec toujours le même séparateur ; jamais après un indicatif (+49, 0049) */
 var N="0[1-9]\\d{8}(?!\\d)|0[1-9](?:([ .\\u00A0-])\\d\\d)(?:\\1\\d\\d){3}(?!\\d|[ .\\u00A0-]\\d{1,3}(?![\\d ]*\\d))", RE=new RegExp("(^|[^\\d+])("+N.replace(/\\1/g,"\\3")+")","g");
 function part(t,f,g){ t=separe(t); var o="",i=0,m; RE.lastIndex=0;
  while((m=RE.exec(t))){ var d=m.index+m[1].length; if(/(?:\+|(?:^|\D)00)\d{1,3}[\s.\-()]*(?:\(0\)\s*)?$/.test(t.slice(0,d))) continue; o+=g(t.slice(i,d))+f(m[2],m[3]||""); i=d+m[2].length; }
  return o+g(t.slice(i)); }
 /* deux numéros français complets (dix chiffres), avec entre eux rien, une espace, un point ou un tiret : « / » les sépare. Rien d'autre n'est touché (numéro étranger, suite plus longue). */
 var P="0[1-9](?:[ .\\u00A0-]?\\d\\d){4}", COL=new RegExp("(^|[^\\d+])("+P+"(?:[ .\\u00A0-]*"+P+")+)(?!\\d|[ .\\u00A0-]\\d)","g");
 function separe(t){ return String(t==null?"":t).replace(COL,function(m,a,b,i,tout){ if(/(?:\+|(?:^|\D)00)\d{1,3}[\s.\-()]*(?:\(0\)\s*)?$/.test(tout.slice(0,i+a.length))) return m;
  return a+b.match(new RegExp(P,"g")).join(" / "); }); }
 /* un numéro par ligne ; « (fille) » reste avec son numéro, « / Sacha 06… » part avec le sien. Un seul numéro : un seul morceau, tel quel */
 function lignes(t){ t=separe(t); var L=[],d=0,fin=-1,m; RE.lastIndex=0;
  while((m=RE.exec(t))){ var a=m.index+m[1].length; if(fin>=0){ var e=t.slice(fin,a), k=e.search(/[\/,;\n]|\s(?:ou|et)\s/), c=k>=0?k:/^\s*\([^)]*\)/.test(e)?e.indexOf(")")+1:-1;
     if(c>=0){ L.push(t.slice(d,fin+c)); d=fin+c; } } fin=a+m[2].length; RE.lastIndex=fin; }
  L.push(t.slice(d)); return L.map(function(x){ return x.replace(/^(?:[\s\/,;]|(?:ou|et)\s)+|[\s\/,;]+$/g,""); }).filter(Boolean); }
 function deux(n){ return n.replace(/\D/g,"").match(/\d\d/g); }
 var esc=function(s){ return s.replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
 window.PFTELP={ lignes:lignes, papier:function(t){ return part(t,function(n){ return deux(n).join("-"); },function(x){ return x; }); },
  html:function(t){ return part(t,function(n,s){ return deux(n).join('<i class="tp">'+(s?"<i>"+s+"</i>":"")+"</i>"); },esc); } };
})();
