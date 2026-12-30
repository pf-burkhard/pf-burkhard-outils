/* 29/12/2026 : le dernier moment pour demander à la mairie (lib/mairie-ouverte.js, lib/mairie-suivi.js).
   La porte qui ferme est vue ; au moindre doute (horaires absents, avec une remarque, mairie ou jour inconnus), silence. Noms et communes inventés.
   Lancer : node controle/mairie-ouverte.js */
global.window = global; global.document = { getElementById: () => null, addEventListener() {} };
try { global.localStorage = { getItem: () => null, setItem() {} }; } catch (e) {}
["feries", "scelles", "avant-meb", "obseques-controle", "mairie-ouverte", "mairie-suivi"].forEach(f => require("../lib/" + f + ".js"));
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


/* une heure de marge, samedi, pont, Vendredi saint */
r = O.dernier(T, mer, sam); dit("limite : une heure avant la fermeture", memes(r.lim, d(31, 12, 2026, 16)), r);
r = O.dernier("Jeu 15h-15h30", mer, sam); dit("créneau d'une demi-heure : limite à l'ouverture", memes(r.lim, d(31, 12, 2026, 15)), r);
const V = "Lun-Ven 8h-12h · Sam 9h-11h", jeu = d(14, 1, 2027, 9), lun = d(18, 1, 2027, 7);
r = O.dernier(V, jeu, lun); dit("samedi pas vérifié : pas compté, à confirmer", memes(r.fin, d(15, 1, 2027, 12)) && r.doute === "Samedi", r);
r = O.dernier(V, jeu, lun, true); dit("samedi vérifié par l'agence : compté", memes(r.fin, d(16, 1, 2027, 11)) && !r.doute, r);
r = O.dernier(T, d(5, 5, 2027, 9), d(8, 5, 2027, 10)); dit("pont de l'Ascension : pas compté", memes(r.fin, d(5, 5, 2027, 17)) && /pont/.test(r.doute), r);
r = O.dernier(T, d(25, 3, 2027, 14), d(29, 3, 2027, 10)); dit("Vendredi saint : à confirmer", memes(r.fin, d(25, 3, 2027, 17)) && r.doute === "Vendredi saint", r);

/* ce que l'agence a vérifié passe avant l'Annuaire */
const bs = O.ranger({ ec: "Ven 8h-12h", perm: "Sam 9h-11h", le: "29/12/2026", reste: "🔒 Scellés : par la mairie" }), bf = O.fiche(bs);
dit("rangé puis relu", bf.ec === "Ven 8h-12h" && bf.perm === "Sam 9h-11h" && bf.le === "29/12/2026" && bf.reste === "🔒 Scellés : par la mairie", bf);
dit("rien de vérifié : « Bon à savoir » reste pareil", O.ranger(O.fiche("Fermé en août")) === "Fermé en août");

/* où sera fermé le cercueil */
const lieu = x => O.lieu(x), D0 = { Obseques: "Crémation", Crema: "Saint-Avold" };
dit("repose chez nous", lieu({ ...D0, Repos: "Behren" }).commune === "Behren-lès-Forbach");
dit("transport avant : la commune d'arrivée", lieu({ ...D0, Repos: "Hôpital Exemple", Notes: "Avant mise en bière : Hôpital Exemple → Behren" }).commune === "Behren-lès-Forbach");
dit("lieu écrit à la main", lieu({ ...D0, Repos: "Behren", Notes: "Lieu de mise en bière : Chambre funéraire de Modèle-sur-Sarre" }).commune === "Modèle-sur-Sarre");
dit("à l'hôpital, rien de noté : on demande", lieu({ ...D0, Repos: "Hôpital Exemple" }).quoi === "lieu");
dit("pas de lieu : on demande", lieu(D0).quoi === "lieu");
dit("deux lieux différents : on demande", lieu({ ...D0, Repos: "Hôpital Exemple", Notes: "Avant mise en bière : Hôpital Exemple → Behren\nLieu de mise en bière : Forbach" }).quoi === "lieu");
["Départ du délai : procureur", "Départ du délai : étranger 28/12/2026", "Lieu de mise en bière : Domicile"].forEach(n => dit("pas de calcul : " + n, lieu({ ...D0, Repos: "Behren", Notes: n }).quoi === "main"));
dit("Sarrebruck : fermé en France, la commune est connue", lieu({ ...D0, Repos: "Behren", Crema: "Sarrebruck" }).commune === "Behren-lès-Forbach");
dit("fermé à Sarrebruck : hors de France", lieu({ ...D0, Repos: "Behren", Crema: "Sarrebruck", Notes: "Lieu de mise en bière : Sarrebruck" }).quoi === "hors");

/* un dossier : quelle mairie, avant quoi */
const L = [{ c: "Behren-lès-Forbach", h: T, tel: "00" }, { c: "Exempleville", h: "Mer 14h-16h" }, { c: "Deux", h: T }, { c: "Deux", h: "Mer 8h-9h" }, { c: "Remarque", h: "Lun 9h-11h (sauf vacances)" }, { c: "Vérifié", h: T, b: "État civil : Mer 9h-15h\nPermanence décès : Sam 9h-11h\nContrôlé le : 20/12/2026" }, { c: "Vieux", h: T, b: "État civil : Mer 9h-15h\nPermanence décès : Sam 9h-11h\nContrôlé le : 01/02/2026" }], M = O.chercheur(L);
const f = { Title: "Alix EXEMPLE", Obseques: "Inhumation", Repos: "Behren", Cimetiere: "Cimetière d'Exempleville", MEBDate: "02/01/2027", MEBHeure: "10:00", InhumLe: "02/01/2027", InhumA: "14:00" };
let x = O.dossier(f, ["fermeture du cercueil", "inhumation"], M, mer);
dit("deux mairies : la première qui ferme passe devant", x.mairie === "Exempleville" && memes(x.lim, d(30, 12, 2026, 15)), x);
dit("une seule demande : la sienne", O.dossier(f, ["fermeture du cercueil"], M, mer).mairie === "Behren-lès-Forbach");
dit("l'acte de décès seul ne presse pas", O.voir(f, ["acte de décès"], M, mer).length === 0);
const voir = (g, q, t, c) => (O.voir({ ...f, ...g }, q, t === undefined ? M : t, mer, c)[0] || {});
dit("mairie inconnue : horaires inconnus", voir({ Cimetiere: "Ailleurs" }, ["inhumation"]).k === "inconnu");
dit("Annuaire en panne : horaires inconnus, jamais ouvert", voir({}, ["inhumation"], null).k === "inconnu" && O.phrase(voir({}, ["inhumation"], null), mer).titre === "Horaires inconnus, appelez la mairie");
dit("deux mairies du même nom : inconnus", voir({ Cimetiere: "Deux" }, ["inhumation"]).k === "inconnu");
dit("horaires avec une remarque : montrée", /sauf vacances/.test(O.phrase(voir({ Cimetiere: "Remarque" }, ["inhumation"]), mer).suite));
dit("l'agence passe avant l'Annuaire", memes(voir({ Cimetiere: "Vérifié" }, ["inhumation"]).lim, null) === false && memes(voir({ Cimetiere: "Vérifié" }, ["inhumation"]).fin, d(30, 12, 2026, 15)) && /vérifiés/.test(O.phrase(voir({ Cimetiere: "Vérifié" }, ["inhumation"]), mer).note));
dit("contrôle de plus de 6 mois : de nouveau l'Annuaire, à confirmer", (y => memes(y.fin, d(31, 12, 2026, 17)) && !y.perm)(voir({ Cimetiere: "Vieux" }, ["inhumation"])));
dit("lieu pas noté : la question", voir({ Repos: "" }, ["fermeture du cercueil"]).k === "lieu");
dit("pas encore de jour : rien", O.voir({ ...f, MEBDate: "" }, ["fermeture du cercueil"], M, mer).length === 0);
dit("mairie choisie à la main, pas la bonne : dit", voir({}, ["fermeture du cercueil"], undefined, "Exempleville").k === "autre");
let p = O.phrase(O.dossier(f, ["fermeture du cercueil"], M, mer), mer);
dit("la phrase", net(p.titre) === "À demander avant demain 16 h" && net(p.suite) === "Mise en bière samedi à 10 h : la mairie de Behren-lès-Forbach n'ouvre plus entre-temps." && /à confirmer/.test(p.note), p);
p = O.phrase(O.dossier(f, ["inhumation"], M, mer), mer); dit("le jour même", net(p.court) === "aujourd'hui avant 15 h", p);
p = O.phrase(O.dossier(f, ["inhumation"], M, d(30, 12, 2026, 15, 20)), d(30, 12, 2026, 15, 20)); dit("dernière heure : tout de suite", p.titre === "À demander tout de suite" && /^La mairie ferme à 16/.test(net(p.suite)), p);
p = O.phrase(O.dossier({ ...f, Cimetiere: "Vérifié" }, ["inhumation"], M, d(30, 12, 2026, 17)), d(30, 12, 2026, 17));
dit("fermée : la permanence et l'interdit", p.ferme && /permanence décès \(Sam 9h-11h\)\. Sans autorisation reçue, ne pas fermer le cercueil et ne pas confirmer l'heure\.$/.test(p.suite), p);
dit("cimetière pas reconnu : sa commune est demandée", (z => z.titre === "Mairie du cimetière à trouver" && /« Lixing » n'est pas dans l'Annuaire/.test(z.suite))(O.phrase({ k: "cim", cim: "Lixing" }, mer)));
dit("sans heure, l'heure n'est pas inventée", net(O.phrase(O.dossier({ ...f, MEBHeure: "" }, ["fermeture du cercueil"], M, mer), mer).suite).startsWith("Mise en bière samedi : "));

/* Sarrebruck : la fermeture jusqu'à la mise en bière, jamais jusqu'à la crémation */
const sb = { ...D0, Crema: "Sarrebruck", Repos: "Behren", MEBDate: "02/01/2027", MEBHeure: "10:00", CremaLe: "08/01/2027", CremaA: "9:00" }, vs = O.voir(sb, ["fermeture du cercueil", "crémation"], M, mer);
dit("Sarrebruck : la fermeture est calculée, le reste à vérifier", vs.map(y => y.k).join() === "porte,sar" && vs[0].quoi === "la mise en bière", vs);
dit("fermé hors de France : aucun rappel", O.voir({ ...sb, Notes: "Lieu de mise en bière : Sarrebruck" }, ["fermeture du cercueil", "crémation"], M, mer).length === 0);

/* un mail par mairie */
const TT = ["acte de décès", "acte international", "fermeture du cercueil", "inhumation"], pt = (o, q, g) => O.partage({ ...f, ...g }, q || TT, { deces: "Behren-lès-Forbach", ...o }).map(y => y.ou + ":" + y.dem.join("+")).join(" | ");
dit("deux mairies, deux mails", pt({ cim: "Exempleville" }) === "Behren-lès-Forbach:acte de décès+acte international+fermeture du cercueil | Exempleville:inhumation", pt({ cim: "Exempleville" }));
dit("même mairie, un seul mail", pt({ cim: "Behren" }).split("|").length === 1);
dit("cimetière pas reconnu, un seul mail", pt({ cim: "" }).split("|").length === 1);
dit("décès ailleurs : l'acte d'abord, à la mairie du décès", pt({ cim: "Forbach", deces: "Forbach" }) === "Forbach:acte de décès+acte international+inhumation | Behren-lès-Forbach:fermeture du cercueil", pt({ cim: "Forbach", deces: "Forbach" }));
dit("trois mairies", pt({ cim: "Exempleville", deces: "Forbach" }).split("|").length === 3);
dit("lieu de fermeture inconnu : l'acte seul est placé", pt({ cim: "Exempleville" }, TT, { Repos: "" }) === "Behren-lès-Forbach:acte de décès+acte international | :fermeture du cercueil+inhumation", pt({ cim: "Exempleville" }, TT, { Repos: "" }));
dit("commune du décès inconnue : l'acte n'est dans aucun mail", pt({ cim: "Exempleville", deces: "" }) === "Behren-lès-Forbach:fermeture du cercueil | Exempleville:inhumation", pt({ cim: "Exempleville", deces: "" }));
dit("commune du décès inconnue, l'acte seul : aucun mail", pt({ deces: "" }, ["acte de décès"]) === "");
dit("décès hors de France, Sarre comprise", ["Sarrebruck", "Saarbrücken", "Völklingen", "Homburg", "Luxembourg", "Berlin (Allemagne)"].every(O.etranger), ["Sarrebruck", "Saarbrücken", "Völklingen", "Homburg", "Luxembourg", "Berlin (Allemagne)"].filter(x => !O.etranger(x)));
dit("nos communes ne sont pas à l'étranger", !["Sarreguemines", "Sarrebourg", "Sarralbe", "Sarre-Union", "Sarrewerden", "Sarreinsming", "Forbach", "Hombourg-Haut", "Modèle-sur-Sarre", "Freyming-Merlebach", "Neunkirchen-lès-Bouzonville"].some(O.etranger), ["Sarreguemines", "Sarrebourg", "Sarre-Union", "Modèle-sur-Sarre", "Neunkirchen-lès-Bouzonville"].filter(O.etranger));
dit("la commune du cimetière", PFMAIRIE.communeCim("Cimetière Sainte-Croix de Exempleville", M) === "Exempleville" && PFMAIRIE.communeCim("Ailleurs", M) === "");

/* la liste de l'accueil : le jour est donné, le contrôle dit pareil n'importe quand */
const vrai = Date, fixe = +d(13, 1, 2027, 11); global.Date = class extends vrai { constructor(...a) { a.length ? super(...a) : super(fixe); } static now() { return fixe; } };   /* mercredi 13/01/2027, 11 h */
const dem = (h, ou, q) => [{ Title: "Alix EXEMPLE", Etape: "MAI", Etat: "Fait", Motif: "ou=" + (ou || "Behren-lès-Forbach") + ";dem=fermeture du cercueil,inhumation", Quand: h.toISOString() }].concat(q || []);
const seul = O.chercheur([{ c: "Behren-lès-Forbach", h: "Mer 8h-17h", tel: "" }]), g = { ...f, Cimetiere: "Behren", MEBDate: "15/01/2027", InhumLe: "15/01/2027" };
const B = (jou, m, i) => PFMAIRIE.aFaire({ info: [i || g], jou, mairies: m }), il = h => new Date(fixe - h * 36e5);
dit("sans horaires lus : comme avant", B([], null).length === 1 && !B([], null)[0].porte);
dit("Annuaire en panne, dans 2 jours : horaires inconnus", (B([], () => null)[0].porte || {}).k === "inconnu");
dit("pas encore demandé : la porte est dite", (B([], seul)[0].porte || {}).k === "porte");
dit("demandé il y a 3 h, dernière ouverture aujourd'hui : la ligne revient", B(dem(il(3)), seul).length === 1, B(dem(il(3)), seul));
dit("demandé il y a 1 h : on laisse la mairie répondre", B(dem(il(1)), seul).length === 0);
dit("demandé il y a 3 h, sans horaires : 2 jours, comme avant", B(dem(il(3)), null).length === 0 && B(dem(il(3)), () => null).length === 0);
dit("tout reçu : plus rien", B(dem(il(3), "", [{ Title: "Alix EXEMPLE", Etape: "MAI", Etat: "Fait", Motif: "recu=fermeture du cercueil,inhumation", Quand: il(1).toISOString() }]), seul).length === 0);
const ch = { ...g, Repos: "Forbach" };
dit("le lieu a changé après la demande : dit", (y => y.k === "chg" && y.ou === "Forbach" && y.dem.join() === "fermeture du cercueil")(B(dem(il(3)), seul, ch)[0] || {}));
dit("« C'est voulu » : plus rien", B(dem(il(1), "", [{ Title: "Alix EXEMPLE", Etape: "MAI", Etat: "Fait", Motif: "lieu=Forbach", Quand: il(0.5).toISOString() }]), seul, ch).length === 0);
/* deux mairies : le mail oublié reste, chaque réponse va à la bonne mairie */
const mail = (h, ou, q, x) => ({ Title: "Alix EXEMPLE", Etape: "MAI", Etat: "Fait", Motif: "ou=" + ou + ";dem=" + q, Quand: il(h).toISOString(), ...x }), g2 = { ...g, Cimetiere: "Exempleville" }, B2 = (j, i) => B(j, O.chercheur([{ c: "Behren-lès-Forbach", h: T }, { c: "Exempleville", h: T }]), i || g2)[0] || {};
dit("rien d'envoyé : deux mails prêts", (B2([]).deux || []).length === 2);
const coche = (p, i) => { const x = B([], seul, { ...(i || g2), PresenceFamille: p })[0]; return x.L.includes("scellés") && (!x.deux.length || x.deux.some(y => y.ou === "Behren-lès-Forbach" && y.dem.includes("scellés"))); };
dit("scellés cochés d'avance : hors commune et sans la famille, jamais autrement", coche("Non") && !coche("Oui") && !coche("") && !coche("Non", g));
let y2 = B2([mail(1, "Behren-lès-Forbach", "acte de décès,fermeture du cercueil")]);
dit("le 2e mail pas parti : la ligne reste", y2.k === "env" && y2.u.dem.join() === "inhumation" && y2.u.ou === "Exempleville", y2);
dit("l'acte seul est parti : la fermeture reste, à la bonne mairie", (z => z.k === "env" && z.u.dem[0] === "fermeture du cercueil" && z.u.ou === "Behren-lès-Forbach")(B2([mail(1, "Forbach", "acte de décès")])), B2([mail(1, "Forbach", "acte de décès")]));
const deuxM = [mail(80, "Behren-lès-Forbach", "acte de décès,fermeture du cercueil"), mail(1, "Exempleville", "inhumation")];
dit("les 2 sont partis : seule l'ancienne se relance", (z => z.k === "rel" && z.R.ou === "Behren-lès-Forbach" && z.R.reste.length === 2)(B2(deuxM)), B2(deuxM));
y2 = B2([mail(1, "Behren-lès-Forbach", "fermeture du cercueil;acte=plus"), mail(1, "Exempleville", "inhumation;acte=plus")]);
dit("commune du décès manquante : l'acte est rappelé", y2.k === "env" && y2.u.dem.join() === "acte de décès,acte international" && y2.u.ou === "" && /acte de décès/.test(y2.u.dit), y2);
dit("l'acte est parti ensuite : plus rien", !B2([mail(2, "Behren-lès-Forbach", "fermeture du cercueil;acte=plus"), mail(1, "Exempleville", "inhumation;acte=plus"), mail(1, "Forbach", "acte de décès")]).k);
dit("demandé par un autre moyen : compte comme demandé", !B2([mail(1, "Behren-lès-Forbach", "acte de décès,fermeture du cercueil;moyen=en ligne"), mail(1, "Exempleville", "inhumation")]).k);
dit("« Déjà fait » : plus rien", !B2([mail(1, "Behren-lès-Forbach", "fermeture du cercueil"), { Title: "Alix EXEMPLE", Etape: "MAI", Etat: "Fait", Motif: "fait=1", Quand: il(0.5).toISOString() }]).k);
dit("un seul mail, même commune : comme avant", !B(dem(il(1)), seul).length);
global.Date = vrai;

console.log(ko ? ko + " défaut(s) sur " + n : "✅ mairie ouverte : " + n + " contrôles");
process.exit(ko ? 1 : 0);
