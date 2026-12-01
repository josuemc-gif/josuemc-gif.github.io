# AutoDash
#AutoDash Web: Tablero inteligente para movilidad sustentable#
Como parte del Programa Aula, Escuela y Comunidad (PAEC), continuamos participando en el desarrollo del proyecto “AutoDash Web: Tablero Web Inteligente para Movilidad Sustentable” su propósito es desarrollar una aplicación web que funcione como tablero digital de un vehículo eléctrico solar de dos plazas.

Durante el primer parcial se establecieron las bases del proyecto mediante la planificación ágil, la definición de la arquitectura, la maquetación de la interfaz y el desarrollo del Dashboard principal. Posteriormente, durante el segundo parcial, se incorporaron los módulos de navegación y mapas, gestión de mantenimiento mediante Kanban y reproducción multimedia.

En este tercer y último parcial se realizará la integración general y consolidación de AutoDash Web, incorporando funciones de accesibilidad mediante instrucciones por voz, optimizando la interfaz para su utilización en pantallas táctiles y realizando pruebas directamente en el vehículo eléctrico solar.

Objetivo general de AutoDash Web:

Desarrollamos una aplicación web inteligente que funcione como tablero digital de un vehículo eléctrico solar de dos plazas, integrando diferentes módulos que permitan monitorear y visualizar información importante del vehículo, como la velocidad, el nivel de batería, el consumo energético, las condiciones climáticas y la ubicación geográfica. Además, incorporar herramientas de navegación, mantenimiento, multimedia y accesibilidad para facilitar la interacción del usuario, mejorar la seguridad durante su utilización y optimizar la experiencia de conducción, promoviendo una movilidad sustentable mediante el aprovechamiento de energías renovables.

Panel web para el seguimiento y cuidado de un carrito desde una tableta, teléfono o computadora.

## Estructura del código

- `src/aplicacion.jsx` coordina las vistas, el estado compartido y las preferencias.
- `src/componentes/estructura` contiene la barra lateral y la barra superior.
- `src/componentes/panel` contiene el panel principal y el botón reutilizable para iniciar o finalizar trayectos.
- `src/componentes/navegacion` contiene la búsqueda de destinos y el mapa.
- `src/componentes/accesibilidad` contiene el asistente de voz y sus controles.
- `src/componentes/trayectos`, `mantenimiento`, `multimedia` y `configuracion` contienen sus vistas y estilos.
- `src/servicios` contiene el seguimiento GPS, la batería del teléfono y las consultas de clima y destinos.
- `src/utilidades` contiene funciones reutilizables; `src/estilos` contiene estilos globales, temas y reglas adaptables.
- `src/inicio.jsx` es el punto de entrada React.

## Desarrollo

```sh
npm install
npm run dev
```

El servidor local usa siempre `http://localhost:5173`. Si ese puerto está ocupado, cierra el otro servidor de desarrollo antes de iniciar este proyecto. Los datos del navegador se conservan al reiniciar VS Code mientras se use la misma dirección y no se borren los datos del sitio.

## Aplicación web progresiva

En un navegador compatible, el botón **Descargar web** solicita instalar AutoDash como aplicación independiente. El navegador integrado de VS Code no admite la instalación de PWAs; abre la dirección en Chrome o Edge para instalarla. Al abrir la versión instalada, el botón no se muestra. La interfaz y los archivos de la aplicación quedan disponibles sin conexión después de la instalación; mapas, clima, búsquedas, videos y música de servicios externos requieren Internet.

Para probar la instalación localmente, compila y sirve la versión de producción:

```sh
npm run build
npm run preview
```

El servidor de desarrollo no registra el service worker. En producción, el service worker precarga el panel y sus recursos estáticos, y ofrece la página guardada cuando no hay conexión.

## Datos y conexiones

- La velocidad y la distancia del trayecto usan la geolocalización del navegador. El usuario debe conceder permiso; para tablets y teléfonos el sitio publicado necesita HTTPS. El panel incluye un simulador educativo con niveles de velocidad y una indicación orientativa de sus riesgos; no controla el vehículo ni establece velocidades seguras. Para habilitar el inicio de trayectos, completa la lista manual pre-viaje en Mantenimiento; sus marcas se guardan localmente y no consultan sensores, diagnostican ni certifican la seguridad del vehículo.
- El clima y la probabilidad de lluvia vienen de Open-Meteo según la ubicación aproximada del dispositivo.
- El mapa usa OpenStreetMap, Nominatim y OSRM. El cálculo de ruta requiere GPS y conexión a Internet.
- El asistente usa SpeechSynthesis del navegador. Las alertas de velocidad leen el GPS del dispositivo o el simulador educativo existente; no reciben telemetría del carrito. Las indicaciones habladas usan los pasos de la ruta calculada por OSRM. Se pueden escuchar manualmente y no se activan al acercarse a un giro porque la aplicación no hace seguimiento de progreso sobre la ruta. Si el navegador no ofrece SpeechSynthesis, los módulos visuales siguen disponibles.
- El panel lee la batería del teléfono o tableta mediante la Battery Status API cuando el navegador la admite; no es la batería del automóvil. La distancia del trayecto se mide con el GPS mientras el trayecto está en curso. El GPS por sí solo no mide la autonomía restante del vehículo ni la temperatura de su sistema eléctrico. La temperatura del panel es ambiental, consultada en Open-Meteo según la ubicación GPS. El consumo de los trayectos permanece como referencia simulada; el módulo Bluetooth todavía no recibe telemetría del carrito.
- Multimedia permite buscar y reproducir audio de Wikimedia Commons, sin API key, con atribución y licencia disponibles en cada resultado. El catálogo incluye audio libre, no todas las canciones comerciales, y requiere conexión a Internet. También permite reproducir archivos locales, que no se suben a Internet, y buscar videos de YouTube con `VITE_YOUTUBE_API_KEY`; la búsqueda filtra videos disponibles para reproducción integrada y los carga con YouTube IFrame Player API. Si YouTube rechaza un video o falla la conexión, AutoDash muestra el motivo y permite reintentar. Esa clave queda visible para los usuarios del sitio.
- Los historiales de trayectos, videos seleccionados y audio reproducido se guardan localmente, separados por cuenta y por navegador/dispositivo; no se sincronizan con otros equipos. El historial de audio registra la reproducción iniciada, pero los archivos locales se deben volver a seleccionar después de recargar la página. Si se cierra o recarga durante un trayecto, se recuperan el trayecto y su distancia; vuelve a activar el GPS para continuar registrando. Tareas y preferencias también se conservan en el navegador.
- El acceso es una simulación local: nombre, correo, contraseña derivada con PBKDF2 y sesión se guardan en el almacenamiento del navegador. La cuenta solo funciona en el mismo navegador y dispositivo; no hay servidor, correo de confirmación, sincronización entre dispositivos ni recuperación de contraseña. No uses una contraseña real o reutilizada.

## Publicación permanente

Al subir cambios a `main`, GitHub Actions compila y publica la aplicación en GitHub Pages: <https://josuemc-gif.github.io/autodashweb/>.

En la configuración del repositorio, habilita GitHub Pages con **Settings → Pages → Build and deployment → Source: GitHub Actions**. El flujo de trabajo de `.github/workflows/deploy-pages.yml` se encarga de compilar y publicar. Para habilitar la búsqueda de videos de YouTube, agrega `VITE_YOUTUBE_API_KEY` como variable del repositorio en **Settings → Secrets and variables → Actions → Variables**, o como secreto del repositorio en **Settings → Secrets and variables → Actions → Secrets**. El build acepta cualquiera de las dos opciones (si existen ambas, usa la variable). La clave se incluye en el JavaScript público del sitio, así que debe restringirse en Google Cloud. La página también debe enviar el encabezado HTTP `Referer` al reproductor; navegadores, extensiones o proxies que lo supriman pueden provocar el error 153 y bloquear todos los videos.

La aplicación también genera archivos estáticos que pueden alojarse en Netlify, Cloudflare Pages o un proveedor equivalente. Para un despliegue manual en Netlify:

1. Ejecuta `npm run build`.
2. Inicia sesión o crea una cuenta en Netlify y publica la carpeta `dist` en el servicio de despliegue manual.
3. Netlify asignará una dirección HTTPS estable. Conserva el mismo sitio al volver a publicar para mantener la dirección.

También se incluye `netlify.toml` para que Netlify compile el proyecto automáticamente cuando el repositorio se conecte a una cuenta.
