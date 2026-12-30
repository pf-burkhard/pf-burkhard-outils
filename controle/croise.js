/* Contrôle de lib/croise.js : ce que disent le dossier, le Planning, le bon envoyé et la fiche imprimée d'un même défunt.
   Les vraies erreurs doivent se voir, et rien ne doit s'allumer pour rien. Lancer : node controle/croise.js   (noms inventés, rien n'est lu ni écrit) */
global.window = global;
["heure-partout", "mission-suivi", "crema-trajet", "avant-meb", "croise"].forEach(f => require("../lib/" + f + ".js"));
const C = window.PFCROISE, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
const NOW = new Date(2027, 0, 7, 17, 0), a = (h, m = 0, j = 8) => new Date(2027, 0, j, h, m).toISOString();
const base = () => ({ maintenant: NOW, jusqu: new Date(2027, 0, 8, 23, 59), moi: "Sacha DÉMO",
  info: { Title: "EXEMPLE Alix", Obseques: "Crémation", MEBDate: "08/01/2027", MEBHeure: "9h00", Repos: "Behren", Ceremonie: "Oui", CeremonieLe: "08/01/2027", CeremonieA: "10h30", CeremonieLieu: "église Saint-Rémi, Forbach", CremaLe: "08/01/2027", CremaA: "14h00", Crema: "Saint-Avold", Naissance: "12/05/1940", Notes: "Après la crémation : Columbarium" },
  plan: [{ _id: "1", TypeInter: "Mise en bière", Quand: a(9), Lieu: "Chambre funéraire de Behren-lès-Forbach", PorteursNoms: "Alex, Sam", Statut: "Prévu" }, { _id: "2", TypeInter: "Cérémonie", Quand: a(10, 30), Lieu: "église Saint Remi Forbach", PorteursNoms: "Alex, Sam", Statut: "Prévu" }, { _id: "3", TypeInter: "Crémation", Quand: a(14), Lieu: "Crématorium de Saint-Avold", PorteursNoms: "Luc", Statut: "Prévu" }],
  bon: { bons: { sta: { [C.BON.hr]: { v: "13h20", b: "" }, [C.BON.ha]: { v: "12h50", b: "" }, [C.BON.ne]: { v: "12/05/1940", b: "" }, [C.BON.ci]: { v: true, b: false } } }, partis: { sta: +new Date(2027, 0, 6, 11) } },
  J: [{ Etape: "N2", Etat: "Fait", Libelle: "Bon envoyé", Quand: a(11, 0, 6) }, { Etape: "FM", Etat: "Fait", Libelle: "Fiche de mission sortie", Motif: "Mise en bière", Quand: a(12, 0, 6), Preuve: JSON.stringify({ fiche: [["Mise en bière", a(9), "Behren", "Alex EXEMPLE, Sam"]] }) }] });
const voir = f => { const o = base(); f && f(o); return C.ecarts(o).map(r => r.id + (r.v.length ? " " + r.v.map(v => v.t.replace(/\u00a0/g, " ")).join(" / ") : "")); };
const caseBon = (o, k, v, b) => { o.bon.bons.sta[C.BON[k]] = { v, b: b || "" }; };

/* les vraies erreurs */
egal("bon refait : arrivée après le recueillement", voir(o => caseBon(o, "ha", "14h30")), ["bon:arrivee"]);
egal("bon : une autre heure que le dossier", voir(o => { caseBon(o, "hr", "14h20"); }), ["bon:heure 13 h 20 / 14 h 20"]);
egal("bon : un autre jour", voir(o => caseBon(o, "jr", "09/01/2027")), ["bon:jour ven. 8/01 / sam. 9/01"]);
egal("bon : année de naissance", voir(o => caseBon(o, "ne", "12/05/1941")), ["bon:naissance 12/05/1940 / 12/05/1941"]);
egal("bon : dispersion cochée, columbarium au dossier", voir(o => { caseBon(o, "ci", false); caseBon(o, "cd", true); }), ["bon:cendres Columbarium / Dispersion"]);
egal("lieu du défunt faux au Planning", voir(o => { o.plan[0].Lieu = "Chambre funéraire de Forbach"; }), ["Mise en bière:lieu Behren / Chambre funéraire de Forbach"]);
egal("heure différente", voir(o => { o.plan[2].Quand = a(14, 30); }), ["Crémation:quand 14 h / 14 h 30"]);
egal("jour différent", voir(o => { o.info.CeremonieLe = "09/01/2027"; }), ["Cérémonie:quand sam. 9/01, 10 h 30 / ven. 8/01, 10 h 30"]);
egal("le dossier dit demain, le Planning la semaine prochaine : vu aussi", voir(o => { o.plan[2].Quand = a(14, 0, 14); }), ["Crémation:quand ven. 8/01, 14 h / jeu. 14/01, 14 h"]);
egal("équipe changée après la fiche", voir(o => { o.plan[0].PorteursNoms = "Alex, Luc"; }), ["Mise en bière:gens Alex EXEMPLE, Sam / Alex, Luc"]);
egal("inhumation au Planning, crémation au dossier", voir(o => { o.plan[2].TypeInter = "Inhumation"; o.bon = null; }), ["genre"]);
egal("mise en bière après la cérémonie", voir(o => { o.info.MEBHeure = "11h"; o.plan[0].Quand = a(11); o.J = []; }), ["ordre"]);
egal("autre crématorium", voir(o => { o.plan[2].Lieu = "Crématorium de Sarrebruck"; o.bon = null; }), ["Crémation:lieu Saint-Avold / Crématorium de Sarrebruck"]);
egal("autre cimetière", voir(o => { o.info.Obseques = "Inhumation"; Object.assign(o.info, { Cimetiere: "Spicheren", InhumLe: "08/01/2027", InhumA: "14h" }); Object.assign(o.plan[2], { TypeInter: "Inhumation", Lieu: "Cimetière de Behren" }); o.bon = null; }), ["Inhumation:lieu Spicheren / Cimetière de Behren"]);

/* rien ne doit s'allumer */
egal("tout est juste", voir(), []);
egal("recueillement noté à l'heure de la crémation", voir(o => caseBon(o, "hr", "14h00")), []);
egal("heures écrites autrement", voir(o => { o.info.CremaA = "14:00"; caseBon(o, "hr", "13.20"); }), []);
egal("lieux écrits autrement, faute de frappe", voir(o => { o.plan[0].Lieu = "Behrn les Forbach"; o.info.Repos = "Chambre funéraire de Behren"; o.plan[1].Lieu = "Forbach"; o.plan[2].Lieu = "St Avold"; o.J = []; }).filter(x => !/Mise en bi/.test(x)), []);
egal("mise en bière ailleurs, écrit au dossier", voir(o => { o.info.Notes += " · Lieu de mise en bière : Hôpital de Forbach"; o.plan[0].Lieu = "Hôpital Forbach"; o.J = []; }), []);
egal("départ avant la mise en bière", voir(o => { o.info.Notes += " · Avant mise en bière : Hôpital de Forbach → Habsterdick"; o.info.Repos = "Hôpital de Forbach"; o.plan[0].Lieu = "Chambre funéraire de Stiring-Wendel"; o.J = []; }), []);
egal("elle repose à l'hôpital, mise en bière posée à Behren : un transfert, pas une contradiction", voir(o => { o.info.Repos = "Hôpital de Forbach"; o.info.Notes = String(o.info.Notes || "").replace(/(^|\n| · )Avant mise en bière[^·\n]*/, ""); o.J = []; }).filter(x => /lieu/.test(x)), []);
egal("cases vides", voir(o => { o.info.Naissance = ""; o.info.CremaA = ""; o.info.CeremonieLieu = ""; o.bon.bons.sta = {}; }), []);
egal("pas d'heure au Planning (minuit)", voir(o => { o.plan[2].Quand = a(0); o.bon = null; }), []);
egal("pas de bon, pas de fiche", voir(o => { o.bon = null; o.J = []; }), []);
egal("bon pas encore envoyé", voir(o => { caseBon(o, "hr", "16h"); o.bon.partis = {}; o.J = o.J.slice(1); }), []);
egal("mission faite", voir(o => { o.plan[0].Statut = "Fait"; o.plan[0].Lieu = "Forbach"; }), []);
egal("mission annulée", voir(o => { o.plan[1].Statut = "Annulé"; o.plan[1].Lieu = "Spicheren"; }), []);
egal("mission passée", voir(o => { o.maintenant = new Date(2027, 0, 8, 12); o.plan[0].Lieu = "Chambre funéraire de Forbach"; }), []);
egal("mission plus lointaine que demain", voir(o => { o.jusqu = new Date(2027, 0, 7, 23, 59); o.plan[2].Quand = a(15); }), []);
/* 29/12/2026 : ce qui se demande dès maintenant, et ce qui attend la veille (l'accueil, lib/demain-pret.js) : ici tout est dans deux semaines */
const loin = f => { const o = base(), j15 = d => new Date(+new Date(d) + 14 * 864e5).toISOString(); o.jusqu = new Date(2027, 2, 10); o.bon = null; o.J = []; ["MEBDate", "CeremonieLe", "CremaLe"].forEach(k => { o.info[k] = "22/01/2027"; }); o.plan.forEach(p => { p.Quand = j15(p.Quand); }); f && f(o); return C.ecarts(o).filter(r => C.aDire(r, new Date(2027, 0, 8, 23, 59))).map(r => r.id); };
egal("dans deux semaines, tout est juste", loin(), []);
egal("dans deux semaines, un autre jour : demandé tout de suite", loin(o => { o.info.CeremonieLe = "21/01/2027"; }), ["Cérémonie:quand"]);
egal("dans deux semaines, une autre heure : demandé tout de suite", loin(o => { o.info.CremaA = "15h00"; }), ["Crémation:quand"]);
egal("dans deux semaines, crémation ou inhumation : demandé tout de suite", loin(o => { o.plan[2].TypeInter = "Inhumation"; }), ["genre"]);
egal("dans deux semaines, un autre lieu ou une autre équipe : la veille", loin(o => { o.plan[0].Lieu = "Chambre funéraire de Forbach"; o.plan[2].Lieu = "Crématorium de Sarrebruck"; }), []);
egal("le plus proche des deux jours dit si c'est pour demain", (() => { const o = base(); o.jusqu = new Date(2027, 2, 10); o.plan[2].Quand = a(14, 0, 14); return +C.ecarts(o)[0].quand; })(), +new Date(a(14)));
egal("un jour déjà passé ne compte pas pour l'urgence", (() => { const o = base(); o.jusqu = new Date(2027, 2, 10); o.info.CremaLe = "05/01/2027"; return +C.ecarts(o)[0].quand; })(), +new Date(a(14)));

egal("deux lignes du même genre : c'est un doublon, pas une contradiction", voir(o => { o.plan.push(Object.assign({}, o.plan[2], { _id: "9", Quand: a(15) })); }), []);
egal("fiche sans sa trace (avant le 24/12)", voir(o => { delete o.J[1].Preuve; o.plan[0].PorteursNoms = "Luc"; }), []);
egal("anciennes cases de crémation, dossier passé en inhumation", voir(o => { o.info.Obseques = "Inhumation"; o.plan = o.plan.slice(0, 2); o.bon = null; }), []);

/* après le choix */
const chg = par => ({ Etape: "N0", Etat: "Info", Libelle: "Heure changée : crémation", Par: par, Quand: a(16, 0, 7), Motif: "type=Crémation;avant=" + a(15) + ";apres=" + a(14) });
const ren = (h, etat) => ({ Etape: "HEURE", Etat: etat || "Info", Libelle: C.ARENVOYER + " : recueillement 13 h 20", Quand: a(h, 0, 7) });
egal("le dossier a raison : bon à renvoyer, la case n'est plus comparée", voir(o => { caseBon(o, "hr", "14h20", C.MARQUE); o.J.push(ren(16)); }), ["bon:renvoi"]);
egal("bon renvoyé depuis : plus rien", voir(o => { caseBon(o, "hr", "14h20", C.MARQUE); o.J.push(ren(16)); o.bon.partis.sta = +new Date(2027, 0, 7, 16, 30); }), []);
/* une seule voix avec « Correction à envoyer » (lib/correction.js) */
const cor = (o, champs) => o.J.push({ Etape: "COR", Etat: "Fait", Libelle: "Correction envoyée : Crématorium de Saint-Avold", Motif: "dest=crema|Saint-Avold;champs=" + champs, Quand: a(12, 0, 7) });
egal("correction envoyée au crématorium : l'heure du vieux bon ne compte plus", voir(o => { caseBon(o, "hr", "14h20"); cor(o, "cre"); }), []);
egal("correction de l'heure : la naissance du bon reste comparée", voir(o => { caseBon(o, "ne", "12/05/1941"); cor(o, "cre"); }), ["bon:naissance 12/05/1940 / 12/05/1941"]);
egal("dit au téléphone, « C'est fait » : plus rien", voir(o => { o.J.push(ren(16, "Fait")); }), []);
egal("le bon avait raison : il ne se renvoie pas", voir(o => { o.bon.bons.sta = {}; const c = chg("Sacha DÉMO"); c.Motif += ";page=demain-bon"; o.J.push(c); }), []);
egal("heure changée par moi après l'envoi : bon à renvoyer", voir(o => { o.bon.bons.sta = {}; o.J.push(chg("Sacha DÉMO")); }), ["bon:renvoi"]);
egal("changée par un collègue : l'accueil le dit déjà", voir(o => { o.bon.bons.sta = {}; o.J.push(chg("Louis MODÈLE")); }), []);
egal("qui et quand, pour montrer la plus récente", (() => { const o = base(); o.info.CremaA = "15h00"; o.J.push(chg("Louis MODÈLE")); return C.ecarts(o)[0].v.map(v => v.par || ""); })(), ["", "Louis MODÈLE"]);

/* ce que l'appli ne voit pas, écrit ici pour ne pas le promettre */
egal("invisible : la même faute partout", voir(o => { o.info.Naissance = "12/05/1914"; caseBon(o, "ne", "12/05/1914"); }), []);

[["Hôpital de Forbach", "Chambre funéraire de Forbach", 0], ["Habsterdick", "Chambre funéraire de Stiring-Wendel", 1], ["église du Christ-Roi, Forbach", "église Saint-Rémi, Forbach", 0], ["Sarrebruck", "Crématorium de Saarbrücken", 1], ["Freyming", "Forbach", 0], ["", "Forbach", 1]].forEach(([x, y, oui]) => egal("« " + x + " » et « " + y + " »", C.memeLieu(x, y), !!oui));
if (fautes.length) { console.error("\n" + fautes.length + " défaut(s)"); process.exit(1); }
