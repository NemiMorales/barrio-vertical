import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import ui from '../components/ui.module.css'
import { enviarPedidoDatos, type PedidoDatos } from '../data/api'
import s from './Formulario.module.css'

export default function Privacidad() {
  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Privacidad y datos" />
      <main className={`${ui.wrap} ${s.main}`}>
        <article className={s.lectura}>
          <h1 className={s.titulo}>Política de privacidad</h1>
          <p className={ui.hint} style={{ fontSize: 15 }}>Última actualización: 29 de diciembre de 2026.</p>
          <p>
            Barrio Vertical es una plataforma para que los negocios y servicios de un edificio tengan su vitrina y reciban pedidos por WhatsApp.
            La administra Noemí Morales (<a href="https://noemimorales.dev">noemimorales.dev</a>). Aquí contamos qué datos usamos, para qué y qué
            puedes hacer con ellos, según la Ley 19.628 sobre protección de datos personales, modificada por la Ley 21.719.
          </p>

          <h2>Si vitrineas</h2>
          <p>
            Entras con tu cuenta de Google y, la primera vez, con el código de tu edificio. Guardamos tu perfil: tu nombre, tu torre, lo que te
            gusta y el color que eliges. Lo usamos solo para mostrarte primero las vitrinas que te interesan y nadie más lo ve. Cuando pides
            algo, tu nombre y tu depto van solo dentro del mensaje de WhatsApp que tú envías al negocio; ese mensaje no lo guardamos. Tu
            navegador recuerda tu nombre, tu depto y tu pedido en curso para la próxima vez; puedes borrarlos desde la configuración de tu
            navegador.
          </p>

          <h2>Si pides una vitrina</h2>
          <p>Guardamos lo que escribes en el formulario «Quiero mi vitrina»:</p>
          <ul>
            <li>Nombre del negocio, tipo y qué ofreces.</li>
            <li>Tu WhatsApp y tu Instagram, si lo das.</li>
            <li>Tu correo de Gmail, para autorizarlo a entrar al panel.</li>
            <li>La foto que subas, ya achicada para la web.</li>
          </ul>
          <p>
            Los usamos solo para revisar que vives en el edificio, escribirte y crear tu vitrina. Estos datos no se publican. Si tu solicitud no
            sigue adelante, los borramos en un plazo de 3 meses.
          </p>

          <h2>Si tienes vitrina</h2>
          <ul>
            <li>Entras con tu cuenta de Google. De ella recibimos tu nombre y tu correo, que no se publican.</li>
            <li>
              Lo que se ve en tu vitrina es público: nombre del negocio, descripción, productos o servicios, precios, fotos, tu WhatsApp para
              pedidos y tu Instagram si lo agregas.
            </li>
            <li>Tu depto, tu correo y el nombre del edificio nunca aparecen en la página.</li>
          </ul>

          <h2>Dónde se guardan</h2>
          <ul>
            <li>Supabase guarda las cuentas, los textos y las fotos, en servidores ubicados en São Paulo, Brasil.</li>
            <li>Vercel aloja la página.</li>
            <li>Google gestiona el inicio de sesión.</li>
            <li>WhatsApp (Meta) recibe los mensajes que tú decides enviar.</li>
          </ul>
          <p>No vendemos ni compartimos tus datos con nadie más.</p>

          <h2>Cookies y datos en tu navegador</h2>
          <p>
            No usamos cookies de publicidad ni de analítica. Solo guardamos en tu navegador lo necesario para que la página funcione: tu sesión
            si entraste, tu pedido en curso y tu nombre y depto para armar el mensaje. Por eso no te mostramos un aviso de cookies. Las
            letras de la página se cargan desde Google Fonts, así que tu navegador se conecta a Google para descargarlas.
          </p>

          <h2 id="tus-datos">Tus derechos</h2>
          <p>
            Puedes pedir acceder a tus datos, corregirlos, borrarlos, oponerte a que los usemos, llevártelos a otro servicio o bloquearlos.
          </p>
          <ul>
            <li>
              Si tienes cuenta, entra a <Link to="/cuenta">Mi cuenta</Link>: ahí ves tus datos, los descargas y puedes borrar tu vitrina o tu
              cuenta completa en el momento.
            </li>
            <li>Si no tienes cuenta, por ejemplo porque enviaste una solicitud, usa este formulario y te respondemos dentro del plazo que fija la ley.</li>
          </ul>
          <PedidoDatosForm />

          <h2>Cambios</h2>
          <p>
            Si cambiamos esta política, actualizamos la fecha de arriba y lo avisamos en la página. <Link to="/">Volver al inicio</Link>.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  )
}

const PEDIDOS: { valor: PedidoDatos['pedido']; texto: string }[] = [
  { valor: 'ver', texto: 'Ver qué datos tienen' },
  { valor: 'corregir', texto: 'Corregir mis datos' },
  { valor: 'borrar', texto: 'Borrar mis datos' },
  { valor: 'otro', texto: 'Otra cosa' },
]

function PedidoDatosForm() {
  const [pedido, setPedido] = useState<PedidoDatos['pedido']>('borrar')
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado'>('listo')
  const [error, setError] = useState('')

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const nombre = String(f.get('nombre') ?? '').trim()
    const contacto = String(f.get('contacto') ?? '').trim()
    if (!nombre || contacto.length < 3) {
      setError('Escribe tu nombre y el WhatsApp o correo que usaste en la solicitud.')
      return
    }
    setError('')
    setEstado('enviando')
    try {
      await enviarPedidoDatos({ nombre, contacto, pedido, mensaje: String(f.get('mensaje') ?? '').trim() })
      setEstado('enviado')
    } catch {
      setError('No pudimos enviarlo. Revisa tu conexión y prueba de nuevo.')
      setEstado('listo')
    }
  }

  if (estado === 'enviado')
    return (
      <p className={s.ok} role="status">
        Recibimos tu pedido. Te contactamos por el WhatsApp o correo que dejaste.
      </p>
    )

  return (
    <form className={s.tarjeta} onSubmit={enviar} noValidate style={{ marginTop: 8 }}>
      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className={ui.field} style={{ marginBottom: 8 }}>
          ¿Qué necesitas?
        </legend>
        <div className={s.opciones}>
          {PEDIDOS.map((p) => (
            <button key={p.valor} type="button" className={s.opcion} aria-pressed={pedido === p.valor} onClick={() => setPedido(p.valor)}>
              {p.texto}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={s.fila}>
        <label className={ui.field}>
          Tu nombre
          <input className={ui.input} name="nombre" maxLength={120} autoComplete="name" required />
        </label>
        <label className={ui.field}>
          WhatsApp o correo que usaste
          <input className={ui.input} name="contacto" maxLength={160} required />
        </label>
      </div>
      <label className={ui.field}>
        <span>
          Detalle <span className={ui.hint}>(opcional)</span>
        </span>
        <textarea className={`${ui.input} ${s.textarea}`} name="mensaje" maxLength={1000} />
      </label>
      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={ui.bigBtn} disabled={estado === 'enviando'} style={{ alignSelf: 'flex-start' }}>
        {estado === 'enviando' ? 'Enviando…' : 'Enviar pedido'}
      </button>
    </form>
  )
}
