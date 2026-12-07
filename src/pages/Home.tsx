import { useState } from 'react'
import { Link } from 'react-router'
import { Footer, StatusChip } from '../components/Bits'
import { Icon } from '../components/Icon'
import { Ilus, Sparkle } from '../components/Ilus'
import ui from '../components/ui.module.css'
import { getCondominio, listAvisos, listCategorias, listNegocios, listOfertas, listVecinos } from '../data/api'
import type { Aviso, Negocio } from '../data/types'
import { useData } from '../data/useData'
import { clp, precioTexto } from '../lib/format'
import { describirHorario, estadoVisible } from '../lib/horario'
import { waLink } from '../lib/whatsapp'
import { useNow } from '../lib/useNow'
import s from './Home.module.css'

type Tab = 'todo' | 'venta' | 'servicio' | 'pulgas' | 'regalo'

const TABS: { id: Tab; label: string; titulo: string }[] = [
  { id: 'todo', label: 'Todo', titulo: 'Vitrinas del edificio' },
  { id: 'venta', label: 'Ventas', titulo: 'Ventas' },
  { id: 'servicio', label: 'Servicios', titulo: 'Servicios' },
  { id: 'pulgas', label: 'Feria de las pulgas', titulo: 'Feria de las pulgas' },
  { id: 'regalo', label: 'Te lo regalo', titulo: 'Te lo regalo' },
]

const norm = (t: string) =>
  t
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export default function Home() {
  const state = useData(
    () => Promise.all([getCondominio(), listCategorias(), listNegocios(), listOfertas(), listAvisos(), listVecinos()]),
    [],
  )
  const [tab, setTab] = useState<Tab>('todo')
  const [cat, setCat] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const now = useNow()

  const data = state.status === 'ok' ? state.data : null
  const [condominio, categorias, negocios, ofertas, avisos, vecinos] = data ?? [undefined, [], [], [], [], []]

  const negocioById = new Map(negocios.map((n) => [n.id, n]))
  const vecinoById = new Map(vecinos.map((v) => [v.id, v]))

  const porHorario = ofertas
    .filter((o) => o.modo === 'horario')
    .map((o) => ({ o, n: negocioById.get(o.negocioId)!, e: estadoVisible(o, now) }))
    .sort((a, b) => Number(b.e.key === 'disponible') - Number(a.e.key === 'disponible'))

  const promoOferta = ofertas.find((x) => x.esPromo && estadoVisible(x, now).puedePedir) ?? ofertas.find((x) => x.esPromo)
  const promo = promoOferta ? { o: promoOferta, n: negocioById.get(promoOferta.negocioId)! } : null

  const query = norm(q.trim())
  const matchNegocio = (n: Negocio) =>
    !query ||
    norm(n.nombre).includes(query) ||
    norm(n.bajada).includes(query) ||
    ofertas.some((o) => o.negocioId === n.id && norm(o.nombre).includes(query))
  const matchAviso = (a: Aviso) => !query || norm(a.titulo).includes(query) || norm(a.descripcion).includes(query)

  const listaNegocios =
    tab === 'pulgas' || tab === 'regalo'
      ? []
      : negocios.filter((n) => (tab === 'todo' || n.tipo === tab) && (!cat || n.categoriaId === cat) && matchNegocio(n))
  const listaAvisos =
    tab === 'venta' || tab === 'servicio' || cat ? [] : avisos.filter((a) => (tab === 'todo' || a.tipo === tab) && matchAviso(a))

  const titulo = cat ? categorias.find((c) => c.id === cat)?.nombre : TABS.find((t) => t.id === tab)?.titulo

  return (
    <div className={ui.page} data-theme="plataforma">
      <header className={s.header}>
        <div className={s.brand}>
          <Ilus kind="casa" size={36} />
          <div>
            <div className={s.brandName}>Barrio Vertical</div>
            <div className={ui.meta}>{condominio?.nombre ?? ' '}</div>
          </div>
        </div>
        <nav className={s.topNav} aria-label="Principal">
          <a href="#vitrinas">Vitrinas</a>
          <a href="#vitrinas" onClick={() => setTab('servicio')}>
            Servicios
          </a>
          <a href="#vitrinas" onClick={() => setTab('regalo')}>
            Te lo regalo
          </a>
          <Link to="/panel" className={s.topNavCta}>
            Publica tu negocio
          </Link>
        </nav>
        <Link to="/panel" className={s.avatar} aria-label="Mi negocio">
          <Icon name="user" size={20} />
        </Link>
      </header>

      <div className={ui.heroWrap}>
        <div className={`${ui.hero} ${s.hero}`}>
          <span className={ui.eyebrow}>Solo vecinos verificados</span>
          <h1 className={`${ui.display} ${s.heroTitle}`}>
            Todo lo que se vende en <em style={{ color: 'var(--primary)' }}>tu edificio.</em>
          </h1>
          <Sparkle className={ui.heroSparkle} color="var(--accent)" />
          <div className={s.bubbles} aria-hidden="true">
            <span className={s.bubble}>
              <Ilus kind="papas" color="#C8362B" />
            </span>
            <span className={s.bubble}>
              <Ilus kind="vela" color="#2F4A3A" />
            </span>
            <span className={s.bubble}>
              <Ilus kind="notebook" color="#3346A8" />
            </span>
          </div>
          <label className={s.search}>
            <span className="sr-only">Buscar en el edificio</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Papas fritas, termos, velas…" />
            <span className={s.searchIcon} aria-hidden="true">
              <Icon name="search" size={18} strokeWidth={2.2} />
            </span>
          </label>
        </div>
      </div>

      <section className={ui.section}>
        <h2 className={ui.h2}>Categorías</h2>
        <div className={s.cats}>
          {categorias.map((c) => (
            <button
              key={c.id}
              type="button"
              className={s.cat}
              aria-pressed={cat === c.id}
              onClick={() => {
                setCat(cat === c.id ? null : c.id)
                if (tab === 'pulgas' || tab === 'regalo') setTab('todo')
              }}
            >
              <span className={s.catCircle} data-theme={c.paleta}>
                <Ilus kind={c.ilus} />
              </span>
              <span className={s.catLabel}>{c.nombre}</span>
            </button>
          ))}
        </div>
      </section>

      {porHorario.length > 0 && !query && (
        <section className={ui.section}>
          <div className={ui.sectionHead}>
            <h2 className={ui.h2}>Por horario</h2>
            <span className={ui.meta}>se publican solos</span>
          </div>
          <div className={ui.hScroll}>
            {porHorario.map(({ o, n, e }) => (
              <Link key={o.id} to={`/${n.slug}`} className={s.timeCard} data-theme={n.paleta}>
                <span className={`${ui.tile} ${s.timeTile} ${e.puedePedir ? '' : ui.dim}`}>
                  <Ilus kind={o.ilus} />
                </span>
                <span className={s.timeBody}>
                  <span className={s.timeTop}>
                    <strong>{o.nombre}</strong>
                    <strong>{precioTexto(o)}</strong>
                  </span>
                  <span className={ui.meta}>{o.horario && describirHorario(o.horario)}</span>
                  <StatusChip estado={e} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {promo && !query && (
        <div className={s.promoWrap}>
          <Link to={`/${promo.n.slug}`} className={s.promo}>
            <span className={s.promoEyebrow}>Promo de la semana</span>
            <span className={s.promoTitle}>{promo.o.nombre}</span>
            <span className={s.promoSub}>
              {promo.n.nombre}
              {promo.o.promoNota ? ` · ${promo.o.promoNota.toLowerCase()}` : ''}
            </span>
            <span className={s.promoCta}>
              Ver tienda <span aria-hidden="true">→</span>
            </span>
            {promo.o.precio != null && (
              <span className={s.promoBadge}>
                <small>solo</small>
                {clp(promo.o.precio)}
              </span>
            )}
          </Link>
        </div>
      )}

      <section className={ui.section} id="vitrinas">
        <div className={s.tabs} role="tablist" aria-label="Secciones">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={s.tab}
              onClick={() => {
                setTab(t.id)
                if (t.id === 'pulgas' || t.id === 'regalo') setCat(null)
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className={ui.sectionHead}>
          <h2 className={ui.h2}>{titulo}</h2>
          {cat && (
            <button type="button" className={s.clear} onClick={() => setCat(null)}>
              Quitar filtro
            </button>
          )}
        </div>

        {state.status === 'loading' && <p className={ui.meta}>Cargando…</p>}

        <div className={s.list}>
          {listaNegocios.map((n) => (
            <Link key={n.id} to={`/${n.slug}`} className={s.item} data-theme={n.paleta}>
              <span className={`${ui.tile} ${s.itemTile}`}>
                <Ilus kind={n.ilus} />
              </span>
              <span className={s.itemBody}>
                <span className={s.itemName}>{n.nombre}</span>
                <span className={ui.meta}>
                  {vecinoById.get(n.vecinoId)?.depto.replace(/^(\d)/, 'Depto $1')} · {n.bajada}
                </span>
              </span>
              <span className={ui.chipOutline}>{n.tipo === 'venta' ? 'Ventas' : 'Servicio'}</span>
            </Link>
          ))}

          {listaAvisos.map((a) => {
            const v = vecinoById.get(a.vecinoId)
            const msg = `Hola ${v?.nombre ?? ''}, vi tu aviso "${a.titulo}" en Barrio Vertical. ¿Sigue disponible?`
            return (
              <a
                key={a.id}
                href={waLink('56900000000', msg)}
                target="_blank"
                rel="noreferrer"
                className={s.item}
                data-theme={a.tipo === 'regalo' ? 'cielo' : 'oliva'}
              >
                <span className={`${ui.tile} ${s.itemTile}`}>
                  <Ilus kind={a.ilus} />
                </span>
                <span className={s.itemBody}>
                  <span className={s.itemName}>{a.titulo}</span>
                  <span className={ui.meta}>
                    {v ? `Depto ${v.depto}` : ''} · {a.precio != null ? clp(a.precio) : 'Gratis'} · {a.descripcion}
                  </span>
                </span>
                <span className={ui.chipOutline}>{a.tipo === 'regalo' ? 'Regalo' : 'Feria'}</span>
              </a>
            )
          })}
        </div>

        {state.status === 'ok' && listaNegocios.length + listaAvisos.length === 0 && (
          <p className={ui.meta}>No encontramos nada con ese filtro. Prueba con otra palabra.</p>
        )}
      </section>

      <nav className={s.nav} aria-label="Navegación principal">
        <div className={s.navInner}>
          <Link to="/" className={s.navActive} aria-current="page">
            <Icon name="home" size={18} /> Inicio
          </Link>
          <a href="#vitrinas" className={s.navBtn} aria-label="Ver vitrinas">
            <Icon name="search" />
          </a>
          <Link to="/panel" className={s.navBtn} aria-label="Publicar">
            <Icon name="plus" />
          </Link>
          <Link to="/panel" className={s.navBtn} aria-label="Mi negocio">
            <Icon name="user" />
          </Link>
        </div>
      </nav>
      <Footer />
    </div>
  )
}
