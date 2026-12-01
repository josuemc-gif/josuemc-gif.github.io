import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Activity, Gauge, Headphones, MapPinned, ShieldCheck, Volume2, Wrench } from 'lucide-react'
import './estilos/globales.css'
import { BarraLateral } from './componentes/estructura/barra_lateral'
import { BarraSuperior } from './componentes/estructura/barra_superior'
import { SeccionPanel } from './componentes/panel/seccion_panel'
import { SeccionNavegacion } from './componentes/navegacion/seccion_navegacion'
import { SeccionTrayectos } from './componentes/trayectos/seccion_trayectos'
import { SeccionMantenimiento } from './componentes/mantenimiento/seccion_mantenimiento'
import { SeccionMultimedia } from './componentes/multimedia/seccion_multimedia'
import { SeccionConfiguracion } from './componentes/configuracion/seccion_configuracion'
import { SeccionAccesibilidad } from './componentes/accesibilidad/seccion_accesibilidad'
import { PanelBloqueoMovimiento } from './componentes/seguridad/panel_bloqueo_movimiento'
import { useSeguimientoTrayecto } from './servicios/seguimiento_trayecto'
import { consultarClima } from './servicios/clima'
import { useBateriaTelefono } from './servicios/bateria_telefono'
import { useBuscadorDestinos } from './servicios/buscador_destinos'
import { usePreferencias } from './servicios/preferencias'
import { useInstalacionPwa } from './servicios/instalacion_pwa'
import { useTareasMantenimiento } from './servicios/tareas_mantenimiento'
import { useTelemetriaDemostracion } from './servicios/telemetria_demostracion'
import { useAutenticacion } from './servicios/autenticacion'
import { evaluarAlertaVelocidad, useAdministradorVoz } from './servicios/administrador_voz'
import { saludoPorHora } from './utilidades/formateadores'
import './estilos/tema.css'
import './estilos/adaptable.css'

const PantallaAcceso = lazy(() => import('./componentes/autenticacion/pantalla_acceso')
  .then((module) => ({ default: module.PantallaAcceso })))

const navigation = [
  { id: 'dashboard', label: 'Panel', icon: Gauge },
  { id: 'map', label: 'Navegación', icon: MapPinned },
  { id: 'history', label: 'Trayectos', icon: Activity },
  { id: 'maintenance', label: 'Mantenimiento', icon: Wrench },
  { id: 'media', label: 'Multimedia', icon: Headphones },
  { id: 'voice', label: 'Asistente de voz', icon: Volume2 },
]

const mobileNavigationLabels = {
  dashboard: 'Panel',
  map: 'Mapa',
  history: 'Rutas',
  maintenance: 'Tareas',
  media: 'Media',
  voice: 'Voz',
}

function Aplicacion() {
  const auth = useAutenticacion()
  const pwa = useInstalacionPwa()
  const accessFallback = (
    <main className="auth-loading" role="status" aria-live="polite">
      <span className="auth-spinner" />
      <span>Recuperando tu sesión segura…</span>
    </main>
  )

  // CONTROL DE ACCESO: el panel solo se monta con una sesión válida; esta condición mantiene separadas la pantalla de acceso y la aplicación.
  if (auth.loading) return accessFallback
  if (!auth.user) return <Suspense fallback={accessFallback}><PantallaAcceso auth={auth} /></Suspense>

  return <PanelAutoDash auth={auth} pwa={pwa} />
}

function PanelAutoDash({ auth, pwa }) {
  const [view, setViewState] = useState('dashboard')
  const [mediaSection, setMediaSectionState] = useState('music')
  const [videoBlocked, setVideoBlocked] = useState(true)
  const [weather, setWeather] = useState(null)
  const [routeSummary, setRouteSummary] = useState(null)
  const [speedLimit, setSpeedLimit] = useState(() => {
    const savedLimit = Number(localStorage.getItem('autodash-speed-limit'))
    return Number.isFinite(savedLimit) && savedLimit >= 10 && savedLimit <= 120 ? savedLimit : 30
  })
  const [navigationVoiceEnabled, setNavigationVoiceEnabled] = useState(
    () => localStorage.getItem('autodash-navigation-voice') !== 'false',
  )
  const [menuOpen, setMenuOpen] = useState(false)
  const [clock, setClock] = useState(() => new Date())
  const { bateria: phoneBattery, disponibilidad: batteryAvailability } = useBateriaTelefono()
  const setView = useCallback((nextView) => {
    if (nextView !== 'media') setVideoBlocked(true)
    setViewState(nextView)
  }, [])
  const setMediaSection = useCallback((nextSection) => {
    if (nextSection !== 'video') setVideoBlocked(true)
    setMediaSectionState(nextSection)
  }, [])
  const {
    dispositivo: device,
    setDispositivo: setDevice,
    altoContraste: highContrast,
    setAltoContraste: setHighContrast,
    tema: themeMode,
    setTema: setThemeMode,
    modoOscuro: darkMode,
    textoGrande: largeText,
    setTextoGrande: setLargeText,
    vozActivada: voiceEnabled,
    alternarVoz: toggleVoice,
    notificaciones,
    activarNotificaciones,
    estadoNotificaciones,
    sonido,
    setSonido,
    privacidad,
    setPrivacidad,
    unidades,
    setUnidades,
    idioma,
    setIdioma,
  } = usePreferencias()
  const voice = useAdministradorVoz(voiceEnabled)
  const { cancelCategory } = voice
  const speedAlertActive = useRef(false)
  const {
    tareas: tasks,
    agregarTarea: addTask,
    cambiarEstadoTarea: updateTaskStatus,
    checklistPreviaje,
    alternarItemChecklist,
    listaPreviajeCompleta,
  } = useTareasMantenimiento()
  const { telemetry, updateTelemetry } = useTelemetriaDemostracion()
  const busqueda = useBuscadorDestinos(view)
  const speak = voice.speak
  const {
    posicion: position,
    estadoGps: gpsStatus,
    velocidad: speed,
    distancia,
    trayectos: trips,
    eliminarTrayecto: deleteTrip,
    trayectoIniciado: tripStarted,
    velocidadSimulada,
    simuladorActivo,
    alternarSimulador,
    cambiarVelocidadSimulada,
    iniciarGps: startGps,
    alternarTrayecto: toggleTrip,
  } = useSeguimientoTrayecto({ usuarioId: auth.user.id, anunciar: speak, alCambiarPosicion: busqueda.actualizarPosicion, consumoSimulado: telemetry.consumption })
  const speedSource = simuladorActivo ? 'simulated' : gpsStatus === 'active' ? 'gps' : 'unavailable'

  useEffect(() => {
    localStorage.setItem('autodash-speed-limit', String(speedLimit))
  }, [speedLimit])

  useEffect(() => {
    localStorage.setItem('autodash-navigation-voice', String(navigationVoiceEnabled))
    if (!navigationVoiceEnabled) cancelCategory('navigation')
  }, [cancelCategory, navigationVoiceEnabled])

  useEffect(() => {
    if (speedSource === 'unavailable') return
    const decision = evaluarAlertaVelocidad(speed, speedLimit, speedAlertActive.current)
    if (decision === 'reset') {
      speedAlertActive.current = false
      return
    }
    if (decision === 'alert' && voiceEnabled) {
      speedAlertActive.current = true
      speak('Advertencia: velocidad superior al límite establecido', {
        category: 'speed',
        key: `speed-limit-${speedLimit}`,
      })
    }
  }, [speed, speedLimit, speedSource, speak, voiceEnabled])

  useEffect(() => {
    if (!navigationVoiceEnabled || !voiceEnabled || !routeSummary) {
      cancelCategory('navigation')
      return
    }
    const nextInstruction = routeSummary.steps?.[0]
    speak(
      `Ruta a ${routeSummary.name}. Distancia: ${routeSummary.distanceLabel}. Duración estimada: ${routeSummary.durationLabel}.${nextInstruction ? ` Próxima indicación: ${nextInstruction}.` : ''}`,
      { category: 'navigation', key: `route-${routeSummary.name}-${routeSummary.distance}` },
    )
  }, [cancelCategory, navigationVoiceEnabled, routeSummary, speak, voiceEnabled])
  const toggleTripWithFeedback = useCallback(() => {
    if (!tripStarted && !listaPreviajeCompleta) return
    toggleTrip(busqueda.destino?.name)
    if (tripStarted && notificaciones && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('AutoDash', { body: 'Tu trayecto quedó guardado en el historial.' })
    }
    if (tripStarted && sonido) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (AudioContext) {
        const audio = new AudioContext()
        const oscillator = audio.createOscillator()
        const volume = audio.createGain()
        oscillator.frequency.value = 660
        volume.gain.value = 0.08
        oscillator.connect(volume)
        volume.connect(audio.destination)
        oscillator.start()
        oscillator.stop(audio.currentTime + 0.12)
        oscillator.addEventListener('ended', () => audio.close(), { once: true })
      }
    }
  }, [busqueda.destino?.name, listaPreviajeCompleta, notificaciones, sonido, toggleTrip, tripStarted])
  const weatherLatitude = position ? Number(position.lat.toFixed(2)) : null
  const weatherLongitude = position ? Number(position.lng.toFixed(2)) : null

  useEffect(() => {
    let timeout
    const updateClock = () => {
      setClock(new Date())
      timeout = window.setTimeout(updateClock, 60000 - Date.now() % 60000 + 20)
    }
    timeout = window.setTimeout(updateClock, 60000 - Date.now() % 60000 + 20)
    return () => window.clearTimeout(timeout)
  }, [])

  useEffect(() => {
    if (gpsStatus !== 'active' || weatherLatitude === null || weatherLongitude === null) return undefined

    let active = true
    consultarClima(weatherLatitude, weatherLongitude)
      .then((result) => {
        if (active) setWeather({ latitude: weatherLatitude, longitude: weatherLongitude, data: result })
      })
      .catch(() => {
        if (active) setWeather({ latitude: weatherLatitude, longitude: weatherLongitude, data: null })
      })

    return () => {
      active = false
    }
  }, [gpsStatus, weatherLatitude, weatherLongitude])

  const updateRouteSummary = useCallback((summary) => {
    setRouteSummary(summary)
  }, [])

  const statusText = { idle: 'GPS desconectado', searching: 'Buscando señal GPS…', active: 'GPS conectado', denied: 'Permiso de ubicación denegado', error: 'No se pudo obtener la ubicación', unsupported: 'GPS no compatible con este navegador', insecure: 'GPS requiere HTTPS' }[gpsStatus]
  const weatherMatchesLocation = weather?.latitude === weatherLatitude
    && weather?.longitude === weatherLongitude
  const currentWeather = weatherMatchesLocation ? weather.data : null
  const weatherLoading = gpsStatus === 'active'
    && weatherLatitude !== null
    && weatherLongitude !== null
    && !weatherMatchesLocation
  const weatherError = weatherMatchesLocation && !weather.data
  const weatherStatus = weatherLoading
    ? 'Actualizando con la ubicación GPS…'
    : currentWeather
      ? gpsStatus === 'active' ? 'Clima local según GPS' : 'Última ubicación GPS'
      : weatherError
        ? 'No se pudo consultar el clima local'
        : 'Activa el GPS para consultar el clima local'

  return (
    <div className={`app-shell device-${device}${highContrast ? ' high-contrast' : ''}${darkMode ? ' dark-mode' : ''}${largeText ? ' large-text' : ''}${menuOpen ? ' menu-open' : ''}`}>
      <BarraLateral navigation={navigation} view={view} setView={setView} menuOpen={menuOpen} setMenuOpen={setMenuOpen} mediaSection={mediaSection} setMediaSection={setMediaSection} user={auth.user} onSignOut={auth.cerrarSesion} />

      {menuOpen && <button className="mobile-scrim" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)} />}

      <main id="panel" className="main-area">
        <BarraSuperior viewLabel={view === 'media' ? `Multimedia · ${mediaSection === 'music' ? 'Música' : 'Video'}` : navigation.find((item) => item.id === view)?.label || 'Configuración'} gpsStatus={gpsStatus} statusText={statusText} setMenuOpen={setMenuOpen} menuOpen={menuOpen} themeMode={themeMode} setThemeMode={setThemeMode} pwa={pwa} />

        <div className="page-content">
          {gpsStatus === 'insecure' && (
            <div className="gps-security-notice" role="alert">
              <ShieldCheck size={17} />
              <span>Chrome bloquea la ubicación en esta dirección HTTP. Publica el sitio en Netlify y ábrelo con su dirección HTTPS; después, permite la ubicación en el navegador.</span>
            </div>
          )}

          {!tripStarted && !listaPreviajeCompleta && view !== 'maintenance' && (
            <p className="trip-prerequisite-note" role="status">
              Completa la lista pre-viaje en Mantenimiento para habilitar el inicio del trayecto.
              <button type="button" className="subtle-button" onClick={() => setView('maintenance')}>Abrir lista</button>
            </p>
          )}

          {view === 'dashboard' && (
            <SeccionPanel
              greeting={saludoPorHora(clock)}
              tripStarted={tripStarted}
              speed={speed}
              speedSimulatorActive={simuladorActivo}
              simulatedSpeed={velocidadSimulada}
              toggleSpeedSimulator={alternarSimulador}
              changeSimulatedSpeed={cambiarVelocidadSimulada}
              gpsStatus={gpsStatus}
              phoneBattery={phoneBattery}
              batteryAvailability={batteryAvailability}
              distance={distancia}
              tripCount={trips.length}
              trips={trips}
              canStartTrip={listaPreviajeCompleta}
              units={unidades}
              privacy={privacidad}
              weather={currentWeather}
              weatherStatus={weatherStatus}
              weatherLoading={weatherLoading}
              position={position}
              setMediaSection={setMediaSection}
              alternarTrayecto={toggleTripWithFeedback}
              startGps={startGps}
              setView={setView}
            />
          )}

          {view === 'map' && (
            <SeccionNavegacion
              position={position}
              gpsStatus={gpsStatus}
              destinationInput={busqueda.entrada}
              setDestinationInput={busqueda.cambiarEntrada}
              destinationSuggestions={busqueda.sugerencias}
              suggestionsLoading={busqueda.buscando}
              suggestionsOpen={busqueda.sugerenciasAbiertas}
              setSuggestionsOpen={busqueda.setSugerenciasAbiertas}
              activeSuggestion={busqueda.sugerenciaActiva}
              chooseDestination={busqueda.seleccionarDestino}
              handleDestinationKeyDown={busqueda.manejarTeclasDestino}
              startGps={startGps}
              destination={busqueda.destino}
              tripStarted={tripStarted}
              canStartTrip={listaPreviajeCompleta}
              toggleTrip={toggleTripWithFeedback}
              darkMode={darkMode}
              privacy={privacidad}
              units={unidades}
              onRouteReady={updateRouteSummary}
            />
          )}

          {view === 'history' && <SeccionTrayectos trips={trips} deleteTrip={deleteTrip} tripStarted={tripStarted} toggleTrip={toggleTripWithFeedback} startGps={startGps} setView={setView} canStartTrip={listaPreviajeCompleta} units={unidades} />}
          {view === 'maintenance' && (
            <SeccionMantenimiento
              tasks={tasks}
              addTask={addTask}
              updateTaskStatus={updateTaskStatus}
              checklistPreviaje={checklistPreviaje}
              alternarItemChecklist={alternarItemChecklist}
              listaPreviajeCompleta={listaPreviajeCompleta}
            />
          )}
          {view === 'media' && <SeccionMultimedia userId={auth.user.id} isVideoPlayerLocked={videoBlocked || mediaSection !== 'video'} mediaTab={mediaSection} setMediaTab={setMediaSection} />}
          {view === 'voice' && (
            <SeccionAccesibilidad
              voiceEnabled={voiceEnabled}
              toggleVoice={toggleVoice}
              voiceState={voice}
              voiceSettings={voice.settings}
              setVoiceSettings={voice.setSettings}
              speak={voice.speak}
              speed={speed}
              speedSource={speedSource}
              speedLimit={speedLimit}
              setSpeedLimit={setSpeedLimit}
              navigationVoice={navigationVoiceEnabled}
              setNavigationVoice={setNavigationVoiceEnabled}
              routeSummary={routeSummary}
              units={unidades}
            />
          )}
          {view === 'settings' && (
            <SeccionConfiguracion
              device={device}
              setDevice={setDevice}
              themeMode={themeMode}
              setThemeMode={setThemeMode}
              darkMode={darkMode}
              highContrast={highContrast}
              setHighContrast={setHighContrast}
              largeText={largeText}
              setLargeText={setLargeText}
              voiceEnabled={voiceEnabled}
              alternarVoz={toggleVoice}
              telemetry={telemetry}
              updateTelemetry={updateTelemetry}
              notifications={notificaciones}
              enableNotifications={activarNotificaciones}
              notificationPermission={estadoNotificaciones}
              sound={sonido}
              setSound={setSonido}
              privacy={privacidad}
              setPrivacy={setPrivacidad}
              units={unidades}
              setUnits={setUnidades}
              language={idioma}
              setLanguage={setIdioma}
              gpsStatus={gpsStatus}
              startGps={startGps}
            />
          )}
        </div>
      </main>
      <nav className="mobile-nav" aria-label="Navegación rápida">
        {navigation.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            className={view === id ? 'active' : ''}
            aria-label={label}
            aria-current={view === id ? 'page' : undefined}
            onClick={() => setView(id)}
          >
            <Icon size={18} />
            <span>{mobileNavigationLabels[id]}</span>
          </button>
        ))}
      </nav>
      {view === 'media' && mediaSection === 'video' && (
        <PanelBloqueoMovimiento onBloqueoChange={setVideoBlocked} />
      )}
    </div>
  )
}

export default Aplicacion
