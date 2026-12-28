import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import { Icon } from '../components/Icon'
import ui from '../components/ui.module.css'
import {
  borrarPublicacion,
  cambiarEstado,
  crearPublicacion,
  guardarVitrina,
  mensajeError,
  miVitrina,
  misPublicaciones,
  SLUGS_RESERVADOS,
  subirFoto,
  type PublicacionFila,
  type VitrinaFila,
} from '../data/api'
import { CATEGORIAS, ESTILOS } from '../data/estilos'
import type { EstadoOferta, Estilo, PrecioTipo } from '../data/types'
import { comprimirFoto } from '../lib/comprimir'
import { clp } from '../lib/format'
import { fotoPublica, supabase, useSesion } from '../lib/supabase'
import { errorDeLogin } from './Entrar'
import s from './Formulario.module.css'

const aSlug = (t: string) =>
  t
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30)

export default function Panel() {
  const sesion = useSesion()
  const [vitrina, setVitrina] = useState<VitrinaFila | null | undefined>(undefined)
  const [errorCarga, setErrorCarga] = useState('')

  useEffect(() => {
    if (!sesion) return
    miVitrina().then(setVitrina, () => setErrorCarga('No pudimos cargar tu vitrina. Prueba recargando la página.'))
  }, [sesion])

  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera />
      <main className={`${ui.wrap} ${s.main}`}>
        {sesion === undefined && <p className={ui.hint}>Cargando…</p>}
        {sesion === null && <SinSesion />}
        {sesion && (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <h1 className={s.titulo} style={{ marginRight: 'auto' }}>
                Tu panel
              </h1>
              <span className={ui.hint}>{sesion.user.email}</span>
              <Link to="/cuenta" className={s.link}>Mi cuenta</Link>
              <button type="button" className={s.quitar} style={{ borderColor: 'var(--primary)', color: 'var(--primary-dark)' }} onClick={() => supabase.auth.signOut()}>
                Salir
              </button>
            </div>
            {errorCarga && <p className={s.error}>{errorCarga}</p>}
            {vitrina === undefined && !errorCarga && <p className={ui.hint}>Cargando tu vitrina…</p>}
            {vitrina !== undefined && (
              <div className={s.columnas}>
                <FormVitrina vitrina={vitrina} onGuardada={setVitrina} />
                {vitrina ? <Publicaciones vitrina={vitrina} carpeta={sesion.user.id} /> : <AyudaPrimeraVez />}
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}

function SinSesion() {
  const error = errorDeLogin()
  return (
    <section className={s.tarjeta} style={{ maxWidth: 640, margin: '24px auto 0' }}>
      <h1 className={s.titulo}>Entra para ver tu panel</h1>
      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}
      <Link to="/entrar" className={ui.bigBtn} style={{ alignSelf: 'flex-start' }}>
        Entrar con Google
      </Link>
    </section>
  )
}

function AyudaPrimeraVez() {
  return (
    <aside className={s.lateral}>
      <h2 className={s.h2}>Primera vez aquí</h2>
      <p className={ui.hint} style={{ fontSize: 16, margin: 0 }}>
        Llena los datos de tu vitrina y guarda. Después podrás agregar tus productos o servicios con foto. Tu vitrina se publica cuando la administración la aprueba.
      </p>
    </aside>
  )
}

function FormVitrina({ vitrina, onGuardada }: { vitrina: VitrinaFila | null; onGuardada: (v: VitrinaFila) => void }) {
  const [tipo, setTipo] = useState<'venta' | 'servicio'>(vitrina?.tipo ?? 'venta')
  const [slug, setSlug] = useState(vitrina?.slug ?? '')
  const [slugTocado, setSlugTocado] = useState(Boolean(vitrina))
  const [estilo, setEstilo] = useState<Estilo>(vitrina?.estilo ?? 'horno')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null)

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const t = (k: string) => String(f.get(k) ?? '').trim()
    const vacio = (v: string) => (v === '' ? null : v)
    if (SLUGS_RESERVADOS.includes(slug)) return setAviso({ ok: false, texto: 'Ese link está reservado. Prueba con otro.' })
    setGuardando(true)
    setAviso(null)
    try {
      const guardada = await guardarVitrina(
        {
          nombre: t('nombre'),
          slug,
          tipo,
          estilo,
          categoria: vacio(t('categoria')),
          eslogan: vacio(t('eslogan')),
          bajada: vacio(t('bajada')),
          descripcion: vacio(t('descripcion')),
          whatsapp: vacio(t('whatsapp').replace(/[^\d+ ]/g, '')),
          instagram: vacio(t('instagram').replace(/^@/, '')),
        },
        vitrina?.id,
      )
      onGuardada(guardada)
      setAviso({ ok: true, texto: 'Guardado.' })
    } catch (err) {
      setAviso({ ok: false, texto: mensajeError(err) })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form className={s.tarjeta} onSubmit={guardar}>
      <h2 className={s.h2}>Tu vitrina</h2>
      {vitrina &&
        (vitrina.aprobada ? (
          <p className={s.ok}>
            Publicada en <Link to={`/${vitrina.slug}`} className={s.link}>barriovertical.cl/{vitrina.slug}</Link>
          </p>
        ) : (
          <p className={s.error} style={{ background: '#f7e6bf', color: '#6b4a0c' }}>
            Esperando que la administración apruebe tu vitrina.
          </p>
        ))}
      <label className={ui.field}>
        Nombre del negocio
        <input
          className={ui.input}
          name="nombre"
          defaultValue={vitrina?.nombre}
          maxLength={60}
          required
          onChange={(e) => !slugTocado && setSlug(aSlug(e.target.value))}
        />
      </label>
      <label className={ui.field}>
        Tu link
        <input
          className={ui.input}
          value={slug}
          onChange={(e) => {
            setSlugTocado(true)
            setSlug(aSlug(e.target.value))
          }}
          required
          minLength={3}
        />
        <span className={ui.hint}>barriovertical.cl/{slug || 'tu-negocio'}</span>
      </label>
      <div className={s.opciones} role="group" aria-label="Tipo de vitrina">
        <button type="button" className={s.opcion} aria-pressed={tipo === 'venta'} onClick={() => setTipo('venta')}>
          Vendo productos
        </button>
        <button type="button" className={s.opcion} aria-pressed={tipo === 'servicio'} onClick={() => setTipo('servicio')}>
          Doy un servicio
        </button>
      </div>
      <label className={ui.field}>
        Categoría
        <select
          className={s.select}
          name="categoria"
          defaultValue={vitrina?.categoria ?? ''}
          onChange={(e) => {
            const c = CATEGORIAS.find((x) => x.id === e.target.value)
            if (c && !vitrina) setEstilo(c.estiloSugerido)
          }}
        >
          <option value="">Elige una</option>
          {CATEGORIAS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </label>
      <label className={ui.field}>
        Estilo de tu tienda
        <select className={s.select} name="estilo" value={estilo} onChange={(e) => setEstilo(e.target.value as Estilo)}>
          {ESTILOS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre} · {e.ideal}
            </option>
          ))}
        </select>
      </label>
      <label className={ui.field}>
        <span>
          Frase corta <span className={ui.hint}>(opcional)</span>
        </span>
        <input className={ui.input} name="eslogan" defaultValue={vitrina?.eslogan ?? ''} maxLength={80} placeholder="Ej: Tu depto, oliendo rico." />
      </label>
      <label className={ui.field}>
        Qué ofreces, en una línea
        <input className={ui.input} name="bajada" defaultValue={vitrina?.bajada ?? ''} maxLength={160} />
      </label>
      <label className={ui.field}>
        <span>
          Sobre tu negocio <span className={ui.hint}>(opcional)</span>
        </span>
        <textarea className={`${ui.input} ${s.textarea}`} name="descripcion" defaultValue={vitrina?.descripcion ?? ''} maxLength={1000} />
      </label>
      <div className={s.fila}>
        <label className={ui.field}>
          WhatsApp para pedidos
          <input className={ui.input} name="whatsapp" defaultValue={vitrina?.whatsapp ?? ''} inputMode="tel" placeholder="+56 9 1234 5678" required />
        </label>
        <label className={ui.field}>
          <span>
            Instagram <span className={ui.hint}>(opcional)</span>
          </span>
          <input className={ui.input} name="instagram" defaultValue={vitrina?.instagram ?? ''} placeholder="tunegocio" />
        </label>
      </div>
      <span className={ui.hint}>Tu WhatsApp es el único dato tuyo que se ve en tu vitrina. Tu depto nunca aparece.</span>
      {aviso && (
        <p className={aviso.ok ? s.ok : s.error} role="status">
          {aviso.texto}
        </p>
      )}
      <button type="submit" className={ui.bigBtn} disabled={guardando} style={{ alignSelf: 'flex-start' }}>
        {guardando ? 'Guardando…' : 'Guardar'}
      </button>
    </form>
  )
}

const ESTADOS: { id: EstadoOferta; label: string }[] = [
  { id: 'disponible', label: 'Hay' },
  { id: 'agotado_hoy', label: 'Se acabó hoy' },
  { id: 'agotado', label: 'No hay' },
]

function Publicaciones({ vitrina, carpeta }: { vitrina: VitrinaFila; carpeta: string }) {
  const [lista, setLista] = useState<PublicacionFila[] | null>(null)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const recargar = () => misPublicaciones(vitrina.id).then(setLista, () => setError('No pudimos cargar tus publicaciones.'))
  useEffect(() => {
    recargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vitrina.id])

  async function agregar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const nombre = String(f.get('nombre') ?? '').trim()
    const precioTxt = String(f.get('precio') ?? '').replace(/\D/g, '')
    const precioTipo = String(f.get('precio_tipo')) as PrecioTipo
    if (nombre.length < 2) return setError('Escribe qué vas a publicar.')
    setGuardando(true)
    setError('')
    try {
      let foto: string | null = null
      if (archivo) {
        const lista = await comprimirFoto(archivo)
        foto = await subirFoto('fotos', carpeta, lista.blob, lista.extension)
      }
      await crearPublicacion({
        vitrina_id: vitrina.id,
        tipo: vitrina.tipo === 'servicio' ? 'servicio' : 'producto',
        nombre,
        precio: precioTipo === 'a_convenir' || !precioTxt ? null : Number(precioTxt),
        precio_tipo: precioTipo,
        foto,
      })
      form.reset()
      setArchivo(null)
      await recargar()
    } catch {
      setError('No pudimos guardar la publicación. Prueba de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  async function estado(p: PublicacionFila, nuevo: EstadoOferta) {
    try {
      await cambiarEstado(p.id, nuevo)
      await recargar()
    } catch {
      setError('No pudimos cambiar el estado.')
    }
  }

  async function quitar(p: PublicacionFila) {
    if (!window.confirm(`¿Borrar «${p.nombre}»?`)) return
    try {
      await borrarPublicacion(p)
      await recargar()
    } catch {
      setError('No pudimos borrarla.')
    }
  }

  return (
    <section className={s.lateral}>
      <h2 className={s.h2}>{vitrina.tipo === 'servicio' ? 'Tus servicios' : 'Tus productos'}</h2>
      {lista && lista.length === 0 && <p className={ui.hint} style={{ margin: 0 }}>Todavía no publicas nada.</p>}
      {lista && lista.length > 0 && (
        <ul className={s.lista}>
          {lista.map((p) => (
            <li key={p.id} className={s.item}>
              {p.foto ? <img src={fotoPublica(p.foto)} alt="" className={s.miniatura} /> : <span className={s.miniatura} aria-hidden="true" />}
              <span className={s.itemTexto}>
                <strong>{p.nombre}</strong>
                <span className={ui.hint}>{p.precio != null ? (p.precio_tipo === 'desde' ? `Desde ${clp(p.precio)}` : clp(p.precio)) : 'A convenir'}</span>
              </span>
              <select className={s.select} aria-label={`Estado de ${p.nombre}`} value={p.estado} onChange={(e) => estado(p, e.target.value as EstadoOferta)}>
                {ESTADOS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
              <button type="button" className={s.quitar} onClick={() => quitar(p)} aria-label={`Borrar ${p.nombre}`}>
                Borrar
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={agregar} style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
        <strong>Agregar</strong>
        <label className={ui.field}>
          Nombre
          <input className={ui.input} name="nombre" maxLength={80} placeholder={vitrina.tipo === 'servicio' ? 'Ej: Manicure simple' : 'Ej: Empanada de pino'} />
        </label>
        <div className={s.fila}>
          <label className={ui.field}>
            Precio
            <input className={ui.input} name="precio" inputMode="numeric" placeholder="2500" />
          </label>
          <label className={ui.field}>
            Tipo de precio
            <select className={s.select} name="precio_tipo" defaultValue="fijo" style={{ minHeight: 52 }}>
              <option value="fijo">Precio fijo</option>
              <option value="desde">Desde</option>
              <option value="a_convenir">A convenir</option>
            </select>
          </label>
        </div>
        <label className={s.archivo}>
          <input type="file" accept="image/*" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
          <span className={s.archivoBtn}>
            <Icon name="camera" /> {archivo ? archivo.name : 'Foto (opcional)'}
          </span>
        </label>
        <span className={ui.hint}>Al guardar, la foto se achica sola para la web.</span>
        {error && (
          <p className={s.error} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={ui.bigBtn} disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar publicación'}
        </button>
      </form>
    </section>
  )
}
