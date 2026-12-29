/* Jours fériés avec leur nom, droit local d'Alsace-Moselle compris : Vendredi saint et 26 décembre (Code du travail, art. L3134-13).
   PFFERIE.nom(date) → "Noël", "Saint-Étienne"… ou "" un jour ordinaire.
   Les 6 jours où Le Républicain Lorrain ne paraît pas (sa boutique en ligne, « jours de non parution », lu le 29/12/2026) :
   PFFERIE.sansJournal("2027-01-01") → "le 1er janvier" ou "" · PFFERIE.parution("2027-01-01") → "2027-01-02", le premier jour où il paraît. */
(function(){
  var FIXES={"1-1":"Jour de l'An","5-1":"Fête du Travail","5-8":"8 mai 1945","7-14":"Fête nationale","8-15":"Assomption","11-1":"Toussaint","11-11":"11 novembre","12-25":"Noël","12-26":"Saint-Étienne"};
  var MOBILES={"-2":"Vendredi saint","1":"Lundi de Pâques","39":"Ascension","50":"Lundi de Pentecôte"};
  function paques(y){ var a=y%19, b=Math.floor(y/100), c=y%100, d=Math.floor(b/4), e=b%4, f=Math.floor((b+8)/25), g=Math.floor((b-f+1)/3), h=(19*a+b-d-g+15)%30,
      i=Math.floor(c/4), k=c%4, l=(32+2*e+2*i-h-k)%7, m=Math.floor((a+11*h+22*l)/451), n=h+l-7*m+114; return new Date(y,Math.floor(n/31)-1,n%31+1); }
  var SANS={"Jour de l'An":"le 1er janvier","Fête du Travail":"le 1er mai","Noël":"le 25 décembre","Assomption":"le 15 août","Lundi de Pâques":"le lundi de Pâques","Lundi de Pentecôte":"le lundi de Pentecôte"};
  var lire=function(t){ var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(t||""); return m?new Date(+m[1],m[2]-1,+m[3]):null; }, deux=function(n){ return String(n).padStart(2,"0"); };
  window.PFFERIE={nom:function(d){ var j=new Date(d.getFullYear(),d.getMonth(),d.getDate());
    return FIXES[(j.getMonth()+1)+"-"+j.getDate()]||MOBILES[Math.round((j-paques(j.getFullYear()))/864e5)]||""; },
    sansJournal:function(t){ var j=lire(t); return j?SANS[PFFERIE.nom(j)]||"":""; },
    parution:function(t){ var j=lire(t); if(!j) return t; while(SANS[PFFERIE.nom(j)]) j.setDate(j.getDate()+1); return j.getFullYear()+"-"+deux(j.getMonth()+1)+"-"+deux(j.getDate()); },
    /* la phrase à montrer : bloquante pour les 3 jours sûrs, à vérifier pour les 3 autres */
    alerte:function(t){ var q=PFFERIE.sansJournal(t); if(!q) return null; return /1er|25/.test(q)?{t:"err",m:"Le journal ne paraît pas "+q+" : choisissez un autre jour"}:{t:"warn",m:"Le journal ne paraît pas "+q+" d'habitude : à vérifier avec le service Carnet"}; }};
})();
