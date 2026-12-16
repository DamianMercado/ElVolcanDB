import { useMemo } from 'react'

export function Paginacion({
  paginaActual = 1,
  totalPaginas = 1,
  totalElementos = 0,
  tamanoPagina = 5,
  etiquetaElemento = 'registros',
  alCambiarPagina,
}) {
  const paginasVisibles = useMemo(() => {
    const items = []
    if (totalPaginas <= 5) {
      for (let i = 1; i <= totalPaginas; i += 1) items.push(i)
    } else {
      items.push(1)
      if (paginaActual > 3) items.push('izq-ellipsis')
      const desde = Math.max(2, paginaActual - 1)
      const hasta = Math.min(totalPaginas - 1, paginaActual + 1)
      for (let i = desde; i <= hasta; i += 1) items.push(i)
      if (paginaActual < totalPaginas - 2) items.push('der-ellipsis')
      items.push(totalPaginas)
    }
    return items
  }, [paginaActual, totalPaginas])

  const inicio =
    totalElementos === 0 ? 0 : (paginaActual - 1) * tamanoPagina + 1
  const fin = Math.min(paginaActual * tamanoPagina, totalElementos)

  return (
    <nav
      aria-label={`Paginación de ${etiquetaElemento}`}
      className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2f7] pt-4 text-xs text-[#5b6776]"
    >
      <span>
        Mostrando{' '}
        <strong className="text-[#1d3963]">
          {inicio}–{fin}
        </strong>{' '}
        de <strong className="text-[#1d3963]">{totalElementos}</strong>{' '}
        {etiquetaElemento}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={paginaActual <= 1}
          onClick={() => alCambiarPagina(paginaActual - 1)}
          className="cursor-pointer rounded-lg border border-[#c5d1e0] bg-white px-3 py-1.5 font-semibold text-[#1d3963] transition hover:border-[#2358b9] hover:bg-[#eef4fc] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Anterior
        </button>

        {paginasVisibles.map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="px-1.5 text-[#7a8696]">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === paginaActual ? 'page' : undefined}
              onClick={() => alCambiarPagina(item)}
              className={`min-w-[32px] cursor-pointer rounded-lg px-2.5 py-1.5 font-bold transition ${
                item === paginaActual
                  ? 'bg-[#2358b9] text-white shadow-xs'
                  : 'border border-[#c5d1e0] bg-white text-[#1d3963] hover:border-[#2358b9] hover:bg-[#eef4fc]'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={paginaActual >= totalPaginas}
          onClick={() => alCambiarPagina(paginaActual + 1)}
          className="cursor-pointer rounded-lg border border-[#c5d1e0] bg-white px-3 py-1.5 font-semibold text-[#1d3963] transition hover:border-[#2358b9] hover:bg-[#eef4fc] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Siguiente
        </button>
      </div>
    </nav>
  )
}

export default Paginacion
