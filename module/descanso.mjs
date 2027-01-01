/** Actividades de descanso, convalecencia y hambre (32, 37, 44-46). */
import * as C from "./config.mjs";
import { ACCIONES, tirar } from "./tirada.mjs";
import { aviso, miPersonaje, objetivo, pintar, pregunta, tira } from "./tarjetas.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

const PESAR = ["Actuar (cantar, tocar, narrar)", "Rezar o dar un sermón o discurso inspirador", "Cocinar o comer una gran comida", "Compartir una bebida fuerte o fumar", "Sexo consensuado"];

export async function descansar(actor, que = "dormir") {
  const s = actor.system;
  const v = await pregunta({
    titulo: tr("peregrinosruina.UI.DescansoDeName", { name: actor.name }), ok: "Hacerlo", icono: "fa-solid fa-fire", ancho: 480,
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
  if (actor.system.monedas < coste) { ui.notifications.warn(tr("peregrinosruina.UI.CuestaCosteMonedasYNameTiene", { coste, name: actor.name, monedas: actor.system.monedas })); return false; }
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
      return { lineas: [tr("peregrinosruina.UI.RecuperaCuradoDeSalud", { curado })], rolls: r ? [r] : [] };
    };
    const usados = actor.itemTypes.tatuaje.filter(t => t.system.usado).map(t => ({ _id: t.id, "system.usado": false }));
    if (usados.length) await actor.updateEmbeddedDocuments("Item", usados);
    if (v.malas || infectado) return tirar(actor, "cuerpo", { titulo: tr("peregrinosruina.UI.DormirEnMalasCondiciones"), fuentes: infectado ? [{ signo: -1, motivo: tr("peregrinosruina.UI.Infeccion"), puesto: true }] : [], tras: res => (res.exito ? cura() : { lineas: [tr("peregrinosruina.UI.ElDescansoNoLeHaceBien")] }) });
    const x = await cura();
    return aviso(actor, "Despierta", x.lineas[0], { rolls: x.rolls, pag: 44 });
  },
  async calma(actor) {
    await actor.cambiarFatiga(-1);
    return aviso(actor, tr("peregrinosruina.UI.UnDiaDeCalma"), tr("peregrinosruina.UI.UnDiaCompletoDeDescansoCon", { fatiga: actor.system.fatiga }), { pag: 32 });
  },
  pesar(actor, v) {
    return tirar(actor, v.rasgo, {
      titulo: PESAR[Number(v.como)], habilidad: actor.items.get(v.habilidad),
      tras: res => (res.exito ? { lineas: [tr("peregrinosruina.UI.TodosLosImplicadosPierdenPDe", { p: res.critico ? 2 : 1 })], botones: [{ accion: "pesar", icono: "fa-feather", texto: tr("peregrinosruina.UI.AligerarMiCarga"), delta: res.critico ? -2 : -1, para: "todos" }] } : { lineas: res.pifia ? [tr("peregrinosruina.UI.PuedeAnadirPesarADecisionDel")] : [] })
    });
  },
  resolucion: (actor, v) => mejorar(actor, v, "resolucion"),
  fe: (actor, v) => mejorar(actor, v, "fe"),
  async reparar(actor, v) {
    const a = actor.items.get(v.armadura);
    if (!a) return ui.notifications.warn(tr("peregrinosruina.UI.NoHayNingunaProteccionDanada"));
    const arregla = async () => {
      const r = await tira("1d5");
      const pa = Math.min(a.system.pa.max, a.system.pa.value + r.total);
      await a.update({ "system.pa.value": pa });
      return { lineas: [tr("peregrinosruina.UI.NamePaPaDeMax", { name: a.name, pa, max: a.system.pa.max })], rolls: [r] };
    };
    if (v.ideales) { const x = await arregla(); return aviso(actor, tr("peregrinosruina.UI.RepararEquipo"), x.lineas[0], { rolls: x.rolls, pag: 46 }); }
    return tirar(actor, v.rasgo, { titulo: tr("peregrinosruina.UI.RepararName", { name: a.name }), habilidad: actor.items.get(v.habilidad), tras: res => (res.exito ? arregla() : {}) });
  },
  lazos(actor) {
    const o = objetivo();
    return tirar(actor, "presencia", { titulo: tr("peregrinosruina.UI.LazosYAmistad"), tras: async res => {
      if (!res.exito) return {};
      if (o?.actor.type === "empleado" && o.actor.isOwner) { await o.actor.update({ "system.lealtad": o.actor.system.lealtad + 1 }); return { lineas: [tr("peregrinosruina.UI.NombreLealtadLealtad", { nombre: o.nombre, lealtad: o.actor.system.lealtad })] }; }
      return { lineas: [tr("peregrinosruina.UI.AbreLaPuertaAFuturosBonificadores")] };
    } });
  },
  hambre(actor, v) {
    const dias = Number(v.dias) || 1;
    if (dias < 4) return tirar(actor, "resolucion", { titulo: tr("peregrinosruina.UI.UnDiaSinComer"), tras: async res => { if (res.exito) return {}; await actor.cambiarAlterable("resolucion", -1); return { lineas: [tr("peregrinosruina.UI.N1DeResolucion")] }; } });
    return (async () => {
      await actor.toggleStatusEffect("hambriento", { active: true });
      return tirar(actor, "cuerpo", { titulo: tr("peregrinosruina.UI.HambreDiaDias", { dias }), tras: async res => {
        if (res.exito) return {};
        const r = await tira("1d5");
        await actor.perder("fuerza", r.total); await actor.perder("cuerpo", r.total);
        await actor.recibirDano({ total: r.total, tipo: "masivo", directo: true, sagrada: true }, { origen: "Hambre" });
        return { lineas: [tr("peregrinosruina.UI.PierdeTotalDeSaludFuerzaY", { total: r.total })], rolls: [r] };
      } });
    })();
  },

  /* En una abadía u hospital (37) */
  async heridas(actor, v) {
    if (actor.system.heridas.value >= actor.system.heridas.max || !(await pagar(actor, v, 550))) return;
    const r = await tira("1d5");
    await actor.update({ "system.heridas.value": actor.system.heridas.value + 1 });
    return aviso(actor, tr("peregrinosruina.UI.RecuperacionDeHeridas"), tr("peregrinosruina.UI.Recupera1HeridaAlCaboDe", { total: r.total }), { rolls: [r], pag: 37 });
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
    return aviso(actor, tr("peregrinosruina.UI.Meditacion"), tr("peregrinosruina.UI.TrasTotalDiasDeContemplacionY", { total: d.total, n }), { rolls: [p], pag: 37 });
  },
  async estudio(actor, v) {
    if (!(await pagar(actor, v, 300))) return;
    const a = await tirar(actor, "resolucion", { titulo: tr("peregrinosruina.UI.ProfundoEstudioReligioso"), rapido: true });
    const b = await tirar(actor, "fe", { titulo: tr("peregrinosruina.UI.ProfundoEstudioReligioso"), rapido: true });
    if (!a?.exito || !b?.exito) return aviso(actor, tr("peregrinosruina.UI.UnaSemanaDeEstudio"), tr("peregrinosruina.UI.LaFeNoAumenta"), { pag: 37 });
    const r = await tira("1d5");
    await actor.cambiarAlterable("fe", r.total);
    return aviso(actor, tr("peregrinosruina.UI.UnaSemanaDeEstudio"), tr("peregrinosruina.UI.TotalDeFe", { total: r.total }), { rolls: [r], pag: 37 });
  }
};

/** +1 (2 con crítico, -1 con pifia) a Resolución o Fe a cambio de no hacer nada más (46). */
const mejorar = (actor, v, que) => tirar(actor, v.rasgo, {
  titulo: tr("peregrinosruina.UI.MejorarLaQue", { que: C.ALTERABLES[que] }), habilidad: actor.items.get(v.habilidad),
  tras: async res => {
    const n = res.critico ? 2 : res.exito ? 1 : res.pifia ? -1 : 0;
    if (n) await actor.cambiarAlterable(que, n);
    return { lineas: n ? [tr("peregrinosruina.UI.PNDeQue", { p: n > 0 ? "+" : "", n, que: C.ALTERABLES[que] })] : [] };
  }
});

ACCIONES.descansar = () => { const pj = miPersonaje(); return pj && descansar(pj); };

registraDatos({ PESAR });
