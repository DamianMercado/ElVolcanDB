/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { estadoStock } from '../utils/formato.js'
import {
  ListarSolicitudesStock,
  CrearSolicitudStock,
  ConfirmarRecepcionStock,
  ListarRepartidores,
} from '../service/inventarioService.js'
import { ListarProductos } from '../service/productoService.js'
import {
  ListarPedidosServicio,
  asignarRepartidorPedido,
} from '../service/pedidoService.js'

const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const [productos, setProductos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [repartidores, setRepartidores] = useState([])

  const [cargandoProductos, setCargandoProductos] = useState(true)
  const [cargandoPedidos, setCargandoPedidos] = useState(true)
  const [cargandoSolicitudes, setCargandoSolicitudes] = useState(true)
  const [cargandoRepartidores, setCargandoRepartidores] = useState(true)

  const [actualizando, setActualizando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [codigoSolicitud, setCodigoSolicitud] = useState('')
  const [asignandoPedidoId, setAsignandoPedidoId] = useState(null)
  const [recibiendoSolicitudId, setRecibiendoSolicitudId] = useState(null)

  const montadoRef = useRef(true)

  const ejecutarCarga = useCallback(() => {
    const errores = []

    const pProductos = ListarProductos()
      .then((lista) => {
        if (montadoRef.current && Array.isArray(lista)) {
          setProductos(lista)
        }
      })
      .catch((err) => {
        errores.push(err?.message || 'No pudimos cargar los productos.')
      })
      .finally(() => {
        if (montadoRef.current) setCargandoProductos(false)
      })

    const pPedidos = ListarPedidosServicio()
      .then((lista) => {
        if (montadoRef.current && Array.isArray(lista)) {
          setPedidos(lista)
        }
      })
      .catch((err) => {
        errores.push(err?.message || 'No pudimos cargar los pedidos.')
      })
      .finally(() => {
        if (montadoRef.current) setCargandoPedidos(false)
      })

    const pSolicitudes = ListarSolicitudesStock()
      .then((lista) => {
        if (montadoRef.current && Array.isArray(lista)) {
          setSolicitudes(lista)
        }
      })
      .catch((err) => {
        errores.push(
          err?.message || 'No pudimos cargar las solicitudes de stock.'
        )
      })
      .finally(() => {
        if (montadoRef.current) setCargandoSolicitudes(false)
      })

    const pRepartidores = ListarRepartidores()
      .then((lista) => {
        if (montadoRef.current && Array.isArray(lista)) {
          setRepartidores(lista)
        }
      })
      .catch((err) => {
        errores.push(err?.message || 'No pudimos cargar los repartidores.')
      })
      .finally(() => {
        if (montadoRef.current) setCargandoRepartidores(false)
      })

    return Promise.allSettled([
      pProductos,
      pPedidos,
      pSolicitudes,
      pRepartidores,
    ]).finally(() => {
      if (!montadoRef.current) return
      setActualizando(false)
      if (errores.length > 0) {
        setError(errores[0])
      } else {
        setError('')
      }
    })
  }, [])

  useEffect(() => {
    montadoRef.current = true
    void ejecutarCarga()
    return () => {
      montadoRef.current = false
    }
  }, [ejecutarCarga])

  const recargarDatos = useCallback(() => {
    setActualizando(true)
    setError('')
    setAviso('')
    return ejecutarCarga()
  }, [ejecutarCarga])

  const recargarProductos = useCallback(async () => {
    try {
      const lista = await ListarProductos()
      if (montadoRef.current && Array.isArray(lista)) {
        setProductos(lista)
      }
    } catch {
      // Mantiene el listado actual si la recarga silenciosa falla
    }
  }, [])

  const quitarProductoLocal = useCallback((id) => {
    setProductos((prev) =>
      prev.filter((p) => String(p.id ?? p.codigo) !== String(id))
    )
  }, [])

  const solicitarStock = useCallback(async (codigo, cantidad, nota) => {
    setError('')
    setAviso('')
    try {
      const creada = await CrearSolicitudStock({ codigo, cantidad, nota })
      if (montadoRef.current) {
        setSolicitudes((anteriores) => [creada, ...anteriores])
        setCodigoSolicitud('')
        setAviso(`Solicitud de ${cantidad} unidades enviada para ${codigo}.`)
      }
      return creada
    } catch (err) {
      const msg =
        err?.message || 'No pudimos enviar la solicitud de stock.'
      if (montadoRef.current) setError(msg)
      throw err
    }
  }, [])

  const recibirSolicitud = useCallback(
    async (id) => {
      const solicitud = solicitudes.find((s) => s.id === id)
      if (!solicitud) return

      setRecibiendoSolicitudId(id)
      setError('')
      setAviso('')
      try {
        await ConfirmarRecepcionStock(id)
        if (!montadoRef.current) return
        setSolicitudes((anteriores) =>
          anteriores.map((s) =>
            s.id === id ? { ...s, estado: 'Recibida' } : s
          )
        )
        setProductos((anteriores) =>
          anteriores.map((p) =>
            p.codigo === solicitud.codigo
              ? { ...p, stock: Number(p.stock || 0) + Number(solicitud.cantidad || 0) }
              : p
          )
        )
        setAviso(
          `Recepción confirmada: +${solicitud.cantidad} unidades agregadas a ${solicitud.codigo}.`
        )
      } catch (err) {
        if (montadoRef.current) {
          setError(
            err?.message || 'No pudimos confirmar la recepción de stock.'
          )
        }
      } finally {
        if (montadoRef.current) setRecibiendoSolicitudId(null)
      }
    },
    [solicitudes]
  )

  const asignarRepartidor = useCallback(
    async (idPedido, nombreRepartidor) => {
      if (!nombreRepartidor) return
      const previo = pedidos.find((p) => String(p.id) === String(idPedido))
      const yaTeniaRepartidor = Boolean(previo?.repartidor)

      setAsignandoPedidoId(idPedido)
      setError('')
      setAviso('')
      try {
        const pedidoActualizado = await asignarRepartidorPedido(
          idPedido,
          nombreRepartidor
        )
        if (!montadoRef.current) return
        setPedidos((anteriores) =>
          anteriores.map((p) =>
            String(p.id) === String(idPedido) ? pedidoActualizado : p
          )
        )
        setAviso(
          yaTeniaRepartidor
            ? `Repartidor actualizado a ${nombreRepartidor} en el pedido #${idPedido}.`
            : `Repartidor ${nombreRepartidor} asignado al pedido #${idPedido}.`
        )
      } catch (err) {
        if (montadoRef.current) {
          setError(
            err?.message ||
              'No pudimos asignar el repartidor al pedido seleccionado.'
          )
        }
      } finally {
        if (montadoRef.current) setAsignandoPedidoId(null)
      }
    },
    [pedidos]
  )

  const limpiarMensajes = useCallback(() => {
    setError('')
    setAviso('')
  }, [])

  const resumen = useMemo(() => {
    const valorInventario = productos.reduce(
      (total, p) => total + Number(p.stock || 0) * Number(p.precio || 0),
      0
    )
    const unidades = productos.reduce(
      (total, p) => total + Number(p.stock || 0),
      0
    )
    const productosStockBajo = productos.filter(
      (p) => estadoStock(p) !== 'OK'
    )
    const porEntregar = pedidos.filter((p) => p.estado !== 'Entregado').length
    const pedidosSinAsignar = pedidos.filter(
      (p) => p.estado === 'Pendiente' && !p.repartidor
    )
    const entregados = pedidos.filter((p) => p.estado === 'Entregado').length
    const solicitudesEnCurso = solicitudes.filter(
      (s) => s.estado === 'Pendiente'
    )

    return {
      valorInventario,
      unidades,
      stockBajo: productosStockBajo.length,
      productosStockBajo,
      porEntregar,
      sinAsignar: pedidosSinAsignar.length,
      pedidosSinAsignar,
      entregados,
      enCurso: solicitudesEnCurso.length,
    }
  }, [productos, pedidos, solicitudes])

  const value = useMemo(
    () => ({
      productos,
      pedidos,
      solicitudes,
      repartidores,
      cargandoProductos,
      cargandoPedidos,
      cargandoSolicitudes,
      cargandoRepartidores,
      actualizando,
      error,
      aviso,
      codigoSolicitud,
      asignandoPedidoId,
      recibiendoSolicitudId,
      resumen,
      setCodigoSolicitud,
      recargarDatos,
      recargarProductos,
      quitarProductoLocal,
      solicitarStock,
      recibirSolicitud,
      asignarRepartidor,
      limpiarMensajes,
    }),
    [
      productos,
      pedidos,
      solicitudes,
      repartidores,
      cargandoProductos,
      cargandoPedidos,
      cargandoSolicitudes,
      cargandoRepartidores,
      actualizando,
      error,
      aviso,
      codigoSolicitud,
      asignandoPedidoId,
      recibiendoSolicitudId,
      resumen,
      recargarDatos,
      recargarProductos,
      quitarProductoLocal,
      solicitarStock,
      recibirSolicitud,
      asignarRepartidor,
      limpiarMensajes,
    ]
  )

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) {
    throw new Error('useAdmin debe utilizarse dentro de un AdminProvider')
  }
  return ctx
}

export function useAdminOpcional() {
  return useContext(AdminContext)
}

export function ConAdminProvider({ children }) {
  const existente = useContext(AdminContext)
  if (existente) return children
  return <AdminProvider>{children}</AdminProvider>
}
