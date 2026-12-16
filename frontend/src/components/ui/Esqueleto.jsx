export function BloqueEsqueleto({ className = '', variante = 'claro' }) {
  const claseEfecto =
    variante === 'oscuro' ? 'esqueleto-oscuro' : 'esqueleto-gris'

  return (
    <div
      className={`rounded-md ${claseEfecto} ${className}`}
      aria-hidden="true"
    />
  )
}

export function EsqueletoTarjetaProducto({ className = '' }) {
  return (
    <div
      className={`flex h-full w-full flex-col rounded-2xl bg-gradient-to-b from-[#1C4773] via-[#133459] to-[#0B223C] p-4 shadow-[0_14px_30px_-8px_rgba(3,12,24,0.65)] ${className}`}
      aria-hidden="true"
    >
      <BloqueEsqueleto
        variante="oscuro"
        className="mb-3.5 h-44 w-full rounded-xl"
      />
      <BloqueEsqueleto variante="oscuro" className="mb-2 h-4 w-1/3 rounded" />
      <BloqueEsqueleto variante="oscuro" className="mb-1.5 h-5 w-4/5" />
      <BloqueEsqueleto variante="oscuro" className="mt-1.5 h-7 w-2/5" />
      <BloqueEsqueleto variante="oscuro" className="mt-2 mb-4 h-3.5 w-1/2" />
      <BloqueEsqueleto
        variante="oscuro"
        className="mt-auto h-10 w-full rounded-xl"
      />
    </div>
  )
}

export function EsqueletoCatalogoProductos({ cantidad = 12 }) {
  return (
    <div
      role="status"
      aria-label="Cargando catálogo de productos"
      className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: cantidad }).map((_, indice) => (
        <EsqueletoTarjetaProducto key={indice} />
      ))}
    </div>
  )
}

export function EsqueletoTarjetasResumen({ cantidad = 4 }) {
  return (
    <div
      role="status"
      aria-label="Cargando resumen"
      className="mb-5 grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: cantidad }).map((_, indice) => (
        <div
          key={indice}
          className="flex flex-col gap-2 rounded-[10px] border-l-[5px] border-[#2358b9] bg-white p-4 shadow-sm"
        >
          <BloqueEsqueleto className="h-3.5 w-3/5" />
          <BloqueEsqueleto className="h-7 w-2/5" />
          <BloqueEsqueleto className="h-3 w-4/5" />
        </div>
      ))}
    </div>
  )
}

export function EsqueletoTabla({
  filas = 5,
  columnas = 6,
  conMiniatura = false,
}) {
  return (
    <div
      role="status"
      aria-label="Cargando registros de tabla"
      className="w-full overflow-x-auto rounded-[10px] border border-[#e3eaf3] bg-white"
    >
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-[#eef2f7] bg-[#f3f6fa]">
          <tr>
            {Array.from({ length: columnas }).map((_, colIndice) => (
              <th key={colIndice} className="px-4 py-3">
                <BloqueEsqueleto className="h-3.5 w-3/4 min-w-[3.5rem]" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef2f7]">
          {Array.from({ length: filas }).map((_, filaIndice) => (
            <tr key={filaIndice}>
              {Array.from({ length: columnas }).map((__, colIndice) => (
                <td key={colIndice} className="px-4 py-3">
                  {colIndice === 0 && conMiniatura ? (
                    <div className="flex items-center gap-3">
                      <BloqueEsqueleto className="h-11 w-11 shrink-0 rounded-lg" />
                      <div className="flex w-full min-w-[8rem] flex-col gap-1.5">
                        <BloqueEsqueleto className="h-4 w-3/4" />
                        <BloqueEsqueleto className="h-3 w-full" />
                      </div>
                    </div>
                  ) : colIndice === columnas - 1 ? (
                    <div className="flex justify-end gap-2">
                      <BloqueEsqueleto className="h-7 w-16 shrink-0 rounded-md" />
                      <BloqueEsqueleto className="h-7 w-16 shrink-0 rounded-md" />
                    </div>
                  ) : (
                    <BloqueEsqueleto
                      className={`h-4 min-w-[3rem] ${
                        colIndice % 2 === 0 ? 'w-2/3' : 'w-4/5'
                      }`}
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function EsqueletoRepartidores({ cantidad = 3 }) {
  return (
    <div
      role="status"
      aria-label="Cargando repartidores"
      className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: cantidad }).map((_, indice) => (
        <div
          key={indice}
          className="flex flex-col gap-2.5 rounded-lg border border-[#e3eaf3] bg-[#fafbfd] p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <BloqueEsqueleto className="h-4 w-1/2" />
            <BloqueEsqueleto className="h-5 w-1/4 rounded-full" />
          </div>
          <BloqueEsqueleto className="h-3.5 w-2/5" />
          <BloqueEsqueleto className="mt-1 h-3 w-3/4" />
        </div>
      ))}
    </div>
  )
}

export function EsqueletoSolicitudesStock({ cantidad = 3 }) {
  return (
    <div
      role="status"
      aria-label="Cargando solicitudes de stock"
      className="flex w-full flex-col gap-2"
    >
      {Array.from({ length: cantidad }).map((_, indice) => (
        <div
          key={indice}
          className="flex items-center justify-between gap-2.5 rounded-lg border border-[#e3eaf3] bg-[#fafbfd] px-3.5 py-2.5"
        >
          <div className="flex w-2/3 flex-col gap-1.5">
            <BloqueEsqueleto className="h-4 w-4/5" />
            <BloqueEsqueleto className="h-3 w-1/2" />
          </div>
          <BloqueEsqueleto className="h-7 w-24 shrink-0 rounded-md" />
        </div>
      ))}
    </div>
  )
}

export function EsqueletoFormularioProducto() {
  return (
    <div
      role="status"
      aria-label="Cargando formulario del producto"
      className="grid w-full grid-cols-1 gap-6 lg:grid-cols-3"
    >
      <section className="rounded-[10px] border-l-[5px] border-[#2358b9] bg-white p-6 shadow-sm lg:col-span-2">
        <BloqueEsqueleto className="mb-5 h-6 w-2/5" />

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <BloqueEsqueleto className="h-3.5 w-1/2" />
              <BloqueEsqueleto className="h-10 w-full rounded-lg" />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <BloqueEsqueleto className="h-3.5 w-2/5" />
              <BloqueEsqueleto className="h-10 w-full rounded-lg" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <BloqueEsqueleto className="h-3.5 w-1/3" />
            <BloqueEsqueleto className="h-20 w-full rounded-lg" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, indice) => (
              <div key={indice} className="flex flex-col gap-1.5">
                <BloqueEsqueleto className="h-3.5 w-3/5" />
                <BloqueEsqueleto className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <BloqueEsqueleto className="h-3.5 w-1/2" />
              <BloqueEsqueleto className="h-10 w-full rounded-lg" />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <BloqueEsqueleto className="h-3.5 w-2/5" />
              <BloqueEsqueleto className="h-10 w-full rounded-lg" />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#eef2f7] pt-4">
            <BloqueEsqueleto className="h-10 w-36 rounded-lg" />
            <BloqueEsqueleto className="h-10 w-24 rounded-lg" />
          </div>
        </div>
      </section>

      <aside className="flex flex-col gap-4">
        <div className="rounded-[10px] bg-white p-5 shadow-sm">
          <BloqueEsqueleto className="mb-3 h-4 w-3/5" />
          <div className="flex flex-col items-center rounded-xl border border-[#e3eaf3] bg-[#fafbfd] p-5">
            <BloqueEsqueleto className="mb-3 h-36 w-full max-w-[9rem] rounded-lg" />
            <BloqueEsqueleto className="mb-2 h-4 w-1/3 rounded-full" />
            <BloqueEsqueleto className="mb-1.5 h-5 w-3/4" />
            <BloqueEsqueleto className="mt-2 h-6 w-2/5" />
            <BloqueEsqueleto className="mt-2 h-3.5 w-1/2" />
          </div>
        </div>
      </aside>
    </div>
  )
}

export function EsqueletoProceso({
  etiqueta = 'Procesando solicitud...',
  variante = 'oscuro',
  lineas = 2,
}) {
  const contenedorClases =
    variante === 'oscuro'
      ? 'border-white/15 bg-slate-800/80 text-white/85'
      : 'border-slate-300 bg-slate-100 text-slate-700'

  return (
    <div
      role="status"
      aria-label={etiqueta}
      className={`w-full rounded-xl border p-4 ${contenedorClases}`}
    >
      <div className="mb-2.5 flex items-center gap-2.5">
        <BloqueEsqueleto
          variante={variante}
          className="h-4 w-4 shrink-0 rounded-full"
        />
        <span className="text-xs font-semibold">{etiqueta}</span>
      </div>
      <div className="flex flex-col gap-2">
        {Array.from({ length: lineas }).map((_, indice) => (
          <BloqueEsqueleto
            key={indice}
            variante={variante}
            className={`h-3 ${indice % 2 === 0 ? 'w-full' : 'w-2/3'}`}
          />
        ))}
      </div>
    </div>
  )
}

export function EsqueletoSeguimiento() {
  return (
    <div
      role="status"
      aria-label="Cargando seguimiento de pedidos"
      className="mx-auto flex w-full max-w-7xl flex-col gap-6"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2.5">
            <BloqueEsqueleto className="h-4 w-56" />
            <BloqueEsqueleto className="h-8 w-80 max-w-full" />
            <BloqueEsqueleto className="h-4 w-96 max-w-full" />
          </div>
          <BloqueEsqueleto className="h-24 w-64 shrink-0 rounded-2xl" />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <BloqueEsqueleto className="h-9 w-9 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <BloqueEsqueleto className="h-4 w-28" />
                <BloqueEsqueleto className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <BloqueEsqueleto className="mb-4 h-6 w-44" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <BloqueEsqueleto className="h-64 w-full rounded-2xl lg:col-span-2" />
          <BloqueEsqueleto className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

export function EsqueletoRepartidorMovil({ variante = 'claro' }) {
  const esOscuro = variante === 'oscuro'
  const claseTarjeta = esOscuro
    ? 'border-white/10 bg-[#112238]'
    : 'border-slate-200 bg-white'

  return (
    <div
      role="status"
      aria-label="Cargando pedidos de reparto"
      className="flex w-full flex-col gap-3"
    >
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className={`flex flex-col gap-2.5 rounded-2xl border p-4 shadow-sm ${claseTarjeta}`}
        >
          <div className="flex items-center justify-between">
            <BloqueEsqueleto
              variante={variante}
              className="h-5 w-28 rounded-lg"
            />
            <BloqueEsqueleto
              variante={variante}
              className="h-5 w-24 rounded-full"
            />
          </div>
          <BloqueEsqueleto variante={variante} className="h-5 w-4/5" />
          <BloqueEsqueleto
            variante={variante}
            className="h-4 w-3/5 rounded-md"
          />
          <div className="flex items-center justify-between pt-1">
            <BloqueEsqueleto
              variante={variante}
              className="h-5 w-36 rounded-full"
            />
            <BloqueEsqueleto
              variante={variante}
              className="h-8 w-28 rounded-xl"
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default BloqueEsqueleto
