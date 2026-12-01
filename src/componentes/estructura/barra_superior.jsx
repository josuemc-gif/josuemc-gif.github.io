import { Bell, Copy, Download, Gauge, Menu, Monitor, Moon, Sun, X } from 'lucide-react'

export function BarraSuperior({ viewLabel, gpsStatus, statusText, setMenuOpen, menuOpen, themeMode, setThemeMode, pwa }) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-button menu-toggle"
        aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-controls="primary-navigation"
        aria-expanded={menuOpen}
        title={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <Menu size={20} />
      </button>

      <a className="topbar-brand" href="#panel" aria-label="AutoDash, ir al panel">
        <span className="topbar-brand-mark"><Gauge size={16} /></span>
        <strong>AutoDash</strong>
      </a>
      <span className="topbar-divider" />
      <div className="breadcrumbs">
        <strong>{viewLabel}</strong>
        <span className="topbar-tagline">Diseño moderno, intuitivo y funcional</span>
      </div>

      <div className="topbar-actions">
        <div className="topbar-theme" role="group" aria-label="Tema de la aplicación">
          {[
            { id: 'light', label: 'Claro', Icon: Sun },
            { id: 'dark', label: 'Oscuro', Icon: Moon },
            { id: 'system', label: 'Automático', Icon: Monitor },
          ].map(({ id, label, Icon }) => (
            <button type="button" key={id} className={themeMode === id ? 'active' : ''} aria-label={`Tema ${label}`} aria-pressed={themeMode === id} onClick={() => setThemeMode(id)}>
              <Icon size={14} /><span>{label}</span>
            </button>
          ))}
        </div>
        {!pwa.instalada && (
          <div className="pwa-install-control">
            <button type="button" className="pwa-install-button" onClick={pwa.instalarAplicacion}>
              <Download size={14} />
              <span>Descargar web</span>
            </button>
            {pwa.mensajeInstalacion && (
              <div className="pwa-install-hint" role="status">
                <span>{pwa.mensajeInstalacion}</span>
                <div>
                  <button type="button" aria-label="Copiar dirección de AutoDash" title="Copiar dirección" onClick={pwa.copiarDireccion}>
                    <Copy size={14} />
                  </button>
                  <button type="button" aria-label="Cerrar mensaje de instalación" title="Cerrar mensaje" onClick={pwa.cerrarMensajeInstalacion}>
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        <span className={`connection-pill${gpsStatus === 'active' ? ' connected' : ''}`}>
          <i />
          {statusText}
        </span>
        <button className="icon-button notification-button" aria-label="Notificaciones no configuradas" title="Notificaciones no configuradas" disabled>
          <Bell size={18} />
        </button>
        <span className="today-date">
          {new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date())}
        </span>
      </div>
    </header>
  )
}
