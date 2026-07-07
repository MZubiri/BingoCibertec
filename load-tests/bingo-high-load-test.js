import http from 'k6/http';
import { check, sleep, group } from 'k6';

// Configuración de las etapas (Stages) para estrés de alta escala (300 a 1000 usuarios virtuales)
export const options = {
  stages: [
    // 1. Calentamiento (Rampa rápida a 200 VUs para conectar con la prueba anterior)
    { duration: '1m', target: 200 },

    // 2. Escalón 300 VUs
    { duration: '3m', target: 300 },

    // 3. Escalón 500 VUs
    { duration: '3m', target: 500 },

    // 4. Escalón 800 VUs
    { duration: '3m', target: 800 },

    // 5. Escalón Máximo 1000 VUs
    { duration: '4m', target: 1000 },

    // 6. Enfriamiento (Rampa de bajada para estabilizar el servidor)
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    // Para pruebas de alta escala, somos un poco más tolerantes con los p95/p99 si el hardware es limitado,
    // pero mantenemos la tasa de fallos HTTP estricta.
    http_req_failed: ['rate<0.02'],             // Menos del 2% de peticiones fallidas admisibles en estrés extremo
    http_req_duration: ['p(95)<2000', 'p(99)<4000'], // p95 < 2s, p99 < 4s
  },
};

// Carga de variables de entorno para flexibilizar la ejecución
const BASE_URL = __ENV.BASE_URL || 'https://carlosmolina.lat';
const CARD_ID = __ENV.CARD_ID || '0001';

export default function () {
  group('Carga del Cartón Virtual', function () {
    
    // 1. Petición para descargar el archivo HTML (el contenedor estático de Angular)
    const pageRes = http.get(`${BASE_URL}/bingo/carton-virtual/${CARD_ID}`, {
      tags: { name: 'HTMLPage' },
    });
    check(pageRes, {
      'página HTML cargó con status 200': (r) => r.status === 200,
    });

    // 2. API Config
    const configRes = http.get(`${BASE_URL}/bingo-api/api/public/configs/win-notifications`, {
      tags: { name: 'WinNotificationsConfig' },
    });
    check(configRes, {
      'api de notificaciones cargó con status 200': (r) => r.status === 200,
    });

    // 3. API Verify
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
  // Mantener un tiempo realista de lectura de 3 a 8 segundos ayuda a simular un comportamiento humano real.
  sleep(Math.random() * 5 + 3);
}
