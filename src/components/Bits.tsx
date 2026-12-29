import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { EstadoVisible } from '../lib/horario'
import { Icon } from './Icon'
import { Logo } from './Ilus'
import { useSesion } from '../lib/supabase'
import ui from './ui.module.css'

export function Disponibilidad({ estado }: { estado: EstadoVisible }) {
  return <span className={ui[`disp_${estado.key}`]}>{estado.label}</span>
}

export function TopBar({ right }: { right?: ReactNode }) {
  return (
    <header className={`${ui.wrap} ${ui.topbar}`}>
      <Link to="/" className={ui.softBtn}>
        <Icon name="back" /> Volver
      </Link>
      {right}
    </header>
  )
}

/* Estrellas fijas del cielo del footer (posición en %, tamaño en px, retraso del titileo en s). */
const ESTRELLAS: [number, number, number, number][] = [
  [6, 18, 2, 0], [14, 62, 1.5, 1.2], [22, 30, 2.5, 2.4], [31, 78, 1.5, 0.6], [38, 12, 2, 3.1],
  [47, 52, 1.5, 1.8], [55, 24, 2.5, 0.3], [63, 70, 2, 2.7], [71, 40, 1.5, 1.1], [79, 14, 2, 3.6],
  [86, 58, 2.5, 0.9], [93, 32, 1.5, 2.1], [97, 80, 2, 1.5], [3, 86, 1.5, 3.3], [50, 90, 2, 0.5],
]

export function Footer() {
  const sesion = useSesion()
  return (
    <footer className={ui.footer}>
      <div className={ui.cielo} aria-hidden="true">
        {ESTRELLAS.map(([x, y, t, d], i) => (
          <span key={i} className={ui.estrella} style={{ left: `${x}%`, top: `${y}%`, width: t, height: t, animationDelay: `${d}s` }} />
        ))}
      </div>
      <div className={ui.footerInner}>
        <div className={ui.footerTop}>
          <div className={ui.footerMarca}>
            <Link to="/" className={ui.footerLogo} aria-label="Barrio Vertical, inicio">
              <Logo size={40} />
              <span>
                Barrio Vertical<span style={{ color: 'var(--gold)' }}>.</span>
              </span>
            </Link>
            <p>Los puestos de tus vecinos, piso por piso. Pides por WhatsApp y nadie ve tu depto.</p>
          </div>
          <div className={ui.footerCols}>
            <div className={ui.footerCol}>
              <h2>Explora</h2>
              <Link to="/">Puestos del edificio</Link>
              <Link to="/#como-funciona">Cómo funciona</Link>
              <Link to="/quiero-mi-vitrina">Quiero mi vitrina</Link>
            </div>
            <div className={ui.footerCol}>
              <h2>Tu cuenta</h2>
              {sesion ? <Link to="/panel">Mi espacio</Link> : <Link to="/entrar">Entrar</Link>}
              {sesion && <Link to="/cuenta">Mi cuenta</Link>}
              <Link to="/privacidad">Privacidad</Link>
            </div>
          </div>
        </div>
        <div className={ui.footerBottom}>
          <span>
            © {new Date().getFullYear()} Barrio Vertical · un proyecto de{' '}
            <a href="https://noemimorales.dev" target="_blank" rel="noreferrer" className={ui.firma}>
              Noemí Morales.
            </a>
          </span>
          <span className={ui.mano}>
            hecho en modo caos, con mucho café <Icon name="heart" size={17} strokeWidth={2.2} />
          </span>
        </div>
      </div>
    </footer>
  )
}

export function DemoBanner({ children }: { children: ReactNode }) {
  return (
    <p className={ui.demoBanner} role="note">
      {children}
    </p>
  )
}
