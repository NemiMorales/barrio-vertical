import { Link } from 'react-router'
import { useSesion } from '../lib/supabase'
import { Logo } from './Ilus'
import s from './Cabecera.module.css'

/** Cabecera de las páginas de la plataforma: logo, menú y los dos botones principales. */
export function Cabecera({ conMenu = false }: { conMenu?: boolean }) {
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
        <Link to={sesion ? '/panel' : '/entrar'} className={s.entrar}>
          {sesion ? 'Mi espacio' : 'Entrar'}
        </Link>
        <Link to="/quiero-mi-vitrina" className={s.quiero}>
          Quiero mi vitrina
        </Link>
      </div>
    </header>
  )
}
