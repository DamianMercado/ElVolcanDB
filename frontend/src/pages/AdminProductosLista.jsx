import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ListarProductos,
  EliminarProducto,
} from '../service/productoService.js'
import { CATEGORIAS_PRODUCTO } from '../utils/formularioProducto.js'
import { estadoStock, formatearPesos } from '../utils/formato.js'
import { useAdminOpcional } from '../context/AdminContext.jsx'
import { CabeceraAdminNav } from '../components/admin/CabeceraAdminNav.jsx'
import { AdminProductoTabla } from '../components/admin/AdminProductoTabla.jsx'
import { TarjetaMetrica } from '../components/admin/TarjetaMetrica.jsx'
import { BannerAlerta } from '../components/ui/BannerAlerta.jsx'
import { Paginacion } from '../components/ui/Paginacion.jsx'
import {
  EsqueletoTarjetasResumen,
  EsqueletoTabla,
} from '../components/ui/Esqueleto.jsx'

function coincideBusqueda(producto, termino) {
  return (
    String(producto.nombre || '').toLowerCase().includes(termino) ||
    String(producto.codigo || '').toLowerCase().includes(termino) ||
    String(producto.descripcion || '').toLowerCase().includes(termino)
  )
}

export function AdminProductosLista() {
  const location = useLocation()
  const adminCtx = useAdminOpcional()
  const usaContexto = Boolean(adminCtx)

  const [productosLocal, setProductosLocal] = useState([])
  const [cargandoLocal, setCargandoLocal] = useState(!usaContexto)
  const [error, setError] = useState(null)
  const [avisoExito, setAvisoExito] = useState(
    () => location.state?.mensajeExito || ''
  )
  const [busqueda, setBusqueda] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('todos')
  const [paginaActual, setPaginaActual] = useState(1)
  const [tamanoPagina, setTamanoPagina] = useState(5)
  const [confirmandoId, setConfirmandoId] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  useEffect(() => {
    if (usaContexto) return undefined

    let montado = true
    ListarProductos()
      .then((datos) => {
        if (montado && Array.isArray(datos)) {
          setProductosLocal(datos)
        }
      })
      .catch((err) => {
        if (montado) {
          setError(
            err?.message ||
              'En este momento no pudimos cargar los productos del catálogo. Por favor, intenta nuevamente en unos minutos.'
          )
        }
      })
      .finally(() => {
        if (montado) setCargandoLocal(false)
      })
    return () => {
      montado = false
    }
  }, [usaContexto])

  const productos = usaContexto ? adminCtx.productos : productosLocal
  const cargando = usaContexto ? adminCtx.cargandoProductos : cargandoLocal

  const confirmarEliminacion = async (id) => {
    setEliminando(true)
    setError(null)
    try {
      await EliminarProducto(id)
      if (usaContexto) {
        adminCtx.quitarProductoLocal(id)
      } else {
        setProductosLocal((prev) =>
          prev.filter((p) => String(p.id ?? p.codigo) !== String(id))
        )
      }
      setConfirmandoId(null)
      setAvisoExito('Producto eliminado correctamente del catálogo.')
    } catch (err) {
      setError(err?.message || 'No se pudo eliminar el producto.')
    } finally {
      setEliminando(false)
    }
  }

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return productos.filter((p) => {
      const coincideCategoria =
        categoriaFiltro === 'todos' ||
        String(p.categoria || '').toLowerCase() ===
          categoriaFiltro.toLowerCase()
      if (!termino) return coincideCategoria
      return coincideBusqueda(p, termino) && coincideCategoria
    })
  }, [productos, busqueda, categoriaFiltro])

  const totalElementos = productosFiltrados.length
  const totalPaginas = Math.max(1, Math.ceil(totalElementos / tamanoPagina))
  const paginaSegura = Math.min(paginaActual, totalPaginas)

  const productosPaginados = useMemo(() => {
    const inicio = (paginaSegura - 1) * tamanoPagina
    return productosFiltrados.slice(inicio, inicio + tamanoPagina)
  }, [productosFiltrados, paginaSegura, tamanoPagina])

  const { totalProductos, totalUnidades, valorTotal, conStockBajo } = useMemo(
    () => ({
      totalProductos: productos.length,
      totalUnidades: productos.reduce((acc, p) => acc + (p.stock || 0), 0),
      valorTotal: productos.reduce(
        (acc, p) => acc + (p.precio || 0) * (p.stock || 0),
        0
      ),
      conStockBajo: productos.filter((p) => estadoStock(p) !== 'OK').length,
    }),
    [productos]
  )

  const contenido = (
    <>
      <CabeceraAdminNav
        etiqueta="Catálogo"
        titulo="Gestión de Productos del Catálogo"
        subtitulo="Administra precios, stock, categorías e imágenes de cilindros y accesorios"
        accionesDerecha={
          <Link
            to="/administradora/productos/nuevo"
            className="rounded-lg bg-[#FF4500] px-4 py-2 text-sm font-bold text-white no-underline shadow-sm transition hover:bg-[#e03d00]"
          >
            + Nuevo Producto
          </Link>
        }
      />

      {cargando && productos.length === 0 ? (
        <EsqueletoTarjetasResumen cantidad={4} />
      ) : (
        <div className="mb-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <TarjetaMetrica
            titulo="Productos activos"
            valor={totalProductos}
            subtitulo="en catálogo de tienda"
          />
          <TarjetaMetrica
            titulo="Unidades totales"
            valor={totalUnidades}
            subtitulo="disponibles en inventario"
          />
          <TarjetaMetrica
            titulo="Valorización total"
            valor={formatearPesos(valorTotal)}
            subtitulo="precio × stock actual"
          />
          <TarjetaMetrica
            titulo="Alertas de reposición"
            valor={conStockBajo}
            subtitulo="bajo el stock mínimo"
            alerta={conStockBajo > 0}
            to={conStockBajo > 0 ? '/administradora/stock' : null}
          />
        </div>
      )}

      <BannerAlerta
        mensaje={avisoExito}
        tipo="exito"
        variante="claro"
        className="mb-4"
      />
      <BannerAlerta
        mensaje={error}
        tipo="error"
        variante="claro"
        className="mb-4"
      />

      <section className="rounded-[10px] bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <input
              type="search"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value)
                setPaginaActual(1)
              }}
              placeholder="Buscar por código, nombre o descripción..."
              className="w-full max-w-sm rounded-lg border border-[#c5d1e0] bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#2358b9] focus:outline-none"
            />
            <select
              value={categoriaFiltro}
              onChange={(e) => {
                setCategoriaFiltro(e.target.value)
                setPaginaActual(1)
              }}
              aria-label="Filtrar por categoría"
              className="rounded-lg border border-[#c5d1e0] bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#2358b9] focus:outline-none"
            >
              <option value="todos">Todas las categorías</option>
              {CATEGORIAS_PRODUCTO.map((cat) => (
                <option key={cat.valor} value={cat.valor}>
                  {cat.etiqueta}
                </option>
              ))}
            </select>
          </div>
          <select
            aria-label="Productos por página"
            value={tamanoPagina}
            onChange={(e) => {
              setTamanoPagina(Number(e.target.value))
              setPaginaActual(1)
            }}
            className="rounded-lg border border-[#c5d1e0] bg-white px-2.5 py-2 text-xs font-semibold text-[#1d3963] focus:border-[#2358b9] focus:outline-none"
          >
            <option value={5}>5 por página</option>
            <option value={10}>10 por página</option>
            <option value={20}>20 por página</option>
          </select>
        </div>

        {cargando && productos.length === 0 ? (
          <EsqueletoTabla filas={6} columnas={6} conMiniatura />
        ) : (
          <>
            <AdminProductoTabla
              productos={productosPaginados}
              confirmandoId={confirmandoId}
              alSolicitarEliminar={setConfirmandoId}
              alCancelarEliminar={() => setConfirmandoId(null)}
              alConfirmarEliminar={confirmarEliminacion}
              eliminando={eliminando}
              tamanoPagina={tamanoPagina}
            />
            {productos.length > 0 && (
              <Paginacion
                paginaActual={paginaSegura}
                totalPaginas={totalPaginas}
                totalElementos={totalElementos}
                tamanoPagina={tamanoPagina}
                etiquetaElemento="productos"
                alCambiarPagina={setPaginaActual}
              />
            )}
          </>
        )}
      </section>
    </>
  )

  if (usaContexto) return contenido

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#f4f7fb] px-4 py-7 text-[#1f2d3d] md:px-6">
      <div className="mx-auto max-w-[1150px]">{contenido}</div>
    </div>
  )
}

export default AdminProductosLista
