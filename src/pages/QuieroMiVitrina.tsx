import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import { Icon } from '../components/Icon'
import ui from '../components/ui.module.css'
import { enviarSolicitud, subirFoto } from '../data/api'
import { comprimirFoto, peso, type FotoLista } from '../lib/comprimir'
import { useSesion } from '../lib/supabase'
import s from './Formulario.module.css'

interface Elegida {
  archivo: File
  url: string
  ancho: number
  alto: number
}

export default function QuieroMiVitrina() {
  const sesion = useSesion()
  const [correo, setCorreo] = useState('')
  const otroCorreo = Boolean(sesion?.user.email && /@.+\./.test(correo) && correo !== sesion.user.email.toLowerCase())
  const [tipo, setTipo] = useState<'venta' | 'servicio'>('venta')
  const [foto, setFoto] = useState<Elegida | null>(null)
  const [lista, setLista] = useState<(FotoLista & { url: string }) | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState('')

  async function elegir(archivo: File | undefined) {
    if (!archivo) return
    setError('')
    setLista(null)
    try {
      const bmp = await createImageBitmap(archivo)
      setFoto({ archivo, url: URL.createObjectURL(archivo), ancho: bmp.width, alto: bmp.height })
      bmp.close()
    } catch {
      setError('No pudimos abrir esa foto. Prueba con otra.')
    }
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const texto = (k: string) => String(f.get(k) ?? '').trim()
    const nombre = texto('negocio')
    const whatsapp = texto('whatsapp')
    const email = texto('email').toLowerCase()
    if (nombre.length < 2) return setError('Falta el nombre de tu negocio.')
    if (whatsapp.replace(/\D/g, '').length < 8) return setError('Revisa tu WhatsApp: le faltan números.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Revisa tu correo de Gmail.')
    if (!f.get('privacidad')) return setError('Para enviar, marca que leíste la política de privacidad.')
    setEnviando(true)
    setError('')
    try {
      let ruta: string | null = null
      if (foto) {
        const lista = await comprimirFoto(foto.archivo)
        setLista({ ...lista, url: URL.createObjectURL(lista.blob) })
        ruta = await subirFoto('solicitudes', 'nuevas', lista.blob, lista.extension)
      }
      await enviarSolicitud({
        nombre_negocio: nombre,
        tipo,
        que_ofrece: texto('que'),
        whatsapp: whatsapp.replace(/[^\d+ ]/g, ''),
        instagram: texto('instagram'),
        email,
        foto: ruta,
      })
      setEnviado(true)
    } catch {
      setError('No pudimos enviar tu solicitud. Revisa tu conexión y prueba de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Pidiendo tu vitrina" />
      <main className={`${ui.wrap} ${s.main}`}>
        {enviado ? (
          <section className={s.tarjeta} style={{ maxWidth: 720, margin: '24px auto 0' }}>
            <h1 className={s.titulo}>¡Listo, recibimos tu solicitud!</h1>
            <p className={s.bajada} style={{ margin: 0 }}>
              Te vamos a escribir a tu WhatsApp para confirmar que vives en el edificio. Cuando autoricemos tu correo, entras con Google y armas tu vitrina.
            </p>
            {otroCorreo && (
              <p className={s.aviso} style={{ margin: 0 }}>
                Recuerda: para armar tu vitrina tienes que entrar con {correo}, no con {sesion?.user.email}.
              </p>
            )}
            {lista && foto && (
              <p className={s.ok}>
                Tu foto quedó lista para la web: de {peso(foto.archivo.size)} a {peso(lista.blob.size)} ({lista.ancho} × {lista.alto} px).
              </p>
            )}
            <Link to="/" className={ui.bigBtn} style={{ alignSelf: 'flex-start' }}>
              Volver al inicio
            </Link>
          </section>
        ) : (
          <>
            <h1 className={s.titulo}>Quiero mi vitrina</h1>
            <p className={s.bajada}>Cuéntanos qué ofreces. Revisamos que vivas en el edificio y te escribimos por WhatsApp para dejar tu vitrina lista.</p>
            <form className={s.columnas} onSubmit={guardar} noValidate>
              <div className={s.tarjeta}>
                <label className={ui.field}>
                  Nombre de tu negocio
                  <input className={ui.input} name="negocio" placeholder="Ej: La cocina de Rosa" maxLength={60} required />
                </label>
                <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
                  <legend className={ui.field} style={{ marginBottom: 8 }}>
                    ¿Vendes productos o das un servicio?
                  </legend>
                  <div className={s.opciones}>
                    <button type="button" className={s.opcion} aria-pressed={tipo === 'venta'} onClick={() => setTipo('venta')}>
                      Vendo productos
                    </button>
                    <button type="button" className={s.opcion} aria-pressed={tipo === 'servicio'} onClick={() => setTipo('servicio')}>
                      Doy un servicio
                    </button>
                  </div>
                </fieldset>
                <label className={ui.field}>
                  ¿Qué ofreces?
                  <textarea
                    className={`${ui.input} ${s.textarea}`}
                    name="que"
                    maxLength={500}
                    placeholder="Ej: sopaipillas en la semana y empanadas de pino los sábados"
                  />
                </label>
                <div className={s.fila}>
                  <label className={ui.field}>
                    WhatsApp para pedidos
                    <input className={ui.input} name="whatsapp" inputMode="tel" autoComplete="tel" placeholder="+56 9 1234 5678" required />
                  </label>
                  <label className={ui.field}>
                    <span>
            Instagram <span className={ui.hint}>(opcional)</span>
          </span>
                    <input className={ui.input} name="instagram" placeholder="@tunegocio" maxLength={60} />
                  </label>
                </div>
                <label className={ui.field}>
                  Tu correo de Gmail
                  <input
                    className={ui.input}
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="tunombre@gmail.com"
                    required
                    onChange={(e) => setCorreo(e.target.value.trim().toLowerCase())}
                  />
                  <span className={ui.hint}>Es el Gmail que vamos a autorizar para tu vitrina. Puede ser otro distinto al que usas para vitrinear.</span>
                  {otroCorreo && (
                    <span className={s.aviso} role="status">
                      Este es otro correo: para crear tu vitrina tendrás que entrar a Barrio Vertical con {correo}. Con {sesion?.user.email} puedes seguir vitrineando.
                    </span>
                  )}
                </label>
                <p className={ui.hint} style={{ margin: 0, fontSize: 15 }}>
                  En tu vitrina solo se verá tu WhatsApp para pedidos. Tu depto y tu correo nunca aparecen.
                </p>
                <label className={s.check}>
                  <input type="checkbox" name="privacidad" />
                  <span>
                    Leí la <Link to="/privacidad">política de privacidad</Link> y acepto que usen estos datos para revisar mi solicitud.
                  </span>
                </label>
                {error && (
                  <p className={s.error} role="alert">
                    {error}
                  </p>
                )}
                <button type="submit" className={ui.bigBtn} disabled={enviando} style={{ alignSelf: 'flex-start' }}>
                  {enviando ? 'Enviando…' : 'Guardar y enviar'}
                </button>
              </div>

              <aside className={s.lateral}>
                <h2 className={s.h2}>Foto de tu vitrina</h2>
                <p className={ui.hint} style={{ fontSize: 16, margin: 0 }}>
                  Súbela tal como sale del celular. Al guardar la achicamos para la web: lado mayor de 1600 px, en WebP.
                </p>
                <label className={s.archivo}>
                  <input type="file" accept="image/*" onChange={(e) => elegir(e.target.files?.[0])} />
                  <span className={s.archivoBtn}>
                    <Icon name="camera" /> {foto ? 'Cambiar foto' : 'Elegir foto'}
                  </span>
                </label>
                {foto && (
                  <>
                    <img src={foto.url} alt="Foto elegida para la vitrina" className={s.preview} />
                    <span className={ui.hint}>
                      Original: {peso(foto.archivo.size)} · {foto.ancho} × {foto.alto} px
                    </span>
                  </>
                )}
              </aside>
            </form>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
