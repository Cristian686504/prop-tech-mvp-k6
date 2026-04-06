/**
 * Stress Test — Punto de quiebre del sistema
 *
 * Escala más allá de los requisitos para encontrar el límite.
 * Cada HU define sus stages de escalamiento en meta.profiles.stress.
 * Los umbrales se relajan automáticamente (ver PROFILE_THRESHOLDS en scenario-builder).
 *
 * Para agregar una nueva HU: añadir huXXX a la línea export { ... }
 * y registrarlo en scenarios/index.js.
 */
import { buildOptions, aggregateSetupNeeds, aggregateCredentialNeeds } from '../helpers/scenario-builder.js';
import { provisionTokens, provisionCredentials } from '../helpers/setup.js';
import { huModules } from '../scenarios/index.js';

const PROFILE = 'stress';

export const options = buildOptions(huModules, PROFILE);

export function setup() {
  const needs = aggregateSetupNeeds(huModules, PROFILE);
  const tokens = provisionTokens(needs);
  const credNeeds = aggregateCredentialNeeds(huModules, PROFILE);
  const credentials = provisionCredentials(credNeeds);
  return { tokens, credentials, profile: PROFILE };
}

// ── 1 línea por HU ─────────────────────────────────────────────────
export { hu001, hu003, hu004, hu005 } from '../scenarios/index.js';
