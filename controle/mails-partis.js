/* Contrôle de la reconnaissance des mails partis d'Outlook (23/12/2026, lib/mails-partis.js) : à quel défunt va un mail à la mairie, et que demande-t-il ?
   Les objets ont la forme de ceux que l'équipe écrit vraiment ; les noms, les adresses et les dossiers sont inventés.
   Changer lib/mails-partis.js, c'est relancer ce contrôle : node controle/mails-partis.js (aussi lancé par controle/pages-sans-erreur.js).
   Attendu, dans l'ordre des lignes : « fini » tout est demandé · « note(…) » une partie est notée, le reste reste à faire · « lire » le scan est à lire ·
   « contenu(…) » on demande si c'était dedans · « nom(…) » on demande si c'est pour ce défunt · « faux(…) » le scan est au nom d'un autre · « rien ». */
const fs = require("fs"), vm = require("vm"), path = require("path"), LIB = path.resolve(__dirname, "..", "lib");
const w = { location: { href: "https://exemple.example/lib/", search: "" }, document: { currentScript: null }, console, localStorage: { getItem: () => null, setItem() {} }, sessionStorage: { getItem: () => null, setItem() {} }, setTimeout, URL };
w.window = w; vm.createContext(w);
for (const f of ["nom-cherche.js", "mails-prives.js", "mails-partis.js"]) vm.runInContext(fs.readFileSync(path.join(LIB, f), "utf8"), w, { filename: f });
const P = w.PFPARTIS, F = "etat.civil@mairie-forbach.example", B = "mairie@behren.example";
const A = P.ranger([["Forbach", F], ["Behren-lès-Forbach", B], ["Metz", "deces@mairie-metz.example"], ["Freyming-Merlebach", "etatcivil@freyming-merlebach.example"], ["Essaiville", "mairie.essaiville@orange.fr"], ["Hombourg-Haut", "mairie@hombourg-haut.example"], ["Petite-Rosselle", "etatcivil@mairie-petiterosselle.example"], ["Saint-Avold", "courrier@mairie-saint-avold.example"], ["Modeleville", "commune.modeleville@gmail.com"]]);
const now = Date.parse("2026-12-23T15:00:00Z"), SIGNATURE = "Bien cordialement,\r\n\r\nL'équipe des Pompes Funèbres BURKHARD\r\nPermanence 24h/24 · 7j/7\r\nForbach – Behren";
let n = 0, ok = 0; const fautes = [];
/* un mail envoyé, comme Microsoft le donne */
const mail = (objet, x = {}) => P.garder({ id: "m" + (++n), subject: objet, bodyPreview: x.txt === undefined ? SIGNATURE : x.txt, toRecipients: (x.a || [F]).map(a => ({ emailAddress: { address: a } })), ccRecipients: [], sentDateTime: x.t || "2026-12-23T13:04:00Z", hasAttachments: x.pj !== false, isDraft: false, webLink: "" }, A, "");
const T = P.gens([["Jeanne EXEMPLE", "", "Madame"], ["Paul MODÈLE", "", "Monsieur"], ["Marie-Thérèse MOREAU", "LAMBERT", "Madame"], ["Louis FORBACH", "", "Monsieur"], ["Rose DÉMO", "", "Madame"], ["Lucie DURAND MARTIN", "", "Madame"]].map(x => ({ titre: x[0], nee: x[1], civ: x[2] })));
/* une ligne « mail à la mairie » d'« À faire aujourd'hui » */
const ligne = (i, ty, x = {}) => ({ k: "L" + i, d: T[i], ty, cim: x.cim || "", repos: x.repos || "", besoin: x.besoin || ["fermeture du cercueil", ty === "Crémation" ? "crémation" : "inhumation"], vus: x.vus || [], de: Date.parse(x.de || "2026-12-20T00:00:00Z") });
const CR = x => [ligne(0, "Crémation", x)], court = L => L.map(z => z.slice(0, 4)).join("+");
const dit = r => Object.keys(r.R).map(k => { const x = r.R[k]; return x.fini ? "fini" : x.question ? x.question.type + "(" + court(x.question.reste) + ")" : x.attend ? "lire" : x.surs.length ? "note(" + court(x.surs[0].pour) + ")" : "rien"; }).join(" ");
const E = (quoi, mails, lignes, attendu, o = {}) => { const M = mails.filter(Boolean), lus = {}; (o.lus || []).forEach((l, i) => { if (l && M[i]) lus[M[i].id] = l; });
  const s = dit(P.juger({ mails: M, lignes, tous: o.tous || T, pris: o.pris && o.pris(M), non: o.non && o.non(M), A, lus, peutLire: !!o.lire, maintenant: now })); if (s === attendu) ok++; else fautes.push(quoi + "\n    attendu : " + attendu + "\n    obtenu  : " + s); };
/* ce que la lecture d'un scan a donné */
const S = (papiers, qui, x = {}) => ({ papiers, pages: papiers.length || 2, nonLues: x.non || 0, qui: qui ? { prenom: qui[0], nom: qui[1] } : null, rate: !!x.rate });
const FE = "Demande de fermeture du cercueil", DC = "Demande de crémation", DI = "Demande d'inhumation", DD = "Déclaration de décès", CD = "Certificat de décès";

/* --- sûr par l'objet --- */
E("fermeture et crémation, NOM + prénom",[mail("demande de fermeture et de crémation Mme EXEMPLE Jeanne")],CR(),"fini");
E("NOM seul, un seul dossier",[mail("demande autorisation de fermeture et crémation Mme EXEMPLE")],CR(),"fini");
E("prénom avant le nom",[mail("fermeture et crémation Jeanne EXEMPLE")],CR(),"fini");
E("minuscules",[mail("fermeture et cremation exemple jeanne")],CR(),"fini");
E("déclaration + fermeture + crémation",[mail("déclaration de décès Mme EXEMPLE fermeture et crémation")],CR(),"fini");
E("inhumation, NOM seul, cimetière dans la commune",[mail("demande autorisation de fermeture et d'inhumation Mme EXEMPLE")],[ligne(0,"Inhumation",{cim:"Forbach"})],"fini");
E("faute de frappe dans nos mots",[mail("attestatopn fermture pour crémtion corps de Monsieur MODÈLE Paul")],[ligne(1,"Crémation")],"fini");
E("faute dans le nom, prénom juste",[mail("fermeture et crémation exemplle jeanne")],CR(),"fini");
E("nom de naissance + prénom",[mail("fermeture et crémation Mme LAMBERT Marie-Thérèse")],[ligne(2,"Crémation")],"fini");
E("nom composé écrit à moitié, avec prénom",[mail("fermeture et crémation DURAND Lucie")],[ligne(5,"Crémation")],"fini");
E("deux mails : décès puis autorisations",[mail("décès EXEMPLE Jeanne",{t:"2026-12-23T08:00:00Z"}),mail("fermeture et crémation Mme EXEMPLE",{a:[B]})],CR(),"fini");
E("crémation dans l'un, fermeture dans l'autre",[mail("fermeture cercueil EXEMPLE Jeanne",{t:"2026-12-23T08:00:00Z"}),mail("crémation Mme EXEMPLE",{a:[B]})],CR(),"fini");
E("transféré (TR:) avec le nom",[mail("TR: fermeture et crémation EXEMPLE Jeanne")],CR(),"fini");
E("réponse avec pièce jointe",[mail("RE: demande de fermeture et de crémation Mme EXEMPLE")],CR(),"fini");
E("adresse d'une personne de la mairie",[mail("fermeture et crémation EXEMPLE Jeanne",{a:["prenom.nom@mairie-forbach.example"]})],CR(),"fini");
E("mairie sur orange.fr",[mail("fermeture et crémation EXEMPLE Jeanne",{a:["mairie.essaiville@orange.fr"]})],CR(),"fini");
E("mairie pas dans l'Annuaire",[mail("fermeture et crémation EXEMPLE Jeanne",{a:["mairie-inconnue@wanadoo.fr"]})],CR(),"fini");
E("nom dans le texte, pas dans l'objet",[mail("demande de fermeture et crémation",{txt:"Bonjour, voici la demande pour Mme EXEMPLE Jeanne. Bien cordialement"})],CR(),"fini");

/* --- objet « décès » seul --- */
E("décès NOM Prénom, téléphone : on demande",[mail("décès EXEMPLE Jeanne")],CR(),"contenu(ferm+crém)");
E("décès NOM Prénom, ordinateur : on lit le scan",[mail("décès EXEMPLE Jeanne")],CR(),"lire",{lire:true});
E("scan lu : tout y est",[mail("décès EXEMPLE Jeanne")],CR(),"fini",{lire:true,lus:[S([DD,CD,FE,DC],["Jeanne","EXEMPLE"])]});
E("scan lu : il manque la crémation",[mail("décès EXEMPLE Jeanne")],CR(),"note(acte+ferm)",{lire:true,lus:[S([DD,CD,FE],["Jeanne","EXEMPLE"])]});
E("scan lu : seulement la déclaration",[mail("décès EXEMPLE Jeanne")],CR(),"note(acte)",{lire:true,lus:[S([DD,CD],["Jeanne","EXEMPLE"])]});
E("une page pas lue : on demande",[mail("décès EXEMPLE Jeanne")],CR(),"contenu(crém)",{lire:true,lus:[S([DD,CD,FE],["Jeanne","EXEMPLE"],{non:1})]});
E("scan illisible : on demande",[mail("décès EXEMPLE Jeanne")],CR(),"contenu(ferm+crém)",{lire:true,lus:[{rate:true}]});
E("scan d'un autre défunt : elle le dit",[mail("décès EXEMPLE Jeanne")],CR(),"faux(ferm+crém)",{lire:true,lus:[S([DD,FE,DC],["Paul","MODÈLE"])]});
E("dossier décès monsieur NOM Prénom",[mail("dossier décès monsieur MODÈLE Paul")],[ligne(1,"Crémation")],"contenu(ferm+crém)");
E("DC NOM",[mail("DC EXEMPLE")],CR(),"contenu(ferm+crém)");
E("demande Mr NOM",[mail("demande Mr MODÈLE")],[ligne(1,"Crémation")],"contenu(ferm+crém)");
E("certificat de décès NOM Prénom",[mail("certificat de décès EXEMPLE Jeanne")],CR(),"contenu(ferm+crém)");
E("sans pièce jointe : on demande",[mail("fermeture et crémation EXEMPLE Jeanne",{pj:false})],CR(),"contenu(ferm+crém)");

/* --- les feuilles que la lecture reconnaît depuis le 24/12 et le 28/12 --- */
const AM = "Autorisation de la mairie", CC = "Certificat de crémation";
E("« autorisation » : peut-être notre demande au titre mal lu, on demande",[mail("décès EXEMPLE Jeanne")],CR(),"contenu(ferm+crém)",{lire:true,lus:[S([AM],["Jeanne","EXEMPLE"])]});
E("déclaration, fermeture et une « autorisation » : on demande le reste",[mail("décès EXEMPLE Jeanne")],CR(),"contenu(crém)",{lire:true,lus:[S([DD,CD,FE,AM],["Jeanne","EXEMPLE"])]});
E("tout y est, avec une « autorisation » en plus",[mail("décès EXEMPLE Jeanne")],CR(),"fini",{lire:true,lus:[S([DD,FE,DC,AM],["Jeanne","EXEMPLE"])]});
E("TR: SCAN lu, seulement une « autorisation » : on demande",[mail("TR: SCAN")],CR(),"nom(ferm+crém)",{lire:true,lus:[S([AM],null)]});
E("partie médicale visible, donc rien de gardé : on demande",[mail("décès EXEMPLE Jeanne")],CR(),"contenu(ferm+crém)",{lire:true,lus:[S([],null,{non:3})]});
E("TR: SCAN lu, un certificat de crémation : c'est pour l'urne",[mail("TR: SCAN")],CR(),"rien",{lire:true,lus:[S([CC],["Jeanne","EXEMPLE"])]});

/* --- inhumation dans une autre commune (R. 2213-31) --- */
E("inhumation demandée à la mairie du décès seulement : la fermeture compte, l'inhumation reste",[mail("fermeture et inhumation EXEMPLE Jeanne")],[ligne(0,"Inhumation",{cim:"Behren-lès-Forbach"})],"note(ferm)");
E("« décès NOM », cimetière ailleurs : on ne demande que ce que cette mairie peut donner",[mail("décès EXEMPLE Jeanne")],[ligne(0,"Inhumation",{cim:"Behren-lès-Forbach"})],"contenu(ferm)");
E("sans nom, il ne reste que l'inhumation, demandée ailleurs : rien",[mail("TR: SCAN")],[ligne(0,"Inhumation",{cim:"Behren-lès-Forbach",besoin:["inhumation"]})],"rien");
E("idem, scan entièrement lu",[mail("fermeture et inhumation EXEMPLE Jeanne")],[ligne(0,"Inhumation",{cim:"Behren-lès-Forbach"})],"note(ferm)",{lire:true,lus:[S([FE,DI],["Jeanne","EXEMPLE"])]});
E("les deux mairies ont reçu la leur",[mail("fermeture EXEMPLE Jeanne",{t:"2026-12-23T08:00:00Z"}),mail("inhumation du corps de Madame Jeanne EXEMPLE le Mardi 29 décembre à 10h au cimetière de Behren",{a:[B]})],[ligne(0,"Inhumation",{cim:"Behren-lès-Forbach"})],"fini");
E("cimetière sans commune connue : on accepte",[mail("fermeture et inhumation EXEMPLE Jeanne")],[ligne(0,"Inhumation",{cim:"Cimetière du Centre"})],"fini");

/* --- sans nom --- */
E("sans nom, téléphone, un seul dossier",[mail("fermeture de cercueil")],CR(),"nom(ferm+crém)");
E("TR: SCAN, ordinateur : on lit",[mail("TR: SCAN",{txt:"De : PF Burkhard <contact@pf-burkhard.fr> Envoyé : mercredi 23 décembre 2026 14:02 À : contact@pf-burkhard.fr Objet : SCAN"})],CR(),"lire",{lire:true});
E("TR: SCAN lu, nom et feuilles trouvés",[mail("TR: SCAN")],CR(),"fini",{lire:true,lus:[S([DD,FE,DC],["Jeanne","EXEMPLE"])]});
E("TR: SCAN lu, une facture",[mail("TR: SCAN")],CR(),"rien",{lire:true,lus:[S(["Facture"],null)]});
E("TR: SCAN lu, quelqu'un d'inconnu",[mail("TR: SCAN")],CR(),"rien",{lire:true,lus:[S([DD,FE,DC],["Henri","SPÉCIMEN"])]});
E("sans nom, crémation : jamais pour une inhumation",[mail("demande autorisation de fermeture de crémation et pose de scellé à 11h30")],[ligne(0,"Inhumation"),ligne(1,"Crémation")],"rien nom(ferm+crém)");
E("sans nom, deux dossiers : une seule question, la mairie du lieu de repos",[mail("fermeture de cercueil",{a:[B]})],[ligne(0,"Crémation",{repos:"Forbach"}),ligne(1,"Crémation",{repos:"Behren-lès-Forbach"})],"rien nom(ferm+crém)");
E("sans nom mais juste après un mail nommé (inconnu) : rien",[mail("décès SPÉCIMEN Henri",{t:"2026-12-23T13:03:00Z"}),mail("TR: SCAN")],CR(),"rien");
E("la suite d'un mail nommé : même défunt",[mail("décès EXEMPLE Jeanne",{t:"2026-12-23T13:03:00Z"}),mail("fermeture et crémation")],[ligne(0,"Crémation"),ligne(1,"Crémation")],"fini rien");
const D2=()=>[ligne(4,"Crémation"),ligne(0,"Crémation")], H=x=>"2026-12-23T13:"+x+":00Z";
E("sans nom, 5 minutes après un mail qui demandait déjà tout pour une autre : on demande pour celle qui reste",[mail("fermeture et crémation DÉMO Rose",{t:H("00")}),mail("TR: SCAN",{t:H("05")})],D2(),"fini nom(ferm+crém)");
E("même chose, mais déjà noté (sa ligne n'est plus là)",[mail("fermeture et crémation DÉMO Rose",{t:H("00")}),mail("TR: SCAN",{t:H("05")})],[ligne(0,"Crémation")],"nom(ferm+crém)");
E("sans nom, entre deux personnes à compléter : chacune sa question, pas une de plus",[mail("décès DÉMO Rose",{t:H("00")}),mail("décès EXEMPLE Jeanne",{t:H("04")}),mail("TR: SCAN",{t:H("06")})],D2(),"contenu(ferm+crém) contenu(ferm+crém)");
E("sans nom, 5 minutes après « décès NOM » : la suite du même envoi",[mail("décès DÉMO Rose",{t:H("00")}),mail("TR: SCAN",{t:H("05")})],D2(),"contenu(ferm+crém) rien");
E("sans nom, juste AVANT un mail nommé : pas la suite",[mail("TR: SCAN",{t:H("03")}),mail("décès DÉMO Rose",{t:H("05")})],D2(),"contenu(ferm+crém) nom(ferm+crém)");
E("« Oui » pour l'une : plus rien demandé pour l'autre",[mail("TR: SCAN")],[ligne(0,"Crémation")],"rien",{pris:M=>({[M[0].cle]:T[4]})});
E("noté pour quelqu'un d'ancien : pareil",[mail("TR: SCAN")],[ligne(0,"Crémation")],"rien",{pris:M=>({[M[0].cle]:null})});
E("un « Non » : on demande pour la suivante",[mail("TR: SCAN")],D2().slice(1),"nom(ferm+crém)",{non:M=>({[M[0].cle]:1})});
E("deux « Non » : on ne demande plus",[mail("TR: SCAN")],D2(),"rien rien",{non:M=>({[M[0].cle]:2})});
E("les deux noms dans l'objet, noté pour l'une : l'autre aussi",[mail("fermeture et crémation DÉMO Rose et EXEMPLE Jeanne")],[ligne(0,"Crémation")],"nom(ferm+crém)",{pris:M=>({[M[0].cle]:T[4]})});
E("sans nom, vieux de 5 jours : rien",[mail("fermeture de cercueil",{t:"2026-12-18T10:00:00Z"})],CR({de:"2026-12-17T00:00:00Z"}),"rien");
E("RE: sans objet, avec pièce : rien",[mail("RE: ")],CR(),"rien");
{ const m=mail("fermeture de cercueil"); E("déjà répondu « non » pour ce mail",[m],CR({vus:[m.cle]}),"rien");
  E("« non » pour la première : la question passe à la suivante",[m],[ligne(0,"Crémation",{vus:[m.cle]}),ligne(1,"Crémation")],"rien nom(ferm+crém)"); }

/* --- pas lui --- */
E("quelqu'un d'inconnu",[mail("décès SPÉCIMEN Henri")],CR(),"rien");
E("même nom, autre prénom : on demande",[mail("fermeture et crémation EXEMPLE Henri")],CR(),"nom(ferm+crém)");
{ const T2=P.gens([{titre:"Jeanne EXEMPLE",civ:"Madame"},{titre:"Henri EXEMPLE",civ:"Monsieur"}]), l=i=>({...ligne(0,"Crémation"),k:"L"+i,d:T2[i]});
  E("deux dossiers au même nom, NOM seul : on demande",[mail("fermeture et crémation EXEMPLE")],[l(0)],"nom(ferm+crém)",{tous:T2});
  E("deux dossiers au même nom, avec le prénom",[mail("fermeture et crémation EXEMPLE Henri")],[l(0),l(1)],"rien fini",{tous:T2}); }
E("« Mr EXEMPLE » quand on ne connaît que Mme : on demande",[mail("fermeture et crémation Mr EXEMPLE")],CR(),"nom(ferm+crém)");
E("« Mme EXEMPLE » : c'est elle",[mail("fermeture et crémation Mme EXEMPLE")],CR(),"fini");
E("« Mme MODÈLE Paul », civilité tapée de travers mais le prénom est là",[mail("fermeture et crémation Mme MODÈLE Paul")],[ligne(1,"Crémation")],"fini");
E("nom qui est aussi une commune : « à Forbach » n'est pas Louis FORBACH",[mail("fermeture et crémation SPÉCIMEN Henri à Forbach")],[ligne(3,"Crémation")],"rien");
E("nom qui est aussi une commune, avec le prénom",[mail("fermeture et crémation FORBACH Louis")],[ligne(3,"Crémation")],"fini");
E("nom de naissance d'une autre, autre prénom",[mail("fermeture et crémation LAMBERT Henri")],[ligne(2,"Crémation")],"rien");
E("mail d'avant le décès",[mail("fermeture et crémation EXEMPLE Jeanne",{t:"2026-12-15T10:00:00Z"})],CR(),"rien");
{ const m=mail("fermeture et crémation EXEMPLE Jeanne"); E("mail déjà noté",[m],CR({vus:[m.cle]}),"rien"); }
{ const a=mail("fermeture de cercueil"), b=mail("fermeture et crémation EXEMPLE Jeanne"); E("deux mails la même minute : seul celui déjà noté est écarté",[a,b],CR({vus:[a.cle]}),"fini"); }

/* --- autres sujets --- */
E("inhumation d'urne",[mail("demande d'inhumation d'urne de Mme EXEMPLE Jeanne")],CR(),"rien");
E("travaux",[mail("Demande d'autorisation de travaux EXEMPLE")],CR(),"rien");
E("facture",[mail("Facture EXEMPLE Jeanne")],CR(),"rien");
E("vœux (tout le monde en copie cachée)",[mail("Joyeuses fêtes de la part de PF BURKHARD 🎄",{a:["contact@pf-burkhard.fr"],pj:false})],CR(),"rien");
E("vœux à plus de 5 mairies",[mail("Joyeuses fêtes",{a:[F,B,"a@mairie-a.example","b@mairie-b.example","c@mairie-c.example","d@mairie-d.example"],pj:false})],CR(),"rien");
E("à une marbrerie",[mail("fermeture et crémation EXEMPLE Jeanne",{a:["contact@marbrerie.example"]})],CR(),"rien");
E("à une assurance (« deces@ »)",[mail("décès EXEMPLE Jeanne",{a:["deces@assurance.example"]})],CR(),"rien");
E("personnel",[mail("Personnel : décès EXEMPLE Jeanne")],CR(),"rien");
E("parti de l'appli",[mail("Mairie de Forbach – 2026-12-23 – Demande de fermeture – EXEMPLE Jeanne")],CR(),"rien");
E("réponse sans pièce jointe",[mail("RE: fermeture et crémation EXEMPLE Jeanne",{pj:false})],CR(),"rien");
E("parti il y a 10 secondes : on attend",[mail("fermeture et crémation EXEMPLE Jeanne",{t:"2026-12-23T14:59:50Z"})],CR(),"rien");
E("téléphone, mail d'il y a 5 minutes : on laisse l'ordinateur lire le scan",[mail("décès EXEMPLE Jeanne",{t:"2026-12-23T14:55:00Z"})],CR(),"lire");
E("téléphone, 20 minutes après : on demande",[mail("décès EXEMPLE Jeanne",{t:"2026-12-23T14:40:00Z"})],CR(),"contenu(ferm+crém)");
E("« décès » puis « crémation » : le premier est lu, le second suffit pour la crémation",[mail("décès EXEMPLE Jeanne",{t:"2026-12-23T08:00:00Z"}),mail("crémation EXEMPLE Jeanne")],CR(),"contenu(ferm)");
E("mail à deux mairies à la fois",[mail("fermeture et inhumation EXEMPLE Jeanne",{a:[F,B]})],[ligne(0,"Inhumation",{cim:"Behren-lès-Forbach"})],"fini");

/* --- quelle mairie --- */
[["etat.civil@mairie-forbach.example", "Forbach"], ["mairie.essaiville@orange.fr", "Essaiville"], ["communedemodeleville@gmail.com", "Modeleville"], ["etat-civil@ville-inconnue.example", ""], ["contact@credit-commun.example", null], ["communication@journal.example", null], ["cc@communautedecommunes.example", null], ["x@orange.fr", null], ["décès@mairie-metz.example", "Metz"], ["mairie@hombourg-haut.example", "Hombourg-Haut"], ["village@vacances.example", null]]
  .forEach(x => { const r = P.mairieDe(x[0], A, ""); if (r === x[1]) ok++; else fautes.push("mairie de " + x[0] + "\n    attendu : " + JSON.stringify(x[1]) + "\n    obtenu  : " + JSON.stringify(r)); });

fautes.forEach(f => console.log("❌ " + f));
console.log((fautes.length ? "❌ " : "✅ ") + "mails partis d'Outlook : " + ok + " exemples justes" + (fautes.length ? ", " + fautes.length + " à revoir : ne pas mettre en service." : ""));
if (fautes.length) process.exit(1);
