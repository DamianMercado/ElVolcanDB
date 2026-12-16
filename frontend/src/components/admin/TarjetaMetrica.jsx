import { Link } from 'react-router-dom'

export function TarjetaMetrica({
  titulo,
  valor,
  subtitulo,
  alerta = false,
  to = null,
}) {
  const borde = alerta ? 'border-[#d9534f]' : 'border-[#2358b9]'
  const colorValor = alerta ? 'text-[#d9534f]' : 'text-[#1d3963]'
  const clasesBase = `flex flex-col gap-1 rounded-[10px] border-l-[5px] ${borde} bg-white p-4 shadow-sm`

  const contenido = (
    <>
      <span className="text-[13px] font-medium text-[#5b6776]">{titulo}</span>
      <strong className={`text-2xl font-bold ${colorValor}`}>{valor}</strong>
      {subtitulo && <small className="text-xs text-[#6e7a89]">{subtitulo}</small>}
    </>
  )

  if (to) {
    return (
      <Link
        to={to}
        className={`${clasesBase} no-underline transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2358b9]`}
      >
        {contenido}
      </Link>
    )
  }

  return <div className={clasesBase}>{contenido}</div>
}

export default TarjetaMetrica
