/* 29/12/2026 : le dernier moment pour demander à la mairie (lib/mairie-ouverte.js, lib/mairie-suivi.js).
   La porte qui ferme est vue ; au moindre doute (horaires absents, avec une remarque, mairie ou jour inconnus), silence. Noms et communes inventés.
   Lancer : node controle/mairie-ouverte.js */
global.window = global; global.document = { getElementById: () => null, addEventListener() {} };
try { global.localStorage = { getItem: () => null, setItem() {} }; } catch (e) {}
["feries", "scelles", "obseques-controle", "mairie-ouverte", "mairie-suivi"].forEach(f => require("../lib/" + f + ".js"));
let n = 0, ko = 0; const dit = (t, ok, vu) => { n++; if (!ok) { ko++; console.log("❌ " + t + " : " + JSON.stringify(vu)); } };
const O = PFOUVRE, d = (j, m, a, h, mi) => new Date(a, m - 1, j, h || 0, mi || 0), T = "Lun-Ven 8h-12h, 13h30-17h", net = s => String(s).replace(/\u00a0/g, " ");
const memes = (a, b) => (a ? +a : null) === (b ? +b : null);

/* les horaires */
dit("semaine simple", O.semaine("Lun-Jeu 8h-12h, 13h30-17h15 · Ven 8h-12h").J[0].length === 2 && O.semaine("Ven 8h-12h").J[4][0][1] === 720);
dit("remarque gardée", O.semaine("Lun 9h-11h (sur rendez-vous)").note === "sur rendez-vous");
dit("texte libre : pas compris", O.semaine("le matin") === null);

/* mercredi 30/12/2026, 14 h ; vendredi 1er janvier férié ; mise en bière samedi 2 à 10 h */
const mer = d(30, 12, 2026, 14), sam = d(2, 1, 2027, 10);
let r = O.dernier(T, mer, sam); dit("jour de l'An : dernière ouverture jeudi 17 h", memes(r.fin, d(31, 12, 2026, 17)) && O.utile(r, sam), r); dit("elle rouvre lundi", memes(r.rouvre, d(4, 1, 2027, 8)), r);
r = O.dernier("Mar 15h-17h30 · Jeu 10h-12h", d(31, 12, 2026, 12), sam); dit("petite mairie, plus rien d'ici là", r.fin === null && O.utile(r, sam) && memes(r.rouvre, d(5, 1, 2027, 15)), r);
r = O.dernier("Lun-Jeu 8h-12h", d(23, 12, 2026, 13), d(28, 12, 2026, 7)); dit("26 décembre et Noël sautés (droit local)", memes(r.fin, d(24, 12, 2026, 12)), r);
r = O.dernier(T, d(25, 3, 2027, 14), d(27, 3, 2027, 10)); dit("Vendredi saint férié en Moselle", memes(r.fin, d(25, 3, 2027, 17)), r);
r = O.dernier(T, d(11, 1, 2027, 9), d(14, 1, 2027, 10)); dit("semaine ordinaire : rien à dire", !O.utile(r, d(14, 1, 2027, 10)), r);
r = O.dernier(T, d(11, 1, 2027, 9), d(14, 1, 2027, 10)); dit("la mairie ouverte à l'heure dite", memes(r.fin, d(14, 1, 2027, 10)), r);
["", null, "Sur rendez-vous", "Lun 9h-11h (sauf vacances)", "Lun fermé", "24h/24, 7j/7"].forEach(h => dit("silence : " + h, O.dernier(h, mer, sam) === null));
dit("silence : jour passé", O.dernier(T, mer, d(29, 12, 2026, 10)) === null);

/* un dossier : quelle mairie, avant quoi */
const L = [{ c: "Behren-lès-Forbach", h: T, tel: "00" }, { c: "Exempleville", h: "Mer 14h-16h" }, { c: "Deux", h: T }, { c: "Deux", h: "Mer 8h-9h" }], M = O.chercheur(L);
const f = { Title: "Alix EXEMPLE", Obseques: "Inhumation", Repos: "Behren", Cimetiere: "Cimetière d'Exempleville", MEBDate: "02/01/2027", MEBHeure: "10:00", InhumLe: "02/01/2027", InhumA: "14:00" };
let x = O.dossier(f, ["fermeture du cercueil", "inhumation"], M, mer);
dit("deux mairies : la première qui ferme passe devant", x.mairie === "Exempleville" && memes(x.fin, d(30, 12, 2026, 16)), x);
dit("une seule demande : la sienne", O.dossier(f, ["fermeture du cercueil"], M, mer).mairie === "Behren-lès-Forbach");
dit("l'acte de décès seul ne presse pas", O.dossier(f, ["acte de décès"], M, mer) === null);
dit("mairie inconnue", O.dossier({ ...f, Repos: "Hôpital", Cimetiere: "Ailleurs" }, ["fermeture du cercueil", "inhumation"], M, mer) === null);
dit("deux mairies du même nom", O.dossier({ ...f, Cimetiere: "Deux" }, ["inhumation"], M, mer) === null);
dit("pas encore de jour", O.dossier({ ...f, MEBDate: "" }, ["fermeture du cercueil"], M, mer) === null);
dit("la mairie choisie à la main compte", O.dossier(f, ["fermeture du cercueil"], M, mer, "Exempleville").mairie === "Exempleville");
let p = O.phrase(O.dossier(f, ["fermeture du cercueil"], M, mer), mer);
dit("la phrase", net(p.titre) === "À demander avant demain 17 h" && net(p.suite) === "Mise en bière samedi à 10 h : la mairie de Behren-lès-Forbach n'ouvre plus entre-temps.", p);
p = O.phrase(O.dossier(f, ["inhumation"], M, mer), mer); dit("le jour même", net(p.court) === "aujourd'hui avant 16 h", p);
p = O.phrase(O.dossier(f, ["inhumation"], M, d(30, 12, 2026, 17)), d(30, 12, 2026, 17));
dit("fermée", p.ferme && net(p.titre) === "La mairie d'Exempleville n'ouvre plus avant l'inhumation" && /rouvre mercredi/.test(net(p.suite).replace(/ \d\d\/\d\d/, "")), p);
dit("sans heure, l'heure n'est pas inventée", net(O.phrase(O.dossier({ ...f, MEBHeure: "" }, ["fermeture du cercueil"], M, mer), mer).suite).startsWith("Mise en bière samedi : "));

/* la liste de l'accueil */
const dem = (h, q) => [{ Title: "Alix EXEMPLE", Etape: "MAI", Etat: "Fait", Motif: "ou=Behren-lès-Forbach;dem=fermeture du cercueil,inhumation", Quand: h.toISOString() }].concat(q || []);
const dansJ = n => { const j = new Date(); j.setHours(10, 0, 0, 0); j.setDate(j.getDate() + n); return j; }, jm = j => [j.getDate(), j.getMonth() + 1, j.getFullYear()].map(v => String(v).padStart(2, "0")).join("/");
/* une mairie ouverte seulement aujourd'hui, quel que soit le jour où ce contrôle tourne */
const J = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"], ouv = new Date(); while (PFFERIE.nom(ouv)) ouv.setDate(ouv.getDate() - 1);
const seul = O.chercheur([{ c: "Behren-lès-Forbach", h: J[new Date().getDay()] + " 0h-23h59", tel: "" }]), g = { ...f, Repos: "Behren", Cimetiere: "Behren", MEBDate: jm(dansJ(2)), InhumLe: jm(dansJ(2)) };
const B = (jou, m) => PFMAIRIE.aFaire({ info: [g], jou, mairies: m });
dit("sans horaires : comme avant", B([], null).length === 1 && !B([], null)[0].porte);
dit("pas encore demandé : la porte est dite", !!B([], seul)[0].porte);
const il = h => new Date(Date.now() - h * 36e5);
dit("demandé il y a 3 h, dernière ouverture aujourd'hui (ou plus aucune) : la ligne revient", B(dem(il(3)), seul).length === 1, B(dem(il(3)), seul));
dit("demandé il y a 1 h : on laisse la mairie répondre", B(dem(il(1)), seul).length === 0);
dit("demandé il y a 3 h, sans horaires : 2 jours, comme avant", B(dem(il(3)), null).length === 0);
dit("tout reçu : plus rien", B(dem(il(3), [{ Title: "Alix EXEMPLE", Etape: "MAI", Etat: "Fait", Motif: "recu=fermeture du cercueil,inhumation", Quand: il(1).toISOString() }]), seul).length === 0);

console.log(ko ? ko + " défaut(s) sur " + n : "✅ mairie ouverte : " + n + " contrôles");
process.exit(ko ? 1 : 0);
