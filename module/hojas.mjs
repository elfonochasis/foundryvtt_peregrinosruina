import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import * as O from "./objetos.mjs";
import { atacar, ataqueDeCriatura, desesperacion, enfermar, salvarVicio, tirar, etiqueta } from "./tirada.mjs";
import { ataqueExorcismo, exorcizar, invocar, recitar, usarPoder } from "./fe.mjs";
import { atender, usar, usarReliquia } from "./usos.mjs";
import { descansar } from "./descanso.mjs";
import { Creacion, retratoDeClase } from "./creacion.mjs";
import { aviso, pregunta, tira } from "./tarjetas.mjs";
import { MODS } from "./datos.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

import { delFormulario, listaViva } from "./guardado.mjs";
const { ID, RUTA } = C;
const { DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;
const TextEditor = foundry.applications.ux.TextEditor.implementation;
const enriquecer = (doc, v) => TextEditor.enrichHTML(v ?? "", { relativeTo: doc, secrets: doc.isOwner });
const esc = s => foundry.utils.escapeHTML(String(s));

async function elegirImagen() {
  if (!this.isEditable) return;
  const FP = foundry.applications.apps.FilePicker.implementation;
  return new FP({ type: "image", current: this.document.img, callback: img => this.document.update({ img }) }).browse();
}
/** Escribe un cambio numérico: «-5» resta, «+5» suma y «5» fija. */
export function relativo(texto, actual) {
  const t = String(texto).trim().replace("−", "-");
  const n = Number(t);
  if (t === "" || Number.isNaN(n)) return null;
  return /^[+-]/.test(t) ? actual + n : n;
}

class HojaBase extends HandlebarsApplicationMixin(ActorSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }
  static DEFAULT_OPTIONS = {
    classes: [ID, "pr-hoja"], window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      elegirImagen,
      editar() { this._edicion = !this._edicion; return this.render(); },
      abrir(ev, el) { return this.item(el)?.sheet.render({ force: true }); },
      async borrar(ev, el) {
        const i = this.item(el);
        if (!i) return;
        const ok = ev.shiftKey || i.type === "estado" || await DialogV2.confirm({ window: { title: tr("peregrinosruina.UI.EliminarP", { p: C.TIPOS_ITEM[i.type].toLowerCase() }) }, classes: [ID, "pr-dialogo"], rejectClose: false, content: `<p>${tr("peregrinosruina.UI.EliminarNameDeName2", { name: esc(i.name), name2: esc(this.actor.name) })}</p>` });
        if (ok) return i.delete();
      },
      atender(ev, el) { return atender(this.actor, this.item(el)); },
      quitarEstado(ev, el) { return this.actor.toggleStatusEffect(el.dataset.estado, { active: false }); }
    }
  };

  _edicion = false;
  get actor() { return this.document; }
  item(el) { return this.actor.items.get(el.closest("[data-item-id]")?.dataset.itemId); }

  condiciones() {
    return Object.entries(C.ESTADOS).filter(([k]) => this.actor.statuses.has(k)).map(([k, e]) => ({ k, label: e.label, t: e.t, img: C.icono(`token-${k}`) }));
  }
  estadosItem() {
    return this.actor.itemTypes.estado.map(i => ({ id: i.id, nombre: i.name, img: i.img, clase: C.CLASES_ESTADO[i.system.clase], s: i.system, texto: i.system.descripcion.replace(/<[^>]+>/g, " ").trim(), duracion: i.system.asaltos ? `${i.system.asaltos} asaltos` : i.system.duracion }));
  }

  async _onRender(ctx, o) {
    await super._onRender(ctx, o);
    const html = this.element;
    html.querySelectorAll("[data-campo]").forEach(el => el.addEventListener("change", ev => {
      ev.stopPropagation();
      const v = el.type === "checkbox" ? el.checked : el.type === "number" ? Number(el.value) || 0 : el.value;
      this.item(el)?.update({ [el.dataset.campo]: v });
    }));
    html.querySelectorAll("[data-relativo]").forEach(el => el.addEventListener("change", ev => {
      ev.stopPropagation();
      const ruta = el.dataset.relativo;
      const n = relativo(el.value, foundry.utils.getProperty(this.actor, ruta));
      if (n === null) return this.render();
      if (ruta === "system.pesar.value") return this.actor.cambiarPesar(n - this.actor.system.pesar.value).then(() => this.render());
      const max = el.dataset.max ? Number(el.dataset.max) : Infinity;
      return this.actor.update({ [ruta]: Math.min(max, Math.max(0, n)) }).then(() => this.render());
    }));
    html.querySelectorAll("[data-item-id][draggable='true']").forEach(el => el.addEventListener("dragstart", ev => {
      const i = this.item(el);
      if (i) ev.dataTransfer.setData("text/plain", JSON.stringify(i.toDragData()));
    }));
  }
}

const NUEVO = { arma: "Arma nueva", armadura: "Protección nueva", equipo: "Objeto nuevo", estado: "Estado nuevo", plegaria: "Plegaria nueva", reliquia: "Reliquia nueva", tatuaje: "Tatuaje nuevo", santuario: "Santuario nuevo", protesis: "Prótesis nueva" };

export class HojaPeregrino extends HojaBase {
  static DEFAULT_OPTIONS = {
    classes: ["pr-peregrino"], position: { width: 860, height: 880 },
    actions: {
      crear() { return new Creacion(this.actor).render({ force: true }); },
      rasgo(ev, el) { return tirar(this.actor, el.dataset.k, { rapido: ev.shiftKey }); },
      habilidad(ev, el) { const h = this.item(el); return tirar(this.actor, HojaPeregrino.atributoDe(this.actor, h), { habilidad: h, rapido: ev.shiftKey }); },
      atacar(ev, el) { return atacar(this.actor, this.item(el), { rapido: ev.shiftKey }); },
      apuntar() { return this.actor.setFlag(ID, "apuntando", !this.actor.getFlag(ID, "apuntando")); },
      equipar(ev, el) { const i = this.item(el); return i.update({ "system.equipada": !i.system.equipada }); },
      activar(ev, el) { const i = this.item(el); return i.update({ "system.activo": !i.system.activo }); },
      usado(ev, el) { const i = this.item(el); return i.update({ "system.usado": !i.system.usado }); },
      usar(ev, el) { return usar(this.actor, this.item(el)); },
      sacro(ev, el) {
        const i = this.item(el);
        if (i.type === "plegaria" && i.system.forma === "hablada") return recitar(this.actor, i);
        if (i.type === "reliquia") return usarReliquia(this.actor, i);
        return aviso(this.actor, i.name, i.system.efecto || i.system.poder || i.system.ritual);
      },
      invocar() { return invocar(this.actor); }, exorcizar() { return exorcizar(this.actor); },
      desesperar() { return desesperacion(this.actor); }, enfermar() { return enfermar(this.actor); },
      descansar(ev, el) { return descansar(this.actor, el.dataset.que); },
      dolerse() { return this.actor.dolerse({ combate: !!game.combat?.started }); },
      vicio(ev, el) { const v = C.VICIOS.find(x => x.nombre === this.item(el).name); return salvarVicio(this.actor, v ?? { nombre: this.item(el).name, reaccion: this.item(el).system.reaccion, tira: "resolucion" }); },
      nuevo: HojaPeregrino.#nuevo, fijar: HojaPeregrino.#fijar, compendio: (ev, el) => game.packs.get(`${ID}.${el.dataset.pack}`)?.render({ force: true }),
      subirNivel: HojaPeregrino.#subirNivel, mejorar: HojaPeregrino.#mejorar, aprender: HojaPeregrino.#aprender, segmento: HojaPeregrino.#segmento,
      herida() { return HojaPeregrino.#herida(this.actor); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/peregrino.hbs`, templates: [`${RUTA}/templates/parte-estados.hbs`], scrollable: [""] } };

  /** Foundry sustituye la hoja entera al actualizarla: se parte del avance anterior para que la procesión ande en vez de saltar. */
  async _onRender(ctx, o) {
    await super._onRender(ctx, o);
    const antes = this._avance, { style } = this.element.querySelector(".pr-pagina");
    this._avance = ctx.avance;
    if (antes === undefined || antes === ctx.avance) return;
    style.setProperty("--avance", antes);
    this.element.querySelector(".pr-muerte").getBoundingClientRect(); // fija el punto de partida
    style.setProperty("--avance", ctx.avance);
  }

  /** Atributo que se propone para una habilidad: el más alto, que se puede cambiar tirando desde el atributo. */
  static atributoDe(actor, h) {
    const fijo = { "Tiro con arco": "combate", "Entrenamiento con armas": "combate", Puntería: "combate", "Entrenamiento militar": "combate", Regatear: "presencia", Cortesía: "presencia", Diplomacia: "presencia", Liderazgo: "presencia", Arte: "presencia", "Manejar animales": "presencia", Soltura: "agilidad", Artesanía: "agilidad", Herrería: "fuerza", Bandidaje: "agilidad", Pilotar: "agilidad" };
    return fijo[h.name] ?? "intelecto";
  }

  async _prepareContext(o) {
    const ctx = await super._prepareContext(o);
    const a = this.actor, s = a.system, edicion = this.isEditable && this._edicion;
    const de = t => a.itemTypes[t].slice().sort((x, y) => x.sort - y.sort || x.name.localeCompare(y.name, "es"));
    const puedeSubir = R.nivelDe(s.px) > s.nivel;
    const mejora = s.pm > 0 && this.isEditable;
    const fila = g => k => {
      const f = a.fuentes(k).filter(x => x.puesto);
      const signo = R.sentido(f.map(x => x.signo));
      const r = s[g][k];
      return { k, label: C.FIJAS[k], ...r, total: s.total[k], signo, v: signo > 0, d: signo < 0, motivos: f.map(x => `${x.signo > 0 ? "(V)" : "(D)"} ${x.motivo}`).join(" · "), g, mejora: mejora && (s.mejoras[k] ?? 0) < 5 && r.base + r.clase + r.otro < (g === "atributos" ? 90 : 80) };
    };
    const sig = C.PROGRESO[s.nivel]?.[0] ?? null;
    const heridas = Array.from({ length: Math.min(200, s.heridas.max) }, (_, i) => ({ n: i + 1, viva: i < s.heridas.value }));
    const equipo = de("equipo");
    const grandes = de("arma").filter(i => i.system.equipada).length + de("armadura").filter(i => i.system.equipada && i.system.pa.max > 1).length;
    return Object.assign(ctx, {
      actor: a, s, fuente: a._source.system, edicion, editable: this.isEditable, clases: Object.fromEntries(Object.entries(C.CLASES).map(([k, c]) => [k, c.label])), clase: C.CLASES[s.clase], sinCrear: s.creacion,
      muerto: a.statuses.has("dead"), avance: Math.round((1 - s.heridas.value / Math.max(1, s.heridas.max)) * 100),
      atributos: Object.keys(C.ATRIBUTOS).map(fila("atributos")), salvaciones: Object.keys(C.SALVACIONES).map(fila("salvaciones")),
      alterables: Object.entries(C.ALTERABLES).map(([k, label]) => { const f = a.fuentes(k).filter(x => x.puesto), g = R.sentido(f.map(x => x.signo)); return { k, label, total: s.total[k], value: s[k].value, min: s[k].min, v: g > 0, d: g < 0, motivos: f.map(x => `${x.signo > 0 ? "(V)" : "(D)"} ${x.motivo}`).join(" · ") }; }),
      salud: { ...s.salud, pct: Math.round(s.salud.value / s.salud.max * 100) }, heridas,
      pesar: { ...s.pesar, muescas: Array.from({ length: 20 }, (_, i) => ({ n: i + 1, puesta: i < s.pesar.value, minimo: i < s.pesar.min })), riesgo: Math.min(100, Math.max(0, (s.pesar.value - 1) * 5)) },
      fatiga: Array.from({ length: 7 }, (_, i) => ({ n: i + 1, puesta: i < s.fatiga, t: i < 6 ? C.FATIGA[i].map(etiqueta).join(" y ") : tr("peregrinosruina.UI.ExhaustoTodo") })),
      armas: de("arma").map(i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system, dano: i.system.dano + (i.system.lanzada ? ` / ${i.system.lanzada}` : ""), tipos: Object.keys(i.system.tipos).filter(t => i.system.tipos[t]).map(t => C.TIPOS_DANO[t]).join(" o "), alcance: i.system.alcance.min === i.system.alcance.max ? C.ALCANCES[i.system.alcance.min][0] : `${C.ALCANCES[i.system.alcance.min][0]} a ${C.ALCANCES[i.system.alcance.max][0].replace("A tiro", "tiro").toLowerCase()}` })),
      armaduras: de("armadura").map(i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system })),
      habilidades: de("habilidad").map(i => { const n = i.system, tope = C.NIVELES[n.aprendida ? R.siguienteNivel(n.nivel) ?? "maestro" : n.nivel].segmentos; const sube = !n.aprendida || (C.CON_FOCO.includes(i.name) && R.siguienteNivel(n.nivel)); return { id: i.id, nombre: i.name, img: i.img, s: n, bono: i.bono, nivel: C.NIVELES[n.nivel].label, pips: sube && (!n.aprendida || n.segmentos || mejora) ? Array.from({ length: Math.min(200, tope) }, (_, j) => j < n.segmentos) : null, puede: sube && s.pm >= 10 && this.isEditable }; }).sort((x, y) => y.s.aprendida - x.s.aprendida || y.bono - x.bono || x.nombre.localeCompare(y.nombre, "es")),
      equipo: equipo.map(i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system })), protesis: de("protesis").map(i => ({ id: i.id, nombre: i.name, img: i.img, s: i.system })),
      sacro: ["plegaria", "reliquia", "santuario", "tatuaje"].flatMap(t => de(t).map(i => ({ id: i.id, nombre: i.name, img: i.img, tipo: t === "plegaria" ? (i.system.forma === "hablada" ? "Plegaria hablada" : "Plegaria escrita") : C.TIPOS_ITEM[t], s: i.system, texto: i.system.efecto || i.system.poder || i.system.ritual, recitar: t === "plegaria" && i.system.forma === "hablada", conmuta: !(t === "plegaria" && i.system.forma === "hablada") }))),
      vicios: de("vicio").map(i => ({ id: i.id, nombre: i.name, img: i.img, reaccion: i.system.reaccion })), estados: this.estadosItem(), condiciones: this.condiciones(),
      apuntando: !!a.getFlag(ID, "apuntando"), grandes, sobrecarga: grandes > s.carga,
      progreso: { sig, pct: sig ? Math.min(100, Math.round(s.px / sig * 100)) : 100, puedeSubir, mejora, salud: mejora && s.pm >= 5, aprender: this.isEditable && s.pm >= 10 },
      notasHTML: await enriquecer(a, s.notas)
    });
  }

  async _onDropItem(ev, item) {
    if (!this.isEditable || !item) return null;
    if (item.type === "clase") {
      const ok = await DialogV2.confirm({ window: { title: tr("peregrinosruina.UI.ClaseName", { name: item.name }) }, classes: [ID, "pr-dialogo"], rejectClose: false, content: `<p>${tr("peregrinosruina.UI.CambiarLaClaseDeNameA", { name: esc(this.actor.name), name2: esc(item.name) })}</p>` });
      if (!ok) return null;
      const c = C.CLASES[item.system.clave], cambios = { "system.clase": item.system.clave };
      for (const g of ["atributos", "salvaciones"]) for (const k of Object.keys(this.actor.system[g])) cambios[`system.${g}.${k}.clase`] = c.mods[k] ?? 0;
      if (this.actor.img.startsWith(RUTA)) Object.assign(cambios, retratoDeClase(item.system.clave));
      return this.actor.update(cambios);
    }
    const igual = item.type === "equipo" && item.parent !== this.actor && this.actor.items.find(i => i.type === "equipo" && i.name === item.name);
    if (igual) return igual.update({ "system.cantidad": igual.system.cantidad + item.system.cantidad });
    return super._onDropItem(ev, item);
  }

  static async #nuevo(ev, el) {
    const t = el.dataset.tipo;
    const [i] = await this.actor.createEmbeddedDocuments("Item", [{ name: NUEVO[t], type: t }]);
    return i.sheet.render({ force: true });
  }

  /** Velas, muescas y huellas: pulsar la última puesta la quita. */
  static #fijar(ev, el) {
    const n = Number(el.dataset.n), que = el.dataset.que, s = this.actor.system;
    if (que === "pesar") return this.actor.cambiarPesar((n === s.pesar.value ? n - 1 : n) - s.pesar.value);
    const actual = que === "heridas" ? s.heridas.value : s.fatiga;
    return this.actor.update({ [que === "heridas" ? "system.heridas.value" : "system.fatiga"]: n === actual ? n - 1 : n });
  }

  static async #herida(actor) {
    const v = await pregunta({ titulo: tr("peregrinosruina.UI.TablaDeHeridas"), ok: "Tirar", icono: "fa-solid fa-droplet", contenido: `<label class="pr-campo"><span>${tr("peregrinosruina.UI.TipoDeDano")}</span><select name="tipo">${Object.entries(C.TIPOS_DANO).map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></label><label class="pr-campo"><span>${tr("peregrinosruina.UI.ResultadoVacioParaTirar")}</span><input type="number" name="d" min="1" max="10"></label>` });
    return v && actor.heridaDeTabla(v.tipo, { resultado: Number(v.d) || null });
  }

  /* Progreso (47) */
  static async #subirNivel() {
    const s = this.actor.system, nivel = R.nivelDe(s.px);
    const pm = R.pmEntre(s.nivel, nivel);
    await this.actor.update({ "system.nivel": nivel, "system.pm": s.pm + pm, "system.mejoras": Object.fromEntries(Object.keys(C.FIJAS).map(k => [k, 0])) });
    return aviso(this.actor, tr("peregrinosruina.UI.NivelNivel2", { nivel }), tr("peregrinosruina.UI.RecibePmPuntosDeMejora", { pm }), { pag: 47 });
  }

  static #mejorar(ev, el) {
    const s = this.actor.system, k = el.dataset.k;
    if (k === "salud") return s.pm < 5 ? null : this.actor.update({ "system.pm": s.pm - 5, "system.salud.base": s.salud.base + 2, "system.salud.value": s.salud.value + 2 });
    if (s.pm < 1 || (s.mejoras[k] ?? 0) >= 5) return;
    const ruta = `system.${el.dataset.g}.${k}.base`;
    return this.actor.update({ "system.pm": s.pm - 1, [ruta]: s[el.dataset.g][k].base + 1, [`system.mejoras.${k}`]: (s.mejoras[k] ?? 0) + 1 });
  }

  static async #aprender() {
    const tiene = this.actor.itemTypes.habilidad.filter(h => h.system.aprendida).map(h => h.name);
    const enCurso = this.actor.itemTypes.habilidad.map(h => h.name);
    const libres = C.HABILIDADES.filter(h => (C.CON_FOCO.includes(h.nombre) || !enCurso.includes(h.nombre)) && R.cumpleRequisito(h.nombre, tiene));
    const v = await pregunta({ titulo: tr("peregrinosruina.UI.AprenderUnaHabilidad"), ok: "Empezar", contenido: `<p>${tr("peregrinosruina.UI.CadaSegmentoCuesta10PmAprendiz")}</p><label class="pr-campo"><span>${tr("peregrinosruina.UI.Habilidad")}</span><select name="n">${Object.entries(C.NIVELES).map(([k, n]) => `<optgroup label="${n.label}">${libres.filter(h => h.nivel === k).map(h => `<option>${h.nombre}</option>`).join("")}</optgroup>`).join("")}</select></label><label class="pr-campo"><span>${tr("peregrinosruina.UI.FocoSiLoTiene")}</span><input type="text" name="foco"></label>` });
    if (!v?.n) return;
    const d = O.habilidad({ nombre: v.n, foco: v.foco });
    d.system.aprendida = false;
    const [i] = await this.actor.createEmbeddedDocuments("Item", [d]);
    return HojaPeregrino.#avanza(this.actor, i);
  }
  static #segmento(ev, el) { return HojaPeregrino.#avanza(this.actor, this.item(el)); }
  static async #avanza(actor, i) {
    const s = i.system, meta = s.aprendida ? R.siguienteNivel(s.nivel) : s.nivel;
    if (!meta || actor.system.pm < 10) return ui.notifications.warn(tr("peregrinosruina.UI.HacenFalta10PuntosDeMejora"));
    await actor.update({ "system.pm": actor.system.pm - 10 });
    const n = s.segmentos + 1;
    if (n < C.NIVELES[meta].segmentos) return i.update({ "system.segmentos": n });
    await i.update({ "system.segmentos": 0, "system.aprendida": true, "system.nivel": meta });
    return aviso(actor, i.name, tr("peregrinosruina.UI.YaEsPBono", { p: C.NIVELES[meta].label.toLowerCase(), bono: C.NIVELES[meta].bono }), { pag: 47 });
  }
}

export class HojaCriatura extends HojaBase {
  static DEFAULT_OPTIONS = {
    classes: ["pr-criatura"], position: { width: 600, height: 700 },
    actions: {
      rasgo(ev, el) { return tirar(this.actor, el.dataset.k, { rapido: ev.shiftKey }); },
      ataque(ev, el) { const a = this.actor.system.ataques[Number(el.dataset.i)]; return tirar(this.actor, "combate", { titulo: a.nombre, ataque: ataqueDeCriatura(this.actor, a), rapido: ev.shiftKey && !a.arma }); },
      poder(ev, el) { return usarPoder(this.actor, this.actor.system.especiales[Number(el.dataset.i)]); },
      contraataque() { return ataqueExorcismo(this.actor); },
      fila: HojaCriatura.#fila, quitarFila: HojaCriatura.#quitarFila,
      heridas(ev, el) { const n = Number(el.dataset.n), v = this.actor.system.heridas.value; return this.actor.update({ "system.heridas.value": n === v ? n - 1 : n }); },
      reponer() { const s = this.actor.system; return Promise.all([this.actor.update({ "system.heridas.value": s.heridas.max, "system.salud.value": s.salud.max, "system.pa.value": s.pa.max, "system.ee.value": s.ee.max }), this.actor.toggleStatusEffect("dead", { active: false })]); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/criatura.hbs`, templates: [`${RUTA}/templates/parte-estados.hbs`], scrollable: [""] } };

  async _prepareContext(o) {
    const ctx = await super._prepareContext(o);
    const a = this.actor, s = a.system;
    return Object.assign(ctx, {
      actor: a, s, fuente: a._source.system, editable: this.isEditable, edicion: this.isEditable && this._edicion, empleado: a.type === "empleado",
      categoria: C.CATEGORIAS[s.categoria], categorias: C.CATEGORIAS, titulo: C.TITULOS[(s.nivel ?? 0) - 1], tipos: C.TIPOS_DANO, rasgos: { "": tr("peregrinosruina.UI.SinTirada"), ...C.RASGOS }, muerto: a.statuses.has("dead"),
      heridas: Array.from({ length: Math.min(200, s.heridas.max) }, (_, i) => ({ n: i + 1, viva: i < s.heridas.value })), saludPct: s.salud ? Math.round(s.salud.value / Math.max(1, s.salud.max) * 100) : 0,
      ataques: (s.ataques ?? []).map((x, i) => ({ ...x, i, tipoLabel: C.TIPOS_DANO[x.tipo], texto: x.arma ? tr("peregrinosruina.UI.DanoDelArmaP", { p: x.formula ? ` + ${x.formula}` : "" }) : x.formula })), especiales: (s.especiales ?? []).map((x, i) => ({ ...x, i, tira: x.salva || x.dano || C.EFECTO_PODER[x.nombre] })),
      estados: this.estadosItem(), condiciones: this.condiciones(), notasHTML: await enriquecer(a, s.notas)
    });
  }

  /** Los formularios de listas llegan como objetos {0: …}: se devuelven a listas. */
  _processFormData(ev, form, datos) {
    const d = super._processFormData(ev, form, datos);
    for (const k of ["ataques", "especiales"]) if (d.system?.[k] && !Array.isArray(d.system[k])) d.system[k] = Object.values(d.system[k]);
    return d;
  }

  async _onDropItem(ev, item) {
    if (!this.isEditable || !item) return null;
    if (item.type === "poder") return this.actor.update({ "system.especiales": [...this.actor.toObject().system.especiales, { nombre: item.name, texto: item.system.efecto, salva: item.system.salva, dano: item.system.dano }] });
    if (item.type === "arma") return this.actor.update({ "system.ataques": [...this.actor.toObject().system.ataques, { nombre: item.name, formula: item.system.dano, tipo: Object.keys(item.system.tipos).find(t => item.system.tipos[t]) ?? "cortante", arma: false, nota: item.system.especial }] });
    return super._onDropItem(ev, item);
  }

  static #fila(ev, el) {
    const k = el.dataset.que, nueva = k === "ataques" ? { nombre: tr("peregrinosruina.UI.Ataque"), formula: "1d10", tipo: "contundente" } : { nombre: tr("peregrinosruina.UI.Especial"), texto: "" };
    return this.actor.update({ [`system.${k}`]: [...listaViva(this, `system.${k}`), nueva] });
  }
  static #quitarFila(ev, el) { return this.actor.update({ [`system.${el.dataset.que}`]: listaViva(this, `system.${el.dataset.que}`).filter((_, i) => i !== Number(el.dataset.i)) }); }
}

export class HojaObjeto extends HandlebarsApplicationMixin(ItemSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }
  static DEFAULT_OPTIONS = {
    classes: [ID, "pr-hoja", "pr-objeto"], position: { width: 500, height: 560 }, window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      elegirImagen,
      async ritual() { const r = await tira("1d10"); return this.item.update({ "system.ritual": C.RITUALES[r.total - 1] }); },
      /** El bonificador del santuario rellena los campos que se pueden automatizar (39). */
      async bono() {
        const r = await tira("1d10"), n = r.total;
        const mods = Object.fromEntries(Object.keys(MODS).map(k => [k, 0]));
        let texto = C.BONOS_SANTUARIO[n - 1];
        if (n === 5 || n === 6) { const g = Object.keys(n === 5 ? C.ATRIBUTOS : C.SALVACIONES), k = g[(await tira(`1d${g.length}`)).total - 1]; mods[k] = 5; texto = `${texto} (${C.FIJAS[k]})`; }
        await this.item.update({ "system.bono": n, "system.poder": texto, "system.mods": mods, "system.bonoHabilidad.valor": n === 3 ? 5 : 0 });
        if (n <= 2 && this.item.actor?.type === "peregrino") { const k = n === 1 ? "resolucion" : "fe"; await this.item.actor.update({ [`system.${k}.min`]: Math.max(5, this.item.actor.system[k].min) }); }
      }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/objeto.hbs`, scrollable: [""] } };

  async _prepareContext(o) {
    const ctx = await super._prepareContext(o);
    const i = this.item, s = i.system;
    const et = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v.label ?? v[0]]));
    return Object.assign(ctx, {
      item: i, s, fuente: i._source.system, editable: this.isEditable, tipo: C.TIPOS_ITEM[i.type], es: { [i.type]: true }, niveles: et(C.NIVELES), alcances: et(C.ALCANCES), formas: { hablada: tr("peregrinosruina.UI.Hablada"), escrita: tr("peregrinosruina.UI.Escrita") }, clasesEstado: C.CLASES_ESTADO,
      tipos: Object.entries(C.TIPOS_DANO).map(([k, label]) => ({ k, label, puesto: s.tipos?.[k] })), agilidades: { "-1": tr("peregrinosruina.UI.Desventaja"), 0: tr("peregrinosruina.UI.SinEfecto"), 1: tr("peregrinosruina.UI.Ventaja") }, rasgosSalva: { "": "Ninguna", ...C.RASGOS },
      mods: s.mods ? Object.entries(MODS).map(([k, label]) => ({ k, label, v: s.mods[k] })) : null, rasgos: i.type === "estado" ? Object.entries(C.RASGOS).map(([k, label]) => ({ k, label, v: s.ventaja[k], d: s.desventaja[k] })) : null,
      descripcionHTML: await enriquecer(i, s.descripcion)
    });
  }
}

registraDatos({ NUEVO });
