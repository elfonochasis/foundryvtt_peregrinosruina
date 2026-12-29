/** Actividades de descanso, convalecencia y hambre (32, 37, 44-46). */
import * as C from "./config.mjs";
import { ACCIONES, tirar } from "./tirada.mjs";
import { aviso, miPersonaje, objetivo, pintar, pregunta, tira } from "./tarjetas.mjs";

const PESAR = ["Actuar (cantar, tocar, narrar)", "Rezar o dar un sermón o discurso inspirador", "Cocinar o comer una gran comida", "Compartir una bebida fuerte o fumar", "Sexo consensuado"];

export async function descansar(actor, que = "dormir") {
  const s = actor.system;
  const v = await pregunta({
    titulo: `Descanso de ${actor.name}`, ok: "Hacerlo", icono: "fa-solid fa-fire", ancho: 480,
    contenido: await pintar("dialogo-descanso", {
      que, pesar: PESAR, rasgos: C.ATRIBUTOS, habs: actor.itemTypes.habilidad.filter(h => h.system.aprendida).map(h => ({ id: h.id, nombre: h.name + (h.system.foco ? ` (${h.system.foco})` : ""), bono: h.bono })),
      armaduras: actor.itemTypes.armadura.filter(a => a.system.pa.value < a.system.pa.max).map(a => ({ id: a.id, nombre: a.name, pa: a.system.pa })), monedas: s.monedas, pereza: actor.itemTypes.vicio.some(x => x.name === "Pereza")
    }),
    render: (ev, d) => mostrarCampos(d.element ?? d)
  });
  return v && HACER[v.que]?.(actor, v);
}

function mostrarCampos(html) {
  const sel = html.querySelector?.("[name=que]");
  if (!sel) return;
  const f = () => html.querySelectorAll("[data-si]").forEach(x => { const ver = x.dataset.si.split(" ").includes(sel.value); x.hidden = !ver; x.disabled = !ver; });
  sel.addEventListener("change", f);
  f();
}

async function pagar(actor, v, coste) {
  if (!v.pagar) return true;
  if (actor.system.monedas < coste) { ui.notifications.warn(`Cuesta ${coste} monedas y ${actor.name} tiene ${actor.system.monedas}.`); return false; }
  await actor.update({ "system.monedas": actor.system.monedas - coste });
  return true;
}

const HACER = {
  /** 1d5 de Salud por cada 6 horas de sueño, y otro con cuidados. */
  async dormir(actor, v) {
    const n = Math.floor((Number(v.horas) || 0) / 6);
    const infectado = actor.statuses.has("infectado");
    const cura = async () => {
      const dados = n + (v.cuidados ? 1 : 0) + (n && actor.santuario(4) ? 1 : 0);
      const r = dados ? await tira(`${dados}d5`) : null;
      const pesadillas = v.mitad ? 2 : 1;
      const curado = r ? await actor.curar(Math.floor(r.total / pesadillas)) : 0;
      return { lineas: [`Recupera ${curado} de Salud.`], rolls: r ? [r] : [] };
    };
    const usados = actor.itemTypes.tatuaje.filter(t => t.system.usado).map(t => ({ _id: t.id, "system.usado": false }));
    if (usados.length) await actor.updateEmbeddedDocuments("Item", usados);
    if (v.malas || infectado) return tirar(actor, "cuerpo", { titulo: "Dormir en malas condiciones", fuentes: infectado ? [{ signo: -1, motivo: "Infección", puesto: true }] : [], tras: res => (res.exito ? cura() : { lineas: ["El descanso no le hace bien."] }) });
    const x = await cura();
    return aviso(actor, "Despierta", x.lineas[0], { rolls: x.rolls, pag: 44 });
  },
  async calma(actor) {
    await actor.cambiarFatiga(-1);
    return aviso(actor, "Un día de calma", `Un día completo de descanso, con comida y agua: queda en fatiga ${actor.system.fatiga}.`, { pag: 32 });
  },
  pesar(actor, v) {
    return tirar(actor, v.rasgo, {
      titulo: PESAR[Number(v.como)], habilidad: actor.items.get(v.habilidad),
      tras: res => (res.exito ? { lineas: [`Todos los implicados pierden ${res.critico ? 2 : 1} de Pesar.`], botones: [{ accion: "pesar", icono: "fa-feather", texto: "Aligerar mi carga", delta: res.critico ? -2 : -1, para: "todos" }] } : { lineas: res.pifia ? ["Puede añadir Pesar a decisión del Maestresala."] : [] })
    });
  },
  resolucion: (actor, v) => mejorar(actor, v, "resolucion"),
  fe: (actor, v) => mejorar(actor, v, "fe"),
  async reparar(actor, v) {
    const a = actor.items.get(v.armadura);
    if (!a) return ui.notifications.warn("No hay ninguna protección dañada.");
    const arregla = async () => {
      const r = await tira("1d5");
      const pa = Math.min(a.system.pa.max, a.system.pa.value + r.total);
      await a.update({ "system.pa.value": pa });
      return { lineas: [`${a.name}: PA ${pa} de ${a.system.pa.max}.`], rolls: [r] };
    };
    if (v.ideales) { const x = await arregla(); return aviso(actor, "Reparar equipo", x.lineas[0], { rolls: x.rolls, pag: 46 }); }
    return tirar(actor, v.rasgo, { titulo: `Reparar ${a.name}`, habilidad: actor.items.get(v.habilidad), tras: res => (res.exito ? arregla() : {}) });
  },
  lazos(actor) {
    const o = objetivo();
    return tirar(actor, "presencia", { titulo: "Lazos y amistad", tras: async res => {
      if (!res.exito) return {};
      if (o?.actor.type === "empleado" && o.actor.isOwner) { await o.actor.update({ "system.lealtad": o.actor.system.lealtad + 1 }); return { lineas: [`${o.nombre}: Lealtad ${o.actor.system.lealtad}.`] }; }
      return { lineas: ["Abre la puerta a futuros bonificadores y ayuda."] };
    } });
  },
  hambre(actor, v) {
    const dias = Number(v.dias) || 1;
    if (dias < 4) return tirar(actor, "resolucion", { titulo: "Un día sin comer", tras: async res => { if (res.exito) return {}; await actor.cambiarAlterable("resolucion", -1); return { lineas: ["-1 de Resolución."] }; } });
    return (async () => {
      await actor.toggleStatusEffect("hambriento", { active: true });
      return tirar(actor, "cuerpo", { titulo: `Hambre, día ${dias}`, tras: async res => {
        if (res.exito) return {};
        const r = await tira("1d5");
        await actor.perder("fuerza", r.total); await actor.perder("cuerpo", r.total);
        await actor.recibirDano({ total: r.total, tipo: "masivo", directo: true, sagrada: true }, { origen: "Hambre" });
        return { lineas: [`Pierde ${r.total} de Salud, Fuerza y Cuerpo.`], rolls: [r] };
      } });
    })();
  },

  /* En una abadía u hospital (37) */
  async heridas(actor, v) {
    if (actor.system.heridas.value >= actor.system.heridas.max || !(await pagar(actor, v, 550))) return;
    const r = await tira("1d5");
    await actor.update({ "system.heridas.value": actor.system.heridas.value + 1 });
    return aviso(actor, "Recuperación de heridas", `Recupera 1 Herida al cabo de ${r.total} semanas.`, { rolls: [r], pag: 37 });
  },
  async convalecer(actor, v) {
    const semanas = Math.max(1, Number(v.semanas) || 1);
    if (!(await pagar(actor, v, 100 * semanas))) return;
    const r = await tira(`${2 * semanas}d5`);
    const cambios = {};
    for (const g of ["atributos", "salvaciones"]) for (const [k, x] of Object.entries(actor.system[g])) if (x.perdido) cambios[`system.${g}.${k}.perdido`] = Math.max(0, x.perdido - r.total);
    await actor.update(cambios);
    return aviso(actor, "Convalecencia", `${semanas} semana(s): recupera hasta ${r.total} puntos perdidos en cada rasgo. Los estados curados se borran a mano.`, { rolls: [r], pag: 37 });
  },
  async meditar(actor, v) {
    if (!(await pagar(actor, v, 80))) return;
    const p = await tira("2d10"), d = await tira("1d5 + 2");
    const n = await actor.cambiarPesar(-p.total);
    return aviso(actor, "Meditación", `Tras ${d.total} días de contemplación y horticultura, ${n} de Pesar.`, { rolls: [p], pag: 37 });
  },
  async estudio(actor, v) {
    if (!(await pagar(actor, v, 300))) return;
    const a = await tirar(actor, "resolucion", { titulo: "Profundo estudio religioso", rapido: true });
    const b = await tirar(actor, "fe", { titulo: "Profundo estudio religioso", rapido: true });
    if (!a?.exito || !b?.exito) return aviso(actor, "Una semana de estudio", "La Fe no aumenta.", { pag: 37 });
    const r = await tira("1d5");
    await actor.cambiarAlterable("fe", r.total);
    return aviso(actor, "Una semana de estudio", `+${r.total} de Fe.`, { rolls: [r], pag: 37 });
  }
};

/** +1 (2 con crítico, -1 con pifia) a Resolución o Fe a cambio de no hacer nada más (46). */
const mejorar = (actor, v, que) => tirar(actor, v.rasgo, {
  titulo: `Mejorar la ${C.ALTERABLES[que]}`, habilidad: actor.items.get(v.habilidad),
  tras: async res => {
    const n = res.critico ? 2 : res.exito ? 1 : res.pifia ? -1 : 0;
    if (n) await actor.cambiarAlterable(que, n);
    return { lineas: n ? [`${n > 0 ? "+" : ""}${n} de ${C.ALTERABLES[que]}.`] : [] };
  }
});

ACCIONES.descansar = () => { const pj = miPersonaje(); return pj && descansar(pj); };
