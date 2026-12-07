import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { DemoBanner, Footer, TopBar } from '../components/Bits'
import { Icon } from '../components/Icon'
import { Ilus, Logo } from '../components/Ilus'
import ui from '../components/ui.module.css'
import s from './Entrar.module.css'

type Rol = 'vecino' | 'vendedor'
type Paso = 'rol' | 'datos' | 'codigo' | 'listo'

export default function Entrar() {
  const [params] = useSearchParams()
  const rolInicial = params.get('rol') === 'vendedor' ? 'vendedor' : params.get('rol') === 'vecino' ? 'vecino' : null
  const [rol, setRol] = useState<Rol | null>(rolInicial)
  const [paso, setPaso] = useState<Paso>(rolInicial ? 'datos' : 'rol')
  const [datos, setDatos] = useState({ nombre: '', depto: '', celular: '', invitacion: params.get('codigo') ?? '' })
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState<string | null>(null)

  const celularLimpio = datos.celular.replace(/\D/g, '')
  const celularOk = /^9\d{8}$/.test(celularLimpio) || /^569\d{8}$/.test(celularLimpio)

  function enviarDatos(e: React.FormEvent) {
    e.preventDefault()
    if (!datos.nombre.trim() || !datos.depto.trim()) return setError('Falta tu nombre o tu depto.')
    if (!celularOk) return setError('Revisa tu celular: son 9 dígitos y parte con 9 (ej: 9 1234 5678).')
    if (!datos.invitacion.trim()) return setError('Falta el código del edificio. Viene en el link del grupo de WhatsApp o en el QR del cartel.')
    setError(null)
    setPaso('codigo')
  }

  function verificar(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\d{6}$/.test(codigo)) return setError('El código tiene 6 números.')
    setError(null)
    setPaso('listo')
  }

  return (
    <div className={ui.page} data-theme="plataforma">
      <TopBar />
      <main className={`${ui.wrap} ${s.main}`}>
        <div className={s.brand}>
          <Logo size={48} />
          <span className={s.brandName}>
            Barrio Vertical<span style={{ color: 'var(--accion)' }}>.</span>
          </span>
        </div>

        {paso === 'rol' && (
          <section className={s.card}>
            <h1 className={s.h1}>¿Cómo quieres entrar?</h1>
            <p className={s.lead}>Elige una opción. Puedes cambiarla después.</p>
            <div className={s.roles}>
              <button
                type="button"
                className={s.rol}
                onClick={() => {
                  setRol('vecino')
                  setPaso('datos')
                }}
              >
                <span className={`${ui.tile} ${s.rolArt}`} data-theme="botanica">
                  <Ilus kind="casa" />
                </span>
                <span className={s.rolText}>
                  <strong>Soy vecino/a</strong>
                  <span>Quiero ver qué se vende en el edificio y pedir.</span>
                </span>
                <Icon name="chevron" />
              </button>
              <button
                type="button"
                className={s.rol}
                onClick={() => {
                  setRol('vendedor')
                  setPaso('datos')
                }}
              >
                <span className={`${ui.tile} ${s.rolArt}`} data-theme="horno">
                  <Ilus kind="bolsa" />
                </span>
                <span className={s.rolText}>
                  <strong>Vendo u ofrezco servicios</strong>
                  <span>Quiero mi vitrina para que los vecinos me compren o me agenden.</span>
                </span>
                <Icon name="chevron" />
              </button>
            </div>
          </section>
        )}

        {paso === 'datos' && rol && (
          <section className={s.card}>
            <span className={s.chipRol}>
              {rol === 'vecino' ? 'Soy vecino/a' : 'Vendo u ofrezco servicios'}{' '}
              <button type="button" className={s.cambiar} onClick={() => setPaso('rol')}>
                Cambiar
              </button>
            </span>
            <h1 className={s.h1}>Cuéntanos quién eres</h1>
            <form className={s.form} onSubmit={enviarDatos} noValidate>
              <div className={s.row}>
                <label className={ui.field} style={{ flex: 2 }}>
                  Tu nombre
                  <input className={ui.input} value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} autoComplete="given-name" />
                </label>
                <label className={ui.field} style={{ flex: 1 }}>
                  Depto
                  <input className={ui.input} value={datos.depto} onChange={(e) => setDatos({ ...datos, depto: e.target.value })} inputMode="numeric" />
                </label>
              </div>
              <label className={ui.field}>
                Tu celular
                <span className={s.tel}>
                  <span aria-hidden="true">+56</span>
                  <input
                    value={datos.celular}
                    onChange={(e) => setDatos({ ...datos, celular: e.target.value })}
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="9 1234 5678"
                  />
                </span>
                <span className={ui.hint}>El mismo número que usas en el grupo de WhatsApp del edificio.</span>
              </label>
              <label className={ui.field}>
                Código del edificio
                <input
                  className={ui.input}
                  value={datos.invitacion}
                  onChange={(e) => setDatos({ ...datos, invitacion: e.target.value.toUpperCase() })}
                  placeholder="Ej: DEMO-2026"
                />
                <span className={ui.hint}>Viene en el link del grupo de WhatsApp o en el QR del cartel del ascensor.</span>
              </label>
              {error && (
                <p className={s.error} role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className={ui.bigBtn}>
                Enviarme un código
              </button>
            </form>

            <div className={s.como}>
              <strong>¿Cómo verificamos que vives acá?</strong>
              <ol>
                <li>Te mandamos un código a tu celular, así sabemos que el número es tuyo.</li>
                <li>La administración del Barrio revisa que ese número esté en el grupo de WhatsApp del edificio y que el depto calce.</li>
                <li>Si todo cuadra, te aprueba. Nadie de afuera puede entrar solo con el link.</li>
              </ol>
            </div>
          </section>
        )}

        {paso === 'codigo' && (
          <section className={s.card}>
            <h1 className={s.h1}>Revisa tu celular</h1>
            <p className={s.lead}>
              Te mandamos un código de 6 números al <strong>+56 {celularLimpio.slice(-9).replace(/(\d)(\d{4})(\d{4})/, '$1 $2 $3')}</strong>.
            </p>
            <form className={s.form} onSubmit={verificar} noValidate>
              <label className={ui.field}>
                Código
                <input
                  className={`${ui.input} ${s.codigo}`}
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="······"
                />
              </label>
              {error && (
                <p className={s.error} role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className={ui.bigBtn}>
                Confirmar
              </button>
              <button type="button" className={s.cambiar} onClick={() => setPaso('datos')}>
                Me equivoqué de número
              </button>
            </form>
            <DemoBanner>Demo: cualquier código de 6 números sirve.</DemoBanner>
          </section>
        )}

        {paso === 'listo' && (
          <section className={s.card}>
            <span className={`${ui.tile} ${s.listoArt}`} data-theme="botanica">
              <Ilus kind="planta" />
            </span>
            <h1 className={s.h1}>¡Listo, {datos.nombre.trim().split(' ')[0]}!</h1>
            <p className={s.lead}>
              Tu número quedó confirmado. Ahora la administración revisa que estés en el grupo del edificio y que el depto {datos.depto} calce. Te
              avisamos por WhatsApp cuando te apruebe, normalmente el mismo día.
            </p>
            {rol === 'vendedor' ? (
              <div className={s.btns}>
                <Link to="/panel" className={ui.bigBtn}>
                  Mientras, arma tu vitrina
                </Link>
                <Link to="/como-vender" className={ui.bigBtnOutline}>
                  Ver cómo funciona
                </Link>
              </div>
            ) : (
              <div className={s.btns}>
                <Link to="/" className={ui.bigBtn}>
                  Ver las vitrinas del edificio
                </Link>
              </div>
            )}
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
