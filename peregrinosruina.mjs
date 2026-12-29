import * as C from "./module/config.mjs";
import { CriaturaData, EmpleadoData, ITEMS, PeregrinoData } from "./module/datos.mjs";
import { PRActor, PRItem } from "./module/actor.mjs";
import { PRCombat, alAcabarCombate, alCambiarCombate, vestirRastreador } from "./module/combate.mjs";
import { alCrearMensaje, atacar, prepararMensaje, tirar } from "./module/tirada.mjs";
import { alExorcizar, recitar } from "./module/fe.mjs";
import { usar } from "./module/usos.mjs";
import { descansar } from "./module/descanso.mjs";
import { HojaCriatura, HojaObjeto, HojaPeregrino } from "./module/hojas.mjs";
import { Creacion } from "./module/creacion.mjs";
import { abrirMesa, refrescarMesa } from "./module/mesa.mjs";
import { buscarLaminas, importarManual } from "./module/laminas.mjs";
import { miPersonaje } from "./module/tarjetas.mjs";
import { registrarSoporte } from "./module/soporte.mjs";

const { ID, RUTA } = C;
registrarSoporte({ id: ID, tipo: "system", titulo: "Peregrinos de la Ruina", repo: "https://github.com/elfonochasis/foundryvtt_peregrinosruina" });

Hooks.once("init", () => {
  game.peregrinosruina = { config: C, tirar, atacar, recitar, usar, descansar, abrirMesa, crear: a => new Creacion(a).render({ force: true }), macro };
  CONFIG.Actor.documentClass = PRActor;
  CONFIG.Item.documentClass = PRItem;
  CONFIG.Combat.documentClass = PRCombat;
  CONFIG.time.roundTime = 10; // (42)
  Object.assign(CONFIG.Actor.dataModels, { peregrino: PeregrinoData, criatura: CriaturaData, empleado: EmpleadoData });
  Object.assign(CONFIG.Item.dataModels, ITEMS);
  CONFIG.Actor.trackableAttributes = { peregrino: { bar: ["salud", "heridas", "pesar"], value: ["fatiga", "resolucion.value", "fe.value"] }, criatura: { bar: ["salud", "heridas", "pa", "ee"], value: ["combate", "instinto"] }, empleado: { bar: ["heridas"], value: ["combate", "instinto", "lealtad"] } };

  // Estados propios más los del núcleo que usa el sistema: muerto. v13 los guarda en una lista y v14, por clave.
  const propios = Object.entries(C.ESTADOS).map(([id, e]) => ({ id, name: e.label, img: C.icono(`token-${id}`) }));
  if (Array.isArray(CONFIG.statusEffects)) CONFIG.statusEffects = [...CONFIG.statusEffects.filter(e => e.id === "dead"), ...propios];
  else {
    for (const k of Object.keys(CONFIG.statusEffects)) if (k !== "dead") delete CONFIG.statusEffects[k];
    for (const e of propios) CONFIG.statusEffects[e.id] = e;
  }
  Object.assign(CONFIG.specialStatusEffects, { BLIND: "cegado", INVISIBLE: "invisible" });

  const { DocumentSheetConfig } = foundry.applications.apps;
  const hoja = (doc, clase, types, label) => DocumentSheetConfig.registerSheet(doc, ID, clase, { types, makeDefault: true, label });
  hoja(Actor, HojaPeregrino, ["peregrino"], "Peregrinos: peregrino");
  hoja(Actor, HojaCriatura, ["criatura", "empleado"], "Peregrinos: criatura y empleado");
  hoja(Item, HojaObjeto, Object.keys(ITEMS), "Peregrinos: objeto");

  const ajuste = (clave, name, hint) => game.settings.register(ID, clave, { scope: "world", config: true, type: Boolean, default: true, name, hint });
  ajuste("danoAutomatico", "Aplicar el daño a criaturas y empleados", "Cuando un ataque acierta a una ficha marcada, el daño se aplica solo y se puede deshacer desde el chat. Los peregrinos siempre deciden cómo encajar el golpe.");
  ajuste("sangradoAutomatico", "Aplicar sangrado y fuego cada asalto", "Al empezar cada asalto de combate, quien sangra o arde pierde Salud.");
  game.settings.register(ID, "laminas", { scope: "world", config: false, type: Array, default: [] });
  game.settings.registerMenu(ID, "importarManual", {
    name: "Importar de tu manual", label: "Elegir PDF", icon: "fa-solid fa-book-open", restricted: true,
    hint: "Saca de tu propio PDF las láminas de las clases, el mapa y las aventuras. El sistema no incluye ninguna ilustración ni las aventuras.",
    type: class extends foundry.applications.api.ApplicationV2 { async render() { importarManual(); return this; } }
  });
  return foundry.applications.handlebars.loadTemplates(["parte-estados", "chat-botones"].map(t => `${RUTA}/templates/${t}.hbs`));
});

Hooks.once("ready", buscarLaminas);
Hooks.on("renderChatMessageHTML", prepararMensaje);
Hooks.on("createChatMessage", alCrearMensaje);
Hooks.on("createChatMessage", alExorcizar);
Hooks.on("updateCombat", alCambiarCombate);
Hooks.on("deleteCombat", alAcabarCombate);
Hooks.on("renderCombatTracker", vestirRastreador);
for (const h of ["updateActor", "createItem", "updateItem", "deleteItem", "createActor", "deleteActor"]) Hooks.on(h, refrescarMesa);

Hooks.on("getSceneControlButtons", controles => {
  const tokens = controles.tokens;
  if (!tokens?.tools) return;
  tokens.tools.peregrinosMesa = { name: "peregrinosMesa", title: "Mesa del Maestresala", icon: "fa-solid fa-book-skull", order: 90, button: true, visible: game.user.isGM, onChange: () => abrirMesa() };
  tokens.tools.peregrinosDescanso = { name: "peregrinosDescanso", title: "Descansar", icon: "fa-solid fa-fire", order: 91, button: true, visible: true, onChange: () => { const pj = miPersonaje(); return pj ? descansar(pj) : ui.notifications.warn("Selecciona la ficha de tu personaje."); } };
});

/** Usa un objeto desde la barra de macros. */
function macro(tipo, nombre) {
  const actor = miPersonaje();
  if (!actor) return ui.notifications.warn("Selecciona la ficha de tu personaje.");
  const item = actor.items.find(i => i.type === tipo && i.name === nombre);
  if (!item) return ui.notifications.warn(`${actor.name} no tiene «${nombre}».`);
  if (tipo === "arma") return atacar(actor, item);
  if (tipo === "habilidad") return tirar(actor, HojaPeregrino.atributoDe(actor, item), { habilidad: item });
  if (tipo === "plegaria" && item.system.forma === "hablada") return recitar(actor, item);
  if (tipo === "equipo") return usar(actor, item);
  return item.sheet.render({ force: true });
}
Hooks.on("hotbarDrop", (barra, datos, hueco) => {
  if (datos.type !== "Item") return;
  const item = fromUuidSync(datos.uuid);
  if (!["arma", "habilidad", "plegaria", "equipo"].includes(item?.type)) return;
  Macro.implementation.create({ name: item.name, type: "script", img: item.img, command: `game.peregrinosruina.macro(${JSON.stringify(item.type)}, ${JSON.stringify(item.name)});` }).then(m => game.user.assignHotbarMacro(m, hueco));
  return false;
});
