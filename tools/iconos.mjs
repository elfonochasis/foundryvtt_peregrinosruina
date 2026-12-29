// Genera assets/iconos/ a partir de game-icons.net (CC BY 3.0) como tacos de grabado. Uso: node tools/iconos.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import * as C from "../module/config.mjs";
import * as O from "../module/objetos.mjs";
import { CRIATURAS } from "./bestiario.mjs";
const { icons } = createRequire(import.meta.url)("@iconify-json/game-icons/icons.json");
const OUT = new URL("../assets/iconos/", import.meta.url).pathname;
const { slug } = O;
const T = { rojo: "#7a2718", verde: "#2f4d2c", azul: "#26364f", sepia: "#4b4235", ocre: "#5d3a1c", negro: "#2b2826", coral: "#b4463f", violeta: "#4d2f4a" };

/** archivo -> [glifo, tinta] */
const MAPA = {
  "tipo-clase": ["visored-helm", T.rojo], "tipo-habilidad": ["open-book", T.azul], "tipo-vicio": ["evil-eyes", T.violeta], "tipo-arma": ["broadsword", T.rojo], "tipo-armadura": ["breastplate", T.negro], "tipo-equipo": ["swap-bag", T.ocre], "tipo-tatuaje": ["rune-stone", T.negro], "tipo-plegaria": ["prayer", T.sepia], "tipo-reliquia": ["crossed-bones", T.ocre], "tipo-santuario": ["church", T.azul], "tipo-protesis": ["hook", T.negro], "tipo-poder": ["devil-mask", T.coral], "tipo-estado": ["bleeding-heart", T.coral],
  "act-peregrino": ["pilgrim-hat", T.ocre], "act-criatura": ["daemon-skull", T.coral], "act-empleado": ["farmer", T.verde], "act-demonio": ["devil-mask", T.coral],
  "estado-herida": ["bleeding-wound", T.rojo], "estado-enfermedad": ["virus", T.verde], "estado-desesperacion": ["heavy-rain", T.azul], "estado-bendicion": ["candle-light", T.ocre], "estado-otro": ["hourglass", T.negro],
  "plegaria-hablada": ["prayer", T.sepia], "plegaria-escrita": ["tied-scroll", T.sepia], inciativa: ["sprint", T.negro],
  ...Object.fromEntries(Object.entries(C.CLASES).map(([k, c]) => [`clase-${k}`, [c.glifo, c.tinta]])),
  ...Object.fromEntries(C.HABILIDADES.map(h => [`hab-${slug(h.nombre)}`, [h.glifo, { aprendiz: T.azul, oficial: T.verde, maestro: T.rojo }[h.nivel]]])),
  ...Object.fromEntries(C.ARMAS.map(a => [`arma-${slug(a.n)}`, [a.g, T.rojo]])),
  ...Object.fromEntries(O.PROTECCIONES.map(a => [`prot-${slug(a[0])}`, [a[4], T.negro]])),
  ...Object.fromEntries(O.EQUIPO.map(e => [`eq-${slug(e[0])}`, [e[3], { Incienso: T.violeta, "Untos y óleos": T.verde, Exorcismo: T.sepia }[e[2]] ?? T.ocre]])),
  ...Object.fromEntries(Object.entries(O.GLIFOS_KIT).map(([k, g]) => [`kit-${slug(k)}`, [g, T.ocre]])),
  ...Object.fromEntries(C.PODERES.map(p => [`poder-${slug(p.nombre)}`, [p.glifo, T.coral]])),
  ...Object.fromEntries(CRIATURAS.map(({ categoria, f }) => [`criatura-${slug(f[1])}-${categoria}`, [f[1], { animal: T.verde, gente: T.ocre, demonio: T.coral, infernal: T.rojo, jinete: T.negro, espiritu: T.azul, angel: T.sepia, aventura: T.violeta }[categoria]]])),
  ...Object.fromEntries([["lujuria", "chained-heart"], ["pereza", "sloth"], ["ira", "enrage"], ["blasfemia", "snake-tongue"], ["soberbia", "peaks"], ["envidia", "evil-eyes"], ["avaricia", "coins"], ["adiccion", "wine-bottle"], ["gula", "meat"], ["cobardia", "run"]].map(([k, g]) => [`vicio-${k}`, [g, T.violeta]]))
};
const faltan = Object.entries({ ...MAPA, ...Object.fromEntries(Object.values(C.ESTADOS).map(e => [e.label, [e.glifo]])) }).filter(([, [g]]) => !icons[g]);
if (faltan.length) { console.error("Glifos inexistentes:", faltan.map(([k, [g]]) => `${k}→${g}`).join(", ")); process.exit(1); }

/** Azar repetible por nombre, para que cada taco tenga su propio canto mal cortado. */
function azar(s) { let x = [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return () => { x = Math.imul(x ^ (x >>> 15), 2246822507) >>> 0; x = Math.imul(x ^ (x >>> 13), 3266489909) >>> 0; return (x >>> 0) / 2 ** 32; }; }
function canto(r) {
  const n = 5, p = [];
  const lado = f => { for (let i = 0; i < n; i++) p.push(f(20 + (i * 472) / n + r() * 26, 6 + r() * 18).map(v => v.toFixed(0)).join(" ")); };
  lado((a, b) => [a, b]); lado((a, b) => [512 - b, a]); lado((a, b) => [512 - a, 512 - b]); lado((a, b) => [b, 512 - a]);
  return `M${p.join("L")}Z`;
}
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const [archivo, [glifo, tinta]] of Object.entries(MAPA)) {
  const r = azar(archivo);
  const vetas = Array.from({ length: 5 }, () => { const y = 40 + r() * 430, x = r() > .5 ? 24 : 420; return `M${x} ${y.toFixed(0)}l${(30 + r() * 40).toFixed(0)} ${(r() * 8 - 4).toFixed(0)}`; }).join("");
  fs.writeFileSync(`${OUT}${archivo}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><path fill="${tinta}" d="${canto(r)}"/><path fill="none" stroke="#e8e0dc" stroke-width="5" stroke-linecap="round" d="${vetas}"/><g transform="translate(72 72) scale(.72)">${icons[glifo].body.replaceAll("currentColor", "#e8e0dc")}</g></svg>\n`);
}
// Estados de token: glifo solo, claro, como los de Foundry.
for (const [k, e] of Object.entries(C.ESTADOS)) fs.writeFileSync(`${OUT}token-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${icons[e.glifo].body.replaceAll("currentColor", "#fff")}</svg>\n`);
console.log(`${fs.readdirSync(OUT).length} iconos`);
