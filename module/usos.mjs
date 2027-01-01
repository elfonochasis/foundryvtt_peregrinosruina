/** Objetos que se gastan: inciensos, untos, óleos, vendas y raciones (22-23). */
import * as C from "./config.mjs";
import { aviso, pregunta, tira } from "./tarjetas.mjs";
import { tirar } from "./tirada.mjs";
import { t, registraDatos, D } from "./i18n.mjs";

const NOMBRES_FISICOS = ["fuerza", "combate"];
const incienso = (nombre, d) => async a => {
  const r = await tira(d.dura);
  await a.ponerEstado({ nombre, clase: "bendicion", texto: d.texto, v: d.v, falla: d.falla ?? [], asaltos: d.asaltos ? r.total : 0, duracion: `${r.total} ${d.unidad}` });
  return { t: t("peregrinosruina.UI.TextoDuraTotalUnidad", { texto: d.texto, total: r.total, unidad: d.unidad }), r };
};

const USOS = {
  filosueno: async a => { const h = await tira("3d5"), s = await tira("2d10"); await a.curar(s.total); const p = await a.cambiarPesar(-2); return { t: t("peregrinosruina.UI.DuermeTotalHorasTotal2DeSalud", { total: h.total, total2: s.total, p }), r: s }; },
  semilla: incienso(D("peregrinosruina.Datos._.PolvoDeSemillaRoja", "Polvo de semilla roja"), { dura: "1d5", asaltos: true, unidad: "asaltos", v: NOMBRES_FISICOS, texto: D("peregrinosruina.Datos._.VEnTiradasDeFuerzaY", "(V) en tiradas de Fuerza y Combate.") }),
  resina: incienso(D("peregrinosruina.Datos._.ResinaDeSaviaAspera", "Resina de savia áspera"), { dura: "1d5", asaltos: true, unidad: "asaltos", v: [], texto: D("peregrinosruina.Datos._.VEnTiradasContraAtaquesDe", "(V) en tiradas contra ataques de vil cacofonía: márcala en el diálogo.") }),
  rielamenta: incienso("Rielamenta", { dura: "2d10", unidad: "minutos", v: ["intelecto"], texto: D("peregrinosruina.Datos._.VEnTiradasDeIntelecto", "(V) en tiradas de Intelecto.") }),
  susurros: incienso(D("peregrinosruina.Datos._.SusurrosDeTumba", "Susurros de tumba"), { dura: "1d5", unidad: "horas", v: ["fe", "resolucion"], falla: ["miedo", "cordura"], texto: D("peregrinosruina.Datos._.VALasSalvacionesDeFe", "(V) a las salvaciones de Fe y Resolución, pero falla automáticamente las de Miedo y Cordura.") }),
  mirrosh: async a => { const r = await tira("2d5"); const n = await a.curar(r.total); await a.toggleStatusEffect("infectado", { active: false }); return { t: t("peregrinosruina.UI.EvitaLaInfeccionYRestauraN", { n }), r }; },
  hasot: async a => {
    const sangran = a.estados.filter(e => e.system.sangrado);
    if (!sangran.length) return null;
    await a.updateEmbeddedDocuments("Item", sangran.map(e => ({ _id: e.id, "system.sangrado": 0 })));
    const r = await tira("1d5");
    await a.recibirDano({ total: r.total, tipo: "fuego", directo: true, sagrada: true }, { origen: "Hasot" });
    return { t: t("peregrinosruina.UI.DetieneElSangradoSinTiradaA"), r };
  },
  oleo: async a => {
    const armas = a.itemTypes.arma.filter(x => !x.system.oleo);
    if (!armas.length) return null;
    const v = await pregunta({ titulo: t("peregrinosruina.UI.OleoMatademonios"), ok: "Untar", contenido: `<label class="pr-campo"><span>${t("peregrinosruina.UI.Arma")}</span><select name="arma">${armas.map(x => `<option value="${x.id}">${foundry.utils.escapeHTML(x.name)}</option>`).join("")}</select></label>` });
    if (!v) return null;
    const arma = a.items.get(v.arma);
    await arma.update({ "system.oleo": true });
    return { t: t("peregrinosruina.UI.NameIgnoraLaInvulnerabilidadDeUn", { name: arma.name }) };
  },
  racion: async a => { await a.toggleStatusEffect("hambriento", { active: false }); return { t: t("peregrinosruina.UI.ComeUnaRacion"), botones: a.itemTypes.vicio.some(v => v.name === "Gula") ? [{ accion: "vicio", icono: "fa-drumstick-bite", texto: t("peregrinosruina.UI.GulaSalvacionDeResolucion"), vicio: "Gula", para: "dueno", una: true }] : [] }; },
  bebida: async a => ({ t: t("peregrinosruina.UI.ConMasDeDosCopasEn"), botones: [{ accion: "salvar", icono: "fa-beer-mug-empty", texto: t("peregrinosruina.UI.MasDeDosCopasCuerpo"), titulo: t("peregrinosruina.UI.AguantarLaBebida"), clave: "cuerpo", estado: "borracho", para: "dueno" }, ...(a.itemTypes.vicio.some(v => v.name === "Adicción") ? [{ accion: "vicio", icono: "fa-wine-bottle", texto: t("peregrinosruina.UI.AdiccionSalvacionDeResolucion"), vicio: t("peregrinosruina.Datos._.Adiccion"), para: "dueno", una: true }] : [])] })
};

export async function usar(actor, item) {
  if (item.system.cantidad < 1) return ui.notifications.warn(t("peregrinosruina.UI.NoQuedaName", { name: item.name }));
  const f = USOS[item.system.uso];
  if (!f) return aviso(actor, item.name, item.system.efecto);
  const x = await f(actor);
  if (!x) return ui.notifications.info(t("peregrinosruina.UI.NameNoHaceFaltaAhora", { name: item.name }));
  await item.update({ "system.cantidad": item.system.cantidad - 1 });
  return aviso(actor, item.name, x.t, { rolls: x.r ? [x.r] : [], botones: x.botones, pag: 22 });
}

/** Curar con una reliquia de «+3d5 de curación por vial» (54). */
export async function usarReliquia(actor, item) {
  if (!item.system.cura) return aviso(actor, item.name, item.system.poder);
  const r = await tira(item.system.cura);
  const n = await actor.curar(r.total);
  return aviso(actor, item.name, t("peregrinosruina.UI.RecuperaNDeSalud", { n }), { rolls: [r], pag: 54 });
}

/** Detener un sangrado con vendas, ungüentos o cauterización: Primeros auxilios (14, 34). */
export function atender(actor, estado, quien = actor) {
  const h = quien.itemTypes.habilidad.find(x => [t("peregrinosruina.UI.Medicina"), t("peregrinosruina.Datos._.PrimerosAuxilios")].includes(x.name) && x.system.aprendida);
  return tirar(quien, "intelecto", {
    titulo: t("peregrinosruina.UI.AtenderName", { name: estado.name }), habilidad: h,
    tras: async res => {
      if (!res.exito) return { lineas: [t("peregrinosruina.UI.LaHeridaSigueAbierta")] };
      await estado.update({ "system.sangrado": 0 });
      return { lineas: [t("peregrinosruina.UI.ElSangradoSeDetiene")] };
    }
  });
}

registraDatos({ USOS });
