/**
 * HU001 — Registro de Arrendador (TC-018)
 *
 * POST /api/auth/register
 * Registra usuarios con rol LANDLORD usando datos aleatorios únicos.
 * No requiere autenticación previa.
 *
 * Criterios de aceptación (TC-018):
 *   - 100 VUs concurrentes durante 60 segundos
 *   - p95 < 2 000 ms
 *   - Tasa de errores HTTP 5xx = 0 %
 *   - Throughput mínimo de 50 req/s
 */
import http from 'k6/http';
import { group, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { BASE_URL } from '../config/environments.js';
import { checkAndTrack } from '../helpers/checks.js';
import { randomUser } from '../helpers/data.js';

const requests = new Counter('hu001_requests');

export const meta = {
  id: 'hu001',
  name: 'Registro de Arrendador',
  testCase: 'TC-018',
  profiles: {
    smoke: { executor: 'shared-iterations', vus: 1, iterations: 1 },
    load: {
      executor: 'ramping-vus',
      stages: [
        { duration: '10s', target: 100 },
        { duration: '60s', target: 100 },
        { duration: '10s', target: 0   },
      ],
    },
    stress: {
      executor: 'ramping-vus',
      stages: [
        { duration: '1m',  target: 100 },
        { duration: '3m',  target: 200 },
        { duration: '3m',  target: 300 },
        { duration: '1m',  target: 0   },
      ],
    },
    soak: {
      executor: 'ramping-vus',
      stages: [
        { duration: '2m',  target: 50  },
        { duration: '26m', target: 50  },
        { duration: '2m',  target: 0   },
      ],
    },
  },
  thresholds: {
    smoke:  { latencyP95: 2000 },
    load:   { latencyP95: 2000 },
    stress: { latencyP95: 4000 },
    soak:   { latencyP95: 2000 },
  },
  // Registro no requiere tokens previos — cada VU genera su propio usuario
  setupNeeds: {
    smoke:  {},
    load:   {},
    stress: {},
    soak:   {},
  },
};

export function exec(data) {
  group(`${meta.id} — ${meta.name} (${meta.testCase})`, () => {
    // Combinamos VU e iteración para garantizar emails únicos por VU y por ciclo
    const userData = randomUser(__VU * 100000 + __ITER, 'LANDLORD');

    const res = http.post(
      `${BASE_URL}/api/auth/register`,
      JSON.stringify(userData),
      { headers: { 'Content-Type': 'application/json' } }
    );

    requests.add(1);
    checkAndTrack(res, {
      name: meta.id,
      expectedStatus: 201,
      maxLatency: meta.thresholds[data.profile]?.latencyP95 || 2000,
    });
  });

  sleep(1);
}
