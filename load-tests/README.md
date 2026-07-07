# Pruebas de Carga Controladas - Bingo Cibertec

Este directorio contiene las herramientas para realizar pruebas de carga controladas y no destructivas sobre la plataforma de Bingo, orientadas a medir el rendimiento de la vista del **Cartón Virtual** sin incurrir en costos adicionales de infraestructura ni saturar los recursos de producción.

---

## 📈 Plan de Pruebas

El script principal de pruebas se encuentra en [bingo-carton-test.js](file:///home/guss/Documentos/BINGO/load-tests/bingo-carton-test.js). Este simula el flujo de navegación real de un usuario al visualizar su cartón virtual, incluyendo la carga del archivo HTML estático y las llamadas a los endpoints públicos de la API.

### Fases de Carga (Stages)
La prueba está diseñada para escalar de manera gradual y segura hasta un máximo de 200 Usuarios Virtuales (VUs) concurrentes para evitar bloqueos del sistema o falsas alarmas de DDoS:

1. **Smoke Test (Prueba de Humo)**: 1 minuto | 5 VUs. *(Verificación de conectividad inicial)*
2. **Baseline (Línea Base progresiva)**:
   * 2 minutos | 10 VUs
   * 3 minutos | 25 VUs
   * 3 minutos | 50 VUs
3. **Load Test (Carga controlada)**:
   * 3 minutos | 100 VUs
   * 3 minutos | 150 VUs
   * 3 minutos | 200 VUs
4. **Cooldown (Rampa de Bajada)**: 1 minuto | Reducción paulatina a 0 VUs.

### Umbrales de Calidad (Thresholds / SLAs)
La prueba fallará automáticamente en k6 si:
* La tasa de errores de red o servidor (`http_req_failed`) supera el **1%**.
* El 95% de las peticiones (`p95`) tardan más de **1500ms** (1.5 segundos).
* El 99% de las peticiones (`p99`) tardan más de **3000ms** (3.0 segundos).

---

## 🛠️ Requisitos e Instalación de k6

Debes ejecutar esta prueba **desde tu máquina local**, nunca desde el propio servidor VPS para no falsear los resultados de consumo de red y CPU.

### Opción A: Instalación nativa de k6
* **Linux (Debian/Ubuntu)**:
  ```bash
  sudo gpg -k
  sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD150594D2A0FE
  echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
  sudo apt-get update
  sudo apt-get install k6
  ```
* **macOS** (usando Homebrew):
  ```bash
  brew install k6
  ```
* **Windows** (usando winget o Chocolatey):
  ```powershell
  winget install k6.k6
  # o usando choco
  choco install k6
  ```

### Opción B: Uso mediante Docker (Recomendado si no deseas instalar paquetes locales)
No requiere instalación. Solo necesitas tener Docker corriendo localmente.

---

## 🚀 Ejecución del Test

### 1. Ejecución Local (Nativa)
Para correr la prueba usando los valores predeterminados de producción:
```bash
k6 run bingo-carton-test.js
```

### 2. Ejecución con Docker
Si prefieres usar un contenedor de Docker:
```bash
docker run --rm -i grafana/k6 run - < bingo-carton-test.js
```

### 3. Prueba de Estrés de Alta Escala (Hasta 1000 usuarios)
He creado un script específico para simular el comportamiento de hasta 1000 usuarios concurrentes en [bingo-high-load-test.js](file:///home/guss/Documentos/BINGO/load-tests/bingo-high-load-test.js). 

> [!WARNING]
> Esta prueba de estrés genera más de **500 peticiones por segundo** en su punto más alto. Monitorea atentamente el VPS.

* **Ejecutar localmente**:
  ```bash
  k6 run bingo-high-load-test.js
  ```
* **Ejecutar con Docker**:
  ```bash
  docker run --rm -i grafana/k6 run - < bingo-high-load-test.js
  ```

### 4. Personalización de Variables (Entornos locales u otros cartones)
Puedes inyectar variables de entorno para cambiar el host objetivo (`BASE_URL`) o el ID del cartón a consultar (`CARD_ID`).

* **Local nativo**:
  ```bash
  BASE_URL="https://carlosmolina.lat" CARD_ID="0002" k6 run bingo-carton-test.js
  ```
* **Con Docker**:
  ```bash
  docker run --rm -e BASE_URL="https://carlosmolina.lat" -e CARD_ID="0002" -i grafana/k6 run - < bingo-carton-test.js
  ```

---

## 🖥️ Monitoreo del Servidor VPS (Consola SSH)

Mientras la prueba se ejecuta, debes iniciar sesión en el VPS y ejecutar los siguientes comandos para vigilar la salud del servidor:

### Comandos de Diagnóstico Rápido
* **htop**: Muestra el uso de CPU por núcleo y consumo general de memoria de forma interactiva (instálalo con `sudo apt install htop` si no está disponible).
* **free -h**: Muestra la memoria RAM física y Swap disponible y usada.
* **df -h**: Muestra el uso de disco duro (útil para comprobar que las escrituras del log de MySQL o Nginx no llenen el almacenamiento).
* **uptime**: Permite ver el `load average` (promedio de carga de CPU) en intervalos de 1, 5 y 15 minutos.

### Monitoreo de Contenedores y Servicios Docker
* **docker ps**: Lista de contenedores activos.
* **docker stats**: Muestra estadísticas en tiempo real (uso de CPU %, memoria, E/S de disco y red) de todos los contenedores activos.
* **docker logs -f [nombre_contenedor_backend]**: Permite seguir en tiempo real los registros del backend Spring Boot para identificar excepciones de base de datos o fallos de hilos de ejecución.

### Monitoreo del Proxy Nginx (si corre nativo)
* **sudo journalctl -u nginx -f -n 50**: Muestra las últimas 50 líneas y sigue los logs del sistema para Nginx.
* **sudo tail -f /var/log/nginx/access.log | grep "/bingo-api/"**: Permite ver el tráfico de la API en tiempo real.

---

## 🛑 Criterios para Detener la Prueba (Kill Switch)

La prueba de carga debe **detenerse inmediatamente** (Ctrl+C en la terminal de k6) si se cumple cualquiera de las siguientes condiciones en el VPS:

1. **CPU Sostenido > 85%**: El uso general de CPU en `htop` o `docker stats` supera el 85% por más de 30 segundos seguidos.
2. **RAM Sostenida > 80%**: El consumo de RAM del backend o general de la máquina no tiene suficiente margen, arriesgando una terminación de proceso por parte del Kernel (OOM Killer).
3. **Load Average > 4**: En un servidor de 1 o 2 vCPUs, un promedio de carga mayor a 4 indica que los hilos están esperando excesivamente por tiempo de CPU.
4. **Errores de API (500, 502, 503, 504)**: Empiezan a aparecer respuestas HTTP de error en la consola de k6 o en Nginx (502 Bad Gateway indica caída del backend, 504 Gateway Timeout indica respuesta lenta).
5. **http_req_failed > 1%**: La tasa de fallos acumulada en la consola de k6 empieza a incrementarse por encima del umbral permitido.
6. **Latencia p95 > 2.0 segundos**: El tiempo de respuesta del backend se degrada sustancialmente.
7. **Pérdida de disponibilidad**: La página web deja de cargar para un navegador real.

---

## 📊 Interpretación de Resultados en k6

Al finalizar la prueba, k6 imprimirá un reporte en consola. Debes prestar atención a:

* **`http_req_failed`**: Debe marcar `0.00%` (aprobado). Si es mayor a 0, hubo errores HTTP.
* **`http_req_duration`**: Muestra la latencia en milisegundos (`avg` promedio, `p(95)` percentil 95, `p(99)` percentil 99).
  * *Ideal*: `avg` < 200ms, `p(95)` < 800ms.
* **`vus`**: Cantidad máxima de usuarios virtuales activos alcanzada en la prueba.
* **`checks`**: Porcentaje de validaciones exitosas. Debe estar en `100.00%`.
