import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { IniciarSesion as IniciarSesionServicio } from '../service/sesionService.js'
import { guardarSesion, rutaSegunRol } from '../utils/token.js'
import { useSesion } from '../context/Sesion.jsx'
import { Campo } from '../components/ui/Campo.jsx'
import { BannerAlerta } from '../components/ui/BannerAlerta.jsx'
import { EsqueletoProceso } from '../components/ui/Esqueleto.jsx'

export function IniciarSesion() {
  const navigate = useNavigate()
  const location = useLocation()
  const { iniciar } = useSesion()

  const [email, setEmail] = useState(
    () => localStorage.getItem('recordar_email') || ''
  )
  const [password, setPassword] = useState('')
  const [recordar, setRecordar] = useState(() =>
    Boolean(localStorage.getItem('recordar_email'))
  )
  const [alerta, setAlerta] = useState(() =>
    location.state?.mensajeExito
      ? { mensaje: location.state.mensajeExito, tipo: 'exito' }
      : { mensaje: '', tipo: '' }
  )
  const [cargando, setCargando] = useState(false)
  const [sesionIniciada, setSesionIniciada] = useState(null)
  const redireccionRef = useRef(null)

  useEffect(() => {
    return () => {
      if (redireccionRef.current) {
        clearTimeout(redireccionRef.current)
      }
    }
  }, [])

  function mostrarAlerta(mensaje, tipo = 'error') {
    setAlerta({ mensaje, tipo })
  }

  function limpiarAlerta() {
    setAlerta({ mensaje: '', tipo: '' })
  }

  async function verificarInicioSesion(event) {
    event.preventDefault()
    limpiarAlerta()
    setCargando(true)

    try {
      const emailLimpio = email.trim()
      const respuesta = await IniciarSesionServicio({
        correo: emailLimpio,
        clave: password,
      })

      if (recordar) {
        localStorage.setItem('recordar_email', emailLimpio)
      } else {
        localStorage.removeItem('recordar_email')
      }

      const usrFinal = respuesta.usuario
      const nombreBienvenida =
        usrFinal?.nombreUsuario ||
        usrFinal?.nombre ||
        usrFinal?.nombres ||
        'Cliente'
      setSesionIniciada({ nombre: nombreBienvenida })

      redireccionRef.current = setTimeout(() => {
        if (respuesta.token) {
          iniciar(respuesta.token, usrFinal)
        } else if (usrFinal) {
          guardarSesion(usrFinal)
        }
        navigate(rutaSegunRol(usrFinal?.rol || usrFinal?.perfil), {
          replace: true,
        })
      }, 1400)
    } catch (err) {
      mostrarAlerta(
        err?.message || 'Correo o contraseña incorrectos',
        'error'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-gradient-to-b from-[#0A2540] to-[#113a63] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0A2540]/90 p-7 shadow-2xl backdrop-blur-md md:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold text-white md:text-3xl">
            Iniciar Sesión
          </h1>
          <p className="mt-1 text-sm text-white/70">
            Accede a tu cuenta de El Volcán
          </p>
        </div>

        <form
          onSubmit={verificarInicioSesion}
          className="flex flex-col gap-4"
        >
          <BannerAlerta mensaje={alerta.mensaje} tipo={alerta.tipo} />

          <Campo
            id="email"
            name="email"
            type="email"
            etiqueta="Correo Electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            variante="oscuro"
            required
          />

          <Campo
            id="password"
            name="password"
            type="password"
            etiqueta="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            variante="oscuro"
            required
          />

          <div className="flex items-center justify-between text-xs text-white/85">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={recordar}
                onChange={(e) => setRecordar(e.target.checked)}
                className="h-4 w-4 rounded border-white/30 accent-[#00A8E8]"
              />
              <span>Recordarme</span>
            </label>
            <Link
              to="/recuperar-contrasena"
              className="font-semibold text-[#00A8E8] no-underline hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          {cargando && (
            <EsqueletoProceso
              etiqueta="Verificando credenciales de acceso..."
              variante="oscuro"
            />
          )}

          {sesionIniciada && (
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
                  ¡Inicio de sesión exitoso!
                </p>
                <p className="m-0 text-xs text-emerald-200/90">
                  ¡Bienvenido, {sesionIniciada.nombre}! Redirigiendo...
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={cargando || Boolean(sesionIniciada)}
            className={`mt-2 w-full cursor-pointer rounded-xl py-3 text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-75 ${
              sesionIniciada
                ? 'bg-emerald-600'
                : 'bg-[#FF4500] hover:bg-[#e03d00]'
            }`}
          >
            {cargando
              ? 'Ingresando...'
              : sesionIniciada
                ? 'Sesión iniciada'
                : 'Iniciar Sesión'}
          </button>

          <div className="mt-2 border-t border-white/10 pt-4 text-center text-xs text-white/75">
            ¿Aún no tienes cuenta?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#00A8E8] no-underline hover:underline"
            >
              Regístrate aquí
            </Link>
          </div>
        </form>
      </div>
    </main>
  )
}

export const Login = IniciarSesion
export default IniciarSesion
