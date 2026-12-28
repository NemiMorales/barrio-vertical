import { useState } from 'react'
import { Link } from 'react-router'
import { Footer, TopBar } from '../components/Bits'
import { Icon } from '../components/Icon'
import { Ilus, Toldo } from '../components/Ilus'
import ui from '../components/ui.module.css'
import type { IlusKind } from '../data/types'
import { waLink } from '../lib/whatsapp'
import s from './ComoVender.module.css'

/** WhatsApp de Barrio Vertical para quienes quieren su vitrina (variable de entorno en Vercel). */
const CONTACTO: string | undefined = import.meta.env.VITE_CONTACTO_WHATSAPP

const PASOS: { titulo: string; texto: string; ilus: IlusKind }[] = [
  {
    titulo: 'Avísanos que quieres tu vitrina',
    texto: 'Escribe al WhatsApp de Barrio Vertical o responde el mensaje del grupo del edificio. No necesitas crear cuenta ni clave.',
    ilus: 'casa',
  },
  {
    titulo: 'Confirmamos que vives acá',
    texto: 'Revisamos que tu número esté en el grupo del edificio y te dejamos la vitrina lista, normalmente el mismo día.',
    ilus: 'regalo',
  },
  {
    titulo: 'Arma tu vitrina',
    texto: 'Pon el nombre de tu negocio, elige uno de los 8 estilos según lo que vendes y tu link propio. Si tienes Instagram, pega el link de tu perfil.',
    ilus: 'bolsa',
  },
  {
    titulo: 'Publica como en WhatsApp',
    texto: 'Escribe qué vendes, pon el precio y elige una foto o un ícono. Dices si es para siempre, solo por hoy o con horario (por ejemplo, viernes de 20:00 a 00:00).',
    ilus: 'papas',
  },
  {
    titulo: 'Avisa si hay o se acabó',
    texto: 'Con un toque: Hay, Se acabó hoy o No hay. «Se acabó hoy» vuelve solo al día siguiente, no tienes que acordarte.',
    ilus: 'pan',
  },
  {
    titulo: 'Recibe pedidos por WhatsApp',
    texto: 'Tus vecinos arman su pedido y te llega un mensaje con su nombre, depto, lo que quieren y el total. El pago y la entrega los conversan directo.',
    ilus: 'bebida',
  },
  {
    titulo: 'Comparte tu link',
    texto: 'Comparte tu link en tus redes. En tu vitrina se ve lo que vendes y tu WhatsApp para pedidos, nunca tu depto.',
    ilus: 'notebook',
  },
]

const PREGUNTAS = [
  {
    q: '¿Cuánto cuesta?',
    a: 'Los primeros negocios del edificio (fundadores) tienen 3 meses gratis. Después es una cuota baja que se paga por semestre: [PRECIO].',
  },
  {
    q: '¿Y si no tengo negocio?',
    a: 'No necesitas nada de esto ni crear cuenta. Desde el inicio ves todas las vitrinas, pides por WhatsApp y usas la feria y «Te lo regalo».',
  },
  {
    q: '¿Puedo ofrecer servicios en vez de productos?',
    a: 'Sí. Las vitrinas de servicio tienen agenda: tus vecinos eligen día y hora libre y te llega la reserva por WhatsApp.',
  },
  {
    q: '¿Quién ve mis datos?',
    a: 'Tu depto no aparece en la página. Lo único que se muestra es tu WhatsApp, para que te lleguen los pedidos. Puedes pedir que bajemos tu vitrina cuando quieras.',
  },
]

export default function ComoVender() {
  const [copiado, setCopiado] = useState(false)

  async function compartir() {
    const url = window.location.href
    const data = { title: 'Cómo vender en Barrio Vertical', text: 'Así puedes tener tu vitrina en el edificio:', url }
    try {
      if (navigator.share) await navigator.share(data)
      else {
        await navigator.clipboard.writeText(url)
        setCopiado(true)
        setTimeout(() => setCopiado(false), 2000)
      }
    } catch {
      /* el usuario canceló */
    }
  }

  return (
    <div className={ui.page} data-theme="plataforma">
      <TopBar
        right={
          <button type="button" className={ui.softBtn} onClick={compartir}>
            <Icon name={copiado ? 'check' : 'share'} size={18} /> {copiado ? 'Link copiado' : 'Compartir'}
          </button>
        }
      />
      <main className={ui.wrap}>
        <section className={s.hero}>
          <div className={s.toldo}>
            <Toldo color="#B4553B" />
          </div>
          <div className={s.heroBody}>
            <span className={`${ui.eyebrow} ${s.eyebrow}`}>Para quienes venden u ofrecen servicios</span>
            <h1 className={s.h1}>Cómo tener tu vitrina en Barrio Vertical</h1>
            <p className={s.lead}>
              Si vendes algo o haces un servicio en el edificio, esto es para ti. En 7 pasos tienes tu vitrina y los pedidos te llegan por WhatsApp.
            </p>
            <p className={s.nota}>
              <Icon name="heart" size={16} /> ¿Solo quieres comprar? No necesitas leer esto ni crear cuenta: vuelve al inicio y pide directo.
            </p>
          </div>
        </section>

        <ol className={s.pasos}>
          {PASOS.map((p, i) => (
            <li key={p.titulo} className={s.paso}>
              <span className={s.num} aria-hidden="true">
                {i + 1}
              </span>
              <div className={s.pasoBody}>
                <h2 className={s.pasoTitulo}>{p.titulo}</h2>
                <p className={s.pasoTexto}>{p.texto}</p>
              </div>
              <span className={`${ui.tile} ${s.pasoArt}`}>
                <Ilus kind={p.ilus} color="#B4553B" />
              </span>
            </li>
          ))}
        </ol>

        <section className={ui.section}>
          <div className={ui.sectionHead}>
            <h2 className={ui.h2}>Preguntas frecuentes</h2>
          </div>
          <div className={s.faq}>
            {PREGUNTAS.map((p) => (
              <details key={p.q} className={s.pregunta}>
                <summary>{p.q}</summary>
                <p>{p.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.cta}>
          <h2 className={s.ctaTitulo}>¿Te sumas?</h2>
          <p className={s.ctaTexto}>Tu vitrina queda lista en 5 minutos.</p>
          <div className={s.ctaBtns}>
            {CONTACTO ? (
              <a className={ui.bigBtn} href={waLink(CONTACTO, 'Hola, quiero mi vitrina en Barrio Vertical.')} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" /> Quiero mi vitrina
              </a>
            ) : (
              <span className={ui.hint}>Para sumarte, responde el mensaje de Barrio Vertical en el grupo del edificio.</span>
            )}
            <Link to="/panel" className={ui.bigBtnOutline}>
              Ver un panel de ejemplo
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
