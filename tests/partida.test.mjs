// Una partida sobre el Foundry simulado, con permisos de jugador y de director.
import test from "node:test";
import assert from "node:assert/strict";
import { cargar, director, jugador, pintar, pulsar, sim, ver } from "./simulador.mjs";
import { PACKS, documentos } from "../tools/contenido.mjs";

const B = await cargar();
const pack = n => documentos(PACKS.find(p => p.name === n)).filter(d => !d._key.startsWith("!folders"));
const [BEST, EQ, FE, CLASES] = ["bestiario", "equipo", "fe", "clases"].map(pack);
const de = (l, n) => { const { _id, ...d } = structuredClone(l.find(x => x.name === n) ?? assert.fail(`falta ${n}`)); return d; };
const criatura = n => new B.PRActor(de(BEST, n));
const con = u => { game.user = u; };
const base = { atributos: { fuerza: { base: 30 }, agilidad: { base: 30 }, intelecto: { base: 30 }, combate: { base: 40, clase: 20 }, presencia: { base: 30 } }, salvaciones: { cuerpo: { base: 30 }, miedo: { base: 30 }, cordura: { base: 30 } }, resolucion: { value: 20 }, fe: { value: 45 }, salud: { value: 15, base: 15 }, heridas: { value: 2, max: 2 }, creacion: false };
const pj = (items = [], system = {}) => { const a = new B.PRActor({ name: "Gorlyn", type: "peregrino", system: { ...structuredClone(base), ...system }, items }); a.dueno = jugador; jugador.character = a; return a; };
const apunta = a => { for (const u of [director, jugador]) { u.targets.clear(); if (a) u.targets.add({ actor: a, name: a.name }); } };
const ultimo = () => game.messages.contents.at(-1);
const texto = m => m._source.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const R0 = { rapido: true };
test.beforeEach(() => { con(jugador); apunta(null); sim.dados = []; sim.respuestas = []; sim.avisos = []; sim.dialogos = []; });

test("un fallo da 1 de Pesar y una pifia pide desesperación", async () => {
  const a = pj();
  sim.dados.push(50); await B.tirar(a, "fuerza", R0);
  assert.equal(a.system.pesar.value, 3);
  sim.dados.push(77); await B.tirar(a, "fuerza", R0);
  const m = ultimo();
  sim.dados.push(3, 1);
  await pulsar(B, m, "desesperacion");
  assert.match(texto(ultimo()), /Histérico/); // 3 < 4 de Pesar → resultado 3
  assert.equal(a.system.pesar.value, 6);
  assert.equal(ver(B, m).querySelector("[data-pr=desesperacion]"), null, "no se puede repetir");
});

test("la habilidad y la fatiga cuentan; con (D) se tira dos veces", async () => {
  const a = pj([de(CLASES, "Soltura")], { fatiga: 1 });
  sim.dados.push(35, 41);
  const r = await B.tirar(a, "agilidad", { ...R0, habilidad: a.itemTypes.habilidad[0] });
  assert.deepEqual([r.objetivo, r.dado, r.exito, r.sentido], [40, 41, false, -1]);
});

test("ataque de un jugador: el cliente del director aplica el daño y se deshace", async () => {
  const a = pj([de(EQ, "Hacha de batalla")]), oso = criatura("Oso");
  apunta(oso);
  sim.dados.push(40, 9);
  await B.atacar(a, a.itemTypes.arma[0], R0);
  assert.deepEqual([oso.system.salud.value, oso.system.pa.value], [20 - (9 - 1), 2], "hacha: ignora 2 de los 3 de PA");
  const dano = ultimo();
  assert.equal(ver(B, dano).querySelector("[data-pr]"), null, "el jugador no deshace");
  con(director); await pulsar(B, dano, "deshacer");
  assert.deepEqual([oso.system.salud.value, oso.system.pa.value], [20, 3]);
});

test("sin Salud pierde una Herida y con la última muere", async () => {
  const lobo = criatura("Lobo"); con(director);
  await lobo.recibirDano({ total: 30, tipo: "cortante", ignora: 0, merma: 0 });
  assert.deepEqual([lobo.system.heridas.value, lobo.system.salud.value, lobo.statuses.has("dead")], [1, 15, false]);
  await lobo.recibirDano({ total: 30, tipo: "cortante", ignora: 0, merma: 0 });
  assert.deepEqual([lobo.system.heridas.value, lobo.system.salud.value, lobo.statuses.has("dead")], [0, 0, true]);
});

test("un demonio invulnerable solo sufre con arma consagrada; el óleo suma 1d5 y se acaba con el combate", async () => {
  const a = pj([de(EQ, "Espada (perforante)"), de(EQ, "Óleo matademonios (x5)")]), d = criatura("Posesor");
  apunta(d);
  sim.dados.push(40, 9); await B.atacar(a, a.itemTypes.arma[0], R0);
  assert.equal(d.system.salud.value, 8);
  assert.match(texto(ultimo()), /armas comunes/);
  sim.respuestas.push({ arma: a.itemTypes.arma[0].id });
  await B.usar(a, a.itemTypes.equipo[0]);
  assert.deepEqual([a.itemTypes.arma[0].system.oleo, a.itemTypes.equipo[0].system.cantidad], [true, 4]);
  sim.dados.push(40, 4, 3); await B.atacar(a, a.itemTypes.arma[0], R0);
  assert.equal(d.system.salud.value, 8 - (7 - 2));
  con(director); await B.alAcabarCombate({ combatants: [{ actor: a }] });
  assert.equal(a.itemTypes.arma[0].system.oleo, false);
});

test("el peregrino decide cómo encajar: armadura, escudo hecho astillas y Herida con sangrado", async () => {
  const a = pj([de(EQ, "Armadura de cuero"), de(EQ, "Escudo")]), lobo = criatura("Lobo");
  assert.equal(a.system.pa.value, 4);
  con(director); apunta(a);
  const atk = B.ataqueDeCriatura(lobo, lobo.system.ataques[0]);
  sim.dados.push(40, 5, 5); await B.tirar(lobo, "combate", { ...R0, ataque: atk });
  const m1 = ultimo();
  con(jugador); await pulsar(B, m1, "aplicar", 1);
  assert.deepEqual([a.system.salud.value, a.system.pa.value], [15, 3], "el escudo lo absorbe todo");
  assert.equal(ver(B, m1).querySelector("[data-pr=aplicar]"), null, "la tarjeta del director queda cerrada");
  con(director); sim.dados.push(40, 5, 5); await B.tirar(lobo, "combate", { ...R0, ataque: atk });
  con(jugador); await a.update({ "system.salud.value": 7 });
  sim.dados.push(4); await pulsar(B, ultimo(), "aplicar");
  assert.deepEqual([a.system.salud.value, a.system.heridas.value, a.system.pa.value, a.system.sangrado], [15, 1, 2, 2]);
  assert.equal(a.itemTypes.estado[0].system.gravedad, "Menor");
});

test("atender un sangrado y usar mirrosh", async () => {
  const a = pj([de(CLASES, "Primeros auxilios"), de(EQ, "Mirrosh (x5)")]);
  await a.heridaDeTabla("cortante", { resultado: 6 });
  assert.equal(a.system.sangrado, 3);
  sim.respuestas.push({ habilidad: a.itemTypes.habilidad[0].id, mod: "0", suelta: "0" }); sim.dados.push(40);
  await B.atender(a, a.itemTypes.estado[0]);
  assert.equal(a.system.sangrado, 0);
  await a.update({ "system.salud.value": 5 }); sim.dados.push(2, 3); await B.usar(a, a.itemTypes.equipo[0]);
  assert.equal(a.system.salud.value, 10);
});

test("sin Heridas, tirada de muerte en secreto que revela el director", async () => {
  const a = pj([], { heridas: { value: 1, max: 2 }, salud: { value: 3, base: 15 } });
  sim.dados.push(1); await a.recibirDano({ total: 5, tipo: "contundente", directo: true });
  const m = ultimo();
  sim.dados.push(4); await pulsar(B, m, "muerte");
  con(director); await pulsar(B, ultimo(), "revelarMuerte");
  con(jugador); sim.respuestas.push({ mod: "0", suelta: "0" }); sim.dados.push(20, 6, 5, 3); await pulsar(B, ultimo(), "salvarMuerte");
  assert.equal(a.system.salud.base, 12);
});

test("plegaria hablada: quien la oye la recibe, y una crisis de fe la bloquea", async () => {
  const a = pj([de(FE, "Fuertes de manos y corazón")]);
  sim.dados.push(20); sim.respuestas.push({ mod: "0", suelta: "0" });
  await B.recitar(a, a.itemTypes.plegaria[0]);
  const m = ultimo();
  sim.dados.push(2, 3); await pulsar(B, m, "recibirPlegaria");
  assert.deepEqual([a.system.total.combate, a.itemTypes.estado[0].system.asaltos], [70, 5]);
  await a.pasarAsalto(); assert.equal(a.itemTypes.estado[0].system.asaltos, 4);
  await B.efectoDesesperacion(a, 6);
  await pulsar(B, m, "recibirPlegaria");
  assert.match(texto(ultimo()), /No puede beneficiarse/);
});

test("exorcismo: los éxitos se cuentan y sin incienso la desesperación acaba en posesión", async () => {
  const a = pj([], { pesar: { value: 15, min: 2 } }), z = criatura("Zombi");
  apunta(z);
  const reza = async d => { sim.respuestas.push({ libro: "on" }, { mod: "0", suelta: "0" }); sim.dados.push(d); await B.exorcizar(a); };
  await reza(20); assert.equal(z.system.ee.value, 1);
  await reza(77); const m = ultimo();
  sim.dados.push(5, 2); await pulsar(B, m, "desesperacion");
  assert.ok(a.statuses.has("poseido"));
  await reza(21); assert.equal(z.system.ee.value, 0); assert.match(texto(ultimo()), /abandona a Zombi/);
});

test("ángeles: fatiga para quien invoca y salvación de Miedo para quien no tiene Fe", async () => {
  const a = pj([], { clase: "clerigo", nivel: 4 });
  sim.respuestas.push({ angel: "1", clero: "on" }, { mod: "0", suelta: "0" }); sim.dados.push(20, 3);
  await B.invocar(a);
  assert.equal(a.system.fatiga, 1);
  assert.match(texto(ultimo()), /Permanece 6 asaltos.*\+2 Herida.*\+2d10.*\+1 acci/);
  sim.dados.push(80, 90); sim.respuestas.push({ mod: "0", suelta: "0", fuente: "0" }); await pulsar(B, ultimo(), "presenciar");
  assert.equal(a.system.pesar.value, 3);
});

test("reducir Pesar da PX a cada implicado; meditar se paga", async () => {
  const a = pj([], { pesar: { value: 9, min: 2 }, monedas: 100 });
  sim.respuestas.push({ que: "pesar", como: "0", rasgo: "presencia", habilidad: "" }, { mod: "0", suelta: "0" }); sim.dados.push(11);
  await B.descansar(a);
  await pulsar(B, ultimo(), "pesar");
  assert.deepEqual([a.system.pesar.value, a.system.px], [7, 2]);
  sim.respuestas.push({ que: "meditar", pagar: "on" }); sim.dados.push(4, 9, 2); await B.descansar(a);
  assert.deepEqual([a.system.pesar.value, a.system.px, a.system.monedas], [2, 7, 20]);
});

test("dormir, pasar hambre y perder puntos hasta el coma", async () => {
  const a = pj([], { salud: { value: 5, base: 15 } });
  sim.respuestas.push({ que: "dormir", horas: "12", cuidados: "on" }); sim.dados.push(3, 3, 3); await B.descansar(a);
  assert.equal(a.system.salud.value, 14);
  sim.respuestas.push({ que: "hambre", dias: "4" }, { mod: "0", suelta: "0" }); sim.dados.push(90, 4); await B.descansar(a);
  assert.deepEqual([a.system.total.fuerza, a.system.total.cuerpo, a.system.salud.value], [26, 26, 10]);
  await a.perder("fuerza", 40); assert.ok(a.statuses.has("comatoso"));
  await a.perder("cuerpo", 40); assert.ok(a.statuses.has("dead"));
});

test("poderes demoníacos: mitad al salvar, puntos perdidos al fallar", async () => {
  const a = pj(), b = criatura("Bruja");
  con(director); await B.usarPoder(b, b.system.especiales.find(e => e.nombre === "Hervir"));
  con(jugador); sim.dados.push(20, 9); sim.respuestas.push({ mod: "0", suelta: "0" }); await pulsar(B, ultimo(), "salvar");
  assert.equal(a.system.salud.value, 11);
  con(director); await B.usarPoder(b, b.system.especiales.find(e => e.nombre === "Marchitar"));
  con(jugador); sim.dados.push(80, 2, 7); sim.respuestas.push({ mod: "0", suelta: "0" }); await pulsar(B, ultimo(), "salvar");
  assert.deepEqual([a.system.salud.value, a.system.total.fuerza], [9, 23]);
});

test("combate: orden de iniciativa, sorpresa, aguantar y sangrado por asalto", async () => {
  const a = pj(), lobo = criatura("Lobo"), gato = criatura("Felino pequeño");
  con(director);
  const c = new B.PRCombat([{ id: "a", name: "Gorlyn", actor: a }, { id: "b", name: "Lobo", actor: lobo }, { id: "c", name: "Gato", actor: gato }]);
  await c.startCombat();
  sim.dados.push(80); await c.rollInitiative(["a"]);
  assert.deepEqual(c.turns.map(t => t.id), ["c", "b", "a"]);
  await a.ponerEstado({ nombre: "Corte", clase: "herida", sangrado: 2 });
  await c.aguantar(c.combatants.get("a"));
  await c.nextTurn(); await c.nextTurn(); await c.nextTurn();
  assert.equal(c.round, 2); assert.deepEqual(c.turns.map(t => t.id), ["c", "a", "b"]);
  assert.equal(a.system.salud.value, 13);
});

test("enfermedad, viaje forzado y empleados", async () => {
  const a = pj();
  sim.dados.push(9, 6, 5, 2, 1, 5, 3, 3); await B.enfermar(a);
  assert.equal(a.itemTypes.estado[0].name, "Muerte negra"); assert.equal(a.system.fatiga, 4);
  const e = new B.PRActor({ name: "Recluta", type: "empleado", system: { heridas: { value: 1, max: 1 } } });
  con(director); await e.recibirDano({ total: 1, tipo: "cortante" }); assert.ok(e.statuses.has("dead"));
  const mesa = new B.Mesa(); mesa.v.paso = "rapido";
  await B.Mesa.DEFAULT_OPTIONS.actions.viajar.call(mesa);
  con(jugador); sim.dados.push(80, 3); sim.respuestas.push({ mod: "0", suelta: "0" }); await pulsar(B, ultimo(), "jornada");
  assert.equal(a.system.fatiga, 5); assert.match(texto(ultimo()), /Ampollas/);
});

test("asistente de creación para las cinco clases, con hoja completa", async () => {
  for (const clase of Object.keys(B.CLASES)) for (let i = 0; i < 12; i++) {
    const a = new B.PRActor({ name: "Nuevo", type: "peregrino" }); a.dueno = jugador;
    const c = new B.Creacion(a);
    await c.tirarTodo(clase);
    assert.match(pintar("templates/creacion.hbs", await c._prepareContext()), /Emprender el camino/);
    await B.Creacion.DEFAULT_OPTIONS.actions.terminar.call(c);
    assert.equal(a.system.creacion, false, sim.avisos.join());
    assert.ok(a.itemTypes.habilidad.length >= 3 && a.itemTypes.vicio.length === 1);
    assert.match(pintar("templates/peregrino.hbs", await new B.HojaPeregrino(a)._prepareContext({})), /Santo patrón/);
  }
});

test("subir de nivel, mejorar y aprender una habilidad", async () => {
  const a = pj([de(CLASES, "Herbología")], { px: 45 });
  const h = new B.HojaPeregrino(a), act = B.HojaPeregrino.DEFAULT_OPTIONS.actions;
  await act.subirNivel.call(h); assert.deepEqual([a.system.nivel, a.system.pm], [3, 40]);
  await act.mejorar.call(h, {}, { dataset: { k: "fuerza", g: "atributos" } }); assert.deepEqual([a.system.total.fuerza, a.system.pm], [31, 39]);
  sim.respuestas.push({ n: "Botica", foco: "" }); await act.aprender.call(h);
  const b = a.itemTypes.habilidad.find(x => x.name === "Botica");
  assert.deepEqual([b.system.aprendida, b.system.segmentos], [false, 1]);
  await act.segmento.call(h, {}, { closest: () => ({ dataset: { itemId: b.id } }) });
  assert.deepEqual([b.system.aprendida, a.system.pm], [true, 19]);
});

test("todos los documentos de los compendios valen y sus hojas se pintan", async () => {
  con(director);
  for (const d of [...BEST, ...pack("empleados")]) { const { _id, ...x } = structuredClone(d); assert.ok(pintar("templates/criatura.hbs", await new B.HojaCriatura(new B.PRActor(x))._prepareContext({})), d.name); }
  for (const d of [...EQ, ...FE, ...CLASES, ...pack("poderes")]) { const { _id, ...x } = structuredClone(d); assert.ok(pintar("templates/objeto.hbs", await new B.HojaObjeto(new B.PRItem(x))._prepareContext({})), d.name); }
  for (const t of pack("tablas")) { const f = await new Roll(t.formula).evaluate(); assert.ok(t.results.some(r => f.total >= r.range[0] && f.total <= r.range[1]), t.name); let n = t.results[0].range[0]; for (const r of t.results) { assert.equal(r.range[0], n, t.name); n = r.range[1] + 1; } }
});

test("un jugador no controla fichas ajenas", async () => { const l = criatura("Lobo"); assert.equal(await B.tirar(l, "combate", R0), undefined); assert.match(sim.avisos[0], /No controlas/); });
