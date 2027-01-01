/** Datos de objetos a partir de las tablas: los usan la creación y los compendios. Sin dependencias de Foundry. */
import * as C from "./config.mjs";
import { registraDatos } from "./i18n.mjs";
const { icono } = C;
export const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const p = (t, pag) => ({ descripcion: t ? `<p>${t}</p>` : "", ...(pag ? { pagina: String(pag) } : {}) });

export const arma = w => ({
  name: w.n, type: "arma", img: icono(`arma-${slug(w.n)}`),
  system: {
    ...p("", "20-21"), dano: w.d, lanzada: w.d2 ?? "", tipos: Object.fromEntries(Object.keys(C.TIPOS_DANO).map(k => [k, w.t.includes(k)])), alcance: { min: w.al[0], max: w.al[1] }, manos: w.m, cantidad: w.cant ?? 1, coste: String(w.c),
    habilidad: w.hab ?? "", ignora: w.ign ?? 0, merma: w.merma ?? 0, bono: w.bono ?? 0, agilidad: w.agi ?? 0, explota: !!w.explota, rompeMax: !!w.rompeMax, rompe50: !!w.rompe50, prepara: !!w.prepara, martillo: !!w.martillo, salva: w.salva ?? "", especial: w.e
  }
});
export const PROTECCIONES = [
  ["Ropa", 1, "1+", "", "robe"], ["Armadura de cuero", 3, "65", "", "leather-armor"], ["Cota de malla", 5, "120", "(D) en tiradas de natación. Ruidosa.", "chain-mail"],
  ["Armadura de placas", 8, "200", "(D) en tiradas de natación. Ruidosa. Lleva un asalto más moverse entre alcances.", "breastplate"], ["Escudo", 1, "15", "No pierde PA salvo que se decida absorber todo el daño de un ataque, lo que lo hace astillas.", "shield"]
];
export const armadura = (nombre, pa) => {
  const base = PROTECCIONES.find(x => x[0] === nombre) ?? PROTECCIONES.find(x => x[1] === pa) ?? PROTECCIONES[0];
  return { name: nombre, type: "armadura", img: icono(`prot-${slug(base[0])}`), system: { ...p("", 23), pa: { value: pa, max: pa }, escudo: nombre === "Escudo", coste: base[0] === nombre ? base[2] : "", penaliza: base[3] } };
};

/** [nombre, coste, categoría, icono, efecto, uso] (22-23, 48) */
export const EQUIPO = [
  ["Abrojos (bolsa)", 10, "Equipo", "caltrops"], ["Antorchas (5)", 2, "Equipo", "torch"], ["Bolsa de monedas", 1, "Equipo", "money-stack"], ["Capa encerada", 5, "Equipo", "cape"], ["Cepo de oso", 10, "Equipo", "wolf-trap"], ["Cofre pequeño", 10, "Equipo", "chest"], ["Cuerda (15 m)", 10, "Equipo", "rope-coil"], ["Gancho de escalada", 15, "Equipo", "grapple"], ["Herramientas de ladrón", 35, "Equipo", "lockpicks"], ["Herramientas de oficio", "15+", "Equipo", "toolbox"],
  ["Incensario (elaborado)", 100, "Equipo", "incense"], ["Incensario (sencillo)", 10, "Equipo", "incense"], ["Instrumento (de cuerda)", 25, "Equipo", "lyre"], ["Instrumento (flauta simple)", 2, "Equipo", "flute"], ["Instrumento (tambor)", 8, "Equipo", "drum"], ["Kit de trampas", 30, "Equipo", "wolf-trap"], ["Libro en blanco (sencillo)", 6, "Equipo", "book-cover"], ["Libro en blanco (bueno)", 30, "Equipo", "book-cover"], ["Libro en blanco (elaborado)", 120, "Equipo", "book-cover"],
  ["Linterna (básica)", 15, "Equipo", "old-lantern"], ["Linterna (ojo de buey)", 45, "Equipo", "old-lantern"], ["Mochila", 15, "Equipo", "backpack"], ["Odre (agua)", 1, "Equipo", "water-flask"], ["Odre (vino o cerveza barata)", 5, "Equipo", "wine-bottle", "", "bebida"], ["Odre (vino o cerveza buena)", 15, "Equipo", "wine-bottle", "", "bebida"], ["Pértiga (3 m)", 2, "Equipo", "bo"], ["Pluma, tintero, pergamino", 8, "Equipo", "quill-ink"], ["Raciones (7)", 25, "Equipo", "bread", "Siete raciones.", "racion", 7],
  ["Relicario (sencillo)", 50, "Equipo", "locked-box"], ["Relicario (bueno)", 125, "Equipo", "locked-box"], ["Relicario (elaborado)", 300, "Equipo", "locked-box"], ["Saco", 1, "Equipo", "swap-bag"], ["Trampa de lazo", 2, "Equipo", "rope-dart"], ["Turíbulo", 25, "Equipo", "incense", "Permite usar un incienso durante el combate. Puede requerir una tirada de Agilidad para que el humo llegue a los aliados y no a los enemigos."], ["Velas (5)", 6, "Equipo", "candles"], ["Yesca y pedernal", 1, "Equipo", "flint-spark"],
  ["Incienso ceremonial", 5, "Incienso", "powder", "Un incienso ceremonial de aroma placentero."], ["Filosueño", 80, "Incienso", "night-sleep", "Sueño reparador durante 3d5 horas: reduce el Pesar en 2 y recupera 2d10 de Salud.", "filosueno"], ["Polvo de semilla roja", 120, "Incienso", "powder", "(V) en tiradas de Fuerza y Combate durante 1d5 asaltos.", "semilla"], ["Incienso purificador", 70, "Incienso", "powder", "Se usa durante los exorcismos (48)."],
  ["Resina de savia áspera", 100, "Incienso", "drop", "(V) en tiradas contra ataques de vil cacofonía durante 1d5 asaltos.", "resina"], ["Rielamenta", 200, "Incienso", "three-leaves", "Otorga (V) a tiradas de Intelecto durante 2d10 minutos.", "rielamenta"], ["Susurros de tumba", 120, "Incienso", "tombstone", "Estado trascendental durante 1d5 horas: (V) a las salvaciones de Fe y Resolución, pero falla automáticamente las de Miedo y Cordura.", "susurros"],
  ["Óleo matademonios (x5)", 100, "Untos y óleos", "potion-ball", "Ignora la invulnerabilidad de un demonio y añade 1d5 al daño del arma. Dura todo un combate.", "oleo", 5], ["Hasot (x5)", 150, "Untos y óleos", "mason-jar", "Causa 1d5 de daño, pero detiene inmediatamente el sangrado sin una tirada de habilidad.", "hasot", 5], ["Mirrosh (x5)", 100, "Untos y óleos", "mason-jar", "Se aplica a las vendas. Evita la infección y restaura 2d5 de Salud.", "mirrosh", 5],
  ["Bova de tiro", 50, "Animales y vehículos", "bull", "C: 55, cuernos 1d10. PA: 0. I: 50. H: 2(15). Embestida."], ["Bova de monta", 75, "Animales y vehículos", "bull", "C: 35, cuernos 1d10. PA: 0. I: 60. H: 2(15). Embestida."], ["Bova de guerra", 150, "Animales y vehículos", "bull", "C: 65, cuernos 1d10. PA: 3. I: 65. H: 3(15). Embestida."], ["Burro", 20, "Animales y vehículos", "donkey", "C: 45, mordisco 1d5. PA: 5. I: 60. H: 2(10)."], ["Caballo", 120, "Animales y vehículos", "horse-head", "C: 40, cascos 1d5. PA: 0. I: 50. H: 2(15)."], ["Carro", 120, "Animales y vehículos", "old-wagon"], ["Carreta", 200, "Animales y vehículos", "old-wagon"], ["Carrillo de mano", 35, "Animales y vehículos", "wheelbarrow"],
  ["Libro de destierro", "", "Exorcismo", "black-book", "Permite exorcizar al espíritu."], ["Agua bendita", "", "Exorcismo", "water-drop", "(V) a 1 prueba de Fuerza durante un exorcismo."], ["Vestiduras de exorcismo", "", "Exorcismo", "robe", "(V) a las salvaciones de Miedo durante un exorcismo."]
];
/** Objetos de los kits que en la tabla de equipo se llaman de otro modo. */
const ALIAS = { Mirrosh: "Mirrosh (x5)", Antorcha: "Antorchas (5)", "Flauta de madera": "Instrumento (flauta simple)", Vela: "Velas (5)", "Tinta y pluma": "Pluma, tintero, pergamino" };
const GLIFOS_KIT = { Vendas: "bandage-roll", "Anillo de plata": "ring", "Libro": "book-cover", Gorra: "robe", Guantes: "gloves", Urna: "amphora", Estatuilla: "stone-bust", Vasija: "amphora", Lupa: "magnifying-glass", Cuaderno: "book-cover", Balanza: "scales", Esfera: "sundial", Telescopio: "spyglass", Catalejo: "spyglass", Pergaminos: "scroll-unfurled", Cuadrante: "compass", Patatas: "potato", Nabos: "beet", Rueda: "cheese-wedge", Salchicha: "sausage", Ganz: "lockpicks", Polvo: "powder", Túnica: "robe", Lima: "metal-bar", Kit: "toolbox", Gancho: "grapple", Lápiz: "quill-ink" };
export { GLIFOS_KIT };

export const equipo = ([nombre, coste, categoria, , efecto = "", uso = "", cantidad = 1]) => ({ name: nombre, type: "equipo", img: icono(`eq-${slug(nombre)}`), system: { ...p("", categoria === "Exorcismo" ? 48 : /Untos|Animales/.test(categoria) ? 23 : 22), categoria, cantidad, coste: String(coste), efecto, uso } });
export function objetoSuelto(nombre, cantidad) {
  const base = EQUIPO.find(e => e[0] === (ALIAS[nombre] ?? nombre));
  const g = Object.keys(GLIFOS_KIT).find(k => nombre.startsWith(k));
  const d = base ? equipo(base) : { name: nombre, type: "equipo", img: icono(g ? `kit-${slug(g)}` : "tipo-equipo"), system: { ...p("", 19), categoria: "Equipo" } };
  return { ...d, name: nombre, system: { ...d.system, cantidad } };
}
export function objetosDeKit(clave, i) {
  return C.KITS[clave][i].map(x => {
    if (x.p) return armadura(x.p, x.pa);
    if (x.o) return objetoSuelto(x.o, x.cantidad);
    const w = C.ARMAS.find(a => a.n === (x.como ?? x.a));
    const d = arma(w);
    // Herramientas que hacen de arma: solo el daño que da el kit, sin las reglas especiales de otra.
    return x.como ? { ...d, name: x.a, system: { ...d.system, dano: x.dano, coste: "", rompeMax: false, especial: "", pagina: "19" } } : d;
  });
}
export const habilidad = ({ nombre, nivel, foco = "" }) => {
  const h = C.habilidad(nombre);
  return { name: nombre, type: "habilidad", img: icono(`hab-${slug(nombre)}`), system: { ...p(h.texto, h.nivel === "aprendiz" ? 14 : 15), nivel: nivel ?? h.nivel, foco, docta: h.docta } };
};

registraDatos({ PROTECCIONES, EQUIPO, ALIAS });
