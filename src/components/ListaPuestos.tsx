import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { listVitrinasPublicas, miPerfil } from '../data/api'
import { estiloInfo } from '../data/estilos'
import type { Negocio } from '../data/types'
import { useData } from '../data/useData'
import { useSesion } from '../lib/supabase'
import s from '../pages/Inicio.module.css'
import { Icon, type IconName } from './Icon'
import { Ilus, Tira } from './Ilus'

type Filtro = 'comida' | 'compras' | 'servicios'

const FILTROS: { id: Filtro; label: string; icono: IconName }[] = [
  { id: 'comida', label: 'Comida', icono: 'pot' },
  { id: 'compras', label: 'Compras', icono: 'basket' },
  { id: 'servicios', label: 'Servicios', icono: 'wrench' },
]

const pasaFiltro = (n: Negocio, f: Filtro | null) =>
  !f ||
  (f === 'comida' && n.categoriaId === 'comida') ||
  (f === 'compras' && n.tipo === 'venta' && n.categoriaId !== 'comida') ||
  (f === 'servicios' && n.tipo === 'servicio')

/** Los puestos del edificio con filtros. Lo que le gusta a cada persona aparece primero. */
export function ListaPuestos({ titulo, siVacio }: { titulo: string; siVacio?: string }) {
  const sesion = useSesion()
  const [gustos, setGustos] = useState<string[]>([])
  useEffect(() => {
    if (sesion) miPerfil().then((p) => setGustos(p?.gustos ?? []), () => setGustos([]))
  }, [sesion])
  const vitrinas = useData(() => listVitrinasPublicas(), [sesion?.user.id])
  const [filtro, setFiltro] = useState<Filtro | null>(null)
  const todas = (vitrinas.status === 'ok' ? vitrinas.data : [])
    .slice()
    .sort((a, b) => Number(gustos.includes(b.categoriaId)) - Number(gustos.includes(a.categoriaId)))
  const lista = todas.filter((n) => pasaFiltro(n, filtro))

  if (todas.length === 0) {
    if (!siVacio) return null
    return (
      <section id="vitrinas" className={s.seccion}>
        <h2 className={s.h2}>{titulo}</h2>
        <p className={s.texto}>{vitrinas.status === 'loading' ? 'Cargando las vitrinas…' : siVacio}</p>
      </section>
    )
  }

  return (
    <section id="vitrinas" className={s.seccion}>
      <h2 className={s.h2}>{titulo}</h2>
      <div className={s.filtros} role="group" aria-label="Filtrar vitrinas">
        {FILTROS.map((f) => (
          <button key={f.id} type="button" className={s.filtro} aria-pressed={filtro === f.id} onClick={() => setFiltro(filtro === f.id ? null : f.id)}>
            <Icon name={f.icono} size={20} /> {f.label}
          </button>
        ))}
      </div>
      {lista.length === 0 && <p className={s.texto}>No hay vitrinas en esta categoría todavía.</p>}
      <div className={s.puestos}>
        {lista.map((n) => {
          const e = estiloInfo(n.estilo)
          return (
            <Link key={n.id} to={`/${n.slug}`} className={s.puesto} data-theme={n.estilo} style={{ background: e.fondo }}>
              <span className={s.puestoTira}>
                <Tira />
              </span>
              <span className={s.puestoArte} style={{ background: e.suave }}>
                <Ilus kind={n.ilus} />
              </span>
              <strong className={s.puestoNombre}>{n.nombre}</strong>
              <span className={s.texto}>{n.bajada}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
