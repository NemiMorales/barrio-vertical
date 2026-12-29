import { useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { Ilus, Toldo } from './Ilus'
import ui from './ui.module.css'
import m from './Tutorial.module.css'
import s from '../pages/Formulario.module.css'

/** Miniaturas de las pantallas reales, una por paso. */
const MINIS: ReactNode[] = [
  <div className={m.pantalla} key="puesto">
    <div className={m.toldo}>
      <Toldo color="#C85A32" />
    </div>
    <div className={m.letrero}>
      <span className={m.iniciales}>PC</span>
      <div>
        <strong>Pan de Carmen</strong>
        <span>Pan amasado y queques, torre B</span>
      </div>
    </div>
    <div className={m.colores}>
      {['#C85A32', '#5B7A5E', '#C46D7E', '#2B5B6C', '#D49A2A'].map((c, i) => (
        <span key={c} style={{ background: c }} data-elegido={i === 0} />
      ))}
    </div>
  </div>,
  <div className={m.pantalla} key="horario">
    <strong className={m.rotulo}>¿Cuándo atiendes?</strong>
    <div className={m.dias}>
      {['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map((d, i) => (
        <span key={d} data-on={i < 6}>
          {d}
        </span>
      ))}
    </div>
    <div className={m.horas}>
      <span>
        <Icon name="clock" size={14} /> 10:00
      </span>
      <span className={m.a}>a</span>
      <span>
        <Icon name="clock" size={14} /> 19:00
      </span>
    </div>
    <span className={m.check}>
      <span data-on="true">
        <Icon name="check" size={12} strokeWidth={3} />
      </span>
      Atiendo festivos
    </span>
  </div>,
  <div className={m.pantalla} key="oferta">
    <div className={m.producto}>
      <div className={m.foto}>
        <Ilus kind="pan" color="#C85A32" />
        <span className={m.promo}>Promo</span>
      </div>
      <div className={m.prodTexto}>
        <strong>Pan amasado</strong>
        <span className={m.precio}>$2.500 la docena</span>
        <span className={m.quedan}>quedan 3</span>
      </div>
    </div>
  </div>,
  <div className={m.pantalla} key="whatsapp">
    <div className={m.burbuja}>Hola, quiero 2 docenas de pan amasado para hoy a las 18:00</div>
    <span className={m.wsp}>
      <Icon name="whatsapp" size={18} /> Pedir por WhatsApp
    </span>
  </div>,
]

const PASOS = [
  {
    titulo: 'Arma tu vitrina',
    texto: 'Ponle nombre, elige el color según lo que ofreces y deja tu WhatsApp. Es lo que verán tus vecinos al pasar por tu vitrina.',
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
    texto: 'Apenas guardas, tu vitrina queda a la vista. Los vecinos arman su pedido o eligen una hora y te escriben directo a tu WhatsApp.',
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
        <div className={m.mini} aria-hidden="true">
          {MINIS[i]}
        </div>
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
