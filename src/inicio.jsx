import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/base.css'
import Aplicacion from './aplicacion.jsx'

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    }).catch((error) => {
      console.error('No se pudo registrar el modo sin conexión de AutoDash.', error)
    })
  }, { once: true })
}

// ARRANQUE DE LA PÁGINA: index.html debe conservar el elemento #root donde React monta toda la aplicación.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Aplicacion />
  </StrictMode>,
)
