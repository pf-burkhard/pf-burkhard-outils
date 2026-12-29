/* Contrôle de lib/heure-partout.js et lib/crema-trajet.js (29/12/2026) : ce qui dépend d'une heure la suit. L'inhumation suit la cérémonie, la famille suit
   la mise en bière, le transfert suit la crémation, le transfert avant mise en bière se demande ; une heure choisie à la main n'est jamais écrasée : les deux sont montrées.
   L'accueil retrouve les inhumations restées à l'ancienne heure.
   Lancer : node controle/heures-suivent.js   (noms inventés, aucun réseau : les réponses de Microsoft sont simulées ici) */
process.env.TZ = "Europe/Paris";
global.window = global; global.document = {}; global.location = { search: "" }; global.sessionStorage = { getItem: () => null };
require("../lib/feries.js"); require("../lib/crema-trajet.js"); require("../lib/heure-partout.js");
const H = global.PFHEURE, C = global.PFCREMA, fautes = [];
const egal = (quoi, recu, voulu) => { const ok = (JSON.stringify(recu) || "").replace(/\u00a0/g, " ") === JSON.stringify(voulu); console.log((ok ? "✅ " : "❌ ") + quoi + (ok ? "" : " : " + JSON.stringify(recu) + " au lieu de " + JSON.stringify(voulu))); if (!ok) fautes.push(quoi); };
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

/* ---------- la famille, 30 minutes après la mise en bière ---------- */
const fam = (a, c, f) => dit(H.famille({ avant: a, apres: c, fam: f }));
egal("famille : 30 minutes après, elle suit la mise en bière", fam(le(2, 14), le(2, 16), "14h30"), "le 2 à 16h30");
egal("famille : à la même heure, elle suit aussi", fam(le(2, 14), le(2, 16), "14 h"), "le 2 à 16h00");
egal("famille : une autre heure tapée, toujours après : rien", fam(le(2, 14), le(2, 15), "17h"), "rien");
egal("famille : une autre heure tapée, elle arriverait avant : on demande", fam(le(2, 9), le(2, 16), "11h"), "le 2 à 16h30 ?");
egal("famille : la mise en bière change seulement de jour : l'heure ne change pas", fam(le(2, 14), le(4, 14), "14h30"), "rien");
egal("famille : pas d'heure notée : rien", fam(le(2, 14), le(2, 16), ""), "rien");
egal("la remarque du Planning dit la même heure", H.famRem("👪 famille présente à 14h30 · Tallys", "16h30"), "👪 famille présente à 16h30 · Tallys");

/* ---------- le transfert avant mise en bière ---------- */
const sor = (a, c, s, m) => { const x = H.amener({ avant: a, apres: c, sor: s, maintenant: m || le(1, 9) }); return !x ? "rien" : (x.vers ? dit({ vers: x.vers }) : "à fixer") + (x.tard ? " trop tard" : ""); };
egal("transfert : même écart, plus tard", sor(le(4, 14), le(4, 16), le(4, 10)), "le 4 à 12h00 ?");
egal("transfert : même écart, plus tôt, il ne tenait plus", sor(le(4, 14), le(4, 9, 30), le(4, 11)), "le 4 à 6h30 ? trop tard");
egal("transfert : la veille, la mise en bière change de jour", sor(le(5, 10), le(6, 10), le(4, 15)), "le 5 à 15h00 ?");
egal("transfert : sans heure, le jour suit, jamais « 0 h » inventé", sor(le(5, 10), le(6, 14), le(5)), "le 6 à 0h00 ?");
egal("transfert : la mise en bière change d'heure, il n'a pas d'heure : rien", sor(le(5, 10), le(5, 14), le(5)), "rien");
egal("transfert : même écart en pleine nuit, il ne tient plus : à fixer", sor(le(5, 14), le(5, 8), le(5, 9)), "à fixer trop tard");
egal("transfert : même écart en pleine nuit, il tient encore : rien", sor(le(5, 14), le(5, 11), le(5, 8)), "rien");
egal("transfert : déjà parti : rien", sor(le(5, 14), le(5, 16), le(5, 8), le(5, 9)), "rien");
egal("transfert : le nouvel horaire serait passé : à fixer", sor(le(5, 14), le(5, 10), le(5, 11), le(5, 9)), "à fixer trop tard");
egal("transfert : l'heure de la mise en bière est la même : rien", sor(le(5, 14), le(5, 14), le(5, 9)), "rien");
const LS = (st, por) => [{ id: "3", fields: { Title: "Louis MODÈLE", TypeInter: "Sortie de corps", Quand: le(5, 9).toISOString(), Statut: st, PorteursNoms: por || "" } }];
egal("transfert « Fait » ou « Annulé » : jamais touché", [H.ligneSor(LS("Fait")), H.ligneSor(LS("Annulé")), !!H.ligneSor(LS("Prévu"))], [null, null, true]);
const QS = (por, tard) => { const q = H.questionSor("Louis MODÈLE", le(5, 16), LS("Prévu", por)[0], { vers: le(5, 11), tard }); return [q.bleu, q.note]; };
egal("porteurs déjà prévus : « Garder » en bleu, et c'est dit ; sauf s'il ne tient plus", [QS(""), QS("Alex, Sam"), QS("Alex, Sam", true)], [[true, ""], [false, "Porteurs déjà prévus."], [true, "Porteurs déjà prévus."]]);

/* ---------- le transfert, avant la crémation ---------- */
const NA = (j, h) => "Recueil de la famille : Oui\nTransfert Saint-Avold : " + j + " " + h, trf = o => { const x = C.suit(o); return !x ? "rien" : x.garde ? "gardé" : "le " + x.vers.getDate() + (x.h ? " à " + x.vers.getHours() + "h" + String(x.vers.getMinutes()).padStart(2, "0") : ", heure à fixer") + (x.seule ? "" : x.tard ? " ? trop tard" : " ?"); };
const av = (a, c, n) => trf({ avant: a, apres: c, notes: n, rem: "" });
egal("Saint-Avold : 2 h avant le recueil, il suit l'heure", av(le(6, 10), le(6, 15), NA("06/01/2027", "7h20")), "le 6 à 12h20");
egal("Saint-Avold : il suit le jour", av(le(6, 10), le(7, 10), NA("06/01/2027", "7h20")), "le 7 à 7h20");
egal("Saint-Avold : la veille, choisi, toujours avant : gardé", av(le(6, 10), le(7, 10), NA("05/01/2027", "16h00")), "gardé");
egal("Saint-Avold : la crémation passe avant le transfert : on demande", av(le(6, 10), le(5, 10), NA("05/01/2027", "16h00")), "le 5 à 7h20 ? trop tard");
egal("Saint-Avold : la crémation n'a plus d'heure : le transfert non plus, jamais « 0 h »", av(le(6, 10), le(7), NA("06/01/2027", "7h20")), "le 7, heure à fixer");
egal("Saint-Avold : rien de noté : rien d'inventé", av(le(6, 10), le(7, 10), "Recueil de la famille : Oui"), "rien");
const NS = "Départ pour le crématorium : transfert, départ 13h30, famille présente : Oui", NL = NS.replace("transfert,", "transfert, le 04/01/2027,"), LT = q => [{ TypeInter: "Transfert", Quand: q.toISOString(), Lieu: "Crématorium de Sarrebruck", Statut: "Prévu" }], sb = (a, c, n, plan) => trf({ sar: true, avant: a, apres: c, notes: n, rem: "", plan: plan || [] });
egal("Sarrebruck : l'heure de départ est tapée à la main : on demande, le même écart est proposé", sb(le(6, 15), le(6, 16), NS), "le 6 à 14h30 ?");
egal("Sarrebruck : la crémation passe avant le départ : on demande", sb(le(6, 15), le(6, 10), NS), "le 6 à 8h30 ? trop tard");
egal("Sarrebruck : départ un autre jour, toujours avant : gardé", sb(le(6, 10), le(7, 10), NL, LT(le(4, 13, 30))), "gardé");
egal("Sarrebruck : la crémation passe au jour du départ : la veille ouvrée, jamais un dimanche", sb(le(6, 10), le(4, 10), NL, LT(le(4, 13, 30))), "le 2 à 13h30 ? trop tard");
egal("Sarrebruck : jamais un départ proposé le 1er janvier", sb(le(6, 10), le(2, 10), NL.replace("04/01", "05/01"), LT(le(5, 13, 30))), "le 31 à 13h30 ? trop tard");
egal("Sarrebruck : déjà sur place après la cérémonie : rien", sb(le(6, 10), le(7, 11), "Départ pour le crématorium : après la cérémonie"), "rien");
egal("le départ se récrit sans perdre « famille présente »", [C.notesDep(NS + "\nPapiers : mairie", "", "15h00"), C.notesDep(NS, "05/01/2027", "15h00")], ["Départ pour le crématorium : transfert, départ 15h, famille présente : Oui\nPapiers : mairie", "Départ pour le crématorium : transfert, le 05/01/2027, départ 15h, famille présente : Oui"]);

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
  /* la même chose pour la mise en bière et la crémation */
  const bouger = (type, a, b, plus) => H.apresPlanning(Object.assign({ nom: "Louis MODÈLE", type, avant: a.toISOString(), apres: b.toISOString(), jeton: async () => "x", G, page: "Contrôle" }, plus));
  const crem = (creh, n, rem, plus) => { const M = monde(le(2, 10), le(2, 11)), P = M.L.Planning; P.splice(0, 2, { id: "1", fields: { Title: "Louis MODÈLE", TypeInter: "Mise en bière", Quand: le(2, 14).toISOString(), Statut: "Prévu", Remarques: "👪 famille présente à 14h30" } }, { id: "2", fields: { Title: "Louis MODÈLE", TypeInter: "Crémation", Quand: creh.toISOString(), Statut: "Prévu", Lieu: /Saint-Avold/.test(n) ? "Saint-Avold" : "Crématorium de Sarrebruck", Remarques: rem } }, ...(plus || []));
    Object.assign(M.L.InfoDossier[0].fields, { Ceremonie: "Non", CeremonieLe: "", CeremonieA: "", InhumLe: "", Obseques: "Crémation", Crema: /Saint-Avold/.test(n) ? "Saint-Avold" : "Sarrebruck", CremaLe: H.jj(creh), CremaA: H.hh(creh), MEBDate: "02/01/2027", MEBHeure: "14h00", PresenceFamille: "Oui", FamilleArrive: "14h30", Notes: n }); return Object.assign(M, { rem: i => P[i].fields.Remarques, I: M.L.InfoDossier[0].fields }); };
  M = crem(le(6, 10), NA("06/01/2027", "7h20"), ""); r = await bouger("Mise en bière", le(2, 14), le(2, 16));
  egal("écrit : la famille suit la mise en bière, dans le dossier et la remarque du Planning", [M.I.FamilleArrive, M.rem(0), r.dit], ["16h30", "👪 famille présente à 16h30", "famille aussi : 16 h 30"]);
  await r.inh.defaire(); egal("annuler : la famille revient comme avant", [M.I.FamilleArrive, M.rem(0)], ["14h30", "👪 famille présente à 14h30"]);
  const RA = "👪 Recueil famille · Transfert de Behren, sur place avant 7h20"; M = crem(le(6, 10), NA("06/01/2027", "7h20"), RA); r = await bouger("Crémation", le(6, 10), le(7, 15));
  egal("écrit : le transfert suit la crémation, dans le dossier et la remarque du Planning", [M.I.Notes, M.rem(1), r.dit], [NA("07/01/2027", "12h20"), RA.replace("7h20", "12h20"), "transfert aussi : jeu. 7 janv., sur place avant 12 h 20"]);
  await r.inh.defaire(); egal("annuler : le transfert revient comme avant", [M.I.Notes, M.rem(1)], [NA("06/01/2027", "7h20"), RA]);
  M = crem(le(6, 10), NL, "👪 Recueil famille", [{ id: "5", fields: { Title: "Louis MODÈLE", TypeInter: "Transfert", Quand: le(4, 13, 30).toISOString(), Lieu: "Crématorium de Sarrebruck", Statut: "Prévu" } }]); r = await bouger("Crémation", le(6, 10), le(7, 10));
  egal("Sarrebruck, départ un autre jour : la crémation change, le départ garde son jour et c'est dit", [M.I.Notes, H.jj(M.L.Planning.find(x => x.id === "5").fields.Quand), r.dit], [NL, "04/01/2027", "départ gardé : lun. 4 janv. à 13 h 30"]);
  M = crem(le(6, 15), NS, "🚐 Départ 13 h 30"); r = await bouger("Crémation", le(6, 15), le(6, 10), { sansQuestion: true });
  egal("Sarrebruck, le départ ne tient plus et la feuille est déjà sortie : rien ne bouge, et c'est dit", [M.I.Notes, M.rem(1), r.dit], [NS, "🚐 Départ 13 h 30", "départ à vérifier : 13 h 30"]);
  M = crem(le(6, 10), "", "", [{ id: "5", fields: { Title: "Louis MODÈLE", TypeInter: "Sortie de corps", Quand: le(2, 10).toISOString(), Statut: "Prévu", PorteursNoms: "Alex" } }]); r = await bouger("Mise en bière", le(2, 14), le(2, 16), { sansQuestion: true, maintenant: MAINT });
  egal("transfert avant mise en bière : jamais déplacé tout seul, c'est dit avec la famille", [H.hh(M.L.Planning.find(x => x.id === "5").fields.Quand), r.dit, r.inh.attente], ["10h00", "transfert avant mise en bière à vérifier : 10 h · famille aussi : 16 h 30", true]);
  if (fautes.length) { console.error("\n" + fautes.length + " défaut(s)"); process.exit(1); }
})();
