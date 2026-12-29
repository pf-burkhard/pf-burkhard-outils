/* Contrôle : deux outils de lib/ ne prennent jamais le même nom (29/12/2026).
   Beaucoup commencent par « if(window.PFX) return; » pour ne se charger qu'une fois, puis posent window.PFX. Si deux fichiers DIFFÉRENTS font ça avec le même nom
   et qu'une page charge les deux, le premier arrivé éteint le second, sans aucun message : sur la page du défunt, le dossier de crémation et le trajet
   vers le crématorium s'éteignaient ainsi l'un l'autre (PFCREMA).
   Lancer : node controle/noms-globaux.js   (aucun réseau) */
"use strict";
const fs = require("fs"), path = require("path"), R = path.resolve(__dirname, "..");
const lire = f => fs.readFileSync(path.join(R, f), "utf8");
/* les noms qu'un fichier garde pour lui : il s'arrête s'ils existent déjà ET c'est lui qui les pose (tester le nom d'un AUTRE outil n'est pas un doublon) */
const gardes = t => [...new Set([...t.matchAll(/if ?\((?:[^()]*\|\| ?)?window\.(PF[A-Z0-9_]+)\) ?return/g)].map(m => m[1]))].filter(n => new RegExp("window\\." + n + " ?= ?[^=]").test(t));
const fautes = [], egal = (quoi, ok) => { console.log((ok ? "✅ " : "❌ ") + quoi); if (!ok) fautes.push(quoi); };

/* le contrôle voit bien ce qu'il doit voir */
egal("un outil qui garde son nom est vu", gardes("(function(){ if(window.PFX) return; window.PFX={a:1}; })()").join() === "PFX");
egal("tester le nom d'un autre outil ne compte pas", !gardes("(function(){ if(!document||window.PFY) return; window.PFX={a:1}; })()").length);
egal("deux outils qui partagent un nom exprès (chacun ajoute le sien) ne comptent pas", !gardes("if(window.PFX&&window.PFX.b) return; window.PFX=Object.assign(window.PFX||{},{b:1});").length);

const libs = fs.readdirSync(path.join(R, "lib")).filter(f => /\.js$/.test(f)), garde = {};
for (const f of libs) for (const n of gardes(lire("lib/" + f))) (garde[n] = garde[n] || []).push(f);
const pages = [];
(function voir(d) { for (const e of fs.readdirSync(path.join(R, d), { withFileTypes: true })) { if (/^(\.|node_modules|controle|lib)/.test(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) voir(p); else if (/\.html$/.test(e.name)) pages.push(p); } })("");
const doubles = [];
for (const p of pages) { const L = new Set([...lire(p).matchAll(/<script[^>]*src="(?:\.\.\/)*(?:\.\/)?lib\/([\w-]+\.js)/g)].map(m => m[1]));
  for (const n in garde) { const D = garde[n].filter(f => L.has(f)); if (D.length > 1) doubles.push(p + " : lib/" + D.join(" et lib/") + " prennent le même nom " + n + ", un seul des deux marche"); } }
doubles.forEach(x => egal(x, false));
if (!doubles.length) egal(libs.length + " outils, " + pages.length + " pages : aucun ne prend le nom d'un autre", true);
if (fautes.length) { console.log("\n" + fautes.length + " défaut(s) : ne pas mettre en service."); process.exit(1); }
console.log("\nTout est vert.");
