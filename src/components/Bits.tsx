import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { EstadoVisible } from '../lib/horario'
import { Icon } from './Icon'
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

export function Footer() {
  return (
    <footer className={ui.footer}>
      Barrio Vertical · hecho por{' '}
      <a href="https://noemimorales.dev" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
        noemimorales.dev
      </a>
      {' · '}
      <Link to="/privacidad" style={{ textDecoration: 'underline' }}>
        Privacidad
      </Link>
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
