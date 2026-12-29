import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Colores } from '../components/Colores'
import ui from '../components/ui.module.css'
import { crearMiPerfil, eliminarMiCuenta } from '../data/api'
import { CATEGORIAS } from '../data/estilos'
import type { Estilo } from '../data/types'
import { supabase } from '../lib/supabase'
import s from './Formulario.module.css'

/** Primera vez que alguien entra: elige si viene a comprar o a vender. */
export function ElegirRol({ userId, onListo }: { userId: string; onListo: () => void }) {
  const [rol, setRol] = useState<'comprador' | 'vendedor' | null>(null)
  const [error, setError] = useState('')
  const [noAutorizado, setNoAutorizado] = useState(false)
  const [ocupado, setOcupado] = useState(false)

  async function soyVendedor() {
    setOcupado(true)
    setError('')
    try {
      await crearMiPerfil({ rol: 'vendedor' })
      onListo()
    } catch (e) {
      if (e instanceof Error && e.message === 'no_autorizado') setNoAutorizado(true)
      else setError('No pudimos crear tu perfil. Prueba de nuevo.')
    } finally {
      setOcupado(false)
    }
  }

  async function cancelar() {
    if (!window.confirm('Se borra esta cuenta recién creada. ¿Seguimos?')) return
    try {
      await eliminarMiCuenta(userId)
    } finally {
      window.location.assign('/')
    }
  }

  return (
    <section className={s.tarjeta} style={{ maxWidth: 820, margin: '24px auto 0' }}>
      <h1 className={s.titulo}>¿A qué vienes a Barrio Vertical?</h1>
      <div className={s.roles}>
        <button type="button" className={s.rol} aria-pressed={rol === 'comprador'} onClick={() => setRol('comprador')}>
          <strong>Quiero vitrinear</strong>
          <span className={ui.hint}>Mirar las vitrinas del edificio y, si algo te gusta, armar tu pedido o agendar una hora.</span>
        </button>
        <button type="button" className={s.rol} aria-pressed={rol === 'vendedor'} onClick={() => setRol('vendedor')}>
          <strong>Quiero mi vitrina</strong>
          <span className={ui.hint}>Armar tu vitrina con lo que vendes o el servicio que das, y recibir pedidos por WhatsApp.</span>
        </button>
      </div>

      {rol === 'comprador' && <FormComprador onListo={onListo} />}

      {rol === 'vendedor' &&
        (noAutorizado ? (
          <p className={s.error} role="alert">
            Tu correo todavía no está autorizado para tener vitrina. <Link to="/quiero-mi-vitrina" className={s.link}>Pide tu vitrina aquí</Link> y te
            avisamos cuando esté lista. Si ya te aceptaron,{' '}
            <button type="button" className={s.textoBtn} onClick={soyVendedor} disabled={ocupado}>
              {ocupado ? 'revisando…' : 'revisa de nuevo'}
            </button>
            .
          </p>
        ) : (
          <button type="button" className={ui.bigBtn} onClick={soyVendedor} disabled={ocupado} style={{ alignSelf: 'flex-start' }}>
            {ocupado ? 'Revisando…' : 'Armar mi vitrina'}
          </button>
        ))}

      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <button type="button" className={s.textoBtn} onClick={() => supabase.auth.signOut()}>
          Salir
        </button>
        <button type="button" className={s.textoBtn} onClick={cancelar}>
          Borrar esta cuenta
        </button>
      </div>
    </section>
  )
}

function FormComprador({ onListo }: { onListo: () => void }) {
  const [gustos, setGustos] = useState<string[]>([])
  const [color, setColor] = useState<Estilo>('sol')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const t = (k: string) => String(f.get(k) ?? '').trim()
    if (!t('codigo')) return setError('Escribe el código de tu edificio.')
    setOcupado(true)
    setError('')
    try {
      await crearMiPerfil({ rol: 'comprador', codigo: t('codigo'), nombre: t('nombre'), torre: t('torre'), gustos, color })
      onListo()
    } catch (err) {
      setError(
        err instanceof Error && err.message === 'codigo_invalido'
          ? 'Ese código no corresponde a ningún edificio. Revísalo con la administración.'
          : 'No pudimos crear tu perfil. Prueba de nuevo.',
      )
    } finally {
      setOcupado(false)
    }
  }

  return (
    <form className={s.bloque} onSubmit={enviar} noValidate>
      <label className={ui.field}>
        Código del edificio
        <input className={ui.input} name="codigo" autoCapitalize="characters" placeholder="BV-XXXXX" required />
        <span className={ui.hint}>Te lo da la administración de Barrio Vertical. Sin código no se puede entrar a comprar.</span>
      </label>
      <div className={s.fila}>
        <label className={ui.field}>
          Tu nombre
          <input className={ui.input} name="nombre" maxLength={60} autoComplete="given-name" />
        </label>
        <label className={ui.field}>
          <span>
            Torre <span className={ui.hint}>(opcional)</span>
          </span>
          <input className={ui.input} name="torre" maxLength={20} placeholder="Ej: B" />
        </label>
      </div>
      <Gustos valor={gustos} onCambio={setGustos} />
      <div className={ui.field}>
        Color de tu perfil
        <Colores valor={color} onCambio={setColor} />
      </div>
      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={ui.bigBtn} disabled={ocupado} style={{ alignSelf: 'flex-start' }}>
        {ocupado ? 'Guardando…' : 'Entrar a comprar'}
      </button>
    </form>
  )
}

export function Gustos({ valor, onCambio }: { valor: string[]; onCambio: (g: string[]) => void }) {
  const alternar = (id: string) => onCambio(valor.includes(id) ? valor.filter((g) => g !== id) : [...valor, id])
  return (
    <div className={ui.field}>
      ¿Qué te gusta? <span className={ui.hint}>Te mostramos primero esas vitrinas.</span>
      <div className={s.chips} role="group" aria-label="Lo que te gusta">
        {CATEGORIAS.map((c) => (
          <button key={c.id} type="button" className={s.chip} aria-pressed={valor.includes(c.id)} onClick={() => alternar(c.id)}>
            {c.nombre}
          </button>
        ))}
      </div>
    </div>
  )
}
