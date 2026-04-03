/**
 * Generación de datos aleatorios para las pruebas de rendimiento.
 * Se usa en lugar de @faker-js/faker porque k6 no soporta npm modules nativamente.
 */

const titles = [
  'Apartamento Centro', 'Casa Campestre', 'Estudio Moderno', 'Loft Industrial',
  'Penthouse Panorámico', 'Casa Familiar', 'Apartaestudio', 'Duplex Residencial',
  'Suite Ejecutiva', 'Villa Colonial', 'Apartamento Parque', 'Casa Jardín',
  'Oficina Coworking', 'Local Comercial', 'Bodega Industrial',
];

const addresses = [
  'Cra 7 #45-12, Bogotá', 'Cll 80 #11-45, Medellín', 'Av 6N #25-30, Cali',
  'Cra 15 #93-47, Bogotá', 'Cll 10 #4-21, Cartagena', 'Av Circunvalar #20-15, Pereira',
  'Cra 43A #1-50, Medellín', 'Cll 72 #10-34, Bogotá', 'Av 3N #50-12, Cali',
  'Cra 27 #36-48, Bucaramanga', 'Cll 19 #4-88, Bogotá', 'Av El Dorado #68-51, Bogotá',
];

const descriptions = [
  'Apartamento de 2 habitaciones con vista al parque, cocina integral y zona de lavandería.',
  'Casa amplia con 3 habitaciones, jardín privado, garaje doble y excelente ubicación.',
  'Estudio moderno con acabados de lujo, ideal para profesionales jóvenes.',
  'Loft de diseño industrial con techos altos, espacios abiertos y terraza.',
  'Penthouse con vista panorámica a la ciudad, piscina privada y gimnasio.',
  'Casa familiar con 4 habitaciones, patio trasero y zona BBQ.',
  'Apartaestudio amoblado, servicios incluidos, cerca a transporte público.',
  'Duplex con dos niveles, balcón, estudio y parqueadero cubierto.',
];

const imageUrls = [
  'https://example.com/img/prop1.jpg',
  'https://example.com/img/prop2.jpg',
  'https://example.com/img/prop3.jpg',
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Genera un payload aleatorio para POST /api/properties.
 * Cada invocación retorna datos distintos para evitar colisiones.
 */
export function randomProperty(vuId, iter) {
  return {
    title:       `${randomItem(titles)} VU${vuId}-${iter}-${Date.now()}`,
    description: randomItem(descriptions),
    address:     randomItem(addresses),
    price:       randomInt(500000, 5000000),
    imageUrls:   imageUrls.slice(0, randomInt(1, 3)),
  };
}

/**
 * Genera datos de registro únicos para un usuario.
 */
export function randomUser(vuId, role) {
  const ts = Date.now();
  return {
    name:         `User ${role} ${vuId}`,
    email:        `k6_${role}_${vuId}_${ts}@test.com`,
    password:     'K6Pass1234!',
    phone:        `31${String(randomInt(10000000, 99999999)).padStart(8, '0')}`,
    documentType: 'CC',
    documentId:   `${randomInt(1000000000, 1999999999)}`,
    role:         role,
  };
}
