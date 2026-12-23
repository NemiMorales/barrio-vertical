import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { DemoBanner, Footer } from '../components/Bits'
import { Icon } from '../components/Icon'
import { Ilus, Tira } from '../components/Ilus'
import ui from '../components/ui.module.css'
import { getNegocioBySlug, getVecino, listNegocios, listOfertas } from '../data/api'
import { ESTILOS, ICONOS_GENERICOS, ICONOS_POR_ESTILO, NOMBRE_ICONO, estiloInfo } from '../data/estilos'
import type { Estilo, EstadoOferta, IlusKind, Negocio, Oferta, Vecino, Visibilidad } from '../data/types'
import { useData } from '../data/useData'
import { precioTexto } from '../lib/format'
import { DIAS_LARGOS, describirHorario } from '../lib/horario'
import { linkInstagram, usuarioInstagram } from '../lib/instagram'
import { useStoredState } from '../lib/storage'
import { type AjustesVitrina, ajustesKey } from '../lib/vista'
import s from './Panel.module.css'

const DEMO_SLUG = 'dondeellucho'

type Cuando = 'siempre' | 'hoy' | 'horario'

const CUANDO: { id: Cuando; label: string; ayuda: string }[] = [
  { id: 'siempre', label: 'Siempre', ayuda: 'Queda en tu vitrina hasta que la saques.' },
  { id: 'hoy', label: 'Solo hoy', ayuda: 'Se esconde sola a medianoche. Ideal para lo que cocinas en el día.' },
  { id: 'horario', label: 'Con horario', ayuda: 'Eliges días y horas, y se publica sola cada semana.' },
]

const ESTADOS: { id: EstadoOferta; label: string }[] = [
  { id: 'disponible', label: 'Hay' },
  { id: 'agotado_hoy', label: 'Se acabó hoy' },
  { id: 'agotado', label: 'No hay' },
]

const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0]

export default function Panel() {
  const state = useData(async () => {
    const negocio = (await getNegocioBySlug(DEMO_SLUG))!
    const [ofertas, todos, vecino] = await Promise.all([listOfertas(negocio.id), listNegocios(), getVecino(negocio.vecinoId)])
    return { negocio, vecino, ofertas, slugsTomados: todos.filter((n) => n.id !== negocio.id).map((n) => n.slug) }
  }, [])

  if (state.status !== 'ok') return <div className={ui.page} data-theme="plataforma" />
  return <PanelForm {...state.data} />
}

function PanelForm({
  negocio,
  vecino,
  ofertas: inicial,
  slugsTomados,
}: {
  negocio: Negocio
  vecino?: Vecino
  ofertas: Oferta[]
  slugsTomados: string[]
}) {
  const [estilo, setEstilo] = useState<Estilo>(negocio.estilo)
  const [slug, setSlug] = useState(negocio.slug)
  // En la demo, quién ve qué se guarda en este navegador para poder probarlo en la vitrina
  const [ajustes, setAjustes] = useStoredState<AjustesVitrina>(ajustesKey(negocio.id), {
    visibilidad: negocio.visibilidad,
    whatsappAfuera: negocio.whatsappAfuera,
  })
  const vis = ajustes.visibilidad
  const setVis = (v: Visibilidad) => setAjustes((a) => ({ ...a, visibilidad: v }))
  const waAfuera = ajustes.whatsappAfuera
  const setWaAfuera = (v: boolean) => setAjustes((a) => ({ ...a, whatsappAfuera: v }))
  const [whatsapp, setWhatsapp] = useState('+56 9 ')
  const [instagram, setInstagram] = useState(negocio.redes.instagram ? linkInstagram(negocio.redes.instagram) : '')
  const [imgModo, setImgModo] = useState<'icono' | 'foto'>('icono')
  const [icono, setIcono] = useState<IlusKind>(estiloInfo(negocio.estilo).ilus)
  const [foto, setFoto] = useState<string | null>(null)
  const [ofertas, setOfertas] = useState(inicial)
  const [cuando, setCuando] = useState<Cuando>('hoy')
  const [dias, setDias] = useState<number[]>([5, 6])
  const [nuevo, setNuevo] = useState({ nombre: '', precio: '', desde: '20:00', hasta: '00:00' })
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const info = estiloInfo(estilo)
  const slugOk = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length >= 3 && slug.length <= 30
  const slugLibre = !slugsTomados.includes(slug)
  const host = window.location.host
  const igUsuario = usuarioInstagram(instagram)
  const iconosEstilo = ICONOS_POR_ESTILO[estilo]
  const iconosGenericos = ICONOS_GENERICOS.filter((k) => !iconosEstilo.includes(k))

  function elegirFoto(file?: File) {
    if (!file) return
    if (foto) URL.revokeObjectURL(foto)
    setFoto(URL.createObjectURL(file))
  }

  const setEstado = (id: string, estado: EstadoOferta) => setOfertas((list) => list.map((o) => (o.id === id ? { ...o, estado } : o)))

  function publicar() {
    const nombre = nuevo.nombre.trim()
    if (!nombre) {
      setToast('Escribe qué vendes para poder publicarlo.')
      return
    }
    const precio = Number(nuevo.precio.replace(/\D/g, '')) || null
    const o: Oferta = {
      id: `nuevo-${Date.now()}`,
      negocioId: negocio.id,
      tipo: 'producto',
      nombre,
      ilus: icono,
      foto: imgModo === 'foto' && foto ? foto : undefined,
      precio,
      precioTipo: precio ? 'fijo' : 'a_convenir',
      modo: cuando === 'horario' ? 'horario' : 'siempre',
      horario: cuando === 'horario' ? { dias, desde: nuevo.desde, hasta: nuevo.hasta } : undefined,
      estado: 'disponible',
    }
    setOfertas((list) => [o, ...list])
    setNuevo({ ...nuevo, nombre: '', precio: '' })
    setFoto(null)
    setToast(`¡Listo! «${nombre}» ya aparece en tu vitrina (en la demo no se guarda).`)
  }

  return (
    <div className={ui.page} data-theme="plataforma">
      <header className={`${ui.wrap} ${s.header}`}>
        <div className={s.hello}>
          <span className={ui.meta}>Hola, {vecino?.nombre ?? 'vecino'}</span>
          <h1 className={s.h1}>Tu negocio</h1>
        </div>
        <div className={s.headerBtns}>
          <Link to="/" className={ui.softBtn}>
            <Icon name="home" size={18} /> Inicio
          </Link>
          <Link to={`/${negocio.slug}`} className={ui.outlineBtn}>
            Ver mi vitrina
          </Link>
        </div>
      </header>

      <main className={ui.wrap}>
        <DemoBanner>
          Modo demo: puedes tocar todo, pero los cambios no se guardan. Así se vería el panel de <strong>{negocio.nombre}</strong>.{' '}
          <Link to="/como-vender" style={{ fontWeight: 600, textDecoration: 'underline' }}>
            ¿Primera vez? Mira cómo funciona
          </Link>
        </DemoBanner>

        <div className={s.cols}>
          <div className={s.col}>
            {/* Publicar */}
            <section className={s.card} data-theme={estilo}>
              <span className={s.cardTira}>
                <Tira />
              </span>
              <div className={s.cardBody}>
                <h2 className={ui.h2}>¿Qué quieres publicar hoy?</h2>
                <div className={s.composer}>
                  <span className={`${ui.tile} ${s.preview}`} aria-hidden="true">
                    {imgModo === 'foto' && foto ? <img src={foto} alt="" /> : imgModo === 'foto' ? <Icon name="camera" size={30} /> : <Ilus kind={icono} />}
                  </span>
                  <label className={ui.field} style={{ flex: 1 }}>
                    Qué vendes
                    <textarea
                      className={s.textarea}
                      rows={3}
                      placeholder="Ej: Papas fritas caseras, porción grande"
                      value={nuevo.nombre}
                      onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
                    />
                  </label>
                </div>

                <div className={ui.field}>
                  <span>¿Foto o ícono?</span>
                  <div className={s.seg2} role="radiogroup" aria-label="¿Foto o ícono?">
                    <button type="button" role="radio" aria-checked={imgModo === 'icono'} className={s.segBtn} onClick={() => setImgModo('icono')}>
                      Elegir un ícono
                    </button>
                    <button type="button" role="radio" aria-checked={imgModo === 'foto'} className={s.segBtn} onClick={() => setImgModo('foto')}>
                      Subir una foto
                    </button>
                  </div>
                  {imgModo === 'foto' ? (
                    <label className={s.fotoPick}>
                      <Icon name="camera" size={22} />
                      {foto ? 'Cambiar foto' : 'Sacar o elegir una foto'}
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => elegirFoto(e.target.files?.[0])} />
                    </label>
                  ) : (
                    <div className={s.iconos}>
                      <span className={ui.hint}>De tu estilo ({info.nombre})</span>
                      <div className={s.iconGrid} role="radiogroup" aria-label="Íconos de tu estilo">
                        {iconosEstilo.map((k) => (
                          <button key={k} type="button" role="radio" aria-checked={icono === k} aria-label={NOMBRE_ICONO[k]} className={s.iconBtn} onClick={() => setIcono(k)}>
                            <Ilus kind={k} />
                          </button>
                        ))}
                      </div>
                      <span className={ui.hint}>Para cualquier tienda</span>
                      <div className={s.iconGrid} role="radiogroup" aria-label="Íconos genéricos">
                        {iconosGenericos.map((k) => (
                          <button key={k} type="button" role="radio" aria-checked={icono === k} aria-label={NOMBRE_ICONO[k]} className={s.iconBtn} onClick={() => setIcono(k)}>
                            <Ilus kind={k} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <label className={ui.field}>
                  Precio
                  <span className={s.precio}>
                    <span aria-hidden="true">$</span>
                    <input
                      inputMode="numeric"
                      placeholder="2.500"
                      value={nuevo.precio}
                      onChange={(e) => setNuevo({ ...nuevo, precio: e.target.value })}
                    />
                  </span>
                </label>

                <div className={ui.field}>
                  <span>¿Cuándo lo vendes?</span>
                  <div className={s.seg3} role="radiogroup" aria-label="¿Cuándo lo vendes?">
                    {CUANDO.map((c) => (
                      <button key={c.id} type="button" role="radio" aria-checked={cuando === c.id} className={s.segBtn} onClick={() => setCuando(c.id)}>
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <span className={ui.hint}>{CUANDO.find((c) => c.id === cuando)?.ayuda}</span>
                </div>

                {cuando === 'horario' && (
                  <div className={s.horario}>
                    <div className={s.row2}>
                      <label className={ui.field}>
                        Desde
                        <input type="time" className={ui.input} value={nuevo.desde} onChange={(e) => setNuevo({ ...nuevo, desde: e.target.value })} />
                      </label>
                      <label className={ui.field}>
                        Hasta
                        <input type="time" className={ui.input} value={nuevo.hasta} onChange={(e) => setNuevo({ ...nuevo, hasta: e.target.value })} />
                      </label>
                    </div>
                    <div className={s.days} role="group" aria-label="Días de venta">
                      {ORDEN_DIAS.map((d) => {
                        const on = dias.includes(d)
                        return (
                          <button
                            key={d}
                            type="button"
                            aria-pressed={on}
                            aria-label={DIAS_LARGOS[d]}
                            className={s.dayBtn}
                            onClick={() => setDias(on ? dias.filter((x) => x !== d) : [...dias, d])}
                          >
                            {DIAS_LARGOS[d].slice(0, 2).replace(/^./, (c) => c.toUpperCase())}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <button type="button" className={ui.bigBtn} onClick={publicar}>
                  Publicar
                </button>
              </div>
            </section>

            {/* Tu vitrina */}
            <section className={s.block}>
              <h2 className={`${ui.h2} ${s.blockTitle}`}>Tu vitrina</h2>
              <div className={s.plain}>
                <span className={s.label}>Estilo de tu vitrina</span>
                <span className={ui.hint}>Te sugerimos Sol de Barrio porque vendes de todo un poco.</span>
                <div className={s.estilos} role="radiogroup" aria-label="Estilo de tu vitrina">
                  {ESTILOS.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      role="radio"
                      aria-checked={estilo === e.id}
                      className={s.estilo}
                      onClick={() => setEstilo(e.id)}
                    >
                      <span className={s.swatch} style={{ background: e.toldo, boxShadow: `0 0 0 4px ${e.suave}` }} />
                      <span className={s.estiloText}>
                        <span>{e.nombre}</span>
                        <span className={s.estiloIdeal}>{e.ideal}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={s.plain}>
                <label className={ui.field}>
                  Tu link
                  <span className={s.slugBox}>
                    <span>{host}/</span>
                    <input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                      aria-invalid={!slugOk || !slugLibre}
                      aria-describedby="slug-msg"
                    />
                  </span>
                </label>
                <span id="slug-msg" className={ui.hint} style={{ color: slugOk && slugLibre ? 'var(--ok-text)' : 'var(--warn-text)', fontWeight: 600 }}>
                  {!slugOk ? 'Usa de 3 a 30 letras minúsculas, números o guiones.' : !slugLibre ? 'Ese link ya lo usa otra vitrina.' : '✓ Disponible'}
                </span>

                <div className={ui.field}>
                  <span>Quién ve tu vitrina</span>
                  <div className={s.seg2} role="radiogroup" aria-label="Quién ve tu vitrina">
                    {(
                      [
                        ['edificio', 'Solo el edificio'],
                        ['publico', 'Cualquiera con el link'],
                      ] as const
                    ).map(([id, label]) => (
                      <button key={id} type="button" role="radio" aria-checked={vis === id} className={s.segBtn} onClick={() => setVis(id)}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <span className={ui.hint}>
                    {vis === 'publico'
                      ? 'Afuera se ve tu vitrina, promos y redes. Tu WhatsApp, solo si tú quieres. Nunca tu depto ni el nombre del edificio.'
                      : 'Si alguien de afuera abre tu link, le pedimos iniciar sesión.'}
                  </span>
                </div>

                <label className={ui.field}>
                  WhatsApp para pedidos
                  <input className={ui.input} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="tel" autoComplete="tel" />
                </label>

                {vis === 'publico' && (
                  <div className={ui.field}>
                    <span>Tu WhatsApp en el link de afuera</span>
                    <div className={s.seg2} role="radiogroup" aria-label="Tu WhatsApp en el link de afuera">
                      {(
                        [
                          [true, 'Se ve'],
                          [false, 'No se ve'],
                        ] as const
                      ).map(([v, label]) => (
                        <button key={label} type="button" role="radio" aria-checked={waAfuera === v} className={s.segBtn} onClick={() => setWaAfuera(v)}>
                          {label}
                        </button>
                      ))}
                    </div>
                    <span className={ui.hint}>
                      {waAfuera
                        ? 'Quien abra tu link desde afuera puede pedirte por WhatsApp.'
                        : 'Tus vecinos te piden por WhatsApp igual. Desde afuera ven tu vitrina y tus redes, pero no tu número.'}{' '}
                      <Link to={`/${negocio.slug}?vista=afuera`} style={{ fontWeight: 600, textDecoration: 'underline' }}>
                        Ver cómo se ve afuera
                      </Link>
                    </span>
                  </div>
                )}

                <div className={ui.field}>
                  <label htmlFor="ig">
                    Tu Instagram <span className={ui.hint}>(opcional)</span>
                  </label>
                  <input
                    id="ig"
                    className={ui.input}
                    value={instagram}
                    placeholder="Pega el link de tu perfil o escribe @usuario"
                    onChange={(e) => setInstagram(e.target.value)}
                    aria-describedby="ig-msg"
                  />
                  <span id="ig-msg" className={ui.hint}>
                    {igUsuario ? (
                      <>
                        ✓ En tu vitrina se verá{' '}
                        <a href={linkInstagram(igUsuario)} target="_blank" rel="noreferrer" style={{ fontWeight: 600, textDecoration: 'underline' }}>
                          @{igUsuario}
                        </a>{' '}
                        con enlace directo a tu perfil.
                      </>
                    ) : instagram.trim() ? (
                      <span style={{ color: 'var(--warn-text)', fontWeight: 600 }}>No reconocemos ese link. Copia el link de tu perfil desde Instagram (Compartir perfil → Copiar enlace).</span>
                    ) : (
                      'En Instagram: tu perfil → Compartir perfil → Copiar enlace, y pégalo acá.'
                    )}
                  </span>
                </div>

                <button
                  type="button"
                  className={ui.bigBtnOutline}
                  disabled={!slugOk || !slugLibre}
                  onClick={() => setToast('Modo demo: no se guardó nada, pero así funcionaría ✓')}
                >
                  Guardar cambios
                </button>
              </div>
            </section>
          </div>

          <div className={s.col}>
            {/* Publicado */}
            <section className={s.block}>
              <div className={s.blockHead}>
                <h2 className={ui.h2}>Lo que tienes publicado</h2>
                <span className={ui.hint}>Un toque para avisar si hay o se acabó.</span>
              </div>
              <ul className={s.pubs}>
                {ofertas.map((o) => (
                  <li key={o.id} className={s.pub} data-theme={estilo}>
                    <div className={s.pubTop}>
                      <span className={`${ui.tile} ${s.pubTile}`}>
                        {o.foto ? <img src={o.foto} alt="" className={s.fotoImg} /> : <Ilus kind={o.ilus} />}
                      </span>
                      <div className={s.pubText}>
                        <strong>{o.nombre}</strong>
                        <span className={ui.hint}>
                          {precioTexto(o)} · {o.modo === 'horario' && o.horario ? describirHorario(o.horario) : 'siempre'}
                        </span>
                      </div>
                    </div>
                    <div className={s.seg3} role="radiogroup" aria-label={`Disponibilidad de ${o.nombre}`}>
                      {ESTADOS.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          role="radio"
                          aria-checked={o.estado === e.id}
                          className={`${s.segBtn} ${s[`est_${e.id}`]}`}
                          onClick={() => setEstado(o.id, e.id)}
                        >
                          {e.label}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>

      <div className={s.toast} role="status" aria-live="polite">
        {toast && <span>{toast}</span>}
      </div>
      <Footer />
    </div>
  )
}
