import { useState } from 'react'
import type { Negocio, Vecino } from '../data/types'
import s from './Fachada.module.css'
import { Icon, type IconName } from './Icon'
import { Ilus, Toldo } from './Ilus'

const REDES: { key: keyof Negocio['redes']; icon: IconName; label: (v: string) => string; url: (v: string) => string }[] = [
  { key: 'instagram', icon: 'instagram', label: (v) => `@${v}`, url: (v) => `https://instagram.com/${v}` },
  { key: 'tiktok', icon: 'tiktok', label: (v) => `TikTok @${v}`, url: (v) => `https://tiktok.com/@${v}` },
  { key: 'facebook', icon: 'facebook', label: () => 'Facebook', url: (v) => `https://facebook.com/${v}` },
  { key: 'web', icon: 'web', label: () => 'Sitio web', url: (v) => v },
]

/** La vitrina como fachada de almacén: toldo, letrero con el nombre y mesón con la info. */
/** Nunca muestra el depto: el único dato de contacto público es el WhatsApp del negocio. */
export function Fachada({ negocio, vecino, atencion }: { negocio: Negocio; vecino?: Vecino; atencion?: string }) {
  const [copiado, setCopiado] = useState(false)
  // Siempre el dominio real, también en la vista previa
  const host = 'barriovertical.cl'
  // Con «Sobre mí», el Instagram va como firma al final del texto en vez de chip
  const firma = negocio.descripcion && negocio.redes.instagram ? negocio.redes.instagram : null
  const redes = REDES.filter((r) => negocio.redes[r.key] && !(firma && r.key === 'instagram'))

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
          {negocio.icono ? <Ilus kind={negocio.icono} color="#fffdf8" /> : negocio.iniciales}
        </span>
        <div className={s.nombres}>
          <h1 className={s.nombre}>{negocio.nombre}</h1>
          {vecino && <span className={s.depto}>Vecino/a del edificio</span>}
        </div>
      </div>
      <div className={s.meson}>
        <span className={s.canto} aria-hidden="true" />
        <div className={s.mesonBody}>
          {negocio.eslogan && <p className={s.eslogan}>{negocio.eslogan}</p>}
          <p className={s.bajada}>{negocio.bajada}</p>
          {negocio.descripcion && (
            <div className={s.sobre}>
              <p>{negocio.descripcion}</p>
              {firma && (
                <a className={s.firma} href={`https://instagram.com/${firma}`} target="_blank" rel="noreferrer">
                  @{firma}
                </a>
              )}
            </div>
          )}
          {atencion && (
            <p className={s.atencion}>
              <Icon name="clock" size={16} /> {atencion}
            </p>
          )}
          {(negocio.datos.length > 0 || redes.length > 0) && <div className={s.chips}>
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
          </div>}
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
