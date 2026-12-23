/* Jours fériés avec leur nom, droit local d'Alsace-Moselle compris : Vendredi saint et 26 décembre (Code du travail, art. L3134-13).
   PFFERIE.nom(date) → "Noël", "Saint-Étienne"… ou "" un jour ordinaire. */
(function(){
  var FIXES={"1-1":"Jour de l'An","5-1":"Fête du Travail","5-8":"8 mai 1945","7-14":"Fête nationale","8-15":"Assomption","11-1":"Toussaint","11-11":"11 novembre","12-25":"Noël","12-26":"Saint-Étienne"};
  var MOBILES={"-2":"Vendredi saint","1":"Lundi de Pâques","39":"Ascension","50":"Lundi de Pentecôte"};
  function paques(y){ var a=y%19, b=Math.floor(y/100), c=y%100, d=Math.floor(b/4), e=b%4, f=Math.floor((b+8)/25), g=Math.floor((b-f+1)/3), h=(19*a+b-d-g+15)%30,
      i=Math.floor(c/4), k=c%4, l=(32+2*e+2*i-h-k)%7, m=Math.floor((a+11*h+22*l)/451), n=h+l-7*m+114; return new Date(y,Math.floor(n/31)-1,n%31+1); }
  window.PFFERIE={nom:function(d){ var j=new Date(d.getFullYear(),d.getMonth(),d.getDate());
    return FIXES[(j.getMonth()+1)+"-"+j.getDate()]||MOBILES[Math.round((j-paques(j.getFullYear()))/864e5)]||""; }};
})();
