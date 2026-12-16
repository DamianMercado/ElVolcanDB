import { useMemo } from 'react'
import { estadoStock, formatearPesos } from '../../utils/formato.js'
import { TarjetaMetrica } from './TarjetaMetrica.jsx'

export function TarjetasResumen({
  productos = [],
  pedidos = [],
  solicitudes = [],
}) {
  const metricas = useMemo(() => {
    const valorInventario = productos.reduce(
      (total, p) => total + Number(p.stock || 0) * Number(p.precio || 0),
      0
    )
    const unidades = productos.reduce(
      (total, p) => total + Number(p.stock || 0),
      0
    )
    const stockBajo = productos.filter((p) => estadoStock(p) !== 'OK').length
    const porEntregar = pedidos.filter((p) => p.estado !== 'Entregado').length
    const sinAsignar = pedidos.filter(
      (p) => p.estado === 'Pendiente' && !p.repartidor
    ).length
    const entregados = pedidos.filter((p) => p.estado === 'Entregado').length
    const enCurso = solicitudes.filter((s) => s.estado === 'Pendiente').length

    return {
      valorInventario,
      unidades,
      stockBajo,
      porEntregar,
      sinAsignar,
      entregados,
      enCurso,
    }
  }, [productos, pedidos, solicitudes])

  return (
    <div className="mb-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <TarjetaMetrica
        titulo="Valor del inventario"
        valor={formatearPesos(metricas.valorInventario)}
        subtitulo={`${metricas.unidades} unidades en bodega`}
        to="/administradora/productos"
      />
      <TarjetaMetrica
        titulo="Productos con stock bajo"
        valor={metricas.stockBajo}
        subtitulo={`de ${productos.length} productos`}
        alerta={metricas.stockBajo > 0}
        to="/administradora/stock"
      />
      <TarjetaMetrica
        titulo="Pedidos por entregar"
        valor={metricas.porEntregar}
        subtitulo={`${metricas.sinAsignar} sin repartidor asignado`}
        alerta={metricas.sinAsignar > 0}
        to="/administradora/pedidos"
      />
      <TarjetaMetrica
        titulo="Pedidos entregados"
        valor={metricas.entregados}
        subtitulo={`${metricas.enCurso} solicitudes de stock en curso`}
        to="/administradora/reposicion"
      />
    </div>
  )
}

export default TarjetasResumen
