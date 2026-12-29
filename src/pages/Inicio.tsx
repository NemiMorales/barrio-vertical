import { Link } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import { Icon, type IconName } from '../components/Icon'
import { Edificio } from '../components/Ilus'
import { ListaPuestos } from '../components/ListaPuestos'
import ui from '../components/ui.module.css'
import { useSesion } from '../lib/supabase'
import s from './Inicio.module.css'

const SERVICIOS: { icono: IconName; titulo: string; texto: string }[] = [
  {
    icono: 'store',
    titulo: 'Tu vitrina con link propio',
    texto: 'Nombre, estilo según lo que vendes y un link corto para compartir en tus redes, como barriovertical.cl/tu-negocio.',
  },
  {
    icono: 'whatsapp',
    titulo: 'Pedidos ordenados por WhatsApp',
    texto: 'Tus vecinos arman su pedido y te llega un mensaje con lo que quieren y el total. El pago y la entrega los conversan directo.',
  },
  {
    icono: 'calendar',
    titulo: 'Agenda para servicios',
    texto: 'Si das un servicio con hora, tus vecinos eligen día y hora y la reserva te llega por WhatsApp. Pronto se conecta a tu Google Calendar.',
  },
  {
    icono: 'check',
    titulo: 'Hay o se acabó, en un toque',
    texto: 'Marcas Hay, Se acabó hoy o No hay. «Se acabó hoy» vuelve solo al día siguiente.',
  },
  {
    icono: 'camera',
    titulo: 'Fotos livianas, solas',
    texto: 'Subes la foto tal como sale del celular. Al apretar Guardar queda en el tamaño justo para la web, así tu vitrina carga rápido.',
  },
  {
    icono: 'gift',
    titulo: 'Feria y «Te lo regalo»',
    texto: 'Un espacio para que los vecinos vendan algo usado o regalen lo que ya no ocupan, sin salir del edificio.',
  },
]

const PASOS = [
  { titulo: 'Pides tu vitrina', texto: 'Llenas un formulario corto: tu negocio, qué ofreces, tu WhatsApp y tu Gmail. Revisamos que vivas en el edificio.' },
  { titulo: 'Entras con tu cuenta de Google', texto: 'Sin claves nuevas. Solo entran los correos que autorizamos. Desde tu panel publicas y marcas lo que hay.' },
  { titulo: 'Compartes tu link', texto: 'En el grupo del edificio y en tus redes. Los pedidos te llegan por WhatsApp.' },
]

const PLANES = [
  { nombre: 'Mensual', precio: '$2.500', nota: 'al mes' },
  { nombre: 'Semestral', precio: '$13.500', nota: 'cada 6 meses, 10% menos' },
  { nombre: 'Anual', precio: '$25.500', nota: 'al año, 15% menos' },
]

export default function Inicio() {
  const sesion = useSesion()
  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera conMenu />
      <main className={ui.wrap}>
        <section className={s.hero}>
          <div className={s.heroTexto}>
            <span className={s.eyebrow}>Para los negocios y servicios de tu edificio</span>
            <h1 className={s.h1}>Tu negocio, a unos pisos de tus clientes.</h1>
            <p className={s.lead}>
              Barrio Vertical te arma una vitrina con link propio. Tus vecinos ven lo que vendes o los servicios que das, y te piden directo por WhatsApp.
            </p>
            <div className={s.ctas}>
              <Link to="/quiero-mi-vitrina" className={ui.bigBtn}>
                Quiero mi vitrina
              </Link>
              <a href="#como-funciona" className={ui.bigBtnOutline}>
                Ver cómo funciona
              </a>
            </div>
            <p className={s.nota}>Tu depto nunca aparece en la página. Lo único tuyo que se ve es tu WhatsApp para pedidos.</p>
          </div>
          <div className={s.heroArte}>
            <Edificio />
          </div>
        </section>

        <section id="que-ofrece" className={s.seccion}>
          <h2 className={s.h2}>Lo que te ofrece Barrio Vertical</h2>
          <p className={s.sub}>Todo pensado para vender entre vecinos sin armar una página ni aprender nada nuevo.</p>
          <div className={s.grilla}>
            {SERVICIOS.map((sv) => (
              <article key={sv.titulo} className={s.servicio}>
                <span className={s.icono}>
                  <Icon name={sv.icono} size={26} />
                </span>
                <h3 className={s.h3}>{sv.titulo}</h3>
                <p className={s.texto}>{sv.texto}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="como-funciona" className={s.seccion}>
          <h2 className={s.h2}>Cómo funciona</h2>
          <ol className={s.pasos}>
            {PASOS.map((p, i) => (
              <li key={p.titulo} className={s.paso}>
                <span className={s.numero}>{i + 1}</span>
                <h3 className={s.h3}>{p.titulo}</h3>
                <p className={s.texto}>{p.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        {sesion === null && (
          <section className={s.seccion}>
            <div className={s.precio} style={{ background: 'var(--primary)' }}>
              <div className={s.precioTexto}>
                <h2 className={s.h2Claro}>Entra para ver los puestos del edificio</h2>
                <p className={s.precioSub}>Para vitrinear entras con Google y el código de tu edificio. Así solo los vecinos ven los puestos.</p>
              </div>
              <Link to="/vitrinear" className={s.precioBtn}>
                Quiero vitrinear
              </Link>
            </div>
          </section>
        )}

        <ListaPuestos titulo="Conoce a tus vecinos" />

        <section className={s.seccion}>
          <div className={s.precio}>
            <div className={s.precioTexto}>
              <span className={s.eyebrowClaro}>Negocios fundadores</span>
              <h2 className={s.h2Claro}>3 meses gratis para los primeros negocios del edificio</h2>
              <p className={s.precioSub}>Después eliges cómo pagar. Sin contratos, y puedes bajar tu vitrina cuando quieras.</p>
              <ul className={s.planes}>
                {PLANES.map((p) => (
                  <li key={p.nombre} className={s.plan}>
                    <span className={s.planNombre}>{p.nombre}</span>
                    <strong className={s.planPrecio}>{p.precio}</strong>
                    <span className={s.planNota}>{p.nota}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/quiero-mi-vitrina" className={s.precioBtn}>
              Quiero mi vitrina
            </Link>
          </div>
        </section>

        <section className={s.seccion}>
          <h2 className={s.h2}>Preguntas</h2>
          <div className={s.faq}>
            <details className={s.pregunta}>
              <summary>¿Quién ve mis datos?</summary>
              <p>
                Tu depto no aparece en la página. Lo que se ve es tu vitrina y tu WhatsApp para pedidos. Más detalle en la{' '}
                <Link to="/privacidad">política de privacidad</Link>.
              </p>
            </details>
            <details className={s.pregunta}>
              <summary>¿Necesito cuenta para vitrinear?</summary>
              <p>Sí. Entras con Google y el código de tu edificio, así solo los vecinos ven los puestos. Si tienes un puesto, también puedes vitrinear con la misma cuenta.</p>
            </details>
            <details className={s.pregunta}>
              <summary>¿Cualquiera puede crear una vitrina?</summary>
              <p>No. Primero pides tu vitrina y revisamos que vivas en el edificio. Solo los correos autorizados pueden entrar al panel.</p>
            </details>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
