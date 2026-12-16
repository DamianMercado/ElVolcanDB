import { fechaDeHoy } from '../../utils/formato.js'

export function CabeceraAdminNav({
  titulo = 'Panel de administración',
  subtitulo = `Resumen del día · ${fechaDeHoy()}`,
  etiqueta = 'Administración',
  accionesDerecha = null,
}) {
  return (
    <header className="mb-6 flex flex-col gap-3 border-b border-[#dde5ef] pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#e8eef8] px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-[#2358b9]">
            {etiqueta}
          </span>
        </div>
        <h2 className="m-0 text-2xl font-bold text-[#1d3963]">{titulo}</h2>
        {subtitulo && (
          <p className="mt-1 mb-0 text-sm text-[#5b6776]">{subtitulo}</p>
        )}
      </div>

      {accionesDerecha && (
        <div className="flex flex-wrap items-center gap-2.5">
          {accionesDerecha}
        </div>
      )}
    </header>
  )
}

export default CabeceraAdminNav
