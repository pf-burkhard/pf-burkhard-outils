/* 29/12/2026 (l'agence, photos à l'appui : la feuille de la semaine « est compliquée à lire », « juste écrit comme sur le premier : le nom, et en quoi ça consiste »,
   « qu'on puisse l'imprimer et l'envoyer en 2 clics ») : LA FEUILLE DE LA SEMAINE, pareille que l'écran du Planning.
   Une seule feuille (PDF, A4 couché) : c'est elle qui s'imprime, qui se voit avant l'envoi et qui part. Couleurs gardées, sans aplat. Aucun nom dans une adresse.
   PFSEMAINE.lieu(lieu, type)  → {lieu, ville} : « église X · commune », « chambre funéraire de X », « … (COMMUNE) », « commune » seule : écrits pareil. AFFICHAGE seulement,
                                 la donnée du dossier ne change pas.
   PFSEMAINE.pdf(S)            → les octets du PDF. S = {titre, maj, jours:[{nom, note, L:[{c, type, h, matin, nom, lieu, ville, sous:[], qui:[], fait, conf}]}]}
   PFSEMAINE.imprimer(S)       → l'onglet d'impression de l'appli (lib/imprimer.js), à appeler dans le clic
   PFSEMAINE.envoyer(S, o)     → la fenêtre : à qui, la feuille, « Envoyer ». o = {boite, test, demo, jeton:(droits)=>jeton, dit:(texte,erreur)} */
(function(){
 "use strict";
 if(window.PFSEMAINE) return;
 var ROOT=(document.currentScript&&document.currentScript.src||location.href).replace(/lib\/[^/]*$/,"");
 var S=function(x){ return String(x==null?"":x).trim(); }, esc=function(s){ return S(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };

 /* ---------- le lieu, toujours écrit pareil : le lieu, puis la commune ---------- */
 var AUTRES=["Sarrebruck","Metz","Strasbourg","Thionville","Nancy","Hayange","Yutz","Woippy","Rohrbach-lès-Bitche","Bitche","Sarralbe","Sarre-Union","Sarrebourg","Faulquemont","Boulay-Moselle","Epinal","Mulhouse"];
 function cle(t){ return S(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim(); }
 function commune(v){ var k=cle(v); if(!k) return ""; var a=AUTRES.find(function(c){ return cle(c)===k; }); if(a) return a;
  if(!window.PFCIM) return ""; var c=PFCIM.commune(v); return PFCIM.liste.indexOf(c)>=0?c:""; }
 var PETITS=/^(de|du|des|la|le|les|et|en|sur|sous|aux?|d|l)$/;
 function calme(t){ return t.replace(/[A-ZÀ-ÖØ-ÞŒ]{3,}/g,function(m){ return /^(SOS|EHPAD|CHU|CHR|PFG|USLD)$/.test(m)?m:m[0]+m.slice(1).toLowerCase(); }); }
 function propre(t){ t=calme(S(t).replace(/\s*\((?:ex|anc)[^)]*\)/i,"").replace(/\s+/g," ").replace(/[\s·,–-]+$/,"")); return t?t[0].toUpperCase()+t.slice(1):""; }
 function lieu(brut,type){ var t=window.PFNOM&&PFNOM.lieu?S(PFNOM.lieu(brut)):S(brut), v="", m;
  if(!t) return {lieu:"",ville:""};
  if(commune(t)) return {lieu:"",ville:commune(t)};
  if((m=/^(.*\S)\s*\(([^()]+)\)$/.exec(t))&&commune(m[2])) return {lieu:propre(m[1]),ville:commune(m[2])};
  if((m=/^([\s\S]*\S)\s*(?:·|,|–| - )\s*([^·,\n]+)$/.exec(t))){ v=commune(m[2]); if(v||/·/.test(t)) return {lieu:propre(m[1]),ville:v||propre(m[2])}; }
  /* « Chambre funéraire de Behren » : la commune est au bout ; un nom de rue n'en est pas une */
  var M=t.split(" "); for(var i=1;i<M.length;i++){ if(!/^(de|d['’].+|à)$/i.test(M[i-1])&&!/^d['’]/i.test(M[i])) continue;
   var fin=M.slice(i).join(" ").replace(/^d['’]/i,""); v=commune(fin); if(!v) continue; var deb=M.slice(0,/^(de|à)$/i.test(M[i-1])?i-1:i).join(" ");
   if(deb&&!/\b(rue|avenue|route|place|boulevard|chemin|impasse|faubourg)$/i.test(deb)) return {lieu:propre(deb),ville:v}; }
  return {lieu:propre(t),ville:""}; }

 /* ---------- le PDF, écrit à la main : textes nets, une dizaine de Ko ---------- */
 var LN="7q7q9vfgfgopij5b9999atg87q997q7qfgfgfgfgfgfgfgfgfgfg7q7qg8g8g8fgs7ijijk2k2ijgzlmk27qdwijfgn5k2lmijlmk2ijgzk2ijq8ijijgz7q7q7qd1fg99fgfgdwfgfg7qfgfg6666dw66n5fgfgfgfg99dw7qfgdwk2dwdwdw9a789ag89qfg9q66fg99rsfgfg99rsij99rs9qgz9q9q666699999qfgrs99rsdw99q89qdwij7q99fgfgfgfg78fg99khaafgg899kh99b4g8999999fgex7q9999a5fgn6n6n6gzijijijijijijrsk2ijijijij7q7q7q7qk2k2lmlmlmlmlmg8lmk2k2k2k2ijijgzfgfgfgfgfgfgopdwfgfgfgfg7q7q7q7qfgfgfgfgfgfgfgg8gzfgfgfgfgdwfgdw", LB="7q99d6fgfgopk26m9999atg87q997q7qfgfgfgfgfgfgfgfgfgfg9999g8g8g8gzr3k2k2k2k2ijgzlmk27qfgk2gzn5k2lmijlmk2ijgzk2ijq8ijijgz997q99g8fg99fggzfggzfg99gzgz7q7qfg7qopgzgzgzgzatfg99gzfglmfgfgdwat7satg89qfg9q7qfgdwrsfgfg99rsij99rs9qgz9q9q7q7qdwdw9qfgrs99rsfg99q89qdwij7q99fgfgfgfg7sfg99khaafgg899kh99b4g8999999gzfg7q9999a5fgn6n6n6gzk2k2k2k2k2k2rsk2ijijijij7q7q7q7qk2k2lmlmlmlmlmg8lmk2k2k2k2ijijgzfgfgfgfgfgfgopfgfgfgfgfg7q7q7q7qgzgzgzgzgzgzgzg8gzgzgzgzgzfggzfg";
 var LAR=[LN,LB].map(function(s){ var a=[]; for(var i=0;i<s.length;i+=2) a.push(parseInt(s.substr(i,2),36)); return a; });
 var CP={0x20ac:128,0x201a:130,0x0192:131,0x201e:132,0x2026:133,0x0160:138,0x2039:139,0x0152:140,0x017d:142,0x2018:145,0x2019:146,0x201c:147,0x201d:148,0x2022:149,0x2013:150,0x2014:151,0x0161:154,0x203a:155,0x0153:156,0x017e:158,0x0178:159,0x202f:32,0xa0:32,0x0142:108,0x0141:76,0x0131:105,0x0111:100,0x0110:68};
 function codes(t){ var R=[], n; for(var c of S(t)){ n=c.codePointAt(0); if(CP[n]) R.push(CP[n]); else if((n>=32&&n<127)||(n>160&&n<256)) R.push(n); else { n=c.normalize("NFD").codePointAt(0); if(n>=32&&n<127) R.push(n); } } return R; }
 function large(t,g,k){ return codes(t).reduce(function(a,c){ return a+(LAR[g?1:0][c-32]||500); },0)*k/1000; }
 function couper(t,g,k,l){ var R=[], x=""; S(t).split(/\s+/).forEach(function(m){ if(!m) return;
   if(x&&large(x+" "+m,g,k)<=l){ x+=" "+m; return; } if(x) R.push(x); x=m;
   while(large(x,g,k)>l&&x.length>2){ var i=x.length-1, tr=-1; while(i>1&&large(x.slice(0,i),g,k)>l) i--; tr=x.lastIndexOf("-",i-1); if(tr>1) i=tr+1; R.push(x.slice(0,i)); x=x.slice(i); } }); if(x) R.push(x); return R; }
 var IC={cercueil:"9 3 m 15 3 l 18.5 8.5 l 15.6 21 l 8.4 21 l 5.5 8.5 l h 12 7 m 12 14 l 9.8 9.5 m 14.2 9.5 l",eglise:"12 2.5 m 12 7.5 l 10 4.6 m 14 4.6 l 7 20.5 m 7 12.2 l 12 8 l 17 12.2 l 17 20.5 l 3 20.5 m 3 14.9 l 7 13 l 21 20.5 m 21 14.9 l 17 13 l 3 20.5 m 21 20.5 l 10.2 20.5 m 10.2 17.3 l 10.2 16.31 11.01 15.5 12 15.5 c 12.99 15.5 13.8 16.31 13.8 17.3 c 13.8 20.5 l",tombe:"6 19 m 6 9.5 l 6 6.19 8.69 3.5 12 3.5 c 15.31 3.5 18 6.19 18 9.5 c 18 19 l 3.5 20.5 m 20.5 20.5 l 12 8 m 12 14 l 9.8 10 m 14.2 10 l",flamme:"12 3 m 12.6 6.4 17.8 8.6 17.8 14 c 17.8 17.2 15.2 19.8 12 19.8 c 8.8 19.8 6.2 17.2 6.2 14 c 6.2 11.8 7.2 10.3 8.4 9 c 8.7 10.5 9.4 11.3 10.3 11.7 c 10 8.6 10.6 5.2 12 3 c h",urne:"9 3.5 m 15 3.5 l 10 3.5 m 10 5.7 l 14 3.5 m 14 5.7 l 8 8.2 m 8 6.82 9.12 5.7 10.5 5.7 c 13.5 5.7 l 14.88 5.7 16 6.82 16 8.2 c 7.2 8.2 m 16.8 8.2 l 18.4 12.2 17.4 15.8 14.5 18.5 c 9.5 18.5 l 6.6 15.8 5.6 12.2 7.2 8.2 c h 8.8 20.7 m 15.2 20.7 l",vehicule:"3 16.8 m 3 7.6 l 3 6.66 3.76 5.9 4.7 5.9 c 13.9 5.9 l 13.9 16.8 l 13.9 9.2 m 17.5 9.2 l 21 13.1 l 21 16.8 l 19.4 16.8 l 9.4 16.8 m 14.6 16.8 l 3 16.8 m 4.8 16.8 l 5 17.2 m 5 16.04 5.94 15.1 7.1 15.1 c 8.26 15.1 9.2 16.04 9.2 17.2 c 9.2 18.36 8.26 19.3 7.1 19.3 c 5.94 19.3 5 18.36 5 17.2 c h 14.9 17.2 m 14.9 16.04 15.84 15.1 17 15.1 c 18.16 15.1 19.1 16.04 19.1 17.2 c 19.1 18.36 18.16 19.3 17 19.3 c 15.84 19.3 14.9 18.36 14.9 17.2 c h"};
 var TEINTE={me:"6D28D9",ce:"8A5A00",sb:"0369A1",sa:"B03A0B",ur:"046B4C","in":"3730A3","":"3A3A3C"}, DESSIN={me:"cercueil",ce:"eglise",sb:"vehicule",sa:"flamme",ur:"urne","in":"tombe"};
 function coul(h){ return [0,2,4].map(function(i){ return (parseInt(h.substr(i,2),16)/255).toFixed(3); }).join(" "); }
 function clair(h,p){ return [0,2,4].map(function(i){ var v=parseInt(h.substr(i,2),16)/255; return (v+(1-v)*p).toFixed(3); }).join(" "); }
 var PL=842, PH=595, MG=20;
 /* une case : ses lignes, puis sa hauteur ; k = l'échelle qui fait tenir la semaine sur une feuille */
 function preparer(x,l,k){ var P=7*k, ic=27*k, ut=l-2*P-3, T=[], y=P;
  var tete=couper(x.type,1,9.4*k,ut-ic-6*k), h=x.h||"Heure ?";
  T.push({t:h,g:1,s:15*k,x:ic+6*k,y:y+12.5*k,c:"K"}); tete.forEach(function(t,i){ T.push({t:t,g:1,s:9.4*k,x:ic+6*k,y:y+(24+i*10.6)*k,c:"K"}); });
  y+=Math.max(ic,(27+(tete.length-1)*10.6)*k)+4*k;
  var ligne=function(txt,g,s,c,ap){ couper(txt,g,s*k,ut).forEach(function(t){ y+=s*1.19*k; T.push({t:t,g:g,s:s*k,x:0,y:y-s*.24*k,c:c}); }); y+=(ap||0)*k; };
  ligne(x.nom,1,13,"111111",1); if(x.lieu) ligne(x.lieu,0,10.4,"333333"); if(x.ville) ligne(x.ville,1,10.8,"111111",1);
  (x.sous||[]).forEach(function(t){ ligne(t,0,10,"333333"); }); if(x.conf) ligne("À confirmer",1,10,"8F3A08"); if((x.qui||[]).length) ligne(x.qui.join(", "),1,10,"14612C");
  return {x:x,T:T,h:y+P-1*k,P:P,ic:ic}; }
 function rond(x,y,l,h,r){ var q=r*.4477; return [x+r,y,"m",x+l-r,y,"l",x+l-q,y,x+l,y+q,x+l,y+r,"c",x+l,y+h-r,"l",x+l,y+h-q,x+l-q,y+h,x+l-r,y+h,"c",x+r,y+h,"l",x+q,y+h,x,y+h-q,x,y+h-r,"c",x,y+r,"l",x,y+q,x+q,y,x+r,y,"c h"].map(function(v){ return typeof v==="number"?v.toFixed(2):v; }).join(" "); }
 function page(F,J,mini){ var O=[], n=function(v){ return v.toFixed(2); }, utile=PL-2*MG;
  var texte=function(t,x,y,s,g,c){ O.push("BT /F"+(g?2:1)+" "+n(s)+" Tf "+coul(c)+" rg "+n(x)+" "+n(PH-y)+" Td ("+codes(t).map(function(v){ return v===40||v===41||v===92?"\\"+String.fromCharCode(v):v<127?String.fromCharCode(v):"\\"+v.toString(8).padStart(3,"0"); }).join("")+") Tj ET"); };
  var trait=function(a,b,c,d,e,q){ O.push(q+" RG "+n(e)+" w "+n(a)+" "+n(PH-b)+" m "+n(c)+" "+n(PH-d)+" l S"); };
  /* l'en-tête : une ligne */
  texte("Planning",MG,MG+17,21,1,"111111"); texte(F.titre,MG+large("Planning",1,21)+10,MG+17,14,0,"333333");
  var m="Pompes Funèbres BURKHARD"; texte(m,PL-MG-large(m,1,12),MG+11,12,1,"111111"); if(F.maj) texte(F.maj,PL-MG-large(F.maj,0,9.5),MG+22,9.5,0,"555555");
  var poids=J.map(function(j){ return j.L.length?1:j.note?.55:.72; }), tot=poids.reduce(function(a,b){ return a+b; },0), W=poids.map(function(p){ return utile*p/tot; }), y0=MG+32, yT=y0+(J.some(function(j){ return j.note; })?33:24), bas=PH-MG;
  var matins=J.map(function(j){ return j.L.filter(function(x){ return x.matin; }); }), soirs=J.map(function(j){ return j.L.filter(function(x){ return !x.matin; }); });
  var E=6, k=1.45, A, B, hA, hB, som=function(C,e){ return C.reduce(function(a,c){ return a+c.h+e; },0); };
  for(;;k-=.03){ A=matins.map(function(L,i){ return L.map(function(x){ return preparer(x,W[i]-10,k); }); }); B=soirs.map(function(L,i){ return L.map(function(x){ return preparer(x,W[i]-10,k); }); });
   hA=Math.max.apply(null,A.map(function(C){ return som(C,E*k); }).concat(0)); hB=Math.max.apply(null,B.map(function(C){ return som(C,E*k); }).concat(0));
   if(k<=.25||yT+16+hA+(hA&&hB?18:0)+hB<=bas) break; }
  if(k<mini) return null;
  var yA=yT+16, yM=yA+hA+4, yB=hA?yM+16:yA;
  /* les jours */
  var x=MG; J.forEach(function(j,i){ if(i) trait(x,y0,x,bas,.6,"0.82 0.82 0.84"); texte(j.nom,x+5,y0+14,Math.min(15,15*(W[i]-10)/Math.max(1,large(j.nom,1,15))),1,"111111"); if(j.note) couper(j.note,0,9.5,W[i]-8).slice(0,1).forEach(function(t){ texte(t,x+5,y0+26,9.5,0,"555555"); });
   var poser=function(C,y){ C.forEach(function(c){ var q=c.x, K=TEINTE[q.c]||TEINTE[""], X=x+5, L=W[i]-10;
     O.push(clair(K,.45)+" RG .9 w "+rond(X,PH-y-c.h,L,c.h,6*k)+" S"); O.push(coul(K)+" RG 3.4 w 1 J "+n(X+1.4)+" "+n(PH-y-7*k)+" m "+n(X+1.4)+" "+n(PH-y-c.h+7*k)+" l S 0 J");
     var gx=X+c.P+3, d=IC[DESSIN[q.c]]; if(d) O.push("q "+n(c.ic/24)+" 0 0 "+n(-c.ic/24)+" "+n(gx)+" "+n(PH-y-c.P+1*k)+" cm "+coul(K)+" RG 1.7 w 1 J 1 j "+d+" S Q");
     c.T.forEach(function(t){ texte(t.t,gx+t.x,y+t.y,t.s,t.g,t.c==="K"?K:t.c); });
     /* faite : ✓ vert ; sinon la case à cocher au stylo */
     var z=11*k, zx=X+L-z-5*k, zy=PH-y-5*k-z; O.push(q.fait?"0.09 0.45 0.2 RG "+n(2*k)+" w 1 J 1 j "+n(zx+z*.08)+" "+n(zy+z*.5)+" m "+n(zx+z*.38)+" "+n(zy+z*.18)+" l "+n(zx+z*.95)+" "+n(zy+z*.85)+" l S 0 J":"0.45 0.45 0.47 RG .9 w "+rond(zx,zy,z,z,2*k)+" S");
     y+=c.h+E*k; }); };
   poser(A[i],yA); poser(B[i],yB); x+=W[i]; });
  trait(MG,yT+2,PL-MG,yT+2,.6,"0.7 0.7 0.72"); if(hA){ texte("Matin",MG+5,yT+12,9.5,1,"555555"); if(hB) trait(MG,yM,PL-MG,yM,.6,"0.7 0.7 0.72"); } if(hB) texte("Après-midi",MG+5,(hA?yM:yT+2)+11,9.5,1,"555555");
  if(!hA&&!hB) texte("Rien de prévu cette semaine.",MG+5,yT+34,14,0,"555555");
  return O.join("\n"); }
 /* une semaine très chargée passe sur deux feuilles plutôt que d'être écrite en trop petit ; rien ne sort jamais de la feuille */
 function pdf(F){ var J=F.jours, X=page(F,J,J.length>3?.62:0), pages=X?[X]:[page(F,J.slice(0,3),0),page(F,J.slice(3),0)], P="", off=[], N=5+2*pages.length, obj=function(i,t){ off[i]=P.length; P+=i+" 0 obj\n"+t+"\nendobj\n"; }, titre=codes("Planning "+F.titre).map(function(v){ return "\\"+v.toString(8).padStart(3,"0"); }).join("");
  P="%PDF-1.4\n"; obj(1,"<</Type/Catalog/Pages 2 0 R>>"); obj(2,"<</Type/Pages/Kids["+pages.map(function(_,i){ return (6+2*i)+" 0 R"; }).join(" ")+"]/Count "+pages.length+">>");
  obj(3,"<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>"); obj(4,"<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>"); obj(5,"<</Title("+titre+")>>");
  pages.forEach(function(f,i){ obj(6+2*i,"<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+PL+" "+PH+"]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents "+(7+2*i)+" 0 R>>"); obj(7+2*i,"<</Length "+f.length+">>\nstream\n"+f+"\nendstream"); });
  var xr=P.length; P+="xref\n0 "+(N+1)+"\n0000000000 65535 f \n"+off.slice(1).map(function(o){ return String(o).padStart(10,"0")+" 00000 n \n"; }).join("")+"trailer\n<</Size "+(N+1)+"/Root 1 0 R/Info 5 0 R>>\nstartxref\n"+xr+"\n%%EOF";
  return new TextEncoder().encode(P); }

 function imprimer(F){ var w=PFPRINT.ouvrir("Planning "+F.titre), d=pdf(F), ok=PFPRINT.pdf(w,d,"Planning "+F.titre);
  try{ w.document.getElementById("pfF").style.cssText+=";aspect-ratio:297/210;height:auto;max-height:100%;width:100%;align-self:flex-start"; }catch(x){}   /* la feuille est couchée */
  if(!ok) PFPRINT.telecharger(new Blob([d],{type:"application/pdf"}),"Planning "+F.titre+".pdf"); return ok; }

 /* ---------- l'envoi : à qui, la feuille, « Envoyer » ---------- */
 var CSS=".pfw{border:0;padding:0;margin:auto;width:min(1080px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 32px);border-radius:26px;background:#fff;color:#1d1d1f;box-shadow:0 30px 80px rgba(20,30,60,.28);overflow:auto;font:17px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif}"
  +".pfw::backdrop{background:rgba(120,128,145,.38);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}.pfw:focus{outline:none}.pfw [hidden]{display:none!important}.pfwC{padding:20px 26px 22px}"
  +".pfw .pfwC h2.pfwT{margin:0 48px 14px 0!important;font-size:24px!important;line-height:1.2;font-weight:700;color:#1d1d1f}"
  +".pfw button.pfwX{position:absolute;right:12px;top:9px;z-index:2;width:44px;height:44px;min-height:0;margin:0;padding:0;border:0;border-radius:50%;background:none;color:#424245;font-size:18px;cursor:pointer}"
  +".pfwA{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.pfw .pfwA button{display:flex;align-items:center;gap:10px;min-height:52px;margin:0;padding:6px 16px 6px 12px;border:1.5px solid #d2d2d7;border-radius:14px;background:#fff;color:#1d1d1f;font:inherit;text-align:left;cursor:pointer}"
  +".pfwA i{flex:none;width:24px;height:24px;border-radius:7px;border:2px solid #c7c7cc;box-sizing:border-box;color:#fff;font:800 15px/20px Arial,sans-serif;text-align:center}.pfwA b{display:block;font-size:16.5px;line-height:1.2}.pfwA small{display:block;font-size:14px;color:#5f5f66;overflow-wrap:anywhere}"
  +".pfw .pfwA button[aria-pressed=true]{border-color:#0071e3;background:#f0f7ff}.pfwA button[aria-pressed=true] i{background:#0071e3;border-color:#0071e3}"
  +".pfwN{margin:0 0 12px}.pfw .pfwN label{display:block;margin:0 0 6px;font-size:15px;font-weight:600;color:#5f5f66;text-transform:none;letter-spacing:0}.pfw .pfwN input{display:block;box-sizing:border-box;width:100%;max-width:460px;min-height:50px;margin:0;padding:12px 14px;border:1px solid #d2d2d7;border-radius:12px;background:#fff;color:#1d1d1f;font:inherit}"
  +".pfwM{border:1px solid #d2d2d7;border-radius:14px;padding:14px 16px;background:#fff}.pfwM p{margin:0 0 10px}.pfwM .pfjDoc>b{display:none}.pfwM .pfjPg{margin:0}.pfwM .pfqSg{margin-top:12px}"
  +".pfw button.pfwG{position:sticky;bottom:12px;z-index:1;display:block;width:100%;min-height:56px;margin:14px 0 0;padding:8px 12px;border:0;border-radius:14px;background:#0071e3;color:#fff;box-shadow:0 0 0 8px rgba(255,255,255,.92)!important;font:inherit;font-size:19px;font-weight:700;cursor:pointer}.pfw button.pfwG:disabled{opacity:.55;cursor:default}"
  +".pfw button:focus-visible{outline:3px solid rgba(0,113,227,.45);outline-offset:2px}.pfwE{margin:12px 0 0;color:#8a4b00;font-weight:600}.pfwE:empty{display:none}.pfwO{padding:26px 0 12px;text-align:center}.pfwO b{display:block;font-size:26px;color:#14612c;margin:0 0 8px}.pfwO p{margin:0 0 6px}"
  +"@media(max-width:600px){.pfw{width:100%;margin:auto 0 0;border-radius:26px 26px 0 0;max-height:94dvh}.pfwC{padding:18px 16px calc(20px + env(safe-area-inset-bottom))}.pfwA button{width:100%}.pfwM{padding:12px 10px}}";
 var MAIL=/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i, GARDE="pfb_semaine_a";
 function b64(b){ return new Promise(function(ok,ko){ var r=new FileReader(); r.onload=function(){ ok(String(r.result).split(",")[1]); }; r.onerror=ko; r.readAsDataURL(b); }); }
 function lireA(){ try{ return S(localStorage.getItem(GARDE)); }catch(e){ return ""; } }
 function envoyer(F,o){ if(document.querySelector("dialog.pfw[open]")) return;
  if(!document.getElementById("pfwCss")){ var st=document.createElement("style"); st.id="pfwCss"; st.textContent=CSS; document.head.appendChild(st); }
  var forb=window.PFEQUIPE?PFEQUIPE.cle("forbach"):"", nomF=forb?PFEQUIPE.nom(forb):"L'agence de Forbach", adr=window.PFEQUIPE?S(PFEQUIPE.mail("forbach")):"", saisi=false; if(!MAIL.test(adr)){ adr=lireA(); saisi=true; }
  var A={b:true,f:MAIL.test(adr)}, occupe=false, parti=false, images=[], d=pdf(F), bl=new Blob([d],{type:"application/pdf"}), nomPdf="Planning "+F.titre+".pdf";
  var sujet="Planning – semaine "+F.titre, phrase="Voici le planning de la semaine "+F.titre+".", D=document.createElement("dialog"), $=function(s){ return D.querySelector(s); };
  D.className="pfw"; D.setAttribute("aria-labelledby","pfwT");
  D.innerHTML='<button type="button" class="pfwX no-pf" aria-label="Fermer">✕</button><div class="pfwC"><h2 class="pfwT" id="pfwT">Envoyer le planning</h2><div class="pfwL"><div class="pfwA" role="group" aria-label="À qui"></div>'
   +'<div class="pfwN"'+(saisi?"":" hidden")+'><label for="pfwI">Adresse mail de '+esc(nomF)+'</label><input id="pfwI" type="email" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false"></div>'
   +'<div class="pfwM"><p>Bonjour,</p><p>'+esc(phrase)+'</p><div class="pfwD">⏳ La feuille arrive…</div><div data-signe="court"></div></div>'
   +'<p class="pfwE" role="alert"></p><button type="button" class="pfwG">Envoyer</button></div></div>';
  var err=function(t){ $(".pfwE").textContent=t||""; };
  var lui=function(){ return saisi?S($("#pfwI").value):adr; };
  function qui(){ var L=[]; if(A.b) L.push(o.boite); if(A.f&&MAIL.test(lui())&&lui().toLowerCase()!==o.boite.toLowerCase()) L.push(lui()); return L; }
  function cases(){ $(".pfwA").innerHTML=[["b","L'agence",o.boite],["f",nomF,lui()||"adresse à écrire"]].map(function(x){ return '<button type="button" class="no-pf" data-a="'+x[0]+'" aria-pressed="'+A[x[0]]+'"><i aria-hidden="true">'+(A[x[0]]?"✓":"")+'</i><span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span></button>'; }).join("");
   $(".pfwG").disabled=occupe||!qui().length; $(".pfwG").textContent=occupe?"⏳ Envoi en cours…":o.demo?"Envoyer (exemple, rien ne part)":"Envoyer"; }
  function fermer(){ if(occupe) return; D.close(); }
  D.addEventListener("cancel",function(e){ if(occupe) e.preventDefault(); }); D.addEventListener("close",function(){ if(occupe) D.showModal(); else D.remove(); });
  D.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; if(b.classList.contains("pfwX")||b.dataset.ok) fermer(); else if(b.classList.contains("pfwG")) partir();
   else if(b.dataset.a&&!occupe){ var k=b.dataset.a; if(k==="f"&&!A.f&&!MAIL.test(lui())){ $(".pfwN").hidden=false; $("#pfwI").focus(); return; } A[k]=!A[k]; err(""); cases(); b=$('[data-a="'+k+'"]'); if(b) b.focus(); } });
  if(saisi) $("#pfwI").value=adr; $("#pfwI").addEventListener("input",function(){ A.f=MAIL.test(lui()); err(""); cases(); }); $("#pfwI").addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); this.blur(); } });
  /* la feuille qu'on voit est celle qui part : l'image du mail est prise sur elle */
  var vue=b64(bl).then(function(c){ return PFJOINT.apercu([{Name:nomPdf,ContentBytes:c}]); }).then(function(e){ $(".pfwD").replaceChildren(e); return Promise.all([].map.call(e.querySelectorAll("canvas"),function(c){ return new Promise(function(ok){ c.toBlob(ok,"image/png"); }); })); }).then(function(L){ images=L.filter(Boolean); }).catch(function(x){ console.warn("feuille",x); $(".pfwD").textContent="La feuille est jointe au mail."; });
  async function partir(){ var L=qui(); if(occupe||parti||!L.length) return; occupe=true; err(""); cases();
   try{ if(o.test!=null){ if(!/^[^\s@]+@pf-burkhard\.fr$/i.test(o.test)) throw Object.assign(new Error("essai"),{dire:"Essai sans adresse @pf-burkhard.fr : rien n'est parti."}); L=[o.test]; }
    if(!o.demo){ var t=await o.jeton(["Mail.Send"]);   /* le droit d'abord : une fenêtre Microsoft demandée après une attente serait bloquée */
     await Promise.race([vue,new Promise(function(ok){ setTimeout(ok,8000); })]);
     var pj=[{"@odata.type":"#microsoft.graph.fileAttachment",name:nomPdf,contentType:"application/pdf",contentBytes:await b64(bl)}], sg=window.PFQUI?PFQUI.signature():"";
     for(var i=0;i<images.length;i++) pj.push({"@odata.type":"#microsoft.graph.fileAttachment",name:"planning"+(i+1)+".png",contentType:"image/png",contentBytes:await b64(images[i]),isInline:true,contentId:"planning-pfb"+i});
     if(sg) try{ pj.push({"@odata.type":"#microsoft.graph.fileAttachment",name:"logo.png",contentType:"image/png",contentBytes:await b64(await (await fetch(ROOT+"logo-signature.png",{cache:"force-cache"})).blob()),isInline:true,contentId:"logo-pfb"}); sg=sg.replace(/src="[^"]*logo-signature\.png"/,'src="cid:logo-pfb"'); }catch(x){ sg=sg.replace(/<img[^>]*logo-signature[^>]*>/,""); }
     var corps='<div style="font-family:Calibri,Arial,sans-serif;font-size:12pt;line-height:1.45">Bonjour,<br><br>'+esc(phrase)+"<br>"+images.map(function(_,i){ return '<br><img src="cid:planning-pfb'+i+'" width="1000" alt="'+esc(sujet)+'" style="display:block;width:100%;max-width:1000px;height:auto;border:0"><br>'; }).join("")+"La feuille est aussi jointe, prête à imprimer.</div>"+sg, r;
     try{ r=await fetch("https://graph.microsoft.com/v1.0/me/sendMail",{method:"POST",headers:{Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify({message:{subject:(o.test!=null?"TEST – ":"")+sujet,body:{contentType:"HTML",content:corps},toRecipients:L.map(function(a){ return {emailAddress:{address:a}}; }),attachments:pj},saveToSentItems:true})}); }
     catch(x){ throw Object.assign(x,{dire:"La connexion a coupé. Regardez dans « Éléments envoyés » avant de recommencer."}); }
     if(!r.ok) throw new Error("Microsoft "+r.status+" "+(await r.text()).slice(0,120)); }
    parti=true; occupe=false; if(saisi&&A.f&&!o.demo) try{ localStorage.setItem(GARDE,lui()); }catch(x){}
    $(".pfwC").innerHTML='<div class="pfwO"><b>✅ '+(o.demo?"Exemple : rien n'est parti":"Le planning est parti")+'</b>'+L.map(function(a){ return "<p>"+esc(a)+"</p>"; }).join("")+'</div><button type="button" class="pfwG" data-ok="1">Fermer</button>'; D.focus(); }
   catch(x){ console.warn("planning",x); occupe=false; cases(); err(x&&x.dire||(/cancel/i.test(String(x&&x.errorCode))?"Connexion annulée : rien n'est parti.":"Rien n'est parti. Recommencez dans un instant.")); } }
  document.body.appendChild(D); cases(); D.tabIndex=-1; D.showModal(); D.focus(); }

 window.PFSEMAINE={lieu:lieu,pdf:pdf,imprimer:imprimer,envoyer:envoyer};
})();
