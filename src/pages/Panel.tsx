import { useEffect, useState } from 'react'
import { DemoBanner, Footer, StatusChip, TopBar } from '../components/Bits'
import { Ilus } from '../components/Ilus'
import ui from '../components/ui.module.css'
import { getNegocioBySlug, listNegocios, listOfertas } from '../data/api'
import type { EstadoOferta, Negocio, Oferta, Paleta, Visibilidad } from '../data/types'
import { useData } from '../data/useData'
import { precioTexto } from '../lib/format'
import { DIAS_LARGOS, estadoVisible } from '../lib/horario'
import { useNow } from '../lib/useNow'
import s from './Panel.module.css'

const DEMO_SLUG = 'dondeellucho'

const PALETAS: { id: Paleta; label: string }[] = [
  { id: 'frambuesa', label: 'Frambuesa' },
  { id: 'oliva', label: 'Oliva' },
  { id: 'cielo', label: 'Cielo' },
]

const ESTADOS: { id: EstadoOferta; label: string; ayuda: string }[] = [
  { id: 'disponible', label: 'Disponible', ayuda: 'Se muestra con normalidad en tu tienda.' },
  { id: 'agotado_hoy', label: 'Agotado por hoy', ayuda: 'Vuelve solo a "Disponible" mañana o en tu próximo horario de venta.' },
  { id: 'agotado', label: 'Agotado (hasta que lo reactive)', ayuda: 'Sigue visible pero marcado como agotado hasta que lo cambies.' },
]

const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0]

export default function Panel() {
  const state = useData(async () => {
    const negocio = await getNegocioBySlug(DEMO_SLUG)
    const [ofertas, todos] = await Promise.all([listOfertas(negocio?.id), listNegocios()])
    return { negocio: negocio!, ofertas, slugsTomados: todos.filter((n) => n.id !== negocio?.id).map((n) => n.slug) }
  }, [])

  if (state.status !== 'ok') return <div className={ui.page} data-theme="plataforma" />
  return <PanelForm {...state.data} />
}

function PanelForm({ negocio, ofertas: inicial, slugsTomados }: { negocio: Negocio; ofertas: Oferta[]; slugsTomados: string[] }) {
  const now = useNow()
  const [paleta, setPaleta] = useState<Paleta>(negocio.paleta)
  const [slug, setSlug] = useState(negocio.slug)
  const [vis, setVis] = useState<Visibilidad>(negocio.visibilidad)
  const [whatsapp, setWhatsapp] = useState('+56 9 ')
  const [instagram, setInstagram] = useState(negocio.redes.instagram ?? '')
  const [tiktok, setTiktok] = useState(negocio.redes.tiktok ?? '')
  const [ofertas, setOfertas] = useState(inicial)
  const [editId, setEditId] = useState(inicial[0]?.id)
  const [toast, setToast] = useState(false)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(false), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const slugOk = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length >= 3 && slug.length <= 30
  const slugLibre = !slugsTomados.includes(slug)
  const slugMsg = !slugOk
    ? 'Usa de 3 a 30 letras minúsculas, números o guiones.'
    : !slugLibre
      ? 'Ese link ya lo usa otra vitrina.'
      : 'Disponible'

  const edit = ofertas.find((o) => o.id === editId)
  const patch = (id: string, p: Partial<Oferta>) => setOfertas((list) => list.map((o) => (o.id === id ? { ...o, ...p } : o)))

  return (
    <div className={ui.page} data-theme="plataforma">
      <TopBar title="Mi negocio" />
      <DemoBanner>
        Modo demo: puedes tocar todo, pero los cambios no se guardan. Así se vería el panel de <strong>{negocio.nombre}</strong>.
      </DemoBanner>

      <div className={s.cols}>
        <div className={s.col}>
          {/* Estilo */}
          <section className={s.block}>
            <div className={ui.bigCard}>
              <div>
                <h2 className={ui.h2}>Elige tu estilo</h2>
                <p className={ui.hint} style={{ margin: '6px 0 0' }}>
                  Tres paletas, cero configuración. Puedes cambiarla cuando quieras.
                </p>
              </div>
              <div className={s.palettes} role="radiogroup" aria-label="Paleta de la tienda">
                {PALETAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={paleta === p.id}
                    className={s.palette}
                    onClick={() => setPaleta(p.id)}
                  >
                    <span className={s.swatch} data-theme={p.id}>
                      <span />
                    </span>
                    {p.label}
                  </button>
                ))}
              </div>
              <div className={s.preview} data-theme={paleta}>
                <span className={ui.eyebrow}>Vista previa</span>
                <span className={s.previewTitle}>{negocio.eslogan}</span>
                <span className={s.previewBtn}>Ver productos →</span>
                <span className={s.previewArt}>
                  <Ilus kind={negocio.ilus} />
                </span>
              </div>
            </div>
          </section>

          {/* Perfil */}
          <section className={s.block}>
            <div className={ui.bigCard}>
              <h2 className={ui.h2}>Perfil</h2>

              <div className={ui.field}>
                <label htmlFor="slug">Tu link personalizado</label>
                <div className={s.slugBox}>
                  <span>{window.location.host}/</span>
                  <input
                    id="slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                    aria-describedby="slug-msg"
                    aria-invalid={!slugOk || !slugLibre}
                  />
                </div>
                <span id="slug-msg" className={ui.hint} style={{ color: slugOk && slugLibre ? 'var(--primary)' : '#8a3d12' }}>
                  {slugOk && slugLibre ? '✓ ' : ''}
                  {slugMsg}
                </span>
              </div>

              <div className={ui.field} role="radiogroup" aria-label="¿Quién puede ver tu perfil?">
                <span>¿Quién puede ver tu perfil?</span>
                {(
                  [
                    ['edificio', 'Solo el edificio', 'Lo ven solo vecinos verificados'],
                    ['publico', 'Público', 'Cualquiera con tu link, ideal para tus redes'],
                  ] as const
                ).map(([id, titulo, sub]) => (
                  <button key={id} type="button" role="radio" aria-checked={vis === id} className={s.radio} onClick={() => setVis(id)}>
                    <span className={s.dot} aria-hidden="true" />
                    <span className={s.radioText}>
                      <strong>{titulo}</strong>
                      <span className={ui.hint}>{sub}</span>
                    </span>
                  </button>
                ))}
                <span className={ui.hint}>
                  {vis === 'publico'
                    ? 'Afuera se ve tu vitrina, promos y redes. Nunca tu depto ni el nombre del edificio.'
                    : 'Si alguien de afuera abre tu link, le pedimos iniciar sesión.'}
                </span>
              </div>

              <label className={ui.field}>
                WhatsApp para pedidos
                <input
                  className={ui.input}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  inputMode="tel"
                  autoComplete="tel"
                />
                <span className={ui.hint}>Acá llegan los pedidos del carrito, con el mensaje listo.</span>
              </label>

              <div className={ui.field}>
                <span>
                  Redes sociales <span className={ui.hint}>(opcional)</span>
                </span>
                <input
                  className={ui.input}
                  aria-label="Usuario de Instagram"
                  placeholder="Usuario de Instagram"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value.replace(/^@/, ''))}
                />
                <input
                  className={ui.input}
                  aria-label="Usuario de TikTok"
                  placeholder="Usuario de TikTok"
                  value={tiktok}
                  onChange={(e) => setTiktok(e.target.value.replace(/^@/, ''))}
                />
              </div>
            </div>
          </section>
        </div>
        <div className={s.col}>
          {/* Publicaciones */}
          <section className={s.block}>
            <div className={ui.bigCard}>
              <h2 className={ui.h2}>Mis publicaciones</h2>
              <p className={ui.hint} style={{ margin: 0 }}>
                Toca una para editarla. El estado lo cambias al tiro desde acá.
              </p>
              <ul className={s.list}>
                {ofertas.map((o) => (
                  <li key={o.id}>
                    <button type="button" className={s.pub} aria-pressed={o.id === editId} onClick={() => setEditId(o.id)}>
                      <span className={`${ui.tile} ${s.pubTile}`} data-theme={paleta}>
                        <Ilus kind={o.ilus} />
                      </span>
                      <span className={s.pubBody}>
                        <strong>{o.nombre}</strong>
                        <span className={ui.hint}>{precioTexto(o)}</span>
                      </span>
                      <StatusChip estado={estadoVisible(o, now)} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {edit && (
            <section className={s.block}>
              <div className={ui.bigCard}>
                <h2 className={ui.h2}>Editar publicación</h2>
                <div className={s.row3}>
                  <label className={ui.field} style={{ gridColumn: 'span 2' }}>
                    Nombre
                    <input className={ui.input} value={edit.nombre} onChange={(e) => patch(edit.id, { nombre: e.target.value })} />
                  </label>
                  <label className={ui.field}>
                    Precio
                    <input
                      className={ui.input}
                      inputMode="numeric"
                      value={edit.precio ?? ''}
                      onChange={(e) => patch(edit.id, { precio: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : null })}
                    />
                  </label>
                </div>

                <div className={ui.field}>
                  <span>¿Cuándo se vende?</span>
                  <div className={s.row2} role="radiogroup" aria-label="¿Cuándo se vende?">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={edit.modo === 'siempre'}
                      className={ui.pillGhost}
                      onClick={() => patch(edit.id, { modo: 'siempre' })}
                    >
                      Siempre
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={edit.modo === 'horario'}
                      className={ui.pillGhost}
                      onClick={() =>
                        patch(edit.id, { modo: 'horario', horario: edit.horario ?? { dias: [5, 6], desde: '20:00', hasta: '00:00' } })
                      }
                    >
                      Por horario
                    </button>
                  </div>
                </div>

                {edit.modo === 'horario' && edit.horario && (
                  <>
                    <div className={s.row2}>
                      <label className={ui.field}>
                        Desde
                        <input
                          type="time"
                          className={ui.input}
                          value={edit.horario.desde}
                          onChange={(e) => patch(edit.id, { horario: { ...edit.horario!, desde: e.target.value } })}
                        />
                      </label>
                      <label className={ui.field}>
                        Hasta
                        <input
                          type="time"
                          className={ui.input}
                          value={edit.horario.hasta}
                          onChange={(e) => patch(edit.id, { horario: { ...edit.horario!, hasta: e.target.value } })}
                        />
                      </label>
                    </div>
                    <div className={s.days} role="group" aria-label="Días de venta">
                      {ORDEN_DIAS.map((d) => {
                        const on = edit.horario!.dias.includes(d)
                        return (
                          <button
                            key={d}
                            type="button"
                            aria-pressed={on}
                            aria-label={DIAS_LARGOS[d]}
                            className={s.dayBtn}
                            onClick={() =>
                              patch(edit.id, {
                                horario: {
                                  ...edit.horario!,
                                  dias: on ? edit.horario!.dias.filter((x) => x !== d) : [...edit.horario!.dias, d],
                                },
                              })
                            }
                          >
                            {DIAS_LARGOS[d].charAt(0).toUpperCase()}
                          </button>
                        )
                      })}
                    </div>
                    <span className={ui.hint}>Fuera de ese horario la publicación se oculta sola.</span>
                  </>
                )}

                <label className={ui.field}>
                  Estado
                  <select
                    className={ui.input}
                    value={edit.estado}
                    onChange={(e) => patch(edit.id, { estado: e.target.value as EstadoOferta })}
                  >
                    {ESTADOS.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.label}
                      </option>
                    ))}
                  </select>
                  <span className={ui.hint}>{ESTADOS.find((e) => e.id === edit.estado)?.ayuda}</span>
                </label>

                <div className={s.seen}>
                  <span className={ui.eyebrow} style={{ color: 'var(--muted)' }}>
                    Así lo ven tus vecinos ahora
                  </span>
                  <StatusChip estado={estadoVisible(edit, now)} />
                </div>
              </div>
            </section>
          )}

          <div className={s.block}>
            <button type="button" className={ui.pillDark} onClick={() => setToast(true)} disabled={!slugOk || !slugLibre}>
              Guardar cambios
            </button>
          </div>
        </div>
      </div>

      <div className={s.toast} role="status" aria-live="polite">
        {toast && <span>Modo demo: no se guardó nada, pero así funcionaría ✓</span>}
      </div>
      <Footer />
    </div>
  )
}
