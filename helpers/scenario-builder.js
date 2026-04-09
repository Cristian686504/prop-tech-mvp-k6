/**
 * Construye las opciones de k6 (scenarios + thresholds) dinámicamente
 * a partir de los módulos HU registrados y el perfil de prueba.
 *
 * Uso:
 *   import { huModules } from '../scenarios/index.js';
 *   const opts = buildOptions(huModules, 'load');
 *
 * Para ejecutar un solo escenario:
 *   k6 run tests/load.test.js -e SCENARIO=hu005
 */

export const SUMMARY_TREND_STATS = ['avg', 'p(90)', 'p(95)', 'p(99)', 'max'];

// Umbrales globales por perfil (aplican a todos los escenarios)
const PROFILE_THRESHOLDS = {
  smoke:  { server_errors_5xx: ['count==0'], errors: ['rate<0.05'] },
  load:   { server_errors_5xx: ['count==0'], errors: ['rate<0.05'] },
  stress: { server_errors_5xx: ['count<10'],  errors: ['rate<0.15'] },
  soak:   { server_errors_5xx: ['count==0'], errors: ['rate<0.05'] },
};

/**
 * Genera el objeto `options` de k6 a partir de módulos HU y un perfil.
 *
 * @param {Array}  huModules  Array de módulos HU (cada uno con .meta)
 * @param {string} profile    'smoke' | 'load' | 'stress' | 'soak'
 * @returns {object}          { scenarios, thresholds, summaryTrendStats }
 */
export function buildOptions(huModules, profile) {
  const scenarios = {};
  const thresholds = Object.assign({}, PROFILE_THRESHOLDS[profile] || PROFILE_THRESHOLDS.load);
  const only = __ENV.SCENARIO;  // -e SCENARIO=hu004

  for (const hu of huModules) {
    const { meta } = hu;
    const profileConfig = meta.profiles[profile];
    if (!profileConfig) continue;

    const key = meta.id;
    if (only && key !== only) continue;

    if (profileConfig.executor === 'shared-iterations') {
      scenarios[key] = {
        executor: 'shared-iterations',
        vus: profileConfig.vus,
        iterations: profileConfig.iterations,
        exec: key,
      };
    } else {
      scenarios[key] = {
        executor: profileConfig.executor || 'ramping-vus',
        startVUs: 0,
        stages: profileConfig.stages,
        exec: key,
      };
    }

    // Umbral de latencia p95 por escenario
    const latP95 = meta.thresholds[profile]?.latencyP95;
    if (latP95) {
      thresholds[`http_req_duration{scenario:${key}}`] = [`p(95)<${latP95}`];
    }
  }

  return {
    scenarios,
    thresholds,
    summaryTrendStats: SUMMARY_TREND_STATS,
    setupTimeout: '10m',
  };
}

/**
 * Agrega las necesidades de setup de todos los módulos HU para un perfil.
 * Retorna el máximo requerido por rol.
 *
 * @param {Array}  huModules  Array de módulos HU
 * @param {string} profile    Perfil de prueba
 * @returns {object}          Ej: { LANDLORD: 50, TENANT: 1 }
 */
export function aggregateSetupNeeds(huModules, profile) {
  const needs = {};
  const only = __ENV.SCENARIO;

  for (const hu of huModules) {
    const { meta } = hu;
    if (only && meta.id !== only) continue;
    const huNeeds = meta.setupNeeds[profile];
    if (!huNeeds) continue;

    for (const role of Object.keys(huNeeds)) {
      needs[role] = Math.max(needs[role] || 0, huNeeds[role]);
    }
  }

  return needs;
}

/**
 * Agrega las necesidades de credenciales (credentialNeeds) de todos los módulos HU.
 * Retorna el máximo requerido por rol para provisionCredentials.
 *
 * @param {Array}  huModules  Array de módulos HU
 * @param {string} profile    Perfil de prueba
 * @returns {object}          Ej: { TENANT: 100 }
 */
export function aggregateCredentialNeeds(huModules, profile) {
  const needs = {};
  const only = __ENV.SCENARIO;

  for (const hu of huModules) {
    const { meta } = hu;
    if (only && meta.id !== only) continue;
    const huNeeds = meta.credentialNeeds?.[profile];
    if (!huNeeds) continue;

    for (const role of Object.keys(huNeeds)) {
      needs[role] = Math.max(needs[role] || 0, huNeeds[role]);
    }
  }

  return needs;
}
