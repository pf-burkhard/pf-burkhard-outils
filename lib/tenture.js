/* 29/12/2026 (l'agence : « les tentures sont propres au lieu ; si on met une tenture une fois dans un endroit, il faut la mettre à chaque fois ») :
   la tenture dépend du LIEU où repose le défunt, jamais du défunt. Le lieu choisi, elle s'écrit toute seule sur la fiche de mission.
   PFTENT.de(lieu) = "Oui" (à prendre), "Non" (pas besoin) ou "" (lieu pas encore connu : la fiche le demande, une seule fois).
   Trois sources, dans l'ordre : le tableau de l'agence (« Matériel de présentation C.F. et dépositoire », colonne fond de chapelle), ce que l'agence a dit
   (Behren et Habsterdick : tout est en place ; hôpitaux : rien à prendre), puis les réponses retenues : liste SharePoint « Cache appli », ligne « tentures »,
   colonne Json = {"spicheren":"Oui",…}. Une réponse donnée à la main sur une fiche gagne toujours pour cette fiche. */
(function(){ if(window.PFTENT) return;
 var OUI=["alsting","etzling","farebersviller","morsbach","oeting","schoeneck","grosbliederstroff","hundling"],
     NON=["behren","habsterdick","stiring wendel","freyming merlebach","bousbach","rouhling","forbach"];
 var MEMO={}, LIGNE=null, CLEJ="Json";
 function mots(t){ return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim(); }
 function cle(t){ return (" "+mots(t)+" ").replace(/ (la|le|les|l|de|des|du|d|a|au|aux|chambre|funeraire|funerarium|morgue|depositoire|salon|communale?|municipale?)(?= )/g,"").replace(/ +/g," ").trim(); }
 function hopital(k){ return / (hopital|hospitalier|hospitaliere|clinique|chambre mortuaire|chu|chr|hus) /.test(k); }
 function passager(k){ return / (domicile|maison|ehpad|residence|eglise|temple|mosquee|crematorium) /.test(k); }   /* pas un lieu de repos à retenir */
 function tableau(lieu){ var k=" "+mots(lieu)+" "; if(!k.trim()) return ""; if(hopital(k)) return "Non"; if(passager(k)) return "";
  k=k.replace(/ behren les forbach /g," behren ").replace(/ (rue|route|avenue|place|chemin|impasse) (de |d |du )?(l )?[a-z]+ /g," ");   /* « rue de Forbach » n'est pas Forbach */
  function a(L){ return L.some(function(c){ return k.indexOf(" "+c+" ")>=0; }); }
  return a(OUI)?"Oui":a(NON)?"Non":""; }
 function de(lieu){ return tableau(lieu)||(passager(" "+mots(lieu)+" ")?"":MEMO[cle(lieu)]||""); }
 /* le lieu qui compte sur une fiche : là où le défunt repose après la mise en bière, sinon le lieu de repos ; jamais l'église */
 function lieu(d){ var t=String(d.tr||"").trim(), v=/^non\b/i.test(t)?"":t.replace(/^oui\b\s*[,:·→-]?\s*/i,"").trim(); return v&&!passager(" "+mots(v)+" ")?v:String(d.mebi||d.repos||d.meb||"").trim(); }
 function propre(o){ var r={}; Object.keys(o||{}).forEach(function(k){ if(/^(Oui|Non)$/.test(o[k])) r[k]=o[k]; }); return r; }
 function cleJ(f){ return Object.keys(f||{}).find(function(x){ return /^json$/i.test(x); })||null; }
 function lire(items){ (items||[]).forEach(function(it){ var k=cleJ(it.fields); if(k) CLEJ=k; });
  LIGNE=(items||[]).find(function(it){ return mots((it.fields||{}).Title)==="tentures"; })||null; MEMO={};
  if(LIGNE) try{ MEMO=propre(JSON.parse(LIGNE.fields[cleJ(LIGNE.fields)||CLEJ]||"{}")); }catch(e){ MEMO={}; } }
 /* la réponse d'une fiche sortie : retenue pour ce lieu s'il n'est pas dans le tableau. opts = {G,gsend,token,demo}. Rend true si quelque chose est retenu. */
 async function retenir(l,v,opts){ var k=cle(l); if(!k||!/^(Oui|Non)$/.test(v)||tableau(l)||passager(" "+mots(l)+" ")||MEMO[k]===v) return false;
  /* 29/12/2026 : relu juste avant (jamais une 2e ligne « tentures », jamais le lieu d'une autre fiche perdu) ; pas lu = rien n'est écrit */
  if(!opts.demo){ lire((await opts.gsend("GET",opts.G+encodeURIComponent("Cache appli")+"/items?$expand=fields&$top=200",opts.token)).value); if(MEMO[k]===v) return false; }
  var avant=MEMO[k]; MEMO[k]=v; if(opts.demo) return true;
  try{ var U=opts.G+encodeURIComponent("Cache appli")+"/items", c=LIGNE&&cleJ(LIGNE.fields)||CLEJ, json=JSON.stringify(MEMO);
   if(LIGNE&&LIGNE.id){ var ch={}; ch[c]=json; await opts.gsend("PATCH",U+"/"+LIGNE.id+"/fields",opts.token,ch); LIGNE.fields[c]=json; }
   else { var F={Title:"tentures"}; F[c]=json; var r=await opts.gsend("POST",U,opts.token,{fields:F}); LIGNE={id:r&&r.id,fields:F}; }
   return true; }
  catch(e){ if(avant) MEMO[k]=avant; else delete MEMO[k]; throw e; } }
 window.PFTENT={de:de,lieu:lieu,lire:lire,retenir:retenir,memo:function(o){ if(o) MEMO=propre(o); return propre(MEMO); }};
})();
