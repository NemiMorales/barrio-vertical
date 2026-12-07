import { useState } from 'react'
import type { Negocio, Vecino } from '../data/types'
import { Icon, type IconName } from './Icon'
import s from './NegocioIdentity.module.css'
import ui from './ui.module.css'

const REDES: { key: keyof Negocio['redes']; icon: IconName; label: string; url: (v: string) => string }[] = [
  { key: 'instagram', icon: 'instagram', label: 'Instagram', url: (v) => `https://instagram.com/${v}` },
  { key: 'tiktok', icon: 'tiktok', label: 'TikTok', url: (v) => `https://tiktok.com/@${v}` },
  { key: 'facebook', icon: 'facebook', label: 'Facebook', url: (v) => `https://facebook.com/${v}` },
  { key: 'web', icon: 'web', label: 'Sitio web', url: (v) => v },
]

export function NegocioIdentity({ negocio, vecino }: { negocio: Negocio; vecino?: Vecino }) {
  const [copiado, setCopiado] = useState(false)
  const host = typeof window !== 'undefined' ? window.location.host : 'barriovertical.cl'
  const link = `${host}/${negocio.slug}`

  async function copiar() {
    try {
      await navigator.clipboard.writeText(`https://${link}`)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    } catch {
      /* sin permiso de portapapeles: no pasa nada */
    }
  }

  const redes = REDES.filter((r) => negocio.redes[r.key])

  return (
    <section className={s.wrap}>
      <div className={s.row}>
        <span className={s.logo} aria-hidden="true">
          {negocio.iniciales}
        </span>
        <div className={s.names}>
          <h2 className={s.name}>{negocio.nombre}</h2>
          {vecino && (
            <span className={ui.meta}>
              {/^\d/.test(vecino.depto) ? `Depto ${vecino.depto}` : vecino.depto} · vecino/a verificado/a
            </span>
          )}
        </div>
      </div>

      <div className={s.link}>
        <span className={s.linkText}>
          {host}/<strong>{negocio.slug}</strong>
        </span>
        {negocio.visibilidad === 'publico' && <span className={ui.chipOutline}>Público</span>}
        <button type="button" className={s.copy} onClick={copiar} aria-label="Copiar link de la tienda">
          <Icon name={copiado ? 'check' : 'copy'} size={16} />
        </button>
        <span className="sr-only" aria-live="polite">
          {copiado ? 'Link copiado' : ''}
        </span>
      </div>

      {redes.length > 0 && (
        <div className={s.redes}>
          {redes.map((r) => (
            <a
              key={r.key}
              href={r.url(negocio.redes[r.key]!)}
              target="_blank"
              rel="noreferrer"
              className={s.red}
              aria-label={r.label}
            >
              <Icon name={r.icon} size={18} />
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
