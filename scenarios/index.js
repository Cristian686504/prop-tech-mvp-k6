// ── Registro centralizado de escenarios HU ──────────────────────────
//
// Para agregar una nueva HU:
//   1. Crear scenarios/huXXX-nombre.js con meta + exec
//   2. Importar aquí, agregar al array huModules y exportar función exec
//   3. En cada test: añadir huXXX a la línea export { ... }
//
// Ejemplo:
//   import * as hu006Module from './hu006-buscar-propiedad.js';
//   → agregar hu006Module al array
//   → export function hu006(data) { hu006Module.exec(data); }

import * as hu004Module from './hu004-publicar-propiedad.js';
import * as hu005Module from './hu005-visualizar-propiedades.js';

export const huModules = [hu004Module, hu005Module];

export function hu004(data) { hu004Module.exec(data); }
export function hu005(data) { hu005Module.exec(data); }
