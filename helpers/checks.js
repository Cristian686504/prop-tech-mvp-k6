import { check } from 'k6';
import { Rate, Counter } from 'k6/metrics';

export const errorRate = new Rate('errors');
export const serverErrors = new Counter('server_errors_5xx');

/**
 * Validación genérica de respuesta HTTP.
 * Cada módulo HU llama a esta función pasando sus criterios.
 *
 * @param {object} res   Respuesta de k6 http
 * @param {object} opts  { name, expectedStatus, maxLatency }
 * @returns {boolean}    true si todos los checks pasan
 */
export function checkAndTrack(res, opts) {
  const checks = {};

  checks[`${opts.name} — status ${opts.expectedStatus}`] =
    (r) => r.status === opts.expectedStatus;

  checks[`${opts.name} — sin error servidor`] =
    (r) => r.status < 500;

  checks[`${opts.name} — body no vacío`] =
    (r) => r.body && r.body.length > 0;

  if (opts.maxLatency) {
    checks[`${opts.name} — latencia < ${opts.maxLatency}ms`] =
      (r) => r.timings.duration < opts.maxLatency;
  }

  const ok = check(res, checks);
  errorRate.add(!ok);
  if (res.status >= 500) serverErrors.add(1);
  return ok;
}