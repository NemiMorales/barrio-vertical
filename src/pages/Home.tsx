import { useState } from 'react'
import { Link } from 'react-router'
import { Disponibilidad, Footer } from '../components/Bits'
import { Icon, type IconName } from '../components/Icon'
import { Edificio, Ilus, Logo, Sparkle, Tira } from '../components/Ilus'
import ui from '../components/ui.module.css'
import { getCondominio, listAvisos, listNegocios, listOfertas, listVecinos } from '../data/api'
import type { Negocio } from '../data/types'
import { useData } from '../data/useData'
import { clp, precioTexto } from '../lib/format'
import { estadoVisible } from '../lib/horario'
import { useNow } from '../lib/useNow'
import { waLink } from '../lib/whatsapp'
import s from './Home.module.css'

type Filtro = 'comida' | 'compras' | 'servicios' | 'regalos'

const FILTROS: { id: Filtro; label: string; icon: IconName; color: string }[] = [
  { id: 'comida', label: 'Comida', icon: 'pot', color: '#B4553B' },
  { id: 'compras', label: 'Compras', icon: 'basket', color: '#5C6B45' },
  { id: 'servicios', label: 'Servicios', icon: 'wrench', color: '#2B5B6C' },
  { id: 'regalos', label: 'Regalos y feria', icon: 'gift', color: '#B4553B' },
]

const norm = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const deptoTexto = (d?: string) => (d ? (/^\d/.test(d) ? `Depto ${d}` : d) : '')

export default function Home() {
  const state = useData(() => Promise.all([getCondominio(), listNegocios(), listOfertas(), listAvisos(), listVecinos()]), [])
  const [filtro, setFiltro] = useState<Filtro | null>(null)
  const [q, setQ] = useState('')
  const now = useNow()

  const [condominio, negocios, ofertas, avisos, vecinos] = state.status === 'ok' ? state.data : [undefined, [], [], [], []]
  const negocioById = new Map(negocios.map((n) => [n.id, n]))
  const vecinoById = new Map(vecinos.map((v) => [v.id, v]))

  const query = norm(q.trim())
  const filtrando = Boolean(filtro || query)

  const matchFiltro = (n: Negocio) =>
    !filtro ||
    (filtro === 'comida' && n.categoriaId === 'comida') ||
    (filtro === 'compras' && n.tipo === 'venta' && n.categoriaId !== 'comida') ||
    (filtro === 'servicios' && n.tipo === 'servicio')
  const matchQuery = (n: Negocio) =>
    !query ||
    norm(n.nombre).includes(query) ||
    norm(n.bajada).includes(query) ||
    ofertas.some((o) => o.negocioId === n.id && norm(o.nombre).includes(query))

  const vitrinas = filtro === 'regalos' ? [] : negocios.filter((n) => matchFiltro(n) && matchQuery(n))
  const avisosVisibles =
    filtro && filtro !== 'regalos' ? [] : avisos.filter((a) => !query || norm(a.titulo + ' ' + a.descripcion).includes(query))
  const total = vitrinas.length + avisosVisibles.length

  const ahora = ofertas
    .filter((o) => o.modo === 'horario')
    .map((o) => ({ o, n: negocioById.get(o.negocioId)!, e: estadoVisible(o, now) }))
    .sort((a, b) => Number(b.e.puedePedir) - Number(a.e.puedePedir))
    .slice(0, 4)

  const promoOferta = ofertas.find((x) => x.esPromo && estadoVisible(x, now).puedePedir) ?? ofertas.find((x) => x.esPromo)
  const promoNegocio = promoOferta && negocioById.get(promoOferta.negocioId)

  return (
    <div className={ui.page} data-theme="plataforma">
      <header className={`${ui.wrap} ${s.header}`}>
        <Link to="/" className={s.brand} aria-label="Barrio Vertical, inicio">
          <Logo size={42} />
          <span className={s.brandText}>
            <span className={s.brandName}>
              Barrio Vertical<span className={s.dot}>.</span>
            </span>
            <span className={ui.meta}>{condominio?.nombre ?? ' '}</span>
          </span>
        </Link>
        <nav className={s.topNav} aria-label="Principal">
          <a href="#vecinos">Negocios</a>
          <a href="#entre-vecinos">Entre vecinos</a>
          <Link to="/como-vender" className={s.topNavCta}>
            Publica tu negocio
          </Link>
        </nav>
        <Link to="/entrar" className={ui.outlineBtn}>
          <Icon name="user" size={18} /> Entrar
        </Link>
      </header>

      <main className={ui.wrap}>
        <section className={s.hero}>
          <div className={s.heroText}>
            <span className={s.hello}>Hola, vecina o vecino</span>
            <h1 className={s.h1}>Lo que necesitas, a unos pisos de distancia.</h1>
            <p className={s.lead}>Un edificio lleno de pequeños negocios: comida, compras y servicios de tus vecinos.</p>
          </div>
          <div className={s.heroArt}>
            <Edificio />
          </div>
          <form className={s.search} role="search" onSubmit={(e) => e.preventDefault()}>
            <Icon name="search" />
            <input
              type="search"
              aria-label="¿Qué estás buscando?"
              placeholder="¿Qué estás buscando?"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button type="submit" className={s.searchBtn}>
              Buscar
            </button>
          </form>
        </section>

        <div className={s.filtros} role="group" aria-label="Filtrar por tipo">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={s.filtro}
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(filtro === f.id ? null : f.id)}
            >
              <span className={s.filtroIcon} style={{ color: f.color }}>
                <Icon name={f.icon} size={22} />
              </span>
              {f.label}
            </button>
          ))}
        </div>

        {filtrando && (
          <p className={s.filtroInfo} aria-live="polite">
            {total} resultado{total === 1 ? '' : 's'}
            {query ? ` para «${q.trim()}»` : ''}.{' '}
            <button
              type="button"
              className={s.linkBtn}
              onClick={() => {
                setFiltro(null)
                setQ('')
              }}
            >
              Ver todo
            </button>
          </p>
        )}

        {!filtrando && ahora.length > 0 && (
          <section className={ui.section}>
            <div className={ui.sectionHead}>
              <h2 className={ui.h2}>{ahora.some((a) => a.e.puedePedir) ? 'Disponible ahora' : 'Por horario'}</h2>
              <span className={ui.meta}>se actualiza solo</span>
            </div>
            <div className={s.ahoraGrid}>
              {ahora.map(({ o, n, e }) => (
                <Link key={o.id} to={`/${n.slug}`} className={s.row} data-theme={n.estilo}>
                  <span className={`${ui.tile} ${s.rowTile} ${e.puedePedir ? '' : ui.dim}`}>
                    <Ilus kind={o.ilus} />
                  </span>
                  <span className={s.rowBody}>
                    <strong className={s.rowName}>{o.nombre}</strong>
                    <span className={ui.meta}>
                      {n.nombre} · {deptoTexto(vecinoById.get(n.vecinoId)?.depto)}
                    </span>
                    <span className={s.rowBottom}>
                      <strong>{precioTexto(o)}</strong>
                      <Disponibilidad estado={e} />
                    </span>
                  </span>
                  <span className={s.chev}>
                    <Icon name="chevron" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {!filtrando && promoOferta && promoNegocio && (
          <section className={ui.section}>
            <div className={s.cartelMarco}>
              <div className={s.cartel}>
                <span className={s.clavo} aria-hidden="true" />
                <span className={`${ui.eyebrow} ${s.cartelEyebrow}`}>
                  <Sparkle /> Cartel de la semana
                </span>
                <span className={s.cartelTitulo}>{promoOferta.nombre}</span>
                <span className={s.cartelSub}>
                  {promoNegocio.nombre} · {deptoTexto(vecinoById.get(promoNegocio.vecinoId)?.depto)}
                  {promoOferta.promoNota ? (
                    <>
                      <br />
                      {promoOferta.promoNota}
                    </>
                  ) : null}
                </span>
                <span className={s.tiza} aria-hidden="true" />
                {promoOferta.precio != null && (
                  <span className={s.etiqueta}>
                    <span className={s.hoyo} aria-hidden="true" />
                    {clp(promoOferta.precio)}
                  </span>
                )}
                <Link to={`/${promoNegocio.slug}`} className={s.cartelBtn}>
                  Ver la tienda <Icon name="arrow" size={18} />
                </Link>
                <span className={s.cartelArt} aria-hidden="true">
                  {promoOferta.ilus !== 'bebida' && (
                    <span className={s.cartelBebida}>
                      <Ilus kind="bebida" color="#C49F72" />
                    </span>
                  )}
                  <span className={s.cartelProducto}>
                    <Ilus kind={promoOferta.ilus} color="#B4553B" />
                  </span>
                </span>
              </div>
            </div>
          </section>
        )}

        {vitrinas.length > 0 && (
          <section className={ui.section} id="vecinos">
            <div className={ui.sectionHead}>
              <h2 className={ui.h2}>{filtrando ? 'Negocios' : 'Conoce a tus vecinos'}</h2>
              <span className={ui.meta}>{vitrinas.length} en el edificio</span>
            </div>
            <div className={s.puestos}>
              {vitrinas.map((n) => (
                <Link key={n.id} to={`/${n.slug}`} className={s.puesto} data-theme={n.estilo}>
                  <span className={s.puestoTira}>
                    <Tira />
                  </span>
                  <span className={s.puestoBody}>
                    <span className={`${ui.tile} ${s.puestoTile}`}>
                      <span className={s.puestoArt}>
                        <Ilus kind={n.ilus} />
                      </span>
                    </span>
                    <span className={s.puestoName}>{n.nombre}</span>
                    <span className={s.puestoQue}>{n.bajada}</span>
                    <span className={s.puestoDepto}>{deptoTexto(vecinoById.get(n.vecinoId)?.depto)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {avisosVisibles.length > 0 && (
          <section className={ui.section} id="entre-vecinos">
            <div className={ui.sectionHead}>
              <h2 className={ui.h2}>Entre vecinos</h2>
              <span className={ui.meta}>feria y regalos</span>
            </div>
            <div className={s.avisos}>
              {avisosVisibles.map((a) => {
                const v = vecinoById.get(a.vecinoId)
                const msg = `Hola ${v?.nombre ?? ''}, vi tu aviso "${a.titulo}" en Barrio Vertical. ¿Sigue disponible?`
                return (
                  <a
                    key={a.id}
                    href={waLink('56900000000', msg)}
                    target="_blank"
                    rel="noreferrer"
                    className={s.aviso}
                    data-theme={a.tipo === 'regalo' ? 'pro' : 'botanica'}
                  >
                    <span className={`${ui.tile} ${s.avisoTile}`}>
                      <span className={s.avisoArt}>
                        <Ilus kind={a.ilus} />
                      </span>
                    </span>
                    <span className={s.avisoTipo}>{a.tipo === 'regalo' ? 'Te lo regalo' : 'Feria'}</span>
                    <strong className={s.avisoTitulo}>
                      {a.titulo}
                      {a.precio != null ? ` · ${clp(a.precio)}` : ''}
                    </strong>
                    <span className={ui.meta}>
                      {deptoTexto(v?.depto)} · {a.descripcion}
                    </span>
                    <span className={s.avisoCta}>
                      <Icon name="whatsapp" size={16} /> Preguntar por WhatsApp
                    </span>
                  </a>
                )
              })}
            </div>
          </section>
        )}

        {state.status === 'ok' && filtrando && total === 0 && (
          <p className={s.vacio}>No encontramos nada con eso. Prueba con otra palabra o toca «Ver todo».</p>
        )}
      </main>

      <Footer />

      <nav className={s.bottomNav} aria-label="Navegación principal">
        <Link to="/" className={s.navItem} aria-current="page">
          <span className={s.navIcon}>
            <Icon name="home" />
          </span>
          Inicio
        </Link>
        <a href="#vecinos" className={s.navItem}>
          <span className={s.navIcon}>
            <Icon name="store" />
          </span>
          Negocios
        </a>
        <a href="#entre-vecinos" className={s.navItem}>
          <span className={s.navIcon}>
            <Icon name="heart" />
          </span>
          Comunidad
        </a>
        <Link to="/panel" className={s.navItem}>
          <span className={s.navIcon}>
            <Icon name="user" />
          </span>
          Mi negocio
        </Link>
      </nav>
    </div>
  )
}
