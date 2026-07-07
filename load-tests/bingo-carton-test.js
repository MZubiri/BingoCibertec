import http from 'k6/http';
import { check, sleep, group } from 'k6';

// Configuración de las etapas (Stages) del test de carga
export const options = {
  stages: [
    // 1. Smoke Test (Prueba de humo para verificar conectividad y salud inicial)
    { duration: '1m', target: 5 },

    // 2. Baseline (Aumento gradual seguro)
    { duration: '2m', target: 10 },
    { duration: '3m', target: 25 },
    { duration: '3m', target: 50 },

    // 3. Load Test (Nivel de estrés controlado)
    { duration: '3m', target: 100 },
    { duration: '3m', target: 150 },
    { duration: '3m', target: 200 },

    // 4. Cooldown (Rampa de bajada para liberar recursos)
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    // Umbrales de calidad del servicio (SLA)
    http_req_failed: ['rate<0.01'],             // Menos del 1% de peticiones fallidas
    http_req_duration: ['p(95)<1500', 'p(99)<3000'], // p95 menor a 1.5s, p99 menor a 3.0s
  },
};

// Carga de variables de entorno para flexibilizar la ejecución
const BASE_URL = __ENV.BASE_URL || 'https://carlosmolina.lat';
const CARD_ID = __ENV.CARD_ID || '0001';

export default function () {
  // Simulamos el flujo de un usuario cargando la vista del cartón virtual
  group('Carga del Cartón Virtual', function () {
    
    // 1. Petición para descargar el archivo HTML (el contenedor estático de Angular)
    const pageRes = http.get(`${BASE_URL}/bingo/carton-virtual/${CARD_ID}`, {
      tags: { name: 'HTMLPage' },
    });
    check(pageRes, {
      'página HTML cargó con status 200': (r) => r.status === 200,
    });

    // 2. Simulación de llamadas que hace Angular al inicializar el componente:
    // Petición a la API para verificar configuración de notificaciones de victoria
    const configRes = http.get(`${BASE_URL}/bingo-api/api/public/configs/win-notifications`, {
      tags: { name: 'WinNotificationsConfig' },
    });
    check(configRes, {
      'api de notificaciones cargó con status 200': (r) => r.status === 200,
    });

    // Petición a la API para validar la información y matriz de números del cartón
    const verifyRes = http.get(`${BASE_URL}/bingo-api/api/public/cards/${CARD_ID}/verify`, {
      tags: { name: 'VerifyCardAPI' },
    });
    check(verifyRes, {
      'api de verificación cargó con status 200': (r) => r.status === 200,
      'el serial retornado coincide con el solicitado': (r) => {
        try {
          const json = r.json();
          return json && json.serial === CARD_ID;
        } catch (e) {
          return false;
        }
      }
    });
  });

  // Simulación de tiempo de permanencia (Think Time) en la página antes de la siguiente interacción
  // El usuario permanece viendo el cartón virtual y marcando sus números entre 3 y 8 segundos
  sleep(Math.random() * 5 + 3);
}

/**
 * ============================================================================
 * VERSIÓN MEJORADA CON POLLING PERIÓDICO (PROPUESTA NO ACTIVA)
 * ============================================================================
 * Si en el futuro se implementa una consulta periódica (polling) de números
 * llamados cada 5 segundos para verificar victoria en tiempo real,
 * se debería reemplazar el cuerpo del test por el siguiente flujo:
 *
 * export default function () {
 *   group('Carga inicial del Cartón', function () {
 *     // Carga inicial
 *     http.get(`${BASE_URL}/bingo/carton-virtual/${CARD_ID}`);
 *     http.get(`${BASE_URL}/bingo-api/api/public/configs/win-notifications`);
 *     http.get(`${BASE_URL}/bingo-api/api/public/cards/${CARD_ID}/verify`);
 *   });
 *
 *   // Simular que el usuario se queda 30 segundos jugando y hace polling cada 5 segundos
 *   const totalPlayTime = 30; // segundos
 *   const pollingInterval = 5; // segundos
 *   const iterations = totalPlayTime / pollingInterval;
 *
 *   for (let i = 0; i < iterations; i++) {
 *     sleep(pollingInterval);
 *     // Simula la llamada periódica para refrescar el estado del bingo / números llamados
 *     http.get(`${BASE_URL}/bingo-api/api/public/cards/${CARD_ID}/verify`, {
 *       tags: { name: 'PollingVerifyCardAPI' }
 *     });
 *   }
 * }
 */
