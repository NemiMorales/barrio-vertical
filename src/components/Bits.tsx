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

/* Calle de vitrinas para el fondo del footer: [ancho, alto, pared, toldo] */
const CALLE: [number, number, string, string][] = [
  [130, 96, '#efe6d6', '#C85A32'],
  [110, 132, '#e4d7c0', '#5B7A5E'],
  [150, 84, '#f3e9d8', '#2B5B6C'],
  [120, 118, '#efe6d6', '#C46D7E'],
  [140, 100, '#e4d7c0', '#D49A2A'],
  [115, 140, '#f3e9d8', '#7A689C'],
  [135, 90, '#efe6d6', '#5c6b45'],
  [125, 124, '#e4d7c0', '#8C7A6B'],
  [145, 104, '#f3e9d8', '#b4553b'],
]

const ALTO = 210

/** Cielo de día y calle de vitrinas. Se repite dos veces para llenar pantallas anchas sin deformarse. */
function Calle() {
  let x = 0
  const tramos = [...CALLE, ...CALLE.slice().reverse()]
  return (
    <svg className={ui.calle} viewBox={`0 0 2360 ${ALTO}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle cx="1310" cy="46" r="40" fill="#f2c45a" opacity=".18" />
      <circle cx="1310" cy="46" r="28" fill="#f2c45a" opacity=".3" />
      <circle cx="1310" cy="46" r="20" fill="#f2c45a" />
      <g fill="#fffdf9" opacity=".9">
        <rect x="1040" y="40" width="80" height="18" rx="9" />
        <rect x="1060" y="30" width="38" height="20" rx="10" />
        <rect x="1520" y="62" width="64" height="15" rx="7.5" />
        <rect x="1536" y="54" width="30" height="16" rx="8" />
      </g>
      {tramos.map(([w, h, pared, toldo], i) => {
        const x0 = x + 6
        const ancho = w - 12
        x += w
        const y = ALTO - h
        const pisos = Math.floor((h - 52) / 30)
        const suelo = ALTO
        return (
          <g key={i}>
            <rect x={x0} y={y} width={ancho} height={h} rx="4" fill={pared} />
            <rect x={x0 - 3} y={y - 6} width={ancho + 6} height="8" rx="3" fill={toldo} opacity=".85" />
            {Array.from({ length: pisos }, (_, p) =>
              [0, 1, 2].map((c) => (
                <rect
                  key={`${p}-${c}`}
                  x={x0 + 12 + c * ((ancho - 24) / 3)}
                  y={y + 12 + p * 30}
                  width={(ancho - 24) / 3 - 10}
                  height="16"
                  rx="2"
                  fill={(p + c + i) % 4 === 0 ? '#f2c45a' : '#fffdf9'}
                />
              )),
            )}
            <path d={`M${x0 - 4} ${suelo - 44} H${x0 + ancho + 4} L${x0 + ancho - 4} ${suelo - 30} H${x0 + 4} Z`} fill={toldo} />
            {Array.from({ length: 5 }, (_, k) => (
              <path
                key={k}
                d={`M${x0 + 4 + (k * (ancho - 8)) / 5} ${suelo - 30} a${(ancho - 8) / 10} 4 0 0 0 ${(ancho - 8) / 5} 0`}
                fill={toldo}
              />
            ))}
            <rect x={x0 + 10} y={suelo - 24} width={ancho - 20} height="24" rx="2" fill="#fffdf9" opacity=".9" />
            <rect x={x0 + 18} y={suelo - 16} width={ancho * 0.25} height="10" rx="2" fill={toldo} opacity=".35" />
          </g>
        )
      })}
    </svg>
  )
}

export function Footer() {
  const sesion = useSesion()
  return (
    <footer className={ui.footer}>
      <div className={ui.footerInner}>
        <div className={ui.footerTop}>
          <div className={ui.footerMarca}>
            <Link to="/" className={ui.footerLogo} aria-label="Barrio Vertical, inicio">
              <Logo size={40} />
              <span>
                Barrio Vertical<span style={{ color: 'var(--gold)' }}>.</span>
              </span>
            </Link>
            <p>Un lugar para vitrinear sin salir de tu depto. Las vitrinas de tus vecinos, piso por piso.</p>
          </div>
          <div className={ui.footerCols}>
            <div className={ui.footerCol}>
              <h2>Explora</h2>
              <Link to="/vitrinear">Vitrinear</Link>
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
      </div>
      <Calle />
      <div className={ui.vereda}>
        <div className={`${ui.footerInner} ${ui.footerBottom}`}>
          <span>
            © {new Date().getFullYear()} Barrio Vertical · un proyecto de{' '}
            <a href="https://noemimorales.dev" target="_blank" rel="noreferrer" className={ui.firma}>
              Noemí Morales.
            </a>
          </span>
          <span className={ui.mano}>
            hecho en modo caos, con mucho café <Icon name="heart" size={21} strokeWidth={2} />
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
