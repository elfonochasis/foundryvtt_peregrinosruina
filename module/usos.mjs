/** Objetos que se gastan: inciensos, untos, óleos, vendas y raciones (22-23). */
import * as C from "./config.mjs";
import { aviso, pregunta, tira } from "./tarjetas.mjs";
import { tirar } from "./tirada.mjs";

const NOMBRES_FISICOS = ["fuerza", "combate"];
const incienso = (nombre, d) => async a => {
  const r = await tira(d.dura);
  await a.ponerEstado({ nombre, clase: "bendicion", texto: d.texto, v: d.v, falla: d.falla ?? [], asaltos: d.asaltos ? r.total : 0, duracion: `${r.total} ${d.unidad}` });
  return { t: `${d.texto} Dura ${r.total} ${d.unidad}.`, r };
};

const USOS = {
  filosueno: async a => { const h = await tira("3d5"), s = await tira("2d10"); await a.curar(s.total); const p = await a.cambiarPesar(-2); return { t: `Duerme ${h.total} horas: +${s.total} de Salud y ${p} de Pesar.`, r: s }; },
  semilla: incienso("Polvo de semilla roja", { dura: "1d5", asaltos: true, unidad: "asaltos", v: NOMBRES_FISICOS, texto: "(V) en tiradas de Fuerza y Combate." }),
  resina: incienso("Resina de savia áspera", { dura: "1d5", asaltos: true, unidad: "asaltos", v: [], texto: "(V) en tiradas contra ataques de vil cacofonía: márcala en el diálogo." }),
  rielamenta: incienso("Rielamenta", { dura: "2d10", unidad: "minutos", v: ["intelecto"], texto: "(V) en tiradas de Intelecto." }),
  susurros: incienso("Susurros de tumba", { dura: "1d5", unidad: "horas", v: ["fe", "resolucion"], falla: ["miedo", "cordura"], texto: "(V) a las salvaciones de Fe y Resolución, pero falla automáticamente las de Miedo y Cordura." }),
  mirrosh: async a => { const r = await tira("2d5"); const n = await a.curar(r.total); await a.toggleStatusEffect("infectado", { active: false }); return { t: `Evita la infección y restaura ${n} de Salud.`, r }; },
  hasot: async a => {
    const sangran = a.estados.filter(e => e.system.sangrado);
    if (!sangran.length) return null;
    await a.updateEmbeddedDocuments("Item", sangran.map(e => ({ _id: e.id, "system.sangrado": 0 })));
    const r = await tira("1d5");
    await a.recibirDano({ total: r.total, tipo: "fuego", directo: true, sagrada: true }, { origen: "Hasot" });
    return { t: "Detiene el sangrado sin tirada, a cambio de 1d5 de daño.", r };
  },
  oleo: async a => {
    const armas = a.itemTypes.arma.filter(x => !x.system.oleo);
    if (!armas.length) return null;
    const v = await pregunta({ titulo: "Óleo matademonios", ok: "Untar", contenido: `<label class="pr-campo"><span>Arma</span><select name="arma">${armas.map(x => `<option value="${x.id}">${foundry.utils.escapeHTML(x.name)}</option>`).join("")}</select></label>` });
    if (!v) return null;
    const arma = a.items.get(v.arma);
    await arma.update({ "system.oleo": true });
    return { t: `${arma.name} ignora la invulnerabilidad de un demonio y hace 1d5 extra de daño durante un combate.` };
  },
  racion: async a => { await a.toggleStatusEffect("hambriento", { active: false }); return { t: "Come una ración.", botones: a.itemTypes.vicio.some(v => v.name === "Gula") ? [{ accion: "vicio", icono: "fa-drumstick-bite", texto: "Gula: salvación de Resolución", vicio: "Gula", para: "dueno", una: true }] : [] }; },
  bebida: async a => ({ t: "Con más de dos copas en una hora, salvación de Cuerpo o acaba borracho.", botones: [{ accion: "salvar", icono: "fa-beer-mug-empty", texto: "Más de dos copas: Cuerpo", titulo: "Aguantar la bebida", clave: "cuerpo", estado: "borracho", para: "dueno" }, ...(a.itemTypes.vicio.some(v => v.name === "Adicción") ? [{ accion: "vicio", icono: "fa-wine-bottle", texto: "Adicción: salvación de Resolución", vicio: "Adicción", para: "dueno", una: true }] : [])] })
};

export async function usar(actor, item) {
  if (item.system.cantidad < 1) return ui.notifications.warn(`No queda ${item.name}.`);
  const f = USOS[item.system.uso];
  if (!f) return aviso(actor, item.name, item.system.efecto);
  const x = await f(actor);
  if (!x) return ui.notifications.info(`${item.name} no hace falta ahora.`);
  await item.update({ "system.cantidad": item.system.cantidad - 1 });
  return aviso(actor, item.name, x.t, { rolls: x.r ? [x.r] : [], botones: x.botones, pag: 22 });
}

/** Curar con una reliquia de «+3d5 de curación por vial» (54). */
export async function usarReliquia(actor, item) {
  if (!item.system.cura) return aviso(actor, item.name, item.system.poder);
  const r = await tira(item.system.cura);
  const n = await actor.curar(r.total);
  return aviso(actor, item.name, `Recupera ${n} de Salud.`, { rolls: [r], pag: 54 });
}

/** Detener un sangrado con vendas, ungüentos o cauterización: Primeros auxilios (14, 34). */
export function atender(actor, estado, quien = actor) {
  const h = quien.itemTypes.habilidad.find(x => ["Medicina", "Primeros auxilios"].includes(x.name) && x.system.aprendida);
  return tirar(quien, "intelecto", {
    titulo: `Atender: ${estado.name}`, habilidad: h,
    tras: async res => {
      if (!res.exito) return { lineas: ["La herida sigue abierta."] };
      await estado.update({ "system.sangrado": 0 });
      return { lineas: ["El sangrado se detiene."] };
    }
  });
}
