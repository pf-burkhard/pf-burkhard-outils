/* 23/12/2026 (l'agence : « on n'a même plus besoin de les scanner ») : le bon de commande joint au mail du fournisseur.
   Fabriqué dans la page, sans aucun service extérieur : un vrai PDF A4, noir et blanc, sans aplat. L'aperçu (SVG) est dessiné
   avec exactement les mêmes traits et les mêmes mots que le PDF : ce qu'on relit est ce qui part.
     PFBON.dessiner({fournisseur, client (notre numéro chez lui), le (date d'envoi), noms:[{n, corr, c:[[lignes],[lignes],[lignes]]}], stock:[[article, référence, quantité]], reprise:[articles], remarque, total}) → pages
     PFBON.pdf(pages) → base64 · PFBON.apercu(pages) → HTML */
(function(){ if(window.PFBON) return;
 var W=595.28, H=841.89, M=42, B=H-46;
 /* largeurs des lettres Helvetica et Helvetica gras (de l'espace au ~) : le texte passe à la ligne au bon endroit partout */
 var LN="278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number);
 var LG="278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584".split(" ").map(Number);
 var WIN={"€":128,"‚":130,"„":132,"…":133,"Œ":140,"‘":145,"’":146,"“":147,"”":148,"•":149,"–":150,"—":151,"œ":156,"Ÿ":159};
 function net(s){ return Array.from(String(s==null?"":s).normalize("NFC").replace(/\s+/g," ")).map(function(c){ var n=c.charCodeAt(0); return c.length===1&&(n>=32&&n<127||n>=161&&n<256||WIN[c])?c:c.normalize("NFD")[0].charCodeAt(0)<127?c.normalize("NFD")[0]:"?"; }).join(""); }
 function large(s,t,g){ var T=g?LG:LN, n=0; Array.from(s).forEach(function(c){ var k=c.normalize("NFD").charCodeAt(0)-32; n+=T[k]||(/[Œ—…]/.test(c)?1000:c==="œ"?944:556); }); return n*t/1000; }
 function couper(s,t,g,w){ var R=[], l=""; net(s).split(" ").forEach(function(m){ while(large(m,t,g)>w&&m.length>1){ var i=m.length-1; while(i>1&&large(m.slice(0,i),t,g)>w) i--; if(l){ R.push(l); l=""; } R.push(m.slice(0,i)); m=m.slice(i); }
     var e=l?l+" "+m:m; if(large(e,t,g)<=w) l=e; else { R.push(l); l=m; } }); if(l) R.push(l); return R.length?R:[""]; }

 function dessiner(D){ var P=[], y=0, o;
   function page(){ o=[]; P.push(o); y=M; }
   function mot(x,yy,s,t,g){ o.push({x:x,y:yy,s:net(s),t:t,g:g?1:0}); }
   function droite(s,yy,t,g){ s=net(s); mot(W-M-large(s,t,g),yy,s,t,g); }
   function trait(x1,y1,x2,y2,e){ o.push({l:[x1,y1,x2,y2],e:e||.7}); }
   function entete(){ mot(M,y+16,"Pompes Funèbres BURKHARD",17,1); droite("Commande "+D.fournisseur,y+15,14,1);
     if(D.client) mot(M,y+34,"N° client : "+D.client,12,1); droite("Envoyée le "+D.le,y+34,12); y+=44; trait(M,y+4,W-M,y+4,1.4); y+=26; }
   /* un tableau : T titres, L largeurs, R lignes de cases ; une case = liste de [texte, petit] */
   function tableau(titre,T,L,R){ var X=[M], k; for(k=0;k<L.length;k++) X.push(X[k]+L[k]*(W-2*M));
     function tete(suite){ mot(M,y+12,titre+(suite?" (suite)":""),13,1); y+=20; var h=20; T.forEach(function(t,i){ mot(X[i]+6,y+14,t,10,1); }); cadre(h); y+=h; }
     function cadre(h){ trait(X[0],y,X[L.length],y); trait(X[0],y+h,X[L.length],y+h); X.forEach(function(x){ trait(x,y,x,y+h); }); }
     if(y+90>B){ page(); entete(); } tete();
     R.forEach(function(r){ var C=r.map(function(c,i){ var Z=[]; c.forEach(function(e){ couper(e[0],e[1]?9:11.5,0,X[i+1]-X[i]-12).forEach(function(s){ Z.push([s,e[1]]); }); }); return Z; });
       var h=10+Math.max.apply(null,C.map(function(Z){ return Z.reduce(function(a,z){ return a+(z[1]?11.5:14.5); },0); }).concat(14.5));
       if(y+h>B){ page(); entete(); tete(1); }
       C.forEach(function(Z,i){ var yy=y+4; Z.forEach(function(z){ yy+=z[1]?11.5:14.5; mot(X[i]+6,yy-2,z[0],z[1]?9:11.5); }); }); cadre(h); y+=h; }); y+=24; }
   page(); entete();
   if(D.noms.length) tableau("Pour les défunts",["Défunt","Cercueil","Capiton","Emblème"],[.27,.28,.23,.22],D.noms.map(function(n){ return [[[n.n]].concat(n.corr?[["Correction",1]]:[])].concat(n.c); }));
   if(D.stock.length) tableau("Pour le stock",["Article","Référence","Quantité"],[.6,.25,.15],D.stock.map(function(l){ return l.map(function(x){ return [[String(x)]]; }); }));
   if(D.reprise&&D.reprise.length) tableau("À reprendre (abîmé)",["Article"],[1],D.reprise.map(function(x){ return [[[x]]]; }));
   if(D.remarque) tableau("Remarque",["À lire"],[1],[[[[D.remarque]]]]);
   if(y+20>B){ page(); entete(); } mot(M,y+4,"Total : "+D.total+" article"+(D.total>1?"s":""),13,1);
   if(P.length>1) P.forEach(function(p,i){ o=p; droite((i+1)+" / "+P.length,H-26,9); });
   return P; }

 function oct(s){ return Array.from(s).map(function(c){ var n=WIN[c]||c.charCodeAt(0); return n>126||c==="("||c===")"||c==="\\"?"\\"+("00"+n.toString(8)).slice(-3):c; }).join(""); }
 function n2(x){ return (Math.round(x*100)/100).toString(); }
 function pdf(P){ var O=[], K=P.map(function(p,i){ return (5+2*i)+" 0 R"; });
   O.push("<</Type/Catalog/Pages 2 0 R>>","<</Type/Pages/Kids["+K.join(" ")+"]/Count "+P.length+">>","<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>","<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>");
   P.forEach(function(p,i){ var c=p.map(function(e){ return e.l?n2(e.e)+" w "+n2(e.l[0])+" "+n2(H-e.l[1])+" m "+n2(e.l[2])+" "+n2(H-e.l[3])+" l S":"BT /F"+(e.g?2:1)+" "+e.t+" Tf "+n2(e.x)+" "+n2(H-e.y)+" Td ("+oct(e.s)+") Tj ET"; }).join("\n");
     O.push("<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+W+" "+H+"]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents "+(6+2*i)+" 0 R>>","<</Length "+c.length+">>\nstream\n"+c+"\nendstream"); });
   var s="%PDF-1.4\n", pos=[]; O.forEach(function(x,i){ pos.push(s.length); s+=(i+1)+" 0 obj\n"+x+"\nendobj\n"; });
   var d=s.length; s+="xref\n0 "+(O.length+1)+"\n0000000000 65535 f \n"+pos.map(function(x){ return ("000000000"+x).slice(-10)+" 00000 n \n"; }).join("")+"trailer\n<</Size "+(O.length+1)+"/Root 1 0 R>>\nstartxref\n"+d+"\n%%EOF"; return btoa(s); }

 function ec(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
 function apercu(P){ return P.map(function(p,i){ return '<svg class="feuille" viewBox="0 0 '+W+" "+H+'" role="img" aria-label="Bon de commande, page '+(i+1)+'"><rect width="'+W+'" height="'+H+'" fill="#fff"/>'+p.map(function(e){ return e.l?'<path d="M'+e.l[0]+" "+e.l[1]+"L"+e.l[2]+" "+e.l[3]+'" stroke="#000" stroke-width="'+e.e+'"/>':'<text x="'+n2(e.x)+'" y="'+n2(e.y)+'" font-size="'+e.t+'"'+(e.g?' font-weight="700"':"")+' textLength="'+n2(large(e.s,e.t,e.g))+'" lengthAdjust="spacingAndGlyphs">'+ec(e.s)+"</text>"; }).join("")+"</svg>"; }).join(""); }
 window.PFBON={dessiner:dessiner,pdf:pdf,apercu:apercu};
})();
