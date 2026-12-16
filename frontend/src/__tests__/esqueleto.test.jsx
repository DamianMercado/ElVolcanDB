import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import * as ModuloEsqueleto from '../components/ui/Esqueleto.jsx'
import { CarritoProvider } from '../context/Carrito.jsx'
import { SesionProvider } from '../context/Sesion.jsx'
import { RutaPublica } from '../components/layouts/Rutas.jsx'
import { Inicio } from '../pages/Inicio.jsx'
import { Productos } from '../pages/Productos.jsx'
import { Administradora } from '../pages/Administradora.jsx'
import { AdminProductosLista } from '../pages/AdminProductosLista.jsx'
import { AdminProductoFormulario } from '../pages/AdminProductoFormulario.jsx'
import { SeguimientoPedido } from '../pages/SeguimientoPedido.jsx'
import { Repartidor } from '../pages/Repartidor.jsx'
import { IniciarSesion } from '../pages/IniciarSesion.jsx'
import { Registro } from '../pages/Registro.jsx'
import { RecuperarContrasena } from '../pages/RecuperarContrasena.jsx'
import { CreacionPedido } from '../pages/CreacionPedido.jsx'
import { Pago } from '../pages/Pago.jsx'
import { PedidoCreado } from '../pages/PedidoCreado.jsx'
import { guardarSesion } from '../utils/token.js'

const crearPromesaControlada = () => {
  let resolver
  let rechazar
  const promesa = new Promise((res, rej) => {
    resolver = res
    rechazar = rej
  })
  return { promesa, resolver, rechazar }
}

const PRODUCTO_MOCK = {
  id: 6,
  codigo: 'CL003',
  nombre: 'Cilindro gas licuado 15 kg',
  descripcion: 'Cilindro de gas licuado para hogar',
  precio: 31990,
  stock: 25,
  minimo: 10,
  categoria: 'Cilindros',
  imagen: '',
}

const PEDIDO_MOCK = {
  id: 10,
  codigoVenta: 'EV-110',
  idUsuario: 4,
  cliente: 'Cliente Usuario',
  email: 'cliente@el-volcan.com',
  telefono: '+56 9 4444 4444',
  direccion: 'Av. Concha y Toro 1420',
  comuna: 'Puente Alto',
  detalle: '1 (Cilindro gas licuado 15 kg x1)',
  total: 31990,
  metodoPago: 'pagar_ahora',
  subMetodoPago: 'webpay',
  estadoVenta: 'EN_RUTA',
  estadoPago: 'PAGADO',
  repartidor: 'Carlos Ruiz',
  fechaVenta: '2026-11-25T15:05:00Z',
  entrega: {
    estado_despacho: 'en_camino',
    repartidor_nombre: 'Carlos Ruiz',
    destino: { lat: -33.601, lng: -70.577 },
  },
  items: [
    {
      codigoProducto: 'CL003',
      nombreProducto: 'Cilindro gas licuado 15 kg',
      precioUnitario: 31990,
      cantidad: 1,
      subtotal: 31990,
    },
  ],
}

describe('Carga de esqueleto ligada únicamente a respuestas reales del servidor', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('no exporta temporizadores fijos ni esperas artificiales en Esqueleto.jsx', () => {
    expect(ModuloEsqueleto.DURACION_ESQUELETO_MS).toBeUndefined()
    expect(ModuloEsqueleto.esperarEsqueleto).toBeUndefined()
    expect(ModuloEsqueleto.useEsperaEsqueleto).toBeUndefined()
  })

  it('Productos e Inicio muestran el esqueleto solo mientras esperan al servidor y cargan de inmediato al responder', async () => {
    const diferido = crearPromesaControlada()
    const spyTimeout = vi.spyOn(globalThis, 'setTimeout')
    vi.spyOn(globalThis, 'fetch').mockReturnValue(diferido.promesa)

    const { unmount } = render(
      <CarritoProvider>
        <MemoryRouter>
          <Productos />
        </MemoryRouter>
      </CarritoProvider>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando catálogo de productos' })
    ).toBeInTheDocument()

    await act(async () => {
      diferido.resolver({
        ok: true,
        json: async () => [PRODUCTO_MOCK],
      })
    })

    expect(
      screen.queryByRole('status', { name: 'Cargando catálogo de productos' })
    ).not.toBeInTheDocument()
    expect(screen.getByText('Cilindro gas licuado 15 kg')).toBeInTheDocument()

    const llamadas2s = spyTimeout.mock.calls.filter(([, ms]) => ms === 2000)
    expect(llamadas2s).toHaveLength(0)
    unmount()

    const difInicio = crearPromesaControlada()
    vi.spyOn(globalThis, 'fetch').mockReturnValue(difInicio.promesa)

    render(
      <CarritoProvider>
        <MemoryRouter>
          <Inicio />
        </MemoryRouter>
      </CarritoProvider>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando Productos Destacados' })
    ).toBeInTheDocument()

    await act(async () => {
      difInicio.resolver({
        ok: true,
        json: async () => [PRODUCTO_MOCK],
      })
    })

    expect(
      screen.queryByRole('status', { name: 'Cargando Productos Destacados' })
    ).not.toBeInTheDocument()
    expect(screen.getByText('Cilindro gas licuado 15 kg')).toBeInTheDocument()
  })

  it('Productos oculta el esqueleto de inmediato y muestra el error si el servidor falla', async () => {
    const diferido = crearPromesaControlada()
    vi.spyOn(globalThis, 'fetch').mockReturnValue(diferido.promesa)

    render(
      <CarritoProvider>
        <MemoryRouter>
          <Productos />
        </MemoryRouter>
      </CarritoProvider>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando catálogo de productos' })
    ).toBeInTheDocument()

    await act(async () => {
      diferido.rechazar(new Error('Failed to fetch'))
    })

    expect(
      screen.queryByRole('status', { name: 'Cargando catálogo de productos' })
    ).not.toBeInTheDocument()
    expect(
      screen.getByText(/No pudimos comunicarnos con el sistema/i)
    ).toBeInTheDocument()
  })

  it('AdminProductosLista muestra esqueletos mientras espera al servidor y los quita al recibir los productos', async () => {
    const diferido = crearPromesaControlada()
    vi.spyOn(globalThis, 'fetch').mockReturnValue(diferido.promesa)

    render(
      <MemoryRouter>
        <AdminProductosLista />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando resumen' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('status', { name: 'Cargando registros de tabla' })
    ).toBeInTheDocument()

    await act(async () => {
      diferido.resolver({
        ok: true,
        json: async () => [PRODUCTO_MOCK],
      })
    })

    expect(
      screen.queryByRole('status', { name: 'Cargando resumen' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('status', { name: 'Cargando registros de tabla' })
    ).not.toBeInTheDocument()
    expect(screen.getByText('Cilindro gas licuado 15 kg')).toBeInTheDocument()
  })

  it('AdminProductoFormulario no muestra esqueleto al crear y sí lo muestra al editar mientras carga el producto', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/administradora/productos/nuevo']}>
        <Routes>
          <Route
            path="/administradora/productos/nuevo"
            element={<AdminProductoFormulario />}
          />
        </Routes>
      </MemoryRouter>
    )

    expect(
      screen.queryByRole('status', { name: 'Cargando formulario del producto' })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Crear producto/i })
    ).toBeInTheDocument()
    unmount()

    const diferido = crearPromesaControlada()
    vi.spyOn(globalThis, 'fetch').mockReturnValue(diferido.promesa)

    render(
      <MemoryRouter initialEntries={['/administradora/productos/6/editar']}>
        <Routes>
          <Route
            path="/administradora/productos/:id/editar"
            element={<AdminProductoFormulario />}
          />
        </Routes>
      </MemoryRouter>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando formulario del producto' })
    ).toBeInTheDocument()

    await act(async () => {
      diferido.resolver({
        ok: true,
        json: async () => PRODUCTO_MOCK,
      })
    })

    expect(
      screen.queryByRole('status', { name: 'Cargando formulario del producto' })
    ).not.toBeInTheDocument()
    expect(
      screen.getByDisplayValue('Cilindro gas licuado 15 kg')
    ).toBeInTheDocument()
  })

  it('Administradora muestra y quita el esqueleto de cada sección según responde cada endpoint', async () => {
    const prodDif = crearPromesaControlada()
    const pedDif = crearPromesaControlada()
    const solDif = crearPromesaControlada()
    const repDif = crearPromesaControlada()

    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const ruta = String(url)
      if (ruta.includes('/catalogo')) return prodDif.promesa
      if (ruta.includes('/ventas')) return pedDif.promesa
      if (ruta.includes('/inventario/movimientos')) return solDif.promesa
      if (ruta.includes('/usuarios/rol/REPARTIDOR')) return repDif.promesa
      return Promise.resolve({ ok: true, json: async () => [] })
    })

    render(
      <MemoryRouter>
        <Administradora />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando resumen' })
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('status', { name: 'Cargando registros de tabla' })
    ).toHaveLength(2)

    await act(async () => {
      prodDif.resolver({ ok: true, json: async () => [PRODUCTO_MOCK] })
    })

    expect(
      screen.getAllByRole('status', { name: 'Cargando registros de tabla' })
    ).toHaveLength(1)
    expect(
      screen.getByRole('status', { name: 'Cargando resumen' })
    ).toBeInTheDocument()

    await act(async () => {
      pedDif.resolver({ ok: true, json: async () => [PEDIDO_MOCK] })
      solDif.resolver({ ok: true, json: async () => [] })
      repDif.resolver({ ok: true, json: async () => [] })
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('SeguimientoPedido y Repartidor muestran su esqueleto solo mientras esperan la respuesta del servidor', async () => {
    guardarSesion({
      id: 4,
      idUsuario: 4,
      nombres: 'Cliente',
      apellidos: 'Usuario',
      email: 'cliente@el-volcan.com',
      rol: 'cliente',
    })

    const segPedidos = crearPromesaControlada()

    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      if (String(url).includes('router.project-osrm.org')) {
        return Promise.resolve({ ok: false, status: 503, json: async () => ({}) })
      }
      return segPedidos.promesa
    })

    const { unmount } = render(
      <SesionProvider>
        <MemoryRouter initialEntries={['/seguimiento']}>
          <Routes>
            <Route path="/seguimiento" element={<SeguimientoPedido />} />
          </Routes>
        </MemoryRouter>
      </SesionProvider>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando seguimiento de pedidos' })
    ).toBeInTheDocument()

    await act(async () => {
      segPedidos.resolver({ ok: true, json: async () => [PEDIDO_MOCK] })
    })

    expect(
      screen.queryByRole('status', { name: 'Cargando seguimiento de pedidos' })
    ).not.toBeInTheDocument()
    expect(screen.getByText('Tu pedido está en camino')).toBeInTheDocument()
    unmount()

    localStorage.clear()
    guardarSesion({
      id: 3,
      idUsuario: 3,
      nombreUsuario: 'Carlos Ruiz',
      nombres: 'Carlos',
      apellidos: 'Ruiz',
      email: 'repartidor@el-volcan.com',
      rol: 'repartidor',
    })

    const repPedidos = crearPromesaControlada()
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      if (String(url).includes('router.project-osrm.org')) {
        return Promise.resolve({ ok: false, status: 503, json: async () => ({}) })
      }
      return repPedidos.promesa
    })

    render(
      <SesionProvider>
        <CarritoProvider>
          <MemoryRouter initialEntries={['/repartidor']}>
            <Routes>
              <Route path="/repartidor" element={<Repartidor />} />
            </Routes>
          </MemoryRouter>
        </CarritoProvider>
      </SesionProvider>
    )

    expect(
      screen.getByRole('status', { name: 'Cargando pedidos de reparto' })
    ).toBeInTheDocument()

    await act(async () => {
      repPedidos.resolver({ ok: true, json: async () => [PEDIDO_MOCK] })
    })

    expect(
      screen.queryByRole('status', { name: 'Cargando pedidos de reparto' })
    ).not.toBeInTheDocument()
    expect(
      screen.getByText(/Planificador de Ruta y Pedidos/i)
    ).toBeInTheDocument()
  })

  it('las vistas sin carga inicial desde el servidor se muestran de inmediato sin esqueleto y solo muestran esqueleto al enviar una petición', async () => {
    const pedidoLocal = {
      id: '10',
      codigo: 'EV-110',
      cliente: 'Cliente Usuario',
      email: 'cliente@el-volcan.com',
      direccion: 'Av. Concha y Toro 1420',
      total: 31990,
      metodoPago: 'pagar_ahora',
      subMetodoPago: 'webpay',
      estadoPago: 'pendiente',
      items: [{ producto: PRODUCTO_MOCK, cantidad: 1, subtotal: 31990 }],
    }
    localStorage.setItem('ultimo_pedido_creado', JSON.stringify(pedidoLocal))

    const vistasSinFetchInicial = [
      <MemoryRouter key="login">
        <IniciarSesion />
      </MemoryRouter>,
      <MemoryRouter key="registro">
        <Registro />
      </MemoryRouter>,
      <MemoryRouter key="recuperar">
        <RecuperarContrasena />
      </MemoryRouter>,
      <CarritoProvider key="creacion">
        <MemoryRouter>
          <CreacionPedido />
        </MemoryRouter>
      </CarritoProvider>,
      <CarritoProvider key="pago">
        <MemoryRouter>
          <Pago />
        </MemoryRouter>
      </CarritoProvider>,
      <MemoryRouter key="recibo">
        <PedidoCreado />
      </MemoryRouter>,
    ]

    for (const vista of vistasSinFetchInicial) {
      const { unmount } = render(vista)
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      unmount()
    }

    const loginDif = crearPromesaControlada()
    vi.spyOn(globalThis, 'fetch').mockReturnValue(loginDif.promesa)

    render(
      <MemoryRouter>
        <IniciarSesion />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('tu@correo.com'), {
      target: { value: 'cliente@el-volcan.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Contraseña'), {
      target: { value: '123456' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(
      screen.getByRole('status', {
        name: 'Verificando credenciales de acceso...',
      })
    ).toBeInTheDocument()

    await act(async () => {
      loginDif.resolver({
        ok: false,
        status: 400,
        json: async () => ({ mensaje: 'Credenciales inválidas' }),
      })
    })

    expect(
      screen.queryByRole('status', {
        name: 'Verificando credenciales de acceso...',
      })
    ).not.toBeInTheDocument()
    expect(screen.getByText('Credenciales inválidas')).toBeInTheDocument()
  })
})

describe('Mensajes de éxito y redirección en autenticación y creación de pedidos', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('IniciarSesion muestra confirmación de inicio exitoso antes de redirigir en RutaPublica y muestra mensajeExito recibido por state', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 4,
        idUsuario: 4,
        nombreUsuario: 'Cliente Usuario',
        email: 'cliente@el-volcan.com',
        rol: 'CLIENTE',
        token: 'jwt-valido-123',
      }),
    })

    render(
      <SesionProvider>
        <MemoryRouter
          initialEntries={[
            {
              pathname: '/login',
              state: {
                mensajeExito:
                  '¡Cuenta creada con éxito! Ya puedes iniciar sesión.',
              },
            },
          ]}
        >
          <Routes>
            <Route element={<RutaPublica />}>
              <Route path="/login" element={<IniciarSesion />} />
            </Route>
            <Route path="/" element={<div>Inicio Tienda</div>} />
          </Routes>
        </MemoryRouter>
      </SesionProvider>
    )

    expect(
      screen.getByText('¡Cuenta creada con éxito! Ya puedes iniciar sesión.')
    ).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText('tu@correo.com'), {
      target: { value: 'cliente@el-volcan.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Contraseña'), {
      target: { value: 'cliente123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(
      await screen.findByText('¡Inicio de sesión exitoso!')
    ).toBeInTheDocument()
    expect(
      screen.getByText('¡Bienvenido, Cliente Usuario! Redirigiendo...')
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Sesión iniciada' })
    ).toBeDisabled()
  })

  it('Registro muestra confirmación de cuenta creada y redirigiendo al inicio de sesión', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ id: 10, token: 'jwt-ok' }),
    })

    render(
      <MemoryRouter>
        <Registro />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Camila' },
    })
    fireEvent.change(screen.getByLabelText('Apellido'), {
      target: { value: 'Rojas' },
    })
    fireEvent.change(screen.getByLabelText('RUT'), {
      target: { value: '12.345.678-5' },
    })
    fireEvent.change(screen.getByLabelText('Teléfono de Contacto'), {
      target: { value: '+56 9 8765 4321' },
    })
    fireEvent.change(screen.getByLabelText('Calle y Número'), {
      target: { value: 'Av. Concha y Toro 1420' },
    })
    fireEvent.change(screen.getByLabelText('Comuna / Ciudad'), {
      target: { value: 'Puente Alto' },
    })
    fireEvent.change(screen.getByLabelText('Correo Electrónico'), {
      target: { value: 'camila@el-volcan.com' },
    })
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave123' },
    })
    fireEvent.change(screen.getByLabelText('Confirmar Contraseña'), {
      target: { value: 'clave123' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Crear Cuenta' }))

    expect(
      await screen.findByText('¡Cuenta creada con éxito!')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Redirigiendo al inicio de sesión...')
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Cuenta creada con éxito' })
    ).toBeDisabled()
  })

  it('RecuperarContrasena muestra confirmación de contraseña restablecida y redirigiendo al inicio de sesión', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ exito: true }),
    })

    render(
      <MemoryRouter>
        <RecuperarContrasena />
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText('Correo Electrónico Registrado'), {
      target: { value: 'cliente@el-volcan.com' },
    })
    fireEvent.change(screen.getByLabelText('Nueva Contraseña'), {
      target: { value: 'nueva123' },
    })
    fireEvent.change(screen.getByLabelText('Confirmar Nueva Contraseña'), {
      target: { value: 'nueva123' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Restablecer Contraseña' })
    )

    expect(
      await screen.findByText('¡Contraseña restablecida con éxito!')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Redirigiendo al inicio de sesión...')
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Contraseña restablecida' })
    ).toBeDisabled()
  })

  it('CreacionPedido muestra confirmación de pedido creado y mensaje de redirección para Webpay y Pago al Repartidor', async () => {
    const carritoInicial = JSON.stringify([
      {
        producto: {
          id: 1,
          codigo: 'CL002',
          nombre: 'Cilindro gas licuado 11 kg',
          precio: 23990,
        },
        cantidad: 1,
      },
    ])

    // 1. Flujo Webpay (Pagar Ahora)
    localStorage.setItem('carrito_compras', carritoInicial)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 25,
        codigoVenta: 'EV-125',
        cliente: 'Juan Pérez',
        direccion: 'Av. Concha y Toro 1420, Puente Alto',
        comuna: 'Puente Alto',
        total: 23990,
        metodoPago: 'pagar_ahora',
        estadoVenta: 'PENDIENTE',
        estadoPago: 'PENDIENTE',
        items: [],
      }),
    })

    const { unmount } = render(
      <CarritoProvider>
        <MemoryRouter initialEntries={['/creacion-pedido']}>
          <Routes>
            <Route path="/creacion-pedido" element={<CreacionPedido />} />
            <Route path="/pago" element={<div>Pasarela Pago</div>} />
          </Routes>
        </MemoryRouter>
      </CarritoProvider>
    )

    fireEvent.change(screen.getByLabelText('Nombre y Apellido'), {
      target: { value: 'Juan Pérez' },
    })
    fireEvent.change(screen.getByLabelText('Teléfono de Contacto'), {
      target: { value: '+56 9 8765 4321' },
    })
    fireEvent.change(screen.getByLabelText('Calle y Número de Entrega'), {
      target: { value: 'Av. Concha y Toro 1420' },
    })
    fireEvent.click(screen.getByText('Pagar Ahora (En Línea)'))
    fireEvent.click(
      screen.getByRole('button', { name: /Confirmar y Crear Pedido/i })
    )

    expect(
      await screen.findByText('¡Pedido #EV-125 creado con éxito!')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Redirigiendo a pagar en línea...')
    ).toBeInTheDocument()
    unmount()

    // 2. Flujo Pago al Repartidor (Efectivo)
    localStorage.setItem('carrito_compras', carritoInicial)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 26,
        codigoVenta: 'EV-126',
        cliente: 'Juan Pérez',
        direccion: 'Av. Concha y Toro 1420, Puente Alto',
        comuna: 'Puente Alto',
        total: 23990,
        metodoPago: 'repartidor',
        estadoVenta: 'PENDIENTE',
        estadoPago: 'PENDIENTE',
        items: [],
      }),
    })

    render(
      <CarritoProvider>
        <MemoryRouter initialEntries={['/creacion-pedido']}>
          <Routes>
            <Route path="/creacion-pedido" element={<CreacionPedido />} />
            <Route path="/pedido-creado" element={<div>Comprobante</div>} />
          </Routes>
        </MemoryRouter>
      </CarritoProvider>
    )

    fireEvent.change(screen.getByLabelText('Nombre y Apellido'), {
      target: { value: 'Juan Pérez' },
    })
    fireEvent.change(screen.getByLabelText('Teléfono de Contacto'), {
      target: { value: '+56 9 8765 4321' },
    })
    fireEvent.change(screen.getByLabelText('Calle y Número de Entrega'), {
      target: { value: 'Av. Concha y Toro 1420' },
    })
    fireEvent.click(screen.getByText('Pago al Repartidor'))
    fireEvent.click(
      screen.getByRole('button', { name: /Confirmar y Crear Pedido/i })
    )

    expect(
      await screen.findByText('¡Pedido #EV-126 creado con éxito!')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Redirigiendo a tu comprobante...')
    ).toBeInTheDocument()
  })
})
