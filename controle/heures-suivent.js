/* Contrôle de lib/heure-partout.js (29/12/2026) : quand une cérémonie change d'heure ou de jour, l'inhumation « à la suite » suit toute seule ;
   une heure choisie à la main n'est jamais écrasée : les deux sont montrées. L'accueil retrouve les inhumations restées à l'ancienne heure.
   Lancer : node controle/heures-suivent.js   (noms inventés, aucun réseau : les réponses de Microsoft sont simulées ici) */
process.env.TZ = "Europe/Paris";
global.window = global; global.document = {}; global.location = { search: "" }; global.sessionStorage = { getItem: () => null };
require("../lib/heure-partout.js");
const H = global.PFHEURE, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = JSON.stringify(recu) === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
/* janvier 2027 : le 2 est un samedi, le 4 un lundi */
const le = (j, h, m) => new Date(2027, 0, j, h || 0, m || 0), dit = x => x ? "le " + x.vers.getDate() + " à " + x.vers.getHours() + "h" + String(x.vers.getMinutes()).padStart(2, "0") + (x.seule ? "" : " ?") : "rien";
const bouge = (a, c, i) => dit(H.inhumation({ avant: a, apres: c, inh: i }));

/* ---------- la règle ---------- */
egal("à la suite, une heure plus tard : elle suit", bouge(le(2, 10), le(2, 11, 30), le(2, 11)), "le 2 à 12h30");
egal("à la suite, un autre jour : elle suit", bouge(le(2, 10), le(4, 10), le(2, 11)), "le 4 à 11h00");
egal("à la suite, avancée : elle suit", bouge(le(2, 14), le(2, 9), le(2, 15)), "le 2 à 10h00");
egal("inhumation sans heure le même jour : elle suit", bouge(le(2, 10), le(4, 14), le(2)), "le 4 à 15h00");
egal("la cérémonie reçoit sa première heure : elle suit", bouge(le(2), le(2, 14), le(2)), "le 2 à 15h00");
egal("cérémonie sans heure, un autre jour : le jour suit, sans heure inventée", bouge(le(2), le(4), le(2)), "le 4 à 0h00");
egal("heure choisie, même jour : on demande", bouge(le(2, 10), le(2, 11, 30), le(2, 15)), "le 2 à 12h30 ?");
egal("heure choisie, la cérémonie change de jour : la même heure est proposée", bouge(le(2, 10), le(4, 10), le(2, 15)), "le 4 à 15h00 ?");
egal("heure choisie trop tôt pour le nouveau jour : à la suite est proposée", bouge(le(2, 10), le(4, 15), le(2, 14)), "le 4 à 16h00 ?");
egal("un autre jour, choisi, toujours après : rien", bouge(le(2, 10), le(2, 15), le(5, 11)), "rien");
egal("un autre jour, mais la cérémonie passe après : on demande", bouge(le(2, 10), le(6, 10), le(5, 11)), "le 6 à 11h00 ?");
egal("elle est déjà une heure après la nouvelle : rien", bouge(le(2, 10), le(2, 14), le(2, 15)), "rien");
egal("pas d'inhumation : rien", bouge(le(2, 10), le(2, 14), ""), "rien");
egal("la cérémonie reçoit sa première heure, l'inhumation avait déjà la sienne, après : rien", bouge(le(2), le(2, 14), le(2, 16)), "rien");
egal("un jour sans heure ne s'écrit jamais « 0 h »", [H.txt({ type: "Cérémonie", avant: le(2, 10), apres: le(4) }), H.txt({ type: "Cérémonie", avant: le(2), apres: le(2, 10) }), H.dite(le(4), le(4))], ["cérémonie : sam. 02/01 10 h → lun. 04/01, heure à fixer", "cérémonie : sam. 02/01 10 h", "lun. 4 janv., à la suite"]);

/* ---------- l'accueil : les dossiers déjà touchés ---------- */
const MAINT = le(1, 9), heure = (type, a, b, q, etat) => ({ Title: "Louis MODÈLE", Libelle: H.LIB, Etat: etat || "Info", Motif: H.motif({ type, avant: a, apres: b }), Quand: q.toISOString() });
const vue = (c, i, J) => { const x = H.croisee({ cer: c, inh: i, J: J || [], maintenant: MAINT }); return x ? "le " + x.vers.getDate() + " à " + x.vers.getHours() + "h" + String(x.vers.getMinutes()).padStart(2, "0") : "rien"; };
const DEPL = heure("Cérémonie", le(2, 10), le(4, 10), le(1, 8)), garde = (c, i, etat) => ({ Etape: "HEURE", Etat: etat || "Fait", Motif: "garde=Inhumation;cer=" + c.toISOString() + ";inh=" + i.toISOString() });
egal("inhumation avant la cérémonie : signalée", vue(le(2, 11, 30), le(2, 11)), "le 2 à 12h30");
egal("restée au samedi, la cérémonie est lundi : signalée", vue(le(4, 10), le(2, 11), [DEPL]), "le 4 à 11h00");
egal("avancée : l'inhumation est restée une heure après l'ancienne cérémonie", vue(le(2, 10), le(2, 15), [heure("Cérémonie", le(2, 14), le(2, 10), le(1, 8))]), "le 2 à 11h00");
egal("la même, mais quelqu'un a choisi cette heure depuis : rien", vue(le(2, 10), le(2, 15), [heure("Cérémonie", le(2, 14), le(2, 10), le(1, 8)), heure("Inhumation", le(2, 16), le(2, 15), le(1, 8, 30))]), "rien");
egal("un autre jour choisi exprès : rien", vue(le(2, 10), le(5, 11)), "rien");
egal("à la suite : rien", vue(le(2, 10), le(2, 11)), "rien");
egal("« Garder » : plus jamais demandé", vue(le(2, 11, 30), le(2, 11), [garde(le(2, 11, 30), le(2, 11))]), "rien");
egal("« Garder », puis annulé : de nouveau signalée", vue(le(2, 11, 30), le(2, 11), [garde(le(2, 11, 30), le(2, 11), "Annulé")]), "le 2 à 12h30");
egal("« Garder », puis la cérémonie change encore : de nouveau signalée", vue(le(2, 14), le(2, 11), [garde(le(2, 11, 30), le(2, 11))]), "le 2 à 15h00");
egal("une cérémonie passée : rien", vue(new Date(2026, 11, 30, 10), new Date(2026, 11, 30, 9)), "rien");
egal("sans heure : rien", vue(le(4), le(2)), "rien");

/* ---------- un seul changement, pas deux ---------- */
const CER = heure("Cérémonie", le(2, 10), le(2, 11, 30), le(1, 8)), INH = heure("Inhumation", le(2, 11), le(2, 12, 30), new Date(+le(1, 8) + 2000)), SEULE = Object.assign({}, INH), FM = { Etape: "FM", Quand: le(1, 7).toISOString() }; INH.Motif += ";suite=1;page=Contrôle";
egal("l'inhumation qui a suivi se lit avec la cérémonie", [H.suiteDe(INH, [CER, INH]) === CER, H.suiteDe(SEULE, [CER, SEULE]), H.suiteDe(INH, [INH])], [true, null, null]);
egal("« Fait » sur la cérémonie règle aussi l'inhumation", [!!H.reglee(INH, [CER, INH, { Etape: "HEURE", Etat: "Fait", Motif: H.regler(CER).motif }]), !!H.reglee(INH, [CER, INH])], [true, false]);
egal("la fiche au tableau : c'est la cérémonie qui a changé", (H.aRefaire([FM, CER, INH], MAINT) || {}).type, "Cérémonie");

/* ---------- ce qui s'écrit, et le retour en arrière (Microsoft simulé) ---------- */
const G = "https://exemple.invalid/lists/";
function monde(cer, inh, info) { const L = { Planning: [{ id: "1", fields: { Title: "Louis MODÈLE", TypeInter: "Cérémonie", Quand: cer.toISOString(), Statut: "Prévu" } }, { id: "2", fields: { Title: "MODÈLE Louis", TypeInter: "Inhumation", Quand: inh.toISOString(), Statut: "Prévu" } }, { id: "3", fields: { Title: "SUPPRIMER TEST Louis MODÈLE", TypeInter: "Inhumation", Quand: inh.toISOString(), Statut: "Prévu" } }, { id: "4", fields: { Title: "Alix EXEMPLE", TypeInter: "Inhumation", Quand: inh.toISOString(), Statut: "Prévu" } }],
    InfoDossier: [{ id: "9", fields: Object.assign({ Title: "Louis MODÈLE", DossierID: 7, Ceremonie: "Oui", CeremonieLe: H.jj(cer), CeremonieA: H.hh(cer), Obseques: "Inhumation", InhumLe: H.jj(inh), InhumA: "" }, info) }] }, J = [];
  global.PFJOURNAL = { noter: async x => { const f = { _id: "j" + J.length, Libelle: x.libelle, Motif: x.motif, Etape: x.etape, Etat: x.etat }; J.push(f); return { ok: true, f }; }, changer: async (id, ch) => { Object.assign(J.find(f => f._id === id), ch); } };
  global.fetch = async (u, o) => { const m = /lists\/([A-Za-z]+)\/items(?:\/(\d+)\/fields)?/.exec(u), liste = L[m[1]]; if (monde.panne && o && o.method === "PATCH" && m[1] === monde.panne) return { ok: false, status: 503 };
    if (o && o.method === "PATCH") { Object.assign(liste.find(x => x.id === m[2]).fields, JSON.parse(o.body)); return { ok: true, json: async () => ({}) }; } return { ok: true, json: async () => ({ value: JSON.parse(JSON.stringify(liste)) }) }; };
  return { L, J, inh: n => H.jj(L.Planning[n || 1].fields.Quand).slice(0, 5) + " " + H.hh(L.Planning[n || 1].fields.Quand), info: () => L.InfoDossier[0].fields.InhumLe.slice(0, 5) + " " + (L.InfoDossier[0].fields.InhumA || "à la suite") }; }
const deplacer = (a, b, plus) => { return H.apresPlanning(Object.assign({ nom: "Louis MODÈLE", type: "Cérémonie", avant: a.toISOString(), apres: b.toISOString(), jeton: async () => "x", G, page: "Contrôle" }, plus)); };
(async () => {
  let M = monde(le(2, 10), le(2, 11)), r = await deplacer(le(2, 10), le(2, 11, 30));
  egal("écrit : Planning, dossier, Journal", [M.inh(), M.info(), M.J.map(f => f.Libelle), r.dit], ["02/01 12h30", "02/01 à la suite", ["Heure changée : cérémonie : sam. 02/01 10 h → 11 h 30", "Heure changée : inhumation : sam. 02/01 11 h → 12 h 30"], "inhumation aussi : 12 h 30, à la suite"]);
  egal("le défunt des essais et les autres ne bougent pas", [M.inh(2), M.inh(3)], ["02/01 11h00", "02/01 11h00"]);
  await r.inh.defaire(); egal("annuler : l'inhumation revient comme avant", [M.inh(), M.info(), M.J[1].Etat], ["02/01 11h00", "02/01 à la suite", "Annulé"]);
  M = monde(le(2, 10), le(2, 11), { InhumA: "11h00" }); r = await deplacer(le(2, 10), le(4, 10));
  egal("la fiche imprimée avait écrit « 11h00 » : elle suit aussi", [M.inh(), M.info(), r.dit], ["04/01 11h00", "04/01 à la suite", "inhumation aussi : 11 h, à la suite"]);
  M = monde(le(2, 10), le(2, 11), { Ceremonie: "" }); r = await deplacer(le(2, 10), le(2, 14));
  egal("la fiche ne connaît pas la cérémonie : l'heure est écrite en toutes lettres", M.info(), "02/01 15h00");
  M = monde(le(2, 10), le(2, 11)); monde.panne = "Planning"; r = await deplacer(le(2, 10), le(2, 14)); monde.panne = "";
  egal("Microsoft refuse : c'est dit, rien n'est faussement noté", [M.inh(), M.J.length, r.dit], ["02/01 11h00", 1, "⚠️ inhumation pas changée, à vérifier"]);
  M = monde(le(2, 10), le(5, 11)); r = await deplacer(le(2, 10), le(2, 14)); egal("un autre jour choisi : rien ne bouge, rien n'est dit", [M.inh(), r.dit], ["05/01 11h00", ""]);
  M = monde(le(2, 10), le(2, 11)); M.L.Planning[1].fields.Statut = "Fait"; r = await deplacer(le(2, 10), le(2, 14)); egal("inhumation déjà faite : on n'y touche pas", [M.inh(), r.dit], ["02/01 11h00", ""]);
  M = monde(le(2, 10), le(2, 15)); r = await deplacer(le(2, 10), le(2, 14), { sansQuestion: true }); egal("fiche déjà imprimée, heure choisie : pas de question, rien ne bouge (l'accueil la posera)", [M.inh(), r.inh, r.dit], ["02/01 15h00", null, ""]);
  M = monde(le(2, 10), le(2, 13)); r = await deplacer(le(2, 10), le(2, 14), { sansQuestion: true }); egal("la même, mais elle tombe avant la cérémonie : rien ne bouge, et l'accueil la signale", [M.inh(), r.inh, vue(le(2, 14), le(2, 13))], ["02/01 13h00", { attente: true, dit: "" }, "le 2 à 15h00"]);
  if (fautes.length) { console.error("\n" + fautes.length + " défaut(s)"); process.exit(1); }
})();
