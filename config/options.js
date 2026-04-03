// Configuración compartida — los escenarios y umbrales se generan
// dinámicamente en helpers/scenario-builder.js a partir de los módulos
// en scenarios/.
//
// Este archivo se mantiene como punto de referencia.
// Para personalizar perfiles o umbrales globales, editar:
//   helpers/scenario-builder.js  → PROFILE_THRESHOLDS, SUMMARY_TREND_STATS
//   scenarios/huXXX.js           → meta.thresholds, meta.profiles

export const summaryTrendStats = ['avg', 'p(90)', 'p(95)', 'p(99)', 'max'];