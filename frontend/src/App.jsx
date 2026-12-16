import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SesionProvider } from './context/Sesion.jsx'
import { CarritoProvider } from './context/Carrito.jsx'
import { Layout } from './components/layouts/Layout.jsx'
import { RutaPublica, RutaPrivada, RutaSinRoles } from './components/layouts/Rutas.jsx'

import { Inicio } from './pages/Inicio.jsx'
import { Productos } from './pages/Productos.jsx'
import { CreacionPedido } from './pages/CreacionPedido.jsx'
import { Pago } from './pages/Pago.jsx'
import { PedidoCreado } from './pages/PedidoCreado.jsx'
import { IniciarSesion } from './pages/IniciarSesion.jsx'
import { Registro } from './pages/Registro.jsx'
import { RecuperarContrasena } from './pages/RecuperarContrasena.jsx'
import { Administradora } from './pages/Administradora.jsx'
import { AdminProductosLista } from './pages/AdminProductosLista.jsx'
import { AdminProductoFormulario } from './pages/AdminProductoFormulario.jsx'
import { AdminStock } from './pages/admin/AdminStock.jsx'
import { AdminPedidos } from './pages/admin/AdminPedidos.jsx'
import { AdminRepartidores } from './pages/admin/AdminRepartidores.jsx'
import { AdminSolicitarStock } from './pages/admin/AdminSolicitarStock.jsx'
import { AdminLayout } from './components/admin/AdminLayout.jsx'
import { Repartidor } from './pages/Repartidor.jsx'
import { SeguimientoPedido } from './pages/SeguimientoPedido.jsx'
import { TestSeguimiento } from './pages/TestSeguimiento.jsx'

export function App() {
  return (
    <SesionProvider>
      <CarritoProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              {/* Rutas de tienda, carrito y pago (bloqueadas para roles repartidor y admin) */}
              <Route element={<RutaSinRoles rolesExcluidos={['repartidor', 'admin']} />}>
                <Route path="/" element={<Inicio />} />
                <Route path="/productos" element={<Productos />} />
                <Route path="/creacion-pedido" element={<CreacionPedido />} />
                <Route path="/pedido" element={<CreacionPedido />} />
                <Route path="/pago" element={<Pago />} />
                <Route path="/pedido-creado" element={<PedidoCreado />} />
                <Route path="/seguimiento/:id" element={<SeguimientoPedido />} />
              </Route>

              {/* Rutas interactivas de despacho y seguimiento con mapa en tiempo real */}
              <Route element={<RutaPrivada roles={['repartidor']} />}>
                <Route path="/repartidor" element={<Repartidor />} />
              </Route>
              <Route element={<RutaPrivada roles={['cliente']} />}>
                <Route path="/seguimiento" element={<SeguimientoPedido />} />
                <Route path="/seguimiento/test" element={<TestSeguimiento />} />
              </Route>

              {/* Rutas de autenticación (redirigen si ya hay sesión activa) */}
              <Route element={<RutaPublica />}>
                <Route path="/login" element={<IniciarSesion />} />
                <Route path="/register" element={<Registro />} />
                <Route
                  path="/recuperar-contrasena"
                  element={<RecuperarContrasena />}
                />
                <Route
                  path="/recuperar-contraseña"
                  element={<RecuperarContrasena />}
                />
              </Route>

              {/* Rutas protegidas del flujo de Administración (JWT + Rol Admin + Panel Lateral) */}
              <Route element={<RutaPrivada roles={['admin']} />}>
                <Route path="/administradora" element={<AdminLayout />}>
                  <Route index element={<Administradora />} />
                  <Route path="stock" element={<AdminStock />} />
                  <Route path="pedidos" element={<AdminPedidos />} />
                  <Route path="repartidores" element={<AdminRepartidores />} />
                  <Route path="reposicion" element={<AdminSolicitarStock />} />
                  <Route path="productos" element={<AdminProductosLista />} />
                  <Route
                    path="productos/nuevo"
                    element={<AdminProductoFormulario />}
                  />
                  <Route
                    path="productos/:id/editar"
                    element={<AdminProductoFormulario />}
                  />
                  <Route
                    path="*"
                    element={<Navigate to="/administradora" replace />}
                  />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CarritoProvider>
    </SesionProvider>
  )
}

export default App
