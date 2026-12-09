import { useId } from 'react'
import type { IlusKind } from '../data/types'

const INK = '#474E52'
const GOLD = '#F2C45A'
const GOLD2 = '#F5CF6E'
const DOUGH = '#E1AE6E'
const DOUGH_DARK = '#B9824B'
const SAGE = '#93AE95'
const CREAM = '#FBF3E6'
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
          <path d="M27 46 H73 L72 54 H28 Z" fill={CREAM} opacity=".35" />
        </>
      )
    case 'empanada':
      return (
        <>
          <path d="M12 72 A38 38 0 0 1 88 72 Z" fill={DOUGH} />
          <path d="M18 70 A32 32 0 0 1 82 70" stroke={DOUGH_DARK} strokeWidth="4" fill="none" strokeDasharray="1 7" strokeLinecap="round" />
          <ellipse cx="50" cy="76" rx="40" ry="4" fill={c} opacity=".25" />
        </>
      )
    case 'sopaipilla':
      return (
        <>
          <circle cx="50" cy="54" r="32" fill={DOUGH} />
          <circle cx="50" cy="54" r="24" fill="#EDC58C" />
          <circle cx="43" cy="48" r="3" fill={c} />
          <circle cx="56" cy="52" r="3" fill="#7FA36B" />
          <circle cx="48" cy="61" r="3" fill={c} />
        </>
      )
    case 'pan':
      return (
        <>
          <ellipse cx="50" cy="60" rx="34" ry="20" fill="#D9A066" />
          <ellipse cx="50" cy="56" rx="30" ry="15" fill="#E4B57C" />
          <path d="M34 52 l6 -6 M46 52 l6 -6 M58 52 l6 -6" stroke={DOUGH_DARK} strokeWidth="3" strokeLinecap="round" />
          <rect x="20" y="76" width="60" height="6" rx="3" fill={c} opacity=".35" />
        </>
      )
    case 'vela':
      return (
        <>
          <path d="M50 12 C57 20 59 26 50 33 C41 26 43 20 50 12 Z" fill="#F2A541" />
          <rect x="49" y="32" width="2" height="9" fill="#3A2E28" />
          <rect x="27" y="40" width="46" height="48" rx="12" fill="#EFE6DA" />
          <rect x="34" y="56" width="32" height="16" rx="5" fill={c} />
        </>
      )
    case 'bebida':
      return (
        <>
          <rect x="43" y="8" width="14" height="7" rx="2" fill={c} />
          <path d="M44 15 H56 V22 C56 27 65 30 65 40 V84 A6 6 0 0 1 59 90 H41 A6 6 0 0 1 35 84 V40 C35 30 44 27 44 22 Z" fill="#CFE0E6" />
          <rect x="35" y="50" width="30" height="18" fill={c} />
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
          <rect x="25" y="29" width="50" height="30" rx="3" fill="#FFFDF9" />
          <path d="M50 36 C51 41 53 43 58 44 C53 45 51 47 50 52 C49 47 47 45 42 44 C47 43 49 41 50 36 Z" fill={c} />
          <path d="M12 67 H88 L82 77 H18 Z" fill="#D6CAB6" />
        </>
      )
    case 'termo':
      return (
        <>
          <rect x="40" y="78" width="6" height="14" rx="3" fill={INK} />
          <rect x="54" y="78" width="6" height="14" rx="3" fill={INK} />
          <rect x="31" y="10" width="38" height="72" rx="19" fill="#ECE5D8" />
          <rect x="31" y="46" width="38" height="9" fill={c} />
          <circle cx="50" cy="29" r="7" fill={c} />
        </>
      )
    case 'tarot':
      return (
        <g transform="rotate(-8 50 50)">
          <rect x="29" y="13" width="42" height="72" rx="7" fill={c} />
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
          <circle cx="80" cy="22" r="2.5" fill="#BCD0DE" />
          <circle cx="84" cy="30" r="2" fill="#BCD0DE" />
          <rect x="33" y="38" width="36" height="50" rx="10" fill="#CFE0E6" />
          <rect x="40" y="54" width="22" height="16" rx="4" fill={c} opacity=".55" />
        </>
      )
    case 'bolsa':
      return (
        <>
          <circle cx="40" cy="34" r="10" fill="#F2A541" />
          <path d="M56 22 C64 20 68 26 66 34 C58 34 54 30 56 22 Z" fill={SAGE} />
          <path d="M38 38 V32 A12 12 0 0 1 62 32 V38" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M23 38 H77 L72 88 H28 Z" fill={c} />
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
    case 'bici':
      return (
        <>
          <circle cx="28" cy="64" r="16" stroke={INK} strokeWidth="4" fill="none" />
          <circle cx="72" cy="64" r="16" stroke={INK} strokeWidth="4" fill="none" />
          <path d="M28 64 L44 40 H64 L72 64 M44 40 L52 64 H28 M52 64 L64 40" stroke={c} strokeWidth="5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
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
    case 'planta':
      return (
        <>
          <path d="M50 56 C40 40 26 40 20 30 C34 28 46 36 50 52 Z" fill="#7FA36B" />
          <path d="M50 56 C58 36 72 30 82 24 C80 40 66 50 50 58 Z" fill={SAGE} />
          <path d="M50 58 C48 40 52 26 50 14 C58 26 58 44 50 58 Z" fill={c} />
          <path d="M30 58 H70 L64 90 H36 Z" fill="#C98F75" />
          <rect x="27" y="56" width="46" height="9" rx="3" fill="#B4553B" />
        </>
      )
    case 'esmalte':
      return (
        <>
          <rect x="40" y="10" width="20" height="30" rx="5" fill="#2D3128" />
          <rect x="38" y="38" width="24" height="6" rx="2" fill={INK} />
          <path d="M34 44 H66 L70 84 A6 6 0 0 1 64 90 H36 A6 6 0 0 1 30 84 Z" fill={c} />
          <rect x="38" y="52" width="5" height="28" rx="2.5" fill="#fff" opacity=".45" />
        </>
      )
    case 'ovillo':
      return (
        <>
          <circle cx="50" cy="54" r="32" fill={c} />
          <path d="M22 44 C40 52 60 52 80 42 M20 58 C40 66 62 66 82 56 M30 76 C44 80 58 80 72 74 M34 28 C46 40 54 64 50 86" stroke="#fff" strokeOpacity=".45" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M78 72 C88 78 92 86 86 92" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )
    case 'cupcake':
      return (
        <>
          <path d="M28 54 H72 L66 88 H34 Z" fill={DOUGH} />
          <path d="M38 54 L40 88 M50 54 V88 M62 54 L60 88" stroke={DOUGH_DARK} strokeWidth="2" />
          <path d="M26 56 C22 42 34 36 40 38 C40 26 60 26 60 38 C66 36 78 42 74 56 Z" fill={c} />
          <circle cx="50" cy="26" r="6" fill="#B4553B" />
        </>
      )
    case 'jugo':
      return (
        <>
          <path d="M30 30 H70 L64 90 H36 Z" fill="#F7E6BF" />
          <path d="M32 46 H68 L64 90 H36 Z" fill={c} />
          <rect x="56" y="10" width="5" height="40" rx="2.5" fill="#B4553B" transform="rotate(12 58 30)" />
          <circle cx="70" cy="32" r="11" fill={GOLD} />
          <circle cx="70" cy="32" r="7" fill={GOLD2} />
        </>
      )
    case 'tabla':
      return (
        <>
          <rect x="12" y="52" width="72" height="30" rx="10" fill="#C49F72" />
          <rect x="80" y="62" width="14" height="10" rx="5" fill="#C49F72" />
          <circle cx="32" cy="58" r="10" fill={GOLD} />
          <circle cx="56" cy="56" r="8" fill={c} />
          <circle cx="66" cy="60" r="6" fill={c} opacity=".7" />
          <path d="M44 30 C48 20 58 20 60 30 L58 44 H46 Z" fill="#9E4E5E" />
          <rect x="51" y="44" width="2" height="10" fill={INK} />
        </>
      )
    case 'casa':
      return (
        <>
          <path d="M18 48 L50 20 L82 48 V84 H18 Z" fill={c} />
          <rect x="42" y="58" width="16" height="26" rx="8" fill="#fff" opacity=".9" />
        </>
      )
  }
}

interface Props {
  kind: IlusKind
  /** Color principal; por defecto el color de toldo del tema. */
  color?: string
  className?: string
}

export function Ilus({ kind, color = 'var(--toldo)', className }: Props) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" className={className} aria-hidden="true">
      {art(kind, color)}
    </svg>
  )
}

export function Sparkle({ size = 14, color = 'var(--gold)' }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d={STAR} fill={color} />
    </svg>
  )
}

/* ─────────── Marca ─────────── */

export function Logo({ size = 40 }: { size?: number }) {
  const id = 'l' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <defs>
        <pattern id={id} width="8" height="6" patternUnits="userSpaceOnUse">
          <rect width="4" height="6" fill="#B4553B" />
          <rect x="4" width="4" height="6" fill="#C56D55" />
        </pattern>
      </defs>
      <rect x="14" y="6" width="36" height="54" rx="4" fill="#5C6B45" />
      <rect x="26" y="2" width="12" height="6" rx="2" fill="#5C6B45" />
      <rect x="20" y="13" width="9" height="9" rx="1.5" fill={CREAM} />
      <rect x="35" y="13" width="9" height="9" rx="1.5" fill={GOLD} />
      <rect x="20" y="27" width="9" height="9" rx="1.5" fill={CREAM} />
      <rect x="35" y="27" width="9" height="9" rx="1.5" fill={CREAM} />
      <path
        d={`M10 40 H54 V46 ${'a2.75 2.75 0 0 1 -5.5 0 '.repeat(8)}Z`}
        fill={`url(#${id})`}
      />
      <rect x="27" y="50" width="10" height="10" rx="5" fill={CREAM} />
    </svg>
  )
}

/* ─────────── Toldo de lona (fachada) ─────────── */

export function Toldo({ color = 'var(--toldo)', className }: { color?: string; className?: string }) {
  const n = 6
  const tw = 252 / n
  const bw = 288 / n
  const waves = 'a12 4 0 0 1 -24 0 '.repeat(12)
  return (
    <svg viewBox="0 0 300 74" preserveAspectRatio="none" width="100%" height="100%" className={className} aria-hidden="true">
      <rect x="20" y="2" width="260" height="9" rx="4.5" fill={color} />
      <rect x="20" y="2" width="260" height="9" rx="4.5" fill="#000" opacity=".32" />
      <path d="M24 10 H276 L294 52 H6 Z" fill={color} />
      {Array.from({ length: n }, (_, i) =>
        i % 2 ? (
          <path
            key={i}
            d={`M${24 + tw * i} 10 H${24 + tw * (i + 1)} L${6 + bw * (i + 1)} 52 H${6 + bw * i} Z`}
            fill="#fff"
            opacity=".13"
          />
        ) : null,
      )}
      <path d="M24 10 H276 L280 20 H20 Z" fill="#fff" opacity=".1" />
      <path d={`M6 52 H294 V66 ${waves}Z`} fill={color} />
      <path d={`M6 52 H294 V66 ${waves}Z`} fill="#000" opacity=".14" />
      <rect x="6" y="55" width="288" height="2.5" fill={CREAM} opacity=".9" />
    </svg>
  )
}

/** Tira de toldo fina para tarjetas. */
export function Tira({ color = 'var(--toldo)' }: { color?: string }) {
  return (
    <svg viewBox="0 0 400 21" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
      <rect width="400" height="16" fill={color} />
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i}>
          {i % 2 ? <rect x={i * 20} width="20" height="16" fill="#fff" opacity=".14" /> : null}
          <ellipse cx={i * 20 + 10} cy="16" rx="10" ry="4" fill={color} />
        </g>
      ))}
      <rect y="12.5" width="400" height="1.6" fill={CREAM} opacity=".85" />
      <rect width="400" height="3.5" fill="#000" opacity=".22" />
    </svg>
  )
}

/* ─────────── El edificio: un barrio en miniatura ─────────── */

function Awning({ x, y, w, h, id }: { x: number; y: number; w: number; h: number; id: string }) {
  const n = 8
  const r = w / n / 2
  return <path d={`M${x} ${y} H${x + w} V${y + h} ${`a${r} ${r} 0 0 1 ${-2 * r} 0 `.repeat(n)}Z`} fill={`url(#${id})`} />
}

export function Edificio({ className }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const T = `t${uid}`
  const O = `o${uid}`
  const C = `c${uid}`
  const win = '#FFF8EE'
  return (
    <svg viewBox="0 0 360 280" width="100%" height="100%" className={className} role="img" aria-label="Un edificio con pequeños negocios en cada piso">
      <defs>
        {[
          [T, '#B4553B', '#C56D55'],
          [O, '#5C6B45', '#73825C'],
          [C, '#3F607A', '#57788F'],
        ].map(([id, a, b]) => (
          <pattern key={id} id={id} width="18" height="10" patternUnits="userSpaceOnUse">
            <rect width="9" height="10" fill={a} />
            <rect x="9" width="9" height="10" fill={b} />
          </pattern>
        ))}
      </defs>
      <circle cx="318" cy="38" r="15" fill={GOLD} />
      <ellipse cx="60" cy="44" rx="30" ry="10" fill="#FFFDF9" />
      <ellipse cx="84" cy="36" rx="20" ry="10" fill="#FFFDF9" />
      <rect y="262" width="360" height="18" fill="#E2D6C2" />
      {/* izquierda */}
      <rect x="16" y="122" width="96" height="140" rx="6" fill="#E7B59C" />
      <rect x="10" y="114" width="108" height="12" rx="4" fill="#C98F75" />
      <rect x="30" y="138" width="24" height="26" rx="3" fill={win} />
      <rect x="74" y="138" width="24" height="26" rx="3" fill={win} />
      <rect x="30" y="176" width="24" height="26" rx="3" fill={win} />
      <rect x="74" y="176" width="24" height="26" rx="3" fill="#BCD0DE" />
      <Awning x={22} y={214} w={84} h={12} id={T} />
      <rect x="28" y="234" width="44" height="28" rx="3" fill={win} />
      <ellipse cx="40" cy="252" rx="8" ry="5" fill="#D9A066" />
      <ellipse cx="58" cy="252" rx="8" ry="5" fill="#D9A066" />
      <rect x="80" y="234" width="20" height="28" rx="2" fill="#8A5A44" />
      {/* centro */}
      <rect x="118" y="30" width="124" height="232" rx="6" fill="#EFE3CF" />
      <rect x="112" y="20" width="136" height="14" rx="4" fill="#5C6B45" />
      <rect x="168" y="8" width="24" height="14" rx="3" fill="#5C6B45" />
      <Awning x={126} y={52} w={46} h={10} id={O} />
      <rect x="130" y="68" width="38" height="26" rx="3" fill={win} />
      <rect x="143" y="80" width="12" height="12" rx="3" fill="#EFE6DA" />
      <path d="M149 70 C152 74 152 76 149 79 C146 76 146 74 149 70 Z" fill="#F2A541" />
      <rect x="188" y="56" width="38" height="38" rx="3" fill={win} />
      <rect x="198" y="78" width="12" height="10" rx="2" fill="#B4553B" />
      <circle cx="201" cy="74" r="5" fill={SAGE} />
      <circle cx="207" cy="72" r="5" fill="#7F9A80" />
      <rect x="130" y="108" width="38" height="38" rx="3" fill={win} />
      <path d="M130 108 H149 V146 H130 Z" fill="#E7B59C" opacity=".55" />
      <rect x="188" y="108" width="38" height="38" rx="3" fill="#DCE6EE" />
      <rect x="195" y="120" width="24" height="15" rx="2" fill="#3F607A" />
      <rect x="198" y="123" width="18" height="9" rx="1" fill="#FFFDF9" />
      <Awning x={126} y={160} w={46} h={10} id={T} />
      <rect x="130" y="176" width="38" height="26" rx="3" fill={win} />
      <ellipse cx="149" cy="193" rx="12" ry="6" fill="#D9A066" />
      <rect x="188" y="164" width="38" height="38" rx="3" fill={win} />
      <rect x="188" y="164" width="38" height="12" fill="#BCD0DE" opacity=".7" />
      <rect x="122" y="214" width="116" height="14" rx="3" fill="#5C6B45" />
      <circle cx="160" cy="221" r="2.2" fill={GOLD} />
      <circle cx="180" cy="221" r="2.2" fill={GOLD} />
      <circle cx="200" cy="221" r="2.2" fill={GOLD} />
      <Awning x={122} y={228} w={116} h={10} id={T} />
      <rect x="130" y="244" width="50" height="18" rx="2" fill={win} />
      <rect x="196" y="242" width="26" height="20" rx="13" fill="#8A5A44" />
      {/* derecha */}
      <rect x="250" y="96" width="94" height="166" rx="6" fill="#BCD0DE" />
      <rect x="244" y="88" width="106" height="12" rx="4" fill={INK} />
      <rect x="264" y="112" width="24" height="26" rx="3" fill={win} />
      <rect x="306" y="112" width="24" height="26" rx="3" fill={win} />
      <rect x="264" y="152" width="24" height="26" rx="3" fill="#E7B59C" />
      <rect x="306" y="152" width="24" height="26" rx="3" fill={win} />
      <circle cx="320" cy="172" r="6" fill="#7F9A80" />
      <Awning x={256} y={214} w={82} h={12} id={C} />
      <rect x="262" y="234" width="20" height="28" rx="2" fill={INK} />
      <rect x="290" y="234" width="44" height="28" rx="3" fill={win} />
      <rect x="298" y="246" width="8" height="12" rx="2" fill="#B4553B" />
      <rect x="312" y="242" width="14" height="16" rx="2" fill="#5C6B45" />
      <rect x="4" y="244" width="10" height="18" rx="2" fill="#B4553B" />
      <circle cx="9" cy="238" r="9" fill={SAGE} />
      <rect x="346" y="244" width="10" height="18" rx="2" fill="#B4553B" />
      <circle cx="351" cy="238" r="9" fill="#7F9A80" />
    </svg>
  )
}
