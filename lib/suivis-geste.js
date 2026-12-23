/* 23/12/2026 (l'agence : « gérer au mieux… les suivis », sans les encaissements ; puis « Les 4 boîtes ») :
   le GESTE à faire pour une gravure, un médaillon ou la marbrerie de Keskastel. Ce fichier ne lit et n'écrit rien : il dit, pour une ligne
   de suivi/, où elle va. Une urne : son parcours (PFURNE.etat : Journal et Planning), dans suivi/index.html.
     À nous     : appel · bon · dt · pose · rel
     On attend  : js · dtc · kes · fam · mon (monuments)
     fini       : terminé. Un monument posé en fait partie ici : le paiement ne se suit pas sur cet écran (l'agence, 23/12). Le tableau garde
                  « Posé, à encaisser », et la ligne reste dans Suivis › Keskastel › En attente › Terminés.
   Aucune ligne ouverte ne disparaît : ce qui n'est reconnu nulle part va dans « On attend ».
   Un monument « À contacter » n'est jamais un appel à la famille : pas de démarche commerciale sans son accord.
   PFGESTE.classer(r) → {g, ou:"nous"|"att"|"fini", s (une ligne), w (retard)}
   PFGESTE.meme(a, b) → même défunt : même NOM et même premier prénom, initiales seules ignorées
   PFGESTE.devis(texte) → la remarque dit que le devis n'est pas validé */
(function(){
 "use strict";
 var S=function(v){ return String(v===null||v===undefined?"":v).trim(); };
 var net=function(s){ return S(s).replace(/^[^\p{L}\d]+/u,""); };
 var devis=function(o){ return /devis\s+(à|a|pas|non|en)(\s|$)/i.test(S(o)); };
 function classer(r){
  var e=S(r.etape), a=net(r.action), n=function(g,s,w){ return {g:g,ou:"nous",s:s||"",w:!!w}; }, t=function(g,s,w){ return {g:g,ou:"att",s:s||"",w:!!w}; };
  var col=function(p){ var c=r.h.findIndex(function(x){ return S(x).toLowerCase().indexOf(p)===0; }); return c<0?"":S(r.tx[c]); }, dep=function(p){ var d=col(p); return /^\d\d?\/\d\d?/.test(d)?"depuis le "+d.slice(0,5):""; };
  if(r.done) return {g:"fini",ou:"fini",s:r.sub};
  /* 23/12 : la remarque dit que le devis n'est pas validé : on attend la famille, rien à envoyer (dev : le panneau garde le bon à portée) */
  if((r.t==="g"&&/bon à envoyer/i.test(e)||r.t==="m"&&/ébauche/i.test(e))&&devis(col("observation"))) return {g:"fam",ou:"att",s:(r.t==="g"?"gravure":"médaillon")+" · devis à valider",w:false,dev:true};
  if(r.t==="g"){
   if(/bon à envoyer/i.test(e)) return n("bon",r.lieu);
   if(r.fam||/famille à prévenir/i.test(e)) return n("appel","Gravure terminée");
   if(/chez js/i.test(e)) return r.late?n("rel","JS Gravure · "+(dep("commandée")||a),1):t("js",dep("commandée")||a);
   return t("js",a||"étape à choisir dans le tableau"); }
  if(r.t==="m"){
   if(/ébauche/i.test(e)) return r.late?n("rel","DT Céramique · "+a,1):n("dt",r.lieu);
   if(/à poser/i.test(e)) return n("pose",r.lieu);
   if(r.fam||/famille à appeler/i.test(e)) return n("appel","Médaillon posé");
   if(/chez dt/i.test(e)) return r.late?n("rel","DT Céramique · "+(dep("envoyé")||a),1):t("dtc",dep("envoyé")||a);
   return t("dtc",a||"étape à choisir dans le tableau"); }
  /* Marbrerie de Keskastel */
  if(r.src&&r.src.of) return r.late?n("rel","Keskastel · "+net(a.replace(/· relancer keskastel/i,"")).replace(/^En/,"en"),1):t("kes",a);
  if(/à encaisser/i.test(e)){ var p=col("posé le"); return {g:"fini",ou:"fini",s:"Monument posé"+(p?" le "+p.slice(0,5):"")}; }
  if(/à poser/i.test(e)) return r.late?n("rel","Keskastel · monument à poser",1):t("kes","monument à poser");
  if(/à contacter/i.test(e)) return /relancer keskastel/i.test(a)&&r.late?n("rel","Keskastel · Monument, 2 mois passés",1):t("mon",a);
  if(/contactée|devis envoyé/i.test(e)) return t("fam","monument · "+(/devis/i.test(e)?"devis envoyé":"elle réfléchit"),r.late);
  return t("mon",/pause/i.test(e)?"en pause":a||"étape à choisir dans le tableau"); }

 function mots(nom){ var c=window.PFAPPELS.couper(nom); return {n:c.n.slice().sort().join(" "),p:c.p.filter(function(x){ return x.length>1; })}; }
 function meme(a,b){ var x=mots(a), y=mots(b); return !!x.n&&x.n===y.n&&(x.p[0]||"")===(y.p[0]||""); }
 window.PFGESTE={devis:devis,classer:classer,meme:meme};
})();
