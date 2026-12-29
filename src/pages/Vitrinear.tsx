import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Footer } from '../components/Bits'
import { Cabecera } from '../components/Cabecera'
import { ListaPuestos } from '../components/ListaPuestos'
import ui from '../components/ui.module.css'
import { miPerfil, type Perfil } from '../data/api'
import { useSesion } from '../lib/supabase'
import { ElegirRol } from './Bienvenida'
import s from './Formulario.module.css'

/** Vitrinear: ver los puestos del edificio. Sirve igual para quien compra y para quien tiene puesto. */
export default function Vitrinear() {
  const sesion = useSesion()
  const [perfil, setPerfil] = useState<Perfil | null | undefined>(undefined)
  const cargar = () => miPerfil().then(setPerfil, () => setPerfil(null))
  useEffect(() => {
    if (sesion) cargar()
  }, [sesion])

  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Vitrineando" />
      <main className={`${ui.wrap} ${s.main}`}>
        {sesion === null && (
          <section className={s.tarjeta} style={{ maxWidth: 640, margin: '24px auto 0' }}>
            <h1 className={s.titulo}>Entra para vitrinear</h1>
            <p className={ui.hint} style={{ fontSize: 16, margin: 0 }}>
              Las vitrinas solo las ven los vecinos del edificio. Entras con Google y, la primera vez, con el código de tu edificio.
            </p>
            <Link to="/entrar" className={ui.bigBtn} style={{ alignSelf: 'flex-start' }}>
              Entrar con Google
            </Link>
          </section>
        )}
        {sesion && perfil === null && <ElegirRol userId={sesion.user.id} onListo={cargar} />}
        {sesion && perfil && (
          <ListaPuestos
            titulo={perfil.nombre ? `Hola, ${perfil.nombre}. Estas son las vitrinas del edificio` : 'Las vitrinas del edificio'}
            siVacio="Todavía no hay vitrinas a la vista. Vuelve pronto."
          />
        )}
        {sesion && perfil === undefined && <p className={ui.hint}>Cargando…</p>}
      </main>
      <Footer />
    </div>
  )
}
