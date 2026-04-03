/**
 * HU004 — Publicar Propiedad (TC-056)
 *
 * POST /api/properties
 * Crea una propiedad inmobiliaria con datos aleatorios.
 */
import http from 'k6/http';
import { group, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { BASE_URL } from '../config/environments.js';
import { authParams } from '../helpers/auth.js';
import { checkAndTrack } from '../helpers/checks.js';
import { randomProperty } from '../helpers/data.js';

const requests = new Counter('hu004_requests');

export const meta = {
  id: 'hu004',
  name: 'Publicar Propiedad',
  testCase: 'TC-056',
  profiles: {
    smoke: { executor: 'shared-iterations', vus: 1, iterations: 1 },
    load: {
      executor: 'ramping-vus',
      stages: [
        { duration: '10s', target: 50 },
        { duration: '60s', target: 50 },
        { duration: '10s', target: 0  },
      ],
    },
    stress: {
      executor: 'ramping-vus',
      stages: [
        { duration: '1m',  target: 50  },
        { duration: '3m',  target: 100 },
        { duration: '3m',  target: 200 },
        { duration: '1m',  target: 0   },
      ],
    },
    soak: {
      executor: 'ramping-vus',
      stages: [
        { duration: '2m',  target: 30 },
        { duration: '26m', target: 30 },
        { duration: '2m',  target: 0  },
      ],
    },
  },
  thresholds: {
    smoke:  { latencyP95: 3000 },
    load:   { latencyP95: 3000 },
    stress: { latencyP95: 5000 },
    soak:   { latencyP95: 3000 },
  },
  setupNeeds: {
    smoke:  { LANDLORD: 1, TENANT: 1 },
    load:   { LANDLORD: 50, TENANT: 1 },
    stress: { LANDLORD: 100, TENANT: 1 },
    soak:   { LANDLORD: 30, TENANT: 1 },
  },
};

export function exec(data) {
  const tokens = data.tokens.LANDLORD;
  if (!tokens || tokens.length === 0) return;

  const token = tokens[__VU % tokens.length];
  if (!token) return;

  group(`${meta.id} — ${meta.name} (${meta.testCase})`, () => {
    const property = randomProperty(__VU, __ITER);
    const res = http.post(
      `${BASE_URL}/api/properties`,
      JSON.stringify(property),
      authParams(token)
    );

    requests.add(1);
    checkAndTrack(res, {
      name: meta.id,
      expectedStatus: 201,
      maxLatency: meta.thresholds[data.profile]?.latencyP95 || 3000,
    });
  });

  sleep(1);
}
