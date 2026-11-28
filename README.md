# Parcial 3 — Campus UAO (Reporte de hallazgos)

Aplicación móvil en Ionic + React + Capacitor para reportar puntos del campus que requieren atención, integrando autenticación y persistencia en Supabase, mapa interactivo con Leaflet, sensores nativos (GPS y acelerómetro) y datos meteorológicos y de elevación desde Open-Meteo.

## Funcionalidades

- **Autenticación con Supabase**: inicio de sesión y registro de usuarios con correo y contraseña.
- **Mapa interactivo con Leaflet**: carga los reportes guardados desde Supabase, muestra marcadores por categoría con popup de detalle (categoría, descripción, fecha, temperatura, humedad y elevación) y un marcador temporal al pulsar **Ubicarme**.
- **Consumo de Open-Meteo**: consulta temperatura (`current.temperature_2m`), humedad relativa (`current.relative_humidity_2m`) y elevación (`/v1/elevation`) cada vez que se captura la ubicación.
- **Captura de reporte en 3 pasos**:
  1. Ubicación actual + clima y elevación.
  2. Lectura del acelerómetro durante 3 segundos mostrando `x`, `y`, `z` en vivo y guardando la última muestra válida.
  3. Selección de categoría (`Obstáculo`, `Infraestructura`, `Otro`) y descripción breve.
- **Persistencia y manejo de errores**: guarda en la tabla `public.reportes` solo cuando todos los datos están completos y ofrece reintento ante fallos de permiso GPS, Open-Meteo o Supabase.

## Capturas de pantalla

<p align="center">
  <img src="docs/images/1-login.jpg" alt="Inicio de sesión y registro" width="23%" />
  <img src="docs/images/2.jpg" alt="Mapa, ubicación y clima" width="23%" />
  <img src="docs/images/3.jpg" alt="Acelerómetro y descripción del hallazgo" width="23%" />
  <img src="docs/images/4.jpg" alt="Reporte guardado en el mapa" width="23%" />
</p>

## Configuración

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Crear `.env` a partir de `.env.example` con las credenciales públicas del proyecto de Supabase:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_KEY=sb_publishable_tu_clave_publica
   ```

3. Ejecutar el esquema SQL en Supabase usando [supabase/schema.sql](supabase/schema.sql).

## Ejecución

- Desarrollo web:
  ```bash
  npm run dev
  ```
- Compilación de producción:
  ```bash
  npm run build
  ```
- Ejecución en dispositivo Android conectado por cable USB (con depuración USB activada y autorizada):
  ```bash
  adb devices
  npm run build && npx cap sync android && npx cap run android
  ```
