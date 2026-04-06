/**
 * Smoke Test — Verificación básica de disponibilidad
 *
 * 1 VU, 1 iteración por HU. Valida que los endpoints responden
 * correctamente antes de ejecutar pruebas de carga.
 *
 * Para agregar una nueva HU: añadir huXXX a la línea export { ... }
 * y registrarlo en scenarios/index.js.
 */
import { buildOptions, aggregateSetupNeeds, aggregateCredentialNeeds } from '../helpers/scenario-builder.js';
import { provisionTokens, provisionCredentials } from '../helpers/setup.js';
import { huModules } from '../scenarios/index.js';

const PROFILE = 'smoke';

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
