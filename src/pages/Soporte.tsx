import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Footer } from '../components/Bits'
import { Cabecera } from '../components/Cabecera'
import ui from '../components/ui.module.css'
import { enviarSoporte, type TipoSoporte } from '../data/api'
import { useSesion } from '../lib/supabase'
import s from './Formulario.module.css'

const TIPOS: { id: TipoSoporte; nombre: string; ayuda: string }[] = [
  { id: 'icono', nombre: 'Pedir un ícono', ayuda: 'Cuéntanos qué vendes u ofreces y qué dibujo te gustaría. Ej: «una torta de cumpleaños».' },
  { id: 'problema', nombre: 'Algo no funciona', ayuda: 'Cuéntanos qué estabas haciendo y qué pasó.' },
  { id: 'idea', nombre: 'Una idea', ayuda: '¿Qué te gustaría que tuviera Barrio Vertical?' },
  { id: 'otro', nombre: 'Otra cosa', ayuda: 'Escríbenos lo que necesites.' },
]

/** Ayuda y soporte: el mensaje le llega a la administración. */
export default function Soporte() {
  const sesion = useSesion()
  const [params] = useSearchParams()
  const inicial = TIPOS.find((t) => t.id === params.get('tipo'))?.id ?? 'problema'
  const [tipo, setTipo] = useState<TipoSoporte>(inicial)
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado' | 'error'>('listo')

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const mensaje = String(new FormData(form).get('mensaje') ?? '').trim()
    if (mensaje.length < 3) return
    setEstado('enviando')
    try {
      await enviarSoporte(tipo, mensaje)
      form.reset()
      setEstado('enviado')
    } catch {
      setEstado('error')
    }
  }

  const info = TIPOS.find((t) => t.id === tipo)!
  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Ayuda y soporte" />
      <main className={`${ui.wrap} ${s.main}`}>
        <section className={s.tarjeta} style={{ maxWidth: 640, margin: '24px auto 0' }}>
          <h1 className={s.titulo}>¿En qué te ayudamos?</h1>
          {sesion === null ? (
            <>
              <p className={ui.hint} style={{ margin: 0, fontSize: 16 }}>
                Entra con tu cuenta para escribirnos, así sabemos a quién responder.
              </p>
              <Link to="/entrar" className={ui.bigBtn} style={{ alignSelf: 'flex-start' }}>
                Entrar con Google
              </Link>
            </>
          ) : estado === 'enviado' ? (
            <>
              <p className={s.ok}>Listo, te leímos. Te respondemos a tu correo apenas podamos.</p>
              <button type="button" className={s.textoBtn} style={{ alignSelf: 'flex-start' }} onClick={() => setEstado('listo')}>
                Escribir otro mensaje
              </button>
            </>
          ) : (
            <form onSubmit={enviar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className={s.chips} role="radiogroup" aria-label="Sobre qué es">
                {TIPOS.map((t) => (
                  <button key={t.id} type="button" role="radio" aria-checked={tipo === t.id} className={s.chip} onClick={() => setTipo(t.id)}>
                    {t.nombre}
                  </button>
                ))}
              </div>
              <label className={ui.field}>
                Tu mensaje
                <textarea className={`${ui.input} ${s.textarea}`} name="mensaje" required minLength={3} maxLength={2000} placeholder={info.ayuda} />
              </label>
              {estado === 'error' && <p className={s.error}>No pudimos enviarlo. Prueba de nuevo en un rato.</p>}
              <button type="submit" className={ui.bigBtn} disabled={estado === 'enviando' || !sesion} style={{ alignSelf: 'flex-start' }}>
                {estado === 'enviando' ? 'Enviando…' : 'Enviar'}
              </button>
              <span className={ui.hint}>Te respondemos a {sesion?.user.email ?? 'tu correo'}.</span>
            </form>
          )}
        </section>
      </main>
      <Footer />
    </div>
  )
}
