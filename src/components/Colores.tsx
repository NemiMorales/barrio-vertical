import { ESTILOS } from '../data/estilos'
import type { Estilo } from '../data/types'
import s from '../pages/Formulario.module.css'

/** Elegir el color del puesto o del perfil. Marca el sugerido para la categoría. */
export function Colores({ valor, onCambio, sugerido }: { valor: Estilo; onCambio: (e: Estilo) => void; sugerido?: Estilo }) {
  return (
    <div className={s.colores} role="group" aria-label="Color">
      {ESTILOS.map((e) => (
        <button key={e.id} type="button" className={s.color} aria-pressed={valor === e.id} onClick={() => onCambio(e.id)}>
          <span className={s.colorMuestra} style={{ background: `linear-gradient(90deg, ${e.toldo} 60%, ${e.suave} 60%)` }} />
          <strong>{e.nombre}</strong>
          <span className={s.sugerido}>{sugerido === e.id ? 'Sugerido para tu categoría' : e.ideal}</span>
        </button>
      ))}
    </div>
  )
}
