import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase, useSesion } from '../lib/supabase'
import { Logo } from './Ilus'
import s from './Cabecera.module.css'

/**
 * Cabecera de la plataforma: logo, menú y botones.
 * Con `aqui`, muestra dónde está la persona (ej: "Configurando tu vitrina").
 * Con sesión, el perfil va en un círculo a la derecha con su menú.
 */
export function Cabecera({ conMenu = false, aqui }: { conMenu?: boolean; aqui?: string }) {
  const sesion = useSesion()
  return (
    <header className={s.cabecera}>
      <Link to="/" className={s.marca} aria-label="Barrio Vertical, inicio">
        <Logo size={42} />
        <span className={s.nombre}>
          Barrio Vertical<span className={s.punto}>.</span>
        </span>
      </Link>
      {conMenu && (
        <nav className={s.menu} aria-label="Principal">
          <a href="#que-ofrece">Qué ofrece</a>
          <a href="#como-funciona">Cómo funciona</a>
        </nav>
      )}
      <div className={s.botones}>
        {aqui && (
          <span className={s.aqui} aria-current="page">
            <span className={s.aquiPunto} aria-hidden="true" />
            {aqui}
          </span>
        )}
        {sesion ? (
          <>
            {aqui !== 'Vitrineando' && (
              <Link to="/vitrinear" className={s.entrar}>
                Vitrinear
              </Link>
            )}
            <MenuPerfil />
          </>
        ) : (
          !aqui && (
            <>
              <Link to="/vitrinear" className={s.entrar}>
                Quiero vitrinear
              </Link>
              <Link to="/quiero-mi-vitrina" className={s.quiero}>
                Quiero mi vitrina
              </Link>
            </>
          )
        )}
      </div>
    </header>
  )
}

/** Círculo con la foto de Google (o la inicial) y un menú corto. */
function MenuPerfil() {
  const sesion = useSesion()
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) return
    const cerrar = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setAbierto(false)
    }
    document.addEventListener('mousedown', cerrar)
    document.addEventListener('keydown', cerrar)
    return () => {
      document.removeEventListener('mousedown', cerrar)
      document.removeEventListener('keydown', cerrar)
    }
  }, [abierto])

  if (!sesion) return null
  const meta = sesion.user.user_metadata ?? {}
  const nombre = (meta.full_name as string | undefined) ?? sesion.user.email ?? ''
  const foto = meta.avatar_url as string | undefined
  const inicial = nombre.trim().charAt(0).toUpperCase() || '·'

  return (
    <div className={s.perfil} ref={ref}>
      <button
        type="button"
        className={s.circulo}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Tu perfil"
        onClick={() => setAbierto(!abierto)}
      >
        {foto ? <img src={foto} alt="" referrerPolicy="no-referrer" /> : <span>{inicial}</span>}
      </button>
      {abierto && (
        <div className={s.menuPerfil} role="menu">
          <span className={s.menuNombre}>{nombre}</span>
          <Link role="menuitem" to="/panel" onClick={() => setAbierto(false)}>
            Mi espacio
          </Link>
          <Link role="menuitem" to="/cuenta" onClick={() => setAbierto(false)}>
            Cuenta, plan y pago
          </Link>
          <Link role="menuitem" to="/soporte" onClick={() => setAbierto(false)}>
            Ayuda y soporte
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={async () => {
              setAbierto(false)
              await supabase.auth.signOut()
              navigate('/')
            }}
          >
            Salir
          </button>
        </div>
      )}
    </div>
  )
}
