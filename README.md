# prop-tech-mvp-k6

Pruebas de rendimiento con **k6** para el MVP de PropTech. Cubre las historias de usuario:

| Escenario | Historia | Endpoint |
|-----------|----------|----------|
| `hu001` | Registro de Usuario | `POST /api/auth/register` |
| `hu003` | Inicio de Sesión | `POST /api/auth/login` |
| `hu004` | Publicar Propiedad | `POST /api/properties` |
| `hu005` | Visualizar Propiedades | `GET /api/properties` |

---

## Estructura del proyecto

```
prop-tech-mvp-k6/
├── config/
│   ├── environments.js      # URLs por entorno (local, staging, production)
│   └── options.js            # Configuración compartida
├── data/
│   └── users.json            # Datos de usuarios para autenticación
├── helpers/
│   ├── auth.js               # Headers de autenticación
│   ├── checks.js             # Validaciones y métricas
│   ├── data.js               # Generación de datos aleatorios
│   ├── scenario-builder.js   # Construcción dinámica de escenarios
│   └── setup.js              # Provisión de tokens
├── scenarios/
│   ├── index.js              # Registro centralizado de HUs
│   ├── hu004-publicar-propiedad.js
│   └── hu005-visualizar-propiedades.js
├── tests/
│   ├── smoke.test.js         # 1 VU, 1 iteración — verificación básica
│   ├── load.test.js          # Carga normal con ramping VUs
│   ├── stress.test.js        # Carga extrema con VUs crecientes
│   └── soak.test.js          # Carga sostenida (~30 min)
├── Makefile
└── package.json
```

---

## Prerrequisitos

- [k6](https://k6.io/docs/getting-started/installation/) instalado
- Backend corriendo

> Para cambiar la URL base, editar `config/environments.js` o pasar el entorno con `-e ENV=staging`.

---

## Comandos para ejecutar las pruebas

### Con k6 directamente

```bash
# Smoke Test — verificación rápida de disponibilidad
k6 run tests/smoke.test.js

# Load Test — prueba de carga normal
k6 run tests/load.test.js

# Stress Test — prueba de estrés con VUs crecientes
k6 run tests/stress.test.js

# Soak Test — prueba de resistencia (~30 min)
k6 run tests/soak.test.js
```

### Ejecutar un escenario concreto

Usa `-e SCENARIO=huXXX` para ejecutar solo una HU:

```bash
# Solo HU004 — Publicar Propiedad
k6 run tests/load.test.js -e SCENARIO=hu004

# Solo HU005 — Visualizar Propiedades
k6 run tests/stress.test.js -e SCENARIO=hu005
```

### Con un entorno específico

```bash
k6 run tests/load.test.js -e ENV=staging
k6 run tests/stress.test.js -e ENV=staging
k6 run tests/soak.test.js -e ENV=staging
```

### Con Make

```bash
make smoke
make load
make stress
make soak

# Cambiar entorno
make load ENV=staging

# CI (smoke + load)
make ci
```

### Con npm

```bash
npm run smoke
npm run load
npm run stress
npm run soak

# Entorno staging
npm run load:staging
npm run stress:staging
npm run soak:staging
```

---

## Perfiles de carga

### Smoke

| HU | VUs | Iteraciones |
|----|-----|-------------|
| HU004 | 1 | 1 |
| HU005 | 1 | 1 |

### Load

| HU | Executor | Stages |
|----|----------|--------|
| HU004 | ramping-vus | 0→50 (10s) → 50 (60s) → 0 (10s) |
| HU005 | ramping-vus | 0→100 (10s) → 100 (60s) → 0 (10s) |

### Stress

| HU | Executor | Stages |
|----|----------|--------|
| HU004 | ramping-vus | 0→50 (1m) → 100 (3m) → 200 (3m) → 0 (1m) |
| HU005 | ramping-vus | 0→100 (1m) → 200 (3m) → 400 (3m) → 0 (1m) |

### Soak

| HU | Executor | Stages |
|----|----------|--------|
| HU004 | ramping-vus | 0→30 (2m) → 30 (26m) → 0 (2m) |
| HU005 | ramping-vus | 0→50 (2m) → 50 (26m) → 0 (2m) |

---

## Umbrales (thresholds)

| HU | Smoke p95 | Load p95 | Stress p95 | Soak p95 |
|----|-----------|----------|------------|----------|
| HU004 | 3000 ms | 3000 ms | 5000 ms | 3000 ms |
| HU005 | 1000 ms | 1000 ms | 3000 ms | 1000 ms |

---

## Agregar un nuevo escenario

1. Crear `scenarios/huXXX-nombre.js` con `meta` y `exec`
2. Importar en `scenarios/index.js`, agregar al array `huModules` y exportar la función `exec`
3. En cada test (`tests/*.test.js`), añadir `huXXX` a la línea `export { ... }`