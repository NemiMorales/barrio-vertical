import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import { Colores } from '../components/Colores'
import ui from '../components/ui.module.css'
import { actualizarPerfil, listVitrinasPublicas, miPerfil, type Perfil } from '../data/api'
import { estiloInfo } from '../data/estilos'
import type { Estilo, Negocio } from '../data/types'
import { supabase, useSesion } from '../lib/supabase'
import { ElegirRol, Gustos } from './Bienvenida'
import s from './Formulario.module.css'

export default function MiPerfil() {
  const sesion = useSesion()
  const [perfil, setPerfil] = useState<Perfil | null | undefined>(undefined)
  const [puestos, setPuestos] = useState<Negocio[]>([])
  const [error, setError] = useState('')

  const cargar = () =>
    miPerfil().then(setPerfil, () => {
      setPerfil(null)
      setError('No pudimos cargar tu perfil. Prueba recargando la página.')
    })

  useEffect(() => {
    if (sesion) cargar()
  }, [sesion])
  // Las vitrinas solo se ven con perfil: se cargan apenas existe, sin tener que volver a entrar
  useEffect(() => {
    if (perfil?.id) listVitrinasPublicas().then(setPuestos, () => setPuestos([]))
  }, [perfil?.id])

  if (sesion === null) return <Navigate to="/entrar" replace />
  if (sesion === undefined || perfil === undefined) return <Marco><p className={ui.hint}>Cargando…</p></Marco>
  if (perfil === null)
    return (
      <Marco>
        {error && <p className={s.error}>{error}</p>}
        <ElegirRol userId={sesion.user.id} onListo={cargar} />
      </Marco>
    )
  if (perfil.rol === 'vendedor') return <Navigate to="/panel" replace />

  const paraTi = puestos.filter((p) => perfil.gustos.includes(p.categoriaId))
  return (
    <Marco>
      <div className={s.portadaPerfil} style={{ background: estiloInfo(perfil.color).primario }}>
        <span style={{ opacity: 0.85 }}>{perfil.torre ? `Torre ${perfil.torre}` : 'Vecino/a del edificio'}</span>
        <h1 className={s.titulo} style={{ margin: 0 }}>
          Hola{perfil.nombre ? `, ${perfil.nombre}` : ''}
        </h1>
      </div>
      <div className={s.columnas}>
        <EditarPerfil perfil={perfil} onGuardado={setPerfil} />
        <aside className={s.lateral}>
          <h2 className={s.h2}>Vitrinas para ti</h2>
          {paraTi.length === 0 ? (
            <p className={ui.hint} style={{ margin: 0, fontSize: 16 }}>
              {perfil.gustos.length ? 'Todavía no hay vitrinas de lo que te gusta. Te los mostramos apenas aparezcan.' : 'Marca lo que te gusta y te mostramos esas vitrinas primero.'}
            </p>
          ) : (
            <ul className={s.lista}>
              {paraTi.map((p) => (
                <li key={p.id}>
                  <Link to={`/${p.slug}`} className={s.link}>
                    {p.nombre}
                  </Link>
                  {p.bajada && <span className={ui.hint}> · {p.bajada}</span>}
                </li>
              ))}
            </ul>
          )}
          <Link to="/" className={ui.bigBtnOutline}>
            Ver todas las vitrinas
          </Link>
          <Link to="/cuenta" className={s.link}>
            Mi cuenta y mis datos
          </Link>
          <button type="button" className={s.textoBtn} style={{ alignSelf: 'flex-start' }} onClick={() => supabase.auth.signOut()}>
            Salir
          </button>
        </aside>
      </div>
    </Marco>
  )
}

function EditarPerfil({ perfil, onGuardado }: { perfil: Perfil; onGuardado: (p: Perfil) => void }) {
  const [gustos, setGustos] = useState(perfil.gustos)
  const [color, setColor] = useState<Estilo>(perfil.color)
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null)
  const [ocupado, setOcupado] = useState(false)

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const t = (k: string) => String(f.get(k) ?? '').trim() || null
    setOcupado(true)
    setAviso(null)
    try {
      onGuardado(await actualizarPerfil(perfil.id, { nombre: t('nombre'), torre: t('torre'), gustos, color }))
      setAviso({ ok: true, texto: 'Guardado.' })
    } catch {
      setAviso({ ok: false, texto: 'No pudimos guardar. Prueba de nuevo.' })
    } finally {
      setOcupado(false)
    }
  }

  return (
    <form className={s.tarjeta} onSubmit={guardar}>
      <h2 className={s.h2}>Tu perfil</h2>
      <div className={s.fila}>
        <label className={ui.field}>
          Tu nombre
          <input className={ui.input} name="nombre" defaultValue={perfil.nombre ?? ''} maxLength={60} />
        </label>
        <label className={ui.field}>
          Torre
          <input className={ui.input} name="torre" defaultValue={perfil.torre ?? ''} maxLength={20} />
        </label>
      </div>
      <Gustos valor={gustos} onCambio={setGustos} />
      <div className={ui.field}>
        Color de tu perfil
        <Colores valor={color} onCambio={setColor} />
      </div>
      <span className={ui.hint}>Tu perfil no se publica. Tu nombre solo va en los mensajes de WhatsApp que tú envías.</span>
      {aviso && (
        <p className={aviso.ok ? s.ok : s.error} role="status">
          {aviso.texto}
        </p>
      )}
      <button type="submit" className={ui.bigBtn} disabled={ocupado} style={{ alignSelf: 'flex-start' }}>
        {ocupado ? 'Guardando…' : 'Guardar'}
      </button>
    </form>
  )
}

function Marco({ children }: { children: ReactNode }) {
  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Tu perfil" />
      <main className={`${ui.wrap} ${s.main}`}>{children}</main>
      <Footer />
    </div>
  )
}
