import { Link } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import ui from '../components/ui.module.css'
import s from './Formulario.module.css'

export default function Privacidad() {
  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera />
      <main className={`${ui.wrap} ${s.main}`}>
        <article className={s.lectura}>
          <h1 className={s.titulo}>Política de privacidad</h1>
          <p className={ui.hint} style={{ fontSize: 15 }}>Última actualización: 28 de diciembre de 2026.</p>
          <p>
            Barrio Vertical es una plataforma para que los negocios y servicios de un edificio tengan su vitrina y reciban pedidos por WhatsApp.
            La administra Noemí Morales (<a href="https://noemimorales.dev">noemimorales.dev</a>). Aquí contamos qué datos usamos, para qué y qué
            puedes hacer con ellos, según la Ley 19.628 sobre protección de datos personales, modificada por la Ley 21.719.
          </p>

          <h2>Si solo compras</h2>
          <p>
            No necesitas cuenta. Cuando pides algo, tu nombre y tu depto van solo dentro del mensaje de WhatsApp que tú envías al negocio.
            No los guardamos en nuestros servidores. Tu navegador recuerda tu nombre, tu depto y tu pedido en curso para la próxima vez; puedes
            borrarlos desde la configuración de tu navegador.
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
            sigue adelante, los borramos en un plazo de [PLAZO].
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
            si tienes vitrina, tu pedido en curso y tu nombre y depto para armar el mensaje. Por eso no te mostramos un aviso de cookies. Las
            letras de la página se cargan desde Google Fonts, así que tu navegador se conecta a Google para descargarlas.
          </p>

          <h2>Tus derechos</h2>
          <p>
            Puedes pedir acceder a tus datos, corregirlos, borrarlos, oponerte a que los usemos, llevártelos a otro servicio o bloquearlos.
            Escríbenos a [CORREO DE CONTACTO] y te respondemos dentro del plazo que fija la ley. También puedes pedir que bajemos tu vitrina
            cuando quieras.
          </p>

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
