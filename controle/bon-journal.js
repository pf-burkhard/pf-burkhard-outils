/* Contrôle du bon du journal (lib/bon-journal.js) : une vraie différence est vue, et rien n'est dit quand tout colle ou quand la lecture est douteuse.
   Lancer : node controle/bon-journal.js   (noms inventés, rien n'est lu ni écrit) */
global.window = global;
for (const f of ["nom-cherche", "feries", "obseques-controle", "sarrebruck", "bon-journal"]) require("../lib/" + f + ".js");
const B = window.PFBON, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };

const page1 = (o = {}) => "Site : www.libramemoria.com\nlundi 4 mai 2026\n990000001\n· Origine de saisie Back Office\n· N° d’ordre " + (o.num || "990000001") + "\n· Type d’avis " + (o.type || "Avis de Décès") + "\n· Date(s) de parution " + (o.paru || "06/05/2026") + "\n" + (o.photo ? "· Forfait photo\n" : "") + "· Montant Total (HT)\n";
const AVIS = "STIRING-WENDEL - FORBACH\nNous avons la profonde tristesse de vous faire part du décès de\n.\nMadame Alix EXEMPLE\nnée MODÈLE.\nsurvenu le 2 mai 2026, à l’âge de\n85 ans.\nLa cérémonie religieuse sera célébrée le vendredi 8\nmai 2026, à 14 h 30, en l’église Saint-François de Stiring-\nWendel, suivie de l’inhumation au cimetière communal.\nMadame EXEMPLE repose à la chambre funéraire, à partir de mardi, 10 h.\nDe la part de :\nMadame Camille DÉMO, née EXEMPLE, sa fille ;\nMonsieur Sacha EXEMPLE, son fils.\nPF Burkhard\n";
const DOS = { id: 7, fields: { Title: "Alix EXEMPLE", Civilite: "Madame", NeeNom: "Modèle", Naissance: "03/03/1941", Deces: "02/05/2026", Ceremonie: "Oui", CeremonieLieu: "Église Saint-François · Stiring-Wendel", CeremonieLe: "08/05/2026", CeremonieA: "14h30", Obseques: "Inhumation" } };
const AUTRES = [{ id: 1, fields: { Title: "Louis MODÈLE", Ceremonie: "Oui", CeremonieLieu: "Église Saint-Rémi · Forbach" } }, { id: 2, fields: { Title: "Sacha DÉMO", Ceremonie: "Oui", CeremonieLieu: "Église Saint-Blaise · Behren" } }, { id: 3, fields: { Title: "Anne DÉMO", Ceremonie: "Oui", CeremonieLieu: "Église Saint-Rémi · Kerbach" } }];
const bon = (texte, o) => Object.assign(B.lire([page1(o), "conditions générales", texte || AVIS]), { recu: (o || {}).recu || "2026-05-04T10:00:00Z" });
const LE = new Date(2026, 4, 5, 9), voir = (b, f, jou, le) => B.lignes([].concat(b), AUTRES.concat({ id: 7, fields: Object.assign({}, DOS.fields, f) }), jou || [], le || LE).flatMap(l => l.E.map(e => e.k));

const L = bon();
egal("le bon est lu : numéro, parution, photo", [L.num, L.paru, L.photo, L.avis], ["990000001", ["2026-05-06"], false, true]);
egal("la bonne personne, pas la famille", L.noms, [{ nom: "Alix EXEMPLE", nee: "MODÈLE", h: false }]);
egal("décès, âge, jour, heure et lieu, mots coupés recollés", [L.deces.map(x => x.j), L.age, L.cer.dates.map(x => x.j), L.cer.heures, L.cer.lieu], [["2026-05-02"], 85, ["2026-05-08"], ["14:30"], "église Saint-François de Stiring-Wendel"]);
egal("la famille avant le défunt : on trouve quand même le défunt", bon("FORBACH\nMadame Camille DÉMO, sa fille ;\nMonsieur Sacha EXEMPLE,\nson fils ;\nont la douleur de vous faire part du décès de\nMadame Alix EXEMPLE\nnée MODÈLE\nsurvenu le 2 mai 2026.\n").noms.map(x => x.nom), ["Alix EXEMPLE"]);

egal("tout colle : rien", voir(bon()), []);
egal("mêmes choses écrites autrement : rien", voir(bon(AVIS.replace("14 h 30", "14h30").replace("vendredi 8\nmai 2026", "vendredi 8 mai").replace("Saint-François", "St-François").replace("à l’âge de\n85 ans", "dans sa 86e année")), { CeremonieA: "14:30", Deces: "2026-05-02", CeremonieLieu: "Eglise St François, Stiring-Wendel" }), []);
egal("jamais le culte", voir(bon(AVIS.replace("La cérémonie religieuse", "Le culte protestant").replace("sera célébrée", "sera célébré")), {}), []);
egal("heure", voir(bon(), { CeremonieA: "15h30" }), ["heure"]);
egal("jour", voir(bon(), { CeremonieLe: "07/05/2026" }), ["jour"]);
egal("jour de la semaine faux", voir(bon(AVIS.replace("vendredi 8", "jeudi 8"))), ["semaine"]);
egal("date du décès", voir(bon(), { Deces: "03/05/2026" }), ["deces"]);
egal("âge", voir(bon(), { Naissance: "03/03/1942" }), ["age"]);
egal("nom de naissance", voir(bon(), { NeeNom: "MODÈLES" }), ["nee"]);
egal("prénom mal écrit, reconnu par les dates", voir(bon(AVIS.replace("Madame Alix EXEMPLE", "Madame Alice EXEMPLE"))), ["nom"]);
egal("autre église, même commune", voir(bon(), { CeremonieLieu: "Église du Christ-Roi · Stiring-Wendel" }), ["lieu"]);
egal("même saint, autre commune", voir(bon(AVIS.replace("Saint-François de Stiring-\nWendel", "Saint-Rémi de Kerbach")), { CeremonieLieu: "Église Saint-Rémi · Forbach" }), ["lieu"]);
egal("commune écrite en court : rien", voir(bon(AVIS.replace("Saint-François de Stiring-\nWendel", "Saint-Blaise de Behren")), { CeremonieLieu: "Église Saint-Blaise · Behren-lès-Forbach" }), []);
egal("un quartier au lieu de la commune : rien", voir(bon(AVIS.replace("de Stiring-\nWendel", "du Habsterdick"))), []);
egal("une case vide dans le dossier : rien", voir(bon(), { NeeNom: "", Naissance: "", Deces: "", CeremonieLe: "", CeremonieA: "", CeremonieLieu: "" }), []);
egal("pas de cérémonie dans le dossier : rien", voir(bon(), { Ceremonie: "Non", Obseques: "Crémation" }), []);
egal("inconnu de l'appli : rien", B.lignes([bon(AVIS.replace("Alix EXEMPLE", "Rose SPÉCIMEN"))], AUTRES, [], LE).length, 0);

const dem = m => [{ Title: "Alix EXEMPLE", Etape: "NECRO", Etat: "Fait", Libelle: "Avis mortuaire envoyé à Libra Memoria", Motif: m, Quand: "2026-05-04T08:00:00Z" }];
egal("parution et photo comme demandé : rien", voir(bon(null, { photo: 1 }), {}, dem("parution du 06/05/2026 · avec photo")), []);
egal("photo oubliée", voir(bon(), {}, dem("parution du 06/05/2026 · avec photo")), ["photo"]);
egal("mauvais jour de parution", voir(bon(), {}, dem("parution du 07/05/2026 · sans photo")), ["paru"]);
egal("paraît après la cérémonie", voir(bon(null, { paru: "09/05/2026" })), ["apres"]);
egal("déjà paru : trop tard, rien", voir(bon(), { CeremonieA: "15h30" }, [], new Date(2026, 4, 6, 7)), []);
egal("remerciements : jamais comparés", voir(bon(null, { type: "Remerciements" }), { CeremonieA: "15h30" }), []);

const vieux = bon(AVIS.replace("14 h 30", "15 h 30")), refait = bon(null, { recu: "2026-05-04T10:12:00Z" });
egal("un bon refait remplace l'ancien, dans les deux ordres", [voir([vieux, refait]), voir([refait, vieux])], [[], []]);
const l = B.lignes([vieux], AUTRES.concat(DOS), [], LE)[0], note = m => [{ Title: "Alix EXEMPLE", Etape: "BON", Etat: "Fait", Motif: "avis=990000001;" + m }];
egal("« le journal est juste » : plus jamais demandé pour la même chose", voir([vieux], {}, note("juste=" + l.id)), []);
egal("correction envoyée : plus demandée", voir([vieux], {}, note("cor=" + l.id + "." + l.recu)), []);
egal("le nouveau bon garde la faute : redemandée", voir([Object.assign({}, vieux, { recu: "2026-05-04T11:00:00Z" })], {}, note("cor=" + l.id + "." + l.recu)), ["heure"]);
const M = B.mail(l, l.E);
egal("le mail dit quel avis, ce qui est faux et ce qu'il faut écrire", [/AVIS N° 990000001/.test(M.objet), /06\/05\/2026/.test(M.objet), /<s>15 h 30<\/s>/.test(M.html), /<b>14 h 30<\/b>/.test(M.html)], [true, true, true, true]);

/* tout colle : une personne relit le bon une fois (la photo et la famille ne sont comparées par personne d'autre) */
const nb = (b, jou) => B.lignes([].concat(b), AUTRES.concat(DOS), jou || [], LE).length, juste = bon(), J1 = B.lignes([juste], AUTRES.concat(DOS), [], LE)[0];
egal("tout colle : une ligne à relire, sans différence", [nb(juste), J1.E.length], [1, 0]);
egal("« C'est bon » : la ligne part", nb(juste, note("vu=" + J1.recu)), 0);
egal("correction libre envoyée : la ligne part", nb(juste, note("cor=libre." + J1.recu)), 0);
egal("un nouveau bon arrive : à relire de nouveau", nb(bon(null, { recu: "2026-05-04T15:00:00Z" }), note("vu=" + J1.recu)), 1);
egal("une différence passe devant un bon juste", B.lignes([juste, Object.assign({}, vieux, { num: "990000002" })], AUTRES.concat(DOS), [], LE).map(x => x.E.length), [1, 0]);
egal("correction libre : le texte tapé, sans tableau vide", [/La photo est trop sombre<br>Merci/.test(B.mail(J1, [], "La photo est trop sombre\nMerci").html), /<table/.test(B.mail(J1, [], "x").html)], [true, false]);

/* le lien porte le n° du DOSSIER ; le n° de la ligne Info de dossier ouvrirait un autre défunt */
const X = B.dossier({ id: 41, fields: { Title: "Alix EXEMPLE", DossierID: 12, Ceremonie: "Oui", CeremonieLe: "08/05/2026" } });
egal("« Ouvrir l'Info de dossier » ouvre le bon défunt, au bon endroit", B.versInfo(X, [{ k: "heure" }], {}), "info-dossier/#defunt=Alix%20EXEMPLE&id=12&page=1&etape=cer");
egal("sans n° de dossier : par son nom, jamais un autre n°", B.versInfo(B.dossier({ id: 41, fields: { Title: "Alix EXEMPLE" } }), [{ k: "deces" }], {}), "info-dossier/#defunt=Alix%20EXEMPLE&page=1&etape=repos");

if (fautes.length) { console.log("\n" + fautes.length + " à revoir."); process.exit(1); } console.log("Le bon du journal : tout est bon.");
