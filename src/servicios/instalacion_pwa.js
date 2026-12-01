import { useEffect, useState } from 'react'

function isStandaloneApp() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export function useInstalacionPwa() {
  const [instalada, setInstalada] = useState(() => isStandaloneApp())
  const [promptInstalacion, setPromptInstalacion] = useState(null)
  const [mensajeInstalacion, setMensajeInstalacion] = useState('')

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)')
    const actualizarEstado = () => setInstalada(displayMode.matches || window.navigator.standalone === true)
    const guardarPrompt = (event) => {
      event.preventDefault()
      setPromptInstalacion(event)
    }
    const marcarInstalada = () => {
      setInstalada(true)
      setPromptInstalacion(null)
      setMensajeInstalacion('')
    }

    displayMode.addEventListener('change', actualizarEstado)
    window.addEventListener('beforeinstallprompt', guardarPrompt)
    window.addEventListener('appinstalled', marcarInstalada)

    return () => {
      displayMode.removeEventListener('change', actualizarEstado)
      window.removeEventListener('beforeinstallprompt', guardarPrompt)
      window.removeEventListener('appinstalled', marcarInstalada)
    }
  }, [])

  async function instalarAplicacion() {
    setMensajeInstalacion('')
    if (!promptInstalacion) {
      const esNavegadorIntegrado = navigator.userAgent.includes('Electron')
      setMensajeInstalacion(esNavegadorIntegrado
        ? `El navegador integrado de VS Code no puede instalar PWAs. Abre ${window.location.href} en Chrome o Edge y elige «Instalar AutoDash» en el menú.`
        : 'Abre el menú del navegador y elige «Instalar AutoDash» o «Añadir a pantalla de inicio».')
      return
    }

    try {
      const prompt = promptInstalacion
      setPromptInstalacion(null)
      await prompt.prompt()
      const { outcome } = await prompt.userChoice
      if (outcome === 'accepted') {
        setInstalada(true)
      } else {
        setMensajeInstalacion('La instalación se canceló. Puedes instalar AutoDash después desde el menú del navegador.')
      }
    } catch (error) {
      console.error('No se pudo iniciar la instalación de AutoDash.', error)
      setMensajeInstalacion('No se pudo iniciar la instalación. Inténtalo desde el menú del navegador.')
    }
  }

  async function copiarDireccion() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setMensajeInstalacion('Dirección copiada. Ábrela en Chrome o Edge para instalar AutoDash.')
    } catch (error) {
      console.error('No se pudo copiar la dirección de AutoDash.', error)
      setMensajeInstalacion(`Copia esta dirección y ábrela en Chrome o Edge: ${window.location.href}`)
    }
  }

  return {
    instalada,
    instalarAplicacion,
    mensajeInstalacion,
    copiarDireccion,
    cerrarMensajeInstalacion: () => setMensajeInstalacion(''),
  }
}
