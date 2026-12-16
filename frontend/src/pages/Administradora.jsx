import { Link, useNavigate } from 'react-router-dom'
import { ConAdminProvider, useAdmin } from '../context/AdminContext.jsx'
import { CabeceraAdminNav } from '../components/admin/CabeceraAdminNav.jsx'
import { TarjetasResumen } from '../components/admin/TarjetasResumen.jsx'
import { InsigniaEstado } from '../components/ui/InsigniaEstado.jsx'
import {
  EsqueletoTarjetasResumen,
  EsqueletoTabla,
} from '../components/ui/Esqueleto.jsx'
import { estadoStock, fechaDeHoy } from '../utils/formato.js'

function ContenidoResumenAdmin() {
  const navigate = useNavigate()
  const {
    productos,
    pedidos,
    solicitudes,
    repartidores,
    cargandoProductos,
    cargandoPedidos,
    cargandoSolicitudes,
    cargandoRepartidores,
    resumen,
    setCodigoSolicitud,
  } = useAdmin()

  const alertasStock = resumen.productosStockBajo.slice(0, 5)
  const pendientesAsignar = resumen.pedidosSinAsignar.slice(0, 5)

  const irASolicitarProducto = (codigo) => {
    setCodigoSolicitud(codigo)
    navigate('/administradora/reposicion')
  }

  return (
    <>
      <CabeceraAdminNav
        etiqueta="Resumen"
        titulo="Panel de administración"
        subtitulo={`Resumen del día · ${fechaDeHoy()}`}
      />

      {cargandoProductos || cargandoPedidos || cargandoSolicitudes ? (
        <EsqueletoTarjetasResumen cantidad={4} />
      ) : (
        <TarjetasResumen
          productos={productos}
          pedidos={pedidos}
          solicitudes={solicitudes}
        />
      )}

      {/* Dos bloques compactos de atención inmediata */}
      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="flex flex-col rounded-[10px] bg-white p-5 shadow-sm">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h3 className="m-0 text-base font-bold text-[#1d3963]">
              Alertas de stock
            </h3>
            <Link
              to="/administradora/stock"
              className="text-xs font-semibold text-[#2358b9] no-underline hover:underline"
            >
              Ver control de stock →
            </Link>
          </div>

          {cargandoProductos ? (
            <EsqueletoTabla filas={3} columnas={3} />
          ) : alertasStock.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/60 px-4 py-6 text-center text-sm font-medium text-emerald-800">
              Todo el inventario se encuentra sobre el stock mínimo.
            </div>
          ) : (
            <ul className="m-0 list-none divide-y divide-[#eef2f7] p-0">
              {alertasStock.map((producto) => {
                const estado = estadoStock(producto)
                return (
                  <li
                    key={producto.id ?? producto.codigo}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="m-0 truncate text-sm font-semibold text-[#1d3963]">
                        {producto.nombre}
                      </p>
                      <p className="m-0 text-xs text-[#6e7a89]">
                        <span className="font-mono">{producto.codigo}</span> ·
                        Stock: <strong>{producto.stock}</strong> (mín.{' '}
                        {producto.minimo})
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <InsigniaEstado estado={estado} className="mr-0" />
                      <button
                        type="button"
                        onClick={() => irASolicitarProducto(producto.codigo)}
                        className="cursor-pointer rounded-md border border-[#2358b9] bg-white px-2.5 py-1 text-xs font-semibold text-[#2358b9] transition hover:bg-[#eef4fc]"
                      >
                        Solicitar
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="flex flex-col rounded-[10px] bg-white p-5 shadow-sm">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h3 className="m-0 text-base font-bold text-[#1d3963]">
              Pedidos por asignar
            </h3>
            <Link
              to="/administradora/pedidos"
              className="text-xs font-semibold text-[#2358b9] no-underline hover:underline"
            >
              Gestionar pedidos →
            </Link>
          </div>

          {cargandoPedidos ? (
            <EsqueletoTabla filas={3} columnas={3} />
          ) : pendientesAsignar.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/60 px-4 py-6 text-center text-sm font-medium text-emerald-800">
              No hay pedidos pendientes sin repartidor asignado.
            </div>
          ) : (
            <ul className="m-0 list-none divide-y divide-[#eef2f7] p-0">
              {pendientesAsignar.map((pedido) => (
                <li
                  key={pedido.id}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="m-0 truncate text-sm font-semibold text-[#1d3963]">
                      #{pedido.id} · {pedido.cliente}
                    </p>
                    <p className="m-0 truncate text-xs text-[#6e7a89]">
                      {pedido.direccion}
                    </p>
                  </div>
                  <Link
                    to="/administradora/pedidos"
                    className="shrink-0 rounded-md bg-[#eef4fc] px-2.5 py-1 text-xs font-semibold text-[#2358b9] no-underline transition hover:bg-[#dce8f8]"
                  >
                    Asignar
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Accesos rápidos a las secciones del panel lateral */}
      <section className="rounded-[10px] bg-white p-5 shadow-sm">
        <h3 className="mb-3.5 text-base font-bold text-[#1d3963]">
          Accesos rápidos por sección
        </h3>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Link
            to="/administradora/repartidores"
            className="flex flex-col justify-between rounded-lg border border-[#e3eaf3] bg-[#fafbfd] p-4 no-underline transition hover:border-[#2358b9] hover:bg-[#f0f5fc]"
          >
            <div>
              <p className="m-0 text-sm font-bold text-[#1d3963]">
                Repartidores
              </p>
              <p className="mt-1 mb-0 text-xs text-[#6e7a89]">
                {cargandoRepartidores
                  ? 'Cargando flota...'
                  : `${repartidores.length} repartidores activos en terreno`}
              </p>
            </div>
            <span className="mt-3 text-xs font-semibold text-[#2358b9]">
              Ver equipo →
            </span>
          </Link>

          <Link
            to="/administradora/reposicion"
            className="flex flex-col justify-between rounded-lg border border-[#e3eaf3] bg-[#fafbfd] p-4 no-underline transition hover:border-[#2358b9] hover:bg-[#f0f5fc]"
          >
            <div>
              <p className="m-0 text-sm font-bold text-[#1d3963]">
                Solicitar stock
              </p>
              <p className="mt-1 mb-0 text-xs text-[#6e7a89]">
                {cargandoSolicitudes
                  ? 'Cargando solicitudes...'
                  : `${resumen.enCurso} solicitudes de reposición pendientes`}
              </p>
            </div>
            <span className="mt-3 text-xs font-semibold text-[#2358b9]">
              Ir a reposición →
            </span>
          </Link>

          <Link
            to="/administradora/productos"
            className="flex flex-col justify-between rounded-lg border border-[#e3eaf3] bg-[#fafbfd] p-4 no-underline transition hover:border-[#2358b9] hover:bg-[#f0f5fc]"
          >
            <div>
              <p className="m-0 text-sm font-bold text-[#1d3963]">
                Catálogo de productos
              </p>
              <p className="mt-1 mb-0 text-xs text-[#6e7a89]">
                {cargandoProductos
                  ? 'Cargando catálogo...'
                  : `${productos.length} productos disponibles para editar`}
              </p>
            </div>
            <span className="mt-3 text-xs font-semibold text-[#2358b9]">
              Administrar catálogo →
            </span>
          </Link>
        </div>
      </section>
    </>
  )
}

export function Administradora() {
  return (
    <ConAdminProvider>
      <ContenidoResumenAdmin />
    </ConAdminProvider>
  )
}

export default Administradora
