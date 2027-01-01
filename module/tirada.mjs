/** Tiradas de atributo, salvación y combate, y los botones de las tarjetas. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { modoActual, opcionesDeModo } from "./modos.mjs";
import { aviso, miPersonaje, nota, objetivo, pintar, pregunta, tira } from "./tarjetas.mjs";
import { t as tr } from "./i18n.mjs";

const { ID } = C;
export const etiqueta = clave => ({ ...C.RASGOS, instinto: "Instinto", lealtad: "Lealtad" })[clave] ?? clave;
const RESULTADO = r => (r.critico ? ["critico", tr("peregrinosruina.UI.Critico")] : r.exito ? ["exito", tr("peregrinosruina.UI.Exito")] : r.pifia ? ["pifia", "Pifia"] : ["fallo", "Fallo"]);

/** Distancia en pasos entre dos fichas, o null si no se puede medir. */
export function medir(a, b) {
  if (!a?.center || !b?.center || !canvas.grid?.measurePath) return null;
  return Math.round(canvas.grid.measurePath([a.center, b.center]).distance);
}

/** Habilidad que se propone para un arma. */
function habilidadDeArma(actor, arma) {
  if (!actor.esPeregrino || !arma) return null;
  const distancia = arma.system.alcance.min !== "adyacente";
  const orden = distancia ? [tr("peregrinosruina.Datos._.Punteria"), ...(arma.system.habilidad ? [arma.system.habilidad] : [])] : [tr("peregrinosruina.Datos._.EntrenamientoMilitar"), tr("peregrinosruina.Datos._.EntrenamientoConArmas")];
  return orden.map(n => actor.itemTypes.habilidad.find(h => h.name === n && h.system.aprendida)).find(Boolean) ?? null;
}

/**
 * Tirada de 1d100 contra un rasgo.
 * o: {habilidad, ataque, rapido, titulo, fuentes, extra, tras, natacion, modo}. `tras(resultado)` añade líneas y botones a la tarjeta.
 */
export async function tirar(actor, clave, o = {}) {
  if (!actor?.isOwner) return ui.notifications.warn(tr("peregrinosruina.UI.NoControlasAEstePersonaje"));
  const base = actor.system.total?.[clave];
  if (base === undefined) return ui.notifications.warn(tr("peregrinosruina.UI.NameNoTieneClave", { name: actor.name, clave: etiqueta(clave) }));
  const atk = o.ataque;
  const fuentes = [...actor.fuentes(clave, o), ...(o.fuentes ?? [])];
  if (atk?.distancia && actor.getFlag(ID, "apuntando")) fuentes.push({ signo: 1, motivo: tr("peregrinosruina.UI.ApuntasteElAsaltoAnterior"), puesto: true });
  const blanco = atk ? objetivo() : null;
  const pasos = blanco ? medir(actor.getActiveTokens?.()[0], blanco.token) : null;
  // «Aproximación diferida»: el demonio que ve el tatuaje ataca con (D) (24).
  if (blanco && actor.esDemoniaco && blanco.actor.itemTypes.tatuaje?.some(t => t.system.activo && /aproximaci/i.test(t.name))) fuentes.push({ signo: -1, motivo: tr("peregrinosruina.UI.TatuajeAproximacionDiferida"), puesto: true });
  const habs = clave in C.ATRIBUTOS && actor.esPeregrino ? actor.itemTypes.habilidad.filter(h => h.system.aprendida && !h.system.perdida) : [];
  const propuesta = o.habilidad ?? habilidadDeArma(actor, atk?.arma);

  let v = { habilidad: propuesta?.id ?? "", mod: o.extra ?? 0, suelta: 0, modo: o.modo ?? modoActual(), puestas: fuentes.map((f, i) => (f.puesto ? i : -1)).filter(i => i >= 0), tipo: atk?.tipos?.[0], consagrada: !!atk?.sagrada, carga: false, lanzada: pasos !== null && pasos > 5 };
  if (!o.rapido) {
    const r = await pregunta({
      titulo: o.titulo ?? `${etiqueta(clave)} · ${actor.name}`, ok: "Tirar", icono: "fa-solid fa-dice-d20",
      contenido: await pintar("dialogo-tirada", {
        clave: etiqueta(clave), base, habs: habs.map(h => ({ id: h.id, nombre: h.name + (h.system.foco ? ` (${h.system.foco})` : ""), bono: h.bono, puesta: h.id === v.habilidad })),
        fuentes: fuentes.map((f, i) => ({ ...f, i, v: f.signo > 0 })), mod: v.mod, modos: opcionesDeModo(), modo: v.modo, atk, consagrada: v.consagrada,
        tipos: atk?.tipos?.length > 1 ? Object.fromEntries(atk.tipos.map(t => [t, C.TIPOS_DANO[t]])) : null, tipo: v.tipo, lanzada: v.lanzada,
        blanco: blanco?.nombre, distancia: pasos === null ? null : `${C.ALCANCES[R.alcanceDe(pasos)][0].toLowerCase()} (${pasos} pasos)`,
        lejos: pasos !== null && atk?.alcance && !R.enAlcance(pasos, atk.alcance), armas: atk?.elegir ? C.ARMAS.map(a => a.n) : null
      }),
      render: (ev, dialogo) => vistaPrevia(dialogo.element ?? dialogo, base)
    });
    if (!r) return null;
    v = { ...v, habilidad: r.habilidad ?? "", mod: Number(r.mod) || 0, suelta: Number(r.suelta) || 0, modo: r.modo ?? v.modo, puestas: [].concat(r.fuente ?? []).map(Number), tipo: r.tipo ?? v.tipo, consagrada: atk ? !!r.consagrada : false, carga: !!r.carga, lanzada: !!r.lanzada, arma: r.arma };
  }
  const hab = actor.items.get?.(v.habilidad) ?? null;
  const bono = hab ? actor.bonoHabilidad(hab) : 0;
  const puestas = v.puestas.map(i => fuentes[i]).filter(Boolean);
  const s = R.sentido([...puestas.map(f => f.signo), v.suelta]);
  const falla = actor.estados.some(e => e.system.activo && e.system.falla.includes(clave));
  const roll = await tira(s ? "2d100" : "1d100");
  const reglas = { falla, criticosPifia: !!actor.estado("desesperado") };
  const lecturas = roll.dice[0].results.map(x => R.lee(R.d100(x.result), base + bono + v.mod, reglas));
  const i = s ? R.elige(lecturas, s) : 0;
  const res = { ...lecturas[i], clave, hab, sentido: s, actor };
  for (const f of puestas) if (f.tatuaje) await actor.items.get(f.tatuaje)?.update({ "system.usado": true });
  if (atk?.distancia && actor.getFlag(ID, "apuntando")) await actor.unsetFlag(ID, "apuntando");

  const rolls = [roll], lineas = [], botones = [];
  const flags = { tirada: { clave, exito: res.exito, critico: res.critico, pifia: res.pifia, objetivo: res.objetivo } };
  if (atk) await resolverAtaque(actor, atk, res, v, blanco, { rolls, lineas, botones, flags });

  if (actor.esPeregrino && !res.exito) {
    if (actor.estado("evitaPesar") && !o.sinEvitar) botones.push({ accion: "evitarPesar", icono: "fa-dove", texto: tr("peregrinosruina.UI.SalvacionDeFeParaEvitarEl"), para: "dueno", una: true });
    else { const n = await actor.cambiarPesar(1); if (n) lineas.push(tr("peregrinosruina.UI.N1DePesarValue", { value: actor.system.pesar.value })); }
    if (res.pifia) botones.push({ accion: "desesperacion", icono: "fa-cloud-showers-heavy", texto: tr("peregrinosruina.UI.TiradaDeDesesperacion"), exorcismo: !!o.exorcismo, para: "dueno", una: true });
  }
  if (hab && res.pifia && actor.itemTypes.vicio.some(x => x.name === "Soberbia")) botones.push({ accion: "vicio", icono: "fa-chess-king", texto: tr("peregrinosruina.UI.SoberbiaSalvacionDeResolucion"), vicio: "Soberbia", para: "dueno", una: true });
  if (hab && res.critico) botones.push({ accion: "vicio", icono: "fa-eye", texto: tr("peregrinosruina.UI.EnvidiaSalvacionDeResolucion"), vicio: tr("peregrinosruina.UI.Envidia"), para: "envidia" });
  const mas = await o.tras?.(res);
  if (mas) { lineas.push(...(mas.lineas ?? [])); botones.push(...(mas.botones ?? [])); rolls.push(...(mas.rolls ?? [])); Object.assign(flags, mas.flags); }

  const [cl, texto] = RESULTADO(res);
  const descartado = s ? lecturas[1 - i].dado : null;
  await nota(actor, "tirada", {
    titulo: o.titulo ?? (hab ? hab.name + (hab.system.foco ? ` (${hab.system.foco})` : "") : etiqueta(clave)), subtitulo: atk || hab || o.titulo ? etiqueta(clave) : (clave in C.ATRIBUTOS ? tr("peregrinosruina.UI.Atributo") : tr("peregrinosruina.UI.Salvacion")),
    dado: String(res.dado).padStart(2, "0"), objetivo: res.objetivo, descartado: descartado === null ? null : String(descartado).padStart(2, "0"),
    clase: cl, resultado: texto, ventaja: s > 0, desventaja: s < 0, motivos: puestas.map(f => f.motivo), bono, mod: v.mod, falla,
    ataque: flags.ataque ? { ...flags.ataque, tipo: C.TIPOS_DANO[flags.ataque.tipo] } : null, blanco: blanco?.nombre, lineas, botones
  }, flags, { rolls, modo: v.modo });
  return res;
}

function vistaPrevia(html, base) {
  const form = html.querySelector?.("form") ?? html;
  const salida = form.querySelector?.("[data-previa]");
  if (!salida) return;
  const calcula = () => {
    const d = new FormData(form);
    const bono = Number(form.querySelector("[name=habilidad] option:checked")?.dataset.bono) || 0;
    const signos = [...form.querySelectorAll("[name=fuente]:checked")].map(x => Number(x.dataset.signo));
    const s = R.sentido([...signos, Number(d.get("suelta")) || 0]);
    salida.textContent = `${Math.max(0, base + bono + (Number(d.get("mod")) || 0))} o menos${s ? (s > 0 ? tr("peregrinosruina.UI.ConVentaja2") : tr("peregrinosruina.UI.ConDesventaja3")) : ""}`;
  };
  form.addEventListener("input", calcula);
  form.addEventListener("change", calcula);
  calcula();
}

/* ---------------- Ataques (29) ---------------- */

const lados = f => [...f.matchAll(/(\d+)d(\d+)/g)].reduce((t, m) => t + m[1] * m[2], 0);

/** Convierte un arma del inventario en los datos de un ataque. */
export function ataqueDeArma(actor, arma) {
  const s = arma.system;
  return {
    arma, nombre: arma.name, formula: s.dano, lanzada: s.lanzada, tipos: Object.keys(s.tipos).filter(k => s.tipos[k]), alcance: [s.alcance.min, s.alcance.max],
    distancia: s.alcance.min !== "adyacente", ignora: s.ignora, merma: s.merma, bono: s.bono, explota: s.explota, rompeMax: s.rompeMax, rompe50: s.rompe50, prepara: s.prepara, martillo: s.martillo, salva: s.salva,
    sagrada: s.sagrada || s.oleo || !!actor.escrita?.("poder") || !!actor.escrita?.("sagrado") || !!reliquiaDeDano(actor), oleo: s.oleo, especial: s.especial
  };
}
const reliquiaDeDano = actor => actor.itemTypes.reliquia?.find(r => r.system.activo && /da[ñn]o a los demonios/i.test(r.system.poder));

export function ataqueDeCriatura(actor, a) {
  return { nombre: a.nombre, formula: a.formula, tipos: [a.tipo], elegir: a.arma, especial: a.nota, ignora: 0, merma: 0, bono: 0 };
}

export function atacar(actor, arma, o = {}) {
  if (arma.system.cantidad < 1) return ui.notifications.warn(tr("peregrinosruina.UI.NoTeQuedanUnidadesDeName", { name: arma.name }));
  return tirar(actor, "combate", { titulo: arma.name, ataque: ataqueDeArma(actor, arma), ...o });
}

async function resolverAtaque(actor, atk, res, v, blanco, { rolls, lineas, botones, flags }) {
  let a = atk;
  if (atk.elegir) { // «Daño como su arma»: se elige una de la tabla.
    const w = C.ARMAS.find(x => x.n === (v.arma || "Espada (cortante)"));
    a = { ...atk, nombre: w.n, formula: [w.d, atk.formula].filter(Boolean).join(" + "), ignora: w.ign ?? 0, merma: w.merma ?? 0, bono: w.bono ?? 0, explota: w.explota, martillo: w.martillo, salva: w.salva };
    v.tipo = w.t[0];
    lineas.push(tr("peregrinosruina.UI.ArmaN", { n: w.n }));
  }
  if (!res.exito) return;
  let formula = v.lanzada && a.lanzada ? a.lanzada : a.formula;
  if (!formula) return;
  if (a.explota) formula = formula.replace(/(\d*)d5/, "$1d5x5");
  const demonio = blanco?.actor.esDemoniaco;
  const consagrada = v.consagrada;
  const partes = [formula, a.bono || null, v.carga ? "1d5" : null];
  if (demonio && consagrada) {
    if (a.oleo) { partes.push("1d5"); lineas.push(tr("peregrinosruina.UI.OleoMatademonios1d5")); }
    if (actor.escrita?.("poder")) { partes.push("1d5"); lineas.push(tr("peregrinosruina.UI.PlegariaPoder1d5")); }
    const rel = reliquiaDeDano(actor);
    if (rel) { partes.push("1d5"); lineas.push(`${rel.name}: +1d5.`); }
  }
  const dano = await tira(partes.filter(Boolean).join(" + "));
  rolls.push(dano);
  const tipo = v.tipo ?? "cortante";
  const pa = a.martillo ? (tipo === "perforante" ? { ignora: 2, merma: 0 } : { ignora: 0, merma: 1 }) : { ignora: a.ignora ?? 0, merma: a.merma ?? 0 };
  let critico = null;
  if (res.critico) { const c = await tira("1d5"); rolls.push(c); critico = c.total; } // (30)
  flags.ataque = { nombre: a.nombre, total: dano.total, formula: dano.formula, tipo, ...pa, sagrada: consagrada, critico, objetivo: blanco?.uuid ?? null };
  if (a.salva && blanco) botones.push({ accion: "salvar", icono: "fa-person-falling", texto: `${blanco.nombre}: ${etiqueta(a.salva)} o cae`, clave: a.salva, cae: true, objetivo: blanco.uuid, para: "objetivo", una: true });
  // Armas que se rompen
  const primero = dano.dice[0];
  if ((a.rompeMax && primero?.results.every(r => r.result === primero.faces)) || (a.rompe50 && (await tira("1d100")).total <= 50)) {
    lineas.push(tr("peregrinosruina.UI.NombreSeRompe", { nombre: a.nombre }));
    if (a.arma) await a.arma.update({ "system.cantidad": a.arma.system.cantidad - 1, ...(a.arma.system.cantidad <= 1 ? { "system.equipada": false } : {}) });
  }
  // Cada uso de una plegaria escrita puede consumirla (49).
  if (demonio && consagrada) for (const clave of ["poder", "sagrado"]) {
    const p = actor.escrita?.(clave);
    if (!p || (clave === "sagrado" && (a.oleo || actor.escrita("poder")))) continue;
    if (R.d100((await tira("1d100")).total) === 99) { lineas.push(tr("peregrinosruina.UI.LaPlegariaNameSeConsumeEn", { name: p.name })); await p.delete(); }
  }
  if (blanco) {
    if (blanco.actor.esPeregrino) {
      botones.push({ accion: "aplicar", icono: "fa-shield-halved", texto: tr("peregrinosruina.UI.EncajarTotal", { total: dano.total }), para: "objetivo", una: true });
      if (blanco.actor.itemTypes.armadura.some(i => i.system.escudo && i.system.equipada && i.system.pa.value)) botones.push({ accion: "aplicar", icono: "fa-burst", texto: tr("peregrinosruina.UI.AstillarElEscudo"), astillar: true, para: "objetivo", una: true });
    } else botones.push({ accion: "aplicar", icono: "fa-droplet", texto: tr("peregrinosruina.UI.AplicarANombre", { nombre: blanco.nombre }), para: "objetivo", una: true });
  } else botones.push({ accion: "aplicar", icono: "fa-crosshairs", texto: tr("peregrinosruina.UI.AplicarALaFichaMarcada"), para: "gm" });
}

/* ---------------- Desesperación (26, 28) ---------------- */

export async function desesperacion(actor, { exorcismo = false } = {}) {
  const s = actor.estado("atribulado") ? -1 : 0;
  const pesar = actor.system.pesar.value;
  const resta = !!actor.escrita("firme") || actor.santuario(8);
  const roll = await tira(s ? "2d20" : "1d20");
  const dados = roll.dice[0].results.map(r => r.result);
  const d = Math.min(...dados);
  const cae = R.desespera(d, pesar);
  if (!cae) return aviso(actor, tr("peregrinosruina.UI.AguantaLaDesesperacion"), tr("peregrinosruina.UI.SacaDContraUnPesarDe", { d, pesar }), { rolls: [roll], pag: 26 });
  const n = exorcismo ? 20 : Math.max(1, d - (resta ? 1 : 0));
  return efectoDesesperacion(actor, n, { rolls: [roll], tirada: d, pesar });
}

export async function efectoDesesperacion(actor, n, { rolls = [], tirada = null, pesar = null } = {}) {
  const e = C.DESESPERACION[n - 1];
  const lineas = [], botones = [];
  const da = async f => { const r = await tira(f); rolls.push(r); return r.total; };
  if (tirada !== null) lineas.push(tr("peregrinosruina.UI.SacaTiradaContraUnPesarDe", { tirada, pesar }));
  if (e.min) await actor.update({ "system.pesar.min": actor.system.pesar.min + e.min, "system.pesar.value": Math.max(actor.system.pesar.value, actor.system.pesar.min + e.min) });
  if (e.sube) { const x = await da(e.sube); await actor.cambiarPesar(x); if (e.fe) await actor.cambiarAlterable("fe", x); lineas.push(tr("peregrinosruina.UI.XDePesarP", { x, p: e.fe ? tr("peregrinosruina.UI.YDeFe") : "" })); }
  // Bajar por la tabla no es una actividad de descanso, así que no da PX.
  if (e.baja) { const x = await da(e.baja); await actor.cambiarPesar(-x, { experiencia: false }); lineas.push(tr("peregrinosruina.UI.XDePesar", { x })); }
  if (e.fatiga) await actor.update({ "system.fatiga": 7 });
  if (e.heridas) { const max = Math.max(1, actor.system.heridas.max + e.heridas); await actor.update({ "system.heridas.max": max, "system.heridas.value": Math.min(max, actor.system.heridas.value) }); }
  if (e.e) await actor.toggleStatusEffect(e.e, { active: true });
  let dura = e.dura ?? (e.q ? tr("peregrinosruina.UI.HastaCurarseEstandoConvaleciente") : "");
  const m = /^(\d+d\d+) (.+)$/.exec(dura);
  if (m) dura = `${await da(m[1])} ${m[2]}`;
  if (e.dura || e.q) await actor.ponerEstado({ nombre: e.n, clase: "desesperacion", texto: e.t, d: e.d, v: e.v, duracion: dura, clave: { 6: "crisis", 10: "desesperado", 16: "atribulado" }[n] ?? "" });
  if (e.aliados) botones.push({ accion: "pesar", icono: "fa-cloud", texto: tr("peregrinosruina.UI.AliadoProximo1DePesar"), delta: 1, para: "todos" });
  if (e.enfermedad) botones.push({ accion: "enfermar", icono: "fa-virus", texto: tr("peregrinosruina.UI.TirarLaEnfermedad"), para: "dueno", una: true });
  if (e.vicio) {
    const libres = C.VICIOS.filter(x => !actor.itemTypes.vicio.some(y => y.name === x.nombre));
    if (libres.length) {
      const r = await tira(`1d${libres.length}`); rolls.push(r);
      const x = libres[r.total - 1];
      await actor.createEmbeddedDocuments("Item", [itemVicio(x)]);
      lineas.push(tr("peregrinosruina.UI.NuevoVicioNombreReaccion", { nombre: x.nombre, reaccion: x.reaccion }));
    }
  }
  if (n === 8) lineas.push(tr("peregrinosruina.UI.MarcaEnLaHojaLaHabilidad"));
  if (actor.itemTypes.vicio.some(x => x.name === "Blasfemia")) botones.push({ accion: "salvar", icono: "fa-comment-slash", texto: tr("peregrinosruina.UI.QuienOigaLaBlasfemiaSalvacionDe"), clave: "fe", para: "todos" });
  return nota(actor, "desesperacion", { n, nombre: e.n, texto: e.t, duracion: dura, lineas, botones }, {}, { rolls });
}
export const itemVicio = x => ({ name: x.nombre, type: "vicio", img: C.icono(`vicio-${x.nombre.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}`), system: { reaccion: x.reaccion, tira: x.tira ?? "" } });

/* ---------------- Enfermedad (35) ---------------- */

export async function enfermar(actor) {
  const r = await tira("1d10 + 1d10 + 1d10 + 1d5");
  const [g, a, b, k] = r.dice.map(d => d.results[0].result);
  const gravedad = C.ENFERMEDAD.gravedad[g - 1], e = C.ENFERMEDAD.efecto[gravedad];
  const cuales = await tira(`${k}d10`);
  const sintomas = [...new Set(cuales.dice[0].results.map(x => C.ENFERMEDAD.sintomas[x.result - 1]))];
  const nombre = R.nombreEnfermedad(a - 1, b - 1);
  let dura, lineas = [];
  if (e.dias) dura = tr("peregrinosruina.UI.TotalDias", { total: (await tira(e.dias)).total });
  else { const rapida = (await tira("1d100")).total <= 70; dura = rapida ? tr("peregrinosruina.UI.MortalRapida20AAtributosY") : tr("peregrinosruina.UI.MortalLenta1d10AAtributosY"); }
  await actor.ponerEstado({ nombre, clase: "enfermedad", gravedad: e.label, duracion: dura, texto: tr("peregrinosruina.UI.SintomasPT", { p: sintomas.join(", ").toLowerCase(), t: e.t }), clave: gravedad });
  if (actor.esPeregrino) await actor.update({ "system.fatiga": Math.max(actor.system.fatiga, Math.min(7, e.fatiga === 7 ? 7 : actor.system.fatiga + e.fatiga)) });
  lineas.push(tr("peregrinosruina.UI.SintomasP", { p: sintomas.join(", ").toLowerCase() }), `${e.label}. ${e.t}`, dura);
  const botones = actor.itemTypes.tatuaje?.some(t => /enfermedad/i.test(t.name) && t.system.activo && !t.system.usado) ? [{ accion: "repetirEnfermedad", icono: "fa-rotate", texto: tr("peregrinosruina.UI.CustodiaContraEnfermedadVolverATirar"), nombre, para: "dueno", una: true }] : [];
  return aviso(actor, nombre, "", { lineas, botones, rolls: [r, cuales], pag: 35 });
}

/* ---------------- Tirada de muerte (30) ---------------- */

async function tiradaDeMuerte(actor) {
  const r = await tira("1d10");
  await aviso(actor, tr("peregrinosruina.UI.TiradaDeMuerte"), tr("peregrinosruina.UI.UnAliadoQuePaseUnAsalto", { name: actor.name }), { pag: 30 });
  return aviso(actor, tr("peregrinosruina.UI.TiradaDeMuerteEnSecreto"), tr("peregrinosruina.UI.ResultadoTotal", { total: r.total }), { rolls: [r], modo: "blind", pag: 30, botones: [{ accion: "revelarMuerte", icono: "fa-eye", texto: tr("peregrinosruina.UI.RevelarYAplicar"), dado: r.total, para: "gm", una: true }] });
}

async function revelarMuerte(actor, dado) {
  const que = R.muerte(dado);
  if (que === "consciente") return aviso(actor, tr("peregrinosruina.UI.MuerteDado", { dado }), tr("peregrinosruina.UI.NameRecuperaLaConscienciaEnTotal", { name: actor.name, total: (await tira("2d10")).total }), { pag: 30 });
  if (que === "estertores") {
    await actor.toggleStatusEffect("dead", { active: true, overlay: true });
    return aviso(actor, tr("peregrinosruina.UI.MuerteDado", { dado }), tr("peregrinosruina.UI.SangrientosEstertoresDeMuerte"), { pag: 30 });
  }
  return aviso(actor, tr("peregrinosruina.UI.MuerteDado", { dado }), tr("peregrinosruina.UI.NameSeJuegaLaVidaCon", { name: actor.name }), { pag: 30, botones: [{ accion: "salvarMuerte", icono: "fa-heart-crack", texto: tr("peregrinosruina.UI.SalvacionDeCuerpo"), para: "dueno", una: true }] });
}

const salvarMuerte = actor => tirar(actor, "cuerpo", {
  titulo: tr("peregrinosruina.UI.EntreLaVidaYLaMuerte"),
  tras: async res => {
    const x = R.saldoMuerte(res);
    const lineas = [x.t], rolls = [];
    if (x.dados) { const r = await tira(x.dados); rolls.push(r); lineas.push(`${r.total} ${x.salud ? "minutos" : "asaltos"}.`); }
    if (x.salud) { const r = await tira(x.salud); rolls.push(r); await actor.update({ "system.salud.base": Math.max(1, actor.system.salud.base - r.total) }); }
    if (x.muere) await actor.toggleStatusEffect("dead", { active: true, overlay: true });
    return { lineas, rolls };
  }
});

/* ---------------- Botones de las tarjetas ---------------- */

export const actorDe = uuid => { const d = uuid ? fromUuidSync(uuid) : null; return d?.actor ?? d; };

/** Acciones de otros módulos (fe, descanso…) que se registran aquí. */
export const ACCIONES = {
  async aplicar(m, d) {
    const a = m.getFlag(ID, "ataque");
    const destino = actorDe(a.objetivo) ?? objetivo()?.actor;
    if (!destino) return ui.notifications.warn(tr("peregrinosruina.UI.MarcaAntesLaFichaQueRecibe"));
    return destino.recibirDano(a, { astillar: d.astillar, origen: a.nombre, responde: a.objetivo ? m.id : null });
  },
  async deshacer(m) {
    const { uuid, cambios } = m.getFlag(ID, "deshacer");
    const actor = actorDe(uuid);
    // Pares [ruta, valor]: Foundry expandiría las rutas con puntos usadas como claves.
    await actor?.update(Object.fromEntries(cambios));
    if (actor?.statuses?.has("dead") && Object.fromEntries(cambios)["system.heridas.value"] > 0) await actor.toggleStatusEffect("dead", { active: false });
    return m.delete();
  },
  desesperacion: (m, d, actor) => desesperacion(actor, d),
  enfermar: (m, d, actor) => enfermar(actor),
  async repetirEnfermedad(m, d, actor) {
    await actor.itemTypes.tatuaje.find(t => /enfermedad/i.test(t.name) && !t.system.usado)?.update({ "system.usado": true });
    await actor.estados.find(e => e.name === d.nombre)?.delete();
    return enfermar(actor);
  },
  muerte: (m, d, actor) => tiradaDeMuerte(actor),
  revelarMuerte: (m, d, actor) => revelarMuerte(actor, d.dado),
  salvarMuerte: (m, d, actor) => salvarMuerte(actor),
  async dano(m, d, actor) {
    const r = await tira(d.formula);
    return actor.recibirDano({ total: r.total, tipo: d.tipo, directo: d.directo ?? true, sagrada: true }, { origen: m.speaker.alias });
  },
  pesar: (m, d) => conPJ(async pj => { const n = await pj.cambiarPesar(d.delta); return aviso(pj, "Pesar", n ? tr("peregrinosruina.UI.PNDePesarP2", { p: n > 0 ? "+" : "", n, p2: n < 0 ? tr("peregrinosruina.UI.YNPx", { n: -n }) : "" }) : tr("peregrinosruina.UI.SuPesarNoCambia")); }),
  evitarPesar: (m, d, actor) => tirar(actor, "fe", { titulo: tr("peregrinosruina.UI.NoCaerEnElPesar"), rapido: true, sinEvitar: true }),
  async vicio(m, d, actor) {
    const pj = d.vicio === "Envidia" ? miPersonaje() : actor;
    return pj && salvarVicio(pj, C.VICIOS.find(x => x.nombre === d.vicio));
  },
  async salvar(m, d) {
    const actor = d.objetivo ? actorDe(d.objetivo) : miPersonaje();
    if (!actor) return ui.notifications.warn(tr("peregrinosruina.UI.SeleccionaLaFichaDeTuPersonaje"));
    // Las criaturas usan el Instinto en lugar de los rasgos que no tienen (56, 61).
    const clave = d.clave in actor.system.total ? d.clave : "instinto";
    return tirar(actor, clave, { titulo: d.titulo, extra: 0, tras: res => consecuencias(actor, d, res) });
  }
};
const conPJ = f => { const pj = miPersonaje(); return pj ? f(pj) : ui.notifications.warn(tr("peregrinosruina.UI.SeleccionaLaFichaDeTuPersonaje")); };

/** Aplica lo que pasa al fallar (o no) una salvación pedida desde una tarjeta. */
async function consecuencias(actor, d, res) {
  const lineas = [], rolls = [];
  const da = async f => { const r = await tira(f); rolls.push(r); return r.total; };
  if (d.dano) {
    let n = await da(d.dano);
    if (res.exito) n = d.mitad ? Math.floor(n / 2) : d.siempre ? n : 0;
    if (n) { await actor.recibirDano({ total: n, tipo: d.tipo ?? "masivo", directo: true, sagrada: true }, { origen: d.titulo ?? "" }); }
  }
  if (!res.exito) {
    if (d.cae) { await actor.toggleStatusEffect("derribado", { active: true }); lineas.push(tr("peregrinosruina.UI.CaeAlSuelo")); }
    if (d.estado) await actor.toggleStatusEffect(d.estado, { active: true });
    if (d.pierde) for (const [k, f] of Object.entries(d.pierde)) if (actor.esPeregrino) { const n = await da(f); await actor.perder(k, n); lineas.push(tr("peregrinosruina.UI.NDeK", { n, k: etiqueta(k) })); }
    if (d.herida) {
      await actor.update({ "system.heridas.value": Math.max(0, actor.system.heridas.value - 1) });
      await actor.heridaDeTabla("masivo", { resultado: Math.min(10, await da(d.herida)), agotadas: !actor.system.heridas.value });
    }
    if (d.falla) lineas.push(d.falla);
  }
  if (d.pesar && actor.esPeregrino) { const n = await da(d.pesar); await actor.cambiarPesar(n); lineas.push(tr("peregrinosruina.UI.NDePesar", { n })); }
  return { lineas, rolls };
}

export const salvarVicio = (actor, vicio) => tirar(actor, vicio.tira ?? "resolucion", {
  titulo: vicio.nombre,
  tras: async res => {
    if (res.exito) return { lineas: [tr("peregrinosruina.UI.DominaSuVicio")] };
    if (C.VICIO_RESTA.includes(vicio.nombre)) { await actor.cambiarAlterable("resolucion", -1); return { lineas: [tr("peregrinosruina.UI.N1DeResolucion")] }; }
    return { lineas: [vicio.reaccion] };
  }
});

export function prepararMensaje(mensaje, html) {
  const f = mensaje.flags?.[ID];
  if (!f) return;
  html.classList.add("pr-chat");
  const actor = actorDe(f.actor), destino = actorDe(f.ataque?.objetivo);
  const pj = miPersonaje();
  const puede = {
    gm: game.user.isGM, dueno: game.user.isGM || !!actor?.isOwner, todos: game.user.isGM || !!pj,
    envidia: !!pj && pj.uuid !== f.actor && pj.itemTypes.vicio.some(v => v.name === "Envidia")
  };
  for (const b of html.querySelectorAll("[data-pr]")) {
    const d = JSON.parse(b.dataset.datos || "{}");
    const para = b.dataset.para;
    const quien = para === "objetivo" ? game.user.isGM || !!(actorDe(d.objetivo) ?? destino)?.isOwner : puede[para] ?? true;
    if (!quien || (b.dataset.una && f.hecho?.[b.dataset.pr])) b.remove();
  }
  html.querySelectorAll(".pr-botones").forEach(x => { if (!x.children.length) x.remove(); });
  html.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-pr]");
    if (!b || !html.contains(b) || b.disabled) return;
    ev.preventDefault();
    b.disabled = true;
    try {
      const r = await ACCIONES[b.dataset.pr]?.(mensaje, JSON.parse(b.dataset.datos || "{}"), actor);
      if (b.dataset.una && r && mensaje.isOwner && game.messages.has(mensaje.id)) await mensaje.setFlag(ID, `hecho.${b.dataset.pr}`, true);
    } catch (err) {
      console.error("Peregrinos de la Ruina |", err);
      ui.notifications.error(tr("peregrinosruina.UI.AlgoHaFalladoPuedesInformarDel"));
    } finally { b.disabled = false; }
  });
}

/** Trabajo del cliente del director: aplicar daño a criaturas y cerrar las tarjetas respondidas por otros. */
export async function alCrearMensaje(mensaje) {
  const f = mensaje.flags?.[ID];
  if (!f || game.user !== game.users.activeGM) return;
  if (f.responde) await game.messages.get(f.responde)?.setFlag(ID, "hecho.aplicar", true);
  if (f.ataque?.objetivo && game.settings.get(ID, "danoAutomatico")) {
    const destino = actorDe(f.ataque.objetivo);
    if (destino && !destino.esPeregrino) await destino.recibirDano(f.ataque, { origen: f.ataque.nombre, responde: mensaje.id });
  }
}
