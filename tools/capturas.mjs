// Pinta las plantillas reales con datos de los compendios y hace las capturas de docs/capturas/.
// Uso: node tools/capturas.mjs [carpeta]   (Playwright con Chromium; rutas opcionales en PLAYWRIGHT, CHROMIUM y FA (Font Awesome))
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { cargar, director, jugador, pintar, pulsar, sim } from "../tests/simulador.mjs";
import { PACKS, documentos } from "./contenido.mjs";

const raiz = path.resolve(new URL("..", import.meta.url).pathname);
const salida = path.resolve(process.argv[2] ?? `${raiz}/docs/capturas`);
fs.mkdirSync(salida, { recursive: true });
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)("playwright");
const B = await cargar();
const todo = PACKS.flatMap(documentos);
const de = (n, tipo) => { const { _id, _key, folder, ownership, effects, ...d } = structuredClone(todo.find(x => x.name === n && (!tipo || x.type === tipo)) ?? (() => { throw new Error(n); })()); return d; };

// Lo que el CSS de Foundry aplica a formularios y ventanas, para ver que las hojas aguantan.
const nucleo = `@layer core { *{box-sizing:border-box} body{margin:0;background:#3b3d40;font:14px Signika,sans-serif;color:#eee}
 button{display:flex;align-items:center;justify-content:center;gap:4px;height:32px;width:100%;padding:0 8px;background:#333;color:#eee;border:1px solid #777;border-radius:4px;font-size:14px;line-height:1}
 input[type=text],input[type=number],select{height:32px;width:100%;padding:0 8px;background:rgba(0,0,0,.2);color:#eee;border:1px solid #777;border-radius:4px}
 h1,h2,h3{margin:0 0 .5rem;font-weight:bold;border-bottom:1px solid #999} ul,ol{margin:.5em 0;padding-left:20px} li{margin-bottom:.5em} p{margin:.5em 0} img{border:1px solid #000;max-width:100%} table{border:1px solid #888;background:rgba(0,0,0,.1);width:100%;margin:.5rem 0} tr:nth-child(even){background:rgba(0,0,0,.1)} fieldset{border:1px solid #999;border-radius:4px;padding:8px}
 .application{display:flex;flex-direction:column;position:relative;border-radius:6px} .window-header{display:flex;align-items:center;height:36px;padding:0 8px;flex:none} .window-title{flex:1} .window-content{flex:1;display:flex;flex-direction:column;padding:16px;overflow:hidden;min-height:0} .form-footer{display:flex} prose-mirror{display:block}
 .chat{width:300px;display:grid;gap:10px;align-content:start} .chat-message{background:#e2ded1;color:#222;padding:8px;border-radius:4px;font-size:14px} }`;
const css = `<link rel="stylesheet" href="/styles/peregrinosruina.css"><link rel="stylesheet" href="/fa/css/all.min.css">`;
const url = h => h.replaceAll("systems/peregrinosruina/", "/");
const ventana = (clases, titulo, cuerpo, w, h) => `<div class="application peregrinosruina ${clases}" style="width:${w}px;${h ? `height:${h}px` : ""}"><header class="window-header"><h4 class="window-title" style="margin:0">${titulo}</h4><button class="header-control" style="width:24px"><i class="fa-solid fa-xmark"></i></button></header><section class="window-content">${cuerpo}</section></div>`;
const parte = h => `<div data-application-part="hoja">${h}</div>`;
const dialogo = (o, w = 440) => ventana("dialog pr-dialogo", o.window.title, `<form class="dialog-form"><div class="dialog-content standard-form">${o.content}</div><footer class="form-footer">${o.buttons.map(b => `<button type="button"><i class="${b.icon ?? ""}"></i><span>${b.label}</span></button>`).join("")}</footer></form>`, w);
const servidor = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const f = u.startsWith("/fa/") ? path.join(process.env.FA ?? raiz, u.slice(3)) : u.startsWith("/_") ? salida + u : raiz + u;
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": { ".css": "text/css", ".svg": "image/svg+xml", ".html": "text/html", ".webp": "image/webp", ".woff2": "font/woff2" }[path.extname(f)] ?? "application/octet-stream" });
  r.end(fs.readFileSync(f));
}).listen(0);
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
async function foto(nombre, html, ancho, alto, antes) {
  const p = await nav.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1.5 });
  const f = `${salida}/_${nombre}.html`;
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${nucleo}</style>${css}<body>${url(html)}`);
  await p.goto(`http://127.0.0.1:${servidor.address().port}/_${nombre}.html`);
  await p.waitForTimeout(400);
  await antes?.(p);
  const malos = await p.evaluate(() => {
    const fuera = [...document.querySelectorAll(".peregrinosruina *, .pr-chat *")].filter(e => e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== "inline" && !e.matches("select, .pr-estampa, .pr-vela, .pr-velas, .pr-medida, .pr-segmentos *")).map(e => `${e.tagName}.${e.className}: ${String(e.value || e.textContent).trim().slice(0, 40)}`);
    const chicos = [...document.querySelectorAll(".peregrinosruina *, .pr-chat *")].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => `letra pequeña: ${e.textContent.trim().slice(0, 20)}`);
    return [...fuera, ...chicos];
  });
  if (malos.length) console.log(nombre, "→", [...new Set(malos)].slice(0, 8));
  await p.screenshot({ path: `${salida}/${nombre}.jpg`, type: "jpeg", quality: 84, fullPage: true });
  await p.close(); fs.unlinkSync(f);
}

/* Personajes */
const crear = (name, clase, x, items) => { const a = new B.PRActor({ name, type: "peregrino", img: B.icono(`clase-${clase}`), items, system: { clase, creacion: false, ...x } }); a.dueno = jugador; return a; };
const rasgos = (l, c = {}) => { const [f, g, i, k, p, cu, m, co] = l, r = (base, n) => ({ base, clase: c[n] ?? 0, otro: 0 }); return { atributos: { fuerza: r(f, "fuerza"), agilidad: r(g, "agilidad"), intelecto: r(i, "intelecto"), combate: r(k, "combate"), presencia: r(p, "presencia") }, salvaciones: { cuerpo: r(cu, "cuerpo"), miedo: r(m, "miedo"), cordura: r(co, "cordura") } }; };
const hab = (n, foco = "") => ({ ...de(n, "habilidad"), system: { ...de(n, "habilidad").system, foco } });
const gorlyn = crear("Hermano Gorlyn de Seckored", "clerigo", { ...rasgos([24, 27, 34, 31, 28, 22, 21, 24], B.CLASES.clerigo.mods), resolucion: { value: 9, min: 0 }, fe: { value: 41, min: 5 }, salud: { value: 9, base: 16 }, heridas: { value: 1, max: 2 }, pesar: { value: 8, min: 2 }, fatiga: 2, nivel: 2, px: 27, pm: 0, monedas: 74, oficio: "Inscriptor de oraciones", santo: "Binjeer el Benevolente", cambio: "Tras una tragedia que azotó a tu familia, solo la Iglesia se apiadó de vosotros.", trasfondo: { texto: "Sobreviviste a una plaga.", beneficio: "Inmune a las plagas", defecto: "-5 a Cuerpo" } },
  [de("Maza"), { ...de("Bastón"), system: { ...de("Bastón").system, equipada: false } }, { ...de("Cota de malla"), system: { ...de("Cota de malla").system, pa: { value: 3, max: 5 } } }, de("Escudo"), hab("Leer y escribir"), hab("Religión"), hab("Primeros auxilios"), hab("Herbología"), hab("Artesanía", "inscriptor de oraciones"), de("Soberbia"), de("Fuertes de manos y corazón"), de("No hay motivo para temer"), de("Plegaria escrita: Sagrado"), de("Sangre victoriosa de Binjeer"), de("Sigilo de fortuna"), de("Libro de destierro"), de("Incienso purificador"), de("Mirrosh (x5)"), de("Raciones (7)")]);
await gorlyn.heridaDeTabla("cortante", { resultado: 4 });
await gorlyn.toggleStatusEffect("deshidratado", { active: true });
const hoja = async (a, ed) => { const h = new B.HojaPeregrino(a); h._edicion = !!ed; return parte(pintar("templates/peregrino.hbs", await h._prepareContext({}))); };
const baja = n => p => p.evaluate(y => { document.querySelector(".pr-pagina").scrollTop = y; }, n);
await foto("hoja", ventana("pr-hoja pr-peregrino", gorlyn.name, await hoja(gorlyn), 860, 880), 860, 880);
await foto("hoja-abajo", ventana("pr-hoja pr-peregrino", gorlyn.name, await hoja(gorlyn), 860, 880), 860, 880, baja(760));
const ysolda = crear("Ysolda", "guerrero", { ...rasgos([33, 29, 21, 36, 26, 24, 22, 20], B.CLASES.guerrero.mods), salud: { value: 17, base: 17 }, heridas: { value: 3, max: 3 }, pesar: { value: 2, min: 2 }, px: 44, nivel: 2, pm: 20, monedas: 60, oficio: "Mercenario", santo: "Tuelan y Tuelash", trasfondo: { texto: "Fuiste el escudero de un caballero famoso.", beneficio: "+5 a Combate y Cuerpo", defecto: "-5 a Presencia" } }, [de("Hacha de batalla"), de("Daga"), de("Armadura de cuero"), hab("Entrenamiento con armas"), hab("Tiro con arco"), hab("Soltura"), hab("Cortesía"), de("Ira"), de("Capa encerada")]);
await foto("hoja-guerrera", ventana("pr-hoja pr-peregrino", ysolda.name, await hoja(ysolda), 860, 880), 860, 880);
await foto("hoja-edicion", ventana("pr-hoja pr-peregrino", ysolda.name, await hoja(ysolda, true), 860, 880), 860, 880, baja(150));
await foto("estrecha", ventana("pr-hoja pr-peregrino", gorlyn.name, await hoja(gorlyn), 540, 880), 540, 880);

/* Creación */
const nuevo = new B.PRActor({ name: "Aldo el Mudo", type: "peregrino" });
const c = new B.Creacion(nuevo); await c.tirarTodo("mercader");
await foto("creacion", ventana("pr-hoja pr-creacion", "Nuevo peregrino", parte(pintar("templates/creacion.hbs", await c._prepareContext())), 760, 860), 760, 860);
await foto("creacion-abajo", ventana("pr-hoja pr-creacion", "Nuevo peregrino", parte(pintar("templates/creacion.hbs", await c._prepareContext())), 760, 860), 760, 860, baja(820));

/* Criaturas y objetos */
const cri = async (n, ed) => { const a = new B.PRActor(de(n)), h = new B.HojaCriatura(a); h._edicion = !!ed; return parte(pintar("templates/criatura.hbs", await h._prepareContext({}))); };
const obj = async n => parte(pintar("templates/objeto.hbs", await new B.HojaObjeto(new B.PRItem(de(n)))._prepareContext({})));
await foto("bestiario", `<div style="display:flex;gap:16px;align-items:start">${ventana("pr-hoja pr-criatura", "Bruja", await cri("Bruja"), 600, 720)}${ventana("pr-hoja pr-objeto", "Hacha de batalla", await obj("Hacha de batalla"), 500, 720)}</div>`, 1116, 720);
await foto("criatura-edicion", ventana("pr-hoja pr-criatura", "Necrófago", await cri("Necrófago", true), 600, 760), 600, 760);
await foto("estado-objeto", ventana("pr-hoja pr-objeto", "Reliquia", await obj("Cúbito de C’lara"), 500, 560), 500, 560);

/* Chat */
const oso = new B.PRActor(de("Oso")), posesor = new B.PRActor(de("Posesor"));
const blanco = a => { for (const u of [director, jugador]) { u.targets.clear(); if (a) u.targets.add({ actor: a, name: a.name }); } };
const M = () => game.messages.contents.at(-1), R0 = { rapido: true };
game.user = jugador; jugador.character = gorlyn;
sim.dados.push(37); await B.tirar(gorlyn, "fe", R0); const exito = M();
blanco(oso); sim.dados.push(22, 8, 4); await B.atacar(ysolda, ysolda.itemTypes.arma[0], R0); const golpe = game.messages.contents.at(-2);
sim.dados.push(88, 40); await B.tirar(gorlyn, "agilidad", R0); const pifia = M();
sim.dados.push(5, 2); await B.efectoDesesperacion(gorlyn, 14); const des = M();
await ysolda.heridaDeTabla("perforante", { resultado: 8 }); const her = M();
sim.dados.push(20); await B.tirar(gorlyn, "fe", { ...R0, titulo: "Fuertes de manos y corazón" });
sim.respuestas.push({ mod: "0", suelta: "0" }); sim.dados.push(12); await B.recitar(gorlyn, gorlyn.itemTypes.plegaria[0]); const pleg = M();
game.user = director;
const msg = m => `<li class="chat-message pr-chat" style="list-style:none"><div class="message-content">${m._source.content}</div></li>`;
await foto("chat", `<div style="display:flex;gap:18px;padding:16px;align-items:start">${[[exito, golpe], [pifia, des], [her, pleg]].map(l => `<ol class="chat" style="padding:0;margin:0">${l.map(msg).join("")}</ol>`).join("")}</div>`, 970, 560);

/* Diálogos */
sim.dialogos.length = 0; blanco(posesor); await B.atacar(gorlyn, gorlyn.itemTypes.arma[0]); await B.invocar(gorlyn); await B.descansar(gorlyn);
const [d1, d2, d3] = sim.dialogos;
await foto("dialogos", `<div style="display:flex;gap:18px;padding:16px;align-items:start">${dialogo(d1)}${dialogo(d2)}${dialogo(d3, 460)}</div>`, 1410, 720, p => p.evaluate(() => document.querySelectorAll("[data-si]").forEach(x => { x.hidden = !x.dataset.si.split(" ").includes("dormir"); })));

/* Mesa */
const mesa = new B.Mesa();
await foto("mesa", ventana("pr-hoja pr-mesa", "Mesa del Maestresala", parte(pintar("templates/mesa.hbs", await mesa._prepareContext())), 560, 900), 560, 900);
await nav.close(); servidor.close();
