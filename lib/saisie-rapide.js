/* 16/12/2026 18 h 55 (l'agence : « j'écris 10, ça me met 10 heures ; 10 30, ça met les 2 points une fois que j'ai mis 2 chiffres ;
   pour les dates pareil : 21 10, ça met le slash tout seul ») : saisie au clavier des heures et des dates, partout pareil.
   PFMASK.heure(input) : 10 → « 10: » → 10:30 ; 9 → « 9: » ; en sortant (ou Entrée) : « 10 h 30 », « 10 » → « 10 h 00 ».
   PFMASK.date(input)  : 21 → « 21/ » → 21/10 → 21/10/26 ; en sortant, « 21 » seul = ce mois-ci (ou le suivant si c'est passé). */
(function(){ if(window.PFMASK) return;
 var ev=function(i){ i.dispatchEvent(new Event("input",{bubbles:true})); };
 function hTxt(v){ var s=String(v||"").trim(), m=s.match(/^(\d{1,2})\s*(?:[:hH.]\s*(\d{0,2}))?$/)||s.match(/^(\d{1,2})(\d{2})$/);
   if(!m||+m[1]>23||+(m[2]||0)>59) return s; return +m[1]+" h "+String(m[2]||"0").padStart(2,"0"); }
 function heure(i,fmt){ if(!i||i._pfm) return; i._pfm=1; i.inputMode="numeric"; i.autocomplete="off";
   i.addEventListener("input",function(e){ if(!/^insert/.test(e.inputType||"")) return; var d=i.value.replace(/\D/g,"").slice(0,4);
     var v=d.length===0?"":(+d[0]>2&&d.length>=1)?d[0]+":"+d.slice(1,3):d.length<2?d:d.slice(0,2)+":"+d.slice(2,4);
     if(v!==i.value){ i.value=v; ev(i); } });
   var fin=function(){ var v=i.value.replace(/:$/,""); var t=(fmt||hTxt)(v); if(t!==i.value){ i.value=t; ev(i); } signale(i,/\d/.test(v)&&/^[\d\s:hH.]+$/.test(v)&&!/\d\s*h/i.test(hTxt(v))); };
   i.addEventListener("blur",fin); i.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); fin(); } }); }
 /* 28/12/2026 : une heure impossible (« 25 ») reste telle quelle, entourée de rouge jusqu'à la prochaine frappe ; rien n'est bloqué */
 function signale(i,mal,mot){ if(!mal===!i._pfMal) return; i._pfMal=mal; if(mal) i.setAttribute("aria-invalid","true"); else i.removeAttribute("aria-invalid"); i.style.boxShadow=mal?"0 0 0 2px #ff3b30":""; i.title=mal?mot||"Cette heure n'existe pas":"";
   if(mal) i.addEventListener("input",function(){ signale(i,false); },{once:true}); }
 /* 29/12/2026 : « 2/1/27 » tapé avec ses barres = 02/01/27 (avant : 21/27) */
 function zero(v){ return String(v||"").replace(/^(\d)[\/.\-\s]/,"0$1/").replace(/^(\d\d)[\/.\-\s](\d)[\/.\-\s]/,"$1/0$2/"); }
 function date(i,fmt){ if(!i||i._pfm) return; i._pfm=1; i.inputMode="numeric"; i.autocomplete="off";
   i.addEventListener("input",function(e){ if(!/^insert/.test(e.inputType||"")) return; var d=zero(i.value).replace(/\D/g,"").slice(0,8);   // 20/12 (l'agence) : JJ/MM/AAAA partout, les barres se posent toutes seules (03071958 → 03/07/1958)
     var v=d.length<2?d:d.length<4?d.slice(0,2)+"/"+d.slice(2):d.slice(0,2)+"/"+d.slice(2,4)+(d.length>4?"/"+d.slice(4):"");
     if(v!==i.value){ i.value=v; ev(i); } });
   var fin=function(){ var v=i.value.replace(/\/$/,"").trim(), m=v.match(/^(\d{1,2})$/);
     if(m&&+m[1]>=1&&+m[1]<=31){ var a=new Date(), x=new Date(a.getFullYear(),a.getMonth(),+m[1]); if(x<new Date(a.getFullYear(),a.getMonth(),a.getDate()-7)) x=new Date(a.getFullYear(),a.getMonth()+1,+m[1]);
       v=String(x.getDate()).padStart(2,"0")+"/"+String(x.getMonth()+1).padStart(2,"0"); }
     var x=lire(v); if(x) v=String(x.getDate()).padStart(2,"0")+"/"+String(x.getMonth()+1).padStart(2,"0")+"/"+x.getFullYear();   // toujours l'année en entier
     if(fmt&&v) v=fmt(v);
     if(v!==i.value){ i.value=v; ev(i); } signale(i,!!v&&!x&&!fmt,"Cette date n'existe pas"); };
   i.addEventListener("blur",fin); i.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); fin(); } }); }
 /* « 21/10 » ou « 21/10/26 » → Date (l'année la plus proche si elle manque) */
 function lire(v){ var m=String(v||"").match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/); if(!m) return null; var a=new Date(), J=+m[1], M=+m[2]-1, x;
   if(m[3]) x=new Date(m[3].length<3?2000+ +m[3]:+m[3],M,J); else for(var n=-1;n<2;n++){ x=new Date(a.getFullYear()+n,M,J); if(x>=new Date(a.getFullYear(),a.getMonth(),a.getDate()-60)) break; }   // 29/12/2026 : début janvier, « 30/12 » = le mois dernier
   return x.getMonth()===M&&x.getDate()===J?x:null; }
 /* 21/12/2026 (l'agence 12 h 59 : « que tout se ressemble, les dates se rentrent partout de la même façon ») :
    les puces de dates de l'Info de dossier (pack rapide), pour toutes les pages. La frappe reste toujours possible.
    PFMASK.jours()        → [{v:"22/12/2026", l:"Aujourd'hui"}, {l:"Demain"}, {l:"mer. 23"}…] (3 jours depuis le 28/12, sans le dimanche après demain)
    PFMASK.jours("passe") → aujourd'hui, hier, avant-hier (date de décès) */
 function jours(mode){ var J=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."], L=[], t=new Date(), p=function(n){ return String(n).padStart(2,"0"); };
   t.setHours(12,0,0,0); var aj=function(x,l){ L.push({v:p(x.getDate())+"/"+p(x.getMonth()+1)+"/"+x.getFullYear(),l:l}); };
   if(mode==="passe"){ [0,1,2].forEach(function(n){ var x=new Date(t); x.setDate(x.getDate()-n); aj(x,n===0?"Aujourd'hui":n===1?"Hier":"Avant-hier"); }); return L; }
   for(var n=0, x=new Date(t); L.length<3&&n<10; n++){ if(x.getDay()!==0||n<2) aj(new Date(x),n===0?"Aujourd'hui":n===1?"Demain":J[x.getDay()]+" "+x.getDate()); x.setDate(x.getDate()+1); }
   return L; }
 window.PFMASK={heure:heure,date:date,lire:lire,hTxt:hTxt,jours:jours,signale:signale,zero:zero};
})();
