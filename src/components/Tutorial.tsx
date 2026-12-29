import { useState } from 'react'
import ui from './ui.module.css'
import s from '../pages/Formulario.module.css'

const PASOS = [
  {
    titulo: 'Arma tu puesto',
    texto: 'Ponle nombre, elige el color según lo que ofreces y deja tu WhatsApp. Es lo que verán tus vecinos al pasar por tu puesto.',
  },
  {
    titulo: 'Cuenta cuándo atiendes',
    texto: 'Marca los días y el horario, si atiendes festivos y, si das un servicio, cuánto dura cada atención o entrega.',
  },
  {
    titulo: 'Publica lo que ofreces',
    texto: 'Sube productos o servicios con foto y precio. Puedes indicar stock, marcar promociones y elegir en qué horario se muestran.',
  },
  {
    titulo: 'Recibe pedidos por WhatsApp',
    texto: 'Cuando la administración aprueba tu puesto, los vecinos arman su pedido o eligen una hora y te escriben directo a tu WhatsApp.',
  },
]

export function Tutorial({ onCerrar }: { onCerrar: () => void }) {
  const [i, setI] = useState(0)
  const ultimo = i === PASOS.length - 1
  const p = PASOS[i]
  return (
    <div className={s.velo} role="dialog" aria-modal="true" aria-labelledby="tutorial-titulo">
      <div className={s.modal}>
        <div className={s.pasos} aria-hidden="true">
          {PASOS.map((_, n) => (
            <span key={n} className={s.paso} data-activo={n <= i} />
          ))}
        </div>
        <span className={ui.hint}>
          Paso {i + 1} de {PASOS.length}
        </span>
        <h2 id="tutorial-titulo" className={s.h2}>
          {p.titulo}
        </h2>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>{p.texto}</p>
        <div className={s.modalAcciones}>
          <button type="button" className={s.textoBtn} onClick={onCerrar}>
            Saltar
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            {i > 0 && (
              <button type="button" className={ui.bigBtnOutline} onClick={() => setI(i - 1)}>
                Atrás
              </button>
            )}
            <button type="button" className={ui.bigBtn} onClick={() => (ultimo ? onCerrar() : setI(i + 1))} autoFocus>
              {ultimo ? 'Empezar' : 'Siguiente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
