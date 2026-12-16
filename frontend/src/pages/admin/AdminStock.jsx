import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ConAdminProvider, useAdmin } from '../../context/AdminContext.jsx'
import { CabeceraAdminNav } from '../../components/admin/CabeceraAdminNav.jsx'
import { TablaStock } from '../../components/admin/TablaStock.jsx'
import { EsqueletoTabla } from '../../components/ui/Esqueleto.jsx'
import { estadoStock } from '../../utils/formato.js'

function ContenidoAdminStock() {
  const navigate = useNavigate()
  const {
    productos,
    solicitudes,
    cargandoProductos,
    setCodigoSolicitud,
  } = useAdmin()

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('Todos')

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return productos.filter((p) => {
      const estadoActual = estadoStock(p)
      const coincideEstado =
        filtroEstado === 'Todos' || estadoActual === filtroEstado
      if (!coincideEstado) return false
      if (!termino) return true
      return (
        String(p.nombre || '').toLowerCase().includes(termino) ||
        String(p.codigo || '').toLowerCase().includes(termino)
      )
    })
  }, [productos, busqueda, filtroEstado])

  const manejarSolicitar = (codigo) => {
    setCodigoSolicitud(codigo)
    navigate('/administradora/reposicion')
  }

  return (
    <>
      <CabeceraAdminNav
        etiqueta="Inventario"
        titulo="Control de stock"
        subtitulo="Supervisa existencias actuales, niveles mínimos y solicita reposición directa"
        accionesDerecha={
          <Link
            to="/administradora/productos"
            className="rounded-lg border border-[#c5d1e0] bg-white px-4 py-2 text-sm font-semibold text-[#1d3963] no-underline transition hover:bg-[#eef4fc]"
          >
            Ir al Catálogo
          </Link>
        }
      />

      <section className="rounded-[10px] bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por código o producto..."
              aria-label="Buscar producto en stock"
              className="w-full max-w-xs rounded-lg border border-[#c5d1e0] bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#2358b9] focus:outline-none"
            />
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              aria-label="Filtrar por estado de stock"
              className="rounded-lg border border-[#c5d1e0] bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#2358b9] focus:outline-none"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Crítico">Crítico</option>
              <option value="Bajo">Bajo</option>
              <option value="OK">OK</option>
            </select>
          </div>
          <span className="text-xs font-medium text-[#6e7a89]">
            Mostrando {productosFiltrados.length} de {productos.length} productos
          </span>
        </div>

        {cargandoProductos ? (
          <EsqueletoTabla filas={5} columnas={7} />
        ) : (
          <TablaStock
            productos={productosFiltrados}
            solicitudes={solicitudes}
            alSolicitar={manejarSolicitar}
          />
        )}
      </section>
    </>
  )
}

export function AdminStock() {
  return (
    <ConAdminProvider>
      <ContenidoAdminStock />
    </ConAdminProvider>
  )
}

export default AdminStock
