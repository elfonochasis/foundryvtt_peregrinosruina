/** Tarjetas de chat y tiradas sueltas. */
import { ID, RUTA } from "./config.mjs";
import { aplicarModo } from "./modos.mjs";

export const pintar = (plantilla, datos) => foundry.applications.handlebars.renderTemplate(`${RUTA}/templates/${plantilla}.hbs`, datos);
export const tira = async (formula, datos = {}) => new Roll(String(formula), datos).evaluate();
export const hablante = actor => ChatMessage.getSpeaker(actor ? { actor } : {});

/** Crea una tarjeta: `plantilla` es una de templates/chat-*.hbs. */
export async function nota(actor, plantilla, datos, flags = {}, { modo, ...extra } = {}) {
  const botones = datos.botones?.map(({ accion, icono, texto, para, una, ...resto }) => ({ accion, icono, texto, para, una, datos: JSON.stringify(resto) }));
  const content = await pintar(`chat-${plantilla}`, { ...datos, botones, pinta: actor?.system.clase });
  const mensaje = { speaker: hablante(actor), content, flags: { [ID]: { actor: actor?.uuid ?? null, ...flags } }, ...extra };
  if (mensaje.rolls?.length) mensaje.sound = CONFIG.sounds?.dice;
  return ChatMessage.create(aplicarModo(mensaje, modo));
}
export const aviso = (actor, titulo, texto, { botones = [], flags = {}, pag = "", lineas = [], ...extra } = {}) => nota(actor, "nota", { titulo, texto, botones, pag, lineas }, flags, extra);

export function miPersonaje() {
  const pj = game.user.character ?? canvas.tokens?.controlled[0]?.actor;
  if (pj?.type === "peregrino" && pj.isOwner) return pj;
  const mios = game.actors.filter(a => a.type === "peregrino" && a.isOwner);
  return mios.length === 1 ? mios[0] : null;
}
export const objetivo = () => { const t = [...(game.user.targets ?? [])][0]; return t?.actor ? { actor: t.actor, token: t, uuid: t.actor.uuid, nombre: t.name ?? t.actor.name } : null; };

/** Ventana de diálogo con el aspecto del sistema. Devuelve los datos del formulario o null. */
export async function pregunta({ titulo, contenido, ok = "Aceptar", icono = "fa-solid fa-check", ancho = 440, render }) {
  const v = await foundry.applications.api.DialogV2.wait({
    window: { title: titulo }, classes: [ID, "pr-dialogo"], position: { width: ancho }, rejectClose: false, content: contenido, render,
    buttons: [{ action: "ok", label: ok, icon: icono, default: true, callback: (ev, boton) => Object.fromEntries([...new FormData(boton.form)].reduce((m, [k, x]) => m.set(k, m.has(k) ? [].concat(m.get(k), x) : x), new Map())) }]
  });
  return v && typeof v === "object" ? v : null;
}
