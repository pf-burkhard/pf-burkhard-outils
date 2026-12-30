/* 30/12/2026 : la commune d'un lieu, une seule fois pour toute l'appli (lib/scelles.js) : les scellés, la mairie à qui écrire, le laissez-passer.
   Le Habsterdick est à Stiring-Wendel (site de la Ville, Base adresse nationale), pas à Forbach ; un hôpital est dans sa ville ; un quartier dans sa commune ; au moindre doute, rien n'est deviné.
   Lancer : node controle/scelles.js */
global.window = global; global.document = { getElementById: () => null, addEventListener() {} };
try { global.localStorage = { getItem: () => null, setItem() {} }; } catch (e) {}
const fs = require("fs"), path = require("path"), ICI = path.resolve(__dirname, "..");
["feries", "cimetieres", "scelles", "avant-meb", "obseques-controle", "mairie-ouverte", "mairie-suivi"].forEach(f => require(path.join(ICI, "lib", f + ".js")));
let n = 0, ko = 0; const dit = (t, ok, vu) => { n++; if (!ok) { ko++; console.log("❌ " + t + (vu === undefined ? "" : " : " + JSON.stringify(vu))); } };

/* 1. chaque lieu dans sa commune, ou nulle part */
const LIEU = { "Behren": "Behren-lès-Forbach", "Forbach": "Forbach", "Habsterdick": "Stiring-Wendel", "Chambre funéraire d'Habsterdick": "Stiring-Wendel", "Chambre funéraire de Behren-lès-Forbach": "Behren-lès-Forbach", "Chambre funéraire PAX, Forbach": "Forbach",
  "Chambre mortuaire de l'hôpital Marie-Madeleine, Forbach": "Forbach", "Chambre mortuaire de SOS Santé (ex-Hospitalor), Saint-Avold": "Saint-Avold", "Chambre mortuaire de l'hôpital Mercy, Ars-Laquenexy": "Ars-Laquenexy", "Hôpital de Forbach": "Forbach",
  "Morgue de Morsbach": "Morsbach", "morgue Grosbliederstroff": "Grosbliederstroff", "Chambre funéraire municipale · Creutzwald": "Creutzwald", "Chambre funéraire de Bitche": "Bitche", "Église Saint-Rémi, Forbach": "Forbach", "12 rue des Roses, 57600 Forbach": "Forbach", "Forbach — Pax": "Forbach", "Œting": "Œting", "Stiring": "Stiring-Wendel",
  /* pas sûr : on demande */
  "12 rue de Forbach": "", "Route de Sarreguemines": "", "Chambre mortuaire de l'hôpital": "", "l'hôpital": "", "Chambre funéraire du Parc": "", "Chambre mortuaire de Hautepierre": "", "Bellevue": "", "Diefenbach": "", "Hôpital Exemple": "", "Puttelange": "", "Rémering": "", "Autre": "", "Hôpital": "", "": "" };
Object.keys(LIEU).forEach(l => dit("« " + l + " » → " + (LIEU[l] || "pas su"), PFSCEL.commune(l) === LIEU[l], PFSCEL.commune(l)));

/* 2. la case « Cimetière » : le quartier, sa commune */
const CIM = { "Habsterdick": "Stiring-Wendel", "Cimetière du Habsterdick": "Stiring-Wendel", "Cimetière de l'Est, Stiring-Wendel": "Stiring-Wendel", "Stiring": "Stiring-Wendel", "Gaubiving": "Folkling", "Cadenbronn": "Nousseviller-Saint-Nabor", "Marienau": "Forbach", "Pax": "Forbach", "Cimetière Pax": "Forbach", "Merlebach": "Freyming-Merlebach",
  "l'hopital": "", "L'Hôpital": "L'Hôpital", "Cimetière de L'Hôpital": "L'Hôpital", "Lixing-lès-Saint-Avold": "", "Puttelange": "Puttelange-aux-Lacs", "Rémering": "", "Lixing": "", "Guenviller — rue de Betting": "Guenviller", "Cimetière de la rue de Betting": "", "Porto (Portugal)": "" };
Object.keys(CIM).forEach(c => c !== "l'hopital" && dit("cimetière « " + c + " » → " + (CIM[c] || "pas su"), PFSCEL.cimetiere(c) === CIM[c], PFSCEL.cimetiere(c)));
dit("« l'hopital » tapé dans la case du cimetière : la commune", PFSCEL.cleCommune("l'hopital") === PFSCEL.cleCommune("L'Hôpital"));
/* chaque « Commune — Quartier » des bons de commande tombe dans sa commune, écrit en entier ou par son quartier quand il est connu */
const L = JSON.parse(/const CIM=(\[[^\]]*\])/.exec(fs.readFileSync(path.join(ICI, "commander.html"), "utf8"))[1]).filter(c => !/hors cimeti/.test(c)), faux = [];
L.forEach(c => { const [co, q] = c.split(" — "), k = PFSCEL.cleCommune(co); if (PFSCEL.cleCommune(c) !== k) faux.push(c); const s = q && PFSCEL.cimetiere(q); if (s && PFSCEL.cleCommune(s) !== k) faux.push(q + " → " + s); });
dit("les " + L.length + " cimetières des bons de commande", L.length > 90 && !faux.length, faux);
const SA = PFCIM.liste.filter(c => /Saint/.test(c)), ab = SA.filter(c => [c.replace(/Saint/g, "St"), "Cimetière de " + c.replace(/Saint-?/g, "St ").toUpperCase()].some(x => PFSCEL.cleCim(x) !== PFSCEL.norm(c))); dit("« St » écrit pour « Saint » : " + SA.length + " communes", SA.length > 2 && !ab.length, ab);
/* aucune commune de France n'est prise pour une autre : « Rémering » (57550) n'est pas « Rémering-lès-Puttelange ». Seule exception : Valette (Cantal), qui est chez nous un quartier de Hoste */
global.COMMUNES_FR = undefined; require("vm").runInThisContext(fs.readFileSync(path.join(ICI, "necro", "communes-fr.js"), "utf8"));
const FR = window.COMMUNES_FR || [], mel = FR.filter(c => c !== "Valette" && PFSCEL.cleCommune(c) !== PFSCEL.norm(c)); dit("aucune des " + FR.length + " communes n'est prise pour une autre", FR.length > 30000 && !mel.length, mel.slice(0, 8));

/* 3. les scellés, dans les deux sens (CGCT L. 2213-14 : transport hors de la commune où le corps est déposé, sans la famille) */
const S = (repos, cim, pf, notes, type) => PFSCEL.utile({ type: type || "Inhumation", repos, cim, pf, notes: notes || "" }).utile;
dit("Habsterdick puis Forbach, sans la famille : scellés", S("Habsterdick", "Forbach", "Non") === true);
dit("Habsterdick puis Stiring-Wendel : même commune, pas de scellés", S("Habsterdick", "Stiring-Wendel", "Non") === false);
dit("Habsterdick puis cimetière du Habsterdick : pas de scellés", S("Habsterdick", "Cimetière du Habsterdick", "Non") === false);
dit("Forbach puis Marienau : même commune, pas de scellés", S("Forbach", "Marienau", "Non") === false && S("Forbach", "Forbach — Pax", "Non") === false);
dit("la famille est présente : l'agence scelle, sans la police", S("Habsterdick", "Forbach", "Oui") === false);
dit("à l'hôpital de Forbach sur place, puis Behren sans la famille : scellés", S("Chambre mortuaire de l'hôpital Marie-Madeleine, Forbach", "Behren", "Non", "Avant mise en bière : Non") === true);
dit("à l'hôpital, lieu de la mise en bière pas noté : rien n'est deviné", S("Chambre mortuaire de l'hôpital Marie-Madeleine, Forbach", "Behren", "Non") === false);
dit("mise en bière ailleurs que là où il repose : c'est elle qui compte", S("Behren", "Behren", "Non", "Lieu de mise en bière : Habsterdick") === true && S("Behren", "Forbach", "Non", "Avant mise en bière : Behren → Forbach") === false);
dit("crémation : toujours", S("Habsterdick", "", "Oui", "", "Crémation") === true);

/* 4. la mairie : la fermeture là où le cercueil est fermé, l'inhumation à celle du cimetière */
const TT = ["fermeture du cercueil", "inhumation"], qui = (f, cim) => PFOUVRE.partage({ Obseques: "Inhumation", Notes: "", ...f }, TT, { cim: PFMAIRIE.communeCim(cim) }).map(y => y.ou + ":" + y.dem.join("+")).join(" | ");
dit("Habsterdick puis Forbach : deux mairies", qui({ Repos: "Habsterdick" }, "Forbach") === "Stiring-Wendel:fermeture du cercueil | Forbach:inhumation", qui({ Repos: "Habsterdick" }, "Forbach"));
dit("Habsterdick puis Stiring-Wendel : une seule", qui({ Repos: "Habsterdick" }, "Cimetière du Habsterdick") === "Stiring-Wendel:fermeture du cercueil+inhumation", qui({ Repos: "Habsterdick" }, "Cimetière du Habsterdick"));
dit("Behren puis Gaubiving : l'inhumation à Folkling", qui({ Repos: "Behren" }, "Gaubiving") === "Behren-lès-Forbach:fermeture du cercueil | Folkling:inhumation", qui({ Repos: "Behren" }, "Gaubiving"));
dit("fermé à l'hôpital de Forbach : la mairie de Forbach", qui({ Repos: "Chambre mortuaire de l'hôpital Marie-Madeleine, Forbach", Notes: "Avant mise en bière : Non" }, "Forbach") === "Forbach:fermeture du cercueil+inhumation", qui({ Repos: "Chambre mortuaire de l'hôpital Marie-Madeleine, Forbach", Notes: "Avant mise en bière : Non" }, "Forbach"));
const A = PFOUVRE.chercheur([{ c: "Freyming-Merlebach", h: "Lun 8h-12h" }, { c: "Merlebach", h: "Mar 8h-12h" }, { c: "Double", h: "a" }, { c: "Double", h: "b" }]);
const vide = { c: "Œting", h: "", tel: "" }, bonne = { c: "Oeting", h: "Lun 9h-12h", tel: "03 00 00 00 00" };
dit("la même mairie écrite deux fois : la ligne vide ne cache pas l'autre", [[vide, bonne], [bonne, vide]].every(l => ["Œting", "Oeting", "Cimetière d'Œting"].every(c => (PFOUVRE.chercheur(l)(c) || {}).h === "Lun 9h-12h")));
const RR = PFOUVRE.chercheur([{ c: "Rémering", h: "Lun 10h-12h" }, { c: "Rémering-lès-Puttelange", h: "Mar 9h-11h" }]);
dit("Rémering et Rémering-lès-Puttelange : chacune sa mairie", RR("Rémering").h === "Lun 10h-12h" && RR("Rémering-lès-Puttelange").h === "Mar 9h-11h" && RR("Cimetière de Rémering-lès-Puttelange").h === "Mar 9h-11h");
dit("une mairie annexe ne cache pas celle de la commune", (A("Merlebach") || {}).c === "Freyming-Merlebach" && A("Double") === null, A("Merlebach"));

/* 5. les lieux de la Nécro : aucune commune inventée (le reste a été comparé à la carte IGN le 30/12/2026) */
const N = fs.readFileSync(path.join(ICI, "necro", "index.html"), "utf8"), lieux = JSON.parse(/const ANNU=(\[.*?\]);?\s*\n/.exec(N)[1]), F = {}; FR.forEach(c => { F[PFSCEL.norm(c)] = 1; });
const inc = lieux.filter(x => x.c && x.c !== "Saarbrücken" && !F[PFSCEL.norm(x.c)]).map(x => x.l + " · " + x.c); dit("les " + lieux.length + " lieux de la Nécro ont une vraie commune", lieux.length > 300 && Object.keys(F).length > 30000 && !inc.length, inc.slice(0, 6));

console.log(ko ? ko + " défaut(s) sur " + n : "✅ la commune de chaque lieu : " + n + " contrôles"); process.exit(ko ? 1 : 0);
