/* 16/12/2026 18 h 55 (Nathan : « j'écris 10, ça me met 10 heures ; 10 30, ça met les 2 points une fois que j'ai mis 2 chiffres ;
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
   var fin=function(){ var v=i.value.replace(/:$/,""); var t=(fmt||hTxt)(v); if(t!==i.value){ i.value=t; ev(i); } };
   i.addEventListener("blur",fin); i.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); fin(); } }); }
 function date(i,fmt){ if(!i||i._pfm) return; i._pfm=1; i.inputMode="numeric"; i.autocomplete="off";
   i.addEventListener("input",function(e){ if(!/^insert/.test(e.inputType||"")) return; var d=i.value.replace(/\D/g,"").slice(0,6);
     var v=d.length<2?d:d.length<4?d.slice(0,2)+"/"+d.slice(2):d.slice(0,2)+"/"+d.slice(2,4)+(d.length>4?"/"+d.slice(4):"");
     if(v!==i.value){ i.value=v; ev(i); } });
   var fin=function(){ var v=i.value.replace(/\/$/,"").trim(), m=v.match(/^(\d{1,2})$/);
     if(m&&+m[1]>=1&&+m[1]<=31){ var a=new Date(), x=new Date(a.getFullYear(),a.getMonth(),+m[1]); if(x<new Date(a.getFullYear(),a.getMonth(),a.getDate()-7)) x=new Date(a.getFullYear(),a.getMonth()+1,+m[1]);
       v=String(x.getDate()).padStart(2,"0")+"/"+String(x.getMonth()+1).padStart(2,"0"); }
     if(fmt&&v) v=fmt(v);
     if(v!==i.value){ i.value=v; ev(i); } };
   i.addEventListener("blur",fin); i.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); fin(); } }); }
 /* « 21/10 » ou « 21/10/26 » → Date (l'année la plus proche si elle manque) */
 function lire(v){ var m=String(v||"").match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/); if(!m) return null; var a=new Date(), J=+m[1], M=+m[2]-1, x;
   if(m[3]) x=new Date(m[3].length<3?2000+ +m[3]:+m[3],M,J); else { x=new Date(a.getFullYear(),M,J); if(x<new Date(a.getFullYear(),a.getMonth(),a.getDate()-60)) x=new Date(a.getFullYear()+1,M,J); }
   return x.getMonth()===M&&x.getDate()===J?x:null; }
 window.PFMASK={heure:heure,date:date,lire:lire,hTxt:hTxt};
})();
