/**
 * HU003 — Inicio de Sesión (TC-028)
 *
 * POST /api/auth/login
 * Autentica usuarios con credenciales pre-registradas en setup.
 * No crea usuarios en exec — mide solo el endpoint de login.
 *
 * Criterios de aceptación (TC-028):
 *   - 100 VUs concurrentes durante 60 segundos
 *   - p95 < 1 500 ms
 *   - Tasa de errores HTTP 5xx = 0 %
 *   - Throughput mínimo de 60 req/s
 */
import http from 'k6/http';
import { group, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { BASE_URL } from '../config/environments.js';
import { checkAndTrack } from '../helpers/checks.js';

const requests = new Counter('hu003_requests');

export const meta = {
  id: 'hu003',
  name: 'Inicio de Sesión',
  testCase: 'TC-028',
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
    smoke:  { latencyP95: 1500 },
    load:   { latencyP95: 1500 },
    stress: { latencyP95: 3000 },
    soak:   { latencyP95: 1500 },
  },
  // Login no necesita tokens previos — sus credenciales vienen de credentialNeeds
  setupNeeds: {
    smoke:  {},
    load:   {},
    stress: {},
    soak:   {},
  },
  credentialNeeds: {
    smoke:  { TENANT: 1   },
    load:   { TENANT: 100 },
    stress: { TENANT: 100 },
    soak:   { TENANT: 50  },
  },
};

export function exec(data) {
  const creds = data.credentials?.TENANT;
  if (!creds || creds.length === 0) return;

  const { email, password } = creds[__VU % creds.length];

  group(`${meta.id} — ${meta.name} (${meta.testCase})`, () => {
    const res = http.post(
      `${BASE_URL}/api/auth/login`,
      JSON.stringify({ email, password }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    requests.add(1);
    checkAndTrack(res, {
      name: meta.id,
      expectedStatus: 200,
      maxLatency: meta.thresholds[data.profile]?.latencyP95 || 1500,
    });
  });

  sleep(1);
}
