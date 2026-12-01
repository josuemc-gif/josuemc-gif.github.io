import assert from 'node:assert/strict'
import test from 'node:test'
import { crearAdministradorVoz, evaluarAlertaVelocidad } from './administrador_voz.js'

class Utterance {
  constructor(text) {
    this.text = text
  }
}

function crearSintesis() {
  const utterances = []
  return {
    utterances,
    speak(utterance) {
      utterances.push(utterance)
    },
    cancel() {},
    getVoices() {
      return [{ voiceURI: 'mexican', lang: 'es-MX' }]
    },
  }
}

test('la alerta se emite al superar el límite y se rearma al volver al límite', () => {
  assert.equal(evaluarAlertaVelocidad(30, 30, false), 'none')
  assert.equal(evaluarAlertaVelocidad(31, 30, false), 'alert')
  assert.equal(evaluarAlertaVelocidad(45, 30, true), 'none')
  assert.equal(evaluarAlertaVelocidad(30, 30, true), 'reset')
  assert.equal(evaluarAlertaVelocidad(31, 30, false), 'alert')
})

test('la cola evita duplicados, ordena prioridades y cancela al desactivar', () => {
  const synthesis = crearSintesis()
  const manager = crearAdministradorVoz({ synthesis, Utterance })
  manager.setEnabled(true)
  manager.refreshVoices()

  manager.speak('Ruta calculada', { category: 'navigation', key: 'route-1' })
  manager.speak('Advertencia de velocidad', { category: 'speed', key: 'speed-limit' })
  assert.equal(synthesis.utterances[1].text, 'Advertencia de velocidad')
  assert.equal(manager.speak('Advertencia de velocidad', { category: 'speed', key: 'speed-limit' }), false)
  synthesis.utterances[1].onend()
  manager.setEnabled(false)
  assert.equal(manager.speak('No debe sonar'), false)
  manager.destroy()
})

test('reporta el servicio no disponible sin lanzar errores', () => {
  const manager = crearAdministradorVoz({ synthesis: null, Utterance: null })
  assert.equal(manager.available, false)
  manager.setEnabled(true)
  assert.equal(manager.speak('Prueba'), false)
})

test('mantiene prioridades en espera y sustituye indicaciones de navegación obsoletas', () => {
  const synthesis = crearSintesis()
  const manager = crearAdministradorVoz({ synthesis, Utterance })
  manager.setEnabled(true)
  manager.speak('Alerta urgente', { category: 'speed', key: 'urgent' })
  manager.speak('Mensaje general', { category: 'system', key: 'general' })
  manager.speak('Ruta anterior', { category: 'navigation', key: 'old-route' })
  manager.speak('Ruta nueva', { category: 'navigation', key: 'new-route' })
  manager.speak('Aviso de navegación', { category: 'navigationInfo', key: 'nav-info' })

  synthesis.utterances[0].onend()
  assert.equal(synthesis.utterances[1].text, 'Ruta nueva')
  synthesis.utterances[1].onend()
  assert.equal(synthesis.utterances[2].text, 'Aviso de navegación')
  synthesis.utterances[2].onend()
  assert.equal(synthesis.utterances[3].text, 'Mensaje general')
  manager.destroy()
})
