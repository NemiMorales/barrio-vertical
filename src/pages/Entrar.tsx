import { useState } from 'react'
import { Navigate } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import { Icon } from '../components/Icon'
import ui from '../components/ui.module.css'
import { supabase, supabaseListo, useSesion } from '../lib/supabase'
import s from './Formulario.module.css'

/** Lee el error que devuelve Supabase en el link al volver de Google (por ejemplo, un correo no autorizado). */
export function errorDeLogin(): string {
  const q = new URLSearchParams(window.location.search)
  const h = new URLSearchParams(window.location.hash.slice(1))
  const msg = q.get('error_description') || h.get('error_description')
  if (!msg) return ''
  if (/autorizado/i.test(msg)) return msg
  return 'No pudimos entrar con Google. Si es tu primera vez, revisa que tu correo esté autorizado.'
}

export default function Entrar() {
  const sesion = useSesion()
  const [error, setError] = useState(errorDeLogin)
  const [yendo, setYendo] = useState(false)

  if (sesion) return <Navigate to="/panel" replace />

  async function entrar() {
    setYendo(true)
    setError('')
    // Al volver de Google, quien ya tiene perfil entra a vitrinear (el panel es solo para la primera vez)
    sessionStorage.setItem('bv:recien-entro', '1')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/panel` },
    })
    if (error) {
      setYendo(false)
      setError('No pudimos abrir Google. Prueba de nuevo en un rato.')
    }
  }

  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Entrar" />
      <main className={`${ui.wrap} ${s.main}`}>
        <div className={s.columnas}>
          <section className={s.tarjeta}>
            <h1 className={s.titulo}>Entra a Barrio Vertical</h1>
            <p className={s.bajada} style={{ margin: 0 }}>
              Entras con tu cuenta de Google, sin crear otra clave. Para comprar te pedimos el código de tu edificio; para vender, que tu correo esté
              autorizado.
            </p>
            <button type="button" className={s.google} onClick={entrar} disabled={yendo || !supabaseListo}>
              <Icon name="user" /> {yendo ? 'Abriendo Google…' : 'Continuar con Google'}
            </button>
            {!supabaseListo && <p className={s.error}>Falta conectar la web con Supabase.</p>}
            {error && (
              <p className={s.error} role="alert">
                {error}
              </p>
            )}
            <ul className={ui.hint} style={{ margin: 0, paddingLeft: 20, fontSize: 16, lineHeight: 1.6 }}>
              <li>Solo vemos tu nombre y tu correo de Google.</li>
              <li>Solo pueden entrar los correos que Barrio Vertical autoriza.</li>
              <li>Para comprar no necesitas entrar: basta con abrir la página.</li>
            </ul>
          </section>
          <aside className={s.lateral}>
            <h2 className={s.h2}>¿Todavía no tienes vitrina?</h2>
            <p className={ui.hint} style={{ fontSize: 16, margin: 0 }}>
              Pídela primero. Cuando revisemos que vives en el edificio, autorizamos tu correo y ya puedes entrar.
            </p>
            <a href="/quiero-mi-vitrina" className={ui.bigBtn} style={{ alignSelf: 'flex-start' }}>
              Quiero mi vitrina
            </a>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  )
}
