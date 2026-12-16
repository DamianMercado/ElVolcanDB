import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AdminProvider, useAdmin } from '../../context/AdminContext.jsx'
import { PanelLateralAdmin } from './PanelLateralAdmin.jsx'
import { BannerAlerta } from '../ui/BannerAlerta.jsx'

function EstructuraAdmin() {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false)
  const { error, aviso } = useAdmin()

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-1 bg-[#f4f7fb] text-[#1f2d3d]">
      <PanelLateralAdmin
        abiertoMovil={menuMovilAbierto}
        alCerrarMovil={() => setMenuMovilAbierto(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior compacta solo en móvil/tablet para abrir el panel lateral */}
        <div className="flex items-center justify-between border-b border-[#dde5ef] bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00A8E8]" />
            <span className="text-sm font-bold text-[#1d3963]">
              Panel de Administración
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMenuMovilAbierto(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#c5d1e0] bg-[#f4f7fb] px-3 py-1.5 text-xs font-semibold text-[#1d3963] transition hover:bg-[#e8eef8]"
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
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
            <span>Secciones</span>
          </button>
        </div>

        <div className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 md:px-8">
          <BannerAlerta
            mensaje={aviso}
            tipo="exito"
            variante="claro"
            className="mb-4"
          />
          <BannerAlerta
            mensaje={error}
            tipo="error"
            variante="claro"
            className="mb-4"
          />
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export function AdminLayout() {
  return (
    <AdminProvider>
      <EstructuraAdmin />
    </AdminProvider>
  )
}

export default AdminLayout
