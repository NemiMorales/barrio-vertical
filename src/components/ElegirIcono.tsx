import { Link } from 'react-router'
import type { IlusKind } from '../data/types'
import { Ilus } from './Ilus'
import ui from './ui.module.css'
import s from './ElegirIcono.module.css'

/** Íconos básicos, con su nombre para quien usa lector de pantalla. */
export const ICONOS: { id: IlusKind; nombre: string }[] = [
  { id: 'pan', nombre: 'Pan' },
  { id: 'empanada', nombre: 'Empanada' },
  { id: 'sopaipilla', nombre: 'Sopaipilla' },
  { id: 'cupcake', nombre: 'Pastel' },
  { id: 'helado', nombre: 'Helado' },
  { id: 'papas', nombre: 'Papas fritas' },
  { id: 'jugo', nombre: 'Jugo' },
  { id: 'bebida', nombre: 'Bebida' },
  { id: 'termo', nombre: 'Café o té' },
  { id: 'tabla', nombre: 'Picoteo' },
  { id: 'bolsa', nombre: 'Almacén' },
  { id: 'regalo', nombre: 'Regalo' },
  { id: 'vela', nombre: 'Vela' },
  { id: 'planta', nombre: 'Planta' },
  { id: 'ovillo', nombre: 'Tejido' },
  { id: 'esmalte', nombre: 'Belleza' },
  { id: 'limpieza', nombre: 'Limpieza' },
  { id: 'casa', nombre: 'Hogar' },
  { id: 'notebook', nombre: 'Computación' },
  { id: 'cargador', nombre: 'Cargador' },
  { id: 'pila', nombre: 'Pilas' },
  { id: 'bici', nombre: 'Bicicleta' },
  { id: 'tarot', nombre: 'Tarot' },
]

/** Elegir un ícono cuando no hay logo o foto. Con «Ninguno» se vuelve a lo de siempre (iniciales o el del color). */
export function ElegirIcono({ valor, onCambio, ninguno = 'Ninguno' }: { valor: IlusKind | null; onCambio: (v: IlusKind | null) => void; ninguno?: string }) {
  return (
    <div className={s.caja}>
      <div className={s.grilla} role="radiogroup" aria-label="Ícono">
        <button type="button" role="radio" aria-checked={valor === null} className={s.icono} onClick={() => onCambio(null)}>
          <span className={s.ninguno}>{ninguno}</span>
        </button>
        {ICONOS.map((i) => (
          <button key={i.id} type="button" role="radio" aria-checked={valor === i.id} aria-label={i.nombre} title={i.nombre} className={s.icono} onClick={() => onCambio(i.id)}>
            <Ilus kind={i.id} color="var(--accion)" />
          </button>
        ))}
      </div>
      <span className={ui.hint}>
        ¿No está el que necesitas? <Link to="/soporte?tipo=icono">Pide un ícono</Link> y lo sumamos.
      </span>
    </div>
  )
}
