/** Mesa del Maestresala: grupo, camino, encuentros y generadores. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { ACCIONES, desesperacion, tirar } from "./tirada.mjs";
import { aviso, miPersonaje, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ID } = C;
const grupo = () => game.actors.filter(a => a.type === "peregrino" && a.hasPlayerOwner && !a.system.creacion);
export const resonancia = () => grupo().reduce((t, a) => t + a.itemTypes.reliquia.reduce((s, r) => s + r.system.resonancia, 0), 0);

let abierta = null;
export function abrirMesa() { abierta ??= new Mesa(); return abierta.render({ force: true }); }
export const refrescarMesa = foundry.utils.debounce(() => { if (abierta?.rendered) abierta.render(); }, 150);

export class Mesa extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pr-mesa", classes: [ID, "pr-hoja", "pr-mesa"], tag: "form", window: { title: "peregrinosruina.UI.MesaDelMaestresala", icon: "fa-solid fa-book-skull", resizable: true }, position: { width: 560, height: 760 }, form: { submitOnChange: false, closeOnSubmit: false },
    actions: {
      abrir: (ev, el) => fromUuidSync(el.dataset.uuid)?.sheet.render({ force: true }),
      viajar: Mesa.#viajar, hayEncuentro: Mesa.#hayEncuentro, tipoEncuentro: Mesa.#tipoEncuentro, pedir: Mesa.#pedir, desesperar: Mesa.#desesperar, empleado: Mesa.#empleado, demonio: Mesa.#demonio,
      tabla: async (ev, el) => { const t = game.packs.get(`${ID}.tablas`); const doc = (await t.getDocuments({ name: el.dataset.tabla }))[0]; return doc?.draw(); }
    }
  };
  static PARTS = { hoja: { template: `${C.RUTA}/templates/mesa.hbs`, scrollable: [""] } };

  v = { medio: "pie", paso: "normal", lugar: "cavernas", donde: "camino", noche: false, rasgo: "miedo", nivel: 1 };

  async _prepareContext() {
    const g = grupo();
    return {
      v: this.v, gm: game.user.isGM, medios: mapa(C.VIAJE), pasos: mapa(C.PASOS), lugares: C.ENCUENTROS.lugares, dondes: mapa(C.ENCUENTROS.donde), rasgos: C.RASGOS,
      km: C.VIAJE[this.v.medio][Object.keys(C.PASOS).indexOf(this.v.paso) + 1], resonancia: resonancia(), niveles: Object.fromEntries(C.TITULOS.map((t, i) => [i + 1, `${i + 1}. ${t}`])),
      grupo: g.map(a => ({ uuid: a.uuid, nombre: a.name, img: a.img, clase: C.CLASES[a.system.clase].label, s: a.system, estados: a.estados.length, sangra: a.system.sangrado })),
      tablas: [tr("peregrinosruina.UI.QueMantieneAbiertaLaBoca"), tr("peregrinosruina.UI.QueSeVeEnElInterior"), tr("peregrinosruina.UI.EncuentrosAleatorios"), tr("peregrinosruina.UI.SenalesDePosesion"), tr("peregrinosruina.UI.AnimalPoseidoMejoras"), tr("peregrinosruina.UI.MortalidadDeLaPlaga"), tr("peregrinosruina.UI.TipoDeRitual"), tr("peregrinosruina.UI.BonificadoresDelSantuario"), tr("peregrinosruina.UI.PartesDeBestiaInfernal")]
    };
  }

  async _onFirstRender(ctx, o) {
    await super._onFirstRender?.(ctx, o);
    this.element.addEventListener("change", ev => {
      const { name, value, type, checked } = ev.target;
      if (name in this.v) this.v[name] = type === "checkbox" ? checked : name === "nivel" ? Number(value) : value;
      this.render();
    });
  }

  /** El ritmo rápido o intenso pide salvación de Cuerpo a todos (43). */
  static #viajar() {
    const { medio, paso } = this.v;
    const [nombre, fatiga, dado] = C.PASOS[paso];
    const km = C.VIAJE[medio][Object.keys(C.PASOS).indexOf(paso) + 1];
    return aviso(null, tr("peregrinosruina.UI.UnaJornadaDeCamino"), `${C.VIAJE[medio][0]}, a paso ${nombre.toLowerCase()}: ${km} km.`, { pag: 43, botones: dado ? [{ accion: "jornada", icono: "fa-person-hiking", texto: tr("peregrinosruina.UI.SalvacionDeCuerpo"), medio, fatiga, dado, para: "todos" }] : [] });
  }

  static async #hayEncuentro() {
    const [nombre, dia, noche, que, lugar] = C.ENCUENTROS.donde[this.v.donde];
    const pct = this.v.noche ? noche : dia;
    const r = await tira("1d100");
    const d = R.d100(r.total);
    const hay = d < pct;
    if (hay && lugar) this.v.lugar = lugar;
    await aviso(null, hay ? tr("peregrinosruina.UI.HayUnEncuentro") : tr("peregrinosruina.UI.ElCaminoEstaTranquilo"), tr("peregrinosruina.UI.NombreDePDContraPct", { nombre, p: this.v.noche ? tr("peregrinosruina.UI.Noche") : tr("peregrinosruina.UI.Dia"), d, pct, p2: hay ? ` ${lugar ? tr("peregrinosruina.UI.TiraElTipoEnLaColumna", { p: que.toLowerCase() }) : que}` : "" }), { rolls: [r], pag: 59, modo: "gm" });
    return this.render();
  }

  static async #tipoEncuentro() {
    const r = await tira("1d100");
    const d = R.d100(r.total);
    const tipo = R.encuentro(d, this.v.lugar);
    const lineas = resonancia() ? [tr("peregrinosruina.UI.ResonanciaDeLasReliquiasDelGrupo", { p: resonancia() })] : [];
    return aviso(null, tipo, `${C.ENCUENTROS.lugares[this.v.lugar]}: ${d}.`, { rolls: [r], lineas, pag: 59, modo: "gm" });
  }

  static #pedir() {
    return aviso(null, tr("peregrinosruina.UI.SalvacionDeRasgo", { rasgo: C.RASGOS[this.v.rasgo] }), tr("peregrinosruina.UI.ElMaestresalaPideUnaTirada"), { botones: [{ accion: "salvar", icono: "fa-dice-d20", texto: tr("peregrinosruina.UI.TirarRasgo", { rasgo: C.RASGOS[this.v.rasgo] }), clave: this.v.rasgo, para: "todos" }] });
  }
  static #desesperar() {
    return aviso(null, tr("peregrinosruina.UI.UnaVisionDantesca"), tr("peregrinosruina.UI.ElMaestresalaPideUnaTiradaDe"), { pag: 26, botones: [{ accion: "desesperar", icono: "fa-cloud-showers-heavy", texto: tr("peregrinosruina.UI.TiradaDeDesesperacion"), para: "todos" }] });
  }

  static async #empleado() {
    const [o, l, m] = [await tira("1d20"), await tira("2d10 + 10"), await tira("1d20")];
    const [oficio, paga, combate, instinto, h] = C.EMPLEADOS[o.total - 1];
    const a = await Actor.implementation.create({ name: oficio, type: "empleado", img: C.icono("act-empleado"), system: { oficio, paga, combate, instinto, heridas: { value: h, max: h }, lealtad: l.total, motivacion: C.EMPLEADOS[m.total - 1][5] } });
    return a.sheet.render({ force: true });
  }

  static async #demonio() {
    const n = this.v.nivel, d = R.demonio(n), titulo = C.TITULOS[n - 1];
    const libres = [...C.PODERES], poderes = [];
    while (poderes.length < d.poderes) { const r = await tira(`1d${libres.length}`); poderes.push(libres.splice(r.total - 1, 1)[0]); }
    const especiales = [{ nombre: tr("peregrinosruina.UI.Posesion"), texto: tr("peregrinosruina.UI.PuedePoseerPersonasAnimalesUObjetos") }, ...(d.cacofonia ? [{ nombre: tr("peregrinosruina.UI.VilCacofonia"), texto: tr("peregrinosruina.UI.AtaqueMentalFisicoYEspiritualEn"), salva: "resolucion", dano: "1d5" }] : []), ...poderes.map(p => ({ nombre: p.nombre, texto: p.efecto, salva: p.salva, dano: p.dano }))];
    const a = await Actor.implementation.create({ name: tr("peregrinosruina.UI.DemonioP", { p: titulo.toLowerCase() }), type: "criatura", img: C.icono("act-demonio"), system: {
      categoria: "demonio", nivel: n, combate: d.combate, instinto: d.instinto, pa: { value: d.pa, max: d.pa }, heridas: { value: d.heridas, max: d.heridas }, salud: { value: d.salud, max: d.salud }, ee: { value: d.ee, max: d.ee }, invulnerable: true,
      ataques: [{ nombre: tr("peregrinosruina.UI.Ataque"), formula: `${d.dados}d10`, tipo: "masivo" }], especiales, pagina: "64", notas: `<p>${tr("peregrinosruina.UI.PuedeAlejarsePDeUnaBoca", { p: C.DISTANCIA_BOCA[n - 1] })}</p>` } });
    return a.sheet.render({ force: true });
  }
}
const mapa = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[0]]));

ACCIONES.jornada = async (m, d) => {
  const pj = miPersonaje();
  if (!pj) return ui.notifications.warn(tr("peregrinosruina.UI.SeleccionaLaFichaDeTuPersonaje"));
  return tirar(pj, "cuerpo", { titulo: tr("peregrinosruina.UI.ForzarLaMarcha"), tras: async res => {
    if (res.exito) return { lineas: [tr("peregrinosruina.UI.AguantaElRitmo")] };
    await pj.cambiarFatiga(d.fatiga);
    const r = await tira(d.dado);
    const c = R.complicacion(r.total, d.medio);
    const lineas = [tr("peregrinosruina.UI.FatigaDeFatiga", { fatiga: d.fatiga }), c.texto, c.tiempo].filter(Boolean), rolls = [r];
    if (c.percance) { const p = await tira("1d100"); rolls.push(p); lineas.push(tr("peregrinosruina.UI.ElPercanceOcurreTrasElTotal", { total: p.total })); }
    if (d.medio === "pie" && r.total === 10) await pj.heridaDeTabla("contundente");
    return { lineas, rolls };
  } });
};
ACCIONES.desesperar = async () => {
  const pj = miPersonaje();
  if (!pj) return ui.notifications.warn(tr("peregrinosruina.UI.SeleccionaLaFichaDeTuPersonaje"));
  return desesperacion(pj);
};
