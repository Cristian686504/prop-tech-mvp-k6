import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/environments.js';

/**
 * Registra un usuario en el sistema.
 *
 * @param {object} userData - { name, email, password, phone, documentType, documentId, role }
 * @returns {object} respuesta HTTP
 */
export function registerUser(userData) {
  return http.post(
    `${BASE_URL}/api/auth/register`,
    JSON.stringify(userData),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

/**
 * Inicia sesión y retorna el token JWT extraído de la cookie httpOnly.
 *
 * @param {string} email
 * @param {string} password
 * @returns {string} token JWT
 */
export function login(email, password) {
  const res = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email, password }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(res, {
    'login exitoso (200)': (r) => r.status === 200,
  });

  // Extraer JWT de la cookie httpOnly
  const jwtCookie = res.cookies['jwt'];
  if (jwtCookie && jwtCookie.length > 0) {
    return jwtCookie[0].value;
  }

  return null;
}

/**
 * Construye el objeto params con la cookie JWT para peticiones autenticadas.
 *
 * @param {string} token
 * @returns {object}
 */
export function authParams(token) {
  return {
    headers: {
      'Content-Type': 'application/json',
    },
    cookies: {
      jwt: token,
    },
  };
}

/**
 * Construye params con cookie JWT sin Content-Type (para GET).
 *
 * @param {string} token
 * @returns {object}
 */
export function authParamsGet(token) {
  return {
    cookies: {
      jwt: token,
    },
  };
}