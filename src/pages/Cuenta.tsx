import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import { TuPlan } from '../components/TuPlan'
import ui from '../components/ui.module.css'
import {
  borrarMiVitrina,
  eliminarMiCuenta,
  miVitrina,
  misPublicaciones,
  type PublicacionFila,
  type VitrinaFila,
} from '../data/api'
import { supabase, useSesion } from '../lib/supabase'
import s from './Formulario.module.css'

const fecha = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

export default function Cuenta() {
  const sesion = useSesion()
  const navigate = useNavigate()
  const [vitrina, setVitrina] = useState<VitrinaFila | null | undefined>(undefined)
  const [publicaciones, setPublicaciones] = useState<PublicacionFila[]>([])
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    if (!sesion) return
    miVitrina()
      .then(async (v) => {
        setVitrina(v)
        if (v) setPublicaciones(await misPublicaciones(v.id))
      })
      .catch(() => setError('No pudimos cargar tus datos. Prueba recargando la página.'))
  }, [sesion])

  if (sesion === undefined) return <Marco><p className={ui.hint}>Cargando…</p></Marco>
  if (sesion === null)
    return (
      <Marco>
        <section className={s.tarjeta} style={{ maxWidth: 640, margin: '24px auto 0' }}>
          <h1 className={s.titulo}>Entra para ver tu cuenta</h1>
          <p className={s.bajada} style={{ margin: 0 }}>
            Si no tienes cuenta y quieres ver o borrar los datos de una solicitud, usa el formulario de la{' '}
            <Link to="/privacidad#tus-datos" className={s.link}>política de privacidad</Link>.
          </p>
          <Link to="/entrar" className={ui.bigBtn} style={{ alignSelf: 'flex-start' }}>
            Entrar con Google
          </Link>
        </section>
      </Marco>
    )

  const user = sesion.user
  const nombre = (user.user_metadata?.full_name as string | undefined) ?? '—'

  function descargar() {
    const datos = {
      descargado_el: new Date().toISOString(),
      cuenta: { nombre, correo: user.email, creada_el: user.created_at, ultimo_ingreso: user.last_sign_in_at },
      vitrina,
      publicaciones,
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'mis-datos-barrio-vertical.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function borrarVitrina() {
    if (!vitrina) return
    if (!window.confirm('Se borran tu vitrina, tus publicaciones y tus fotos. Tu cuenta sigue activa. ¿Seguimos?')) return
    setOcupado(true)
    setError('')
    try {
      await borrarMiVitrina(vitrina.id, user.id)
      setVitrina(null)
      setPublicaciones([])
      setAviso('Tu vitrina y sus fotos quedaron borradas.')
    } catch {
      setError('No pudimos borrar tu vitrina. Prueba de nuevo en un rato.')
    } finally {
      setOcupado(false)
    }
  }

  async function borrarCuenta() {
    if (!window.confirm('Se borra tu cuenta con todo lo que tiene: vitrina, publicaciones y fotos. No se puede deshacer. ¿Seguimos?')) return
    setOcupado(true)
    setError('')
    try {
      await eliminarMiCuenta(user.id)
      navigate('/?cuenta=eliminada', { replace: true })
    } catch {
      setError('No pudimos borrar tu cuenta. Prueba de nuevo en un rato.')
      setOcupado(false)
    }
  }

  return (
    <Marco>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <h1 className={s.titulo} style={{ marginRight: 'auto' }}>
          Mi cuenta
        </h1>
        <Link to="/panel" className={s.link}>Volver al panel</Link>
        <button type="button" className={s.quitar} style={{ borderColor: 'var(--primary)', color: 'var(--primary-dark)' }} onClick={() => supabase.auth.signOut()}>
          Salir
        </button>
      </div>
      {error && <p className={s.error} role="alert">{error}</p>}
      {aviso && <p className={s.ok} role="status">{aviso}</p>}

      {vitrina && (
        <div style={{ marginTop: 16 }}>
          <TuPlan vitrinaId={vitrina.id} />
        </div>
      )}

      <div className={s.columnas} style={{ marginTop: 16 }}>
        <section className={s.tarjeta}>
          <h2 className={s.h2}>Tus datos</h2>
          <dl className={s.datos}>
            <dt>Nombre (de Google)</dt>
            <dd>{nombre}</dd>
            <dt>Correo</dt>
            <dd>{user.email}</dd>
            <dt>Cuenta creada</dt>
            <dd>{fecha(user.created_at)}</dd>
            <dt>Vitrina</dt>
            <dd>
              {vitrina === undefined
                ? 'Cargando…'
                : vitrina
                  ? `${vitrina.nombre} · ${vitrina.aprobada ? 'publicada' : 'pausada por la administración'}`
                  : 'Sin vitrina'}
            </dd>
            <dt>Publicaciones</dt>
            <dd>{publicaciones.length}</dd>
          </dl>
          <p className={ui.hint} style={{ margin: 0, fontSize: 15 }}>
            Para corregir tu vitrina o tus publicaciones, edítalas en tu <Link to="/panel" className={s.link}>panel</Link>.
          </p>
          <button type="button" className={ui.bigBtnOutline} onClick={descargar} disabled={vitrina === undefined} style={{ alignSelf: 'flex-start' }}>
            Descargar mis datos
          </button>
        </section>

        <aside className={s.lateral}>
          <h2 className={s.h2}>Borrar</h2>
          <p className={ui.hint} style={{ margin: 0, fontSize: 16 }}>
            Puedes borrar solo tu vitrina y seguir con tu cuenta, o borrar tu cuenta completa. Las dos cosas son definitivas.
          </p>
          <button type="button" className={s.quitar} onClick={borrarVitrina} disabled={ocupado || !vitrina}>
            Borrar mi vitrina
          </button>
          <button type="button" className={s.quitar} onClick={borrarCuenta} disabled={ocupado}>
            Eliminar mi cuenta
          </button>
        </aside>
      </div>
    </Marco>
  )
}

function Marco({ children }: { children: ReactNode }) {
  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Mi cuenta" />
      <main className={`${ui.wrap} ${s.main}`}>{children}</main>
      <Footer />
    </div>
  )
}
