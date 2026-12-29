/** Datos de reglas de Peregrinos de la Ruina. Los números entre paréntesis son páginas del manual. */
export const ID = "peregrinosruina";
export const RUTA = `systems/${ID}`;
export const icono = n => `${RUTA}/assets/iconos/${n}.svg`;

export const ATRIBUTOS = { fuerza: "Fuerza", agilidad: "Agilidad", intelecto: "Intelecto", combate: "Combate", presencia: "Presencia" };
export const SALVACIONES = { cuerpo: "Cuerpo", miedo: "Miedo", cordura: "Cordura" };
export const ALTERABLES = { resolucion: "Resolución", fe: "Fe" };
export const FIJAS = { ...ATRIBUTOS, ...SALVACIONES };
export const RASGOS = { ...FIJAS, ...ALTERABLES };
export const FISICAS = ["fuerza", "agilidad", "combate"];
export const MENTALES = ["intelecto", "presencia", "miedo", "cordura"];
const TODAS = Object.keys(FIJAS); // «salvo Fe y Resolución» (32-33)

export const NIVELES = { aprendiz: { label: "Aprendiz", bono: 10, segmentos: 2 }, oficial: { label: "Oficial", bono: 15, segmentos: 2 }, maestro: { label: "Maestro", bono: 20, segmentos: 4 } };

/** [nombre, nivel, requisitos (basta uno), docta, qué cubre, icono] (12-15) */
export const HABILIDADES = [
  ["Matemáticas", "aprendiz", [], 0, "Aritmética para cuentas, inventarios, economía doméstica y pronósticos.", "abacus"],
  ["Regatear", "aprendiz", [], 0, "Negociar, sobre todo en compras y ventas.", "shaking-hands"],
  ["Saber local", "aprendiz", [], 0, "Historia, relatos y cuentos de la zona.", "village"],
  ["Cartografía", "aprendiz", [], 0, "Trazar, interpretar y usar mapas.", "treasure-map"],
  ["Pilotar", "aprendiz", [], 0, "Conducir o gobernar un vehículo por tierra o por agua. Indica cuál en el foco.", "old-wagon"],
  ["Cazar y pescar", "aprendiz", [], 0, "Rastros y hábitos de la fauna, y cómo matarla y limpiarla.", "fishing"],
  ["Agricultura", "aprendiz", [], 0, "Plantar, cuidar y cosechar; nociones de ganadería.", "wheat"],
  ["Herbología", "aprendiz", [], 0, "Encontrar, recolectar y emplear plantas medicinales.", "herbs-bundle"],
  ["Primeros auxilios", "aprendiz", [], 0, "Limpiar y tratar heridas, y parar el sangrado.", "bandage-roll"],
  ["Leer y escribir", "aprendiz", [], 0, "La lengua de la región, leída y escrita.", "quill-ink"],
  ["Herrería", "aprendiz", [], 0, "Martillo, forja y yunque. El foco indica el tipo de trabajo del metal.", "anvil"],
  ["Tiro con arco", "aprendiz", [], 0, "Disparar flechas y manejar arcos.", "high-shot"],
  ["Entrenamiento con armas", "aprendiz", [], 0, "Armas y combate cuerpo a cuerpo.", "sword-clash"],
  ["Manejar animales", "aprendiz", [], 0, "Hábitos y necesidades de los animales domésticos.", "horse-head"],
  ["Cortesía", "aprendiz", [], 0, "Sutilezas de la corte y trato con nobles y realeza.", "crown"],
  ["Manitas", "aprendiz", [], 0, "Engranajes, mecanismos y pequeñas construcciones.", "gears"],
  ["Soltura", "aprendiz", [], 0, "Destreza, contorsión y maniobras ágiles.", "contortionist"],
  ["Arte", "aprendiz", [], 0, "Un arte concreto de su historia laboral, indicado en el foco. Sube a oficial y a maestro.", "lyre"],
  ["Artesanía", "aprendiz", [], 0, "Un oficio manual concreto, indicado en el foco. Sube a oficial y a maestro.", "hammer-nails"],
  ["Matemáticas avanzadas", "oficial", ["Matemáticas"], 0, "Trigonometría y geometría para problemas complejos.", "compass"],
  ["Tasar", "oficial", ["Regatear", "Matemáticas"], 0, "Saber lo que valen las cosas y negociar tratos mayores.", "scales"],
  ["Historia", "oficial", ["Saber local"], 0, "Hechos y gentes de un área mayor.", "scroll-unfurled"],
  ["Orientación", "oficial", ["Cartografía", "Pilotar"], 0, "Usar mapas y herramientas para ubicarse y elegir rumbo.", "compass"],
  ["Supervivencia", "oficial", ["Cazar y pescar", "Agricultura"], 0, "Presas, plantas, clima y refugios.", "campfire"],
  ["Sabiduría antigua", "oficial", ["Herbología"], 0, "Conexiones ocultas del mundo natural y lo sobrenatural.", "sundial"],
  ["Botica", "oficial", ["Herbología"], 0, "Mezclar químicos y hierbas para crear pociones médicas.", "pestle-mortar"],
  ["Medicina", "oficial", ["Herbología", "Primeros auxilios"], 0, "Diagnosticar enfermedades y proponer remedios.", "caduceus"],
  ["Religión", "oficial", ["Leer y escribir"], 0, "Enseñanzas, estructura, dogma y ramas de la Iglesia.", "church"],
  ["Metalurgia", "oficial", ["Herrería"], 0, "Metales, aleaciones y cómo producirlos.", "metal-bar"],
  ["Puntería", "oficial", ["Tiro con arco"], 0, "Entrenamiento avanzado con arcos y otras armas a distancia.", "archery-target"],
  ["Entrenamiento militar", "oficial", ["Entrenamiento con armas", "Tiro con arco"], 0, "Estilos de combate y escaramuzas.", "crossed-swords"],
  ["Lenguas", "oficial", ["Leer y escribir"], 0, "Leer y hablar una lengua extranjera o antigua, indicada en el foco.", "talk"],
  ["Diplomacia", "oficial", ["Cortesía"], 0, "Relaciones interpersonales e internacionales.", "discussion"],
  ["Construcción", "oficial", ["Manitas"], 0, "Proyectos a gran escala: edificios y armas de asedio.", "stone-wall"],
  ["Bandidaje", "oficial", ["Soltura"], 0, "Robar, atracar y colocar mercancía robada.", "robber-mask"],
  ["Ingeniería", "maestro", ["Matemáticas avanzadas", "Construcción"], 1, "Materiales, formas de construcción y matemáticas.", "arch-bridge"],
  ["Gremio de mercaderes", "maestro", ["Tasar"], 0, "Ser miembro de un gremio y conocer sus reglas.", "trade"],
  ["Historia del mundo", "maestro", ["Historia"], 1, "Pueblos, lugares y eventos del pasado.", "world"],
  ["Astronomía", "maestro", ["Orientación"], 1, "Estrellas, cuerpos celestes y sus movimientos.", "spyglass"],
  ["Esoterismo místico", "maestro", ["Sabiduría antigua", "Religión"], 0, "Leer portentos y presagios por la astronomía y otros medios mágicos.", "all-seeing-eye"],
  ["Alquimia", "maestro", ["Botica", "Metalurgia"], 1, "Propiedades secretas de los materiales y sus combinaciones.", "round-bottom-flask"],
  ["Cirugía", "maestro", ["Medicina"], 1, "Abrir el cuerpo para arreglar y curar males internos.", "scalpel"],
  ["Teología", "maestro", ["Religión"], 1, "Historia religiosa, lo divino, los santos y los ángeles.", "holy-symbol"],
  ["Tácticas de guerra", "maestro", ["Entrenamiento militar"], 0, "Estrategia a gran escala: unidades, posiciones y terreno.", "rally-the-troops"],
  ["Lenguas antiguas", "maestro", ["Lenguas"], 1, "Una lengua olvidada que ya no se habla.", "stone-tablet"],
  ["Liderazgo", "maestro", ["Diplomacia"], 0, "Tratar con la gente e inspirarla, de un par de personas a un ejército.", "vertical-banner"],
  ["Derecho", "maestro", ["Diplomacia"], 1, "Leyes seculares y canónicas, tribunales y gobierno.", "gavel"],
  ["Mundo criminal", "maestro", ["Diplomacia", "Bandidaje"], 0, "Organizaciones criminales, sus contactos y las artes del latrocinio.", "hooded-assassin"]
].map(([nombre, nivel, requisitos, docta, texto, glifo]) => ({ nombre, nivel, requisitos, docta: !!docta, texto, glifo }));
export const habilidad = n => HABILIDADES.find(h => h.nombre === n);
/** Se puede tener varias veces con focos distintos y subir de nivel (12). */
export const CON_FOCO = ["Arte", "Artesanía"];

/** Clases (6-10). `elige`: [nivel, cantidad, solo doctas]; `extra` puede ofrecer alternativas. */
export const CLASES = {
  guerrero: { label: "Guerrero", pag: 6, tinta: "#7a2718", glifo: "visored-helm", texto: "Entrenado para combatir, por oficio o por necesidad.", mods: { combate: 20, cuerpo: 10, miedo: 20 }, heridas: 1, penaliza: 10,
    iniciales: [["Entrenamiento con armas", "Tiro con arco"]], elige: [], extra: [[["aprendiz", 3]]], monedas: "1d10 * 10",
    porque: ["Encontraste armas y armadura en un cadáver y te las quedaste.", "Oíste demasiados cuentos de gloria y se convirtió en tu sueño.", "Siempre quisiste pelear y se te daba bien.", "Necesitabas vengar el asesinato de un ser querido. ¿Quién fue?", "Te reclutaron."] },
  mercader: { label: "Mercader", pag: 7, tinta: "#2f4d2c", glifo: "coins", texto: "Tendero, buhonero errante o comerciante de la Ruta del Demonio.", mods: { presencia: 20, cuerpo: 10, miedo: 10, cordura: 5, resolucion: 5 }, heridas: 0,
    iniciales: [["Matemáticas"], ["Regatear"]], elige: [], extra: [[["aprendiz", 2]], [["oficial", 1]]], monedas: "3d10 * 10",
    porque: ["Huiste con unos actores, pero no tenías otros talentos.", "Aprendiste el oficio de un pariente. ¿Quién era?", "Encontraste un carro con mercancías y empezaste una nueva vida.", "Era el oficio de tus padres, que murieron en una plaga.", "Te gusta tratar con la gente y hacer contactos."] },
  erudito: { label: "Erudito", pag: 8, tinta: "#26364f", glifo: "spell-book", texto: "Formado en artes y ciencias, con una habilidad docta a nivel maestro.", mods: { intelecto: 20, cordura: 20, resolucion: 10 }, heridas: 0,
    iniciales: [["Leer y escribir"], ["Matemáticas"]], elige: [], extra: [[["maestro", 1, true]]], monedas: "2d10 * 10",
    porque: ["Un benefactor secreto pagó tus estudios.", "Fuiste autodidacta.", "El Maestro mismo te iluminó por voluntad divina.", "Fuiste aprendiz de un maestro erudito para saldar una deuda.", "Tu ficha salió en la lotería de un gremio de sabios."] },
  clerigo: { label: "Clérigo", pag: 9, tinta: "#4b4235", glifo: "prayer", texto: "Iniciado en la fe, conoce oraciones que alteran la realidad e invocan a santos y ángeles.", mods: { intelecto: 5, presencia: 10, miedo: 10, fe: 25 }, heridas: 0,
    iniciales: [["Leer y escribir"], ["Religión"]], elige: [], extra: [[["aprendiz", 2]]], monedas: "1d10 * 10",
    porque: ["Un ángel con el que te encontraste te inspiró.", "Asumiste la vida religiosa al morir todos los clérigos de tu pueblo.", "Temías por el destino de tu alma. ¿Por qué?", "Tu amo y señor te forzó a ingresar en el servicio religioso.", "Tras una tragedia que azotó a tu familia, solo la Iglesia se apiadó de vosotros."] },
  campesino: { label: "Campesino", pag: 10, tinta: "#5d3a1c", glifo: "scythe", texto: "Labriegos y artesanos: la base de la sociedad.", mods: { combate: 5, fuerza: 10, agilidad: 10, cuerpo: 5, resolucion: 10 }, heridas: 1,
    iniciales: [], elige: [["aprendiz", 3]], extra: [[["oficial", 1]]], monedas: "1d5 * 10",
    porque: ["Despertaste sin recuerdos de tu vida anterior.", "Un proceso legal, secular o religioso, te forzó a trabajar con las manos.", "Tu forma anterior de ganarte la vida fue destruida por completo. ¿Cómo?", "Odiabas tu trabajo anterior. ¿Por qué?", "Es una penitencia autoimpuesta para escapar de un pasado pecaminoso."] }
};

/** Vicios (11). `tira`: rasgo que se salva cuando asoma el vicio. */
export const VICIOS = [
  ["Lujuria", "Tiras todas las salvaciones con desventaja cuando te tientan en situaciones amatorias.", null],
  ["Pereza", "Cuando el grupo descansa, salvación de Resolución o decides no hacer nada.", "resolucion"],
  ["Ira", "No puedes destrabarte de un combate sin una salvación de Resolución.", "resolucion"],
  ["Blasfemia", "Cuando te desesperas, los compañeros que puedan oírte hacen salvaciones de Fe.", "fe"],
  ["Soberbia", "Con un fallo crítico en una tirada de habilidad, salvación de Resolución o pierdes 1 punto de ella.", "resolucion"],
  ["Envidia", "Cuando un compañero tiene un éxito crítico en una tirada de habilidad, salvación de Resolución o pierdes 1 punto de ella.", "resolucion"],
  ["Avaricia", "Cuando gastas dinero o entregas algo de valor, salvación de Resolución o pierdes 1 punto de ella.", "resolucion"],
  ["Adicción", "Cuando usas drogas o bebes alcohol, salvación de Resolución o te tomas otra dosis.", "resolucion"],
  ["Gula", "Cuando estás comiendo, salvación de Resolución o consumes una ración extra.", "resolucion"],
  ["Cobardía", "No puedes trabarte en combate si no pasas una salvación de Resolución.", "resolucion"]
].map(([nombre, reaccion, tira]) => ({ nombre, reaccion, tira }));
/** Vicios que restan 1 de Resolución al fallar su salvación. */
export const VICIO_RESTA = ["Soberbia", "Envidia", "Avaricia"];

const F = "fuerza", A = "agilidad", I = "intelecto", C = "combate", P = "presencia", CU = "cuerpo", M = "miedo", CO = "cordura", R = "resolucion", FE = "fe", S = "salud", X = "elegir";
const AR = "Artesanía", EA = "Entrenamiento con armas", LE = "Leer y escribir";
/** Oficio previo, 1d100 de 00 a 99 (16-17): [trabajo, habilidades (a elegir una), atributo, salvación, foco] */
export const OFICIOS = [
  ["Verdugo", [EA], F, CU], ["Herrero", [AR], F, R], ["Tejedor", [AR], A, CO], ["Cazador", ["Tiro con arco"], A, M], ["Panadero", [AR], S, R], ["Artista", ["Arte"], P, CO], ["Guardia", [EA], C, CU], ["Curtidor", [AR], F, CU], ["Notario", [LE], I, CO], ["Carretero", [AR], A, CU],
  ["Alfarero", [AR], A, R], ["Caballero", ["Entrenamiento militar"], C, M], ["Barquero", ["Pilotar"], F, M, "agua"], ["Minero", [AR], F, CU], ["Fabricante de armaduras", [AR], F, R], ["Molinero", [AR], F, CU], ["Granjero", ["Agricultura"], S, CO], ["Techador", ["Soltura"], A, M], ["Vidriero", [AR], A, R], ["Carnicero", ["Soltura"], S, CU],
  ["Comerciante", ["Regatear", "Matemáticas"], P, CO], ["Barbero", ["Primeros auxilios"], A, R], ["Tendero", ["Regatear"], P, R], ["Escudero", ["Cortesía"], A, R], ["Escriba", [LE], I, CO], ["Marinero", ["Pilotar"], F, CU, "agua"], ["Herborista", ["Herbología"], I, CU], ["Armero", ["Herrería"], F, R], ["Zapatero", [AR], A, R], ["Pastor", ["Manejar animales"], F, M],
  ["Cordelero", [AR], A, CO], ["Abogado", [LE], I, R], ["Vinatero", [AR], I, CU], ["Astrólogo", ["Sabiduría antigua"], I, CO], ["Cervecero", [AR], F, CU], ["Fabricante de arcos", [AR], F, R], ["Boticario", ["Herbología"], I, CO], ["Prestamista", ["Matemáticas"], I, M], ["Intermediario", ["Matemáticas"], P, M], ["Carpintero", [AR], A, CU],
  ["Pescador", ["Cazar y pescar"], S, M], ["Cantero", [AR], F, CU], ["Fabricante de velas", [AR], A, CU], ["Mayordomo", ["Cortesía"], P, R], ["Médico", ["Medicina"], I, R], ["Sastre", [AR], A, CO], ["Tonelero", [AR], F, CU], ["Orfebre", [AR], A, M], ["Bufón", ["Arte"], A, CO], ["Tintorero", [AR], A, CU],
  ["Cartógrafo", ["Arte"], A, M], ["Mercenario", [EA], C, M], ["Paje", ["Cortesía"], P, CO], ["Guardabosques", ["Supervivencia"], F, R], ["Soldado", [EA], C, CO], ["Cerrajero", [AR], A, M], ["Posadero", ["Matemáticas"], P, R], ["Contrabandista", ["Bandidaje"], C, CU], ["Actor", ["Arte"], P, CU], ["Poeta", ["Arte"], I, M],
  ["Malabarista", ["Soltura"], A, CU], ["Acróbata", ["Soltura"], A, M], ["Músico", ["Arte"], A, CO, "música"], ["Entrenador de animales", ["Manejar animales"], P, CU], ["Cantante", ["Arte"], P, M, "cantar"], ["Lutier", ["Arte"], A, CO], ["Abad", ["Religión"], P, FE], ["Halconero", ["Manejar animales"], A, R], ["Mozo de cuadra", ["Manejar animales"], F, CU], ["Anacoreta", ["Religión"], I, CU],
  ["Cocinero", [AR], F, CU], ["Preboste", ["Matemáticas"], I, CO], ["Dramaturgo", [LE], I, M], ["Fraile", ["Religión"], I, FE], ["Monje", [LE], F, FE], ["Cantor", ["Arte"], P, FE, "cantar"], ["Sacristán", ["Regatear"], I, FE], ["Obispo", ["Religión", "Cortesía"], P, FE], ["Vicario", [LE], P, FE], ["Arquero", ["Tiro con arco"], C, CU],
  ["Grabador", [LE], A, CO], ["Portaantorchas", ["Saber local"], A, CU], ["Carbonero", ["Saber local"], F, CU], ["Fundidor", ["Manitas"], F, CU], ["Arquitecto", ["Arte"], I, CO], ["Cazador de ratas", ["Soltura"], A, CU], ["Pregonero", ["Saber local"], P, M], ["Conductor de carromato", ["Pilotar"], A, CU, "tierra"], ["Alguacil", [EA], P, M], ["Herrero de reliquias", ["Herrería"], A, R],
  ["Grabador de reliquias", [AR], A, FE], ["Desarticulador de reliquias", [AR], F, FE], ["Guardia de caravana", [EA, "Tiro con arco"], C, CU], ["Peregrino", ["Saber local"], X, R], ["Quesero", [AR], F, R], ["Inscriptor de oraciones", [AR], I, FE], ["Flagelante", ["Primeros auxilios"], S, FE], ["Sacerdote guerrero", [EA], C, FE], ["Perseguidor de demonios", ["Religión"], I, R], ["Inquisidor", ["Religión"], X, FE]
].map(([nombre, habilidades, atributo, salvacion, foco], i) => ({ n: i, nombre, habilidades, atributo, salvacion, foco: foco ?? (["Arte", AR, "Herrería"].includes(habilidades[0]) ? nombre.toLowerCase() : "") }));

/** Trasfondo, 1d20 (18). */
export const TRASFONDOS = [
  { texto: "Te abandonaron en los bosques de niño.", beneficio: "Habilidad de supervivencia", defecto: "-5 a Presencia", mods: { presencia: -5 }, habilidad: "Supervivencia" },
  { texto: "Asesinaste a un amigo de la infancia por accidente.", beneficio: "+5 a Resolución y Cordura", defecto: "+1 al Pesar mínimo", mods: { resolucion: 5, cordura: 5 }, pesar: 1 },
  { texto: "Te pillaron robando y te pusieron en el cepo.", beneficio: "+5 a Agilidad y Resolución", defecto: "Tatuaje de ladrón en una oreja", mods: { agilidad: 5, resolucion: 5 } },
  { texto: "Fuiste expulsado del clero por tus ideas y enseñanzas heréticas.", beneficio: "+5 a Intelecto y Fe", defecto: "La inquisición te busca", mods: { intelecto: 5, fe: 5 } },
  { texto: "Te hiciste bandido para poder sobrevivir.", beneficio: "+5 a Fuerza y Agilidad", defecto: "Algunos saben que fuiste un bandido", mods: { fuerza: 5, agilidad: 5 }, bandido: true },
  { texto: "Eres un noble caído en desgracia por las maniobras de una familia rival.", beneficio: "+10 a Presencia", defecto: "Esa familia sigue confabulando", mods: { presencia: 10 } },
  { texto: "Uno de tus padres fue un caballero de la Iglesia.", beneficio: "+10 a Combate", defecto: "Un demonio te conoce", mods: { combate: 10 } },
  { texto: "Dejaste tu familia de joven para ser aprendiz.", beneficio: "Una habilidad de artesanía sube a oficial", defecto: "-5 a Miedo", mods: { miedo: -5 }, artesania: true },
  { texto: "Te encerraron por un crimen que quizá cometiste o no.", beneficio: "+5 a Combate y Miedo", defecto: "Algunos saben que fuiste un convicto", mods: { combate: 5, miedo: 5 }, bandido: true },
  { texto: "Tus padres eran profesores.", beneficio: "+10 a Intelecto", defecto: "-5 a Cuerpo", mods: { intelecto: 10, cuerpo: -5 } },
  { texto: "Fuiste poseído o exorcizado previamente.", beneficio: "+5 a Fuerza y Miedo", defecto: "-5 a Cuerpo", mods: { fuerza: 5, miedo: 5, cuerpo: -5 } },
  { texto: "Te criaron actores ambulantes.", beneficio: "+5 a Presencia y Agilidad", defecto: "-5 a Cordura", mods: { presencia: 5, agilidad: 5, cordura: -5 } },
  { texto: "Eres un sectario o sacerdote oscuro reformado.", beneficio: "Sabes información de sectas esotéricas", defecto: "Algunos saben que fuiste un sectario", mods: {} },
  { texto: "Uno de tus padres era sirviente de una familia noble.", beneficio: "Empiezas con 100 monedas más", defecto: "Se rumorea que robabais", mods: {}, monedas: 100 },
  { texto: "Unos bandidos mataron a tu cónyuge o familia.", beneficio: "+5 a Miedo y Resolución", defecto: "+1 al Pesar mínimo", mods: { miedo: 5, resolucion: 5 }, pesar: 1 },
  { texto: "Fuiste el escudero de un caballero famoso.", beneficio: "+5 a Combate y Cuerpo", defecto: "-5 a Presencia", mods: { combate: 5, cuerpo: 5, presencia: -5 } },
  { texto: "Sobreviviste a una plaga.", beneficio: "Inmune a las plagas", defecto: "-5 a Cuerpo", mods: { cuerpo: -5 } },
  { texto: "De niño sobreviviste a una hambruna.", beneficio: "+5 a Resolución y Fe", defecto: "-5 a Fuerza", mods: { resolucion: 5, fe: 5, fuerza: -5 } },
  { texto: "Eres veterano de la guerra de la Resurgencia (debes ser mayor de 35).", beneficio: "+5 a Combate y Miedo", defecto: "+1 al Pesar mínimo", mods: { combate: 5, miedo: 5 }, pesar: 1 },
  { texto: "Fuiste testigo de la posesión demoníaca de un familiar.", beneficio: "+5 a Intelecto y Fe", defecto: "-5 a Cordura", mods: { intelecto: 5, fe: 5, cordura: -5 } }
];

/* Kits, 1d5 (19). Texto: objeto suelto · {a}: arma del compendio · {p}: protección [nombre, PA] · {e}: equipo del compendio */
const a = (n, dano, como) => ({ a: n, dano, como }), p = (n, pa) => ({ p: n, pa }), o = (n, cantidad = 1) => ({ o: n, cantidad });
export const KITS = {
  guerrero: [
    [a("Espada (cortante)"), p("Escudo", 1), p("Armadura de cuero", 3), o("Odre (agua)"), o("Mirrosh")],
    [a("Arco largo"), p("Armadura de cuero", 3), o("Vendas", 3), a("Daga"), o("Mochila")],
    [a("Lanza"), a("Honda"), p("Cota de malla", 5), o("Capa encerada"), o("Libro andrajoso")],
    [a("Hacha de batalla"), p("Cota de malla", 5), o("Capa encerada"), o("Antorcha", 2), o("Anillo de plata")],
    [a("Maza"), p("Armadura de cuero", 3), p("Escudo", 1), o("Relicario (sencillo)")]],
  mercader: [
    [p("Chaleco de calidad", 1), o("Carrillo de mano"), o("Gorra de cuero", 4), o("Guantes de cuero", 5)],
    [p("Ropa de lino", 1), o("Burro"), o("Mochila"), o("Gancho metálico decorativo", 14)],
    [p("Armadura de cuero", 3), o("Carro"), o("Burro"), o("Urna de barro grande", 4), o("Cofre pequeño")],
    [p("Ropa de viaje", 1), o("Estatuilla de santo de hueso", 11), o("Mochila"), o("Saco")],
    [p("Túnicas", 1), o("Flauta de madera"), a("Bastón"), o("Vasija de cobre", 8), o("Mochila")]],
  erudito: [
    [p("Túnica de calidad", 1), o("Lupa"), o("Cuaderno de bocetos"), o("Lápiz")],
    [p("Túnica de viaje", 1), o("Balanza y pesas"), o("Libro de poemas")],
    [p("Ropa raída", 1), o("Esfera armilar"), o("Telescopio")],
    [p("Ropa de lana", 1), o("Catalejo"), o("Pergaminos en blanco"), o("Vela", 3)],
    [p("Ropa bonita", 1), o("Cuadrante"), o("Tinta y pluma"), o("Cuaderno")]],
  clerigo: [
    [p("Túnica de viaje", 1), o("Agua bendita"), o("Relicario (sencillo)")],
    [p("Vestimentas", 1), o("Libro de destierro"), o("Incienso purificador", 3)],
    [p("Hábito", 1), o("Burro"), a("Bastón"), o("Filosueño"), o("Incensario (sencillo)")],
    [p("Vestimentas", 1), o("Incensario (sencillo)"), a("Bastón"), o("Mirrosh")],
    [p("Túnicas de calidad", 1), o("Libro de cánticos"), o("Incienso ceremonial", 3)]],
  campesino: [
    [o("Vasija de encurtidos", 2), o("Cuerda (15 m)"), p("Túnica de cáñamo", 1), a("Látigo")],
    [o("Patatas (3 kg)"), p("Delantal de cuero", 3), a("Pala", "1d5", "Garrote"), o("Yesca y pedernal")],
    [o("Nabos (2 kg)"), a("Pala", "1d5", "Garrote"), p("Ropa tosca", 1), a("Daga")],
    [o("Rueda de queso (5 kg)"), p("Chaleco de lana", 2), a("Azada", "1d10", "Garrote")],
    [o("Salchicha seca", 10), a("Bastón"), p("Ropa de lana", 1)]],
  bandido: [
    [p("Armadura de cuero", 3), o("Ganzúas"), a("Ballesta"), o("Polvo de carbón")],
    [p("Armadura de cuero", 3), o("Gancho de escalada"), o("Cuerda (15 m)"), a("Daga")],
    [p("Cota de malla", 5), o("Herramientas de ladrón"), o("Saco", 3), a("Daga"), a("Garrote")],
    [p("Ropa negra", 1), o("Kit de disfraz"), a("Espada (cortante)"), o("Túnica de sacerdote")],
    [p("Ropa negra", 1), o("Lima de metal"), a("Palanca", "1d5", "Garrote"), o("Kit de trampas")]]
};

export const TIPOS_DANO = { contundente: "Contundente", cortante: "Cortante", perforante: "Perforante", fuego: "Fuego y explosivos", masivo: "Masivo" };
/** Alcances en pasos (42); un paso «nos vale» como un metro. */
export const ALCANCES = { adyacente: ["Adyacente", 5], piedra: ["A tiro de piedra", 30], arco: ["A tiro de arco", 280], fuera: ["Fuera de alcance", Infinity] };

/** Armas (guarda, 20-21). */
export const ARMAS = [
  { n: "Arco largo", d: "1d10", al: ["piedra", "arco"], c: 60, t: ["perforante"], m: 2, ign: 3, hab: "Tiro con arco", e: "A distancia. Ignora 3 de PA.", g: "bow-arrow" },
  { n: "Arma de asta", d: "1d10 + 1d5", al: ["adyacente", "adyacente"], c: 30, t: ["cortante"], m: 2, ign: 2, agi: -1, e: "(D) en tiradas de Agilidad en combate. Ignora 2 de PA.", g: "halberd" },
  { n: "Ballesta", d: "1d10", al: ["piedra", "arco"], c: 75, t: ["perforante"], m: 2, ign: 2, hab: "", e: "A distancia. Ignora 2 de PA. No es necesaria la habilidad Tiro con arco.", g: "crossbow" },
  { n: "Bastón", d: "1d5", al: ["adyacente", "adyacente"], c: 10, t: ["contundente"], m: 2, agi: 1, e: "(V) en tiradas de Agilidad en combate.", g: "wood-stick" },
  { n: "Daga", d: "1d5", al: ["adyacente", "piedra"], c: 10, t: ["cortante", "perforante"], m: 1, explota: true, e: "Cuerpo a cuerpo y a distancia. Explota: si sale un 5, vuelve a tirar el daño.", g: "plain-dagger" },
  { n: "Dardo", d: "1d5", al: ["piedra", "piedra"], c: 8, t: ["perforante"], m: 1, rompeMax: true, cant: 5, e: "Se rompe si hace daño máximo. El coste es de cinco.", g: "dart" },
  { n: "Espada (cortante)", d: "1d10", al: ["adyacente", "adyacente"], c: 35, t: ["cortante"], m: 2, bono: 1, e: "+1 de daño.", g: "broadsword" },
  { n: "Espada (perforante)", d: "1d10", al: ["adyacente", "adyacente"], c: 40, t: ["perforante"], m: 1, ign: 1, e: "Ignora 1 de PA.", g: "stiletto" },
  { n: "Garrote", d: "1d5", al: ["adyacente", "adyacente"], c: 3, t: ["contundente"], m: 1, rompeMax: true, e: "Se rompe si hace daño máximo.", g: "wood-club" },
  { n: "Guadaña de guerra", d: "1d10 + 1d5", al: ["adyacente", "adyacente"], c: 25, t: ["cortante"], m: 2, ign: 1, agi: -1, e: "(D) en tiradas de Agilidad en combate. Ignora 1 de PA.", g: "scythe" },
  { n: "Hacha de batalla", d: "1d10", al: ["adyacente", "adyacente"], c: 35, t: ["cortante"], m: 2, ign: 2, e: "Ignora 2 de PA.", g: "battle-axe" },
  { n: "Hacha de mano", d: "1d10", al: ["adyacente", "piedra"], c: 25, t: ["cortante"], m: 1, ign: 1, e: "Ignora 1 de PA. Sirve como arma arrojadiza a tiro de piedra (42).", g: "hatchet" },
  { n: "Honda", d: "1d5", al: ["piedra", "arco"], c: 2, t: ["contundente"], m: 1, e: "", g: "sling" },
  { n: "Lanza de caballería", d: "2d10", al: ["adyacente", "adyacente"], c: 10, t: ["perforante"], m: 1, rompe50: true, e: "Descabalga: el oponente debe pasar una tirada de Combate o cae. 50 % de posibilidades de romperse al golpear.", salva: "combate", g: "barbed-spear" },
  { n: "Lanza", d: "1d10", d2: "1d5", al: ["adyacente", "piedra"], c: 15, t: ["perforante"], m: 2, prepara: true, e: "1d10 cuerpo a cuerpo y 1d5 lanzada. Se puede preparar contra un oponente que cargue: 1d5 de daño adicional. A una mano si se usa con escudo.", g: "spear-hook" },
  { n: "Látigo", d: "1d5", al: ["piedra", "piedra"], c: 20, t: ["cortante"], m: 1, salva: "agilidad", e: "El objetivo cae si falla una tirada de Agilidad. Un asalto para levantarse.", g: "whip" },
  { n: "Martillo de guerra", d: "1d10", al: ["adyacente", "adyacente"], c: 45, t: ["contundente", "perforante"], m: 1, martillo: true, e: "-1 de PA extra al golpear (contundente) o ignora 2 de PA (perforante).", g: "warhammer" },
  { n: "Maza", d: "1d10", al: ["adyacente", "adyacente"], c: 30, t: ["contundente"], m: 1, merma: 1, e: "-1 de PA extra al golpear.", g: "flanged-mace" }
];

/** Tabla de Heridas y críticos (31). d: desventaja en esos rasgos; s: sangrado; p: Pesar; f: fuego. */
const h = (t, x = {}) => ({ t, ...x });
export const HERIDAS = {
  contundente: [h("Derribado.", { e: "derribado" }), h("Sin aliento: (D) a las acciones hasta pasar una salvación de Cuerpo.", { d: TODAS }), h("Moratones: (D) al usar esa extremidad 1d5 días."), h("Dedo(s) roto(s)."), h("Mano o pie roto."), h("Extremidad rota."), h("Contusión: (D) en tiradas mentales.", { d: MENTALES }), h("Costillas rotas y órganos dañados."), h("Hemorragia interna."), h("Fractura de columna o cráneo.")],
  cortante: [h("La sangre resbala: se te caen los objetos de las manos."), h("Cegado por la sangre: (D) en combate hasta limpiarse.", { d: ["combate"] }), h("Laceración: sangrado (1).", { s: 1 }), h("Laceración: sangrado (2).", { s: 2 }), h("Laceración: sangrado (2).", { s: 2 }), h("Mano o pie cercenado: sangrado (3).", { s: 3 }), h("Laceración y fractura: sangrado (4).", { s: 4 }), h("Extremidad cercenada: sangrado (5).", { s: 5 }), h("Laceración arterial: sangrado (6).", { s: 6 }), h("Laceración en pecho o cabeza.")],
  perforante: [h("Derribado.", { e: "derribado" }), h("Punción: sangrado (1).", { s: 1 }), h("Punción: sangrado (2).", { s: 2 }), h("Punción en el ojo: sangrado (2).", { s: 2 }), h("Punción: sangrado (3) y fragmentos.", { s: 3 }), h("Punción sucia: sangrado (3) e infección.", { s: 3, e: "infectado" }), h("Punción y extremidad fracturada: sangrado (4).", { s: 4 }), h("Punción profunda y costillas rotas: sangrado (5).", { s: 5 }), h("Punción pulmonar: sangrado (6).", { s: 6 }), h("Punción en corazón o cráneo.")],
  fuego: [h("Derribado.", { e: "derribado" }), h("Quemadura de 1.er grado: +1 Pesar.", { p: 1 }), h("Quemadura de 2.º grado: +2 Pesar.", { p: 2 }), h("Quemadura de 2.º grado en extremidad: (D) al usarla 1d5 días."), h("Quemadura de 3.er grado del 25 %: (D) a las tiradas de Cuerpo y Agilidad hasta curarte.", { d: ["cuerpo", "agilidad"] }), h("Quemadura de 3.er grado del 50 %: (D) a las acciones físicas hasta curarte.", { d: FISICAS }), h("Quemadura de 3.er grado del 75 %: (D) a las acciones físicas hasta curarte.", { d: FISICAS }), h("En llamas: 2d10.", { f: "2d10" }), h("En llamas: 3d10.", { f: "3d10" }), h("Quemaduras de 3.er grado en el 100 %.")],
  masivo: [h("Náuseas: (D) en la siguiente acción.", { d: TODAS }), h("Esguince: (D) al usar esa extremidad 1d5+2 días."), h("Dedo roto y sangrado (2).", { s: 2 }), h("Extremidad rota y sangrado (3).", { s: 3 }), h("Extremidad rota y sangrado (4).", { s: 4 }), h("Daño interno: sangrado (5).", { s: 5 }), h("Extremidad cercenada: sangrado (6).", { s: 6 }), h("Empalamiento: sangrado (7).", { s: 7 }), h("Evisceración: sangrado (8).", { s: 8 }), h("Daño corporal masivo: ¡muerto!", { e: "dead" })]
};
/** La celda «Menor» abarca del 2 al 4 y «Mayor», del 5 al 7. */
export const GRAVEDAD = ["N/A", "Menor", "Menor", "Menor", "Mayor", "Mayor", "Mayor", "Letal", "Letal", "Mortal"];

/** Desesperación, 1d20 (28). q: «se cura estando convaleciente». */
export const DESESPERACION = [
  { n: "Fuerzas recobradas", t: "(V) a todas las tiradas los siguientes 2d10 minutos. Reduce tu Pesar en 1d5.", v: [...TODAS, "resolucion", "fe"], baja: "1d5", dura: "2d10 minutos" },
  { n: "Intranquilo", t: "Recibes 1 de Pesar.", sube: "1" },
  { n: "Histérico", t: "Recibes 2 de Pesar. Los aliados próximos reciben 1 de Pesar.", sube: "2", aliados: 1 },
  { n: "Neurótico", t: "Todas las acciones tienen (D) los próximos 1d10 minutos. Tu mínimo de Pesar sube en 1 permanentemente.", d: [...TODAS, "resolucion", "fe"], min: 1, dura: "1d10 minutos" },
  { n: "Profecía", t: "Recibes 1d5 de Pesar y Fe.", sube: "1d5", fe: true },
  { n: "Crisis de fe", t: "No puedes beneficiarte de plegarias pronunciadas.", q: true, sinPlegarias: true },
  { n: "Enfermo", t: "Recibes una enfermedad: tira en la tabla de la p. 35.", enfermedad: true },
  { n: "Pérdida de confianza", t: "Pierdes el bonificador de una habilidad de tu elección.", q: true },
  { n: "Marcado", t: "Un diablillo incitador se te engancha durante 1d5 días y empieza a torcer tu mente.", dura: "1d5 días" },
  { n: "Desesperado", t: "Todos los críticos se convierten en pifias.", q: true, criticosPifia: true },
  { n: "Agotado", t: "Recibes el estado exhausto.", fatiga: 7 },
  { n: "Pérdida de resolución", t: "Todas las salvaciones de Resolución tienen (D).", d: ["resolucion"], q: true },
  { n: "Pérdida de fe", t: "Todas las salvaciones de Fe tienen (D).", d: ["fe"], q: true },
  { n: "Melancolía", t: "No respondes y te derrumbas durante 2d10 minutos. Reduce tu Pesar en 1d10.", baja: "1d10", dura: "2d10 minutos" },
  { n: "Mala conciencia", t: "Haz una salvación de Miedo cada asalto durante una aparición angélica.", q: true },
  { n: "Atribulado", t: "Haces las tiradas de desesperación con (D).", q: true, atribulado: true },
  { n: "Vicio adicional", t: "Tira en la tabla de vicios y recibes uno que no tuvieras ya.", vicio: true, q: true },
  { n: "Te conocen", t: "Es más probable que atraigas demonios porque ahora saben tu nombre.", q: true },
  { n: "Ataque al corazón", t: "Tus Heridas máximas se reducen en 1, quedas exhausto y tu Pesar mínimo aumenta permanentemente en 1.", heridas: -1, fatiga: 7, min: 1 },
  { n: "Poseído", t: "Una presencia maligna se retuerce en tu cuerpo, mente y alma. Es necesario un exorcismo en los siguientes 1d5 días.", e: "poseido", dura: "1d5 días" }
];

export const FATIGA = [["agilidad"], ["intelecto"], ["fuerza", "combate"], ["cordura"], ["cuerpo"], ["miedo"]]; // (32)

/** Estados de token. d y v: rasgos con desventaja y ventaja. */
export const ESTADOS = {
  derribado: { label: "Derribado", glifo: "falling", t: "En el suelo (31)." },
  cegado: { label: "Cegado", glifo: "blindfold", d: ["combate"], t: "(D) en tiradas de Combate (31, 75)." },
  paralizado: { label: "Paralizado", glifo: "stoned-skull", t: "No puede actuar." },
  sorprendido: { label: "Sorprendido", glifo: "surprised", t: "No actúa en el primer asalto (29)." },
  llamas: { label: "En llamas", glifo: "small-fire", t: "1d10 de daño por asalto hasta que se extinga (34)." },
  borracho: { label: "Borracho", glifo: "beer-stein", d: FISICAS, v: ["miedo", "cordura"], t: "(D) a tiradas de atributo físicas y (V) a salvaciones de Miedo y Cordura (34)." },
  infectado: { label: "Infección", glifo: "virus", t: "Recuperar Salud pide una salvación de Cuerpo con (D). A los tres días, (D) en tiradas mentales. A los cinco, 1d10 de daño al día (34)." },
  envenenado: { label: "Envenenado", glifo: "poison-bottle", t: "Según el veneno." },
  hambriento: { label: "Hambre", glifo: "bread-slice", d: TODAS, t: "Desde el cuarto día sin comer: (D) salvo Fe y Resolución (32)." },
  deshidratado: { label: "Deshidratado", glifo: "water-flask", d: ["agilidad", "intelecto", "cordura", "cuerpo"], t: "(D) a Agilidad, Intelecto, Cordura y Cuerpo (32)." },
  insolacion: { label: "Insolación", glifo: "sun", d: TODAS, t: "(D) salvo Fe y Resolución. Una Herida cada hora sin refugio (33)." },
  hipotermia: { label: "Hipotermia", glifo: "snowflake-1", d: TODAS, t: "(D) salvo Fe y Resolución. Una Herida cada hora sin refugio (33)." },
  poseido: { label: "Poseído", glifo: "imp-laugh", t: "Necesita un exorcismo (28, 48)." },
  dormido: { label: "Dormido", glifo: "night-sleep", t: "Dormido o inconsciente." },
  comatoso: { label: "Comatoso", glifo: "coma", t: "Un rasgo ha llegado a 0. Si cae un segundo, el paciente muere (32, 35)." },
  invisible: { label: "Invisible", glifo: "invisible", t: "Hace falta Fe suficiente para verlo." }
};

/** PX acumulados y PM que da cada nivel (47). */
export const PROGRESO = [[0, 0], [20, 20], [40, 20], [60, 20], [85, 21], [110, 22], [135, 23], [165, 24], [195, 25], [225, 26]];

/** Viaje en km por día (43). */
export const VIAJE = { pie: ["A pie", 13, 18, 23], carro: ["En carro", 12, 16, 20], carreta: ["En carreta", 16, 22, 28], montura: ["Montando", 20, 25, 35] };
export const PASOS = { normal: ["Normal", 0, null], rapido: ["Rápido", 1, "1d5"], intenso: ["Intenso", 2, "1d10"] };
const REP = "Cada tirada de reparación lleva 2 horas; ";
export const COMPLICACIONES = [
  { max: 2, pie: "Cansado: +1 en la tirada del día siguiente.", carro: "Traqueteo: +1 a la tirada del día siguiente.", carreta: "Traqueteo: +1 a la tirada del día siguiente.", montura: "Irritable: +1 a la tirada del día siguiente.", tiempo: "Ignóralo o pierde 1 hora durante el descanso." },
  { max: 4, pie: "Ampollas: +2 a la tirada del día siguiente.", carro: "Reparación menor: +2 a la tirada del día siguiente.", carreta: "Reparación menor: +2 a la tirada del día siguiente.", montura: "Cuidados adicionales: +2 a la tirada del día siguiente.", tiempo: "Ignóralo o pierde 2 horas durante el descanso." },
  { max: 6, pie: "Pie torcido (1d5 días de reposo).", carro: "Rueda rota (necesita reparaciones).", carreta: "Rueda rota (necesita reparaciones).", montura: "La montura se tuerce una pata (1d5 días de reposo).", tiempo: `${REP}hay que sacar éxito en 1.` },
  { max: 8, pie: "Esguince (2d5 días de reposo).", carro: "Avería grave (necesita reparaciones).", carreta: "Avería grave (necesita reparaciones).", montura: "La montura tiene un esguince (2d5 días de reposo).", tiempo: `${REP}hay que sacar éxito en 2.` },
  { max: 9, pie: "Pierna o brazo roto (huesos, p. 37).", carro: "Eje roto (necesita repuesto).", carreta: "Eje roto (necesita repuesto).", montura: "La montura se rompe el tobillo (hay que reemplazarla).", tiempo: `${REP}hay que sacar éxito en 2 y tener repuestos.` },
  { max: 99, pie: "Tira en la tabla de heridas (p. 31).", carro: "Carro destruido.", carreta: "Carreta destruida.", montura: "La montura muere.", tiempo: "" }
];

/** Encuentros, 1d100 de 00 a 99 (59): límite superior de cada tipo; null si no sale. */
export const ENCUENTROS = {
  lugares: { cavernas: "Cavernas", consagradas: "Ruinas consagradas", mazmorras: "Mazmorras", ruinas: "Ruinas", boca: "Boca del Infierno" },
  tipos: ["Animal", "Bandido", "Demonio", "Espíritu", "Soldado", "No muerto"],
  tabla: { cavernas: [24, 54, 59, 74, 79, 99], consagradas: [14, 45, null, 88, null, 99], mazmorras: [14, 25, 40, 56, 68, 99], ruinas: [9, 24, 34, 54, 69, 99], boca: [null, 4, 44, 54, 89, 99] },
  donde: { ciudad: ["Ciudad", 35, 15, "Gente vendiendo, viviendo, necesitando o robando."], camino: ["Camino", 25, 20, "Viajeros y cavernas", "cavernas"], aldea: ["Aldea", 15, 10, "Gente viviendo vidas sencillas."], campos: ["Campos", 15, 20, "Cavernas", "cavernas"], salvaje: ["Territorios salvajes", 30, 30, "Mazmorras", "mazmorras"] }
};

/** Enfermedades (35). */
export const ENFERMEDAD = {
  sintomas: ["Diarrea", "Dolor corporal", "Dolor de cabeza", "Estreñimiento", "Fiebre", "Infección", "Llagas", "Náuseas", "Sarpullidos", "Tos"],
  gravedad: ["molestias", "molestias", "molestias", "molestias", "seria", "seria", "seria", "debilitante", "debilitante", "mortal"],
  // [nombre, género y número]
  nombre: [["Ampollas", "fp"], ["Fiebre", "fs"], ["Flujo", "ms"], ["Forúnculos", "mp"], ["Mal", "ms"], ["Muerte", "fs"], ["Sudores", "mp"], ["Temblores", "mp"], ["Tos", "fs"], ["Viruela", "fs"]],
  apellido: ["ardiente", "azul", "corrupto", "danzante", "negro", "pulmonar", "rojo", "sangriento", "sudoroso", "tembloroso"],
  efecto: {
    molestias: { label: "Molestias", dias: "1d5 + 2", fatiga: 2, t: "2 de fatiga, que no se cura hasta recuperarse." },
    seria: { label: "Seria", dias: "1d5 + 5", fatiga: 3, t: "3 de fatiga, que no se cura hasta recuperarse." },
    debilitante: { label: "Debilitante", dias: "2d10 + 10", fatiga: 4, t: "4 de fatiga, que no se cura hasta recuperarse." },
    mortal: { label: "Mortal", dias: null, fatiga: 7, t: "Exhausto; no se cura. Al llegar un rasgo a 0, coma; con dos a 0, muerte." }
  }
};

export const TITULOS = ["Vasallo", "Soldado", "Senescal", "Mariscal", "Duque", "Príncipe", "Rey"];
/** Mejoras acumulativas por nivel de demonio (64). */
export const DEMONIO = [{}, { c: 10, i: 10, pa: 1, ee: 1 }, { d: 1, h: 1, ee: 1 }, { c: 10, pa: 1, ee: 1 }, { c: 10, d: 1, h: 1, ee: 1 }, { i: 20, pa: 1, h: 1, ee: 1 }, { c: 10, d: 1, pa: 1, h: 1, ee: 2 }];
export const DISTANCIA_BOCA = ["1,5 km", "8 km", "16 km", "24 km", "40 km", "56 km", "80 km"];

/** Poderes demoníacos (66-67): [nombre, efecto, salvación, daño, glifo] */
export const PODERES = [
  ["Adormecer", "Salvación de Cuerpo o pierdes 1d10 de Agilidad. Objetivo adicional por cada nivel impar.", "cuerpo", "", "knocked-out-stars"],
  ["Azote", "Látigo, cola o tentáculo. Tirada de Agilidad o dejas caer el arma o escudo (brazo) o te derriba (pierna).", "agilidad", "", "tentacle-strike"],
  ["Bola de fuego", "2d10 de daño a todos los que estén a tiro de piedra. Salvación de Cuerpo o prendes en llamas.", "cuerpo", "2d10", "fireball"],
  ["Congelar", "1d10 de daño, la mitad con una salvación de Cuerpo. +1d5 por nivel del demonio y objetivo adicional por cada nivel impar.", "cuerpo", "1d10", "frozen-body"],
  ["Grito", "A adyacentes y a tiro de piedra: 1d10 de daño, la mitad con una salvación de Miedo, y +1d5 de Pesar.", "miedo", "1d10", "screaming"],
  ["Enjambre", "Moscas, arañas o escarabajos: 1d5 de daño por asalto y (D) a Combate y Agilidad. Objetivo adicional por cada nivel impar.", "", "1d5", "fly"],
  ["Envolver", "1d5 de daño a PA y Salud por asalto (+1d5 por nivel). Tirada de Fuerza para escapar. Objetivo adicional por cada nivel impar.", "fuerza", "1d5", "octopus"],
  ["Estigmatizar", "Salvación de Fe o pierdes 1d10 de Presencia. Objetivo adicional por cada nivel impar.", "fe", "", "iron-mask"],
  ["Fundir", "Contra metales: pierdes 1d5 de PA o el daño de un arma se reduce en 1d5. Objetivo adicional por cada nivel impar.", "", "", "melting-metal"],
  ["Herir", "Toque que absorbe la vitalidad. Salvación de Fe o recibes una Herida (1d5+2 en la tabla).", "fe", "", "life-tap"],
  ["Hervir", "1d10 de daño, la mitad con una salvación de Cuerpo. Objetivo adicional por cada nivel impar.", "cuerpo", "1d10", "cauldron"],
  ["Llamas", "Chorro por manos, boca u ojos: 2d5 de daño. Uno adicional por cada nivel impar.", "", "2d5", "dragon-breath"],
  ["Marchitar", "Salvación de Resolución o recibes 1d5 de daño y pierdes 1d10 de Fuerza. Objetivo adicional por cada nivel impar.", "resolucion", "1d5", "dead-wood"],
  ["Mentiras", "Tirada de Intelecto o les das crédito. Tira 1d10: con 1-5 te marchas, con 6-10 atacas a los aliados.", "intelecto", "", "snake-tongue"],
  ["Pesadilla", "Salvación de Cordura o te pierdes 2d10 minutos en una pesadilla: solo gritas, lloras o pides clemencia.", "cordura", "", "evil-moon"],
  ["Ráfaga", "Ola de aire caliente: 1d5 de daño (+1d5 por nivel) y tirada de Agilidad o te derriba un asalto.", "agilidad", "1d5", "wind-slap"],
  ["Tragar", "1d5 de daño. Salvación de Resolución para actuar tragado; 1d10 de daño cada asalto hasta salir.", "resolucion", "1d5", "swallow"]
].map(([nombre, efecto, salva, dano, glifo]) => ({ nombre, efecto, salva, dano, glifo }));

/** Ataques del demonio durante un exorcismo, 1d5 (48). */
export const ATAQUE_EXORCISMO = [["miedo", "Vil cacofonía contra Miedo"], ["cordura", "Vil cacofonía contra Cordura"], ["resolucion", "Vil cacofonía contra Resolución"], ["fuerza", "Tirada de Fuerza contra quien le sujete las extremidades"], ["fuerza", "Tirada de Fuerza contra quien le sujete la cabeza"]];

/** Oficios de empleados, 1d20 (56): paga, combate, instinto, heridas; y motivación o secreto. */
export const EMPLEADOS = [["Arquero", 65, 65, 35, 2, "Fugitivo buscado"], ["Carpintero", 60, 40, 35, 2, "Deudas de juego"], ["Cazador", 50, 35, 30, 2, "Sobrecualificado"], ["Cocinero", 25, 20, 20, 2, "Noble de incógnito"], ["Ermitaño", 20, 35, 40, 3, "No cualificado"], ["Erudito", 15, 25, 25, 1, "Ladrón"], ["Escudero", 45, 45, 35, 2, "Asesino en un encargo"], ["Flagelante", 20, 20, 30, 1, "Sectario oscuro"], ["Herrero", 40, 20, 35, 1, "Poseído por un demonio"], ["Mercenario", 30, 15, 30, 1, "Infectado"], ["Monje", 35, 20, 30, 2, "Brujo/a"], ["Mozo de cuadra", 20, 20, 25, 2, "Habla con los demonios"], ["Músico", 40, 35, 25, 2, "Habla con los ángeles"], ["Pastor", 100, 10, 40, 1, "Cazador de recompensas"], ["Peregrino", 30, 25, 25, 2, "Sus padres necesitan dinero"], ["Portaantorchas", 65, 50, 35, 3, "Espía de la inquisición"], ["Pregonero", 20, 20, 25, 1, "Sirviente del Traidor"], ["Recluta", 20, 10, 45, 1, "Prisionero fugado"], ["Tejedor", 125, 65, 45, 3, "Ángel disfrazado"], ["Veterano", 25, 15, 20, 1, "Escapó de los Infiernos"]];

/** Santos patrones y reliquias, 1d20 (54): [santo, patronazgo, reliquia, poder, resonancia, datos] */
export const SANTOS = [
  ["Binjeer el Benevolente", "Curación", "Sangre victoriosa", "+3d5 de curación por vial", 4, { cura: "3d5" }], ["Peityr el Tallista", "Carpintería", "Falange", "+5 a carpintería", 2, { hab: "carpint" }], ["Merthwyn el Cantor", "Canción", "Lengua", "+5 a canto", 2, { hab: "cant" }], ["Ulek el Ahogado", "Molineros", "Varios huesos", "+5 a Cuerpo", 3, { mods: { cuerpo: 5 } }], ["Fedalin de Merone", "Lengua escrita", "Húmero (en un cetro metálico)", "+1d5 de daño a los demonios", 2, {}],
  ["Dunast el Herrero", "Herrería", "Mano", "+5 a herrería", 2, { hab: "Herrería" }], ["Jendaryn", "Navegación", "Calavera", "+5 a pilotar por mar", 2, { hab: "Pilotar" }], ["Dyszmare el Inocente", "Peregrinaciones y viajes", "Falanges del pie", "Vuelve a tirar un resultado de viaje", 3, {}], ["Canterina la Bella", "Carreteros", "Cincel", "+5 a manitas", 2, { hab: "Manitas" }], ["Rakhil de Bufarla", "Lenguaje y verdad", "Huesos carpianos", "+1 a lenguas", 4, {}],
  ["El Bendito Tomarre", "Sacrificio y humildad", "Cuenco de cobre", "+5 a Fe", 4, { mods: { fe: 5 } }], ["Mo-el", "Caza", "Puntas de flecha", "+5 a tiro con arco", 3, { hab: "Tiro con arco" }], ["Dalmin", "Cosechas", "Mano derecha", "+5 a agricultura", 2, { hab: "Agricultura" }], ["Mynn", "Maternidad y nacimiento", "Placenta seca", "+4 a Salud", 2, { mods: { salud: 4 } }], ["C’lara", "Conocimiento", "Cúbito", "+5 a Intelecto", 3, { mods: { intelecto: 5 } }],
  ["Scibyn", "Secretos y fórmulas", "Globo ocular en líquido", "+5 a sabiduría antigua", 3, { hab: "Sabiduría antigua" }], ["Tuelan y Tuelash", "Batallas y luchas", "Dientes y mandíbula", "+5 a combate cuerpo a cuerpo", 3, { mods: { combate: 5 } }], ["Gyrsonnat", "Ira", "Pluma negra", "+5 a Fuerza", 4, { mods: { fuerza: 5 } }], ["Daeghar", "Minas y lugares profundos", "Clavícula", "+5 a una salvación contra Miedo", 3, { mods: { miedo: 5 } }], ["Arevadah", "Combate", "Falanges", "+5 a Resolución", 4, { mods: { resolucion: 5 } }]
];
export const RITUALES = ["Quemar incienso.", "Recitar una oración.", "Lectura devocional diaria.", "Construir un santuario en miniatura con piedrecitas.", "Construir un tótem con ramas y hierba.", "Escribir palabras y quemar el papel.", "Orar sobre una comida e ingerirla.", "Dibujar un glifo sagrado en una piedra pequeña.", "Meditación matutina.", "Ofrenda de sangre propia."];
export const BONOS_SANTUARIO = ["La Resolución mínima sube a 5.", "La Fe mínima sube a 5.", "Bonificador de +5 a una habilidad relacionada con el dominio del santo.", "Cada noche recupera 1d5 puntos extra de Salud.", "El mínimo de un atributo al azar sube 5 puntos.", "El mínimo de una salvación al azar sube 5 puntos.", "Te recuperas de una enfermedad no mortal en la mitad del tiempo.", "Restas 1 de las tiradas de desesperación.", "Viajas 3 km más rápido de lo normal.", "Restas 1 de las tiradas en la tabla de Heridas."];

/** Ángeles (52-53). fe: requisito de los espectadores. */
export const ANGELES = [
  { n: "Ángel de la Curación", fe: 30, dominio: "Sanación y bienestar", dura: "", asalto: false }, { n: "Ángel de la Devastación", fe: 80, dominio: "Aniquilación", dura: "1d5", asalto: true, des: true }, { n: "Ángel de la Ira", fe: 75, dominio: "Guerra y batallas", dura: "1d10", asalto: true },
  { n: "Ángel de los Misterios", fe: 65, dominio: "Conocimiento oculto y secretos", dura: "" }, { n: "Ángel del Peregrinaje", fe: 55, dominio: "Viaje y movimiento", dura: "" }, { n: "Ángel de la Protección", fe: 35, dominio: "Protección y custodia", dura: "2d10", asalto: true }, { n: "Ángel de la Ruina", fe: 90, dominio: "Destrucción y renacimiento", dura: "", falla: true }
];

/** Localización del golpe, 1d10 (29, opcional). */
export const LOCALIZACION = ["la cabeza", "el torso", "el torso", "el torso", "el torso", "el torso", "el brazo izquierdo", "el brazo derecho", "la pierna izquierda", "la pierna derecha"];

export const CLASES_ESTADO = { herida: "Herida", enfermedad: "Enfermedad", desesperacion: "Desesperación", bendicion: "Bendición", otro: "Otro" };
export const CATEGORIAS = { animal: "Animales y bestias", gente: "Gente", demonio: "Demonios", infernal: "Soldados y bestias infernales", jinete: "Jinetes del vicio", espiritu: "Espíritus y fantasmas", angel: "Ángeles", aventura: "Aventuras" };
export const TIPOS_ITEM = { clase: "Clase", habilidad: "Habilidad", vicio: "Vicio", arma: "Arma", armadura: "Armadura", equipo: "Equipo", tatuaje: "Tatuaje de poder", plegaria: "Plegaria", reliquia: "Reliquia", santuario: "Santuario", protesis: "Prótesis", poder: "Poder", estado: "Estado" };

/** Qué automatiza cada poder: rasgo que salva y qué pasa. `siempre`: el daño entra aunque se salve; `porNivel`: +1d5 por nivel. */
export const EFECTO_PODER = {
  Adormecer: { clave: "cuerpo", pierde: { agilidad: "1d10" } }, Azote: { clave: "agilidad", cae: true }, "Bola de fuego": { clave: "cuerpo", dano: "2d10", tipo: "fuego", siempre: true, estado: "llamas" },
  Congelar: { clave: "cuerpo", dano: "1d10", mitad: true, porNivel: true }, Grito: { clave: "miedo", dano: "1d10", mitad: true, pesar: "1d5" }, Enjambre: { recibe: "1d5" }, Envolver: { clave: "fuerza", recibe: "1d5", porNivel: true },
  Estigmatizar: { clave: "fe", pierde: { presencia: "1d10" } }, Fundir: {}, Herir: { clave: "fe", herida: "1d5 + 2" }, Hervir: { clave: "cuerpo", dano: "1d10", mitad: true, tipo: "fuego" }, Llamas: { recibe: "2d5", tipo: "fuego" },
  Marchitar: { clave: "resolucion", dano: "1d5", pierde: { fuerza: "1d10" } }, Mentiras: { clave: "intelecto", falla: "Les da crédito: tira 1d10. Con 1-5 te marchas; con 6-10 atacas a los aliados." },
  Pesadilla: { clave: "cordura", falla: "Perdido 2d10 minutos en una pesadilla.", estado: "paralizado" }, Ráfaga: { clave: "agilidad", dano: "1d5", siempre: true, porNivel: true, cae: true }, Tragar: { clave: "resolucion", dano: "1d5", siempre: true, falla: "No puede actuar dentro del estómago." },
  "Vil cacofonía": { clave: "resolucion", dano: "1d5", pierde: { resolucion: "1" } }
};

/** Plegarias habladas (50). El efecto se aplica a quien pulsa «Recibir». */
export const HABLADAS = [
  { n: "No hay motivo para temer", k: "temer", l: "Mientras se recita", e: "Da ventaja a las salvaciones de Miedo.", dura: "Mientras se recite", v: ["miedo"] },
  { n: "No caigáis en el pesar", k: "evitaPesar", l: "1 asalto", e: "Con una salvación de Fe exitosa evita recibir Pesar.", dura: "1 hora" },
  { n: "Recios eran sus corazones", k: "recios", l: "2 asaltos", e: "+10 temporal a la Resolución.", dura: "1 hora", mods: { resolucion: 10 } },
  { n: "Hay solaz en la calidez de las escrituras", k: "solaz", l: "3 asaltos", e: "Un objetivo que se ofrezca duerme profundamente toda una noche (+5 a Salud).", dura: "8 horas", cura: 5 },
  { n: "Fuertes de manos y corazón", k: "fuertes", l: "2 asaltos", e: "+10 temporal a Combate.", dura: "2d5 asaltos", asaltos: "2d5", mods: { combate: 10 } },
  { n: "Auxilio en la palabra sagrada", k: "auxilio", l: "3 asaltos", e: "+10 temporal a Fe.", dura: "Media hora", mods: { fe: 10 } },
  { n: "Abundante en sabiduría y conocimiento", k: "abundante", l: "3 asaltos", e: "+10 temporal a Intelecto.", dura: "Media hora", mods: { intelecto: 10 } },
  { n: "Una mente hábil es una herramienta santa", k: "habil", l: "2 asaltos", e: "+10 temporal a una habilidad conocida.", dura: "1 hora", habilidad: 10 },
  { n: "Que esta luz sea un faro de verdad", k: "faro", l: "3 asaltos", e: "Muestra entidades invisibles y suma 1d5 niveles de fatiga a quien la recite.", dura: "Media hora", fatiga: "1d5" }
];
/** Plegarias escritas (49). */
export const ESCRITAS = [
  { n: "Firme", k: "firme", c: 300, e: "Resta 1 de las tiradas de desesperación." }, { n: "Poder", k: "poder", c: 200, e: "Inflige 1d5 puntos de daño extra a los demonios." },
  { n: "Bendito", k: "bendito", c: 350, e: "Suma 5 a Fe.", mods: { fe: 5 } }, { n: "Habilidad", k: "habilidad", c: 250, e: "Mejora una habilidad en 5 puntos: escribe cuál.", hab: 5 },
  { n: "Protección", k: "proteccion", c: 200, e: "+1 a PA a menos que la cinta sea destruida.", mods: { pa: 1 } }, { n: "Reliquia", k: "reliquia", c: "Gratis", e: "Contiene los poderes de la reliquia por la que se intercambió." },
  { n: "Salud", k: "salud", c: 250, e: "Ventaja en una tirada de enfermedad." }, { n: "Sagrado", k: "sagrado", c: 50, e: "Permite infligir daño a un demonio." }
];
