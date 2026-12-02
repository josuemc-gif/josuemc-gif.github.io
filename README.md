# AutoDash Web

AutoDash Web es un tablero adaptable para el seguimiento y cuidado de un carrito eléctrico solar de dos plazas, desarrollado como parte del Programa Aula, Escuela y Comunidad (PAEC). El proyecto integra panel, navegación, mantenimiento, multimedia y accesibilidad. La aplicación es una demostración web: no recibe telemetría ni controla el vehículo.

El trabajo comenzó con la planificación, la arquitectura y el panel principal; después se incorporaron navegación, mapas, mantenimiento y multimedia. La etapa de consolidación añadió accesibilidad por voz, optimización para pantallas táctiles e instalación como aplicación web progresiva (PWA).

## 1. Descripción general del proyecto

La aplicación presenta datos del dispositivo y herramientas para organizar trayectos y tareas. Su propósito es apoyar la interacción con el vehículo y promover la movilidad sustentable; la información mostrada no sustituye los instrumentos, diagnósticos ni sistemas de seguridad del vehículo.

## 2. Tecnologías y frameworks utilizados

- **JavaScript (ES modules) y JSX** para la lógica y los componentes de la interfaz.
- **React 19** y **React DOM** para la aplicación.
- **Vite 8** para el servidor de desarrollo y la compilación.
- **Leaflet** para el mapa interactivo.
- **Lucide React** para los iconos.
- **CSS** para los estilos, temas y diseño adaptable.
- **Node.js 22** y **npm** para instalar dependencias y ejecutar las tareas del proyecto.
- **Oxlint** para revisar el código y el ejecutor de pruebas integrado de **Node.js** para las pruebas automatizadas.
- **Service Worker** y **Web App Manifest** para la instalación PWA y el acceso sin conexión a los recursos de la aplicación.

## 3. Requerimientos de instalación

- Node.js 22.12 o posterior dentro de la versión 22. Vite requiere Node.js `^20.19.0` o `>=22.12.0`.
- npm, incluido con Node.js.
- Git.
- Un navegador web moderno. La disponibilidad de GPS, batería, voz, notificaciones, Bluetooth e instalación PWA depende del navegador y del dispositivo.
- **HTTPS o `localhost`** para funciones del navegador que requieren un contexto seguro, como la geolocalización, el acceso de demostración y la instalación PWA.
- Conexión a Internet para instalar dependencias y utilizar los servicios externos de mapas, clima, audio y video. La interfaz y los recursos estáticos de la PWA quedan disponibles sin conexión tras la instalación.

## 4. Procedimiento para clonar el repositorio

En una terminal, ejecuta:

```sh
git clone https://github.com/josuemc-gif/josuemc-gif.github.io.git
cd josuemc-gif.github.io
```

## 5. Instalación de dependencias

Desde la raíz del proyecto, instala las dependencias exactamente según el archivo de bloqueo:

```sh
npm ci
```

## 6. Ejecución en entorno de desarrollo

Inicia el servidor local:

```sh
npm run dev
```

Abre [http://localhost:5173/](http://localhost:5173/) en el navegador. El puerto 5173 está configurado como obligatorio; si ya está ocupado, detén el otro servidor antes de iniciar AutoDash.

Los datos guardados en el navegador se conservan mientras se use el mismo origen y no se borren los datos del sitio. El servidor de desarrollo no registra el Service Worker.

## 7. Pruebas y validaciones

Los comandos definidos en `package.json` son:

```sh
npm test
npm run lint
```

`npm test` ejecuta las pruebas con `node --test`. `npm run lint` ejecuta Oxlint. No hay un comando independiente de verificación de tipos configurado en los scripts del proyecto.

## 8. Generación de la versión de producción

Compila la aplicación con:

```sh
npm run build
```

Vite genera los archivos estáticos en `dist`, incluido el manifiesto y el Service Worker de producción. Para probar localmente esa compilación y el registro del Service Worker, ejecuta:

```sh
npm run preview
```

El servidor de vista previa de Vite utiliza `http://localhost:4173/` de forma predeterminada. En producción, el Service Worker precarga la interfaz y sus recursos estáticos y ofrece la página guardada cuando no hay conexión. Mapas, clima, búsquedas, videos y música de servicios externos requieren Internet.

## 9. Despliegue e instalación en dispositivos

### Publicación

El repositorio incluye dos opciones de publicación:

- **GitHub Pages:** el flujo `.github/workflows/deploy-pages.yml` compila y publica al hacer `push` a `main`, o al iniciarlo manualmente desde GitHub Actions. En la configuración del repositorio, selecciona **Settings → Pages → Build and deployment → Source: GitHub Actions**. La dirección publicada es <https://josuemc-gif.github.io/autodashweb/>.
- **Netlify:** `netlify.toml` define `npm run build` como comando de compilación y `dist` como carpeta publicada. También es posible ejecutar la compilación localmente y publicar manualmente `dist` desde Netlify. Conserva el mismo sitio de Netlify al volver a publicar para mantener su dirección HTTPS.
- La carpeta `dist` también puede alojarse en Cloudflare Pages o en un proveedor equivalente de sitios estáticos con HTTPS.

### Instalar en teléfono, tableta o computadora

1. Publica el contenido de `dist` en un alojamiento que utilice HTTPS.
2. Abre la dirección publicada en un navegador compatible, como Chrome o Edge. El navegador integrado de VS Code no admite la instalación PWA.
3. Selecciona **Descargar web** en la aplicación o usa la opción del navegador para instalarla o **Agregar a pantalla principal**.

Después de la instalación, AutoDash se abre como una aplicación independiente. La opción de instalación no se muestra cuando la aplicación ya está abierta en modo independiente. No es necesario desarrollar ni instalar una aplicación Android o iOS nativa.

## 10. Configuración de APIs y servicios externos

Las siguientes integraciones no requieren que cada usuario configure una clave:

- **Open-Meteo:** consulta el clima y la probabilidad de precipitación para la ubicación aproximada del GPS.
- **OpenStreetMap:** proporciona los mosaicos del mapa.
- **Nominatim:** busca destinos y sugerencias de lugares.
- **OSRM:** calcula rutas y proporciona sus indicaciones.
- **Wikimedia Commons:** permite buscar y reproducir audio disponible en su catálogo; cada resultado ofrece información de atribución y licencia.

Estas consultas necesitan conexión a Internet. La geolocalización usa el permiso del navegador y envía coordenadas a los servicios que las necesitan para clima y cálculo de rutas.

### Configurar la búsqueda de YouTube

La búsqueda de videos utiliza YouTube Data API y la reproducción integrada utiliza YouTube IFrame Player API. Para desarrollo local, crea `.env.local` en la raíz del proyecto con:

```dotenv
VITE_YOUTUBE_API_KEY=tu_clave
```

Reemplaza `tu_clave` por una clave de YouTube Data API habilitada para el proyecto de Google Cloud. No publiques `.env.local`.

Para GitHub Actions, configura `VITE_YOUTUBE_API_KEY` como variable del repositorio en **Settings → Secrets and variables → Actions → Variables**, o como secreto en **Settings → Secrets and variables → Actions → Secrets**. El flujo acepta ambas opciones y utiliza la variable si están configuradas las dos.

Las variables con prefijo `VITE_` se incorporan al código que se entrega al navegador; por tanto, la clave puede ser visible para los usuarios y no debe considerarse un secreto. Restríngela desde Google Cloud. Los navegadores, extensiones o proxies que eliminen el encabezado HTTP `Referer` pueden provocar el error 153 y bloquear la reproducción. Si un video o la conexión fallan, la interfaz muestra el motivo y permite reintentar.

## 11. Módulos y funcionalidades

### Organización del código

- `src/aplicacion.jsx` coordina las vistas, el estado compartido y las preferencias.
- `src/componentes/estructura` contiene la barra lateral y la barra superior.
- `src/componentes/panel` contiene el panel principal y el botón reutilizable para iniciar o finalizar trayectos.
- `src/componentes/navegacion` contiene la búsqueda de destinos y el mapa.
- `src/componentes/accesibilidad` contiene el asistente de voz y sus controles.
- `src/componentes/trayectos`, `mantenimiento`, `multimedia` y `configuracion` contienen las vistas de esos módulos.
- `src/servicios` contiene la lógica de seguimiento GPS, batería del dispositivo, clima, destinos, historial, preferencias, acceso local e instalación PWA.
- `src/utilidades` contiene funciones reutilizables; `src/estilos` contiene estilos globales, temas y reglas adaptables.
- `src/inicio.jsx` es el punto de entrada de React y registra el Service Worker en producción.

### Funcionalidades principales

- **Acceso de demostración:** permite registrar una cuenta, iniciar sesión y cerrar sesión. El nombre, correo, sesión y hash de contraseña derivado con PBKDF2 se guardan en el almacenamiento local del navegador.
- **Panel:** muestra velocidad del GPS o del simulador, distancia del trayecto, batería del dispositivo y condiciones meteorológicas locales. El simulador educativo permite ajustar la velocidad y presenta niveles orientativos de riesgo; no controla el carrito ni determina velocidades seguras.
- **Navegación:** obtiene la ubicación del dispositivo, busca destinos con Nominatim y muestra el mapa y rutas calculadas por OSRM. Presenta alternativas, distancia, duración estimada e indicaciones.
- **Trayectos:** permite iniciar y terminar registros, consultar distancia y duración, buscar y filtrar el historial, ver detalles y eliminar registros. El consumo se muestra como una estimación de demostración.
- **Mantenimiento:** contiene una lista de cotejo manual pre-viaje, organiza revisiones por sistema y prioridad, permite agregar revisiones y consultar las completadas. Es necesario completar la lista pre-viaje para habilitar el inicio del trayecto. Sus marcas no consultan sensores ni diagnostican o certifican la seguridad del vehículo.
- **Multimedia:** reproduce archivos de audio locales y permite buscar audio de Wikimedia Commons, con controles de reproducción y listas. También permite buscar y reproducir videos de YouTube. El bloqueo educativo de video durante el movimiento se basa en el simulador por defecto; el GPS experimental puede seleccionarse en el panel correspondiente.
- **Asistente de voz y accesibilidad:** usa SpeechSynthesis del navegador para alertas de velocidad, resúmenes de ruta e indicaciones que se pueden leer manualmente. Permite ajustar voz, velocidad y volumen.
- **Configuración:** ofrece temas claro, oscuro o del sistema; unidades, idioma, tipo de dispositivo, alto contraste, texto grande, sonido, voz, notificaciones, privacidad, GPS y una opción de búsqueda Bluetooth del navegador.
- **Instalación PWA:** ofrece instalar AutoDash como aplicación independiente y guardar en el dispositivo la interfaz y sus recursos estáticos para usarlos sin conexión.

La pestaña 2 del documento mencionado en las instrucciones no está disponible entre los archivos del repositorio. Por ello, esta lista se basa en el código fuente y la documentación existente; cualquier información adicional que dependa de esa pestaña queda **pendiente de confirmar**.

## 12. Limitaciones conocidas y consideraciones importantes

- Los historiales de trayectos, audio, videos, tareas y preferencias se almacenan localmente en el navegador. Algunos historiales están separados por cuenta, pero no se sincronizan con otros navegadores o dispositivos. Borrar los datos del sitio puede eliminarlos.
- La cuenta es solo una simulación local: no hay servidor, verificación por correo, recuperación de contraseña ni sincronización. No uses una contraseña real o reutilizada.
- Si se recarga o cierra la página durante un trayecto, se puede recuperar el registro y la distancia almacenados; es necesario volver a activar el GPS para continuar registrando. Los archivos de audio locales deben volver a seleccionarse después de recargar.
- El GPS requiere permiso del usuario, un navegador compatible y HTTPS (o `localhost`). La señal puede retrasarse, ser imprecisa o no proporcionar velocidad.
- La batería mostrada corresponde al teléfono o tableta y solo está disponible si el navegador admite Battery Status API. La temperatura y el clima son ambientales y provienen de Open-Meteo; no son mediciones del vehículo. El consumo registrado es una estimación configurable, no telemetría real.
- Bluetooth solo intenta establecer una conexión GATT compatible con el navegador; no recibe telemetría ni controla el carrito.
- El bloqueo de video es una demostración educativa, no un sistema certificado de seguridad vehicular. El umbral inicial es 5 km/h y el desbloqueo espera 3 segundos continuos por debajo del umbral. Consulta [docs/bloqueo-movimiento.md](docs/bloqueo-movimiento.md) para el algoritmo, las fuentes de velocidad y sus limitaciones.
- Las instrucciones de voz de navegación se pueden leer manualmente; no se activan al acercarse a un giro porque la aplicación no sigue el progreso GPS sobre la ruta. Si el navegador no ofrece SpeechSynthesis, las funciones visuales siguen disponibles.
- La reproducción de música en línea depende del catálogo disponible en Wikimedia Commons; no incluye necesariamente canciones comerciales. Los archivos locales no se suben a Internet.
- La PWA permite abrir la interfaz y sus recursos estáticos sin conexión después de instalarla. Las APIs externas de mapas, clima, audio y video requieren Internet.
- La reproducción de YouTube también está sujeta a restricciones del proveedor, del video y del navegador. La clave de API del lado del cliente puede ser visible y debe restringirse en Google Cloud.
- La interfaz ofrece preferencias de idioma, pero las etiquetas de la aplicación todavía están disponibles en español.
