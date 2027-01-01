/** Reglas puras, sin Foundry: se prueban en tests/reglas.test.mjs. Entre paréntesis, la página del manual. */
import * as C from "./config.mjs";
import { t } from "./i18n.mjs";

/** El d100 va de 00 a 99 (27). */
export const d100 = r => r % 100;

/** Éxito con un resultado igual o menor; los dobles son crítico o pifia (26). */
export function lee(dado, objetivo, { criticosPifia = false, falla = false } = {}) {
  const doble = dado % 11 === 0;
  let exito = !falla && dado <= objetivo;
  if (doble && criticosPifia) exito = false;
  return { dado, objetivo, exito, critico: doble && exito, pifia: doble && !exito };
}
const calidad = r => (r.critico ? 3 : r.exito ? 2 : r.pifia ? 0 : 1);

/** Ventaja (1) o desventaja (-1): se tira dos veces y queda la mejor o la peor (27). */
export function elige(tiradas, sentido) {
  const orden = tiradas.map((r, i) => ({ r, i })).sort((a, b) => calidad(b.r) - calidad(a.r) || a.r.dado - b.r.dado);
  return (sentido < 0 ? orden.at(-1) : orden[0]).i;
}
/** Una ventaja y una desventaja se anulan. */
export const sentido = fuentes => Math.sign(Number(fuentes.some(f => f > 0)) - Number(fuentes.some(f => f < 0)));

/** Desesperación: hay que sacar igual o más que el Pesar en 1d20 (26). */
export const desespera = (dado, pesar) => dado < pesar;

/** Daño contra Protección de Armadura (29). */
export function impacto({ dano, pa = 0, ignora = 0 }) {
  const efectiva = Math.max(0, pa - ignora);
  return { efectiva, neto: Math.max(0, dano - efectiva) };
}

/** Resta daño a la Salud. Al llegar a 0 se recibe una Herida y se empieza la siguiente con la Salud llena. */
export function encaja({ salud, maxSalud, heridas }, neto) {
  if (salud - neto > 0) return { salud: salud - neto, heridas, herida: false };
  const quedan = Math.max(0, heridas - 1);
  return { salud: quedan ? maxSalud : 0, heridas: quedan, herida: true };
}

export const nivelDe = px => C.PROGRESO.findLastIndex(([min]) => px >= min) + 1;
export const pmEntre = (de, a) => C.PROGRESO.slice(de, a).reduce((s, [, pm]) => s + pm, 0);

export const alcanceDe = pasos => (pasos <= 5 ? "adyacente" : pasos <= 30 ? "piedra" : pasos <= 280 ? "arco" : "fuera");
export function enAlcance(pasos, [min, max]) {
  const orden = Object.keys(C.ALCANCES);
  const i = orden.indexOf(alcanceDe(pasos));
  return i >= orden.indexOf(min) && i <= orden.indexOf(max);
}

/** Tirada de muerte, 1d10 (30). */
export const muerte = d => (d === 1 ? "consciente" : d <= 6 ? "salvacion" : "estertores");
export const saldoMuerte = r => (r.critico ? { t: t("peregrinosruina.UI.RecuperasLaConscienciaEn1d10Minutos"), dados: "1d10", salud: "1" }
  : r.exito ? { t: t("peregrinosruina.UI.RecuperasLaConscienciaEn2d10Minutos"), dados: "2d10", salud: "1d5" }
    : r.pifia ? { t: t("peregrinosruina.UI.SangrientosEstertoresDeMuerte"), muere: true } : { t: t("peregrinosruina.UI.MorirasEn1d5AsaltosSiNo"), dados: "1d5" });

/** Requisito de una habilidad: basta un camino del árbol, salvo que no tenga (13). Arte y Artesanía suben sobre sí mismas. */
export function cumpleRequisito(nombre, tiene) {
  const h = C.habilidad(nombre);
  return !h?.requisitos.length || h.requisitos.some(r => tiene.includes(r));
}
export const siguienteNivel = n => ({ aprendiz: "oficial", oficial: "maestro" })[n] ?? null;

/** Nombre de la enfermedad, con el adjetivo concordado (35). */
export function nombreEnfermedad(a, b) {
  const [n, g] = C.ENFERMEDAD.nombre[a];
  let adj = C.ENFERMEDAD.apellido[b];
  if (g[0] === "f" && adj.endsWith("o")) adj = `${adj.slice(0, -1)}a`;
  if (g[1] === "p") adj += /[aeo]$/.test(adj) ? "s" : "es";
  return `${n} ${adj}`;
}

export const complicacion = (dado, medio) => { const c = C.COMPLICACIONES.find(x => dado <= x.max); return { texto: c[medio], tiempo: c.tiempo, percance: dado >= 5 }; };

export function encuentro(dado, lugar) {
  const i = C.ENCUENTROS.tabla[lugar].findIndex(max => max !== null && dado <= max);
  return C.ENCUENTROS.tipos[i];
}

/** Perfil del demonio básico por nivel, con mejoras acumulativas (64). */
export function demonio(nivel) {
  const d = { combate: 50, dados: 2, pa: 3, instinto: 55, heridas: 3, salud: 20, ee: 2 };
  for (const m of C.DEMONIO.slice(0, nivel)) {
    d.combate += m.c ?? 0; d.instinto += m.i ?? 0; d.pa += m.pa ?? 0; d.heridas += m.h ?? 0; d.ee += m.ee ?? 0; d.dados += m.d ?? 0;
  }
  return { ...d, poderes: Math.max(0, nivel - 2), cacofonia: nivel >= 2 };
}

/** Poderes adicionales de un ángel según el nivel del invocador (53). */
export const poderAngel = nivel => ({ heridas: Math.floor(nivel / 2), asaltos: Math.max(0, nivel - 1), acciones: Math.floor(nivel / 3), dados: Math.floor(nivel / 2) });

/* ---------------- Creación (3) ---------------- */

/** Reúne lo tirado y elegido en datos de actor. No tira nada. */
export function peregrino(e) {
  const clase = C.CLASES[e.clase], oficio = C.OFICIOS[e.oficio], tras = C.TRASFONDOS[e.trasfondo];
  const otro = {};
  const suma = (k, v) => { if (k) otro[k] = (otro[k] ?? 0) + v; };
  suma(oficio.atributo === "elegir" ? e.oficioAtributo : oficio.atributo, 5);
  suma(oficio.salvacion, 5);
  for (const [k, v] of Object.entries(tras.mods)) suma(k, v);
  const deClase = { ...clase.mods };
  if (clase.penaliza && e.penaliza) deClase[e.penaliza] = (deClase[e.penaliza] ?? 0) - clase.penaliza;
  const fila = (grupo, bases) => Object.fromEntries(Object.keys(grupo).map(k => [k, { base: bases[k], clase: deClase[k] ?? 0, otro: otro[k] ?? 0 }]));
  const alt = k => e[k] + (deClase[k] ?? 0) + (otro[k] ?? 0);
  const salud = e.salud + (otro.salud ?? 0);
  const pesar = 2 + (tras.pesar ?? 0);

  const habs = [];
  const mete = (nombre, nivel, foco = "") => {
    if (!nombre) return;
    const ya = habs.find(h => h.nombre === nombre && (h.foco || "") === (foco || ""));
    if (ya) { if (C.NIVELES[nivel].bono > C.NIVELES[ya.nivel].bono) ya.nivel = nivel; return; }
    habs.push({ nombre, nivel, foco });
  };
  for (const h of e.habilidades) mete(h.nombre, h.nivel, h.foco);
  const deOficio = oficio.habilidades.includes(e.oficioHabilidad) ? e.oficioHabilidad : oficio.habilidades[0];
  mete(deOficio, C.habilidad(deOficio).nivel, oficio.foco);
  if (tras.habilidad) mete(tras.habilidad, C.habilidad(tras.habilidad).nivel);
  if (tras.artesania) { const h = habs.find(x => x.nombre === "Artesanía"); if (h) { if (h.nivel === "aprendiz") h.nivel = "oficial"; } else mete(t("peregrinosruina.Datos._.Artesania"), "oficial"); }

  return {
    system: {
      clase: e.clase, oficio: oficio.nombre, santo: C.SANTOS[e.santo][0], edad: e.edad ?? "",
      trasfondo: { texto: tras.texto, beneficio: tras.beneficio, defecto: tras.defecto }, cambio: clase.porque[e.porque],
      atributos: fila(C.ATRIBUTOS, e.bases), salvaciones: fila(C.SALVACIONES, e.bases),
      resolucion: { value: alt("resolucion"), min: 0 }, fe: { value: alt("fe"), min: 0 },
      salud: { value: salud, base: salud }, heridas: { value: 2 + clase.heridas, max: 2 + clase.heridas },
      pesar: { value: pesar, min: pesar }, monedas: e.monedas + (tras.monedas ?? 0), creacion: false
    },
    habilidades: habs, vicio: e.vicio, kit: e.kit
  };
}

/** Qué habilidades hay que elegir con una clase y una opción de las «extra». */
export function huecos(clase, opcion = 0) {
  const c = C.CLASES[clase];
  return [...c.elige, ...(c.extra[opcion] ?? c.extra[0])].flatMap(([nivel, n, docta]) => Array.from({ length: n }, () => ({ nivel, docta: !!docta })));
}
