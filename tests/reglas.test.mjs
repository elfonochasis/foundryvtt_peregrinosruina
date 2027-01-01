import "./i18n-simulado.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../module/reglas.mjs";
import * as C from "../module/config.mjs";
import * as O from "../module/objetos.mjs";

test("d100 de 00 a 99: igual o menor, y los dobles son crítico o pifia", () => {
  assert.equal(R.d100(100), 0);
  assert.deepEqual([R.lee(0, 30).critico, R.lee(30, 30).exito, R.lee(31, 30).exito], [true, true, false]);
  assert.deepEqual([R.lee(22, 30).critico, R.lee(33, 30).pifia, R.lee(99, 90).pifia], [true, true, true]);
  assert.equal(R.lee(22, 30, { criticosPifia: true }).pifia, true);
  assert.equal(R.lee(5, 30, { falla: true }).exito, false);
});
test("ventaja y desventaja: mejor y peor resultado, y juntas se anulan", () => {
  const t = [R.lee(50, 40), R.lee(11, 40)];
  assert.equal(R.elige(t, 1), 1); assert.equal(R.elige(t, -1), 0);
  assert.equal(R.elige([R.lee(20, 40), R.lee(33, 40)], 1), 1, "un crítico gana a un éxito más bajo");
  assert.equal(R.elige([R.lee(77, 40), R.lee(80, 40)], -1), 0, "una pifia es peor que un fallo más alto");
  assert.deepEqual([R.sentido([1, 1]), R.sentido([-1]), R.sentido([1, -1, -1]), R.sentido([])], [1, -1, 0, 0]);
});
test("desesperación: hay que sacar igual o más que el Pesar", () => assert.deepEqual([R.desespera(7, 8), R.desespera(8, 8)], [true, false]));
test("daño: PA, PA ignorada y cambio de Herida", () => {
  assert.deepEqual(R.impacto({ dano: 8, pa: 5, ignora: 3 }), { efectiva: 2, neto: 6 });
  assert.equal(R.impacto({ dano: 2, pa: 5 }).neto, 0);
  assert.deepEqual(R.encaja({ salud: 5, maxSalud: 15, heridas: 2 }, 5), { salud: 15, heridas: 1, herida: true });
  assert.deepEqual(R.encaja({ salud: 5, maxSalud: 15, heridas: 1 }, 9), { salud: 0, heridas: 0, herida: true });
});
test("niveles y puntos de mejora (47)", () => {
  assert.deepEqual([0, 19, 20, 84, 85, 225, 400].map(R.nivelDe), [1, 1, 2, 4, 5, 10, 10]);
  assert.equal(R.pmEntre(1, 5), 81);
});
test("alcances (42)", () => { assert.deepEqual([5, 30, 280, 281].map(R.alcanceDe), ["adyacente", "piedra", "arco", "fuera"]); assert.equal(R.enAlcance(3, ["piedra", "arco"]), false); });
test("demonios por nivel, con mejoras acumulativas (64)", () => {
  assert.deepEqual(R.demonio(1), { combate: 50, dados: 2, pa: 3, instinto: 55, heridas: 3, salud: 20, ee: 2, poderes: 0, cacofonia: false });
  assert.deepEqual(R.demonio(7), { combate: 90, dados: 5, pa: 7, instinto: 85, heridas: 7, salud: 20, ee: 9, poderes: 5, cacofonia: true });
});
test("encuentros: la tabla cubre de 00 a 99 y respeta los N/A (59)", () => {
  assert.deepEqual([R.encuentro(24, "cavernas"), R.encuentro(25, "cavernas"), R.encuentro(46, "consagradas"), R.encuentro(4, "boca"), R.encuentro(99, "ruinas")], ["Animal", "Bandido", "Espíritu", "Bandido", "No muerto"]);
  for (const l of Object.keys(C.ENCUENTROS.lugares)) for (let d = 0; d < 100; d++) assert.ok(R.encuentro(d, l));
});
test("nombres de enfermedad concordados", () => { assert.equal(R.nombreEnfermedad(0, 2), "Ampollas corruptas"); assert.equal(R.nombreEnfermedad(7, 5), "Temblores pulmonares"); assert.equal(R.nombreEnfermedad(5, 4), "Muerte negra"); assert.equal(R.nombreEnfermedad(1, 1), "Fiebre azul"); });
test("tablas completas", () => {
  for (const [k, f] of Object.entries(C.HERIDAS)) assert.equal(f.length, 10, k);
  assert.deepEqual([C.OFICIOS.length, C.TRASFONDOS.length, C.SANTOS.length, C.EMPLEADOS.length, C.DESESPERACION.length, C.VICIOS.length, C.PODERES.length], [100, 20, 20, 20, 20, 10, 17]);
  for (const h of C.HABILIDADES) for (const r of h.requisitos) assert.ok(C.habilidad(r), r);
  for (const [k, kits] of Object.entries(C.KITS)) { assert.equal(kits.length, 5); for (let i = 0; i < 5; i++) assert.ok(O.objetosDeKit(k, i).length, k); }
  for (const p of C.PODERES) assert.ok(C.EFECTO_PODER[p.nombre], p.nombre);
});
test("creación: un guerrero con todas las sumas", () => {
  const bases = { fuerza: 25, agilidad: 26, intelecto: 27, combate: 28, presencia: 29, cuerpo: 20, miedo: 21, cordura: 22 };
  const r = R.peregrino({ clase: "guerrero", bases, penaliza: "intelecto", salud: 15, resolucion: 7, fe: 8, vicio: 2, oficio: 16, trasfondo: 1, monedas: 40, kit: 0, santo: 19, porque: 4, habilidades: [{ nombre: "Tiro con arco", nivel: "aprendiz" }] });
  assert.deepEqual(r.system.atributos.combate, { base: 28, clase: 20, otro: 0 });
  assert.equal(r.system.atributos.intelecto.clase, -10);
  assert.equal(r.system.salvaciones.cordura.otro, 10, "Granjero +5 y trasfondo +5");
  assert.deepEqual([r.system.salud.base, r.system.heridas.max, r.system.pesar.min, r.system.resolucion.value], [20, 3, 3, 12]);
  assert.deepEqual(r.habilidades.map(h => h.nombre), ["Tiro con arco", "Agricultura"]);
});
