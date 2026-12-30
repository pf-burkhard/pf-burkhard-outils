/* Contrôle de lib/mail-refuse.js (30/12/2026) : l'anti-spam d'une mairie retient notre mail. La ligne vient quand c'est vrai, jamais pour un faux avis,
   et ne part jamais toute seule sans preuve. Adresses et noms inventés, faux Microsoft.   Lancer : node controle/mail-retenu.js */
const fs = require("fs"), vm = require("vm"), path = require("path"), LIB = path.resolve(__dirname, "..", "lib");
const w = { location: { href: "https://exemple.example/", search: "" }, document: { currentScript: null }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console: { ...console, warn() {} }, setTimeout: f => setImmediate(f), URL, URLSearchParams, PFCONFIRME: {} };
w.window = w; vm.createContext(w);
for (const f of ["nom-cherche", "scelles", "mails-prives", "mails-familles", "mail-refuse"]) vm.runInContext(fs.readFileSync(path.join(LIB, f + ".js"), "utf8"), w, { filename: f });
const R = w.PFREFUS, T0 = Date.now() - 3600e3, NOUS = "contact@pf-burkhard.fr", MB = "client@invitations.mailinblack.com", X = "etat-civil@mairie-exempleville.example";
let ko = 0; const ok = (quoi, r, v) => { const a = JSON.stringify(r), b = JSON.stringify(v), bon = a === b; if (!bon) ko++; console.log((bon ? "✅ " : "❌ ") + quoi + (bon ? "" : " → " + a + "   au lieu de " + b)); };
const A = a => ({ emailAddress: { name: "", address: a } }), iso = t => new Date(t).toISOString();
const envoi = (id, objet, vers, t) => ({ id, subject: objet, sentDateTime: iso(t), toRecipients: [].concat(vers).map(A), ccRecipients: [], conversationId: "conv-" + id });
const avis = (id, objet, de, t, texte) => ({ id, subject: "Re: " + objet, receivedDateTime: iso(t), from: A(de), bodyPreview: "Protect de Mailinblack", body: { content: texte == null ? "Un clic est demandé : https://lien.example/abc\nÉtat civil\n" + X : texte }, webLink: "https://outlook.office365.com/owa/?ItemID=" + id });
const OB = "Mairie de Exempleville – 2027-01-05 – Demande d'inhumation – DUPONT Jean", E1 = envoi("s1", OB, X, T0), NOMS = ["Jean DUPONT", "Jean-Marie DUPONT", "Louis MODÈLE"];
const voir = (o, champs) => R.retenus({ avis: [avis("n1", OB, MB, T0 + 4e3)], envoyes: [E1], jou: [], noms: NOMS, ...o }).map(l => (champs || ["adresse", "nom", "bon"]).map(c => l[c]));

/* la ligne vient */
ok("avis 4 secondes après notre mail", voir({}), [[X, "Jean DUPONT", true]]);
/* au nom d'une agglomération (avis réglementation du 30/12) : tout à la fois, sinon « à vérifier » */
const AG = "non-repondre@servantispam.agglo.example", agglo = (o, t, texte) => voir({ avis: [avis("n", OB, AG, T0 + (t || 4e3), texte)], agglos: ["agglo.example"], ...o }), OUI = [[X, "Jean DUPONT", true]], NON = [[X, "Jean DUPONT", false]];
ok("agglomération vérifiée à la main, notre destinataire nommé, 4 secondes après, un seul mail possible", agglo(), OUI);
ok("agglomération : la liste en service est vide, donc à vérifier", agglo({ agglos: undefined }), NON);
ok("agglomération qui n'est pas dans la liste : à vérifier", agglo({ agglos: ["autre-agglo.example", "piege.agglo.example"] }), NON);
ok("agglomération : 3 minutes après, à vérifier", agglo({}, 18e4), NON);
ok("agglomération : l'avis arrive avant notre mail, à vérifier", agglo({}, -3e4), NON);
ok("agglomération : notre destinataire pas nommé, à vérifier", agglo({}, 0, "Cliquez ici"), NON);
ok("agglomération : deux de nos destinataires nommés, à vérifier", agglo({ envoyes: [envoi("s", OB, [X, "a@journal.example"], T0)] }, 0, X + " a@journal.example"), [["", "Jean DUPONT", false]]);
ok("agglomération : le même mail parti deux fois, on ne sait pas lequel, à vérifier", agglo({ envoyes: [E1, envoi("s2", OB, X, T0 - 6e5)] }), NON);
ok("domaine de la mairie elle-même, 10 minutes après", voir({ avis: [avis("n", OB, "a@mib.mairie-exempleville.example", T0 + 6e5)] }), [[X, "Jean DUPONT", true]]);
ok("autre domaine, 10 minutes après : à vérifier", voir({ avis: [avis("n", OB, "a@servantispam.agglo.example", T0 + 6e5)] }), [[X, "Jean DUPONT", false]]);
ok("autre domaine, ne nomme personne : à vérifier", voir({ avis: [avis("n", OB, "a@mib.agglo.example", T0 + 4e3, "Cliquez ici")] }), [[X, "Jean DUPONT", false]]);
ok("notre objet commence par RE:", voir({ envoyes: [envoi("s", "RE: Décès MODÈLE Louis", X, T0)], avis: [avis("n", "RE: Décès MODÈLE Louis", MB, T0 + 4e3)] }), [[X, "Louis MODÈLE", true]]);
ok("3 destinataires, un seul retenu : on dit lequel", voir({ envoyes: [envoi("s", OB, ["a@journal.example", X, "b@fleurs.example"], T0)] }), [[X, "Jean DUPONT", true]]);
ok("3 destinataires, aucun nommé : on ne devine pas", voir({ envoyes: [envoi("s", OB, ["a@journal.example", X, "b@fleurs.example"], T0)], avis: [avis("n", OB, MB, T0 + 4e3, "Cliquez ici")] }), [["", "Jean DUPONT", true]]);
/* rien */
ok("faux Mailinblack (mailinblack.com.piege.example)", voir({ avis: [avis("n", OB, "client@invitations.mailinblack.com.piege.example", T0 + 4e3)] }), []);
ok("autre adresse de Mailinblack", voir({ avis: [avis("n", OB, "contact@mailinblack.com", T0 + 4e3)] }), []);
ok("un objet qui n'est pas le nôtre", voir({ avis: [avis("n", "Votre colis est en attente", MB, T0 + 4e3)] }), []);
ok("rien n'est parti dans les 2 heures d'avant", voir({ envoyes: [envoi("s", OB, X, T0 - 3 * 3600e3)] }), []);
ok("un mail envoyé après l'avis", voir({ envoyes: [envoi("s", OB, X, T0 + 6e5)] }), []);
ok("vœux", voir({ envoyes: [envoi("s", "Meilleurs vœux", X, T0)], avis: [avis("n", "Meilleurs vœux", MB, T0 + 4e3)] }), []);
ok("envoi groupé à 6 adresses", voir({ envoyes: [envoi("s", OB, [X, "a@x.example", "b@x.example", "c@x.example", "d@x.example", "e@x.example"], T0)] }), []);
/* réglé, annulé, deux avis */
const id = (T0 + 4e3).toString(36), J = (motif, t) => ({ Etape: "MAIL", Title: "Jean DUPONT", Motif: motif, Quand: iso(T0 + t) });
ok("réglé : la ligne s'en va", voir({ jou: [J("refus=" + id + ";clic=1", 6e4)] }), []);
ok("réglé puis annulé : elle revient", voir({ jou: [J("refus=" + id + ";clic=1", 6e4), J("refus=" + id + ";annule=1", 7e4)] }).length, 1);
const DEUX = { envoyes: [E1, envoi("s2", OB, X, T0 + 18e5)], avis: [avis("n1", OB, MB, T0 + 4e3), avis("n2", OB, MB, T0 + 18e5 + 4e3)] };
ok("renvoyé, retenu à nouveau : une seule ligne, la dernière", voir(DEUX, ["avis"]), [["n2"]]);
ok("la dernière réglée : l'ancienne ne revient pas", voir({ ...DEUX, jou: [J("refus=" + (T0 + 18e5 + 4e3).toString(36) + ";clic=1", 19e5)] }), []);
/* à quel défunt */
const nom = (objet, noms, jou) => (voir({ envoyes: [envoi("s", objet, X, T0)], avis: [avis("n", objet, MB, T0 + 4e3)], noms: noms || NOMS, jou: jou || [] }, ["nom"])[0] || [])[0];
ok("Jean-Marie n'est pas Jean", nom("Décès DUPONT Jean-Marie"), "Jean-Marie DUPONT");
ok("un nom seul ne suffit pas", nom("Décès DUPONT"), "");
ok("deux défunts dans l'objet : aucun", nom("Décès DUPONT Jean et MODÈLE Louis"), "");
ok("la trace du mail parti d'Outlook", nom("Décès", NOMS, [{ Etape: "MAI", Title: "Louis MODÈLE", Motif: "outlook=1;ou=Exempleville;le=" + iso(T0) + "/abc", Quand: iso(T0) }]), "Louis MODÈLE");
/* Microsoft a-t-il reconnu l'expéditeur ? */
const H = (...L) => L.map(v => ({ name: "Authentication-Results", value: v })), D = "invitations.mailinblack.com", v = (r, d) => `spf=pass smtp.mailfrom=x; dkim=none; ${r} action=none header.from=${d || D};`;
ok("expéditeur reconnu", R.reconnu(H(v("dmarc=pass")), D), true);
ok("reconnu sans règle publiée", R.reconnu(H(v("dmarc=bestguesspass")), D), true);
ok("reconnu par compauth", R.reconnu(H(v("dmarc=none") + "compauth=pass reason=130"), D), true);
ok("pas reconnu", R.reconnu(H(v("dmarc=fail") + "compauth=fail reason=000"), D), false);
ok("reconnu pour un autre domaine", R.reconnu(H(v("dmarc=pass", "piege.example")), D), false);
ok("un second verdict, écrit plus bas, ne compte pas", R.reconnu(H(v("dmarc=fail"), v("dmarc=pass")), D), false);
ok("aucun verdict", R.reconnu([{ name: "X-Autre", value: "dmarc=pass header.from=" + D }], D), false);
/* sa réponse */
const L1 = { t: T0, adresse: X, dest: [X] }, L3 = { t: T0, adresse: X, dest: [X, "a@journal.example"] }, rep = (de, t) => [{ from: A(de), receivedDateTime: iso(T0 + t) }];
ok("elle a répondu : le mail est arrivé", R.repondu(rep(X, 6e4), L1), true);
ok("une collègue de la même mairie répond", R.repondu(rep("maire@mairie-exempleville.example", 6e4), L3), true);
ok("un autre destinataire répond : rien n'est prouvé", R.repondu(rep("a@journal.example", 6e4), L3), false);
ok("l'anti-spam lui-même, nous, ou un mail d'avant : rien n'est prouvé", [R.repondu(rep(MB, 6e4), L1), R.repondu(rep(NOUS, 6e4), L1), R.repondu(rep(X, -6e4), L1)], [false, false, false]);
/* après les obsèques */
const P = (type, t, st) => ({ TypeInter: type, Quand: iso(Date.now() + t), Statut: st || "Prévu" }), l = o => ({ t: T0, objet: OB, ...o }), h = 3600e3;
ok("obsèques passées : le mail ne sert plus", R.passee(l(), [P("Cérémonie", -h / 2), P("Inhumation", -h / 4)]), true);
ok("obsèques à venir", R.passee(l(), [P("Mise en bière", -h / 2), P("Inhumation", 9 * 24 * h)]), false);
ok("un mail pour l'urne, après la crémation", R.passee(l({ objet: "Inhumation de l'urne de DUPONT Jean" }), [P("Crémation", -h / 2)]), false);
ok("obsèques déjà passées quand le mail est parti", R.passee(l(), [P("Inhumation", -48 * h)]), false);
ok("rien au Planning", R.passee(l(), []), false);
const L4 = l(); R.passee(L4, [P("Inhumation", 5 * h)]); ok("obsèques toutes proches : la ligne passe devant", !!L4.lim, true);
/* ce qui s'affiche */
const li = o => R.ligne({ k: "ref:x", ico: "📭", objet: OB, parti: T0, t: T0, adresse: X, dest: [X], mairie: true, defunt: "Jean DUPONT", lien: "https://outlook.office365.com/owa/?ItemID=1", tel: "03 00 00 00 00", ...o });
ok("sûr : l'avis s'ouvre dans la messagerie", /href="https:\/\/outlook\.office365\.com\/owa\/\?ItemID=1" target="_blank"/.test(li({ sur: true })) && /ni mot de passe ni paiement/.test(li({ sur: true })), true);
ok("à vérifier : rien à ouvrir, on appelle", /outlook/.test(li({ sur: false })) || !/Avis à vérifier/.test(li({ sur: false })) || !/href="tel:0300000000">Appeler la mairie/.test(li({ sur: false })), false);
ok("à vérifier, numéro inconnu : l'Annuaire s'ouvre déjà cherché", /annuaire\/#rech" data-annu="Exempleville">Trouver le numéro/.test(li({ sur: false, tel: "" })), true);
ok("un objet piégé reste du texte", /<img/.test(li({ sur: true, objet: '<img src=x onerror="a()">' })), false);

/* ce que garde le Journal : l'état et la date, jamais le prénom ; un mail renvoyé, lui, est signé de la personne */
let NOTE = null; const notee = async f => { NOTE = null; await f(); return NOTE; }, NR = { id: "x", nomDossier: "Jean DUPONT", adresse: "claire@famille.example", objet: "Obsèques", envoi: "demo" }, RET = { ...NR, retenu: 1, mairie: true };
w.PFQUI = { get: () => "Alix" }; w.PFJOURNAL = { noter: async x => { NOTE = x; return { ok: true }; } };

/* la lecture : fermée = rien demandé ; ouverte = l'avis, ses preuves ; une panne ne rassure jamais */
let DEM = [], PANNE = null, MAILS = [], NDR = [], ENTETES = H(v("dmarc=pass"));
w.fetch = async (u) => { u = decodeURIComponent(u); DEM.push(u); if (PANNE && PANNE.test(u)) return { ok: false, status: 503, text: async () => "coupé" };
  const j = /\/me\?/.test(u) ? { mail: NOUS } : /mailFolders\?/.test(u) ? { value: [] } : /sentitems/.test(u) ? { value: [E1] } : /internetMessageHeaders/.test(u) ? { internetMessageHeaders: ENTETES } : /conversationId eq/.test(u) ? { value: MAILS } : /Non remis/.test(u) ? { value: NDR } : /mailinblack/.test(u) ? { value: [avis("n1", OB, MB, T0 + 4e3)] } : { value: [] };
  return { ok: true, status: 200, json: async () => j, text: async () => JSON.stringify(j) }; };
const O = { jeton: async () => "t" }, fiche = (l, n) => { l.defunt = l.nomDossier = n; return l; }, lire = async () => { DEM = []; const L = await R.lire(O, [], fiche, NOMS); return L.map(x => [x.defunt, !!x.sur]); };
(async () => {
  for (const [q, l] of [["mail retenu", RET], ["mail non remis", NR]]) ok(q + " : « Réglé » et « Annuler » sans prénom", [(await notee(() => R.regle(l, { demo: true, qui: "Alix" }))).par, (await notee(() => R.annuler(l, { demo: true, qui: "Alix" }))).par], [false, false]);
  let OPT = null; w.PFCONFIRME.ouvrir = (l, o) => { OPT = o; }; await R.ouvrir(NR, { demo: true, qui: "Alix" }, () => {}); ok("mail renvoyé par une personne : son prénom, comme pour tout envoi", (await notee(() => OPT.noter({ voie: "mail", motif: "mail=x" }))).par, "Alix");
  ok("lecture fermée : aucune ligne", await lire(), []); ok("lecture fermée : rien n'est demandé sur l'anti-spam", DEM.filter(u => /mailinblack|servantispam|conversationId|internetMessageHeaders/.test(u)).length, 0);
  w.PFPRIVE.ouvert = () => true; w.PFPRIVE.depuis = () => T0 - 864e5;
  PANNE = /internetMessageHeaders/; ok("verdict de Microsoft pas lu : à vérifier", await lire(), [["Jean DUPONT", false]]); PANNE = null;
  ok("lecture ouverte : la ligne vient", await lire(), [["Jean DUPONT", true]]); ok("on part du jour où l'équipe est prévenue", DEM.some(u => u.includes("receivedDateTime ge " + iso(T0 - 864e5) + " and (contains(")), true);
  PANNE = /contains\(from/; ok("recherche refusée : la même, écrite autrement", (await lire()).length === 1 && DEM.some(u => /\$search="from:invitations\.mailinblack\.com OR/.test(u)), true);
  PANNE = /conversationId eq/; ok("réponse pas lue : la ligne reste", await lire(), [["Jean DUPONT", true]]);
  PANNE = /mailinblack/; ok("panne : dite, jamais « rien à montrer »", await lire().then(() => "rien dit", () => "dite"), "dite"); PANNE = null;
  PANNE = /mailinblack/; NDR = [{ id: "r1", subject: "Non remis : Obsèques", receivedDateTime: iso(T0), bodyPreview: "claire@famille.example" }];
  ok("panne de l'anti-spam seul : les « Non remis » viennent quand même, et la panne est dite", await R.lire(O, [], fiche, NOMS).then(L => [L.map(x => x.adresse), !!L.rate]), [["claire@famille.example"], true]); PANNE = null; NDR = [];
  MAILS = rep(X, 6e4); ok("la mairie a répondu : plus de ligne", await lire(), []);
  console.log(ko ? "\n❌ " + ko + " erreur(s)" : "\n✅ Tout est juste"); process.exit(ko ? 1 : 0);
})();
