import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { DemoBanner, Disponibilidad, Footer, TopBar } from '../components/Bits'
import { Fachada } from '../components/Fachada'
import { Icon } from '../components/Icon'
import { Ilus, Tira } from '../components/Ilus'
import ui from '../components/ui.module.css'
import { getNegocioBySlug, getVecino, listOfertas } from '../data/api'
import type { Negocio, Oferta, Vecino } from '../data/types'
import { useData } from '../data/useData'
import { clp, precioTexto } from '../lib/format'
import { DIAS_CORTOS, DIAS_LARGOS, describirHorario, estadoVisible } from '../lib/horario'
import { useStoredState } from '../lib/storage'
import { useNow } from '../lib/useNow'
import { conAjustes, useVistaAfuera } from '../lib/vista'
import { type Comprador, mensajePedido, mensajeReserva, waLink } from '../lib/whatsapp'
import NotFound from './NotFound'
import s from './Negocio.module.css'

export default function NegocioPage() {
  const { slug = '' } = useParams()
  const afuera = useVistaAfuera()
  const state = useData(async () => {
    const negocio = await getNegocioBySlug(slug)
    if (!negocio) return null
    const [vecino, ofertas] = await Promise.all([getVecino(negocio.vecinoId), listOfertas(negocio.id)])
    return { negocio, vecino, ofertas }
  }, [slug])

  if (state.status === 'loading') return <div className={ui.page} />
  if (state.status === 'error' || !state.data) return <NotFound />

  const { vecino, ofertas } = state.data
  const negocio = conAjustes(state.data.negocio)
  if (afuera && negocio.visibilidad === 'edificio') return <SoloEdificio negocio={negocio} />
  return (
    <div className={ui.page} data-theme={negocio.estilo}>
      {negocio.tipo === 'venta' ? (
        <Tienda key={negocio.id} negocio={negocio} vecino={vecino} ofertas={ofertas} afuera={afuera} />
      ) : (
        <Servicio key={negocio.id} negocio={negocio} vecino={vecino} ofertas={ofertas} afuera={afuera} />
      )}
      <Footer />
    </div>
  )
}

interface Props {
  negocio: Negocio
  vecino?: Vecino
  ofertas: Oferta[]
  /** La está mirando alguien que no vive en el edificio (link público). */
  afuera: boolean
}

/* ───────────────────────── Vista de afuera ───────────────────────── */

/** Demo (mientras no hay login): botón para ver la vitrina como vecino/a o como alguien de afuera. */
function VistaDemo({ negocio, afuera }: { negocio: Negocio; afuera: boolean }) {
  const opciones = [
    { id: 'vecinos', label: 'Lo que ven tus vecinos', to: `/${negocio.slug}`, activo: !afuera },
    { id: 'afuera', label: 'Lo que ven de afuera', to: `/${negocio.slug}?vista=afuera`, activo: afuera },
  ]
  return (
    <div className={s.vista} role="note">
      <span className={s.vistaLabel}>Demo · ¿Quién está mirando?</span>
      <nav className={s.vistaSeg} aria-label="Ver la vitrina como">
        {opciones.map((o) => (
          <Link key={o.id} to={o.to} replace preventScrollReset className={s.vistaBtn} aria-current={o.activo ? 'page' : undefined}>
            {o.label}
          </Link>
        ))}
      </nav>
      <span className={s.vistaHint}>
        {afuera
          ? 'Desde afuera nunca se ve el depto, y el WhatsApp solo si el negocio lo deja visible.'
          : 'Tus vecinos ven todo: depto, WhatsApp y pedidos directos.'}
      </span>
    </div>
  )
}

/** Reemplaza el botón de WhatsApp cuando el negocio no lo muestra afuera. */
function ContactoAfuera({ negocio }: { negocio: Negocio }) {
  const ig = negocio.redes.instagram
  return (
    <>
      {ig ? (
        <a className={ui.bigBtn} href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer">
          <Icon name="instagram" /> Escribir por Instagram
        </a>
      ) : (
        <button type="button" className={ui.bigBtn} disabled>
          <Icon name="whatsapp" /> Pedidos solo dentro del edificio
        </button>
      )}
      <span className={ui.hint} style={{ textAlign: 'center' }}>
        {negocio.nombre} recibe pedidos por WhatsApp solo de sus vecinos.
      </span>
    </>
  )
}

/** Vitrina "Solo el edificio" abierta desde afuera: se pide entrar. */
function SoloEdificio({ negocio }: { negocio: Negocio }) {
  return (
    <div className={ui.page} data-theme="plataforma">
      <main className={ui.wrap} style={{ paddingTop: 40 }}>
        <div style={{ background: 'var(--paper)', borderRadius: 24, padding: '28px 24px', maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
          <span className={ui.eyebrow} style={{ color: 'var(--accion)' }}>
            Solo para vecinos
          </span>
          <h1 className={ui.h2} style={{ fontSize: 30 }}>
            {negocio.nombre} vende solo dentro de su edificio.
          </h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: 'var(--muted)' }}>Si vives ahí, entra con tu cuenta para ver la vitrina.</p>
          <Link to="/entrar" className={ui.bigBtn}>
            Entrar
          </Link>
          <div style={{ alignSelf: 'stretch', marginTop: 8 }}>
            <VistaDemo negocio={negocio} afuera />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function CompradorFields({ value, onChange, afuera }: { value: Comprador; onChange: (c: Comprador) => void; afuera: boolean }) {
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
      {!afuera && (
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
      )}
      <span className={ui.hint} style={{ gridColumn: '1 / -1' }}>
        {afuera ? 'Tu nombre va en el mensaje para que sepa quién eres.' : 'En la versión real esto sale de tu cuenta verificada.'}
      </span>
    </div>
  )
}

/* ───────────────────────── Tienda (ventas) ───────────────────────── */

function Tienda({ negocio, vecino, ofertas, afuera }: Props) {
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

  const promos = ofertas.filter((o) => o.esPromo)
  const porHorario = ofertas.filter((o) => o.modo === 'horario' && !o.esPromo)
  const siempre = ofertas.filter((o) => o.modo === 'siempre' && !o.esPromo)

  const lineas = ofertas
    .filter((o) => cart[o.id] && o.precio != null)
    .map((o) => ({ id: o.id, nombre: o.nombre, cantidad: cart[o.id], precio: o.precio as number, ok: estados.get(o.id)!.puedePedir }))
  const count = lineas.reduce((n, l) => n + l.cantidad, 0)
  const total = lineas.reduce((n, l) => n + l.cantidad * l.precio, 0)
  const vendedor = vecino?.nombre ?? negocio.nombre
  const verWhatsapp = !afuera || negocio.whatsappAfuera
  const mensaje = mensajePedido(vendedor, afuera ? { nombre: comprador.nombre, depto: '', afuera: true } : comprador, lineas)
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

  const fila = (o: Oferta) => {
    const e = estados.get(o.id)!
    const q = cart[o.id] ?? 0
    return (
      <div key={o.id} className={s.fila}>
        <span className={`${ui.tile} ${s.filaTile} ${e.puedePedir ? '' : ui.dim}`}>
          {o.foto ? <img src={o.foto} alt="" className={s.foto} /> : <Ilus kind={o.ilus} />}
        </span>
        <div className={s.filaBody}>
          <strong className={s.filaNombre}>{o.nombre}</strong>
          <span className={s.filaPrecio}>{precioTexto(o)}</span>
          <Disponibilidad estado={e} />
        </div>
        {e.puedePedir && q === 0 && (
          <button type="button" className={ui.addBtn} onClick={() => setQty(o.id, 1)} aria-label={`Agregar ${o.nombre} al pedido`}>
            <Icon name="plus" size={18} strokeWidth={2.4} /> Agregar
          </button>
        )}
        {e.puedePedir && q > 0 && (
          <span className={s.stepper}>
            <button type="button" onClick={() => setQty(o.id, q - 1)} aria-label={`Quitar uno de ${o.nombre}`}>
              <Icon name="minus" />
            </button>
            <span aria-live="polite">{q}</span>
            <button type="button" onClick={() => setQty(o.id, q + 1)} aria-label={`Agregar uno de ${o.nombre}`}>
              <Icon name="plus" />
            </button>
          </span>
        )}
      </div>
    )
  }

  return (
    <>
      <TopBar
        right={
          <a href="#pedido" className={ui.softBtn}>
            <Icon name="bag" size={18} /> Tu pedido {count > 0 && <span className={ui.badge}>{count}</span>}
          </a>
        }
      />
      <main className={`${ui.wrap} ${s.layout}`}>
        <div className={s.main}>
          <VistaDemo negocio={negocio} afuera={afuera} />
          <Fachada negocio={negocio} vecino={vecino} afuera={afuera} />

          {promos.map((o) => {
            const e = estados.get(o.id)!
            return (
              <div key={o.id} className={s.promo}>
                <div className={s.promoText}>
                  <span className={ui.eyebrow}>Promo · {o.promoNota ?? 'esta semana'}</span>
                  <span className={s.promoNombre}>{o.nombre}</span>
                  {o.precio != null && <span className={s.promoPrecio}>{clp(o.precio)}</span>}
                </div>
                {e.puedePedir ? (
                  <button type="button" className={s.promoBtn} onClick={() => setQty(o.id, (cart[o.id] ?? 0) + 1)}>
                    <Icon name="plus" size={18} strokeWidth={2.4} /> Agregar
                  </button>
                ) : (
                  <span className={s.promoOff}>{e.label}</span>
                )}
              </div>
            )
          })}

          {porHorario.length > 0 && (
            <section className={ui.section}>
              <div className={ui.sectionHead}>
                <h2 className={ui.h2}>Por horario</h2>
                {porHorario[0].horario && <span className={ui.meta}>{describirHorario(porHorario[0].horario)}</span>}
              </div>
              <div className={s.filas}>{porHorario.map(fila)}</div>
            </section>
          )}

          {siempre.length > 0 && (
            <section className={ui.section}>
              <div className={ui.sectionHead}>
                <h2 className={ui.h2}>Siempre hay</h2>
              </div>
              <div className={s.filas}>{siempre.map(fila)}</div>
            </section>
          )}

          <section className={ui.section}>
            <div className={ui.sectionHead}>
              <h2 className={ui.h2}>Sobre la tienda</h2>
            </div>
            <p className={s.about}>{negocio.descripcion}</p>
          </section>
        </div>

        <aside className={s.aside} aria-label="Tu pedido">
          <section id="pedido" className={s.panel}>
            <span className={s.panelTira}>
              <Tira />
            </span>
            <div className={s.panelBody}>
              <div className={ui.sectionHead} style={{ padding: 0 }}>
                <h2 className={ui.h2}>Tu pedido</h2>
                <span className={ui.meta}>{count === 1 ? '1 producto' : `${count} productos`}</span>
              </div>

              {lineas.length === 0 && <p className={ui.hint}>Toca «Agregar» en lo que quieras y aparece acá.</p>}

              {lineas.map((l) => (
                <div key={l.id} className={s.linea}>
                  <span>
                    {l.cantidad} × {l.nombre}
                    {!l.ok && <span className={s.lineaOff}> (ya no hay)</span>}
                  </span>
                  <strong>{clp(l.precio * l.cantidad)}</strong>
                </div>
              ))}

              <div className={s.total}>
                <span>Total</span>
                <span className={s.totalNum}>{clp(total)}</span>
              </div>

              {verWhatsapp && (
                <>
                  <CompradorFields value={comprador} onChange={setComprador} afuera={afuera} />

                  <div className={s.preview}>
                    <span className={s.previewLabel}>Este es el mensaje que le llega a {vendedor}:</span>
                    <div className={s.bubble}>{mensaje}</div>
                  </div>
                </>
              )}

              {!verWhatsapp ? (
                <ContactoAfuera negocio={negocio} />
              ) : hayNoDisponible ? (
                <>
                  <p className={ui.hint}>Saca lo que ya no hay antes de enviar.</p>
                  <button type="button" className={ui.bigBtn} disabled>
                    <Icon name="whatsapp" /> Pedir por WhatsApp
                  </button>
                </>
              ) : (
                <a className={ui.bigBtn} href={waLink(negocio.whatsapp, mensaje)} target="_blank" rel="noreferrer">
                  <Icon name="whatsapp" /> {count ? 'Pedir por WhatsApp' : 'Escribir por WhatsApp'}
                </a>
              )}
              {verWhatsapp && (
                <span className={ui.hint} style={{ textAlign: 'center' }}>
                  El pago y la entrega los conversas directo con {afuera ? vendedor : 'tu vecino'}.
                </span>
              )}
              {count > 0 && (
                <button type="button" className={s.vaciar} onClick={() => setCart({})}>
                  Vaciar pedido
                </button>
              )}
            </div>
          </section>
        </aside>
      </main>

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

function Servicio({ negocio, vecino, ofertas, afuera }: Props) {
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
  const verWhatsapp = !afuera || negocio.whatsappAfuera
  const quien = afuera ? { nombre: comprador.nombre, depto: '', afuera: true } : comprador
  const mensaje = servicio && hora ? mensajeReserva(vendedor, quien, `${servicio.nombre} (${precioTexto(servicio)})`, cuando) : ''

  return (
    <>
      <TopBar
        right={
          <a href="#agenda" className={ui.softBtn}>
            <Icon name="calendar" size={18} /> Agendar
          </a>
        }
      />
      <main className={`${ui.wrap} ${s.layout}`}>
        <div className={s.main}>
          <VistaDemo negocio={negocio} afuera={afuera} />
          <Fachada negocio={negocio} vecino={vecino} afuera={afuera} />

          <section className={ui.section}>
            <div className={ui.sectionHead}>
              <h2 className={ui.h2}>Servicios</h2>
              <span className={ui.meta}>elige uno para agendar</span>
            </div>
            <div role="radiogroup" aria-label="Elige un servicio" className={s.filas}>
              {ofertas.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={o.id === servicioId}
                  className={s.servicio}
                  onClick={() => setServicioId(o.id)}
                >
                  <span className={`${ui.tile} ${s.servicioTile}`}>
                    <Ilus kind={o.ilus} />
                  </span>
                  <span className={s.filaBody}>
                    <strong className={s.filaNombre}>{o.nombre}</strong>
                    <span className={s.filaPrecio}>{precioTexto(o)}</span>
                    {o.descripcion && <span className={ui.meta}>{o.descripcion}</span>}
                  </span>
                  <span className={s.radioDot} aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          <section className={ui.section}>
            <div className={ui.sectionHead}>
              <h2 className={ui.h2}>Sobre mí</h2>
            </div>
            <p className={s.about}>{negocio.descripcion}</p>
            <DemoBanner>Demo: las horas ocupadas son de ejemplo. En la versión real se leen del Google Calendar de cada vecino.</DemoBanner>
          </section>
        </div>

        <aside className={s.aside} aria-label="Agenda">
          <section id="agenda" className={s.panel}>
            <span className={s.panelTira}>
              <Tira />
            </span>
            <div className={s.panelBody}>
              <div>
                <h2 className={ui.h2}>Agenda una hora</h2>
                <span className={s.calNote}>
                  <Icon name="calendar" size={14} /> Solo ves las horas libres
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

              {verWhatsapp && <CompradorFields value={comprador} onChange={setComprador} afuera={afuera} />}

              {!verWhatsapp ? (
                <ContactoAfuera negocio={negocio} />
              ) : mensaje ? (
                <a className={ui.bigBtn} href={waLink(negocio.whatsapp, mensaje)} target="_blank" rel="noreferrer">
                  <Icon name="whatsapp" /> Reservar {DIAS_CORTOS[dia.getDay()]} {dia.getDate()}, {hora}
                </a>
              ) : (
                <button type="button" className={ui.bigBtn} disabled>
                  Elige una hora
                </button>
              )}
              {verWhatsapp && (
                <span className={ui.hint} style={{ textAlign: 'center' }}>
                  Se envía por WhatsApp para que {vendedor} confirme.
                </span>
              )}
            </div>
          </section>
        </aside>
      </main>
    </>
  )
}
