/**
 * Load Test — Todos los escenarios registrados
 *
 * Ejecuta cada HU con su perfil de carga definido en meta.profiles.load.
 * Los escenarios y umbrales se generan dinámicamente.
 *
 * Para agregar una nueva HU: añadir huXXX a la línea export { ... }
 * y registrarlo en scenarios/index.js.
 */
import { buildOptions, aggregateSetupNeeds } from '../helpers/scenario-builder.js';
import { provisionTokens } from '../helpers/setup.js';
import { huModules } from '../scenarios/index.js';

const PROFILE = 'load';

export const options = buildOptions(huModules, PROFILE);

export function setup() {
  const needs = aggregateSetupNeeds(huModules, PROFILE);
  const tokens = provisionTokens(needs);
  return { tokens, profile: PROFILE };
}

// ── 1 línea por HU ─────────────────────────────────────────────────
export { hu004, hu005 } from '../scenarios/index.js';
