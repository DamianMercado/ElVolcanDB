import { useMemo, useState } from 'react'
import { Campo } from '../ui/Campo.jsx'
import { InsigniaEstado } from '../ui/InsigniaEstado.jsx'
import { Paginacion } from '../ui/Paginacion.jsx'
import { EsqueletoSolicitudesStock } from '../ui/Esqueleto.jsx'

export function SolicitarStock({
  productos = [],
  solicitudes = [],
  cargandoSolicitudes = false,
  codigo = '',
  alCambiarCodigo,
  alSolicitar,
  alRecibir,
  recibiendoSolicitudId = null,
}) {
  const [cantidad, setCantidad] = useState('')
  const [nota, setNota] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [filtroEstado, setFiltroEstado] = useState('Todos')
  const [paginaActual, setPaginaActual] = useState(1)
  const [tamanoPagina, setTamanoPagina] = useState(5)

  const producto = productos.find((p) => p.codigo === codigo)
  const sugerido = producto
    ? Math.max(producto.minimo * 2 - producto.stock, 0)
    : 0

  const solicitudesFiltradas = useMemo(() => {
    if (filtroEstado === 'Todos') return solicitudes
    return solicitudes.filter((s) => s.estado === filtroEstado)
  }, [solicitudes, filtroEstado])

  const totalElementos = solicitudesFiltradas.length
  const totalPaginas = Math.max(1, Math.ceil(totalElementos / tamanoPagina))
  const paginaSegura = Math.min(paginaActual, totalPaginas)

  const solicitudesPaginadas = useMemo(() => {
    const inicio = (paginaSegura - 1) * tamanoPagina
    return solicitudesFiltradas.slice(inicio, inicio + tamanoPagina)
  }, [solicitudesFiltradas, paginaSegura, tamanoPagina])

  // Mantiene fija la posición de la barra de paginación según la cantidad por página (card 62px + gap 8px)
  const alturaMinimaLista = tamanoPagina * 70 - 8

  async function enviar(evento) {
    evento.preventDefault()

    const numero = Number(cantidad)
    if (!producto) {
      setError('Elige un producto.')
      return
    }
    if (!Number.isInteger(numero) || numero <= 0) {
      setError('La cantidad debe ser un número entero mayor que 0.')
      return
    }

    setError('')
    setEnviando(true)
    try {
      await alSolicitar(codigo, numero, nota.trim())
      setCantidad('')
      setNota('')
      setPaginaActual(1)
    } catch (err) {
      setError(err?.message || 'No pudimos enviar la solicitud de stock.')
    } finally {
      setEnviando(false)
    }
  }

  const nombreDe = (cod) =>
    productos.find((p) => p.codigo === cod)?.nombre ?? cod

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <form className="flex flex-col gap-3.5" onSubmit={enviar}>
        <Campo
          id="solicitud-producto"
          name="codigo"
          as="select"
          etiqueta="Producto"
          value={codigo}
          onChange={(e) => alCambiarCodigo(e.target.value)}
        >
          <option value="">Selecciona un producto…</option>
          {productos.map((p) => (
            <option key={p.id ?? p.codigo} value={p.codigo}>
              {p.codigo} · {p.nombre}
            </option>
          ))}
        </Campo>

        {producto && (
          <p className="-mt-1.5 text-xs text-[#5b6776]">
            Stock actual: <strong>{producto.stock}</strong> · Mínimo:{' '}
            {producto.minimo}
            {sugerido > 0 && (
              <>
                {' '}
                · Sugerido:{' '}
                <button
                  type="button"
                  className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#2358b9] underline"
                  onClick={() => setCantidad(String(sugerido))}
                >
                  {sugerido} unidades
                </button>
              </>
            )}
          </p>
        )}

        <Campo
          id="solicitud-cantidad"
          name="cantidad"
          type="number"
          min="1"
          etiqueta="Cantidad"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          placeholder="Ej: 50"
        />

        <Campo
          id="solicitud-nota"
          name="nota"
          type="text"
          etiqueta="Observación (opcional)"
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          placeholder="Ej: entrega urgente"
        />

        {error && (
          <p className="m-0 text-xs font-medium text-[#b9382c]">{error}</p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="cursor-pointer self-start rounded-md bg-[#2358b9] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1b4592] disabled:opacity-60"
        >
          {enviando ? 'Enviando...' : 'Enviar solicitud'}
        </button>
      </form>

      <div>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-base font-bold text-[#1d3963]">
            Solicitudes realizadas
          </h3>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filtrar solicitudes por estado"
              value={filtroEstado}
              onChange={(e) => {
                setFiltroEstado(e.target.value)
                setPaginaActual(1)
              }}
              className="rounded-lg border border-[#c5d1e0] bg-white px-2.5 py-1 text-xs font-semibold text-[#1d3963] focus:border-[#2358b9] focus:outline-none"
            >
              <option value="Todos">Todas</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Recibida">Recibidas</option>
            </select>

            <select
              aria-label="Solicitudes por página"
              value={tamanoPagina}
              onChange={(e) => {
                setTamanoPagina(Number(e.target.value))
                setPaginaActual(1)
              }}
              className="rounded-lg border border-[#c5d1e0] bg-white px-2.5 py-1 text-xs font-semibold text-[#1d3963] focus:border-[#2358b9] focus:outline-none"
            >
              <option value={5}>5 por página</option>
              <option value={10}>10 por página</option>
              <option value={20}>20 por página</option>
            </select>
          </div>
        </div>

        {cargandoSolicitudes ? (
          <EsqueletoSolicitudesStock cantidad={3} />
        ) : (
          <>
            <div
              className="flex flex-col gap-2"
              style={
                solicitudes.length > 0
                  ? { minHeight: `${alturaMinimaLista}px` }
                  : undefined
              }
            >
              {solicitudesPaginadas.length === 0 ? (
                <p className="py-5 text-center text-sm text-[#7a8696]">
                  {solicitudes.length === 0
                    ? 'Aún no hay solicitudes.'
                    : 'No hay solicitudes con ese estado.'}
                </p>
              ) : (
                solicitudesPaginadas.map((s) => {
                  const recibiendo =
                    String(recibiendoSolicitudId) === String(s.id)
                  return (
                    <div
                      className="flex min-h-[62px] items-center justify-between gap-2.5 rounded-lg border border-[#e3eaf3] bg-[#fafbfd] px-3.5 py-2.5"
                      key={s.id}
                    >
                      <div className="flex flex-col gap-0.5">
                        <strong className="text-sm font-semibold text-slate-800">
                          {s.cantidad} × {nombreDe(s.codigo)}
                        </strong>
                        <small className="text-xs text-[#6e7a89]">
                          {s.fecha}
                          {s.nota && ` · ${s.nota}`}
                        </small>
                      </div>
                      {s.estado === 'Pendiente' ? (
                        <button
                          type="button"
                          disabled={recibiendo}
                          className="cursor-pointer rounded-md border border-[#2358b9] bg-white px-3 py-1.5 text-xs font-semibold text-[#2358b9] transition hover:bg-[#eef4fc] disabled:opacity-60"
                          onClick={() => void alRecibir(s.id)}
                        >
                          {recibiendo ? 'Confirmando...' : 'Marcar recibida'}
                        </button>
                      ) : (
                        <InsigniaEstado estado="Recibida" />
                      )}
                    </div>
                  )
                })
              )}
            </div>

            {solicitudes.length > 0 && (
              <Paginacion
                paginaActual={paginaSegura}
                totalPaginas={totalPaginas}
                totalElementos={totalElementos}
                tamanoPagina={tamanoPagina}
                etiquetaElemento="solicitudes"
                alCambiarPagina={setPaginaActual}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default SolicitarStock
