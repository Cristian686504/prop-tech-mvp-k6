/**
 * Soak Test — Carga sostenida por tiempo extendido
 *
 * Detecta memory leaks, degradación progresiva y problemas
 * de conexión bajo carga prolongada.
 * Cada HU define su duración y VUs en meta.profiles.soak.
 *
 * Para agregar una nueva HU: añadir huXXX a la línea export { ... }
 * y registrarlo en scenarios/index.js.
 */
import { buildOptions, aggregateSetupNeeds, aggregateCredentialNeeds } from '../helpers/scenario-builder.js';
import { provisionTokens, provisionCredentials } from '../helpers/setup.js';
import { huModules } from '../scenarios/index.js';

const PROFILE = 'soak';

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
