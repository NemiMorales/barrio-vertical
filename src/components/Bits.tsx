import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { EstadoVisible } from '../lib/horario'
import { Icon } from './Icon'
import ui from './ui.module.css'

export function StatusChip({ estado }: { estado: EstadoVisible }) {
  return <span className={ui[`chip_${estado.key}`]}>{estado.label}</span>
}

export function TopBar({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <header className={ui.topbar}>
      <Link to="/" className={ui.iconBtn} aria-label="Volver al inicio">
        <Icon name="back" />
      </Link>
      <span className={ui.topbarTitle}>{title}</span>
      {right ?? <span style={{ width: 44 }} aria-hidden="true" />}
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
