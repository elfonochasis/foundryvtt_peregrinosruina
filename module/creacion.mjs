/** Asistente de creación (3): tira lo que se tira, deja elegir lo que se elige y escribe la hoja. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import * as O from "./objetos.mjs";
import { itemVicio } from "./tirada.mjs";
import { aviso, tira } from "./tarjetas.mjs";
import { t } from "./i18n.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const FORMULAS = { ...Object.fromEntries(Object.keys(C.ATRIBUTOS).map(k => [k, "3d10 + 10"])), ...Object.fromEntries(Object.keys(C.SALVACIONES).map(k => [k, "2d10 + 10"])) };
const da = async f => (await tira(f)).total;

export class Creacion extends HandlebarsApplicationMixin(ApplicationV2) {
  constructor(actor, o = {}) { super({ ...o, id: `pr-creacion-${actor.id}` }); this.actor = actor; }

  static DEFAULT_OPTIONS = {
    classes: [C.ID, "pr-hoja", "pr-creacion"], tag: "form", window: { title: "peregrinosruina.UI.NuevoPeregrino", icon: "fa-solid fa-person-walking", resizable: true }, position: { width: 760, height: 820 }, form: { submitOnChange: false, closeOnSubmit: false },
    actions: { todo: Creacion.#todo, repetir: Creacion.#repetir, clase: Creacion.#clase, terminar: Creacion.#terminar }
  };
  static PARTS = { hoja: { template: `${C.RUTA}/templates/creacion.hbs`, scrollable: [""] } };

  e = null;

  /** Todas las tiradas de la creación de una vez. */
  async tirarTodo(clase = this.e?.clase) {
    const e = { clase: clase ?? Object.keys(C.CLASES)[(await da("1d5")) - 1], bases: {}, extra: 0, habilidades: [], edad: this.e?.edad ?? "", bandido: false };
    for (const [k, f] of Object.entries(FORMULAS)) e.bases[k] = await da(f);
    this.e = e;
    for (const que of ["salud", "resolucion", "fe", "vicio", "oficio", "trasfondo", "monedas", "kit", "santo", "porque"]) await this.tirar(que);
    e.penaliza = "presencia";
    this.#ajustar();
    return e;
  }

  async tirar(que) {
    const e = this.e;
    const una = { salud: "1d10 + 10", resolucion: "1d5 + 5", fe: "1d5 + 5" }[que];
    if (una) e[que] = await da(una);
    else if (que in FORMULAS) e.bases[que] = await da(FORMULAS[que]);
    else if (que === "vicio") e.vicio = (await da("1d10")) - 1;
    else if (que === "oficio") { e.oficio = R.d100(await da("1d100")); e.oficioHabilidad = C.OFICIOS[e.oficio].habilidades[0]; e.oficioAtributo = "presencia"; }
    else if (que === "trasfondo") e.trasfondo = (await da("1d20")) - 1;
    else if (que === "monedas") e.monedas = await da(C.CLASES[e.clase].monedas);
    else if (que === "kit" || que === "porque") e[que] = (await da("1d5")) - 1;
    else if (que === "santo") e.santo = (await da("1d20")) - 1;
  }

  /** Huecos de habilidades de la clase, conservando lo elegido que aún vale. */
  #ajustar() {
    const e = this.e, c = C.CLASES[e.clase];
    e.inicial = c.iniciales.map((op, i) => (op.includes(e.inicial?.[i]) ? e.inicial[i] : op[0]));
    const h = R.huecos(e.clase, e.extra);
    const usadas = new Set(e.inicial);
    e.elegidas = h.map((x, i) => {
      const previa = e.elegidas?.[i];
      const vale = n => { const d = C.habilidad(n); return d?.nivel === x.nivel && (!x.docta || d.docta); };
      const nombre = previa && vale(previa.nombre) && (!usadas.has(previa.nombre) || C.CON_FOCO.includes(previa.nombre)) ? previa.nombre : C.HABILIDADES.find(d => vale(d.nombre) && !usadas.has(d.nombre)).nombre;
      usadas.add(nombre);
      return { ...x, nombre, foco: previa?.nombre === nombre ? previa.foco ?? "" : "" };
    });
  }

  get resultado() {
    const e = this.e;
    return R.peregrino({ ...e, habilidades: [...e.inicial.map(n => ({ nombre: n, nivel: C.habilidad(n).nivel })), ...e.elegidas] });
  }

  async _prepareContext() {
    if (!this.e) await this.tirarTodo();
    const e = this.e, c = C.CLASES[e.clase], oficio = C.OFICIOS[e.oficio], r = this.resultado, s = r.system;
    const fila = (grupo, tope) => Object.entries(s[grupo]).map(([k, x]) => ({ k, label: C.FIJAS[k], ...x, total: Math.min(tope, x.base + x.clase + x.otro) }));
    const kits = e.bandido ? "bandido" : e.clase;
    const tras = C.TRASFONDOS[e.trasfondo];
    return {
      e, c, s, clases: Object.entries(C.CLASES).map(([k, x]) => ({ k, label: x.label, icono: C.icono(`clase-${k}`), puesta: k === e.clase })),
      filas: [...fila("atributos", 90), ...fila("salvaciones", 80)], atributos: C.ATRIBUTOS, penaliza: c.penaliza,
      iniciales: c.iniciales.map((op, i) => ({ i, op: Object.fromEntries(op.map(o => [o, o])), valor: e.inicial[i], fija: op.length === 1 })),
      extras: c.extra.length > 1 ? Object.fromEntries(c.extra.map((x, i) => [i, x.map(([n, k]) => t("peregrinosruina.UI.KDeP", { k, p: C.NIVELES[n].label.toLowerCase() })).join(" y ")])) : null,
      elegidas: e.elegidas.map((x, i) => ({ ...x, i, nivel: C.NIVELES[x.nivel].label, conFoco: [...C.CON_FOCO, "Pilotar", "Lenguas", t("peregrinosruina.Datos._.Herreria")].includes(x.nombre), op: Object.fromEntries(C.HABILIDADES.filter(h => h.nivel === x.nivel && (!x.docta || h.docta)).map(h => [h.nombre, h.nombre])) })),
      vicios: Object.fromEntries(C.VICIOS.map((v, i) => [i, v.nombre])), vicio: C.VICIOS[e.vicio],
      oficio, oficioHabs: oficio.habilidades.length > 1 ? Object.fromEntries(oficio.habilidades.map(o => [o, o])) : null, oficioElige: oficio.atributo === "elegir",
      oficioTexto: `+5 a ${oficio.atributo === "elegir" ? C.ATRIBUTOS[e.oficioAtributo] : { ...C.RASGOS, salud: "Salud" }[oficio.atributo]} y ${C.RASGOS[oficio.salvacion]}`,
      tras, santo: C.SANTOS[e.santo], porque: c.porque[e.porque], habilidades: r.habilidades.map(h => `${h.nombre}${h.foco ? ` (${h.foco})` : ""} +${C.NIVELES[h.nivel].bono}`),
      kits: C.KITS[kits].map((k, i) => ({ i, puesto: i === e.kit, texto: O.objetosDeKit(kits, i).map(o => o.name + (o.system.cantidad > 1 && o.type !== "arma" ? ` (${o.system.cantidad})` : "")).join(", ") })), nombre: this.nombre ?? this.actor.name
    };
  }

  async _onFirstRender(ctx, o) {
    await super._onFirstRender?.(ctx, o);
    this.element.addEventListener("change", ev => this.#cambia(ev));
  }

  #cambia(ev) {
    const { name, value, checked, type } = ev.target;
    const e = this.e;
    if (name === "nombre") this.nombre = value;
    else if (name === "edad") e.edad = value;
    else if (name === "bandido") e.bandido = checked;
    else if (["kit", "vicio", "extra"].includes(name)) e[name] = Number(value);
    else if (name.startsWith("inicial.")) e.inicial[Number(name.slice(8))] = value;
    else if (name.startsWith("elegida.")) e.elegidas[Number(name.slice(8))].nombre = value;
    else if (name.startsWith("foco.")) e.elegidas[Number(name.slice(5))].foco = value;
    else if (type !== "button" && name in e) e[name] = value;
    this.#ajustar();
    return this.render();
  }

  static async #todo() { await this.tirarTodo(); return this.render(); }
  static async #repetir(ev, el) { await this.tirar(el.dataset.que); this.#ajustar(); return this.render(); }
  static async #clase(ev, el) { this.e.clase = el.dataset.clase; this.e.extra = 0; await this.tirar("monedas"); this.#ajustar(); return this.render(); }

  static async #terminar() {
    const e = this.e, r = this.resultado, actor = this.actor;
    const nombres = e.elegidas.map(x => `${x.nombre}|${x.foco}`);
    if (new Set(nombres).size < nombres.length) return ui.notifications.warn(t("peregrinosruina.UI.HasElegidoDosVecesLaMisma"));
    const viejos = actor.items.map(i => i.id);
    if (viejos.length) await actor.deleteEmbeddedDocuments("Item", viejos);
    await actor.createEmbeddedDocuments("Item", [...r.habilidades.map(O.habilidad), itemVicio(C.VICIOS[r.vicio]), ...O.objetosDeKit(e.bandido ? "bandido" : e.clase, e.kit)]);
    const deIcono = actor.img.startsWith(C.RUTA) || actor.img.includes("mystery-man");
    await actor.update({ ...(this.nombre ? { name: this.nombre, "prototypeToken.name": this.nombre } : {}), ...(deIcono ? retratoDeClase(e.clase) : {}), system: r.system });
    await aviso(actor, t("peregrinosruina.UI.NameEmprendeElCamino", { name: actor.name }), `${C.CLASES[e.clase].label}. ${r.system.cambio}`, { pag: 3 });
    return this.close();
  }
}

/** Lámina de la clase si se importó del manual; si no, su icono. */
export function retratoDeClase(clase) {
  const hay = game.settings.get(C.ID, "laminas").includes(`clase-${clase}`);
  const img = hay ? `${C.ID}-laminas/clase-${clase}.webp` : C.icono(`clase-${clase}`);
  return { img, "prototypeToken.texture.src": hay ? `${C.ID}-laminas/clase-${clase}-cara.webp` : img };
}
