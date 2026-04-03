/**
 * HU005 — Visualizar Propiedades (TC-060)
 *
 * GET /api/properties
 * Consulta el listado de propiedades disponibles.
 */
import http from 'k6/http';
import { group, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { BASE_URL } from '../config/environments.js';
import { authParamsGet } from '../helpers/auth.js';
import { checkAndTrack } from '../helpers/checks.js';

const requests = new Counter('hu005_requests');

export const meta = {
  id: 'hu005',
  name: 'Visualizar Propiedades',
  testCase: 'TC-060',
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
        { duration: '3m',  target: 400 },
        { duration: '1m',  target: 0   },
      ],
    },
    soak: {
      executor: 'ramping-vus',
      stages: [
        { duration: '2m',  target: 50 },
        { duration: '26m', target: 50 },
        { duration: '2m',  target: 0  },
      ],
    },
  },
  thresholds: {
    smoke:  { latencyP95: 1000 },
    load:   { latencyP95: 1000 },
    stress: { latencyP95: 3000 },
    soak:   { latencyP95: 1000 },
  },
  setupNeeds: {
    smoke:  { LANDLORD: 1, TENANT: 1 },
    load:   { LANDLORD: 0, TENANT: 1 },
    stress: { LANDLORD: 0, TENANT: 1 },
    soak:   { LANDLORD: 0, TENANT: 1 },
  },
};

export function exec(data) {
  const tokens = data.tokens.TENANT;
  if (!tokens || tokens.length === 0) return;

  const token = tokens[0];

  group(`${meta.id} — ${meta.name} (${meta.testCase})`, () => {
    const res = http.get(
      `${BASE_URL}/api/properties`,
      authParamsGet(token)
    );

    requests.add(1);
    checkAndTrack(res, {
      name: meta.id,
      expectedStatus: 200,
      maxLatency: meta.thresholds[data.profile]?.latencyP95 || 1000,
    });
  });

  sleep(0.5);
}
