/* Contrôle de lib/mails-suivis.js et des papiers de la mairie (29/12/2026) : l'heure confirmée est la bonne, le silence n'est jamais inventé, un mail parti d'Outlook va au bon défunt.
   Lancer : node controle/mails-suivis.js   (noms inventés, rien n'est lu ni écrit) */
const fs = require("fs"), vm = require("vm"), path = require("path"), LIB = path.resolve(__dirname, "..", "lib");
const w = { location: { href: "https://exemple.example/lib/", search: "" }, document: { currentScript: null }, console, localStorage: { getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null, setItem() {} }, setTimeout, URL, Date };
w.window = w; vm.createContext(w);
for (const f of ["nom-cherche", "feries", "obseques-controle", "heure-partout", "mails-prives", "mails-partis", "sarrebruck", "mails-suivis", "scan-lecture", "mairie-suivi"]) vm.runInContext(fs.readFileSync(path.join(LIB, f + ".js"), "utf8"), w, { filename: f });
const V = w.PFSUIVIS, L = w.PFLECTURE, fautes = [], J = 864e5, now = +new Date(2026, 11, 29, 15);
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };

/* --- l'heure écrite par Sarrebruck --- */
const q = new Date(2027, 0, 6), h = t => V.heure(t, q);
egal("06.01 14 Uhr", h("Modele Jeanne 06.01 14 Uhr"), 840); egal("6.1. 12:00hrs", h("Exempel Luci 6.1. 12:00hrs"), 720); egal("06.01.2027 um 9.30 Uhr", h("Termin am 06.01.2027 um 9.30 Uhr"), 570);
egal("heure à la ligne", h("06.01\n13:15 Uhr"), 795); egal("autre jour : rien", h("07.01 14 Uhr"), null); egal("deux heures : rien", h("06.01 14 Uhr oder 16 Uhr"), null); egal("pas d'heure : rien", h("Bestätigt für den 06.01."), null); egal("16.01 n'est pas le 6.01", h("16.01 14 Uhr"), null);

/* --- Saint-Avold --- */
const conf = (nom, le, id) => ({ id: id || "c", objet: "Confirmation de votre réservation 12 pour le défunt " + nom, corps: "Votre demande de réservation 12 pour le défunt " + nom + " a été confirmée. Date et heure de réservation: le " + le, recu: "2026-12-28T10:00:00Z" });
const c1 = V.confirmation(conf("MODÈLE Louis", "06/01/2027 à 10:00")); egal("confirmation lue", [c1.qui, c1.q.getDate(), c1.q.getHours()], ["MODÈLE Louis", 6, 10]);
egal("un refus n'est pas une confirmation", V.confirmation({ objet: "Votre réservation 12", corps: "Votre demande pour le défunt MODÈLE Louis est annulée. Date et heure de réservation: le 06/01/2027 à 10:00" }), null);
const x = (prenom, nom, crema, quand, hh = true) => ({ k: w.PFNOM.cle(prenom + " " + nom), titre: prenom + " " + nom, prenom, nom, nee: "", crema, quand, h: hh });
const louis = x("Louis", "MODÈLE", "Saint-Avold", new Date(2027, 0, 6, 14)), sacha = x("Sacha", "DÉMO", "Sarrebruck", new Date(2027, 0, 6, 11)), rose = x("Rose", "EXEMPLE", "Saint-Avold", new Date(2027, 0, 7, 9));
const jo = (t, etape, motif, jours, etat) => ({ Title: t, Etape: etape, Motif: motif, Etat: etat || "Fait", Quand: new Date(now - jours * J).toISOString() });
const dit = (D, Jo, M) => V.lignes(D, Jo, M, now).map(l => l.t + ":" + l.x.nom + (l.q ? ":" + l.q.getHours() : ""));
const envoye = [jo("Louis MODÈLE", "N2", "", 3), jo("Sacha DÉMO", "SBR", "dem=1", 3), jo("Rose EXEMPLE", "N2", "", 3)];
egal("autre heure : à noter", dit([louis], envoye, { sta: [conf("MODÈLE Louis", "06/01/2027 à 10:00")], sbr: [] }), ["conf:MODÈLE:10"]);
egal("même heure : rien", dit([louis], envoye, { sta: [conf("MODÈLE Louis", "06/01/2027 à 14:00")], sbr: [] }), []);
egal("la dernière confirmation fait foi", dit([louis], envoye, { sta: [conf("MODÈLE Louis", "06/01/2027 à 10:00", "a"), conf("MODÈLE Louis", "06/01/2027 à 14:00", "b")], sbr: [] }), []);
egal("pas lu : rien n'est dit", dit([louis, sacha, rose], envoye, { sta: null, sbr: null }), []);
egal("Saint-Avold n'écrit pas sur contact@ : on n'accuse pas", dit([louis], envoye, { sta: [], sbr: [] }), []);
egal("Saint-Avold a répondu pour l'un, pas pour l'autre", dit([louis, rose], envoye, { sta: [conf("MODÈLE Louis", "06/01/2027 à 14:00")], sbr: [] }), ["att:EXEMPLE"]);
egal("une confirmation à un nom pas reconnu : on se tait", dit([louis, rose], envoye, { sta: [conf("MODÈLE Louis", "06/01/2027 à 14:00"), conf("EXEMPLAIRE Rosa", "07/01/2027 à 09:00", "z")], sbr: [] }), []);
egal("Sarrebruck, 3 jours sans réponse", dit([sacha], envoye, { sta: null, sbr: [] }), ["att:DÉMO"]);
egal("demandé hier : on attend", dit([sacha], [jo("Sacha DÉMO", "SBR", "dem=1", 1)], { sta: null, sbr: [] }), []);
egal("relancé hier : on attend", dit([sacha], envoye.concat(jo("Sacha DÉMO", "CRE", "rel=1", 1)), { sta: null, sbr: [] }), []);
egal("réponse reçue, noté à la main", dit([sacha], envoye.concat(jo("Sacha DÉMO", "CRE", "rep=1", 0)), { sta: null, sbr: [] }), []);
egal("… puis annulé : ça revient", dit([sacha], envoye.concat(jo("Sacha DÉMO", "CRE", "rep=1", 0, "Annulé")), { sta: null, sbr: [] }), ["att:DÉMO"]);
egal("jamais demandé : rien", dit([sacha], [], { sta: null, sbr: [] }), []);
const sb = t => ({ id: "s", objet: "Rdv", corps: t });
egal("Sarrebruck donne une autre heure", dit([sacha], envoye, { sta: null, sbr: [sb("Demo Sacha 06.01 14 Uhr")] }), ["conf:DÉMO:14"]);
egal("Sarrebruck, même heure", dit([sacha], envoye, { sta: null, sbr: [sb("Demo Sacha 06.01 11 Uhr")] }), []);
egal("le jour est cité, sans heure : il a répondu", dit([sacha], envoye, { sta: null, sbr: [sb("Bestätigung für den 06.01.")] }), []);
egal("crémation passée : rien", dit([x("Sacha", "DÉMO", "Sarrebruck", new Date(2026, 11, 28, 11))], envoye, { sta: null, sbr: [] }), []);

/* --- 30/12 : le crématorium confirme un autre jour ou une autre heure que le dossier --- */
const plein = (D, Jo, M) => V.lignes(D, Jo, M, now).map(l => [l.t, l.x.nom, l.q ? l.q.getDate() + "/" + (l.q.getMonth() + 1) + (l.sansH ? "" : " " + l.q.getHours() + ":" + String(l.q.getMinutes()).padStart(2, "0")) : "", l.ecrit || ""].filter(Boolean).join(" "));
const sar = (quoi, t, voulu, D, objet) => egal("Sarrebruck, " + quoi, plein(D || [sacha], envoye, { sta: null, sbr: [].concat(t).map((c, i) => ({ id: "s" + i, objet: objet || "Rdv", corps: c })) }), voulu);
egal("Saint-Avold, autre jour", plein([louis], envoye, { sta: [conf("MODÈLE Louis", "08/01/2027 à 10:30")], sbr: null }), ["conf MODÈLE 8/1 10:30"]);
egal("Saint-Avold, autre heure", plein([louis], envoye, { sta: [conf("MODÈLE Louis", "06/01/2027 à 10:30")], sbr: null }), ["conf MODÈLE 6/1 10:30"]);
sar("autre heure", "Demo Sacha 06.01 14:30 Uhr", ["conf DÉMO 6/1 14:30"]);
for (const t of ["Demo Sacha 08.01 14 Uhr", "Demo Sacha 08.01.2027 um 14:00 Uhr", "Guten Tag,\nDemo Sacha\n08.01 14 Uhr", "Bonjour, rdv pour Demo Sacha le 08/01/2027 à 14h00", "Demo Sacha, vendredi 8 janvier 14 h", "Demo Sacha 8. Januar 2027 14 Uhr"]) sar("autre jour : " + JSON.stringify(t), t, ["conf DÉMO 8/1 14:00"]);
sar("nom dans l'objet", "Bestätigung 08.01 14 Uhr", ["conf DÉMO 8/1 14:00"], null, "Demo Sacha");
sar("autre jour sans heure", "Demo Sacha 08.01.", ["conf DÉMO 8/1"]);
sar("autre jour et nom mal écrit", "Demo Sascha 08.01 14 Uhr", ["conf DÉMO 8/1 14:00 Demo Sascha"]);
sar("jour déplacé", "Demo Sacha: neuer Termin 08.01 14 Uhr statt 06.01 11 Uhr", ["conf DÉMO 8/1 14:00"]);
sar("jour déplacé, l'ancien d'abord", "Demo Sacha: verschoben vom 06.01 11 Uhr auf den 08.01 14 Uhr", ["conf DÉMO 8/1 14:00"]);
sar("jour rappelé dans un déplacement en français", "Demo Sacha, rendez-vous déplacé du 06/01 à 11h au 08/01 à 14h", ["conf DÉMO 8/1 14:00"]);
egal("6.1. 14 Uhr", h("Modele Jeanne 6.1. 14 Uhr"), 840);
sar("autre jour, puis le bon jour : le dernier fait foi", ["Demo Sacha 08.01 14 Uhr", "Demo Sacha 06.01 11 Uhr"], []);
sar("bon jour, puis un autre", ["Demo Sacha 06.01 11 Uhr", "Demo Sacha 08.01 14 Uhr"], ["conf DÉMO 8/1 14:00"]);
sar("mail d'un autre défunt : toujours sans réponse", "Muster Hans 08.01 14 Uhr", ["att DÉMO"]);
sar("il répond non : ni confirmé, ni sans réponse", "Demo Sacha 08.01 ist leider nicht möglich", []);
sar("il propose : ni confirmé, ni sans réponse", "Demo Sacha 08.01 14 Uhr oder 09.01 10 Uhr?", []);
sar("date de l'urne : pas un rendez-vous", "Demo Sacha, Urne ab 12.01 abholbereit", []);
sar("date de naissance : pas un rendez-vous", "Demo Sacha geb. 08.01.1940", []);
const leo = x("Léo", "MODÈLE", "Sarrebruck", new Date(2027, 0, 7, 9));
sar("deux défunts dans le même mail", "Demo Sacha 08.01 14 Uhr\nModele Leo 07.01 10 Uhr", ["conf MODÈLE 7/1 10:00", "conf DÉMO 8/1 14:00"].sort((a, b) => /DÉMO/.test(a) ? -1 : 1), [sacha, leo]);
sar("deux défunts, un seul autre jour", "Demo Sacha 08.01 14 Uhr\nModele Leo 07.01 9 Uhr", ["conf DÉMO 8/1 14:00"], [sacha, leo]);
egal("« Garder l'ancien jour » : la ligne ne revient pas", (() => { const M = { sta: null, sbr: [sb("Demo Sacha 08.01 14 Uhr")] }, l = V.lignes([sacha], envoye, M, now)[0]; return dit([sacha], envoye.concat(jo("Sacha DÉMO", "CRE", "conf=" + l.e, 0)), M); })(), []);
egal("dossier sans jour : celui de Sarrebruck", plein([x("Sacha", "DÉMO", "Sarrebruck", null, false)], envoye, { sta: null, sbr: [sb("Demo Sacha 08.01 14 Uhr")] }), ["conf DÉMO 8/1 14:00"]);

/* --- les mails partis d'Outlook --- */
const g = (n, type, crema, nee) => ({ k: w.PFNOM.cle(n), titre: n, d: w.PFPARTIS.gens([{ titre: n, nee: nee || "", civ: "" }])[0], type, crema: crema || "", de: now - 6 * J });
const T = [g("Louis MODÈLE", "Crémation", "Saint-Avold"), g("Sacha DÉMO", "Crémation", "Sarrebruck"), g("Odile EXEMPLE", "Inhumation"), g("Alix EXEMPLE", "Inhumation")];
let n = 0; const m = (a, objet, o = {}) => ({ id: "m" + (++n), subject: objet, toRecipients: [{ emailAddress: { address: a } }], sentDateTime: new Date(now - (o.il || 36e5)).toISOString(), hasAttachments: o.pj !== false });
const STA = "saint-avold@crematoriums.fr", SBR = "krematorium-saarbruecken@feuerbestattung-saar.de", MAR = "contact@lamarbreriedekeskastel.fr", JOU = "agence@republicain-lorrain.fr";
const cl = (M, Jo) => { const r = V.classer([].concat(M), T, Jo || [], now); return r.surs.map(s => "sûr:" + s.c.id + ":" + s.x.titre).concat(r.doutes.map(d => "doute:" + d.c.id + ":" + d.X.map(y => y.titre).join("+"))); };
egal("bon, nom et prénom : sûr", cl(m(STA, "Bon de réservation MODÈLE Louis")), ["sûr:sta:Louis MODÈLE"]);
egal("le nom, sans dire quoi : question", cl(m(STA, "MODÈLE Louis")), ["doute:sta:Louis MODÈLE"]);
egal("sans nom : question", cl(m(STA, "Bon de réservation")), ["doute:sta:Louis MODÈLE"]);
egal("deux EXEMPLE : une personne choisit", cl(m(MAR, "Inhumation Mme EXEMPLE")), ["doute:mar:Odile EXEMPLE+Alix EXEMPLE"]);
egal("deux EXEMPLE, avec le prénom : sûr", cl(m(MAR, "Inhumation Mme EXEMPLE Odile")), ["sûr:mar:Odile EXEMPLE"]);
egal("journal", cl(m(JOU, "Avis de décès DÉMO Sacha")), ["sûr:jou:Sacha DÉMO"]);
egal("mauvais crématorium : rien", cl(m(SBR, "Réservation MODÈLE Louis")), []);
egal("adresse hors de la liste : rien", cl(m("ami@exemple.example", "Bon de réservation MODÈLE Louis")), []);
egal("domaine qui ressemble : rien", cl(m("a@faux-crematoriums.fr", "Bon de réservation MODÈLE Louis")), []);
egal("« Personnel » : rien", cl(m(STA, "Personnel, bon de réservation MODÈLE Louis")), []);
egal("facture : rien", cl(m(MAR, "Facture inhumation EXEMPLE Odile")), []);
egal("mail de l'appli : rien", cl(m(STA, "Crématorium de Saint-Avold – 29-12-2026 – Bon de réservation – MODÈLE Louis")), []);
egal("un inconnu : rien", cl(m(STA, "Bon de réservation SPÉCIMEN Rose")), []);
egal("bon déjà noté : rien", cl(m(STA, "Bon de réservation MODÈLE Louis"), [jo("Louis MODÈLE", "N2", "", 1)]), []);
{ const a = m(STA, "Bon de réservation MODÈLE Louis"); V.classer([a], T, [], now); egal("annulé : ce mail ne revient pas", cl(a, [jo("Louis MODÈLE", "ENV", "mail=" + a.cle, 0, "Annulé")]), []); }
egal("avant le décès : rien", cl(m(STA, "Bon de réservation MODÈLE Louis", { il: 8 * J })), []);
egal("deux mails pour la même chose : un seul noté", cl([m(STA, "Bon de réservation MODÈLE Louis"), m(STA, "Réservation MODÈLE Louis", { il: 2 * 36e5 })]), ["sûr:sta:Louis MODÈLE"]);

/* --- les 3 papiers de la mairie --- */
const F = ["fermeture du cercueil"], a = (D, z) => L.attendus(D, z).filter(p => /transport|présence|urne/.test(p)), s = (D, z) => L.selonCas(D, z).map(c => c.p);
egal("transporté et famille là : les deux sont attendus", [a(F, { avm: "Oui", pf: "Oui" }), s(F, { avm: "Oui", pf: "Oui" })], [["Déclaration de transport", "Attestation de présence"], []]);
egal("Non : rien", [a(F, { avm: "Non", pf: "Non" }), s(F, { avm: "Non", pf: "Non" })], [[], []]);
egal("pas su : dit avec « si », jamais « manque »", [a(F, {}), s(F, {})], [[], ["Déclaration de transport", "Attestation de présence"]]);
egal("la mairie du cimetière n'en a pas besoin", [a(["inhumation"], { avm: "Oui", pf: "Oui" }), s(["inhumation"], {})], [[], []]);
egal("urne : la demande signée", a(["urne"], {}), ["Demande pour l'urne"]);
egal("titres reconnus", ["DECLARATION DE TRANSPORT DE CORPS AVANT MISE EN BIERE", "DÉCLARATION PRÉALABLE AU TRANSPORT DE CORPS", "DEMANDE D'AUTORISATION D'INHUMATION D'URNE", "DEMANDE D'AUTORISATION D'INHUMATION", "DEMANDE D'AUTORISATION DE CREMATION", "DECLARATION DE DECES", "DECLARATION DE TRANSPORT APRES MISE EN BIERE"].map(L.papier), ["Déclaration de transport", "Déclaration de transport", "Demande pour l'urne", "Demande d'inhumation", "Demande de crémation", "Déclaration de décès", ""]);
egal("la mairie réclame", L.demandes("Bonjour, il manque la déclaration de transport avant mise en bière et l'attestation de présence."), ["Déclaration de transport", "Attestation de présence"]);

/* --- « la mairie n'a pas tout envoyé » : les obsèques passées, un accord ne se réclame plus, seuls les actes s'attendent encore --- */
{ const jj = n => { const d = new Date(Date.now() + n * J); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); };
  const ma = (motif, il) => ({ Title: "Louis MODÈLE", Etape: "MAI", Motif: motif, Etat: "Fait", Quand: new Date(Date.now() - il * J).toISOString() });
  const du = (i, Jo) => w.PFMAIRIE.aFaire({ info: [Object.assign({ Title: "Louis MODÈLE" }, i)], jou: Jo }).map(x => x.k + ":" + x.R.reste.join("+"));
  const T4 = "ou=Exempleville;dem=acte de décès,acte international,fermeture du cercueil,crémation", cr = (m, c) => ({ Obseques: "Crémation", MEBDate: jj(m), CremaLe: c == null ? "" : jj(c) });
  egal("crémation dans 3 jours, 3 jours sans papier : tout est attendu", du(cr(2, 3), [ma(T4, 3)]), ["rel:acte de décès+acte international+fermeture du cercueil+crémation"]);
  egal("crémation faite hier : les actes seulement", du(cr(-2, -1), [ma(T4, 4)]), ["rel:acte de décès+acte international"]);
  egal("crémation faite, actes reçus : plus rien à réclamer", du(cr(-2, -1), [ma(T4, 4), ma("recu=acte de décès,acte international", 2)]), []);
  egal("mise en bière passée, crémation pas encore réservée : l'accord est encore attendu", du(cr(-1, null), [ma(T4, 4)]), ["rel:acte de décès+acte international+fermeture du cercueil+crémation"]);
  egal("inhumation faite : plus rien à réclamer", du({ Obseques: "Inhumation", MEBDate: jj(-3), InhumLe: jj(-2) }, [ma("ou=Exempleville;dem=fermeture du cercueil,inhumation", 5)]), []);
  egal("l'urne se place après la crémation : sa demande reste", du(cr(-2, -1), [ma("ou=Exempleville;dem=emplacement de l'urne,crémation", 4)]), ["rel:emplacement de l'urne"]); }
if (fautes.length) { console.log("\n" + fautes.length + " défaut(s)."); process.exit(1); } console.log("\nTout est vert.");
