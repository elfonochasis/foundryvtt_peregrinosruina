/** Plegarias, ángeles, exorcismos y poderes demoníacos (48-53, 64-67). */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { ACCIONES, actorDe, tirar } from "./tirada.mjs";
import { aviso, miPersonaje, objetivo, pintar, pregunta, tira } from "./tarjetas.mjs";

const { ID, icono } = C;
const esClero = actor => actor.system.clase === "clerigo" || ["Abad", "Fraile", "Monje", "Cantor", "Sacristán", "Obispo", "Vicario", "Sacerdote guerrero", "Inquisidor"].includes(actor.system.oficio);

/* ---------------- Plegarias habladas ---------------- */

export function recitar(actor, item) {
  const p = C.HABLADAS.find(x => x.k === item.system.clave);
  return tirar(actor, "fe", {
    titulo: item.name,
    tras: async res => {
      if (!res.exito) return { lineas: ["La plegaria no surte efecto."] };
      const lineas = [item.system.efecto, `Se tarda: ${item.system.longitud.toLowerCase()}. Dura: ${item.system.duracion.toLowerCase()}.`], rolls = [];
      if (p?.fatiga) { const r = await tira(p.fatiga); rolls.push(r); await actor.cambiarFatiga(r.total); lineas.push(`+${r.total} niveles de fatiga para quien recita.`); return { lineas, rolls }; }
      return { lineas, rolls, botones: p ? [{ accion: "recibirPlegaria", icono: "fa-hands-praying", texto: "Recibir la plegaria", k: p.k, para: "todos" }] : [] };
    }
  });
}

ACCIONES.recibirPlegaria = async (m, d) => {
  const pj = miPersonaje();
  if (!pj) return ui.notifications.warn("Selecciona la ficha de tu personaje.");
  if (pj.estado("crisis")) return aviso(pj, "Crisis de fe", "No puede beneficiarse de plegarias pronunciadas.", { pag: 28 });
  const p = C.HABLADAS.find(x => x.k === d.k);
  await pj.estado(p.k)?.delete();
  if (p.cura) { const n = await pj.curar(p.cura); return aviso(pj, p.n, `Duerme toda la noche y recupera ${n} de Salud.`, { pag: 50 }); }
  let bonoHabilidad;
  if (p.habilidad) {
    const habs = pj.itemTypes.habilidad.filter(h => h.system.aprendida);
    if (!habs.length) return ui.notifications.warn("Tu personaje no conoce ninguna habilidad.");
    const v = await pregunta({ titulo: p.n, contenido: `<label class="pr-campo"><span>Habilidad que mejora</span><select name="h">${habs.map(h => `<option>${foundry.utils.escapeHTML(h.name)}</option>`).join("")}</select></label>` });
    if (!v) return;
    bonoHabilidad = { nombre: v.h, valor: p.habilidad };
  }
  const asaltos = p.asaltos ? (await tira(p.asaltos)).total : 0;
  await pj.ponerEstado({ nombre: p.n, clase: "bendicion", texto: p.e, v: p.v, mods: p.mods, asaltos, duracion: asaltos ? `${asaltos} asaltos` : p.dura, clave: p.k, img: icono("plegaria-hablada"), ...(bonoHabilidad ? { bonoHabilidad } : {}) });
  return aviso(pj, p.n, p.e, { pag: 50 });
};

/* ---------------- Ángeles ---------------- */

export async function invocar(actor) {
  const clero = esClero(actor);
  const v = await pregunta({
    titulo: "Invocar a un ángel", ok: "Invocar", icono: "fa-solid fa-dove",
    contenido: await pintar("dialogo-angel", { angeles: C.ANGELES.map(a => ({ ...a, corto: a.n.replace("Ángel ", "") })), clero })
  });
  if (!v) return;
  const a = C.ANGELES[Number(v.angel)];
  const tatuaje = actor.itemTypes.tatuaje.some(t => t.system.activo && /huestes/i.test(t.name) && (t.name + t.system.apariencia).toLowerCase().includes(a.n.split(" ").at(-1).toLowerCase()));
  return tirar(actor, "fe", {
    titulo: a.n, extra: tatuaje ? 5 : 0, fuentes: v.clero ? [] : [{ signo: -1, motivo: "Ajeno al clero", puesto: true }],
    tras: async res => {
      if (!res.exito) return { lineas: ["Nadie acude."] };
      await actor.cambiarFatiga(1);
      const x = R.poderAngel(actor.system.nivel);
      const lineas = [`${a.dominio}. +1 nivel de fatiga para quien invoca.`], rolls = [];
      if (a.dura) { const r = await tira(a.dura); rolls.push(r); lineas.push(`Permanece ${r.total + x.asaltos} asaltos.`); }
      const extra = [x.heridas && `+${x.heridas} Herida(s)`, x.dados && `+${x.dados}d10 de daño`, x.acciones && `+${x.acciones} acción(es)`].filter(Boolean);
      if (extra.length) lineas.push(`Por el nivel del invocador: ${extra.join(", ")}.`);
      lineas.push(`Quien esté a tiro de arco con Fe menor de ${a.fe} hace una salvación de Miedo${a.des ? " con desventaja" : ""}${a.falla ? ", que falla automáticamente" : ""}.`);
      return { lineas, rolls, botones: [{ accion: "presenciar", icono: "fa-eye", texto: "Presenciar la aparición", fe: a.fe, des: a.des, falla: a.falla, para: "todos" }] };
    }
  });
}

ACCIONES.presenciar = async (m, d) => {
  const pj = miPersonaje();
  if (!pj) return ui.notifications.warn("Selecciona la ficha de tu personaje.");
  if (pj.system.total.fe >= d.fe) return aviso(pj, "Contempla la gloria", `Su Fe (${pj.system.total.fe}) basta para sostener la mirada.`, { pag: 52 });
  if (d.falla) { await pj.cambiarPesar(1); return aviso(pj, "Contempla la gloria", "Falla la salvación de Miedo: +1 de Pesar.", { pag: 53 }); }
  return tirar(pj, "miedo", { titulo: "Contemplar la gloria", fuentes: d.des ? [{ signo: -1, motivo: "Ángel de la Devastación", puesto: true }] : [] });
};

/* ---------------- Exorcismo (48) ---------------- */

const quedan = actor => actor.getFlag(ID, "ee") ?? actor.system.ee?.value ?? null;

export async function exorcizar(actor) {
  const o = objetivo();
  if (!o) return ui.notifications.warn("Marca la ficha del demonio o del poseído.");
  const ee = quedan(o.actor) || null;
  const lleva = n => actor.itemTypes.equipo.some(i => i.name.toLowerCase().includes(n) && i.system.cantidad > 0);
  const v = await pregunta({
    titulo: `Exorcizar a ${o.nombre}`, ok: "Orar", icono: "fa-solid fa-cross", ancho: 470,
    contenido: await pintar("dialogo-exorcismo", { ee, libro: lleva("libro de destierro"), incienso: lleva("incienso purificador"), vestiduras: lleva("vestiduras") })
  });
  if (!v) return;
  if (!v.libro) return ui.notifications.warn("Sin el libro de destierro no se puede exorcizar al espíritu.");
  const falta = ee ?? Math.max(1, Number(v.ee) || 1);
  return tirar(actor, "fe", {
    titulo: "Exorcismo", exorcismo: !v.incienso,
    fuentes: [...(v.nombre ? [{ signo: 1, motivo: "Conoce su verdadero nombre", puesto: true }] : []), ...(v.ventaja ? [{ signo: 1, motivo: "El huésped ayuda desde dentro", puesto: true }] : [])],
    tras: res => (res.exito ? { lineas: [falta > 1 ? `Quedan ${falta - 1} éxitos para expulsarlo.` : "El demonio pierde su asidero."], flags: { exorcismo: { uuid: o.uuid, quedan: falta - 1 } } } : { lineas: ["El demonio se resiste."] })
  });
}

/** El cliente del director lleva la cuenta de éxitos. */
export async function alExorcizar(mensaje) {
  const e = mensaje.flags?.[ID]?.exorcismo;
  if (!e || game.user !== game.users.activeGM) return;
  const actor = actorDe(e.uuid);
  if (!actor) return;
  if (actor.system.ee) await actor.update({ "system.ee.value": Math.max(0, e.quedan) });
  else await actor.setFlag(ID, "ee", e.quedan);
  if (e.quedan > 0) return;
  if (!actor.system.ee) await actor.unsetFlag(ID, "ee");
  await actor.toggleStatusEffect("poseido", { active: false });
  return aviso(actor, "Expulsado", `El demonio abandona a ${actor.name}.`, { pag: 48 });
}

export async function ataqueExorcismo(actor) {
  const r = await tira("1d5");
  const [clave, texto] = C.ATAQUE_EXORCISMO[r.total - 1];
  const fx = clave === "resolucion" ? C.EFECTO_PODER["Vil cacofonía"] : { clave };
  return aviso(actor, "El demonio contraataca", `${texto}.`, { rolls: [r], pag: 48, botones: [{ accion: "salvar", icono: "fa-shield-heart", texto: `Resistir: ${C.RASGOS[clave]}`, titulo: "Resistir al demonio", ...fx, para: "todos" }] });
}

/* ---------------- Poderes y especiales de criaturas ---------------- */

export function usarPoder(actor, { nombre, texto, salva = "", dano = "" }) {
  const nivel = actor.system.nivel ?? 0;
  const fx = { ...(C.EFECTO_PODER[nombre] ?? { clave: salva, ...(dano ? { dano } : {}) }) };
  if (fx.porNivel && nivel) for (const k of ["dano", "recibe"]) if (fx[k]) fx[k] += ` + ${nivel}d5`;
  delete fx.porNivel;
  const botones = [];
  if (fx.recibe) botones.push({ accion: "recibir", icono: "fa-droplet", texto: `Recibir ${fx.recibe}`, dano: fx.recibe, tipo: fx.tipo ?? "masivo", titulo: nombre, para: "todos" });
  if (fx.clave) botones.push({ accion: "salvar", icono: "fa-shield-heart", texto: `${C.RASGOS[fx.clave] ?? fx.clave} para resistir`, titulo: nombre, ...fx, para: "todos" });
  if (fx.pierde && !fx.clave) botones.push({ accion: "salvar", titulo: nombre, ...fx, para: "todos" });
  return aviso(actor, nombre, texto, { botones });
}

ACCIONES.recibir = async (m, d) => {
  const pj = objetivo()?.actor && game.user.isGM ? objetivo().actor : miPersonaje();
  if (!pj) return ui.notifications.warn("Selecciona la ficha de tu personaje.");
  const r = await tira(d.dano);
  return pj.recibirDano({ total: r.total, tipo: d.tipo, directo: true, sagrada: true }, { origen: d.titulo });
};
