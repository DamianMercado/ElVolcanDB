import { ConAdminProvider, useAdmin } from '../../context/AdminContext.jsx'
import { CabeceraAdminNav } from '../../components/admin/CabeceraAdminNav.jsx'
import { PedidosClientes } from '../../components/admin/PedidosClientes.jsx'
import { TarjetaMetrica } from '../../components/admin/TarjetaMetrica.jsx'
import {
  EsqueletoTarjetasResumen,
  EsqueletoTabla,
} from '../../components/ui/Esqueleto.jsx'

function ContenidoAdminPedidos() {
  const {
    pedidos,
    repartidores,
    cargandoPedidos,
    asignandoPedidoId,
    asignarRepartidor,
    resumen,
  } = useAdmin()

  return (
    <>
      <CabeceraAdminNav
        etiqueta="Operaciones"
        titulo="Pedidos de clientes"
        subtitulo="Filtra despachos por estado y asigna repartidores disponibles en tiempo real"
      />

      {cargandoPedidos ? (
        <EsqueletoTarjetasResumen cantidad={3} />
      ) : (
        <div className="mb-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <TarjetaMetrica
            titulo="Sin repartidor asignado"
            valor={resumen.sinAsignar}
            subtitulo="requieren asignación"
            alerta={resumen.sinAsignar > 0}
          />
          <TarjetaMetrica
            titulo="Pedidos por entregar"
            valor={resumen.porEntregar}
            subtitulo="pendientes o en ruta"
          />
          <TarjetaMetrica
            titulo="Pedidos entregados"
            valor={resumen.entregados}
            subtitulo={`de ${pedidos.length} totales`}
          />
        </div>
      )}

      <section className="rounded-[10px] bg-white p-5 shadow-sm">
        {cargandoPedidos ? (
          <EsqueletoTabla filas={5} columnas={7} />
        ) : (
          <PedidosClientes
            pedidos={pedidos}
            repartidores={repartidores}
            alAsignar={asignarRepartidor}
            asignandoPedidoId={asignandoPedidoId}
          />
        )}
      </section>
    </>
  )
}

export function AdminPedidos() {
  return (
    <ConAdminProvider>
      <ContenidoAdminPedidos />
    </ConAdminProvider>
  )
}

export default AdminPedidos
