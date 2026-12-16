import { ConAdminProvider, useAdmin } from '../../context/AdminContext.jsx'
import { CabeceraAdminNav } from '../../components/admin/CabeceraAdminNav.jsx'
import { Repartidores } from '../../components/admin/Repartidores.jsx'
import { TarjetaMetrica } from '../../components/admin/TarjetaMetrica.jsx'
import { EsqueletoRepartidores } from '../../components/ui/Esqueleto.jsx'

function ContenidoAdminRepartidores() {
  const {
    repartidores,
    pedidos,
    cargandoRepartidores,
    resumen,
  } = useAdmin()

  const enRuta = pedidos.filter((p) => p.estado === 'En ruta').length

  return (
    <>
      <CabeceraAdminNav
        etiqueta="Operaciones"
        titulo="Repartidores"
        subtitulo="Visualiza la flota activa, rutas asignadas y avance diario de entregas"
      />

      <div className="mb-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <TarjetaMetrica
          titulo="Repartidores activos"
          valor={repartidores.length}
          subtitulo="disponibles para despacho"
        />
        <TarjetaMetrica
          titulo="Despachos en ruta"
          valor={enRuta}
          subtitulo="en curso actualmente"
        />
        <TarjetaMetrica
          titulo="Entregas completadas"
          valor={resumen.entregados}
          subtitulo="pedidos finalizados"
        />
      </div>

      <section className="rounded-[10px] bg-white p-5 shadow-sm">
        {cargandoRepartidores ? (
          <EsqueletoRepartidores cantidad={3} />
        ) : repartidores.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#7a8696]">
            No hay repartidores registrados en el sistema.
          </p>
        ) : (
          <Repartidores repartidores={repartidores} pedidos={pedidos} />
        )}
      </section>
    </>
  )
}

export function AdminRepartidores() {
  return (
    <ConAdminProvider>
      <ContenidoAdminRepartidores />
    </ConAdminProvider>
  )
}

export default AdminRepartidores
