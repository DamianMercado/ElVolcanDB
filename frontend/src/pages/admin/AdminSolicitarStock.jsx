import { Link } from 'react-router-dom'
import { ConAdminProvider, useAdmin } from '../../context/AdminContext.jsx'
import { CabeceraAdminNav } from '../../components/admin/CabeceraAdminNav.jsx'
import { SolicitarStock } from '../../components/admin/SolicitarStock.jsx'

function ContenidoAdminSolicitarStock() {
  const {
    productos,
    solicitudes,
    cargandoSolicitudes,
    codigoSolicitud,
    setCodigoSolicitud,
    solicitarStock,
    recibirSolicitud,
    recibiendoSolicitudId,
  } = useAdmin()

  return (
    <>
      <CabeceraAdminNav
        etiqueta="Inventario"
        titulo="Solicitar stock"
        subtitulo="Genera nuevas órdenes de reposición y confirma la recepción en bodega"
        accionesDerecha={
          <Link
            to="/administradora/stock"
            className="rounded-lg border border-[#c5d1e0] bg-white px-4 py-2 text-sm font-semibold text-[#1d3963] no-underline transition hover:bg-[#eef4fc]"
          >
            Ver control de stock
          </Link>
        }
      />

      <section className="rounded-[10px] bg-white p-5 shadow-sm">
        <SolicitarStock
          productos={productos}
          solicitudes={solicitudes}
          cargandoSolicitudes={cargandoSolicitudes}
          codigo={codigoSolicitud}
          alCambiarCodigo={setCodigoSolicitud}
          alSolicitar={solicitarStock}
          alRecibir={recibirSolicitud}
          recibiendoSolicitudId={recibiendoSolicitudId}
        />
      </section>
    </>
  )
}

export function AdminSolicitarStock() {
  return (
    <ConAdminProvider>
      <ContenidoAdminSolicitarStock />
    </ConAdminProvider>
  )
}

export default AdminSolicitarStock
