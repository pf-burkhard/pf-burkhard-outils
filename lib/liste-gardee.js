/* 22/12/2026 (l'agence, maquette validée) : le nom du défunt s'affiche dès la 1re lettre, sans attendre la lecture de l'agence.
   La dernière liste « Dossiers » lue est gardée sur ce poste (12 h au plus) et sert d'avance à l'accueil et à « Tous les dossiers » ;
   la vraie liste est relue derrière, à chaque page, et la remplace. Seulement le nom, les dates, le cimetière, le type et l'agence : ni famille,
   ni téléphone. Poste plus relié à contact@ : la liste est effacée. Exemples et essais : rien n'est gardé.
     PFLISTE.garder(lignes Graph « Dossiers »)    PFLISTE.lire() → [{id, fields}] ou [] */
(function(){
 if(window.PFLISTE) return;
 var K="pfb_liste_dossiers", MAX=12*36e5, C=["Defunt","DateDeces","DateObseques","Cimetiere","NomNaissance","TypeObseques","Agence"];
 function jeu(){ try{ var q=new URLSearchParams(location.search); return q.has("demo")||q.has("test")||(!q.has("findemo")&&sessionStorage.getItem("pfb_demo")==="1"); }catch(e){ return true; } }
 function relie(){ for(var i=0;i<localStorage.length;i++) if(/login\.windows\.net|login\.microsoftonline/.test(localStorage.key(i))) return true; return false; }
 window.PFLISTE={
  garder:function(L){ if(jeu()) return; try{ localStorage.setItem(K,JSON.stringify({t:Date.now(),l:(L||[]).map(function(x){ var f=x.fields||{}, o={}; C.forEach(function(c){ if(f[c]) o[c]=f[c]; }); return {id:x.id,fields:o}; }).filter(function(x){ return x.fields.Defunt&&!/SUPPRIMER/i.test(x.fields.Defunt); })})); document.dispatchEvent(new Event("pfliste")); }catch(e){} },   /* « pfliste » : lib/chemin-accueil.js relit les agences */
  lire:function(){ if(jeu()) return []; try{ var g=JSON.parse(localStorage.getItem(K)||"null"); if(!g) return []; if(!relie()||!(Date.now()-g.t<MAX)){ localStorage.removeItem(K); return []; } return g.l||[]; }catch(e){ return []; } }
 };
})();
