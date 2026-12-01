import { useCallback, useEffect, useState } from 'react'

const prioridades = { speed: 0, navigation: 1, navigationInfo: 2, system: 3 }
const claveConfiguracion = 'autodash-voice-settings'

export function evaluarAlertaVelocidad(velocidad, limite, alertaActiva) {
  if (!Number.isFinite(velocidad) || !Number.isFinite(limite)) return 'none'
  if (velocidad <= limite) return alertaActiva ? 'reset' : 'none'
  return alertaActiva ? 'none' : 'alert'
}

function leerConfiguracion() {
  try {
    const guardada = JSON.parse(localStorage.getItem(claveConfiguracion))
    return {
      voiceURI: typeof guardada?.voiceURI === 'string' ? guardada.voiceURI : '',
      lang: typeof guardada?.lang === 'string' ? guardada.lang : 'es-MX',
      rate: Number.isFinite(guardada?.rate) ? Math.min(1.5, Math.max(0.7, guardada.rate)) : 1,
      volume: Number.isFinite(guardada?.volume) ? Math.min(1, Math.max(0, guardada.volume)) : 1,
    }
  } catch {
    return { voiceURI: '', lang: 'es-MX', rate: 1, volume: 1 }
  }
}

export function crearAdministradorVoz({
  synthesis,
  Utterance,
  onStateChange = () => {},
}) {
  const available = Boolean(
    synthesis
    && typeof synthesis.speak === 'function'
    && typeof synthesis.cancel === 'function'
    && typeof Utterance === 'function',
  )
  let enabled = false
  let settings = { voiceURI: '', lang: 'es-MX', rate: 1, volume: 1 }
  let queue = []
  let current = null
  let sequence = 0
  let voices = []
  let error = ''

  function publish() {
    onStateChange({
      available,
      status: !available ? 'unavailable' : error ? 'error' : !enabled ? 'disabled' : current ? 'speaking' : 'ready',
      currentMessage: current?.text || '',
      error,
      voices,
    })
  }

  function finish(item) {
    if (current !== item) return
    current = null
    pump()
  }

  function pump() {
    if (!available || !enabled || current) {
      publish()
      return
    }
    while (queue.length && queue[0].expiresAt < Date.now()) queue.shift()
    const item = queue.shift()
    if (!item) {
      publish()
      return
    }

    current = item
    error = ''
    try {
      const utterance = new Utterance(item.text)
      const selectedVoice = voices.find((voice) => voice.voiceURI === settings.voiceURI)
        || voices.find((voice) => voice.lang?.toLowerCase() === 'es-mx')
        || voices.find((voice) => voice.lang?.toLowerCase().startsWith('es'))
      utterance.lang = selectedVoice?.lang || settings.lang || 'es-MX'
      utterance.rate = settings.rate
      utterance.volume = settings.volume
      if (selectedVoice) utterance.voice = selectedVoice
      utterance.onstart = publish
      utterance.onend = () => finish(item)
      utterance.onerror = (event) => {
        if (current !== item) return
        error = event.error || 'No se pudo reproducir el mensaje.'
        current = null
        publish()
        pump()
      }
      publish()
      synthesis.speak(utterance)
    } catch (caught) {
      error = caught instanceof Error ? caught.message : 'No se pudo iniciar la voz.'
      current = null
      publish()
      pump()
    }
  }

  return {
    available,
    setEnabled(nextEnabled) {
      enabled = Boolean(nextEnabled && available)
      if (!enabled) {
        queue = []
        current = null
        if (available) synthesis.cancel()
      }
      error = ''
      publish()
    },
    setSettings(nextSettings) {
      settings = { ...settings, ...nextSettings }
    },
    refreshVoices() {
      voices = available && typeof synthesis.getVoices === 'function' ? synthesis.getVoices() : []
      publish()
      return voices
    },
    speak(text, { category = 'system', key = text, maxAgeMs = 30000 } = {}) {
      if (!available || !enabled || typeof text !== 'string' || !text.trim()) return false
      const priority = prioridades[category] ?? prioridades.system
      const duplicate = current?.category === category && current.key === key
        || queue.some((item) => item.category === category && item.key === key)
      if (duplicate) return false
      if (category === 'navigation' || category === 'navigationInfo') {
        queue = queue.filter((item) => item.category !== category)
        if (current?.category === category) {
          current = null
          synthesis.cancel()
        }
      } else if (current && priority < current.priority) {
        current = null
        synthesis.cancel()
      }
      const item = {
        text: text.trim(),
        category,
        key,
        priority,
        sequence: sequence++,
        expiresAt: Date.now() + maxAgeMs,
      }
      queue.push(item)
      queue.sort((left, right) => left.priority - right.priority || left.sequence - right.sequence)
      if (queue.length > 8) queue.pop()
      pump()
      return true
    },
    cancelCategory(category) {
      queue = queue.filter((item) => item.category !== category)
      if (current?.category === category) {
        current = null
        synthesis.cancel()
        pump()
      }
      publish()
    },
    destroy() {
      queue = []
      current = null
      enabled = false
      if (available) synthesis.cancel()
    },
  }
}

export function useAdministradorVoz(enabled) {
  const [settings, setSettings] = useState(leerConfiguracion)
  const [voiceState, setVoiceState] = useState({
    available: typeof window !== 'undefined'
      && typeof window.speechSynthesis !== 'undefined'
      && typeof window.SpeechSynthesisUtterance === 'function',
    status: 'disabled',
    currentMessage: '',
    error: '',
    voices: [],
  })
  const [manager] = useState(() => crearAdministradorVoz({
    synthesis: typeof window !== 'undefined' ? window.speechSynthesis : null,
    Utterance: typeof window !== 'undefined' ? window.SpeechSynthesisUtterance : null,
    onStateChange: setVoiceState,
  }))

  useEffect(() => {
    const actualizarVoces = () => {
      const availableVoices = manager.refreshVoices()
      setVoiceState((current) => ({
        ...current,
        voices: availableVoices,
        available: manager.available,
      }))
    }
    actualizarVoces()
    window.speechSynthesis?.addEventListener?.('voiceschanged', actualizarVoces)
    return () => {
      window.speechSynthesis?.removeEventListener?.('voiceschanged', actualizarVoces)
      manager.destroy()
    }
  }, [manager])

  useEffect(() => {
    manager.setEnabled(enabled)
  }, [enabled, manager])

  useEffect(() => {
    manager.setSettings(settings)
    localStorage.setItem(claveConfiguracion, JSON.stringify(settings))
  }, [manager, settings])

  const speak = useCallback((text, options) => manager.speak(text, options), [manager])
  const cancelCategory = useCallback((category) => manager.cancelCategory(category), [manager])

  return {
    ...voiceState,
    settings,
    setSettings,
    speak,
    cancelCategory,
  }
}
