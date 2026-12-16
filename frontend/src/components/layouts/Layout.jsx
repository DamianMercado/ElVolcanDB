import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSesion } from '../../context/Sesion.jsx'
import { Navbar } from './Navbar'
import { Footer } from './Footer'

export const Layout = () => {
  const { pathname } = useLocation()
  const { usuario } = useSesion()

  const rol = String(usuario?.rol || usuario?.perfil || '').toLowerCase()
  const esRepartidor = rol === 'repartidor'
  const esAdmin = rol === 'admin'
  const esRutaAdmin =
    pathname === '/administradora' || pathname.startsWith('/administradora/')
  const esRutaRepartidor = pathname === '/repartidor'
  const esRutaMapa = esRutaRepartidor || pathname.startsWith('/seguimiento')

  // El repartidor opera únicamente en su ruta aislada (/repartidor), sin acceso a la tienda
  if (esRepartidor && !esRutaRepartidor) {
    return <Navigate to="/repartidor" replace />
  }

  // La administradora opera únicamente en las rutas de administración (/administradora/*)
  if (esAdmin && !esRutaAdmin) {
    return <Navigate to="/administradora" replace />
  }

  // En la pasarela de Webpay Plus (/pago) se muestra la interfaz externa oficial de Transbank
  if (pathname === '/pago') {
    return <Outlet />
  }

  return (
    <div
      className={`flex flex-col bg-[#F7F9FC] ${
        esRutaRepartidor ? 'h-screen overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* En móvil, en la vista del repartidor se prioriza el mapa a pantalla completa y se utiliza el menú hamburguesa interno */}
      <div className={esRutaRepartidor ? 'hidden lg:block shrink-0' : ''}>
        <Navbar />
      </div>
      <main
        className={
          esRutaRepartidor
            ? 'flex flex-1 min-h-0 flex-col p-0 m-0 w-full h-full overflow-hidden'
            : 'flex flex-1 flex-col'
        }
      >
        <Outlet />
      </main>
      {/* El footer se oculta completamente en las vistas de mapas (repartidor y seguimiento) y en el panel de administración */}
      {!esRutaMapa && !esRutaAdmin && <Footer />}
    </div>
  )
}

export default Layout
