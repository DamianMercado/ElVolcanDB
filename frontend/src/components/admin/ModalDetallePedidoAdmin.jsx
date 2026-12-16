import { useEffect, useState } from 'react'
import { InsigniaEstado } from '../ui/InsigniaEstado.jsx'
import { formatearFechaHoraChile, formatearPesos } from '../../utils/formato.js'

const formatearMetodoPago = (metodoPago, subMetodoPago) => {
  if (metodoPago === 'pagar_ahora') {
    if (subMetodoPago) {
      return `Pago en línea (${subMetodoPago})`
    }
    return 'Pago en línea (Webpay)'
  }
  return 'Pago al recibir (Repartidor)'
}

export function ModalDetallePedidoAdmin({
  pedido,
  repartidores = [],
  alAsignar,
  asignando = false,
  alCerrar,
}) {
  const [repartidorElegido, setRepartidorElegido] = useState(
    pedido?.repartidor || ''
  )

  useEffect(() => {
    const manejarEscape = (e) => {
      if (e.key === 'Escape') alCerrar?.()
    }
    window.addEventListener('keydown', manejarEscape)
    return () => window.removeEventListener('keydown', manejarEscape)
  }, [alCerrar])

  if (!pedido) return null

  const estadoNormalizado = String(pedido.estado || '').toLowerCase()
  const puedeReasignar =
    estadoNormalizado !== 'entregado' && estadoNormalizado !== 'cancelada'

  const repartidorActual = pedido.repartidor || ''
  const repartidorEnLista = repartidores.some(
    (r) => r.nombre === repartidorActual
  )
  const sinCambios =
    !repartidorElegido || repartidorElegido === repartidorActual

  const manejarGuardarRepartidor = async (e) => {
    e.preventDefault()
    if (sinCambios || !alAsignar) return
    await alAsignar(pedido.id, repartidorElegido)
  }

  const fechaRegistro =
    pedido.fechaHoraChile ||
    (pedido.fechaVentaChile ? formatearFechaHoraChile(pedido.fechaVentaChile) : '')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-detalle-pedido-admin"
    >
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        onClick={alCerrar}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#dde5ef] bg-white shadow-2xl">
        {/* Cabecera del modal */}
        <div className="flex items-start justify-between gap-4 border-b border-[#eef2f7] bg-[#0A2540] px-6 py-4 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#00A8E8]/20 px-2.5 py-0.5 font-mono text-xs font-bold text-[#00A8E8]">
                {pedido.codigo || `#${pedido.id}`}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/85">
                {pedido.idUsuario != null ||
                String(pedido.codigo || '').toUpperCase().startsWith('EVR-')
                  ? 'Usuario registrado'
                  : 'Sin sesión'}
              </span>
              <InsigniaEstado estado={pedido.estado} className="mr-0" />
              {pedido.estadoPago && (
                <InsigniaEstado estado={pedido.estadoPago} className="mr-0" />
              )}
            </div>
            <h3
              id="titulo-detalle-pedido-admin"
              className="mt-1.5 mb-0 text-lg font-bold text-white"
            >
              Detalle del pedido #{pedido.id}
            </h3>
            {fechaRegistro && (
              <p className="mt-0.5 mb-0 text-xs text-white/70">
                Registrado: {fechaRegistro} (Hora Chile)
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar detalle del pedido"
            className="cursor-pointer rounded-lg border border-white/15 bg-white/10 p-1.5 text-white transition hover:bg-white/20"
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
        </div>

        {/* Contenido desplazable */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Datos del cliente y despacho */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#e3eaf3] bg-[#fafbfd] p-4 sm:grid-cols-2">
            <div>
              <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-[#6e7a89]">
                Cliente
              </p>
              <p className="mt-1 mb-0 text-sm font-bold text-[#1d3963]">
                {pedido.cliente}
              </p>
              {pedido.rut && (
                <p className="mt-0.5 mb-0 text-xs text-[#5b6776]">
                  RUT: {pedido.rut}
                </p>
              )}
              {pedido.telefono && (
                <p className="mt-0.5 mb-0 text-xs text-[#5b6776]">
                  Teléfono: {pedido.telefono}
                </p>
              )}
              {pedido.email && (
                <p className="mt-0.5 mb-0 break-all text-xs text-[#5b6776]">
                  Correo: {pedido.email}
                </p>
              )}
            </div>

            <div>
              <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-[#6e7a89]">
                Dirección de despacho
              </p>
              <p className="mt-1 mb-0 text-sm font-semibold text-slate-800">
                {pedido.direccion || 'Sin dirección'}
              </p>
              {pedido.comuna && (
                <p className="mt-0.5 mb-0 text-xs text-[#5b6776]">
                  Comuna: {pedido.comuna}
                </p>
              )}
              {pedido.observacion && (
                <p className="mt-1 mb-0 rounded-md bg-white px-2.5 py-1.5 text-xs text-[#4a5c73] ring-1 ring-[#e3eaf3]">
                  Nota: {pedido.observacion}
                </p>
              )}
            </div>
          </div>

          {/* Asignación / Reasignación de repartidor */}
          <div className="rounded-xl border border-[#dce8f8] bg-[#f4f8ff] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-[#2358b9]">
                  Repartidor asignado
                </p>
                <p className="mt-0.5 mb-0 text-sm font-bold text-[#1d3963]">
                  {repartidorActual || 'Sin repartidor asignado'}
                </p>
              </div>
              {pedido.entrega?.planta && (
                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#4a5c73] ring-1 ring-[#dce8f8]">
                  Planta: {pedido.entrega.planta}
                </span>
              )}
            </div>

            {puedeReasignar ? (
              <form
                onSubmit={manejarGuardarRepartidor}
                className="mt-3 flex flex-wrap items-center gap-2.5"
              >
                <label
                  htmlFor="modal-repartidor-select"
                  className="sr-only"
                >
                  Seleccionar repartidor para el pedido {pedido.id}
                </label>
                <select
                  id="modal-repartidor-select"
                  aria-label={`Seleccionar repartidor para el pedido ${pedido.id}`}
                  value={repartidorElegido}
                  disabled={asignando}
                  onChange={(e) => setRepartidorElegido(e.target.value)}
                  className="min-w-[210px] flex-1 rounded-lg border border-[#c5d1e0] bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#2358b9] focus:outline-none disabled:opacity-60"
                >
                  <option value="" disabled>
                    Selecciona un repartidor…
                  </option>
                  {repartidorActual && !repartidorEnLista && (
                    <option value={repartidorActual}>{repartidorActual}</option>
                  )}
                  {repartidores.map((r) => (
                    <option key={r.id ?? r.nombre} value={r.nombre}>
                      {r.nombre}
                      {r.comuna ? ` (${r.comuna})` : ''}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={asignando || sinCambios}
                  className="cursor-pointer rounded-lg bg-[#2358b9] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#1b4592] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {asignando
                    ? 'Guardando…'
                    : repartidorActual
                    ? 'Cambiar repartidor'
                    : 'Asignar repartidor'}
                </button>
              </form>
            ) : (
              <p className="mt-2 mb-0 text-xs text-[#5b6776]">
                Este pedido ya está {estadoNormalizado}; no es posible cambiar
                el repartidor.
              </p>
            )}
          </div>

          {/* Productos y pago */}
          <div>
            <h4 className="mb-2.5 text-sm font-bold text-[#1d3963]">
              Productos del pedido
            </h4>
            {Array.isArray(pedido.items) && pedido.items.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-[#e3eaf3]">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#f3f6fa] text-left text-xs uppercase text-[#4a5c73]">
                      <th className="px-3.5 py-2">Producto</th>
                      <th className="px-3.5 py-2 text-center">Cant.</th>
                      <th className="px-3.5 py-2 text-right">Precio</th>
                      <th className="px-3.5 py-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2f7]">
                    {pedido.items.map((item, idx) => {
                      const nombre =
                        item.producto?.nombre ||
                        item.nombreProducto ||
                        'Producto'
                      const codigo =
                        item.producto?.codigo || item.codigoProducto || ''
                      const precio = Number(
                        item.producto?.precio ?? item.precioUnitario ?? 0
                      )
                      const cantidad = Number(item.cantidad ?? 1)
                      const subtotal = Number(
                        item.subtotal || precio * cantidad
                      )
                      return (
                        <tr key={`${codigo || nombre}-${idx}`}>
                          <td className="px-3.5 py-2.5 font-medium text-slate-800">
                            {nombre}
                            {codigo && (
                              <span className="ml-1.5 font-mono text-[11px] text-[#6e7a89]">
                                ({codigo})
                              </span>
                            )}
                          </td>
                          <td className="px-3.5 py-2.5 text-center font-semibold text-slate-700">
                            {cantidad}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-slate-600">
                            {formatearPesos(precio)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-semibold text-[#1d3963]">
                            {formatearPesos(subtotal)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-lg border border-[#e3eaf3] bg-[#fafbfd] px-3.5 py-2.5 text-sm text-slate-700">
                {pedido.detalle || 'Sin detalle de productos'}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f3f6fa] px-4 py-3">
              <span className="text-xs font-medium text-[#4a5c73]">
                Método:{' '}
                <strong className="text-[#1d3963]">
                  {formatearMetodoPago(pedido.metodoPago, pedido.subMetodoPago)}
                </strong>
              </span>
              <span className="text-base font-extrabold text-[#1d3963]">
                Total: {formatearPesos(pedido.total)}
              </span>
            </div>
          </div>

          {/* Historial del pedido */}
          {Array.isArray(pedido.auditoria) && pedido.auditoria.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-bold text-[#1d3963]">
                Historial del pedido
              </h4>
              <ul className="m-0 list-none divide-y divide-[#eef2f7] rounded-xl border border-[#e3eaf3] bg-[#fafbfd] p-0">
                {pedido.auditoria.map((ev, idx) => {
                  const textoEvento = ev.mensaje || ev.descripcion || ev.evento
                  const fechaEvento =
                    ev.fechaHoraChile ||
                    (ev.fecha_chile ? formatearFechaHoraChile(ev.fecha_chile) : '')
                  return (
                    <li
                      key={`${ev.fecha || ev.fecha_chile || idx}-${idx}`}
                      className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                    >
                      <span className="text-slate-700">{textoEvento}</span>
                      {fechaEvento && (
                        <span className="shrink-0 font-mono text-[11px] text-[#6e7a89]">
                          {fechaEvento}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Pie del modal */}
        <div className="flex justify-end border-t border-[#eef2f7] bg-[#fafbfd] px-6 py-3">
          <button
            type="button"
            onClick={alCerrar}
            className="cursor-pointer rounded-lg border border-[#c5d1e0] bg-white px-4 py-2 text-xs font-semibold text-[#1d3963] transition hover:bg-[#eef4fc]"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}

export default ModalDetallePedidoAdmin
