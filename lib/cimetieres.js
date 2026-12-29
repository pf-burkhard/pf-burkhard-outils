/* 16/12/2026 (l'agence : « les cimetières ne sont pas référencés ») : la liste des cimetières de l'Annuaire (page Nécro, ANNU, 🪦),
   pour proposer et écrire partout le même nom : « behren » → « Behren-lès-Forbach » → « Cimetière de Behren-lès-Forbach ».
   PFCIM.liste : les communes · PFCIM.commune(v) : le nom juste (ou v tel quel) · PFCIM.nom(v) : « Cimetière de … ».
   29/12/2026 (l'agence : « suivie de l'inhumation au cimetière communal, pour pas faire de répétition ») : PFCIM.communal(cimetière, commune de la cérémonie)
   = vrai quand c'est la même commune ET qu'elle n'a qu'un cimetière ; ailleurs le nom reste, la famille ne doit pas se tromper d'endroit. */
(function(){ if(window.PFCIM) return;
 var L=["Alsting","Altrippe","Altviller","Barst","Behren-lès-Forbach","Béning-lès-Saint-Avold","Berviller-en-Moselle","Betting","Biding","Blies-Ébersing","Blies-Guersviller","Bliesbruck","Bousbach","Cappel","Carling","Cocheren","Creutzwald","Diebling","Diesen","Diffembach-lès-Hellimer","Ernestviller","Etzling","Falck","Farébersviller","Farschviller","Folkling","Folschviller","Forbach","Frauenberg","Freyming-Merlebach","Grosbliederstroff","Grundviller","Guebenhouse","Guenviller","Guerting","Ham-sous-Varsberg","Hambach","Henriville","Herbitzheim","Hilsprich","Holving","Hombourg-Haut","Hoste","Hundling","Ippling","Kerbach","L'Hôpital","Lachambre","Laning","Leyviller","Lixing-lès-Rouhling","Longeville-lès-Saint-Avold","Loupershouse","Macheren","Maxstadt","Merten","Metzing","Morsbach","Neufgrange","Nousseviller-Saint-Nabor","Œting","Petite-Rosselle","Porcelette","Puttelange-aux-Lacs","Rémelfing","Rémering-lès-Puttelange","Richeling","Rosbruck","Rouhling","Saint-Avold","Saint-Jean-Rohrbach","Sarralbe","Sarreguemines","Sarreinsming","Schœneck","Seingbouse","Siltzheim","Spicheren","Stiring-Wendel","Tenteling","Théding","Vahl-Ebersing","Valmont","Wiesviller","Willerwald","Wittring","Wœlfling-lès-Sarreguemines","Woustviller","Zetting"];
 /* les communes qui ont plusieurs cimetières (même liste que les bons de commande) */
 var PLUSIEURS=["Barst","Creutzwald","Farébersviller","Folkling","Forbach","Freyming-Merlebach","Guenviller","Hombourg-Haut","Hoste","Lachambre","Macheren","Nousseviller-Saint-Nabor","Puttelange-aux-Lacs","Saint-Avold","Sarreguemines","Seingbouse","Stiring-Wendel","Zetting"];
 function cle(t){ return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9]+/g," ").trim(); }
 function commune(v){ var s=String(v||"").trim().replace(/^cimeti[èe]re\s+(communal\s+)?(de\s+|d[’']\s*)?/i,""); if(!s) return "";
  var k=cle(s), ex=L.filter(function(c){ return cle(c)===k; }); if(ex.length) return ex[0];
  var deb=L.filter(function(c){ return cle(c).indexOf(k+" ")===0; }); if(deb.length===1) return deb[0];
  return s.charAt(0).toUpperCase()+s.slice(1); }
 function nom(v){ var c=commune(v); if(!c) return ""; return "Cimetière "+(/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(c)?"d'":"de ")+c; }
 function communal(cim,com){ var k=cle(commune(cim)); return !!k&&k===cle(commune(com))&&!PLUSIEURS.some(function(c){ return cle(c)===k; }); }
 window.PFCIM={liste:L,commune:commune,nom:nom,communal:communal};
})();
