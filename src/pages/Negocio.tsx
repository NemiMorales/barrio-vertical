import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { DemoBanner, Footer, StatusChip, TopBar } from '../components/Bits'
import { Icon } from '../components/Icon'
import { Ilus, Sparkle } from '../components/Ilus'
import { NegocioIdentity } from '../components/NegocioIdentity'
import ui from '../components/ui.module.css'
import { getNegocioBySlug, getVecino, listOfertas } from '../data/api'
import type { Negocio, Oferta, Vecino } from '../data/types'
import { useData } from '../data/useData'
import { clp, precioTexto } from '../lib/format'
import { DIAS_CORTOS, DIAS_LARGOS, describirHorario, estadoVisible } from '../lib/horario'
import { useStoredState } from '../lib/storage'
import { useNow } from '../lib/useNow'
import { type Comprador, mensajePedido, mensajeReserva, waLink } from '../lib/whatsapp'
import NotFound from './NotFound'
import s from './Negocio.module.css'

export default function NegocioPage() {
  const { slug = '' } = useParams()
  const state = useData(async () => {
    const negocio = await getNegocioBySlug(slug)
    if (!negocio) return null
    const [vecino, ofertas] = await Promise.all([getVecino(negocio.vecinoId), listOfertas(negocio.id)])
    return { negocio, vecino, ofertas }
  }, [slug])

  if (state.status === 'loading') return <div className={ui.page} />
  if (state.status === 'error' || !state.data) return <NotFound />

  const { negocio, vecino, ofertas } = state.data
  return (
    <div className={ui.page} data-theme={negocio.paleta}>
      {negocio.tipo === 'venta' ? (
        <Tienda key={negocio.id} negocio={negocio} vecino={vecino} ofertas={ofertas} />
      ) : (
        <Servicio key={negocio.id} negocio={negocio} vecino={vecino} ofertas={ofertas} />
      )}
      <Footer />
    </div>
  )
}

interface Props {
  negocio: Negocio
  vecino?: Vecino
  ofertas: Oferta[]
}

function Hero({ negocio, cta, href }: { negocio: Negocio; cta: string; href: string }) {
  return (
    <div className={ui.heroWrap}>
      <div className={ui.hero}>
        <span className={ui.eyebrow}>{negocio.tipo === 'venta' ? 'Hecho en el edificio' : 'Servicio vecino'}</span>
        <h1 className={ui.display}>{negocio.eslogan}</h1>
        <Sparkle className={ui.heroSparkle} />
        <p className={ui.heroText}>{negocio.bajada}</p>
        <a href={href} className={ui.pillPrimary} style={{ marginTop: 4 }}>
          {cta} <span aria-hidden="true">→</span>
        </a>
        <span className={ui.heroArt}>
          <Ilus kind={negocio.ilus} />
        </span>
      </div>
    </div>
  )
}

function CompradorFields({ value, onChange }: { value: Comprador; onChange: (c: Comprador) => void }) {
  return (
    <div className={s.buyer}>
      <label className={ui.field}>
        Tu nombre
        <input
          className={ui.input}
          value={value.nombre}
          onChange={(e) => onChange({ ...value, nombre: e.target.value })}
          placeholder="Ej: Camila"
          autoComplete="given-name"
        />
      </label>
      <label className={ui.field}>
        Depto
        <input
          className={ui.input}
          value={value.depto}
          onChange={(e) => onChange({ ...value, depto: e.target.value })}
          placeholder="Ej: 504"
          inputMode="numeric"
        />
      </label>
      <span className={ui.hint} style={{ gridColumn: '1 / -1' }}>
        En la versión real esto sale de tu cuenta verificada.
      </span>
    </div>
  )
}

/* ───────────────────────── Tienda (ventas) ───────────────────────── */

function Tienda({ negocio, vecino, ofertas }: Props) {
  const now = useNow()
  const [cart, setCart] = useStoredState<Record<string, number>>(`bv:carrito:${negocio.id}`, {})
  const [comprador, setComprador] = useStoredState<Comprador>('bv:comprador', { nombre: '', depto: '' })

  const estados = useMemo(() => new Map(ofertas.map((o) => [o.id, estadoVisible(o, now)])), [ofertas, now])
  const setQty = (id: string, q: number) =>
    setCart((c) => {
      const next = { ...c }
      if (q <= 0) delete next[id]
      else next[id] = q
      return next
    })
  const add = (id: string) => setQty(id, (cart[id] ?? 0) + 1)

  const promos = ofertas.filter((o) => o.esPromo)
  const porHorario = ofertas.filter((o) => o.modo === 'horario' && !o.esPromo)
  const siempre = ofertas.filter((o) => o.modo === 'siempre' && !o.esPromo)

  const lineas = ofertas
    .filter((o) => cart[o.id] && o.precio != null)
    .map((o) => ({
      id: o.id,
      ilus: o.ilus,
      nombre: o.nombre,
      cantidad: cart[o.id],
      precio: o.precio as number,
      ok: estados.get(o.id)!.puedePedir,
    }))
  const count = lineas.reduce((n, l) => n + l.cantidad, 0)
  const total = lineas.reduce((n, l) => n + l.cantidad * l.precio, 0)
  const vendedor = vecino?.nombre ?? negocio.nombre
  const mensaje = mensajePedido(vendedor, comprador, lineas)
  const hayNoDisponible = lineas.some((l) => !l.ok)

  // La barra flotante se esconde cuando ya estás mirando el pedido
  const [pedidoVisible, setPedidoVisible] = useState(false)
  useEffect(() => {
    const el = document.getElementById('pedido')
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setPedidoVisible(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const productoCard = (o: Oferta, wide = false) => {
    const e = estados.get(o.id)!
    return (
      <div key={o.id} className={wide ? s.prodWide : s.prod}>
        <span className={`${ui.tile} ${s.prodTile} ${e.puedePedir ? '' : ui.dim}`}>
          <Ilus kind={o.ilus} />
        </span>
        <span className={s.prodBody}>
          <span className={ui.productName}>{o.nombre}</span>
          {o.horario && (
            <span className={s.prodMeta}>
              <Icon name="clock" size={13} /> {describirHorario(o.horario)}
            </span>
          )}
          <span className={s.prodBottom}>
            <strong>{precioTexto(o)}</strong>
            {e.puedePedir ? (
              <button type="button" className={ui.addBtn} onClick={() => add(o.id)} aria-label={`Agregar ${o.nombre} al pedido`}>
                <Icon name="plus" size={20} strokeWidth={2.4} />
              </button>
            ) : (
              <StatusChip estado={e} />
            )}
          </span>
        </span>
      </div>
    )
  }

  return (
    <>
      <TopBar
        title={negocio.nombre}
        right={
          <a href="#pedido" className={ui.iconBtn} aria-label={`Ver mi pedido, ${count} productos`}>
            <Icon name="bag" />
            {count > 0 && <span className={ui.badge}>{count}</span>}
          </a>
        }
      />
      <Hero negocio={negocio} cta="Ver productos" href="#productos" />
      <div className={s.layout}>
        <div className={s.main}>
          <NegocioIdentity negocio={negocio} vecino={vecino} />

          {porHorario.length > 0 && (
            <section className={ui.section} id="productos">
              <div className={ui.sectionHead}>
                <h2 className={ui.h2}>Por horario</h2>
                <span className={ui.meta}>se publican solos</span>
              </div>
              <div className={ui.hScroll}>{porHorario.map((o) => productoCard(o, true))}</div>
            </section>
          )}

          {promos.map((o) => {
            const e = estados.get(o.id)!
            const solo = mensajePedido(vendedor, comprador, [{ nombre: o.nombre, cantidad: 1, precio: o.precio ?? 0 }])
            return (
              <div key={o.id} className={s.promoWrap}>
                <div className={s.promo}>
                  <span className={s.promoEyebrow}>Promoción</span>
                  <span className={s.promoTitle}>{o.nombre}</span>
                  {o.promoNota && <span className={s.promoSub}>{o.promoNota}</span>}
                  {e.puedePedir ? (
                    <div className={s.promoActions}>
                      <button type="button" className={s.promoBtn} onClick={() => add(o.id)}>
                        Agregar al pedido
                      </button>
                      <a className={s.promoBtnGhost} href={waLink(negocio.whatsapp, solo)} target="_blank" rel="noreferrer">
                        Pedir ahora
                      </a>
                    </div>
                  ) : (
                    <span className={s.promoOff}>{e.label}</span>
                  )}
                  {o.precio != null && (
                    <span className={s.promoBadge}>
                      <small>solo</small>
                      {clp(o.precio)}
                    </span>
                  )}
                </div>
              </div>
            )
          })}

          {siempre.length > 0 && (
            <section className={ui.section} id={porHorario.length ? undefined : 'productos'}>
              <h2 className={ui.h2}>Siempre disponible</h2>
              <div className={ui.grid2}>{siempre.map((o) => productoCard(o))}</div>
            </section>
          )}

          <section className={ui.section}>
            <h2 className={ui.h2}>Sobre la tienda</h2>
            <p className={s.about}>{negocio.descripcion}</p>
          </section>
        </div>
        <aside className={s.aside} aria-label="Tu pedido">
          <section className={s.pedidoWrap} id="pedido">
            <div className={ui.bigCard}>
              <div className={ui.sectionHead}>
                <h2 className={ui.h2}>Tu pedido</h2>
                <span className={ui.meta}>{count === 1 ? '1 producto' : `${count} productos`}</span>
              </div>

              {lineas.length === 0 && <p className={ui.hint}>Toca + en lo que quieras y aparece acá.</p>}

              {lineas.map((l) => (
                <div key={l.id} className={s.line}>
                  <span className={`${ui.tile} ${s.lineTile}`}>
                    <Ilus kind={l.ilus} />
                  </span>
                  <span className={s.lineBody}>
                    <strong>{l.nombre}</strong>
                    <span className={ui.meta}>{l.ok ? `${clp(l.precio)} c/u` : 'Ya no está disponible'}</span>
                  </span>
                  <span className={s.stepper}>
                    <button type="button" onClick={() => setQty(l.id, l.cantidad - 1)} aria-label={`Quitar uno de ${l.nombre}`}>
                      <Icon name="minus" size={18} />
                    </button>
                    <span aria-live="polite">{l.cantidad}</span>
                    <button
                      type="button"
                      onClick={() => setQty(l.id, l.cantidad + 1)}
                      aria-label={`Agregar uno de ${l.nombre}`}
                      disabled={!l.ok}
                    >
                      <Icon name="plus" size={18} />
                    </button>
                  </span>
                </div>
              ))}

              <div className={s.total}>
                <span>Total</span>
                <span className={s.totalNum}>{clp(total)}</span>
              </div>

              <CompradorFields value={comprador} onChange={setComprador} />

              <div className={s.preview}>
                <span className={ui.eyebrow} style={{ color: 'var(--muted)' }}>
                  El mensaje que se envía
                </span>
                <div className={s.bubble}>{mensaje}</div>
              </div>

              {hayNoDisponible && <p className={ui.hint}>Saca lo que ya no está disponible antes de enviar.</p>}
              {hayNoDisponible ? (
                <button type="button" className={ui.pillDark} disabled>
                  <Icon name="whatsapp" /> Enviar pedido por WhatsApp
                </button>
              ) : (
                <a className={ui.pillDark} href={waLink(negocio.whatsapp, mensaje)} target="_blank" rel="noreferrer">
                  <Icon name="whatsapp" /> {count ? 'Enviar pedido por WhatsApp' : 'Escribir por WhatsApp'}
                </a>
              )}
              <span className={ui.hint} style={{ textAlign: 'center' }}>
                El pago y la entrega los coordinas directo con tu vecino.
              </span>
              {count > 0 && (
                <button type="button" className={s.vaciar} onClick={() => setCart({})}>
                  Vaciar pedido
                </button>
              )}
            </div>
          </section>
        </aside>
      </div>

      {count > 0 && !pedidoVisible && (
        <div className={s.cartBar}>
          <a href="#pedido" className={s.cartBarInner}>
            <span>
              Ver pedido · {count} {count === 1 ? 'producto' : 'productos'}
            </span>
            <strong>{clp(total)}</strong>
          </a>
        </div>
      )}
    </>
  )
}

/* ───────────────────────── Servicio (con agenda) ───────────────────────── */

const HORAS = ['10:00', '11:00', '12:00', '18:00', '19:00', '20:00']

/** Ocupado "de mentira" pero estable: en la versión real viene del Google Calendar del vecino. */
function ocupado(seed: string): boolean {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % 3 === 0
}

function Servicio({ negocio, vecino, ofertas }: Props) {
  const now = useNow()
  const [comprador, setComprador] = useStoredState<Comprador>('bv:comprador', { nombre: '', depto: '' })
  const [servicioId, setServicioId] = useState(ofertas[0]?.id)
  const dias = useMemo(() => {
    const out: Date[] = []
    for (let i = 0; out.length < 6 && i < 10; i++) {
      const d = new Date(now)
      d.setDate(now.getDate() + i)
      d.setHours(0, 0, 0, 0)
      if (d.getDay() !== 0) out.push(d)
    }
    return out
  }, [now])
  const [diaIdx, setDiaIdx] = useState(0)
  const [hora, setHora] = useState<string | null>(null)

  const dia = dias[diaIdx]
  const slots = HORAS.map((h) => {
    const [hh, mm] = h.split(':').map(Number)
    const t = new Date(dia)
    t.setHours(hh, mm)
    const pasado = t.getTime() < now.getTime() + 60 * 60 * 1000
    return { h, libre: !pasado && !ocupado(`${negocio.id}${dia.toDateString()}${h}`) }
  })

  const servicio = ofertas.find((o) => o.id === servicioId)
  const cuando = hora ? `${DIAS_LARGOS[dia.getDay()]} ${dia.getDate()} a las ${hora}` : ''
  const vendedor = vecino?.nombre ?? negocio.nombre
  const mensaje = servicio && hora ? mensajeReserva(vendedor, comprador, `${servicio.nombre} (${precioTexto(servicio)})`, cuando) : ''

  return (
    <>
      <TopBar title={negocio.nombre} />
      <Hero negocio={negocio} cta="Agendar hora" href="#agenda" />
      <div className={s.layout}>
        <div className={s.main}>
          <NegocioIdentity negocio={negocio} vecino={vecino} />

          <section className={ui.section}>
            <h2 className={ui.h2}>Servicios</h2>
            <div role="radiogroup" aria-label="Elige un servicio" className={s.services}>
              {ofertas.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={o.id === servicioId}
                  className={s.service}
                  onClick={() => setServicioId(o.id)}
                >
                  <span className={s.serviceTop}>
                    <span className={ui.productName} style={{ fontSize: 20 }}>
                      {o.nombre}
                    </span>
                    <strong>{precioTexto(o)}</strong>
                  </span>
                  {o.descripcion && <span className={ui.meta}>{o.descripcion}</span>}
                </button>
              ))}
            </div>
          </section>
        </div>
        <aside className={s.aside} aria-label="Agenda">
          <section className={s.pedidoWrap} id="agenda">
            <div className={ui.bigCard}>
              <div>
                <h2 className={ui.h2}>Agenda una hora</h2>
                <span className={s.calNote}>
                  <Icon name="calendar" size={14} /> Solo ves horas libres
                </span>
              </div>

              <div className={s.days} role="radiogroup" aria-label="Día">
                {dias.map((d, i) => (
                  <button
                    key={d.toISOString()}
                    type="button"
                    role="radio"
                    aria-checked={i === diaIdx}
                    className={s.day}
                    onClick={() => {
                      setDiaIdx(i)
                      setHora(null)
                    }}
                  >
                    <span>{DIAS_CORTOS[d.getDay()]}</span>
                    <strong>{d.getDate()}</strong>
                  </button>
                ))}
              </div>

              <div className={s.slots} role="radiogroup" aria-label="Hora">
                {slots.map((sl) => (
                  <button
                    key={sl.h}
                    type="button"
                    role="radio"
                    aria-checked={hora === sl.h}
                    disabled={!sl.libre}
                    className={s.slot}
                    onClick={() => setHora(sl.h)}
                  >
                    {sl.h}
                    {!sl.libre && <span className="sr-only"> (ocupado)</span>}
                  </button>
                ))}
              </div>
              {slots.every((sl) => !sl.libre) && <p className={ui.hint}>Este día no quedan horas. Prueba otro.</p>}

              <CompradorFields value={comprador} onChange={setComprador} />

              {mensaje ? (
                <a className={ui.pillDark} href={waLink(negocio.whatsapp, mensaje)} target="_blank" rel="noreferrer">
                  Reservar {DIAS_CORTOS[dia.getDay()]} {dia.getDate()}, {hora}
                </a>
              ) : (
                <button type="button" className={ui.pillDark} disabled>
                  Elige una hora
                </button>
              )}
              <span className={ui.hint} style={{ textAlign: 'center' }}>
                Se envía por WhatsApp para que {vendedor} confirme.
              </span>
            </div>
          </section>
        </aside>
        <div className={s.extra}>
          <section className={ui.section}>
            <h2 className={ui.h2}>Sobre mí</h2>
            <p className={s.about}>{negocio.descripcion}</p>
          </section>

          <DemoBanner>
            Demo: las horas ocupadas son de ejemplo. En la versión real se leen del Google Calendar de cada vecino.{' '}
            <Link to="/" style={{ textDecoration: 'underline' }}>
              Volver al inicio
            </Link>
          </DemoBanner>
        </div>
      </div>
    </>
  )
}
