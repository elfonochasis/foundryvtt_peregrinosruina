import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { MODS } from "./datos.mjs";
import { nota, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";

const { ID, icono } = C;
const ARTE = { peregrino: "act-peregrino", criatura: "act-criatura", empleado: "act-empleado" };

export class PRActor extends Actor {
  static getDefaultArtwork(d) {
    const img = icono(ARTE[d.type] ?? "act-peregrino");
    return { img, texture: { src: img } };
  }

  async _preCreate(datos, opciones, usuario) {
    if ((await super._preCreate(datos, opciones, usuario)) === false) return false;
    const pj = this.type !== "criatura";
    if (!datos.prototypeToken) this.updateSource({ prototypeToken: { actorLink: pj, disposition: pj ? 1 : -1, displayBars: pj ? 40 : 20, displayName: 30, sight: { enabled: pj } } });
  }

  get esPeregrino() { return this.type === "peregrino"; }
  get esDemoniaco() { return this.type === "criatura" && (this.system.invulnerable || ["demonio", "infernal", "jinete"].includes(this.system.categoria)); }

  /** Suma de lo que dan estados, reliquias, santuarios, tatuajes y plegarias activos. */
  get modificadores() {
    const m = Object.fromEntries(Object.keys(MODS).map(k => [k, 0]));
    for (const i of this.items) if (i.system?.mods && i.system.activo) for (const k in m) m[k] += i.system.mods[k];
    return m;
  }

  getRollData() { return { ...super.getRollData?.(), ...(this.system.total ?? {}), nivel: this.system.nivel }; }

  get estados() { return this.itemTypes.estado; }
  estado(clave) { return this.estados.find(e => e.system.clave === clave && e.system.activo); }
  santuario(bono) { return this.itemTypes.santuario?.some(i => i.system.activo && i.system.bono === bono); }
  escrita(clave) { return this.itemTypes.plegaria?.find(i => i.system.forma === "escrita" && i.system.activo && i.system.clave === clave); }

  /** Todo lo que da ventaja o desventaja a un rasgo: [{signo, motivo, puesto}]. `puesto` false son opcionales que se marcan en el diálogo. */
  fuentes(clave, { natacion = false } = {}) {
    const lista = [];
    const mete = (signo, motivo, puesto = true) => lista.push({ signo, motivo, puesto });
    if (this.esPeregrino) {
      const f = this.system.fatiga;
      if (f >= 7) mete(-1, "Exhausto");
      else if (C.FATIGA.slice(0, f).some(g => g.includes(clave))) mete(-1, tr("peregrinosruina.UI.FatigaF", { f }));
    }
    for (const [id, e] of Object.entries(C.ESTADOS)) if (this.statuses?.has(id)) {
      if (e.d?.includes(clave)) mete(-1, e.label);
      if (e.v?.includes(clave)) mete(1, e.label);
    }
    for (const i of this.estados) if (i.system.activo) {
      if (i.system.desventaja[clave]) mete(-1, i.name);
      if (i.system.ventaja[clave]) mete(1, i.name);
    }
    if (this.esPeregrino) {
      if (clave === "agilidad" && game.combat?.combatants.some(c => c.actorId === this.id)) for (const a of this.itemTypes.arma) if (a.system.equipada && a.system.agilidad) mete(a.system.agilidad, tr("peregrinosruina.UI.NameEnCombate", { name: a.name }));
      if (natacion && this.itemTypes.armadura.some(a => a.system.equipada && a.system.pa.max > 1)) mete(-1, tr("peregrinosruina.UI.ArmaduraORopaPesada"));
      if (clave === "cuerpo" && this.escrita("salud")) mete(1, tr("peregrinosruina.UI.PlegariaSaludEnfermedad"), false);
      for (const t of this.itemTypes.tatuaje) if (t.system.ventaja && t.system.activo && !t.system.usado) lista.push({ signo: 1, motivo: t.name, puesto: false, tatuaje: t.id });
    }
    return lista;
  }

  bonoHabilidad(h) {
    if (!h || h.system.perdida) return 0;
    const texto = `${h.name} ${h.system.foco}`.toLowerCase();
    const extra = this.items.filter(i => i.system?.bonoHabilidad?.valor && i.system.activo && i.system.bonoHabilidad.nombre && texto.includes(i.system.bonoHabilidad.nombre.toLowerCase()));
    return C.NIVELES[h.system.nivel].bono + extra.reduce((t, i) => t + i.system.bonoHabilidad.valor, 0);
  }

  /* ---------------- Recursos ---------------- */

  /** El Pesar que baja se convierte en PX (45, 47). */
  async cambiarPesar(delta, { experiencia = true } = {}) {
    if (!this.esPeregrino || !delta) return 0;
    const { value, min } = this.system.pesar;
    const nuevo = Math.max(min, value + delta);
    const cambio = nuevo - value;
    if (!cambio) return 0;
    await this.update({ "system.pesar.value": nuevo, ...(cambio < 0 && experiencia ? { "system.px": this.system.px - cambio } : {}) });
    return cambio;
  }

  async cambiarAlterable(k, delta) {
    const r = this.system[k];
    const nuevo = Math.max(r.min, r.value + delta);
    if (nuevo !== r.value) await this.update({ [`system.${k}.value`]: nuevo });
    return nuevo - r.value;
  }

  async curar(cantidad) {
    const { value, max } = this.system.salud;
    const nuevo = Math.min(max, value + cantidad);
    await this.update({ "system.salud.value": nuevo });
    return nuevo - value;
  }

  async cambiarFatiga(delta) {
    if (this.esPeregrino) return this.update({ "system.fatiga": Math.min(7, Math.max(0, this.system.fatiga + delta)) });
  }

  /** Puntos perdidos de un atributo o salvación. Con uno a 0, coma; con dos, muerte (32, 35). */
  async perder(clave, cantidad) {
    if (!this.esPeregrino || !cantidad) return;
    if (clave in C.ALTERABLES) return this.cambiarAlterable(clave, -cantidad);
    const grupo = clave in C.ATRIBUTOS ? "atributos" : "salvaciones";
    const r = this.system[grupo][clave];
    await this.update({ [`system.${grupo}.${clave}.perdido`]: r.perdido + cantidad });
    const aCero = Object.keys(C.FIJAS).filter(k => this.system.total[k] === 0).length;
    if (aCero >= 2) await this.toggleStatusEffect("dead", { active: true, overlay: true });
    else if (aCero === 1) await this.toggleStatusEffect("comatoso", { active: true });
  }

  /** Añade un estado. `d` y `v` son listas de rasgos. */
  async ponerEstado({ nombre, clase = "otro", texto = "", d = [], v = [], img, ...resto }) {
    const system = Object.fromEntries(Object.entries(resto).filter(([, x]) => x !== undefined));
    const marca = l => Object.fromEntries(Object.keys(C.RASGOS).map(k => [k, l.includes(k)]));
    const [item] = await this.createEmbeddedDocuments("Item", [{
      name: nombre, type: "estado", img: img ?? icono(`estado-${clase}`),
      system: { clase, descripcion: texto ? `<p>${texto}</p>` : "", desventaja: marca(d), ventaja: marca(v), ...system }
    }]);
    return item;
  }

  /* ---------------- Daño y Heridas (29-31) ---------------- */

  /**
   * dano: {total, tipo, ignora, merma, sagrada, critico, directo}. `directo` no pasa por la armadura.
   * Devuelve lo ocurrido y lo cuenta en el chat.
   */
  async recibirDano(dano, { astillar = false, origen = "", responde = null } = {}) {
    const antes = { salud: this.system.salud?.value, heridas: this.system.heridas.value, pa: this.system.pa?.value, estado: null };
    const res = { origen, total: dano.total, tipo: C.TIPOS_DANO[dano.tipo], notas: [] };
    const deshacer = {};
    if (this.system.invulnerable && !dano.sagrada) {
      res.notas.push(tr("peregrinosruina.UI.LasArmasComunesNoLoHieren"));
      return this.#cuentaDano(res, { responde });
    }
    if (this.type === "empleado") { // Un impacto, una Herida (56).
      deshacer["system.heridas.value"] = antes.heridas;
      await this.update({ "system.heridas.value": Math.max(0, antes.heridas - 1) });
      res.herida = true; res.heridas = this.system.heridas;
      if (!this.system.heridas.value) await this.toggleStatusEffect("dead", { active: true, overlay: true });
      return this.#cuentaDano(res, { deshacer, responde });
    }
    let neto = dano.total;
    if (!dano.directo) {
      const escudo = astillar ? this.itemTypes.armadura.find(i => i.system.escudo && i.system.equipada && i.system.pa.value) : null;
      if (escudo) {
        await escudo.update({ "system.pa.value": 0, "system.equipada": false });
        neto = 0; res.notas.push(tr("peregrinosruina.UI.NameAbsorbeElGolpeYQueda", { name: escudo.name }));
      } else {
        const i = R.impacto({ dano: dano.total, pa: antes.pa, ignora: dano.ignora });
        neto = i.neto; res.pa = i.efectiva;
        const perdida = 1 + (dano.merma ?? 0);
        if (this.esPeregrino) {
          // Pierde puntos la mejor protección que no sea el escudo (23).
          const pieza = this.itemTypes.armadura.filter(x => x.system.equipada && !x.system.escudo && x.system.pa.value).sort((x, y) => y.system.pa.value - x.system.pa.value)[0];
          if (pieza) { await pieza.update({ "system.pa.value": Math.max(0, pieza.system.pa.value - perdida) }); res.notas.push(`${pieza.name}: PA ${pieza.system.pa.value}.`); }
        } else if (antes.pa) {
          deshacer["system.pa.value"] = antes.pa;
          await this.update({ "system.pa.value": Math.max(0, antes.pa - perdida) });
        }
      }
    }
    res.neto = neto;
    const e = R.encaja({ salud: antes.salud, maxSalud: this.system.salud.max, heridas: antes.heridas }, neto);
    if (neto > 0) {
      Object.assign(deshacer, { "system.salud.value": antes.salud, "system.heridas.value": antes.heridas });
      await this.update({ "system.salud.value": e.salud, "system.heridas.value": e.heridas });
    }
    res.herida = neto > 0 && e.herida;
    res.salud = this.system.salud; res.heridas = this.system.heridas;
    await this.#cuentaDano(res, { deshacer, responde });
    if (dano.critico && neto > 0) await this.heridaDeTabla(dano.tipo, { resultado: dano.critico, critico: true });
    if (res.herida) {
      if (this.esPeregrino) await this.heridaDeTabla(dano.tipo, { agotadas: !e.heridas });
      else if (!e.heridas) await this.toggleStatusEffect("dead", { active: true, overlay: true });
    }
    return res;
  }

  #cuentaDano(res, { deshacer = {}, responde } = {}) {
    const botones = Object.keys(deshacer).length && !this.esPeregrino ? [{ accion: "deshacer", icono: "fa-rotate-left", texto: tr("peregrinosruina.UI.Deshacer"), para: "gm" }] : [];
    return nota(this, "dano", { ...res, nombre: this.name, botones }, { deshacer: { uuid: this.uuid, cambios: Object.entries(deshacer) }, responde });
  }

  /** Tira (o recibe) un resultado de la tabla de Heridas y aplica lo que se puede automatizar. */
  async heridaDeTabla(tipo, { resultado = null, critico = false, agotadas = false, modificador = 0 } = {}) {
    let d = resultado, roll = null;
    if (!d) {
      if (this.santuario(10)) modificador -= 1;
      roll = await tira("1d10");
      d = Math.min(10, Math.max(1, roll.total + modificador));
    }
    const h = C.HERIDAS[tipo][d - 1];
    const gravedad = C.GRAVEDAD[d - 1];
    const extra = [];
    if (h.s || h.d || d > 1) await this.ponerEstado({ nombre: h.t.split(":")[0].replace(/\.$/, ""), clase: "herida", texto: h.t, d: h.d, sangrado: h.s ?? 0, gravedad, duracion: d > 1 ? tr("peregrinosruina.UI.UnasDSemanasDeRecuperacion", { d }) : "" });
    if (h.p) { await this.cambiarPesar(h.p); extra.push(tr("peregrinosruina.UI.PDePesar", { p: h.p })); }
    if (h.e && (h.e !== "dead" || !this.esPeregrino || d === 10)) await this.toggleStatusEffect(h.e, { active: true });
    if (h.f && this.esPeregrino) await this.toggleStatusEffect("llamas", { active: true });
    const botones = [];
    if (h.f) botones.push({ accion: "dano", icono: "fa-fire", texto: tr("peregrinosruina.UI.TirarF", { f: h.f }), formula: h.f, tipo: "fuego", para: "dueno" });
    if (this.esPeregrino && h.e !== "dead" && (d >= 8 || agotadas)) botones.push({ accion: "muerte", icono: "fa-skull", texto: d >= 8 && d < 10 ? tr("peregrinosruina.UI.TiradaDeMuerteEn1d10Minutos") : tr("peregrinosruina.UI.TiradaDeMuerte"), para: "dueno" });
    return nota(this, "herida", { nombre: this.name, d, texto: h.t, gravedad, tipo: C.TIPOS_DANO[tipo], critico, agotadas, extra, botones }, { actor: this.uuid }, { rolls: roll ? [roll] : [] });
  }

  /** Repite el daño de sangrado y fuego de un asalto (34). */
  async dolerse({ combate = true } = {}) {
    const s = this.system.sangrado ?? 0;
    if (s) {
      const roll = combate ? null : await tira("1d5");
      await this.recibirDano({ total: roll?.total ?? s, tipo: "cortante", directo: true, sagrada: true }, { origen: `Sangrado (${s})` });
    }
    if (this.statuses.has("llamas")) {
      const roll = await tira("1d10");
      await this.recibirDano({ total: roll.total, tipo: "fuego", directo: true, sagrada: true }, { origen: tr("peregrinosruina.UI.EnLlamas") });
    }
  }

  /** Descuenta un asalto a los estados que duran asaltos. */
  async pasarAsalto() {
    const cambios = [], fuera = [];
    for (const e of this.estados) if (e.system.asaltos) (e.system.asaltos === 1 ? fuera.push(e.id) : cambios.push({ _id: e.id, "system.asaltos": e.system.asaltos - 1 }));
    if (cambios.length) await this.updateEmbeddedDocuments("Item", cambios);
    if (fuera.length) await this.deleteEmbeddedDocuments("Item", fuera);
  }
}

export class PRItem extends Item {
  static getDefaultArtwork(d) { return { img: icono(`tipo-${d.type}`) }; }
  getRollData() { return this.actor?.getRollData() ?? {}; }
  get bono() { return this.type === "habilidad" ? (this.actor?.bonoHabilidad(this) ?? C.NIVELES[this.system.nivel].bono) : 0; }
}
