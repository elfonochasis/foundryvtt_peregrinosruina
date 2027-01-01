import * as C from "./config.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

const f = foundry.data.fields;
const n = (initial = 0, extra = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...extra });
const pos = (initial = 0, extra = {}) => n(initial, { min: 0, ...extra });
const s = (initial = "", extra = {}) => new f.StringField({ required: true, initial, ...extra });
const b = (initial = false) => new f.BooleanField({ required: true, initial });
const html = () => new f.HTMLField({ required: true, initial: "" });
const lista = () => new f.ArrayField(s());
const de = (obj, initial) => s(initial, { choices: () => (Array.isArray(obj) ? obj : Object.keys(obj)) });
const g = campos => new f.SchemaField(campos);
const porClave = (obj, campo) => g(Object.fromEntries(Object.keys(obj).map(k => [k, campo()])));

const TOPE = k => (k in C.ATRIBUTOS ? 90 : 80); // (47)

/* ---------------- Actores ---------------- */

export class PeregrinoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const rasgo = () => g({ base: n(20), clase: n(), otro: n(), perdido: pos() });
    return {
      clase: de(C.CLASES, "guerrero"), edad: s(), oficio: s(), santo: s(), cambio: s(),
      trasfondo: g({ texto: s(), beneficio: s(), defecto: s() }),
      atributos: porClave(C.ATRIBUTOS, rasgo), salvaciones: porClave(C.SALVACIONES, rasgo),
      resolucion: g({ value: pos(6), min: pos() }), fe: g({ value: pos(6), min: pos() }),
      salud: g({ value: pos(15), base: pos(15) }), heridas: g({ value: pos(2), max: pos(2) }),
      pesar: g({ value: pos(2), min: pos(2) }), fatiga: pos(0, { max: 7 }),
      nivel: n(1, { min: 1, max: 10 }), px: pos(), pm: pos(), mejoras: new f.ObjectField(),
      monedas: pos(), creacion: b(true), notas: html()
    };
  }

  prepareDerivedData() {
    const m = this.parent.modificadores;
    this.total = {};
    for (const grupo of ["atributos", "salvaciones"]) for (const [k, r] of Object.entries(this[grupo])) {
      // El tope de 90 y 80 es para el valor propio; las bendiciones se suman después.
      this.total[k] = Math.max(0, Math.min(TOPE(k), r.base + r.clase + r.otro) - r.perdido + m[k]);
    }
    for (const k of Object.keys(C.ALTERABLES)) this.total[k] = Math.max(this[k].min, this[k].value) + m[k];
    this.salud.max = Math.max(1, this.salud.base + m.salud);
    this.salud.value = Math.min(this.salud.value, this.salud.max);
    this.pesar.max = 20;
    const puestas = this.parent.items.filter(i => i.type === "armadura" && i.system.equipada);
    this.pa = { value: Math.max(0, puestas.reduce((t, i) => t + i.system.pa.value, 0) + m.pa) };
    this.sangrado = this.parent.items.reduce((t, i) => t + (i.type === "estado" ? i.system.sangrado : 0), 0);
    this.carga = Math.floor(this.total.fuerza / 10); // (23)
  }
}

export class CriaturaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      categoria: de(C.CATEGORIAS, "animal"),
      combate: pos(50), instinto: pos(50), pa: g({ value: pos(), max: pos() }),
      heridas: g({ value: pos(1), max: pos(1) }), salud: g({ value: pos(10), max: pos(10) }),
      ee: g({ value: pos(), max: pos() }), nivel: pos(0, { max: 7 }),
      invulnerable: b(), primero: b(), feVer: pos(),
      ataques: new f.ArrayField(g({ nombre: s(), formula: s(), tipo: de(C.TIPOS_DANO, "contundente"), arma: b(), nota: s() })),
      especiales: new f.ArrayField(g({ nombre: s(), texto: s(), salva: s(), dano: s() })),
      angel: g({ fe: pos(), dominio: s(), duracion: s() }),
      pagina: s(), notas: html()
    };
  }

  prepareDerivedData() {
    this.total = { combate: this.combate, instinto: this.instinto };
    this.sangrado = this.parent.items.reduce((t, i) => t + (i.type === "estado" ? i.system.sangrado : 0), 0);
  }
}

export class EmpleadoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      oficio: s(), paga: pos(), combate: pos(20), instinto: pos(25), lealtad: pos(20), heridas: g({ value: pos(1), max: pos(1) }),
      contratante: s(), motivacion: s(), notas: html()
    };
  }

  prepareDerivedData() {
    this.total = { combate: this.combate, instinto: this.instinto, lealtad: this.lealtad };
  }
}

/* ---------------- Objetos ---------------- */

const MODS = { ...C.RASGOS, pa: "Protección", salud: "Salud máxima" };
const efecto = () => ({ activo: b(true), mods: porClave(MODS, () => n()), bonoHabilidad: g({ nombre: s(), valor: n() }) });

const objeto = (campos = () => ({}), base = foundry.abstract.TypeDataModel) => class extends base {
  static defineSchema() { return { descripcion: html(), coste: s(), pagina: s(), ...campos() }; }
};

export const ITEMS = {
  clase: objeto(() => ({ clave: de(C.CLASES, "guerrero") })),
  habilidad: objeto(() => ({ nivel: de(C.NIVELES, "aprendiz"), foco: s(), docta: b(), segmentos: pos(0, { max: 4 }), aprendida: b(true), perdida: b() })),
  vicio: objeto(() => ({ reaccion: s(), tira: s() })),
  arma: objeto(() => ({
    dano: s("1d10"), lanzada: s(), tipos: g(Object.fromEntries(Object.keys(C.TIPOS_DANO).map(k => [k, b(k === "cortante")]))),
    alcance: g({ min: de(C.ALCANCES, "adyacente"), max: de(C.ALCANCES, "adyacente") }), manos: n(1, { min: 1, max: 2 }), cantidad: pos(1),
    habilidad: s(), ignora: pos(), merma: pos(), bono: n(), agilidad: n(0, { min: -1, max: 1 }),
    explota: b(), rompeMax: b(), rompe50: b(), prepara: b(), martillo: b(), salva: s(), especial: s(),
    equipada: b(true), sagrada: b(), oleo: b()
  })),
  armadura: objeto(() => ({ pa: g({ value: pos(1), max: pos(1) }), escudo: b(), equipada: b(true), penaliza: s() })),
  equipo: objeto(() => ({ categoria: s("Equipo"), cantidad: pos(1), efecto: s(), uso: s() })),
  tatuaje: objeto(() => ({ ...efecto(), efecto: s(), apariencia: s(), sesiones: pos(1), diario: b(), usado: b(), ventaja: b() })),
  plegaria: objeto(() => ({ ...efecto(), forma: de({ escrita: 1, hablada: 1 }, "hablada"), clave: s(), efecto: s(), longitud: s(), duracion: s() })),
  reliquia: objeto(() => ({ ...efecto(), santo: s(), poder: s(), resonancia: pos(1), cura: s() })),
  santuario: objeto(() => ({ ...efecto(), santo: s(), ritual: s(), bono: pos(0, { max: 10 }), poder: s() })),
  protesis: objeto(() => ({ calidad: s(tr("peregrinosruina.UI.Basica")), dano: s(), tipo: s(), efecto: s() })),
  poder: objeto(() => ({ efecto: s(), salva: s(), dano: s() })),
  estado: objeto(() => ({
    ...efecto(), clase: de(C.CLASES_ESTADO, "otro"), gravedad: s(), duracion: s(), asaltos: pos(), sangrado: pos(),
    ventaja: porClave(C.RASGOS, () => b()), desventaja: porClave(C.RASGOS, () => b()), falla: lista(), clave: s()
  }))
};
export { MODS };

registraDatos({ MODS });
