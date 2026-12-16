import { NavLink, useLocation } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext.jsx'

function IconoNav({ nombre, className = 'h-4 w-4 shrink-0' }) {
  switch (nombre) {
    case 'resumen':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    case 'pedidos':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      )
    case 'repartidores':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 17h8M5 17a2 2 0 104 0 2 2 0 00-4 0zm10 0a2 2 0 104 0 2 2 0 00-4 0zM3 17V6a1 1 0 011-1h11v12m0-7h4l2 3v4h-6" />
        </svg>
      )
    case 'stock':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      )
    case 'reposicion':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      )
    case 'catalogo':
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
        </svg>
      )
    default:
      return null
  }
}

function ContenidoPanel({ alNavegar }) {
  const { pathname } = useLocation()
  const {
    productos,
    repartidores,
    resumen,
    actualizando,
    recargarDatos,
    limpiarMensajes,
  } = useAdmin()

  const grupos = [
    {
      titulo: 'General',
      items: [
        {
          to: '/administradora',
          etiqueta: 'Resumen',
          icono: 'resumen',
          end: true,
        },
      ],
    },
    {
      titulo: 'Operaciones',
      items: [
        {
          to: '/administradora/pedidos',
          etiqueta: 'Pedidos de clientes',
          icono: 'pedidos',
          badge: resumen.sinAsignar > 0 ? resumen.sinAsignar : null,
          badgeAlerta: resumen.sinAsignar > 0,
        },
        {
          to: '/administradora/repartidores',
          etiqueta: 'Repartidores',
          icono: 'repartidores',
          badge: repartidores.length > 0 ? repartidores.length : null,
          badgeAlerta: false,
        },
      ],
    },
    {
      titulo: 'Inventario y Catálogo',
      items: [
        {
          to: '/administradora/stock',
          etiqueta: 'Control de stock',
          icono: 'stock',
          badge: resumen.stockBajo > 0 ? resumen.stockBajo : null,
          badgeAlerta: resumen.stockBajo > 0,
        },
        {
          to: '/administradora/reposicion',
          etiqueta: 'Solicitar stock',
          icono: 'reposicion',
          badge: resumen.enCurso > 0 ? resumen.enCurso : null,
          badgeAlerta: false,
        },
        {
          to: '/administradora/productos',
          etiqueta: 'Catálogo de productos',
          icono: 'catalogo',
          badge: productos.length > 0 ? productos.length : null,
          badgeAlerta: false,
          esCatalogo: true,
        },
      ],
    },
  ]

  const manejarClickEnlace = () => {
    limpiarMensajes()
    alNavegar?.()
  }

  return (
    <div className="flex h-full flex-col bg-[#0A2540] text-white">
      <div className="border-b border-white/10 px-5 py-5 text-center">
        <p className="m-0 text-xl font-extrabold tracking-wide text-white">
          Panel de Control
        </p>
      </div>

      <div className="px-4 pt-4">
        <NavLink
          to="/administradora/productos/nuevo"
          onClick={manejarClickEnlace}
          className={({ isActive }) =>
            `flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white no-underline shadow-sm transition ${
              isActive
                ? 'bg-[#e03d00] ring-2 ring-white/40'
                : 'bg-[#FF4500] hover:bg-[#e03d00]'
            }`
          }
        >
          <span aria-hidden="true">+</span>
          <span>Nuevo Producto</span>
        </NavLink>
      </div>

      <nav
        aria-label="Secciones de administración"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-5"
      >
        {grupos.map((grupo) => (
          <div key={grupo.titulo}>
            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-white/45">
              {grupo.titulo}
            </p>
            <ul className="m-0 list-none space-y-1 p-0">
              {grupo.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end || item.esCatalogo}
                    onClick={manejarClickEnlace}
                    className={({ isActive }) => {
                      const activo = item.esCatalogo
                        ? isActive ||
                          (pathname.startsWith('/administradora/productos/') &&
                            pathname.endsWith('/editar'))
                        : isActive
                      return `flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition ${
                        activo
                          ? 'border-l-[3px] border-[#00A8E8] bg-[#00A8E8]/15 font-semibold text-white'
                          : 'border-l-[3px] border-transparent text-white/75 hover:bg-white/10 hover:text-white'
                      }`
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <IconoNav
                        nombre={item.icono}
                        className="h-4 w-4 shrink-0 text-[#00A8E8]"
                      />
                      <span className="truncate">{item.etiqueta}</span>
                    </span>
                    {item.badge !== null && item.badge !== undefined && (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          item.badgeAlerta
                            ? 'bg-[#FF4500] text-white'
                            : 'bg-white/15 text-white/90'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={() => void recargarDatos()}
          disabled={actualizando}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:border-[#00A8E8] hover:bg-white/15 disabled:opacity-60"
        >
          <svg
            className={`h-3.5 w-3.5 text-[#00A8E8] ${actualizando ? 'animate-spin' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span>{actualizando ? 'Actualizando...' : 'Actualizar datos'}</span>
        </button>
      </div>
    </div>
  )
}

export function PanelLateralAdmin({ abiertoMovil = false, alCerrarMovil }) {
  return (
    <>
      {/* Panel lateral fijo en escritorio */}
      <aside
        aria-label="Panel lateral de administración"
        className="hidden w-[272px] shrink-0 border-r border-white/10 lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] lg:self-start"
      >
        <ContenidoPanel />
      </aside>

      {/* Drawer lateral para pantallas móviles y tablets */}
      {abiertoMovil && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú lateral de administración"
        >
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={alCerrarMovil}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col shadow-2xl">
            <button
              type="button"
              onClick={alCerrarMovil}
              aria-label="Cerrar menú de administración"
              className="absolute top-3.5 right-3.5 z-20 cursor-pointer rounded-lg border border-white/15 bg-white/10 p-1.5 text-white transition hover:bg-white/20"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <ContenidoPanel alNavegar={alCerrarMovil} />
          </aside>
        </div>
      )}
    </>
  )
}

export default PanelLateralAdmin
