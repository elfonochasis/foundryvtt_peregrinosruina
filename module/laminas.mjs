/**
 * Láminas, mapa y páginas del manual. El sistema no las distribuye: el director elige su PDF y se
 * recortan en su navegador a una carpeta de datos que comparten todos sus mundos.
 */
import { CLASES, ID, RUTA } from "./config.mjs";
import { pregunta } from "./tarjetas.mjs";
import { t, registraDatos } from "./i18n.mjs";

const CARPETA = `${ID}-laminas`;
const PAGINAS = 136;
/** nombre: [página del PDF, x, y, ancho, alto, cara: x, y, lado] en puntos. Aquí no hay imágenes, solo dónde están. */
export const RECORTES = {
  "clase-guerrero": [8, 8, 30, 218, 526, 50, 50, 130], "clase-mercader": [9, 186, 30, 224, 526, 40, 30, 130], "clase-erudito": [10, 8, 30, 222, 526, 45, 60, 130], "clase-clerigo": [11, 186, 30, 224, 526, 45, 70, 130], "clase-campesino": [12, 8, 30, 222, 526, 45, 50, 130]
};
/** Diarios: [título, primera y última página del PDF, solo director]. */
export const DIARIOS = [
  ["Manual: reglas", 4, 61, false], ["Manual: bestiario", 62, 84, true], ["Aventura: La capilla del Amanecer", 86, 89, true], ["Aventura: Mal despertar", 90, 95, true], ["Aventura: El festival de san Sangreshín", 96, 101, true], ["Aventura: Aquí vienen los salvadores", 102, 109, true],
  ["Aventura: La Señora de los Dolores", 110, 113, true], ["Aventura: Madre", 114, 121, true], ["Aventura: Dulces sueños", 122, 127, true], ["Aventura: Hermanas de piedra", 128, 129, true], ["Aventura: El pozo del deseo", 130, 133, true]
];
const Archivos = () => foundry.applications.apps.FilePicker.implementation;
const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
const webp = (c, nombre, q = 0.86) => new Promise((r, no) => c.toBlob(b => (b ? r(new File([b], nombre, { type: "image/webp" })) : no(new Error(t("peregrinosruina.UI.NoSePudoCrearNombre", { nombre })))), "image/webp", q));
const dos = n => String(n).padStart(3, "0");

/** Pinta páginas del PDF. `pasos`: función que recibe `pagina(n, escala)` → canvas. Devuelve false si no es el manual. */
export async function conPDF(archivo, pasos) {
  const lib = await import("../lib/pdfjs/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc = new URL("../lib/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  const url = URL.createObjectURL(archivo);
  const tarea = lib.getDocument({ url, verbosity: 0 });
  try {
    const pdf = await tarea.promise;
    if (pdf.numPages !== PAGINAS) return false;
    await pasos(async (n, scale) => {
      const p = await pdf.getPage(n), vista = p.getViewport({ scale }), c = lienzo(vista.width, vista.height);
      await p.render({ canvasContext: c.getContext("2d"), canvas: c, viewport: vista }).promise;
      p.cleanup();
      return c;
    });
    return true;
  } finally { await tarea.destroy(); URL.revokeObjectURL(url); }
}

export async function recortarLaminas(pagina, guarda) {
  const e = 3;
  for (const [nombre, [n, x, y, w, h, cx, cy, l]] of Object.entries(RECORTES)) {
    const c = await pagina(n, e);
    const entera = lienzo(w * e, h * e); entera.getContext("2d").drawImage(c, x * e, y * e, w * e, h * e, 0, 0, w * e, h * e);
    const cara = lienzo(400, 400); cara.getContext("2d").drawImage(c, (x + cx) * e, (y + cy) * e, l * e, l * e, 0, 0, 400, 400);
    await guarda([await webp(entera, `${nombre}.webp`), await webp(cara, `${nombre}-cara.webp`)], nombre);
  }
}
/** El mapa ocupa dos páginas enfrentadas (40-41). */
export async function montarMapa(pagina) {
  const a = await pagina(42, 4), b = await pagina(43, 4), c = lienzo(a.width + b.width, a.height), g = c.getContext("2d");
  g.drawImage(a, 0, 0); g.drawImage(b, a.width, 0);
  return c;
}

export async function importarManual() {
  const v = await pregunta({
    titulo: t("peregrinosruina.UI.ImportarDeTuManual"), ok: "Importar", icono: "fa-solid fa-book-open", ancho: 460,
    contenido: `<p>${t("peregrinosruina.UI.EligeTuPdfDelJuegoBasico")}</p><label class="pr-campo"><span>${t("peregrinosruina.UI.ArchivoPdf")}</span><input type="file" name="pdf" accept="application/pdf"></label>
      <label class="pr-check"><input type="checkbox" name="laminas" checked> ${t("peregrinosruina.UI.LaminasDeLasCincoClasesPara")}</label><label class="pr-check"><input type="checkbox" name="mapa" checked> ${t("peregrinosruina.UI.MapaDelMundoComoEscena")}</label><label class="pr-check"><input type="checkbox" name="aventuras" checked> ${t("peregrinosruina.UI.LasNueveAventurasComoDiariosPara")}</label><label class="pr-check"><input type="checkbox" name="reglas"> ${t("peregrinosruina.UI.ReglasYBestiarioComoDiarios")}</label>`
  });
  if (!(v?.pdf instanceof File) || !v.pdf.size) return;
  const FP = Archivos();
  await FP.createDirectory("data", CARPETA).catch(() => { /* ya existe */ });
  const sube = async f => { const r = await FP.upload("data", CARPETA, f, {}, { notify: false }); if (!r?.path) throw new Error(t("peregrinosruina.UI.NoSePudoGuardarNameComprueba", { name: f.name })); return r.path; };
  const diarios = DIARIOS.filter(([t]) => (t.startsWith("Aventura") ? v.aventuras : v.reglas));
  const total = (v.laminas ? 5 : 0) + (v.mapa ? 2 : 0) + diarios.reduce((s, [, a, b]) => s + b - a + 1, 0);
  let n = 0;
  const barra = ui.notifications.info(t("peregrinosruina.UI.AbriendoElManual"), { progress: true });
  const paso = message => barra.update?.({ pct: Math.min(1, ++n / Math.max(1, total)), message });
  try {
    const vale = await conPDF(v.pdf, async pagina => {
      if (v.laminas) {
        const hechas = [];
        await recortarLaminas(pagina, async (ficheros, nombre) => { for (const f of ficheros) await sube(f); hechas.push(nombre); paso(t("peregrinosruina.UI.Laminas")); });
        await game.settings.set(ID, "laminas", hechas);
        for (const a of game.actors.filter(x => x.type === "peregrino" && x._source.img.startsWith(RUTA))) await a.update({ img: `${CARPETA}/clase-${a.system.clase}.webp`, "prototypeToken.texture.src": `${CARPETA}/clase-${a.system.clase}-cara.webp` });
      }
      if (v.mapa) {
        const c = await montarMapa(pagina); paso("Mapa"); paso("Mapa");
        const src = await sube(await webp(c, "mapa.webp"));
        // v14 guarda el fondo en los niveles de la escena; v13, en la propia escena.
        const fondo = foundry.documents.BaseLevel ? { levels: [{ _id: "defaultLevel0000", name: t("peregrinosruina.UI.Mapa"), background: { src } }] } : { background: { src } };
        await Scene.implementation.create({ name: t("peregrinosruina.UI.MapaDelMundo"), width: c.width, height: c.height, padding: 0, grid: { type: 0 }, tokenVision: false, fog: { exploration: false }, ...fondo });
      }
      for (const [titulo, a, b, secreto] of diarios) {
        const pages = [];
        for (let p = a; p <= b; p++) { const src = await sube(await webp(await pagina(p, 2.2), `pag-${dos(p)}.webp`, 0.8)); pages.push({ name: t("peregrinosruina.UI.PaginaP", { p: p - 2 }), type: "image", src, title: { show: false }, sort: p * 1000 }); paso(titulo); }
        await JournalEntry.implementation.create({ name: titulo, pages, ownership: { default: secreto ? 0 : 2 } });
      }
    });
    if (!vale) return ui.notifications.warn(t("peregrinosruina.UI.NameNoPareceElManualSe", { name: v.pdf.name, PAGINAS }));
    ui.notifications.info(t("peregrinosruina.UI.ManualImportado"));
  } catch (err) { console.error("Peregrinos de la Ruina |", err); ui.notifications.error(err.message); }
  finally { ui.notifications.remove?.(barra); }
}

/** En un mundo nuevo se aprovechan las láminas que ya se importaron en otro. */
export async function buscarLaminas() {
  if (game.user !== game.users.activeGM || game.settings.get(ID, "laminas").length) return;
  const b = await Archivos().browse("data", CARPETA).catch(() => null);
  const ya = Object.keys(CLASES).map(k => `clase-${k}`).filter(n => b?.files.some(f => f.endsWith(`/${n}.webp`)));
  if (ya.length) await game.settings.set(ID, "laminas", ya);
}

registraDatos({ DIARIOS });
