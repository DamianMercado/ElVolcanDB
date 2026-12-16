import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
  act,
} from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { SesionProvider } from '../context/Sesion.jsx'
import { CarritoProvider } from '../context/Carrito.jsx'
import { Layout } from '../components/layouts/Layout.jsx'
import { RutaPrivada } from '../components/layouts/Rutas.jsx'
import { AdminLayout } from '../components/admin/AdminLayout.jsx'
import { Administradora } from '../pages/Administradora.jsx'
import { AdminStock } from '../pages/admin/AdminStock.jsx'
import { AdminPedidos } from '../pages/admin/AdminPedidos.jsx'
import { AdminRepartidores } from '../pages/admin/AdminRepartidores.jsx'
import { AdminSolicitarStock } from '../pages/admin/AdminSolicitarStock.jsx'
import { AdminProductosLista } from '../pages/AdminProductosLista.jsx'
import { AdminProductoFormulario } from '../pages/AdminProductoFormulario.jsx'
import { realizarPeticion, Rutas } from '../service/endpoints.js'
import { estadoStock } from '../utils/formato.js'
import { guardarSesion, GuardarToken, obtenerSesion } from '../utils/token.js'

const PRODUCTOS_MOCK = [
  {
    id: 1,
    codigo: 'CL005',
    nombre: 'Cilindro gas licuado 5 kg',
    descripcion: 'Cilindro compacto para hogar',
    precio: 14990,
    stock: 4,
    minimo: 10,
    categoria: 'Cilindros',
    imagen: '',
  },
  {
    id: 2,
    codigo: 'CL015',
    nombre: 'Cilindro gas licuado 15 kg',
    descripcion: 'Cilindro estándar 15 kg',
    precio: 31990,
    stock: 30,
    minimo: 10,
    categoria: 'Cilindros',
    imagen: '',
  },
]

const PEDIDOS_MOCK = [
  {
    id: 101,
    codigoVenta: 'EV-201',
    cliente: 'María López',
    direccion: 'Av. Central 450, Puente Alto',
    detalle: '1 (Cilindro gas licuado 15 kg x1)',
    total: 31990,
    estadoVenta: 'PENDIENTE',
    estadoPago: 'PAGADO',
    repartidor: null,
  },
  {
    id: 102,
    codigoVenta: 'EV-202',
    cliente: 'Juan Pérez',
    direccion: 'Los Olmos 88, La Florida',
    detalle: '1 (Cilindro gas licuado 5 kg x1)',
    total: 14990,
    estadoVenta: 'ENTREGADO',
    estadoPago: 'PAGADO',
    repartidor: 'Carlos Ruiz',
  },
]

const REPARTIDORES_MOCK = [
  {
    id: 7,
    nombre: 'Carlos',
    apellido: 'Ruiz',
    direccion: 'Ruta Norte 120',
    comuna: 'Puente Alto',
    telefono: '+56 9 3333 3333',
    rol: 'REPARTIDOR',
  },
]

const SOLICITUDES_MOCK = [
  {
    id: 50,
    codigoProducto: 'CL005',
    cantidad: 20,
    observacion: 'Reposición semanal',
    estadoMovimiento: 'PENDIENTE',
    fechaMovimiento: '2026-12-14T10:00:00Z',
  },
]

function renderPanelAdmin(rutaInicial = '/administradora') {
  return render(
    <SesionProvider>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <Routes>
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
          </Route>
        </Routes>
      </MemoryRouter>
    </SesionProvider>
  )
}

describe('Panel lateral de Administración y navegación entre secciones', () => {
  beforeEach(() => {
    localStorage.clear()
    guardarSesion({
      id: 1,
      nombres: 'Admin',
      apellidos: 'Volcán',
      email: 'admin@el-volcan.com',
      rol: 'admin',
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('separa las acciones en el panel lateral izquierdo y navega sin duplicar peticiones', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (url) => {
        const u = String(url)
        if (u.includes('/catalogo')) {
          return { ok: true, json: async () => PRODUCTOS_MOCK }
        }
        if (u.includes('/ventas')) {
          return { ok: true, json: async () => PEDIDOS_MOCK }
        }
        if (u.includes('/inventario/movimientos')) {
          return { ok: true, json: async () => SOLICITUDES_MOCK }
        }
        if (u.includes('/usuarios/rol/REPARTIDOR')) {
          return { ok: true, json: async () => REPARTIDORES_MOCK }
        }
        return { ok: true, json: async () => [] }
      })

    renderPanelAdmin('/administradora')

    // Vista Resumen limpia: muestra alertas de stock y pedidos por asignar, no la tabla completa de stock
    expect(await screen.findByText('Alertas de stock')).toBeInTheDocument()
    expect(screen.getByText('Pedidos por asignar')).toBeInTheDocument()
    expect(screen.getByText('María López', { exact: false })).toBeInTheDocument()

    const panelLateral = screen.getByLabelText(
      'Panel lateral de administración'
    )
    expect(
      within(panelLateral).getByRole('link', { name: /Resumen/i })
    ).toBeInTheDocument()
    expect(
      within(panelLateral).getByRole('link', { name: /Pedidos de clientes/i })
    ).toBeInTheDocument()
    expect(
      within(panelLateral).getByRole('link', { name: /Repartidores/i })
    ).toBeInTheDocument()
    expect(
      within(panelLateral).getByRole('link', { name: /Control de stock/i })
    ).toBeInTheDocument()
    expect(
      within(panelLateral).getByRole('link', { name: /Solicitar stock/i })
    ).toBeInTheDocument()
    expect(
      within(panelLateral).getByRole('link', { name: /Catálogo de productos/i })
    ).toBeInTheDocument()

    const llamadasIniciales = fetchSpy.mock.calls.length

    // Navegar a Control de stock y solicitar producto CL005 -> debe abrir Solicitar stock preseleccionado
    fireEvent.click(
      within(panelLateral).getByRole('link', { name: /Control de stock/i })
    )
    expect(
      await screen.findByRole('heading', { name: 'Control de stock' })
    ).toBeInTheDocument()
    expect(screen.getByText('Cilindro gas licuado 15 kg')).toBeInTheDocument()

    const botonesSolicitar = screen.getAllByRole('button', {
      name: 'Solicitar',
    })
    fireEvent.click(botonesSolicitar[0])

    expect(
      await screen.findByRole('heading', { name: 'Solicitar stock' })
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Producto')).toHaveValue('CL005')

    // Navegar a Repartidores y Catálogo sin disparar recargas extra
    fireEvent.click(
      within(panelLateral).getByRole('link', { name: /Repartidores/i })
    )
    expect(
      await screen.findByRole('heading', { name: 'Repartidores' })
    ).toBeInTheDocument()
    expect(screen.getByText('Carlos Ruiz')).toBeInTheDocument()

    fireEvent.click(
      within(panelLateral).getByRole('link', { name: /Catálogo de productos/i })
    )
    expect(
      await screen.findByText('Gestión de Productos del Catálogo')
    ).toBeInTheDocument()

    expect(fetchSpy.mock.calls.length).toBe(llamadasIniciales)
  })

  it('permite asignar repartidor desde la sección Pedidos de clientes y muestra confirmación', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, opciones) => {
      const u = String(url)
      if (u.includes('/catalogo')) {
        return { ok: true, json: async () => PRODUCTOS_MOCK }
      }
      if (u.includes('/ventas') && opciones?.method === 'PUT') {
        return {
          ok: true,
          json: async () => ({
            ...PEDIDOS_MOCK[0],
            estadoVenta: 'EN_RUTA',
            repartidor: 'Carlos Ruiz',
          }),
        }
      }
      if (u.includes('/ventas')) {
        return { ok: true, json: async () => PEDIDOS_MOCK }
      }
      if (u.includes('/inventario/movimientos')) {
        return { ok: true, json: async () => SOLICITUDES_MOCK }
      }
      if (u.includes('/usuarios/rol/REPARTIDOR')) {
        return { ok: true, json: async () => REPARTIDORES_MOCK }
      }
      return { ok: true, json: async () => [] }
    })

    renderPanelAdmin('/administradora/pedidos')

    // En la tabla muestra "No asignado" (sin selector externo) y la asignación se hace desde Ver detalle
    const fila101 = (await screen.findByText('#101')).closest('tr')
    expect(within(fila101).getByText('No asignado')).toBeInTheDocument()
    expect(within(fila101).queryByRole('combobox')).not.toBeInTheDocument()

    fireEvent.click(within(fila101).getByRole('button', { name: 'Ver detalle' }))

    const modal = screen.getByRole('dialog', {
      name: /Detalle del pedido #101/i,
    })
    const selectModal = within(modal).getByLabelText(
      'Seleccionar repartidor para el pedido 101'
    )
    fireEvent.change(selectModal, { target: { value: 'Carlos Ruiz' } })
    fireEvent.click(
      within(modal).getByRole('button', { name: 'Asignar repartidor' })
    )

    expect(
      await screen.findByText(
        /Repartidor Carlos Ruiz asignado al pedido #101/i
      )
    ).toBeInTheDocument()
    expect(within(fila101).getByText('Carlos Ruiz')).toBeInTheDocument()
  })

  it('abre y cierra el menú lateral móvil desde el botón Secciones', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    renderPanelAdmin('/administradora')

    const botonSecciones = await screen.findByRole('button', {
      name: /Secciones/i,
    })
    fireEvent.click(botonSecciones)

    const dialogoMovil = screen.getByRole('dialog', {
      name: 'Menú lateral de administración',
    })
    expect(dialogoMovil).toBeInTheDocument()

    fireEvent.click(
      within(dialogoMovil).getByRole('button', {
        name: 'Cerrar menú de administración',
      })
    )
    expect(
      screen.queryByRole('dialog', { name: 'Menú lateral de administración' })
    ).not.toBeInTheDocument()
  })

  it('oculta el Footer en las rutas del panel de administración', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    render(
      <SesionProvider>
        <CarritoProvider>
          <MemoryRouter initialEntries={['/administradora']}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/administradora" element={<AdminLayout />}>
                  <Route index element={<Administradora />} />
                </Route>
              </Route>
            </Routes>
          </MemoryRouter>
        </CarritoProvider>
      </SesionProvider>
    )

    expect(
      await screen.findByLabelText('Panel lateral de administración')
    ).toBeInTheDocument()
    expect(screen.queryByText('Términos y Condiciones')).not.toBeInTheDocument()

    // En la vista admin, el Navbar solo muestra el nombre del usuario y Cerrar sesión
    expect(screen.getByText('Admin Volcán')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Cerrar sesión' })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Inicio' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Productos' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Seguimiento' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Panel Admin' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Carrito/i })
    ).not.toBeInTheDocument()
  })

  it('pagina los pedidos de clientes de 5 en 5 y permite cambiar de página y tamaño', async () => {
    const muchosPedidos = Array.from({ length: 7 }, (_, i) => ({
      id: 300 + i,
      codigoVenta: `EV-${300 + i}`,
      cliente: `Cliente ${i + 1}`,
      direccion: `Calle ${i + 1}, Puente Alto`,
      detalle: '1 (Cilindro 15 kg x1)',
      total: 31990,
      estadoVenta: i % 2 === 0 ? 'PENDIENTE' : 'ENTREGADO',
      estadoPago: 'PAGADO',
      repartidor: i % 2 === 0 ? null : 'Carlos Ruiz',
    }))

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url)
      if (u.includes('/ventas')) {
        return { ok: true, json: async () => muchosPedidos }
      }
      if (u.includes('/usuarios/rol/REPARTIDOR')) {
        return { ok: true, json: async () => REPARTIDORES_MOCK }
      }
      return { ok: true, json: async () => [] }
    })

    renderPanelAdmin('/administradora/pedidos')

    // Página 1 muestra los 5 pedidos más recientes (#306..#302)
    expect(await screen.findByText('#306')).toBeInTheDocument()
    expect(screen.getByText('#302')).toBeInTheDocument()
    expect(screen.queryByText('#301')).not.toBeInTheDocument()

    // Ir a página 2 muestra los 2 restantes (#301 y #300)
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('#301')).toBeInTheDocument()
    expect(screen.getByText('#300')).toBeInTheDocument()
    expect(screen.queryByText('#306')).not.toBeInTheDocument()

    // Cambiar a 10 por página vuelve a página 1 mostrando todos
    fireEvent.change(screen.getByLabelText('Pedidos por página'), {
      target: { value: '10' },
    })
    expect(screen.getByText('#306')).toBeInTheDocument()
    expect(screen.getByText('#300')).toBeInTheDocument()
  })

  it('pagina las solicitudes realizadas de stock de 5 en 5 y permite cambiar de página', async () => {
    const muchasSolicitudes = Array.from({ length: 7 }, (_, i) => ({
      id: 500 + i,
      codigoProducto: 'CL005',
      cantidad: 10 + i,
      observacion: `Movimiento prueba #${i + 1}`,
      estadoMovimiento: i === 0 ? 'PENDIENTE' : 'COMPLETADO',
      fechaMovimiento: '2026-12-14T10:00:00Z',
    }))

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url)
      if (u.includes('/catalogo')) {
        return { ok: true, json: async () => PRODUCTOS_MOCK }
      }
      if (u.includes('/inventario/movimientos')) {
        return { ok: true, json: async () => muchasSolicitudes }
      }
      return { ok: true, json: async () => [] }
    })

    renderPanelAdmin('/administradora/reposicion')

    // Página 1 muestra las primeras 5 solicitudes (#1..#5)
    expect(
      await screen.findByText(/Movimiento prueba #1/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Movimiento prueba #5/i)).toBeInTheDocument()
    expect(screen.queryByText(/Movimiento prueba #6/i)).not.toBeInTheDocument()

    // Ir a página 2 muestra #6 y #7
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(
      await screen.findByText(/Movimiento prueba #6/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Movimiento prueba #7/i)).toBeInTheDocument()
    expect(screen.queryByText(/Movimiento prueba #1/i)).not.toBeInTheDocument()
  })

  it('pagina los productos del catálogo de 5 en 5 manteniendo fija la altura de la tabla', async () => {
    const muchosProductos = Array.from({ length: 7 }, (_, i) => ({
      id: 700 + i,
      codigo: `PR00${i + 1}`,
      nombre: `Producto Catálogo ${i + 1}`,
      descripcion: `Descripción ${i + 1}`,
      precio: 10000 + i * 1000,
      stock: 25,
      minimo: 10,
      categoria: 'Accesorios',
      imagen: '',
    }))

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      if (String(url).includes('/catalogo')) {
        return { ok: true, json: async () => muchosProductos }
      }
      return { ok: true, json: async () => [] }
    })

    renderPanelAdmin('/administradora/productos')

    expect(await screen.findByText('Producto Catálogo 1')).toBeInTheDocument()
    expect(screen.getByText('Producto Catálogo 5')).toBeInTheDocument()
    expect(screen.queryByText('Producto Catálogo 6')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('Producto Catálogo 6')).toBeInTheDocument()
    expect(screen.getByText('Producto Catálogo 7')).toBeInTheDocument()
    expect(screen.queryByText('Producto Catálogo 1')).not.toBeInTheDocument()
  })

  it('muestra el modal de detalle del pedido y permite reasignar otro repartidor en pedidos activos', async () => {
    const repartidoresDos = [
      ...REPARTIDORES_MOCK,
      {
        id: 8,
        nombre: 'Diego',
        apellido: 'Fuentes',
        direccion: 'Ruta Sur 240',
        comuna: 'La Florida',
        telefono: '+56 9 5555 5555',
        rol: 'REPARTIDOR',
      },
    ]

    const pedidoEnRuta = {
      id: 210,
      codigoVenta: 'EV-210',
      cliente: 'Camila Soto',
      rut: '16.789.012-5',
      email: 'camila@el-volcan.com',
      telefono: '+56 9 8888 7777',
      direccion: 'Av. Vicuña Mackenna 4500',
      comuna: 'La Florida',
      observacion: 'Tocar citófono 402',
      detalle: '1 (Cilindro gas licuado 15 kg x1)',
      total: 31990,
      metodoPago: 'pagar_ahora',
      subMetodoPago: 'webpay',
      estadoVenta: 'EN_RUTA',
      estadoPago: 'PAGADO',
      repartidor: 'Carlos Ruiz',
      items: [
        {
          codigoProducto: 'CL015',
          nombreProducto: 'Cilindro gas licuado 15 kg',
          precioUnitario: 31990,
          cantidad: 1,
          subtotal: 31990,
        },
      ],
      auditoria: [
        {
          mensaje: 'Pedido EV-210 registrado por Camila Soto',
          fechaHoraChile: '14/12/2026 11:00',
        },
      ],
    }

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, opciones) => {
      const u = String(url)
      if (u.includes('/ventas') && opciones?.method === 'PUT') {
        return {
          ok: true,
          json: async () => ({
            ...pedidoEnRuta,
            repartidor: 'Diego Fuentes',
          }),
        }
      }
      if (u.includes('/ventas')) {
        return { ok: true, json: async () => [pedidoEnRuta, PEDIDOS_MOCK[1]] }
      }
      if (u.includes('/usuarios/rol/REPARTIDOR')) {
        return { ok: true, json: async () => repartidoresDos }
      }
      return { ok: true, json: async () => [] }
    })

    renderPanelAdmin('/administradora/pedidos')

    // En la tabla muestra el nombre del repartidor asignado sin selector externo
    const fila210 = (await screen.findByText('#210')).closest('tr')
    expect(within(fila210).getByText('Carlos Ruiz')).toBeInTheDocument()
    expect(within(fila210).queryByRole('combobox')).not.toBeInTheDocument()

    // Abrir detalle del pedido #210
    fireEvent.click(within(fila210).getByRole('button', { name: 'Ver detalle' }))

    const modal = screen.getByRole('dialog', {
      name: /Detalle del pedido #210/i,
    })
    expect(within(modal).getByText('EV-210')).toBeInTheDocument()
    expect(within(modal).getByText(/16\.789\.012-5/)).toBeInTheDocument()
    expect(within(modal).getByText(/Tocar citófono 402/)).toBeInTheDocument()
    expect(
      within(modal).getByText('Pedido EV-210 registrado por Camila Soto')
    ).toBeInTheDocument()

    // Reasignar a Diego Fuentes desde el modal
    const selectModal = within(modal).getByLabelText(
      'Seleccionar repartidor para el pedido 210'
    )
    fireEvent.change(selectModal, { target: { value: 'Diego Fuentes' } })
    fireEvent.click(
      within(modal).getByRole('button', { name: 'Cambiar repartidor' })
    )

    expect(
      await screen.findByText(
        /Repartidor actualizado a Diego Fuentes en el pedido #210/i
      )
    ).toBeInTheDocument()
    expect(within(fila210).getByText('Diego Fuentes')).toBeInTheDocument()
  })

  it('bloquea /administradora a clientes, repartidores y usuarios sin sesión mediante RutaPrivada (ADM-TC002, ADM-TC003)', async () => {
    const renderGuardiaAdmin = () =>
      render(
        <SesionProvider>
          <MemoryRouter initialEntries={['/administradora']}>
            <Routes>
              <Route path="/" element={<div>Vista Inicio Cliente</div>} />
              <Route path="/login" element={<div>Pantalla Login</div>} />
              <Route path="/repartidor" element={<div>Vista Repartidor</div>} />
              <Route element={<RutaPrivada roles={['admin']} />}>
                <Route path="/administradora" element={<div>Panel Admin</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </SesionProvider>
      )

    // 1. Cliente -> redirigido a /
    localStorage.clear()
    guardarSesion({ id: 4, nombres: 'Ana', email: 'ana@cl.cl', rol: 'cliente' })
    const r1 = renderGuardiaAdmin()
    await waitFor(() => {
      expect(screen.getByText('Vista Inicio Cliente')).toBeInTheDocument()
    })
    r1.unmount()

    // 2. Repartidor -> redirigido a /repartidor
    localStorage.clear()
    guardarSesion({
      id: 3,
      nombres: 'Carlos',
      email: 'carlos@cl.cl',
      rol: 'repartidor',
    })
    const r2 = renderGuardiaAdmin()
    await waitFor(() => {
      expect(screen.getByText('Vista Repartidor')).toBeInTheDocument()
    })
    r2.unmount()

    // 3. Sin sesión -> redirigido a /login
    localStorage.clear()
    renderGuardiaAdmin()
    await waitFor(() => {
      expect(screen.getByText('Pantalla Login')).toBeInTheDocument()
    })
  })

  it('clasifica stock Crítico, Bajo y OK según mínimo en Control de stock (ADM-TC005)', async () => {
    expect(estadoStock({ stock: 5, minimo: 10 })).toBe('Crítico')
    expect(estadoStock({ stock: 8, minimo: 10 })).toBe('Bajo')
    expect(estadoStock({ stock: 10, minimo: 10 })).toBe('OK')

    const productosUmbrales = [
      { ...PRODUCTOS_MOCK[0], id: 1, codigo: 'CL005', stock: 4, minimo: 10 }, // Crítico (4 <= 5)
      {
        ...PRODUCTOS_MOCK[1],
        id: 2,
        codigo: 'CL011',
        nombre: 'Cilindro gas licuado 11 kg',
        stock: 8,
        minimo: 10,
      }, // Bajo (8 < 10)
      { ...PRODUCTOS_MOCK[1], id: 3, codigo: 'CL015', stock: 30, minimo: 10 }, // OK
    ]

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      if (String(url).includes('/catalogo')) {
        return { ok: true, json: async () => productosUmbrales }
      }
      return { ok: true, json: async () => [] }
    })

    renderPanelAdmin('/administradora/stock')

    const filaCritica = (await screen.findByText('CL005')).closest('tr')
    expect(within(filaCritica).getByText('Crítico')).toBeInTheDocument()

    const filaBaja = screen.getByText('CL011').closest('tr')
    expect(within(filaBaja).getByText('Bajo')).toBeInTheDocument()

    const filaOk = screen.getByText('CL015').closest('tr')
    expect(within(filaOk).getByText('OK')).toBeInTheDocument()
  })

  it('valida solicitudes de stock sin producto o con cantidad inválida, crea solicitud válida y confirma recepción sumando stock (ADM-TC006, ADM-TC007, ADM-TC008, ADM-TC009)', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (url, opts) => {
        const u = String(url)
        if (u.includes('/catalogo')) {
          return { ok: true, json: async () => PRODUCTOS_MOCK }
        }
        if (u.includes('/inventario/movimientos') && opts?.method === 'POST') {
          const body = JSON.parse(opts.body)
          return {
            ok: true,
            json: async () => ({
              id: 77,
              codigoProducto: body.codigoProducto,
              cantidad: body.cantidad,
              observacion: body.observacion,
              estadoMovimiento: 'PENDIENTE',
              fechaMovimiento: '2026-12-14T12:00:00Z',
            }),
          }
        }
        if (u.includes('/inventario/movimientos/77/confirmar') && opts?.method === 'PUT') {
          return {
            ok: true,
            json: async () => ({
              id: 77,
              codigoProducto: 'CL005',
              cantidad: 15,
              observacion: 'Urgente planta',
              estadoMovimiento: 'COMPLETADO',
              fechaMovimiento: '2026-12-14T12:05:00Z',
            }),
          }
        }
        if (u.includes('/inventario/movimientos')) {
          return { ok: true, json: async () => [] }
        }
        return { ok: true, json: async () => [] }
      })

    renderPanelAdmin('/administradora/reposicion')

    const selectProducto = await screen.findByLabelText('Producto')
    const inputCantidad = screen.getByLabelText('Cantidad')
    const btnEnviar = screen.getByRole('button', { name: 'Enviar solicitud' })

    // 1. Sin elegir producto (ADM-TC006)
    fireEvent.click(btnEnviar)
    expect(screen.getByText('Elige un producto.')).toBeInTheDocument()

    // 2. Cantidad 0, negativa y decimal (ADM-TC007)
    fireEvent.change(selectProducto, { target: { value: 'CL005' } })
    for (const valorInvalido of ['0', '-5', '2.5']) {
      fireEvent.change(inputCantidad, { target: { value: valorInvalido } })
      fireEvent.submit(btnEnviar.closest('form'))
      expect(
        screen.getByText(
          'La cantidad debe ser un número entero mayor que 0.'
        )
      ).toBeInTheDocument()
    }

    // No se envió ningún POST aún
    expect(
      fetchSpy.mock.calls.filter(([, o]) => o?.method === 'POST')
    ).toHaveLength(0)

    // 3. Solicitud válida (ADM-TC008)
    fireEvent.change(inputCantidad, { target: { value: '15' } })
    fireEvent.change(screen.getByLabelText('Observación (opcional)'), {
      target: { value: 'Urgente planta' },
    })
    fireEvent.click(btnEnviar)

    expect(
      await screen.findByText('15 × Cilindro gas licuado 5 kg')
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Solicitud de 15 unidades enviada para CL005/i)
    ).toBeInTheDocument()

    // 4. Confirmar recepción suma +15 al stock y pasa a Recibida (ADM-TC009)
    fireEvent.click(screen.getByRole('button', { name: 'Marcar recibida' }))
    expect(
      await screen.findByText(
        /Recepción confirmada: \+15 unidades agregadas a CL005/i
      )
    ).toBeInTheDocument()
    expect(screen.getByText('Recibida')).toBeInTheDocument()

    // Al navegar a Control de stock el producto CL005 ahora refleja stock = 4 + 15 = 19
    const panelLateral = screen.getByLabelText(
      'Panel lateral de administración'
    )
    fireEvent.click(
      within(panelLateral).getByRole('link', { name: /Control de stock/i })
    )
    const filaCl005 = (await screen.findByText('CL005')).closest('tr')
    expect(within(filaCl005).getByText('19')).toBeInTheDocument()
  })

  it('valida nombre y precio en AdminProductoFormulario, edita producto existente y elimina producto confirmado (ADM-TC011, ADM-TC013, ADM-TC014)', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (url, opts) => {
        const u = String(url)
        if (u.endsWith('/catalogo/1') && opts?.method === 'PUT') {
          return {
            ok: true,
            json: async () => ({
              ...PRODUCTOS_MOCK[0],
              nombre: 'Cilindro gas licuado 5 kg Pro',
              precio: 15990,
            }),
          }
        }
        if (u.endsWith('/catalogo/1') && opts?.method === 'DELETE') {
          return { ok: true, json: async () => ({}) }
        }
        if (u.endsWith('/catalogo/1')) {
          return { ok: true, json: async () => PRODUCTOS_MOCK[0] }
        }
        if (u.includes('/catalogo')) {
          return { ok: true, json: async () => PRODUCTOS_MOCK }
        }
        return { ok: true, json: async () => [] }
      })

    // 1. Validación sin nombre y con precio 0 en nuevo producto (ADM-TC013)
    const rNuevo = renderPanelAdmin('/administradora/productos/nuevo')
    const formNuevo = screen
      .getByRole('button', { name: 'Crear producto' })
      .closest('form')

    fireEvent.submit(formNuevo)
    expect(
      screen.getByText('El nombre del producto es obligatorio.')
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Nombre del Producto'), {
      target: { value: 'Regulador GLP' },
    })
    fireEvent.change(screen.getByLabelText('Precio Unitario (CLP)'), {
      target: { value: '0' },
    })
    fireEvent.submit(formNuevo)
    expect(
      screen.getByText('El precio debe ser mayor a $0.')
    ).toBeInTheDocument()
    expect(
      fetchSpy.mock.calls.filter(([, o]) => o?.method === 'POST')
    ).toHaveLength(0)
    rNuevo.unmount()

    // 2. Editar producto existente y guardar -> vuelve a la lista con confirmación (ADM-TC014)
    const rEdit = renderPanelAdmin('/administradora/productos/1/editar')
    const inputNombre = await screen.findByDisplayValue(
      'Cilindro gas licuado 5 kg'
    )
    fireEvent.change(inputNombre, {
      target: { value: 'Cilindro gas licuado 5 kg Pro' },
    })
    fireEvent.change(screen.getByLabelText('Precio Unitario (CLP)'), {
      target: { value: '15990' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(
      await screen.findByText(
        'Producto "Cilindro gas licuado 5 kg Pro" actualizado con éxito.'
      )
    ).toBeInTheDocument()

    // 3. Eliminar producto desde la lista tras confirmación en línea (ADM-TC011)
    const filaEliminar = screen
      .getByText('Cilindro gas licuado 5 kg')
      .closest('tr')
    fireEvent.click(within(filaEliminar).getByRole('button', { name: 'Eliminar' }))
    fireEvent.click(within(filaEliminar).getByRole('button', { name: 'Sí' }))

    await waitFor(() => {
      expect(
        screen.queryByText('Cilindro gas licuado 5 kg')
      ).not.toBeInTheDocument()
    })
    rEdit.unmount()
  })

  it('dispara sesion_expirada ante HTTP 401 con Bearer token, limpia la sesión y expulsa a /login (ADM-TC015)', async () => {
    GuardarToken('jwt-admin-vencido')
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ mensaje: 'Token expirado' }),
    })

    render(
      <SesionProvider>
        <MemoryRouter initialEntries={['/administradora']}>
          <Routes>
            <Route path="/login" element={<div>Pantalla Login</div>} />
            <Route element={<RutaPrivada roles={['admin']} />}>
              <Route path="/administradora" element={<div>Panel Admin Activo</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </SesionProvider>
    )

    expect(screen.getByText('Panel Admin Activo')).toBeInTheDocument()

    await act(async () => {
      await realizarPeticion(Rutas.productos, {
        method: 'GET',
        headers: { Authorization: 'Bearer jwt-admin-vencido' },
      })
    })

    await waitFor(() => {
      expect(screen.getByText('Pantalla Login')).toBeInTheDocument()
    })
    expect(obtenerSesion()).toBeNull()
  })

  it('prohibe al rol admin cualquier ruta fuera de /administradora y lo redirige siempre al panel', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    const rutasProhibidas = [
      '/',
      '/productos',
      '/creacion-pedido',
      '/seguimiento',
      '/pago',
      '/repartidor',
    ]

    for (const ruta of rutasProhibidas) {
      const { unmount } = render(
        <SesionProvider>
          <CarritoProvider>
            <MemoryRouter initialEntries={[ruta]}>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<div>Inicio Tienda</div>} />
                  <Route path="/productos" element={<div>Catálogo Tienda</div>} />
                  <Route path="/creacion-pedido" element={<div>Carrito Tienda</div>} />
                  <Route path="/seguimiento" element={<div>Seguimiento Tienda</div>} />
                  <Route path="/pago" element={<div>Pasarela Pago</div>} />
                  <Route element={<RutaPrivada roles={['repartidor']} />}>
                    <Route path="/repartidor" element={<div>Vista Repartidor</div>} />
                  </Route>
                  <Route element={<RutaPrivada roles={['admin']} />}>
                    <Route path="/administradora" element={<AdminLayout />}>
                      <Route index element={<Administradora />} />
                    </Route>
                  </Route>
                </Route>
              </Routes>
            </MemoryRouter>
          </CarritoProvider>
        </SesionProvider>
      )

      expect(
        await screen.findByLabelText('Panel lateral de administración')
      ).toBeInTheDocument()
      expect(screen.queryByText('Inicio Tienda')).not.toBeInTheDocument()
      expect(screen.queryByText('Catálogo Tienda')).not.toBeInTheDocument()
      expect(screen.queryByText('Carrito Tienda')).not.toBeInTheDocument()
      expect(screen.queryByText('Seguimiento Tienda')).not.toBeInTheDocument()
      expect(screen.queryByText('Pasarela Pago')).not.toBeInTheDocument()
      expect(screen.queryByText('Vista Repartidor')).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Inicio' })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: /Carrito/i })
      ).not.toBeInTheDocument()
      unmount()
    }
  })
})
