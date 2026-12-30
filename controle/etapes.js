/* Contrôle du chemin d'un défunt (lib/etapes.js) : les 5 blocages, et ce qui passe devant quand les bureaux ferment.
   Lancer : node controle/etapes.js   (aucun nom, rien n'est lu ni écrit)
   Une étape ajoutée dans lib/etapes.js qui passe devant la mairie, les scellés, le bon ou le marbrier la veille fait échouer ce contrôle. */
process.env.TZ = "Europe/Paris";
global.window = {};
require("../lib/feries.js"); global.PFFERIE = window.PFFERIE;
require("../lib/laissez-passer.js"); global.PFPASSE = window.PFPASSE;
require("../lib/dossier-cremation.js"); global.PFCREMA = window.PFCREMA;
require("../lib/etapes.js");
const E = window.PFETAPES, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };

/* ---------- un défunt inventé ---------- */
const le = (a, m, j, h) => new Date(a, m - 1, j, h === undefined ? 10 : h, 0), L = f => Object.assign({ Etat: "Fait", Quand: "2027-01-04T09:00:00.000Z" }, f);
const PLAN = (ty, meb, obs, lieu) => [meb && { id: "meb", st: "prev", quand: meb, avecH: true, lieu: "Behren" }, obs && { id: /cr/i.test(ty) ? "cre" : "inh", st: "prev", quand: obs, avecH: true, lieu }].filter(Boolean);
const calc = (ty, now, meb, obs, plus) => { const cre = /cr/i.test(ty), p = plus || {}, lieu = p.lieu || (cre ? "Saint-Avold" : "Exempleville");
  return E.calcul(Object.assign({ now, ty, ag: "Behren", infoOk: true, infoId: true, k: { crema: cre ? lieu : "", cim: cre ? "" : lieu }, sc: cre, bon: cre ? false : undefined, R: PLAN(ty, meb, obs, lieu), jou: [], obs: { L: [{ id: "mar", ok: false }], prochain: obs }, rep: {}, necro: false, href: {}, lignes: { g: [], m: [], k: [] }, appel: {}, suiviLu: true, obsLe: obs, nouveau: true }, p)); };
const ferme = (C, v) => !!(C.V[v] && C.V[v].clos), manque = (C, v) => C.V[v].b.filter(x => !x.ok).map(x => x.n), carte = (C, ag) => (E.courante(C, ag || "Behren") || {}).id;

/* ---------- ce qui est noté au Journal ---------- */
const OUI = x => L({ Etape: "MAI", Libelle: "La mairie a dit oui, le papier arrive", Motif: "oral=" + x }), OUIC = OUI("fermeture du cercueil,crémation"), OUII = OUI("fermeture du cercueil,inhumation");
const RDV = L({ Etape: "OBS", Libelle: "Obsèques : scellés prévus", Motif: "rdv=2027-01-07T14:00;par=police;meb=2027-01-07T14:00" }), POSES = L({ Etape: "OBS", Libelle: "Obsèques : scellés posés" }), PASSE = L({ Etape: "OBS", Libelle: "Obsèques : laissez-passer reçu" });

/* ---------- les 5 blocages (mardi 5 janvier 2027 ; mise en bière jeudi, obsèques vendredi) ---------- */
const MAR = le(2027, 1, 5), JEU = le(2027, 1, 7, 14), VEN = le(2027, 1, 8);
const sansQui = { equipes: [{ id: "1", r: "meb", txt: "mise en bière", quand: JEU }] };
egal("1. la fiche des porteurs attend les porteurs", manque(calc("Crémation", MAR, JEU, VEN, sansQui), "fiche"), ["Porteurs"]);
egal("1. porteurs et heure connus : elle s'imprime", ferme(calc("Crémation", MAR, JEU, VEN), "fiche"), false);
egal("2. fermer le cercueil attend la mairie et les scellés", manque(calc("Crémation", MAR, JEU, VEN), "cercueil"), ["Accord de la mairie", "Rendez-vous des scellés"]);
egal("2. « elle a dit oui » et le rendez-vous des scellés l'ouvrent", ferme(calc("Crémation", MAR, JEU, VEN, { jou: [OUIC, RDV] }), "cercueil"), false);
egal("2. une inhumation n'attend que la mairie", manque(calc("Inhumation", MAR, JEU, VEN), "cercueil"), ["Accord de la mairie"]);
/* 29/12/2026 : la porte du cercueil dit la vérité, et se ferme en un toucher */
const SOIR = le(2027, 1, 7, 16), PASSEE = (jou, st) => calc("Crémation", SOIR, JEU, VEN, { jou, R: PLAN("Crémation", JEU, VEN, "Saint-Avold").map(r => r.id === "meb" ? Object.assign(r, { st: st || "conf" }) : r) }), FERME = L({ Etape: "OBS", Libelle: "Obsèques : cercueil fermé" });
const DEMANDE = L({ Etape: "MAI", Libelle: "Accord demandé à la mairie", Motif: "fait=1" }), etat = (C, i) => (C.par[i] || {}).st, close = C => C.V.cercueil.fait;
egal("mise en bière passée sans l'accord : ni fait ni complet", [close(PASSEE([])), manque(PASSEE([]), "cercueil")], [false, ["Accord de la mairie"]]);
egal("mise en bière notée faite sans l'accord : le manque reste dit", manque(PASSEE([], "ok"), "cercueil"), ["Accord de la mairie"]);
/* 29/12/2026 (« une fois passé, ça ne se demande plus ») : après la mise en bière, on ne réclame plus le RENDEZ-VOUS des scellés, on demande s'ils sont POSÉS. Ce manque-là doit rester dit, en premier, sans jamais compter le cercueil comme fermé. */
["conf", "ok"].forEach(st => { const C = PASSEE([], st), D = PASSEE([OUIC], st), q = C.par.poses || {};
  egal("passée (" + st + ") : une seule question, « Le cercueil est fermé ? », en premier", [q.t, carte(C), etat(C, "scelles")], ["Le cercueil est fermé ?", "poses", undefined]);
  egal("passée (" + st + ") sans accord : la question le dit, et la mairie garde sa ligne", [/accord de la mairie manque/.test(q.s), etat(C, "mairie")], [true, "dispo"]);
  egal("passée (" + st + "), accord reçu, scellés pas notés : toujours pas fermé, toujours demandé", [close(D), carte(D), manque(D, "depart").includes("Scellés posés")], [false, "poses", true]); });
egal("mise en bière passée : « Scellés posés » se dit tout de suite", etat(PASSEE([]), "poses"), "dispo");
egal("scellés posés : le cercueil est fermé, l'accord reste à demander", [close(PASSEE([POSES])), etat(PASSEE([POSES]), "ferme"), etat(PASSEE([POSES]), "mairie")], [true, "fait", "dispo"]);
egal("scellés annulés : le cercueil est de nouveau à fermer", close(PASSEE([Object.assign({}, POSES, { Etat: "Annulé", Libelle: "Obsèques : scellés posés (annulé)" })])), false);
egal("scellés annulés, cercueil validé à part : il reste fermé", close(PASSEE([FERME, Object.assign({}, POSES, { Etat: "Annulé", Libelle: "Obsèques : scellés posés (annulé)" })])), true);
egal("accord « demandé » n'est pas « reçu »", manque(calc("Crémation", MAR, JEU, VEN, { jou: [DEMANDE, RDV] }), "cercueil"), ["Accord de la mairie"]);
egal("accord demandé : « Reçu » sur la ligne, plus de mail proposé", (e => [e.vite, e.b.a])(calc("Crémation", MAR, JEU, VEN, { jou: [DEMANDE] }).par.mairie), ["Reçu", "mai"]);
egal("3. partir à la crémation attend les 2 scellés posés", manque(calc("Crémation", MAR, JEU, VEN, { jou: [OUIC, RDV] }), "depart"), ["Scellés posés"]);
egal("3. scellés posés et accord : il part", ferme(calc("Crémation", MAR, JEU, VEN, { jou: [OUIC, RDV, POSES] }), "depart"), false);
egal("3. Sarrebruck attend le laissez-passer, pas l'accord de crémation", manque(calc("Crémation", MAR, JEU, VEN, { lieu: "Sarrebruck", jou: [OUIC, RDV, POSES] }), "depart"), ["Laissez-passer"]);
egal("3. Sarrebruck, laissez-passer reçu : il part", ferme(calc("Crémation", MAR, JEU, VEN, { lieu: "Sarrebruck", jou: [OUIC, RDV, POSES, PASSE] }), "depart"), false);
egal("4. inhumer attend la mairie du cimetière et le marbrier", manque(calc("Inhumation", MAR, JEU, VEN), "tombe"), ["Accord de la mairie du cimetière", "Marbrier prévenu"]);
egal("4. accord et marbrier prévenu : ouvert", ferme(calc("Inhumation", MAR, JEU, VEN, { jou: [OUII], obs: { L: [{ id: "mar", ok: true }], prochain: VEN } }), "tombe"), false);
{ const SOIR2 = le(2027, 1, 8, 18), VE = le(2027, 1, 8, 11), P = [{ id: "meb", st: "ok", quand: JEU, avecH: true, lieu: "Behren" }, { id: "cer", st: "conf", quand: le(2027, 1, 8, 10), avecH: true, lieu: "église" }, { id: "inh", st: "conf", quand: VE, avecH: true, lieu: "Exempleville" }], o = { jou: [OUII], R: P };
  egal("4. l'inhumation est passée : le marbrier ne la bloque plus", [ferme(calc("Inhumation", SOIR2, JEU, VE, o), "tombe"), carte(calc("Inhumation", SOIR2, JEU, VE, o))], [false, "inh"]);
  egal("4. l'inhumation est passée sans l'accord de la mairie : le manque reste dit", manque(calc("Inhumation", SOIR2, JEU, VE, { R: P }), "tombe"), ["Accord de la mairie du cimetière"]); }
const FINI = p => calc("Crémation", le(2027, 1, 20), JEU, VEN, Object.assign({ jou: [OUIC, RDV, POSES], R: PLAN("Crémation", JEU, VEN, "Saint-Avold").map(r => Object.assign(r, { st: "ok" })) }, p));
/* 29/12/2026 : le médaillon avance d'un pas à chaque geste, le bon déjà fait n'est jamais redemandé */
{ const DT = { g: [], m: [{ g: "dt", ou: "nous", s: "" }], k: [] }, q = { quand: "2027-01-19T09:00:00.000Z" }, pas = (epr, rep, m) => { const e = FINI({ epr, rep: rep || {}, lignes: m === undefined ? DT : { g: [], m, k: [] } }).par.medaillon || {}; return [e.t, (e.b || {}).l]; };
  const CMD = { "et:medaillon:cmd": { rep: "fait" } };
  egal("médaillon au suivi, pas de bon : faire le bon", pas({}), ["Commander le médaillon à DT Céramique", "Faire le bon"]);
  egal("bon fait : commander chez DT, plus jamais « Faire le bon »", pas({ commande: q }), ["Commander le médaillon à DT Céramique", "Ouvrir DT Céramique"]);
  egal("commandé chez DT : on attend l'ébauche", pas({ commande: q }, CMD), ["L'ébauche du médaillon est arrivée ?", "Oui, elle est là"]);
  egal("ébauche arrivée, sans avoir touché « C'est fait » : elle part à la famille", pas({ commande: q, recue: q }), ["Envoyer l'ébauche du médaillon à la famille", "Relire et envoyer"]);
  egal("ébauche à refaire : on attend la suivante, rien n'est recommandé", pas({ commande: q, refaire: q }), ["L'ébauche du médaillon est arrivée ?", "Oui, elle est là"]);
  egal("la famille a dit oui : valider chez DT", pas({ commande: q, recue: q, envoyee: q, validee: q }, CMD), ["Valider l'ébauche chez DT Céramique", "Ouvrir DT Céramique"]);
  egal("suivi pas lu, bon fait : on attend l'ébauche", pas({ commande: q }, {}, []), ["L'ébauche du médaillon est arrivée ?", "Oui, elle est là"]); }
egal("5. terminer attend l'urne et le médaillon", manque(FINI({ urne: { g: "appel", s: "" }, lignes: { g: [], m: [{ g: "pose", ou: "nous", s: "" }], k: [] } }), "fin").slice(0, 2), ["Urne", "Médaillon"]);
egal("5. un tableau pas lu ne bloque rien", ferme(FINI({ suiviLu: false, suiviKO: true }), "fin"), false);
egal("une étape de Behren n'arrête pas Forbach", E.ouvertes(calc("Inhumation", MAR, JEU, VEN, { ag: "Forbach" }), "Forbach").some(e => e.id === "marbrier"), true);

/* ---------- 29/12/2026 : le dossier de crémation (lib/dossier-cremation.js) : ce qui est là, ce qui manque, jamais un faux « prêt » ---------- */
const dcr = plus => calc("Crémation", MAR, JEU, VEN, plus).par.dcr || {}, prets = plus => (dcr(plus).pieces || []).filter(x => x.ok).map(x => x.n), OUIR = L({ Etape: "MAI", Libelle: "Accord de la mairie reçu", Motif: "recu=fermeture du cercueil,crémation" });
egal("dossier de crémation : Saint-Avold, 4 papiers", (dcr().pieces || []).map(x => x.n), ["Bon du crématorium", "Fermeture du cercueil", "Autorisation de crémation", "Demande de crémation signée"]);
egal("dossier de crémation : Sarrebruck, 6 papiers", (dcr({ lieu: "Sarrebruck" }).pieces || []).length, 6);
egal("un oui au téléphone n'est pas un papier", prets({ jou: [OUIC] }), []);
egal("les 2 accords reçus sont cochés", prets({ jou: [OUIR] }), ["Fermeture du cercueil", "Autorisation de crémation"]);
egal("un seul papier de la mairie rangé ne coche rien", prets({ docs: ["Autorisation de la mairie"] }), []);
egal("deux papiers dans un même scan", prets({ lieu: "Sarrebruck", docs: ["Pouvoir + Demande de crémation"] }), ["Pouvoir", "Demande de crémation signée"]);
egal("sans la mairie, il attend ; une inhumation n'en a pas", [dcr().st, calc("Inhumation", MAR, JEU, VEN).par.dcr], ["jour", undefined]);
egal("dossier noté prêt : fait", dcr({ jou: [L({ Etape: "OBS", Libelle: "Obsèques : dossier de crémation envoyé" })] }).st, "fait");
egal("il ne ferme aucun cadenas", ferme(calc("Crémation", MAR, JEU, VEN, { jou: [OUIC, RDV, POSES] }), "depart"), false);

/* ---------- « la veille » = le dernier jour OUVERT avant ---------- */
const devant = (quoi, C, voulu) => egal(quoi, ["mairie", "scelles", "bon", "marbrier"].filter(i => C.par[i] && C.par[i].urg), voulu);
const cre = (quoi, now, meb, obs, voulu) => devant(quoi, calc("Crémation", now, meb, obs), voulu), inh = (quoi, now, obs, voulu) => devant(quoi, calc("Inhumation", now, new Date(+obs - 20 * 36e5), obs), voulu);
cre("mardi, mise en bière mercredi, crémation jeudi", MAR, le(2027, 1, 6, 14), le(2027, 1, 7), ["mairie", "scelles"]);
cre("mardi, mise en bière jeudi, crémation vendredi : rien ne presse", MAR, JEU, VEN, []);
cre("vendredi, tout est lundi", le(2027, 1, 8), le(2027, 1, 11, 9), le(2027, 1, 11, 14), ["mairie", "scelles", "bon"]);
cre("jeudi, tout est lundi : rien ne presse", le(2027, 1, 7), le(2027, 1, 11, 9), le(2027, 1, 11, 14), []);
cre("24 décembre, mise en bière le lundi 28 (25 et 26 fériés)", le(2026, 12, 24), le(2026, 12, 28, 9), le(2026, 12, 29), ["mairie", "scelles"]);
cre("23 décembre, mise en bière le lundi 28 : rien ne presse", le(2026, 12, 23), le(2026, 12, 28, 9), le(2026, 12, 29), []);
cre("jeudi saint, mise en bière le mardi de Pâques", le(2027, 3, 25), le(2027, 3, 30, 9), le(2027, 3, 31), ["mairie", "scelles"]);
cre("le matin même", le(2027, 1, 6, 8), le(2027, 1, 6, 14), le(2027, 1, 6, 16), ["mairie", "scelles", "bon"]);
inh("mardi, inhumation jeudi : le marbrier ouvre la tombe mercredi", MAR, le(2027, 1, 7), ["mairie", "marbrier"]);
inh("mardi, inhumation vendredi : rien ne presse", MAR, VEN, []);
inh("vendredi, mise en bière lundi, inhumation mardi : le marbrier ouvre la tombe lundi", le(2027, 1, 8), le(2027, 1, 12), ["mairie", "marbrier"]);
inh("24 décembre, inhumation le mardi 29", le(2026, 12, 24), le(2026, 12, 29), ["mairie", "marbrier"]);

/* ---------- la carte montrée : ce qui ouvre un cadenas, puis le bon, puis le reste (l'avis de décès n'est pas parti) ---------- */
const LUN = plus => calc("Crémation", le(2027, 1, 8), le(2027, 1, 11, 14), le(2027, 1, 12), plus), RDVL = Object.assign({}, RDV, { Motif: "rdv=2027-01-11T14:00;par=police;meb=2027-01-11T14:00" });
egal("vendredi pour lundi : d'abord la mairie", carte(LUN()), "mairie");
egal("puis les scellés", carte(LUN({ jou: [OUIC] })), "scelles");
egal("puis le reste, dans l'ordre du chemin", carte(LUN({ jou: [OUIC, RDVL] })), "avis");
egal("lundi pour une crémation mardi : le bon passe devant l'avis", carte(calc("Crémation", le(2027, 1, 11), le(2027, 1, 11, 14), le(2027, 1, 12), { jou: [OUIC, RDVL] })), "bon");
egal("rien ne presse : l'ordre du chemin", carte(calc("Crémation", MAR, JEU, VEN)), "avis");
egal("Forbach, 2 jours avant l'inhumation : le marbrier", carte(calc("Inhumation", MAR, le(2027, 1, 6, 14), le(2027, 1, 7), { ag: "Forbach" }), "Forbach"), "marbrier");
egal("les choix de la famille ne passent jamais devant", (I => I.indexOf("choix") > Math.max(I.indexOf("bon"), I.indexOf("mairie"), I.indexOf("scelles")))(E.ouvertes(calc("Crémation", MAR, JEU, VEN), "Behren").map(e => e.id)), true);

/* ---------- « C'est fait » : l'équipe déjà cochée (lib/qui-a-fait.js) ---------- */
require("../lib/qui-a-fait.js");
{ const G = ["Alex", "Sam", "Lou", "Camille"], X = (id, nom, t, q, por, st) => ({ _id: id, Title: nom, TypeInter: t, Lieu: "", Quand: q.toISOString(), Statut: st || "Prévu", PorteursNoms: por }), pro = (p, L) => window.PFAFAIT.proposer(p, L, G);
  const inh = X(3, "Louis MODÈLE", "Inhumation", le(2027, 1, 8, 11), ""), cer = X(2, "Louis MODÈLE", "Cérémonie", le(2027, 1, 8, 10), "Lou, Camille"), av = X(1, "Rose DÉMO", "Inhumation", le(2027, 1, 5, 11), "Alex, Sam", "Fait");
  egal("inhumation sans personne : l'équipe de sa cérémonie", pro(inh, [av, cer, inh]), ["Lou", "Camille"]);
  egal("pas de cérémonie : la dernière équipe d'une inhumation", pro(inh, [av, inh]), ["Alex", "Sam"]);
  egal("cérémonie la veille : elle ne compte pas", pro(inh, [av, Object.assign({}, cer, { Quand: le(2027, 1, 7, 10).toISOString() }), inh]), ["Alex", "Sam"]);
  egal("quelqu'un pris ailleurs à la même heure n'est pas coché", pro(inh, [cer, inh, X(4, "Sacha DÉMO", "Cérémonie", le(2027, 1, 8, 11), "Lou")]), ["Camille"]); }

console.log(fautes.length ? "\n" + fautes.length + " faute(s) : " + fautes.join(" ; ") : "\nLe chemin : tout est bon.");
process.exit(fautes.length ? 1 : 0);
