import { useState } from 'react'
import type { Negocio, Vecino } from '../data/types'
import s from './Fachada.module.css'
import { Icon, type IconName } from './Icon'
import { Toldo } from './Ilus'

const REDES: { key: keyof Negocio['redes']; icon: IconName; label: (v: string) => string; url: (v: string) => string }[] = [
  { key: 'instagram', icon: 'instagram', label: (v) => `@${v}`, url: (v) => `https://instagram.com/${v}` },
  { key: 'tiktok', icon: 'tiktok', label: (v) => `TikTok @${v}`, url: (v) => `https://tiktok.com/@${v}` },
  { key: 'facebook', icon: 'facebook', label: () => 'Facebook', url: (v) => `https://facebook.com/${v}` },
  { key: 'web', icon: 'web', label: () => 'Sitio web', url: (v) => v },
]

const deptoTexto = (d: string) => (/^\d/.test(d) ? `Depto ${d}` : d)

/** La vitrina como fachada de almacén: toldo, letrero con el nombre y mesón con la info. */
/** Con `afuera`, no se muestra el depto: desde afuera nunca se ve dónde vive el vecino. */
export function Fachada({ negocio, vecino, afuera = false }: { negocio: Negocio; vecino?: Vecino; afuera?: boolean }) {
  const [copiado, setCopiado] = useState(false)
  const host = window.location.host
  const redes = REDES.filter((r) => negocio.redes[r.key])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(`https://${host}/${negocio.slug}`)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    } catch {
      /* sin permiso de portapapeles */
    }
  }

  return (
    <section className={s.fachada}>
      <div className={s.toldo}>
        <Toldo />
      </div>
      <div className={s.letrero}>
        <span className={s.logo} aria-hidden="true">
          {negocio.iniciales}
        </span>
        <div className={s.nombres}>
          <h1 className={s.nombre}>{negocio.nombre}</h1>
          {vecino && !afuera && <span className={s.depto}>{deptoTexto(vecino.depto)} · vecino/a verificado/a</span>}
        </div>
      </div>
      <div className={s.meson}>
        <span className={s.canto} aria-hidden="true" />
        <div className={s.mesonBody}>
          <p className={s.eslogan}>{negocio.eslogan}</p>
          <p className={s.bajada}>{negocio.bajada}</p>
          <div className={s.chips}>
            {negocio.datos.map((d) => (
              <span key={d} className={s.chip}>
                {d}
              </span>
            ))}
            {redes.map((r) => (
              <a key={r.key} className={s.chip} href={r.url(negocio.redes[r.key]!)} target="_blank" rel="noreferrer">
                <Icon name={r.icon} size={15} /> {r.label(negocio.redes[r.key]!)}
              </a>
            ))}
          </div>
          <div className={s.link}>
            <span className={s.linkText}>
              {host}/<strong>{negocio.slug}</strong>
            </span>
            <button type="button" className={s.copy} onClick={copiar}>
              <Icon name={copiado ? 'check' : 'copy'} size={16} /> {copiado ? 'Copiado' : 'Copiar link'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
