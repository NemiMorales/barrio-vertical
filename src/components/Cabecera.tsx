import { Link } from 'react-router'
import { useSesion } from '../lib/supabase'
import { Logo } from './Ilus'
import s from './Cabecera.module.css'

/**
 * Cabecera de la plataforma: logo, menú y botones.
 * Con `aqui`, en vez de los botones de invitación muestra dónde está la persona (ej: "Configurando tu vitrina").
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
      {aqui ? (
        <div className={s.botones}>
          <span className={s.aqui} aria-current="page">
            <span className={s.aquiPunto} aria-hidden="true" />
            {aqui}
          </span>
          {sesion &&
            (aqui === 'Vitrineando' ? (
              <Link to="/panel" className={s.entrar}>
                Mi espacio
              </Link>
            ) : (
              <Link to="/vitrinear" className={s.entrar}>
                Vitrinear
              </Link>
            ))}
        </div>
      ) : (
        <div className={s.botones}>
          {sesion ? (
            <>
              <Link to="/vitrinear" className={s.entrar}>
                Vitrinear
              </Link>
              <Link to="/panel" className={s.quiero}>
                Mi espacio
              </Link>
            </>
          ) : (
            <>
              <Link to="/vitrinear" className={s.entrar}>
                Quiero vitrinear
              </Link>
              <Link to="/quiero-mi-vitrina" className={s.quiero}>
                Quiero mi vitrina
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
