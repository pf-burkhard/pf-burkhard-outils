/* 16/12/2026 18 h 55 (l'agence : « j'écris 10, ça me met 10 heures ; 10 30, ça met les 2 points une fois que j'ai mis 2 chiffres ;
   pour les dates pareil : 21 10, ça met le slash tout seul ») : saisie au clavier des heures et des dates, partout pareil.
   PFMASK.heure(input) : 10 → « 10 h  » → 10 h 30 ; 9 → « 9 h  » ; en sortant (ou Entrée) : « 10 h 30 », « 10 » → « 10 h 00 ».
   PFMASK.date(input)  : 21 → « 21/ » → 21/10 → 21/10/26 ; en sortant, « 21 » seul = ce mois-ci (ou le suivant si c'est passé).
   Une case écrite par une page qui se redessine : data-h="1" (heure) ou data-d="1" (date) suffit, rien à brancher. */
(function(){ if(window.PFMASK) return;
 var ev=function(i){ i.dispatchEvent(new Event("input",{bubbles:true})); };
 function hTxt(v){ var s=String(v||"").trim(), m=s.match(/^(\d{1,2})\s*(?:[:hH.]\s*(\d{0,2}))?$/)||s.match(/^(\d{1,2})(\d{2})$/);
   if(!m||+m[1]>23||+(m[2]||0)>59) return s; return +m[1]+" h "+String(m[2]||"0").padStart(2,"0"); }
 /* 29/12/2026 (l'agence : « dès qu'on tape les 2 premiers chiffres, tout le temps le H qui se met et que ça passe à la deuxième partie ») :
    la frappe est la même dans TOUTES les cases d'heure, celles d'une page qui se redessine comprises. Est une case d'heure : PFMASK.heure(case),
    une ancienne case « time » (lib/partout.js), ou data-h="1" posé dans la page (la page garde alors sa propre écriture de l'heure en sortant).
    Effacer enlève un chiffre à la fois : « 10 h  » → « 1 ». */
 var VP=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value"), lu=function(i){ return VP.get.call(i); }, met=function(i,v){ VP.set.call(i,v); };
 function estHeure(i){ return !!i&&i.tagName==="INPUT"&&(i._pfm==="h"||i._pfNat==="time"||i.dataset.h==="1"); }
 function auBout(i){ try{ return i.selectionStart==null||i.selectionStart===lu(i).length; }catch(e){ return true; } }
 function frappe(i,t){ var r=lu(i), v=r, m, d;
   if(/^insert/.test(t)){ if(i.dataset.h==="1"&&/[^\d\s:.,h]/i.test(r)) return;   // « matin », « à la suite » : des mots restent des mots
     if(m=r.match(/^\s*(\d{1,2})\s*[:.,hH\s]\s*(.*)$/)) v=m[1]+" h "+m[2].replace(/\D/g,"").slice(0,2);
     else if(!auBout(i)) return;
     else { d=r.replace(/\D/g,"").slice(0,4); v=!d?"":+d[0]>2?d[0]+" h "+d.slice(1,3):d.length<2?d:d.slice(0,2)+" h "+d.slice(2); } }
   else if(t==="deleteContentBackward"&&auBout(i)){ if(m=String(i._pfAv||"").match(/^\s*(\d{1,2})\s*[:hH]\s*$/)) v=m[1].slice(0,-1);
     else if(m=r.match(/^\s*(\d{1,2})\s*[:hH]\s*(\d{0,2})$/)) v=m[1]+" h "+m[2]; }
   if(v!==r) met(i,v); }
 /* avant tout le monde (capture) : la page ne voit que l'heure déjà bien écrite */
 document.addEventListener("beforeinput",function(e){ if(estHeure(e.target)) e.target._pfAv=lu(e.target); },true);
 document.addEventListener("input",function(e){ if(e.inputType&&estHeure(e.target)) frappe(e.target,e.inputType); },true);
 var faux=function(i,v){ signale(i,/\d/.test(v)&&/^[\d\s:hH.]+$/.test(v)&&!/\d\s*h/i.test(hTxt(v))); };
 /* data-h="1" : mise au propre avant la page (capture) : « 10 h  » → « 10 h 00 », « 10 h 3 » → « 10 h 03 » */
 document.addEventListener("blur",function(e){ var i=e.target; if(!estHeure(i)||i._pfm||i._pfNat) return; var r=lu(i), t; if(/^\d{1,2} h( \d{2})?$/.test(r)) return; t=hTxt(r); if(t!==r){ met(i,t); ev(i); } faux(i,r); },true);
 function heure(i,fmt){ if(!i||i._pfm) return; i._pfm="h"; i.inputMode="numeric"; i.autocomplete="off";
   var fin=function(){ var v=i.value.trim(), m=v.match(/^(\d{1,2})\s*[:hH]?\s*(\d{0,2})$/); if(m&&/[:hH]/.test(v)) v=m[1]+(m[2]?":"+m[2]:"");
     var t=(fmt||hTxt)(v); if(t!==i.value){ i.value=t; ev(i); } faux(i,v); };
   i.addEventListener("blur",fin); i.addEventListener("keydown",function(e){ if(e.key==="Enter") fin(); }); }
 /* 28/12/2026 : une heure impossible (« 25 ») reste telle quelle, entourée de rouge jusqu'à la prochaine frappe ; rien n'est bloqué */
 function signale(i,mal,mot){ if(!mal===!i._pfMal) return; i._pfMal=mal; if(mal) i.setAttribute("aria-invalid","true"); else i.removeAttribute("aria-invalid"); i.style.boxShadow=mal?"0 0 0 2px #ff3b30":""; i.title=mal?mot||"Cette heure n'existe pas":"";
   if(mal) i.addEventListener("input",function(){ signale(i,false); },{once:true}); }
 /* 29/12/2026 : « 2/1/27 » tapé avec ses barres = 02/01/27 (avant : 21/27) */
 function zero(v){ return String(v||"").replace(/^(\d)[\/.\-\s]/,"0$1/").replace(/^(\d\d)[\/.\-\s](\d)[\/.\-\s]/,"$1/0$2/"); }
 function date(i,fmt){ if(!i||i._pfm) return; i._pfm=1; i.inputMode="numeric"; i.autocomplete="off";
   i.addEventListener("input",function(e){ if(!/^insert/.test(e.inputType||"")) return; var d=zero(i.value).replace(/\D/g,"").slice(0,8);   // 20/12 (l'agence) : JJ/MM/AAAA partout, les barres se posent toutes seules (03071958 → 03/07/1958)
     var v=d.length<2?d:d.length<4?d.slice(0,2)+"/"+d.slice(2):d.slice(0,2)+"/"+d.slice(2,4)+(d.length>4?"/"+d.slice(4):"");
     if(v!==i.value){ i.value=v; ev(i); } });
   var fin=function(){ var v=i.value.replace(/\/$/,"").trim(), m=v.match(/^(\d{1,2})$/); i._pfD=null;
     if(m&&+m[1]>=1&&+m[1]<=31){ var a=new Date(), x=new Date(a.getFullYear(),a.getMonth(),+m[1]); if(x<new Date(a.getFullYear(),a.getMonth(),a.getDate()-7)) x=new Date(a.getFullYear(),a.getMonth()+1,+m[1]);
       v=String(x.getDate()).padStart(2,"0")+"/"+String(x.getMonth()+1).padStart(2,"0"); }
     var x=lire(v); i._pfD=x; if(x) v=String(x.getDate()).padStart(2,"0")+"/"+String(x.getMonth()+1).padStart(2,"0")+"/"+x.getFullYear();   // toujours l'année en entier
     if(fmt&&v) v=fmt(v);
     if(v!==i.value){ i.value=v; ev(i); } signale(i,!!v&&!x&&!fmt,"Cette date n'existe pas"); };
   i.addEventListener("blur",fin); i.addEventListener("keydown",function(e){ if(e.key==="Enter") fin(); }); }
 /* 29/12/2026 : les bons des crématoriums gardaient « 18122026 » tel quel : les barres seules y sont aussi */
 document.addEventListener("focusin",function(e){ var i=e.target; if(i.tagName==="INPUT"&&i.dataset.d==="1") date(i); });
 /* « 21/10 » ou « 21/10/26 » → Date (l'année la plus proche si elle manque ; « 12/05/40 » = 1940, pas 2040) */
 function lire(v){ var m=String(v||"").match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/); if(!m) return null; var a=new Date(), J=+m[1], M=+m[2]-1, x;
   if(m[3]) x=new Date(m[3].length<3?+m[3]+(2000+ +m[3]>a.getFullYear()+5?1900:2000):+m[3],M,J); else for(var n=-1;n<2;n++){ x=new Date(a.getFullYear()+n,M,J); if(x>=new Date(a.getFullYear(),a.getMonth(),a.getDate()-60)) break; }   // 29/12/2026 : début janvier, « 30/12 » = le mois dernier
   return x.getMonth()===M&&x.getDate()===J?x:null; }
 /* 29/12/2026 (fiche au tableau barrée au stylo : la cérémonie du 2 janvier était partie au 2 décembre de l'année d'après) : une date d'obsèques à plus
    de 45 jours, ou passée de plus de 15 jours, se vérifie AVANT d'être acceptée. La page marque ses cases data-loin="1" ; seule une date qu'on vient de taper
    est demandée, une seule fois. L'appli propose le jour le plus proche, un toucher ; « Non » garde la date tapée.
    PFMASK.loin(date) → null, ou le jour proposé (même jour d'une autre année, sinon même numéro ce mois-ci ou le suivant) */
 function loin(x,now){ if(!x) return null; var a=now||new Date(), t=new Date(a.getFullYear(),a.getMonth(),a.getDate()), n=function(y){ return Math.round((y-t)/864e5); }, k, y, e=n(x); if(e<=45&&e>=-15) return null;
   for(k=-1;k<2;k++){ y=new Date(t.getFullYear()+k,x.getMonth(),x.getDate()); if(y.getDate()===x.getDate()&&n(y)>=0&&n(y)<=45) return y; }
   for(k=0;k<3;k++){ y=new Date(t.getFullYear(),t.getMonth()+k,x.getDate()); if(y.getDate()===x.getDate()&&n(y)>=0) return y; } return null; }
 var OKL={}, SEM=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], MOL=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"], p2=function(n){ return String(n).padStart(2,"0"); };
 function dit(x,an){ return SEM[x.getDay()]+" "+(x.getDate()===1?"1er":x.getDate())+" "+MOL[x.getMonth()]+(an?" "+x.getFullYear():""); }
 function verifie(i,x,y){ var k=cle(i)+"|"+ +x, C=cadre(i), D=document.createElement("dialog"); if(OKL[k]||!D.showModal||document.querySelector("dialog.pfloin")) return;
   D.className="pfloin no-pf"; D.setAttribute("aria-label","Vérifier la date"); D.style.cssText="border:0;border-radius:24px;padding:26px 22px 22px;width:min(420px,calc(100vw - 32px));box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.2);text-align:center;color:#1d1d1f;font:17px/1.35 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Arial,sans-serif";
   var B="font:inherit;display:block;width:100%;min-height:56px;border:0;border-radius:16px;cursor:pointer;margin:12px 0 0;";
   D.innerHTML='<h2 style="margin:0 0 8px;font-size:24px;letter-spacing:-.02em">C\'est bien '+dit(y)+' ?</h2><button type="button" class="no-pf" data-o="1" style="'+B+'background:#0071e3;color:#fff;font-weight:700">Oui, '+dit(y)+'</button><button type="button" class="no-pf" data-n="1" style="'+B+'background:#f5f5f7;color:#1d1d1f;font-weight:600">Non, '+dit(x,1)+'</button>';
   var neuf=Date.now(), fin=function(v){ D.close(); D.remove(); var c=i.isConnected?i:cases(C.isConnected?C:document.body).filter(function(z){ return cle(z)===cle(i); })[0]; if(!c) return;
     if(v){ met(c,p2(v.getDate())+"/"+p2(v.getMonth()+1)+"/"+v.getFullYear()); ev(c); c.dispatchEvent(new Event("change",{bubbles:true})); c.dispatchEvent(new FocusEvent("blur")); } else OKL[k]=1; };
   D.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b||Date.now()-neuf<350) return; e.stopPropagation(); fin(b.dataset.o?y:null); }); D.addEventListener("cancel",function(e){ e.preventDefault(); });
   document.body.appendChild(D); D.showModal(); }
 document.addEventListener("input",function(e){ var i=e.target; if(e.inputType&&i.dataset&&i.dataset.loin) i._pfTape=1; },true);
 document.addEventListener("focusout",function(e){ var i=e.target; if(!i.dataset||!i.dataset.loin||!i._pfTape) return; i._pfTape=0; var x=i._pfD||lire(i.value), y=loin(x); if(y) verifie(i,x,y); });
 /* 21/12/2026 (l'agence 12 h 59 : « que tout se ressemble, les dates se rentrent partout de la même façon ») :
    les puces de dates de l'Info de dossier (pack rapide), pour toutes les pages. La frappe reste toujours possible.
    PFMASK.jours()        → [{v:"22/12/2026", l:"Aujourd'hui"}, {l:"Demain"}, {l:"mer. 23"}…] (3 jours depuis le 28/12, sans le dimanche après demain)
    PFMASK.jours("passe") → aujourd'hui, hier, avant-hier (date de décès) */
 function jours(mode){ var J=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], L=[], t=new Date(), p=function(n){ return String(n).padStart(2,"0"); };
   t.setHours(12,0,0,0); var aj=function(x,l){ L.push({v:p(x.getDate())+"/"+p(x.getMonth()+1)+"/"+x.getFullYear(),l:l}); };
   if(mode==="passe"){ [0,1,2].forEach(function(n){ var x=new Date(t); x.setDate(x.getDate()-n); aj(x,n===0?"Aujourd'hui":n===1?"Hier":"Avant-hier"); }); return L; }
   for(var n=0, x=new Date(t); L.length<3&&n<10; n++){ if(x.getDay()!==0||n<2) aj(new Date(x),n===0?"Aujourd'hui":n===1?"Demain":J[x.getDay()]+" "+x.getDate()); x.setDate(x.getDate()+1); }
   return L; }
 /* 29/12/2026 (l'agence : « mettre toujours Entrée à la fin et que ça passe au prochain ») : Entrée = la case suivante, sur toutes les pages, pour toutes
    les cases (heures, dates, noms, listes). Entrée n'appuie JAMAIS sur un bouton : rien ne part, rien ne se valide. Dernière case : le clavier se range.
    Laissés tranquilles : un grand texte (Entrée = à la ligne), une recherche, une liste ouverte, et ce que la page fait déjà elle-même (preventDefault). */
 var CHERCHE=/cherch/i, PAS=/^(hidden|checkbox|radio|button|submit|reset|file|range|color|image|search)$/;
 function recherche(i){ return i.type==="search"||/^(send|search|go)$/.test(i.getAttribute("enterkeyhint")||"")||!!i.closest('[role="search"]')||CHERCHE.test((i.placeholder||"")+" "+(i.getAttribute("aria-label")||"")); }
 function vue(x){ return x.getClientRects().length>0&&getComputedStyle(x).visibility!=="hidden"; }
 /* la fenêtre où l'on tape : on ne saute jamais dans la page derrière */
 function cadre(x){ for(var n=x.parentElement;n&&n!==document.body;n=n.parentElement) if(n.tagName==="DIALOG"||n.getAttribute("role")==="dialog"||getComputedStyle(n).position==="fixed") return n; return document.body; }
 function cases(C,moi){ return [].filter.call(C.querySelectorAll("input,select,textarea"),function(x){ return x===moi||!x.disabled&&!x.readOnly&&x.tabIndex>=0&&!PAS.test(x.type)&&!recherche(x)&&vue(x)&&cadre(x)===C; }); }
 function cle(x){ return x.id?"#"+x.id:[].filter.call(x.attributes,function(a){ return /^(name|data-(?!v$))/.test(a.name); }).map(function(a){ return a.name+"="+a.value; }).join("|"); }
 var tour=0;
 function aller(x){ x.focus(); if(x.tagName==="INPUT") try{ x.select(); }catch(e){} }
 function suivant(i){ var C=cadre(i), L=cases(C,i), n=L.indexOf(i), s=L[n+1], k, moi=++tour; if(!s){ i.blur(); return null; } k=cle(s); aller(s);
   /* la page s'est redessinée en sortant de la case (Info de dossier) : on retrouve la même case */
   [0,80,260].forEach(function(t){ setTimeout(function(){ var a=document.activeElement; if(moi!==tour||s.isConnected||a&&a!==document.body) return; var M=cases(C.isConnected?C:document.body);
     s=M.filter(function(x){ return k&&cle(x)===k; })[0]||M[n+1]||s; if(s.isConnected) aller(s); },t); }); return s; }
 ["pointerdown","keydown"].forEach(function(t){ document.addEventListener(t,function(){ tour++; },true); });
 /* sur window : après toutes les écoutes de la page, pour respecter ce qu'elle fait déjà d'Entrée */
 window.addEventListener("keydown",function(e){ var i=e.target; if(e.key!=="Enter"||e.defaultPrevented||e.isComposing||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||!i||!/^(INPUT|SELECT)$/.test(i.tagName)||PAS.test(i.type)||recherche(i)) return;
   e.preventDefault(); if(!e.repeat) suivant(i); });
 window.PFMASK={heure:heure,date:date,lire:lire,hTxt:hTxt,jours:jours,signale:signale,zero:zero,suivant:suivant,loin:loin};
})();
