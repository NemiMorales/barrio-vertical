import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Disponibilidad, Footer, TopBar } from '../components/Bits'
import { Fachada } from '../components/Fachada'
import { Icon } from '../components/Icon'
import { Ilus, Tira } from '../components/Ilus'
import ui from '../components/ui.module.css'
import { getNegocioBySlug, listOfertas, miPerfil, registrarPedidoWhatsapp, vitrinaDeAfuera, type Perfil } from '../data/api'
import type { Negocio, Oferta, Vecino } from '../data/types'
import { useData } from '../data/useData'
import { clp, precioTexto } from '../lib/format'
import { DIAS_CORTOS, DIAS_LARGOS, describirHorario, estadoVisible } from '../lib/horario'
import { feriado } from '../lib/festivos'
import { useStoredState } from '../lib/storage'
import { useSesion } from '../lib/supabase'
import { useNow } from '../lib/useNow'
import { type Comprador, mensajePedido, mensajeReserva, waLink } from '../lib/whatsapp'
import NotFound from './NotFound'
import s from './Negocio.module.css'

export default function NegocioPage() {
  const sesion = useSesion()
  const [perfil, setPerfil] = useState<Perfil | null | undefined>(undefined)
  useEffect(() => {
    if (sesion) miPerfil().then(setPerfil, () => setPerfil(null))
  }, [sesion])

  if (sesion === undefined || (sesion && perfil === undefined)) return <div className={ui.page} />
  // Tu nombre ya puesto en el mensaje: el del perfil o, si no tiene, el primero de Google.
  const nombreGoogle = ((sesion?.user.user_metadata?.full_name as string | undefined) ?? '').split(' ')[0]
  const tuNombre = perfil?.nombre?.trim() || nombreGoogle
  // Sin perfil (o sin sesión) se ve solo esta vitrina, sin WhatsApp: es el link para compartir.
  return <Puesto afuera={!sesion || !perfil} conSesion={Boolean(sesion)} tuNombre={tuNombre} />
}

/** En el link de afuera, en vez del pedido: cómo pedir si vives en el edificio. */
function PanelAfuera({ conSesion, nombre }: { conSesion: boolean; nombre: string }) {
  return (
    <aside className={s.aside} aria-label="Cómo pedir">
      <section id="pedir" className={s.panel}>
        <span className={s.panelTira}>
          <Tira />
        </span>
        <div className={s.panelBody}>
          <h2 className={ui.h2}>¿Vives en el edificio?</h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>
            {conSesion
              ? `Completa tu perfil con el código de tu edificio y podrás pedirle a ${nombre} y vitrinear las demás vitrinas.`
              : `Entra con Google y el código de tu edificio para pedirle a ${nombre} y vitrinear las demás vitrinas.`}
          </p>
          <Link to={conSesion ? '/perfil' : '/entrar'} className={ui.bigBtn}>
            {conSesion ? 'Completar mi perfil' : 'Entrar para pedir'}
          </Link>
        </div>
      </section>
    </aside>
  )
}

function Puesto({ afuera, conSesion, tuNombre }: { afuera: boolean; conSesion: boolean; tuNombre: string }) {
  const { slug = '' } = useParams()
  const state = useData(async () => {
    if (afuera) {
      const r = await vitrinaDeAfuera(slug)
      return r ? { ...r, vecino: undefined as Vecino | undefined } : null
    }
    const negocio = await getNegocioBySlug(slug)
    if (!negocio) return null
    const ofertas = await listOfertas(negocio)
    return { negocio, vecino: undefined as Vecino | undefined, ofertas }
  }, [slug, afuera])

  if (state.status === 'loading') return <div className={ui.page} />
  if (state.status === 'error' || !state.data) return <NotFound />

  const { negocio, vecino, ofertas } = state.data
  const props = { negocio, vecino, ofertas, afuera, conSesion, tuNombre }
  return (
    <div className={ui.page} data-theme={negocio.estilo}>
      {negocio.tipo === 'venta' ? <Tienda key={negocio.id} {...props} /> : <Servicio key={negocio.id} {...props} />}
      <Footer />
    </div>
  )
}

interface Props {
  negocio: Negocio
  vecino?: Vecino
  ofertas: Oferta[]
  afuera?: boolean
  conSesion?: boolean
  tuNombre?: string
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
        <span>
          Depto <span className={ui.hint}>(opcional)</span>
        </span>
        <input
          className={ui.input}
          value={value.depto}
          onChange={(e) => onChange({ ...value, depto: e.target.value })}
          placeholder="Ej: 504"
          inputMode="numeric"
        />
      </label>
      <span className={ui.hint} style={{ gridColumn: '1 / -1' }}>
        Tu nombre y tu depto van solo en el mensaje de WhatsApp. No se guardan ni se publican.
      </span>
    </div>
  )
}

/* ───────────────────────── Tienda (ventas) ───────────────────────── */

function Tienda({ negocio, vecino, ofertas, afuera = false, conSesion = false, tuNombre = '' }: Props) {
  const now = useNow()
  const [cart, setCart] = useStoredState<Record<string, number>>(`bv:carrito:${negocio.id}`, {})
  const [comprador, setComprador] = useStoredState<Comprador>('bv:comprador', { nombre: '', depto: '' })
  useEffect(() => {
    if (tuNombre && !comprador.nombre) setComprador({ ...comprador, nombre: tuNombre })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tuNombre])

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
        {!afuera && e.puedePedir && q === 0 && (
          <button type="button" className={ui.addBtn} onClick={() => setQty(o.id, 1)} aria-label={`Agregar ${o.nombre} al pedido`}>
            <Icon name="plus" size={18} strokeWidth={2.4} /> Agregar
          </button>
        )}
        {!afuera && e.puedePedir && q > 0 && (
          <span className={s.stepper}>
            <button type="button" onClick={() => setQty(o.id, q - 1)} aria-label={`Quitar uno de ${o.nombre}`}>
              <Icon name="minus" />
            </button>
            <span aria-live="polite">{q}</span>
            <button type="button" onClick={() => setQty(o.id, q + 1)} disabled={o.stock != null && q >= o.stock} aria-label={`Agregar uno de ${o.nombre}`}>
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
          afuera ? undefined : (
            <a href="#pedido" className={ui.softBtn}>
              <Icon name="bag" size={18} /> Tu pedido {count > 0 && <span className={ui.badge}>{count}</span>}
            </a>
          )
        }
      />
      <main className={`${ui.wrap} ${s.layout}`}>
        <div className={s.main}>
          <Fachada negocio={negocio} vecino={vecino} atencion={textoAtencion(negocio)} />

          {promos.map((o) => {
            const e = estados.get(o.id)!
            return (
              <div key={o.id} className={s.promo}>
                <div className={s.promoText}>
                  <span className={ui.eyebrow}>Promo · {o.promoNota ?? 'esta semana'}</span>
                  <span className={s.promoNombre}>{o.nombre}</span>
                  {o.precio != null && <span className={s.promoPrecio}>{clp(o.precio)}</span>}
                </div>
                {afuera ? null : e.puedePedir ? (
                  <button
                    type="button"
                    className={s.promoBtn}
                    onClick={() => setQty(o.id, Math.min((cart[o.id] ?? 0) + 1, o.stock ?? Infinity))}
                  >
                    <Icon name="plus" size={18} strokeWidth={2.4} /> Agregar
                  </button>
                ) : (
                  <span className={s.promoOff}>{e.label}</span>
                )}
              </div>
            )
          })}

          {ofertas.length === 0 && <Estantes />}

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

        </div>

        {afuera ? (
          <PanelAfuera conSesion={conSesion} nombre={negocio.nombre} />
        ) : (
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

              <CompradorFields value={comprador} onChange={setComprador} />

              <div className={s.preview}>
                <span className={s.previewLabel}>Este es el mensaje que le llega a {vendedor}:</span>
                <div className={s.bubble}>{mensaje}</div>
              </div>

              {ofertas.length === 0 ? (
                <p className={ui.hint}>Cuando {vendedor} suba sus productos, aquí armas tu pedido.</p>
              ) : hayNoDisponible ? (
                <>
                  <p className={ui.hint}>Saca lo que ya no hay antes de enviar.</p>
                  <button type="button" className={ui.bigBtn} disabled>
                    <Icon name="whatsapp" /> Pedir por WhatsApp
                  </button>
                </>
              ) : (
                <a
                  className={ui.bigBtn}
                  href={waLink(negocio.whatsapp, mensaje)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    registrarPedidoWhatsapp(
                      negocio.id,
                      count ? lineas.map((l) => `${l.cantidad} × ${l.nombre}`).join(', ') : 'Te escribieron sin armar pedido',
                      lineas.map((l) => ({ id: l.id, cantidad: l.cantidad })),
                    )
                  }
                >
                  <Icon name="whatsapp" /> {count ? 'Pedir por WhatsApp' : 'Escribir por WhatsApp'}
                </a>
              )}
              <span className={ui.hint} style={{ textAlign: 'center' }}>
                El pago y la entrega los conversas directo con {vendedor}.
              </span>
              {count > 0 && (
                <button type="button" className={s.vaciar} onClick={() => setCart({})}>
                  Vaciar pedido
                </button>
              )}
            </div>
          </section>
        </aside>
        )}
      </main>

      {!afuera && count > 0 && !pedidoVisible && (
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

/** Vitrina vacía: toldo, vidrio y repisas sin nada, con un letrero de «pronto». */
function VitrinaVacia() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <rect x="14" y="30" width="72" height="62" rx="4" fill="#fffdf9" />
      <path d="M10 18 H90 L94 34 H6 Z" fill="var(--toldo)" />
      <path d="M26 18 H38 L36 34 H22 Z M50 18 H62 L64 34 H50 Z M74 18 H86 L90 34 H78 Z" fill="#fff" opacity=".2" />
      <path d="M6 34 H94 V38 a5.9 4 0 0 1 -11.75 0 a5.9 4 0 0 1 -11.75 0 a5.9 4 0 0 1 -11.75 0 a5.9 4 0 0 1 -11.75 0 a5.9 4 0 0 1 -11.75 0 a5.9 4 0 0 1 -11.75 0 a5.9 4 0 0 1 -11.75 0 a5.9 4 0 0 1 -11.75 0 Z" fill="var(--toldo)" />
      <rect x="22" y="46" width="56" height="40" rx="3" fill="var(--soft)" />
      <path d="M27 67 L33 73 M66 49 L73 56" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <rect x="24" y="62" width="52" height="3" rx="1.5" fill="var(--wood, #c49f72)" />
      <rect x="24" y="76" width="52" height="3" rx="1.5" fill="var(--wood, #c49f72)" />
      <path d="M44 41 L50 46 L56 41" stroke="var(--primary-dark)" strokeWidth="1.5" fill="none" />
      <rect x="38" y="50" width="24" height="9" rx="2" fill="#fffdf9" stroke="var(--primary-dark)" strokeWidth="1.2" />
      <text x="50" y="56.8" textAnchor="middle" fontSize="6" fontWeight="700" fill="var(--primary-dark)" fontFamily="var(--font-body)">
        pronto
      </text>
      <rect x="10" y="90" width="80" height="4" rx="2" fill="var(--primary-dark)" opacity=".25" />
    </svg>
  )
}

/** Puesto sin nada publicado todavía. */
function Estantes() {
  return (
    <section className={s.estantes}>
      <span className={s.estantesArte} aria-hidden="true">
        <VitrinaVacia />
      </span>
      <div>
        <h2 className={ui.h2}>Estoy ordenando los estantes</h2>
        <p className={ui.meta}>Mi vitrina está casi lista. Vuelve en un ratito para ver lo que ofrezco.</p>
      </div>
    </section>
  )
}

function textoAtencion(n: Negocio): string {
  const dias = describirHorario({ dias: n.dias, desde: n.horaDesde ?? '', hasta: n.horaHasta ?? '' })
  const base = n.horaDesde && n.horaHasta ? dias : dias.split(' · ')[0]
  return `Atiende: ${base}${n.atiendeFestivos ? '' : ' · no atiende festivos'}`
}

const aMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const aHora = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

function Servicio({ negocio, vecino, ofertas, afuera = false, conSesion = false, tuNombre = '' }: Props) {
  const now = useNow()
  const [comprador, setComprador] = useStoredState<Comprador>('bv:comprador', { nombre: '', depto: '' })
  useEffect(() => {
    if (tuNombre && !comprador.nombre) setComprador({ ...comprador, nombre: tuNombre })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tuNombre])
  const [servicioId, setServicioId] = useState(ofertas[0]?.id)
  const dias = useMemo(() => {
    const out: Date[] = []
    for (let i = 0; out.length < 6 && i < 21; i++) {
      const d = new Date(now)
      d.setDate(now.getDate() + i)
      d.setHours(0, 0, 0, 0)
      if (!negocio.dias.includes(d.getDay())) continue
      if (!negocio.atiendeFestivos && feriado(d)) continue
      out.push(d)
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now.toDateString(), negocio.dias, negocio.atiendeFestivos])
  const [diaIdx, setDiaIdx] = useState(0)
  const [hora, setHora] = useState<string | null>(null)

  const dia = dias[Math.min(diaIdx, dias.length - 1)]
  const paso = negocio.atencionMin ?? 60
  const inicio = aMin(negocio.horaDesde ?? '10:00')
  const fin = aMin(negocio.horaHasta ?? '19:00')
  const slots: { h: string; libre: boolean }[] = []
  if (dia) {
    for (let m = inicio; m + paso <= fin && slots.length < 24; m += paso) {
      const t = new Date(dia)
      t.setHours(Math.floor(m / 60), m % 60)
      slots.push({ h: aHora(m), libre: t.getTime() >= now.getTime() + 60 * 60 * 1000 })
    }
  }
  const nombreAtencion = negocio.atencionNombre || 'Atención'
  const duracion = paso >= 60 ? `${paso / 60 === 1 ? '1 hora' : `${String(paso / 60).replace('.', ',')} horas`}` : `${paso} minutos`

  const servicio = ofertas.find((o) => o.id === servicioId)
  const cuando = hora && dia ? `${DIAS_LARGOS[dia.getDay()]} ${dia.getDate()} a las ${hora} (${nombreAtencion.toLowerCase()}, ${duracion})` : ''
  const vendedor = vecino?.nombre ?? negocio.nombre
  const mensaje = servicio && hora ? mensajeReserva(vendedor, comprador, `${servicio.nombre} (${precioTexto(servicio)})`, cuando) : ''

  return (
    <>
      <TopBar
        right={
          afuera ? undefined : (
            <a href="#agenda" className={ui.softBtn}>
              <Icon name="calendar" size={18} /> Agendar
            </a>
          )
        }
      />
      <main className={`${ui.wrap} ${s.layout}`}>
        <div className={s.main}>
          <Fachada negocio={negocio} vecino={vecino} atencion={textoAtencion(negocio)} />

          {ofertas.length === 0 ? (
            <Estantes />
          ) : (
          <section className={ui.section}>
            <div className={ui.sectionHead}>
              <h2 className={ui.h2}>Servicios</h2>
              {!afuera && <span className={ui.meta}>elige uno para agendar</span>}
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
          )}
        </div>

        {afuera ? (
          <PanelAfuera conSesion={conSesion} nombre={negocio.nombre} />
        ) : (
        <aside className={s.aside} aria-label="Agenda">
          <section id="agenda" className={s.panel}>
            <span className={s.panelTira}>
              <Tira />
            </span>
            <div className={s.panelBody}>
              <div>
                <h2 className={ui.h2}>Agenda: {nombreAtencion.toLowerCase()}</h2>
                <span className={s.calNote}>
                  <Icon name="calendar" size={14} /> Dura {duracion}
                </span>
                {negocio.atencionNota && <p className={ui.hint} style={{ margin: '8px 0 0' }}>{negocio.atencionNota}</p>}
              </div>

              {ofertas.length === 0 ? (
                <p className={ui.hint} style={{ margin: 0 }}>
                  Todavía no hay servicios para agendar. Cuando {vendedor} los suba, aquí eliges día y hora.
                </p>
              ) : (
              <>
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
              {dia && slots.every((sl) => !sl.libre) && <p className={ui.hint}>Este día no quedan horas. Prueba otro.</p>}
              {!dia && <p className={ui.hint}>Esta vitrina no tiene días de atención en las próximas semanas.</p>}

              <CompradorFields value={comprador} onChange={setComprador} />

              {mensaje && dia ? (
                <a
                  className={ui.bigBtn}
                  href={waLink(negocio.whatsapp, mensaje)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => registrarPedidoWhatsapp(negocio.id, `Reserva: ${servicio?.nombre ?? ''}, ${cuando}`)}
                >
                  <Icon name="whatsapp" /> Reservar {DIAS_CORTOS[dia.getDay()]} {dia.getDate()}, {hora}
                </a>
              ) : (
                <button type="button" className={ui.bigBtn} disabled>
                  Elige una hora
                </button>
              )}
              <span className={ui.hint} style={{ textAlign: 'center' }}>
                Se envía por WhatsApp para que {vendedor} confirme.
              </span>
              </>
              )}
            </div>
          </section>
        </aside>
        )}
      </main>
    </>
  )
}
