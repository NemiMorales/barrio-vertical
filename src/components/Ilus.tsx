import type { IlusKind } from '../data/types'

const INK = '#3A2E28'
const GOLD = '#F2C45A'
const GOLD2 = '#F5CF6E'
const GLASS = '#CFE3E2'
const DOUGH = '#E7B776'
const DOUGH_DARK = '#C98F4E'
const LEAF = '#7FA36B'
const STAR = 'M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z'

function art(kind: IlusKind, c: string) {
  switch (kind) {
    case 'papas':
      return (
        <>
          <rect x="33" y="18" width="7" height="36" rx="3.5" fill={GOLD} transform="rotate(-10 36 36)" />
          <rect x="42" y="13" width="7" height="40" rx="3.5" fill={GOLD2} />
          <rect x="51" y="15" width="7" height="38" rx="3.5" fill={GOLD} transform="rotate(6 54 34)" />
          <rect x="59" y="20" width="7" height="34" rx="3.5" fill={GOLD2} transform="rotate(12 62 37)" />
          <path d="M27 46 H73 L66 88 H34 Z" fill={c} />
          <circle cx="50" cy="66" r="7" fill="#fff" opacity=".85" />
        </>
      )
    case 'bebida':
      return (
        <>
          <rect x="43" y="8" width="14" height="7" rx="2" fill={c} />
          <path d="M44 15 H56 V22 C56 27 65 30 65 40 V84 A6 6 0 0 1 59 90 H41 A6 6 0 0 1 35 84 V40 C35 30 44 27 44 22 Z" fill={GLASS} />
          <rect x="35" y="50" width="30" height="18" fill={c} />
          <rect x="40" y="34" width="4" height="12" rx="2" fill="#fff" opacity=".7" />
        </>
      )
    case 'vela':
      return (
        <>
          <path d="M50 12 C57 20 59 26 50 33 C41 26 43 20 50 12 Z" fill="#F2A541" />
          <rect x="49" y="32" width="2" height="9" fill={INK} />
          <rect x="27" y="40" width="46" height="48" rx="12" fill="#EFE6DA" />
          <rect x="34" y="56" width="32" height="16" rx="5" fill={c} />
        </>
      )
    case 'pila':
      return (
        <>
          <rect x="42" y="14" width="16" height="9" rx="3" fill={INK} />
          <rect x="30" y="21" width="40" height="66" rx="10" fill={c} />
          <path d="M55 36 L41 56 H51 L45 74 L61 51 H51 Z" fill="#fff" />
        </>
      )
    case 'cargador':
      return (
        <>
          <rect x="39" y="22" width="6" height="16" rx="3" fill={INK} />
          <rect x="55" y="22" width="6" height="16" rx="3" fill={INK} />
          <rect x="30" y="36" width="40" height="36" rx="10" fill="#EAE4DB" />
          <path d="M50 72 C50 88 70 84 78 92" stroke={c} strokeWidth="6" fill="none" strokeLinecap="round" />
        </>
      )
    case 'notebook':
      return (
        <>
          <rect x="20" y="24" width="60" height="40" rx="6" fill={c} />
          <rect x="25" y="29" width="50" height="30" rx="3" fill="#fff" opacity=".92" />
          <path d="M50 36 C51 41 53 43 58 44 C53 45 51 47 50 52 C49 47 47 45 42 44 C47 43 49 41 50 36 Z" fill={c} />
          <path d="M12 67 H88 L82 77 H18 Z" fill="#D6CEC3" />
        </>
      )
    case 'termo':
      return (
        <>
          <rect x="40" y="78" width="6" height="14" rx="3" fill={INK} />
          <rect x="54" y="78" width="6" height="14" rx="3" fill={INK} />
          <rect x="31" y="10" width="38" height="72" rx="19" fill="#ECE8E1" />
          <rect x="31" y="46" width="38" height="9" fill={c} />
          <circle cx="50" cy="29" r="7" fill={c} />
        </>
      )
    case 'tarot':
      return (
        <g transform="rotate(-8 50 50)">
          <rect x="29" y="13" width="42" height="72" rx="7" fill={c} />
          <rect x="34" y="18" width="32" height="62" rx="4" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" />
          <circle cx="50" cy="42" r="11" fill={GOLD} />
          <circle cx="55" cy="38" r="10" fill={c} />
          <path d="M50 58 C51 62 52 63 56 64 C52 65 51 66 50 70 C49 66 48 65 44 64 C48 63 49 62 50 58 Z" fill={GOLD} />
        </g>
      )
    case 'limpieza':
      return (
        <>
          <rect x="40" y="22" width="22" height="16" rx="4" fill={c} />
          <rect x="60" y="25" width="13" height="6" rx="3" fill={c} />
          <circle cx="80" cy="22" r="2.5" fill="#9CC9CF" />
          <circle cx="84" cy="30" r="2" fill="#9CC9CF" />
          <rect x="33" y="38" width="36" height="50" rx="10" fill={GLASS} />
          <rect x="40" y="54" width="22" height="16" rx="4" fill={c} opacity=".55" />
        </>
      )
    case 'bolsa':
      return (
        <>
          <circle cx="40" cy="34" r="10" fill="#F2A541" />
          <path d="M56 22 C64 20 68 26 66 34 C58 34 54 30 56 22 Z" fill={LEAF} />
          <path d="M38 38 V32 A12 12 0 0 1 62 32 V38" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M23 38 H77 L72 88 H28 Z" fill={c} />
        </>
      )
    case 'empanada':
      return (
        <>
          <path d="M14 70 A36 36 0 0 1 86 70 Z" fill={DOUGH} />
          <path d="M20 68 A30 30 0 0 1 80 68" stroke={DOUGH_DARK} strokeWidth="4" fill="none" strokeDasharray="1 7" strokeLinecap="round" />
          <circle cx="44" cy="54" r="2.5" fill={DOUGH_DARK} />
          <circle cx="56" cy="50" r="2.5" fill={DOUGH_DARK} />
        </>
      )
    case 'sopaipilla':
      return (
        <>
          <circle cx="50" cy="54" r="32" fill={DOUGH} />
          <circle cx="50" cy="54" r="24" fill="#EDC58C" />
          <circle cx="43" cy="48" r="3" fill={c} />
          <circle cx="56" cy="52" r="3" fill={LEAF} />
          <circle cx="48" cy="61" r="3" fill={c} />
          <circle cx="58" cy="62" r="2.5" fill={LEAF} />
        </>
      )
    case 'bici':
      return (
        <>
          <circle cx="28" cy="64" r="16" stroke={INK} strokeWidth="4" fill="none" />
          <circle cx="72" cy="64" r="16" stroke={INK} strokeWidth="4" fill="none" />
          <path d="M28 64 L44 40 H64 L72 64 M44 40 L52 64 H28 M52 64 L64 40" stroke={c} strokeWidth="5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <rect x="38" y="32" width="14" height="5" rx="2.5" fill={INK} />
        </>
      )
    case 'regalo':
      return (
        <>
          <ellipse cx="40" cy="30" rx="10" ry="7" fill={GOLD} />
          <ellipse cx="60" cy="30" rx="10" ry="7" fill={GOLD} />
          <rect x="22" y="36" width="56" height="14" rx="4" fill={c} />
          <rect x="27" y="48" width="46" height="38" rx="4" fill={c} opacity=".8" />
          <rect x="46" y="36" width="8" height="50" fill={GOLD} />
        </>
      )
    case 'casa':
      return (
        <>
          <path d="M18 48 L50 20 L82 48 V84 H18 Z" fill={c} />
          <rect x="42" y="58" width="16" height="26" rx="8" fill="#fff" opacity=".9" />
          <path d="M70 26 C71 31 72 32 77 33 C72 34 71 35 70 40 C69 35 68 34 63 33 C68 32 69 31 70 26 Z" fill={GOLD} />
        </>
      )
    case 'helado':
      return (
        <>
          <rect x="47" y="66" width="6" height="22" rx="3" fill={DOUGH} />
          <rect x="34" y="16" width="32" height="54" rx="16" fill={c} />
          <rect x="40" y="25" width="5" height="30" rx="2.5" fill="#fff" opacity=".45" />
        </>
      )
  }
}

interface Props {
  kind: IlusKind
  /** Color principal; por defecto el primario del tema. */
  color?: string
  size?: number | string
  className?: string
}

export function Ilus({ kind, color = 'var(--primary)', size = '100%', className }: Props) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      {art(kind, color)}
    </svg>
  )
}

export function Sparkle({ size = 22, color = 'var(--primary)', className }: { size?: number; color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d={STAR} fill={color} />
    </svg>
  )
}
