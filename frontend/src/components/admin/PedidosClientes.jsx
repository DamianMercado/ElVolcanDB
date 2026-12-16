import { useMemo, useState } from 'react'
import { InsigniaEstado } from '../ui/InsigniaEstado.jsx'
import { Paginacion } from '../ui/Paginacion.jsx'
import { ModalDetallePedidoAdmin } from './ModalDetallePedidoAdmin.jsx'

export function PedidosClientes({
  pedidos = [],
  repartidores = [],
  alAsignar,
  asignandoPedidoId = null,
}) {
  const [filtro, setFiltro] = useState('Todos')
  const [busqueda, setBusqueda] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)
  const [tamanoPagina, setTamanoPagina] = useState(5)
  const [pedidoDetalleId, setPedidoDetalleId] = useState(null)

  const pedidosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return pedidos.filter((p) => {
      if (filtro !== 'Todos' && p.estado !== filtro) {
        return false
      }
      if (!termino) return true
      return (
        String(p.id || '').toLowerCase().includes(termino) ||
        String(p.codigo || '').toLowerCase().includes(termino) ||
        String(p.cliente || '').toLowerCase().includes(termino) ||
        String(p.direccion || '').toLowerCase().includes(termino) ||
        String(p.detalle || '').toLowerCase().includes(termino)
      )
    })
  }, [pedidos, filtro, busqueda])

  const totalElementos = pedidosFiltrados.length
  const totalPaginas = Math.max(1, Math.ceil(totalElementos / tamanoPagina))
  const paginaSegura = Math.min(paginaActual, totalPaginas)

  const pedidosPaginados = useMemo(() => {
    const inicio = (paginaSegura - 1) * tamanoPagina
    return pedidosFiltrados.slice(inicio, inicio + tamanoPagina)
  }, [pedidosFiltrados, paginaSegura, tamanoPagina])

  const pedidoDetalle = useMemo(() => {
    if (!pedidoDetalleId) return null
    return (
      pedidos.find((p) => String(p.id) === String(pedidoDetalleId)) || null
    )
  }, [pedidos, pedidoDetalleId])

  // Mantiene fija la posición de la barra de paginación según filas por página (thead 38px + fila 56px)
  const alturaMinimaTabla = 38 + tamanoPagina * 56

  const cambiarFiltro = (nuevoFiltro) => {
    setFiltro(nuevoFiltro)
    setPaginaActual(1)
  }

  const cambiarBusqueda = (nuevoTexto) => {
    setBusqueda(nuevoTexto)
    setPaginaActual(1)
  }

  const cambiarTamanoPagina = (nuevoTamano) => {
    setTamanoPagina(nuevoTamano)
    setPaginaActual(1)
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#4a5c73]">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => cambiarBusqueda(e.target.value)}
            placeholder="Buscar por código (EV), cliente, dirección o producto..."
            aria-label="Buscar pedidos de clientes"
            className="w-full max-w-xs rounded-lg border border-[#c5d1e0] bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-[#2358b9] focus:outline-none"
          />

          <div className="flex items-center gap-2">
            <label htmlFor="filtro-estado" className="text-xs font-semibold">
              Estado:
            </label>
            <select
              id="filtro-estado"
              value={filtro}
              onChange={(e) => cambiarFiltro(e.target.value)}
              className="rounded-lg border border-[#c5d1e0] bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-[#2358b9] focus:outline-none"
            >
              <option>Todos</option>
              <option>Pendiente</option>
              <option>En ruta</option>
              <option>Entregado</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            id="tamano-pagina-admin-pedidos"
            aria-label="Pedidos por página"
            value={tamanoPagina}
            onChange={(e) => cambiarTamanoPagina(Number(e.target.value))}
            className="rounded-lg border border-[#c5d1e0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1d3963] focus:border-[#2358b9] focus:outline-none"
          >
            <option value={5}>5 por página</option>
            <option value={10}>10 por página</option>
            <option value={20}>20 por página</option>
          </select>
        </div>
      </div>

      <div
        className="overflow-x-auto"
        style={{ minHeight: `${alturaMinimaTabla}px` }}
      >
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="h-[38px] bg-[#f3f6fa] text-left text-xs uppercase text-[#4a5c73]">
              <th className="border-b border-[#eef2f7] px-3 py-2.5">Código</th>
              <th className="border-b border-[#eef2f7] px-3 py-2.5">Cliente</th>
              <th className="border-b border-[#eef2f7] px-3 py-2.5">
                Dirección
              </th>
              <th className="border-b border-[#eef2f7] px-3 py-2.5">
                Cilindros / productos
              </th>
              <th className="border-b border-[#eef2f7] px-3 py-2.5">Estado</th>
              <th className="border-b border-[#eef2f7] px-3 py-2.5">
                Repartidor
              </th>
              <th className="border-b border-[#eef2f7] px-3 py-2.5 text-right">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {pedidosPaginados.map((pedido) => (
              <tr
                key={pedido.id}
                className="h-[56px] border-b border-[#eef2f7] hover:bg-slate-50/70"
              >
                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="font-mono text-xs font-bold text-[#1d3963]">
                    {pedido.codigo}
                  </div>
                  <div className="text-[11px] text-[#6e7a89]">#{pedido.id}</div>
                </td>
                <td className="px-3 py-2.5 font-medium text-slate-800">
                  {pedido.cliente}
                </td>
                <td className="px-3 py-2.5 text-slate-600">
                  {pedido.direccion}
                </td>
                <td className="px-3 py-2.5 text-slate-700">
                  {pedido.detalle}
                </td>
                <td className="px-3 py-2.5">
                  <InsigniaEstado estado={pedido.estado} />
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  {pedido.repartidor ? (
                    <span className="font-medium text-slate-800">
                      {pedido.repartidor}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#7a8696]">
                      No asignado
                    </span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setPedidoDetalleId(pedido.id)}
                    className="cursor-pointer rounded-md border border-[#2358b9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2358b9] transition hover:bg-[#eef4fc]"
                  >
                    Ver detalle
                  </button>
                </td>
              </tr>
            ))}
            {pedidosPaginados.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-5 text-center text-sm text-[#7a8696]"
                >
                  No hay pedidos con ese filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Paginacion
        paginaActual={paginaSegura}
        totalPaginas={totalPaginas}
        totalElementos={totalElementos}
        tamanoPagina={tamanoPagina}
        etiquetaElemento="pedidos"
        alCambiarPagina={setPaginaActual}
      />

      {pedidoDetalle && (
        <ModalDetallePedidoAdmin
          key={`${pedidoDetalle.id}-${pedidoDetalle.repartidor || ''}`}
          pedido={pedidoDetalle}
          repartidores={repartidores}
          alAsignar={alAsignar}
          asignando={String(asignandoPedidoId) === String(pedidoDetalle.id)}
          alCerrar={() => setPedidoDetalleId(null)}
        />
      )}
    </>
  )
}

export default PedidosClientes
