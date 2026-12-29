import { ID } from "./config.mjs";
import { tirar } from "./tirada.mjs";
import { aviso } from "./tarjetas.mjs";

/** Iniciativa (29): quien pasa la tirada de Agilidad actúa antes que el enemigo; quien falla, después. */
export class PRCombat extends Combat {
  async rollInitiative(ids) {
    const cambios = [];
    for (const id of [].concat(ids)) {
      const c = this.combatants.get(id);
      if (!c?.isOwner || !c.actor) continue;
      let initiative = c.actor.system.primero ? 3 : 1;
      if (c.actor.type !== "criatura") {
        const r = await tirar(c.actor, c.actor.esPeregrino ? "agilidad" : "instinto", { titulo: "Iniciativa", rapido: true, tras: x => ({ lineas: [x.exito ? "Actúa antes que el enemigo." : "Actúa después del enemigo."] }) });
        if (!r) continue;
        initiative = r.exito ? 2 : 0;
      }
      cambios.push({ _id: id, initiative });
    }
    if (cambios.length) await this.updateEmbeddedDocuments("Combatant", cambios);
    return this;
  }

  /** Aguantar el ataque: en el asalto siguiente se actúa como si se hubiera pasado la tirada. */
  _sortCombatants(a, b) {
    const orden = c => (c.getFlag(ID, "aguanta") === c.parent?.round ? Math.max(2, c.initiative ?? 0) : c.initiative ?? -1);
    return orden(b) - orden(a) || (a.name ?? "").localeCompare(b.name ?? "") || (a.id > b.id ? 1 : -1);
  }

  _onUpdate(cambios, opciones, usuario) {
    if ("round" in cambios) this.setupTurns();
    super._onUpdate(cambios, opciones, usuario);
  }

  async startCombat() {
    await this.rollInitiative(this.combatants.filter(c => c.initiative === null && c.actor?.type === "criatura").map(c => c.id));
    const faltan = this.combatants.filter(c => c.initiative === null).map(c => c.name);
    if (faltan.length) ui.notifications.info(`Falta la iniciativa de ${faltan.join(", ")}.`);
    await super.startCombat();
    return this.#saltarSorprendidos();
  }

  async nextTurn() {
    await super.nextTurn();
    return this.#saltarSorprendidos();
  }

  async #saltarSorprendidos() {
    if (this.round === 1 && this.combatant?.getFlag(ID, "sorprendido") && this.turns.some(t => !t.getFlag(ID, "sorprendido"))) return this.nextTurn();
    return this;
  }

  async aguantar(c) {
    await c.setFlag(ID, "aguanta", this.round + 1);
    return aviso(c.actor, "Aguanta el ataque", "Atacará primero en el siguiente asalto.", { pag: 29 });
  }
}

/** Al empezar cada asalto, el cliente del director aplica sangrado y fuego y descuenta duraciones. */
export async function alCambiarCombate(combate, cambios, opciones) {
  if (!("round" in cambios) || cambios.round < 2 || opciones?.direction < 0 || game.user !== game.users.activeGM) return;
  for (const c of combate.combatants) {
    if (!c.actor || c.actor.statuses.has("dead")) continue;
    await c.actor.pasarAsalto();
    if (game.settings.get(ID, "sangradoAutomatico")) await c.actor.dolerse();
  }
}

/** El óleo matademonios dura todo un combate (23). */
export async function alAcabarCombate(combate) {
  if (game.user !== game.users.activeGM) return;
  for (const c of combate.combatants) {
    const untadas = c.actor?.itemTypes.arma.filter(a => a.system.oleo) ?? [];
    if (untadas.length) await c.actor.updateEmbeddedDocuments("Item", untadas.map(a => ({ _id: a.id, "system.oleo": false })));
  }
}

export function vestirRastreador(app, html) {
  const combate = app.viewed;
  if (!combate) return;
  for (const li of html.querySelectorAll("[data-combatant-id]")) {
    const c = combate.combatants.get(li.dataset.combatantId);
    const controles = li.querySelector(".combatant-controls");
    if (!c || !controles) continue;
    const boton = (icono, texto, activo, accion) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `inline-control combatant-control icon fa-solid ${icono}${activo ? " active" : ""}`;
      b.dataset.tooltip = texto;
      b.setAttribute("aria-label", texto);
      b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); accion(); });
      controles.prepend(b);
    };
    if (c.isOwner && combate.started && combate.combatant?.id === c.id) boton("fa-shield-heart", "Aguantar ataque: actuar primero el próximo asalto", c.getFlag(ID, "aguanta") === combate.round + 1, () => combate.aguantar(c));
    if (game.user.isGM && combate.round <= 1) {
      const s = !!c.getFlag(ID, "sorprendido");
      boton("fa-eye-slash", s ? "Sorprendido: no actúa en el primer asalto" : "Marcar como sorprendido", s, () => c.setFlag(ID, "sorprendido", !s));
      if (!s && c.actor?.esPeregrino) boton("fa-person-circle-question", "Sorpresa: tirada de Miedo", false, async () => { const r = await tirar(c.actor, "miedo", { titulo: "Sorpresa", rapido: true }); if (r && !r.exito) await c.setFlag(ID, "sorprendido", true); });
    }
  }
}
