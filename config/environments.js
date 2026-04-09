// Selecciona el entorno via variable de entorno:
//   k6 run tests/load.test.js -e ENV=staging
//
// Por defecto usa 'local'.

const environments = {
  local:      'http://localhost:8080',
  staging:    'https://staging-api.example.com',
  production: 'https://api.example.com',
};

const env = __ENV.ENV || 'local';

if (!environments[env]) {
  throw new Error('Entorno desconocido: ' + env + '. Opciones: ' + Object.keys(environments).join(', '));
}

export const BASE_URL = environments[env];