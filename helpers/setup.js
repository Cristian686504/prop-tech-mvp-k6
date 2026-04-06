/**
 * Provisionamiento genérico de usuarios y tokens para las pruebas.
 */
import { sleep } from 'k6';
import { registerUser, login } from './auth.js';
import { randomUser } from './data.js';

/**
 * Registra usuarios y obtiene tokens JWT agrupados por rol.
 *
 * @param {object} needs  Mapa rol → cantidad. Ej: { LANDLORD: 50, TENANT: 1 }
 * @returns {object}      Mapa rol → tokens[]. Ej: { LANDLORD: [t1,...], TENANT: [t1] }
 */
export function provisionTokens(needs) {
  const tokens = {};

  for (const role of Object.keys(needs)) {
    const count = needs[role];
    tokens[role] = [];

    for (let i = 0; i < count; i++) {
      const userData = randomUser(i, role);
      registerUser(userData);
      const token = login(userData.email, userData.password);
      if (token) tokens[role].push(token);
      sleep(0.05);
    }
  }

  return tokens;
}

/**
 * Registra usuarios y retorna sus credenciales (email + password) agrupadas por rol.
 * Usado por escenarios que miden directamente el endpoint de login.
 *
 * @param {object} needs  Mapa rol → cantidad. Ej: { TENANT: 100 }
 * @returns {object}      Mapa rol → [{email, password}]
 */
export function provisionCredentials(needs) {
  const credentials = {};

  for (const role of Object.keys(needs)) {
    const count = needs[role];
    credentials[role] = [];

    for (let i = 0; i < count; i++) {
      // Offset 500000 para evitar colisión de emails con provisionTokens
      const userData = randomUser(i + 500000, role);
      registerUser(userData);
      credentials[role].push({ email: userData.email, password: userData.password });
      sleep(0.05);
    }
  }

  return credentials;
}
