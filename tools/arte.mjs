// Dibuja assets/estampa.svg: el paisaje de la cabecera, tallado en claro para que la tinta la ponga el CSS. Uso: node tools/arte.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
const { icons } = createRequire(import.meta.url)("@iconify-json/game-icons/icons.json");
let x = 20251229; const r = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; };
const W = 1200, H = 260, HUESO = "#e8e0dc", n = v => v.toFixed(1);
const colina = u => 196 - 34 * Math.sin((u / W) * 3.4 + .5) - 12 * Math.sin((u / W) * 9);
const lejos = u => 150 - 26 * Math.sin((u / W) * 5 + 2.2) - 8 * Math.sin((u / W) * 14);
/** Trazo de gubia: entra fino, engorda y sale fino. */
const gubia = (x1, y1, x2, y2, g) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, px = (-dy / l) * g, py = (dx / l) * g, mx = x1 + dx * .4, my = y1 + dy * .4; return `M${n(x1)} ${n(y1)}Q${n(mx + px)} ${n(my + py)} ${n(x2)} ${n(y2)}Q${n(mx - px)} ${n(my - py)} ${n(x1)} ${n(y1)}Z`; };
let lluvia = "", surcos = "", fondo = "";
for (let i = 0; i < 150; i++) { const a = r() * (W + 80), b = r() * 150 - 10, l = 12 + r() * 34; if (Math.hypot(a - 905, b - 62) < 74 || b + l > lejos(Math.min(W, Math.max(0, a))) - 8) continue; lluvia += gubia(a, b, a - l * .36, b + l, .7 + r() * .9); }
for (let u = -10; u < W + 10; u += 9) { const y = lejos(u), l = 14 + r() * 22; fondo += gubia(u, y + 3 + r() * 4, u + 7 + r() * 5, y + l, 1 + r()); }
for (let f = 0; f < 6; f++) for (let u = -20 + r() * 20; u < W; u += 24 + r() * 34) { const y = colina(u) + 9 + f * 12 + r() * 6, l = 18 + r() * 34; surcos += gubia(u, y, u + l, colina(u + l) + 9 + f * 12 + r() * 5, .8 + r() * 1.5); }
const linea = f => { let d = ""; for (let u = 0; u <= W; u += 12) d += `${u ? "L" : "M"}${u} ${n(f(u) + r() * 2.4 - 1.2)}`; return d; };
const luna = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2, R = 43 + r() * 4; return `${n(905 + Math.cos(a) * R)} ${n(62 + Math.sin(a) * R)}`; }).join("L");
const cosa = (g, u, tam, hunde = 6) => `<g transform="translate(${u - tam / 2} ${n(colina(u) - tam + hunde)}) scale(${n(tam / 512)}${""})">${icons[g].body.replaceAll("currentColor", HUESO)}</g>`.replace(/scale\([\d.]+\)/, `scale(${(tam / 512).toFixed(4)})`);
const aves = [[690, 44, 9], [716, 58, 7], [668, 66, 6], [742, 36, 6]].map(([u, y, t]) => `M${u - t} ${y - t * .5}Q${u - t * .4} ${y - t * .7} ${u} ${y}Q${u + t * .4} ${y - t * .7} ${u + t} ${y - t * .4}`).join("");
fs.writeFileSync(new URL("../assets/estampa.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><g fill="${HUESO}"><path opacity=".5" d="${lluvia}"/><path d="M${luna}Z"/><path opacity=".45" d="${fondo}"/><path d="${surcos}" opacity=".85"/></g><g fill="none" stroke="${HUESO}" stroke-linejoin="round"><path stroke-width="2" opacity=".6" d="${linea(lejos)}"/><path stroke-width="4" d="${linea(colina)}"/><path stroke-width="2.4" stroke-linecap="round" d="${aves}"/></g>${cosa("dead-wood", 1130, 74)}${cosa("tombstone", 560, 26, 4)}${cosa("tombstone", 594, 20, 3)}${cosa("church", 450, 46, 5)}</svg>\n`);
fs.writeFileSync(new URL("../assets/muerte.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${icons["grim-reaper"].body.replaceAll("currentColor", HUESO)}</svg>\n`);
console.log("estampa.svg, muerte.svg");
