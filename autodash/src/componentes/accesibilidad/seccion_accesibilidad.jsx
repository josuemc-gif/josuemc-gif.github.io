import { useState } from 'react'
import { AlertTriangle, Gauge, Navigation, Route, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react'
import './accesibilidad.css'

export function SeccionAccesibilidad({
  voiceEnabled,
  toggleVoice,
  voiceState,
  voiceSettings,
  setVoiceSettings,
  speak,
  speed,
  speedSource,
  speedLimit,
  setSpeedLimit,
  navigationVoice,
  setNavigationVoice,
  routeSummary,
  units = 'metric',
}) {
  const [stepProgress, setStepProgress] = useState({ routeKey: '', index: 0 })
  const steps = routeSummary?.steps || []
  const routeKey = routeSummary
    ? `${routeSummary.name}-${routeSummary.distance}-${routeSummary.duration}-${steps[0] || ''}`
    : ''
  const stepIndex = stepProgress.routeKey === routeKey
    ? stepProgress.index
    : routeSummary?.steps?.length ? 1 : 0
  const currentStep = steps[stepIndex]
  const speedUnit = units === 'imperial' ? 'mph' : 'km/h'
  const displayedLimit = units === 'imperial' ? Math.round(speedLimit / 1.609344) : speedLimit

  function leerSiguienteIndicacion() {
    if (!currentStep) return
    speak(currentStep.text, {
      category: 'navigation',
      key: `step-${routeSummary.name}-${stepIndex}`,
    })
    setStepProgress({ routeKey, index: stepIndex + 1 })
  }

  const statusLabel = !voiceState.available
    ? 'VOZ NO DISPONIBLE'
    : voiceEnabled
      ? 'VOZ ACTIVADA'
      : 'VOZ DESACTIVADA'
  const statusClass = !voiceState.available ? 'unavailable' : voiceEnabled ? 'enabled' : 'disabled'

  return (
    <section className="module-page accessibility-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> ACCESIBILIDAD</div>
          <h1>Asistente de voz y accesibilidad<span>.</span></h1>
          <p>Escucha alertas y datos de ruta; el panel, el GPS y el mapa siguen funcionando por separado.</p>
        </div>
      </div>

      <article className="panel voice-status-panel">
        <div className="voice-status-copy">
          <span className={`voice-status-indicator ${statusClass}`}><i />{statusLabel}</span>
          <h2>{voiceState.available ? 'Comunicación por voz' : 'Servicio no compatible'}</h2>
          <p role="status" aria-live="polite">
            {!voiceState.available
              ? 'El servicio de instrucciones por voz no está disponible en este navegador o dispositivo.'
              : voiceState.error
                ? `No se pudo reproducir el mensaje: ${voiceState.error}`
                : voiceState.currentMessage
                  ? `Reproduciendo: ${voiceState.currentMessage}`
                  : 'La voz no altera el funcionamiento visual del Dashboard ni del mapa.'}
          </p>
        </div>
        <button
          type="button"
          className={`voice-main-button${voiceEnabled ? ' active' : ''}`}
          aria-pressed={voiceEnabled}
          disabled={!voiceState.available}
          onClick={toggleVoice}
        >
          {voiceEnabled ? <VolumeX size={18} /> : <Volume2 size={18} />}
          {voiceEnabled ? 'Desactivar voz' : 'Activar voz'}
        </button>
      </article>

      <div className="voice-feature-grid">
        <article className="panel voice-feature-card">
          <div className="section-title">
            <div><span className="section-kicker">ALERTA DE VELOCIDAD</span><h2>Límite personalizado</h2></div>
            <span className="title-icon"><Gauge size={18} /></span>
          </div>
          <p className="voice-feature-description">Se avisa una vez al superar el límite y se rearma cuando la velocidad vuelve al límite o baja.</p>
          <label className="voice-range-control">
            <span>Límite <strong>{displayedLimit} {speedUnit}</strong></span>
            <input
              type="range"
              min="10"
              max="120"
              step="1"
              value={speedLimit}
              aria-label="Límite de velocidad en kilómetros por hora"
              onChange={(event) => setSpeedLimit(Number(event.target.value))}
            />
          </label>
          <div className="voice-data-row"><span>Velocidad actual</span><strong>{Number.isFinite(speed) ? `${Math.round(units === 'imperial' ? speed / 1.609344 : speed)} ${speedUnit}` : 'Sin dato'}</strong></div>
          <div className="voice-data-row"><span>Fuente</span><strong>{speedSource === 'simulated' ? 'Simulador educativo' : speedSource === 'gps' ? 'GPS del dispositivo' : 'Sin señal GPS'}</strong></div>
          <p className="voice-note"><AlertTriangle size={14} /> La señal GPS procede del dispositivo; no es telemetría del vehículo.</p>
        </article>

        <article className="panel voice-feature-card">
          <div className="section-title">
            <div><span className="section-kicker">NAVEGACIÓN</span><h2>Instrucciones habladas</h2></div>
            <span className="title-icon"><Navigation size={18} /></span>
          </div>
          <div className="voice-toggle-row">
            <span><strong>Voz de navegación</strong><small>Independiente del mapa y de su visualización.</small></span>
            <button
              type="button"
              role="switch"
              aria-checked={navigationVoice}
              className={`toggle${navigationVoice ? ' on' : ''}`}
              onClick={() => setNavigationVoice((current) => !current)}
              aria-label="Activar voz de navegación"
            ><i /></button>
          </div>
          {routeSummary ? (
            <>
              <div className="voice-data-row"><span>Destino</span><strong>{routeSummary.name}</strong></div>
              <div className="voice-data-row"><span>Distancia y duración</span><strong>{routeSummary.distanceLabel} · {routeSummary.durationLabel}</strong></div>
              {currentStep && <div className="voice-next-step"><small>INDICACIÓN DISPONIBLE ({stepIndex + 1}/{steps.length})</small><strong>{currentStep.text}</strong></div>}
              <button
                type="button"
                className="secondary-button voice-route-button"
                disabled={!voiceEnabled || !navigationVoice || !currentStep}
                onClick={leerSiguienteIndicacion}
              ><Route size={15} /> Leer siguiente indicación</button>
              <small className="voice-small-note">Datos de ruta calculados por OSRM. Las indicaciones no se activan por proximidad GPS.</small>
            </>
          ) : (
            <p className="voice-feature-description">Selecciona un destino en Navegación para cargar el resumen y las indicaciones que proporcione la ruta.</p>
          )}
        </article>

        <article className="panel voice-feature-card voice-settings-card">
          <div className="section-title">
            <div><span className="section-kicker">PREFERENCIAS</span><h2>Configuración de voz</h2></div>
            <span className="title-icon"><SlidersHorizontal size={18} /></span>
          </div>
          <label className="voice-select-control">
            <span>Voz en español</span>
            <select
              value={voiceSettings.voiceURI}
              onChange={(event) => {
                const voice = voiceState.voices.find((item) => item.voiceURI === event.target.value)
                setVoiceSettings((settings) => ({
                  ...settings,
                  voiceURI: voice?.voiceURI || '',
                  lang: voice?.lang || 'es-MX',
                }))
              }}
            >
              <option value="">Automática · español de México preferido</option>
              {voiceState.voices.filter((voice) => voice.lang?.toLowerCase().startsWith('es')).map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>
              ))}
            </select>
          </label>
          <label className="voice-range-control">
            <span>Velocidad de lectura <strong>{voiceSettings.rate.toFixed(1)}×</strong></span>
            <input type="range" min="0.7" max="1.5" step="0.1" value={voiceSettings.rate} onChange={(event) => setVoiceSettings((settings) => ({ ...settings, rate: Number(event.target.value) }))} />
          </label>
          <label className="voice-range-control">
            <span>Volumen <strong>{Math.round(voiceSettings.volume * 100)}%</strong></span>
            <input type="range" min="0" max="1" step="0.05" value={voiceSettings.volume} onChange={(event) => setVoiceSettings((settings) => ({ ...settings, volume: Number(event.target.value) }))} />
          </label>
          <button
            type="button"
            className="secondary-button voice-test-button"
            disabled={!voiceEnabled || !voiceState.available}
            onClick={() => speak('Prueba de instrucciones por voz de AutoDash', { category: 'system', key: 'voice-test' })}
          ><Volume2 size={15} /> Probar voz</button>
          {!voiceState.voices.length && voiceState.available && <small className="voice-small-note">El navegador aún no ha proporcionado voces. Se usará la voz predeterminada del dispositivo.</small>}
        </article>
      </div>
    </section>
  )
}
