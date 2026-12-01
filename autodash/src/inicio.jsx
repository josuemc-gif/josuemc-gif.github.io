import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilos/base.css'
import Aplicacion from './aplicacion.jsx'

// ARRANQUE DE LA PÁGINA: index.html debe conservar el elemento #root donde React monta toda la aplicación.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Aplicacion />
  </StrictMode>,
)
