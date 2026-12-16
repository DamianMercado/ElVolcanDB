import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFormulario } from '../hooks/useFormulario.js'
import { RecuperarClaveServicio } from '../service/sesionService.js'
import { Campo } from '../components/ui/Campo.jsx'
import { BannerAlerta } from '../components/ui/BannerAlerta.jsx'
import { EsqueletoProceso } from '../components/ui/Esqueleto.jsx'

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LONGITUD_MINIMA_CLAVE = 6

const VALORES_INICIALES = {
  email: '',
  nuevaPassword: '',
  confirmarPassword: '',
}

export function RecuperarContrasena() {
  const navigate = useNavigate()
  const { valores, cambiar, reiniciar } = useFormulario(VALORES_INICIALES)
  const [alerta, setAlerta] = useState({ mensaje: '', tipo: '' })
  const [procesando, setProcesando] = useState(false)
  const [claveRestablecida, setClaveRestablecida] = useState(false)
  const redireccionRef = useRef(null)

  useEffect(() => {
    return () => {
      if (redireccionRef.current) {
        clearTimeout(redireccionRef.current)
      }
    }
  }, [])

  const enviarFormulario = async (e) => {
    e.preventDefault()
    setAlerta({ mensaje: '', tipo: '' })

    const emailTrim = valores.email.trim()
    if (!PATRON_CORREO.test(emailTrim)) {
      setAlerta({
        mensaje: 'Por favor, ingresa un correo electrónico válido.',
        tipo: 'error',
      })
      return
    }

    if (valores.nuevaPassword.length < LONGITUD_MINIMA_CLAVE) {
      setAlerta({
        mensaje: `La nueva contraseña debe tener al menos ${LONGITUD_MINIMA_CLAVE} caracteres.`,
        tipo: 'error',
      })
      return
    }

    if (valores.nuevaPassword !== valores.confirmarPassword) {
      setAlerta({
        mensaje: 'Las contraseñas ingresadas no coinciden.',
        tipo: 'error',
      })
      return
    }

    setProcesando(true)
    try {
      await RecuperarClaveServicio({
        email: emailTrim,
        nuevaPassword: valores.nuevaPassword,
      })

      setClaveRestablecida(true)
      reiniciar(VALORES_INICIALES)

      redireccionRef.current = setTimeout(() => {
        navigate('/login', {
          state: {
            mensajeExito:
              '¡Contraseña restablecida con éxito! Ya puedes iniciar sesión.',
          },
        })
      }, 1500)
    } catch (err) {
      setAlerta({
        mensaje:
          err?.message ||
          'No se encontró una cuenta asociada a ese correo electrónico.',
        tipo: 'error',
      })
    } finally {
      setProcesando(false)
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-gradient-to-b from-[#0A2540] to-[#113a63] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0A2540]/90 p-7 shadow-2xl backdrop-blur-md md:p-8">
        <div className="mb-6 text-center">
          <span className="mb-2 inline-block rounded-full border border-[#00A8E8]/40 bg-[#00A8E8]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#00A8E8]">
            Seguridad de Cuenta
          </span>
          <h1 className="text-2xl font-extrabold text-white md:text-3xl">
            Recuperar Contraseña
          </h1>
          <p className="mt-1 text-sm text-white/70">
            Ingresa tu correo registrado y define una nueva contraseña de acceso
          </p>
        </div>

        <form onSubmit={enviarFormulario} className="flex flex-col gap-4">
          <BannerAlerta mensaje={alerta.mensaje} tipo={alerta.tipo} />

          <Campo
            id="recuperar-email"
            name="email"
            type="email"
            etiqueta="Correo Electrónico Registrado"
            value={valores.email}
            onChange={cambiar}
            placeholder="tu@correo.com"
            variante="oscuro"
            required
          />

          <Campo
            id="recuperar-nueva-clave"
            name="nuevaPassword"
            type="password"
            etiqueta="Nueva Contraseña"
            value={valores.nuevaPassword}
            onChange={cambiar}
            placeholder="Mínimo 6 caracteres"
            variante="oscuro"
            required
          />

          <Campo
            id="recuperar-confirmar-clave"
            name="confirmarPassword"
            type="password"
            etiqueta="Confirmar Nueva Contraseña"
            value={valores.confirmarPassword}
            onChange={cambiar}
            placeholder="Repite tu nueva contraseña"
            variante="oscuro"
            required
          />

          {procesando && (
            <EsqueletoProceso
              etiqueta="Actualizando contraseña de acceso..."
              variante="oscuro"
            />
          )}

          {claveRestablecida && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-4 py-3 text-emerald-100"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm"
                aria-hidden="true"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="m-0 text-sm font-bold text-white">
                  ¡Contraseña restablecida con éxito!
                </p>
                <p className="m-0 text-xs text-emerald-200/90">
                  Redirigiendo al inicio de sesión...
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={procesando || claveRestablecida}
            className={`mt-2 w-full cursor-pointer rounded-xl py-3 text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-75 ${
              claveRestablecida
                ? 'bg-emerald-600'
                : 'bg-[#FF4500] hover:bg-[#e03d00]'
            }`}
          >
            {procesando
              ? 'Actualizando contraseña...'
              : claveRestablecida
                ? 'Contraseña restablecida'
                : 'Restablecer Contraseña'}
          </button>

          <div className="mt-2 border-t border-white/10 pt-4 text-center text-xs text-white/75">
            ¿Recordaste tu contraseña?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#00A8E8] no-underline hover:underline"
            >
              Volver a Iniciar Sesión
            </Link>
          </div>
        </form>
      </div>
    </main>
  )
}

export default RecuperarContrasena
