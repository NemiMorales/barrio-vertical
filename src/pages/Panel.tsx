import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { Footer } from '../components/Bits'
import { Colores } from '../components/Colores'
import { Icon } from '../components/Icon'
import { Tutorial } from '../components/Tutorial'
import ui from '../components/ui.module.css'
import {
  borrarPublicacion,
  cambiarEstado,
  actualizarPublicacion,
  crearPublicacion,
  actualizarPerfil,
  guardarVitrina,
  mensajeError,
  miPerfil,
  miVitrina,
  misPublicaciones,
  SLUGS_RESERVADOS,
  soyAdmin,
  subirFoto,
  type Perfil,
  type PublicacionFila,
  type VitrinaFila,
  confirmarPedido,
  pedidosDeMiVitrina,
  type PedidoWhatsapp,
} from '../data/api'
import { CATEGORIAS } from '../data/estilos'
import { ElegirIcono } from '../components/ElegirIcono'
import { Ilus } from '../components/Ilus'
import type { IlusKind } from '../data/types'
import type { EstadoOferta, Estilo, Horario, PrecioTipo } from '../data/types'
import { DIAS_CORTOS, describirHorario } from '../lib/horario'
import { ElegirRol } from './Bienvenida'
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
  const [perfil, setPerfil] = useState<Perfil | null | undefined>(undefined)
  const [vitrina, setVitrina] = useState<VitrinaFila | null | undefined>(undefined)
  const [errorCarga, setErrorCarga] = useState('')
  const [editando, setEditando] = useState(false)
  const [admin, setAdmin] = useState(false)

  const cargarPerfil = () => miPerfil().then(setPerfil, () => setErrorCarga('No pudimos cargar tu perfil. Prueba recargando la página.'))

  useEffect(() => {
    if (!sesion) return
    cargarPerfil()
    soyAdmin().then(setAdmin)
    miVitrina().then(setVitrina, () => setErrorCarga('No pudimos cargar tu vitrina. Prueba recargando la página.'))
  }, [sesion])

  // La primera vez (sin perfil) se queda acá para los primeros pasos
  useEffect(() => {
    if (perfil === null) sessionStorage.removeItem('bv:recien-entro')
  }, [perfil])

  async function cerrarTutorial() {
    if (!perfil) return
    setPerfil({ ...perfil, tutorial_visto: true })
    try {
      setPerfil(await actualizarPerfil(perfil.id, { tutorial_visto: true }))
    } catch {
      /* si falla, solo vuelve a aparecer la próxima vez */
    }
  }

  if (perfil && sessionStorage.getItem('bv:recien-entro')) {
    sessionStorage.removeItem('bv:recien-entro')
    return <Navigate to="/vitrinear" replace />
  }
  if (perfil?.rol === 'comprador') return <Navigate to="/perfil" replace />

  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui={sesion && perfil === null ? 'Primeros pasos' : 'Configurando tu vitrina'} />
      <main className={`${ui.wrap} ${s.main}`}>
        {sesion === undefined && <p className={ui.hint}>Cargando…</p>}
        {sesion === null && <SinSesion />}
        {sesion && perfil === null && <ElegirRol userId={sesion.user.id} onListo={cargarPerfil} />}
        {sesion && perfil && (
          <>
            {!perfil.tutorial_visto && <Tutorial onCerrar={cerrarTutorial} />}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <h1 className={s.titulo} style={{ marginRight: 'auto' }}>
                Tu vitrina
              </h1>
              <span className={ui.hint}>{sesion.user.email}</span>
              <button type="button" className={s.textoBtn} onClick={() => setPerfil({ ...perfil, tutorial_visto: false })}>
                Ver tutorial
              </button>
              {admin && (
                <Link to="/admin" className={s.link}>
                  Solicitudes
                </Link>
              )}
              <Link to="/cuenta" className={s.link}>Mi cuenta</Link>
              <button type="button" className={s.quitar} style={{ borderColor: 'var(--primary)', color: 'var(--primary-dark)' }} onClick={() => supabase.auth.signOut()}>
                Salir
              </button>
            </div>
            {errorCarga && <p className={s.error}>{errorCarga}</p>}
            {vitrina === undefined && !errorCarga && <p className={ui.hint}>Cargando tu vitrina…</p>}
            {vitrina !== undefined && (
              <div className={s.columnas} data-apilado={Boolean(vitrina && !editando)}>
                {vitrina && !editando ? (
                  <ResumenPuesto vitrina={vitrina} onEditar={() => setEditando(true)} />
                ) : (
                  <FormVitrina
                    vitrina={vitrina}
                    onGuardada={(v) => {
                      setVitrina(v)
                      setEditando(false)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    onCancelar={vitrina ? () => setEditando(false) : undefined}
                  />
                )}
                {vitrina ? <Publicaciones vitrina={vitrina} carpeta={sesion.user.id} /> : <AyudaPrimeraVez />}
              </div>
            )}
            {vitrina && <PasaronPorTuVitrina vitrinaId={vitrina.id} />}
          </>
        )}
        {sesion && perfil === undefined && !errorCarga && <p className={ui.hint}>Cargando…</p>}
      </main>
      <Footer />
    </div>
  )
}

function SinSesion() {
  const error = errorDeLogin()
  return (
    <section className={s.tarjeta} style={{ maxWidth: 640, margin: '24px auto 0' }}>
      <h1 className={s.titulo}>Entra para ver tu vitrina</h1>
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
        Llena los datos de tu vitrina y guarda. Queda a la vista de tus vecinos apenas guardas, y después agregas tus productos o servicios con foto.
      </p>
    </aside>
  )
}

function FormVitrina({
  vitrina,
  onGuardada,
  onCancelar,
}: {
  vitrina: VitrinaFila | null
  onGuardada: (v: VitrinaFila) => void
  onCancelar?: () => void
}) {
  const [tipo, setTipo] = useState<'venta' | 'servicio'>(vitrina?.tipo ?? 'venta')
  const [slug, setSlug] = useState(vitrina?.slug ?? '')
  const [slugTocado, setSlugTocado] = useState(Boolean(vitrina))
  const [estilo, setEstilo] = useState<Estilo>(vitrina?.estilo ?? 'horno')
  const [categoria, setCategoria] = useState(vitrina?.categoria ?? '')
  const [dias, setDias] = useState<number[]>(vitrina?.dias ?? [1, 2, 3, 4, 5, 6])
  const [festivos, setFestivos] = useState(vitrina?.atiende_festivos ?? false)
  const [icono, setIcono] = useState<IlusKind | null>((vitrina?.ilus as IlusKind | null) ?? null)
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
          ilus: icono,
          categoria: vacio(categoria),
          eslogan: vacio(t('eslogan')),
          bajada: vacio(t('bajada')),
          descripcion: vacio(t('descripcion')),
          whatsapp: vacio(t('whatsapp').replace(/[^\d+ ]/g, '')),
          instagram: vacio(t('instagram').replace(/^@/, '')),
          dias: [...dias].sort(),
          hora_desde: vacio(t('hora_desde')),
          hora_hasta: vacio(t('hora_hasta')),
          atiende_festivos: festivos,
          atencion_nombre: tipo === 'servicio' ? vacio(t('atencion_nombre')) : null,
          atencion_min: tipo === 'servicio' && t('atencion_min') ? Number(t('atencion_min')) : null,
          atencion_nota: tipo === 'servicio' ? vacio(t('atencion_nota')) : null,
        },
        vitrina?.id,
      )
      onGuardada(guardada)
    } catch (err) {
      setAviso({ ok: false, texto: mensajeError(err) })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form className={s.tarjeta} onSubmit={guardar}>
      <h2 className={s.h2}>{vitrina ? 'Editando los datos de tu vitrina' : 'Datos de tu vitrina'}</h2>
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
          value={categoria}
          onChange={(e) => {
            setCategoria(e.target.value)
            const c = CATEGORIAS.find((x) => x.id === e.target.value)
            if (c) setEstilo(c.estiloSugerido)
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
      <div className={ui.field}>
        <span>
          Ícono de tu vitrina <span className={ui.hint}>(si no tienes logo; si no eliges, salen tus iniciales)</span>
        </span>
        <ElegirIcono valor={icono} onCambio={setIcono} ninguno="Iniciales" />
      </div>
      <div className={ui.field}>
        Color de tu vitrina
        <Colores valor={estilo} onCambio={setEstilo} sugerido={CATEGORIAS.find((c) => c.id === categoria)?.estiloSugerido} />
      </div>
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
      <span className={ui.hint}>Tu WhatsApp es el botón para pedirte y es el único dato tuyo que se ve. Tu depto nunca aparece.</span>

      <div className={s.bloque}>
        <strong>¿Cuándo atiendes?</strong>
        <div className={s.chips} role="group" aria-label="Días que atiendes">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <button
              key={d}
              type="button"
              className={s.chip}
              aria-pressed={dias.includes(d)}
              onClick={() => setDias(dias.includes(d) ? dias.filter((x) => x !== d) : [...dias, d])}
            >
              {DIAS_CORTOS[d]}
            </button>
          ))}
        </div>
        <div className={s.fila}>
          <label className={ui.field}>
            Desde
            <input className={ui.input} type="time" name="hora_desde" defaultValue={vitrina?.hora_desde ?? '10:00'} />
          </label>
          <label className={ui.field}>
            Hasta
            <input className={ui.input} type="time" name="hora_hasta" defaultValue={vitrina?.hora_hasta ?? '19:00'} />
          </label>
        </div>
        <label className={s.check}>
          <input type="checkbox" checked={festivos} onChange={(e) => setFestivos(e.target.checked)} />
          <span>Atiendo los días festivos</span>
        </label>
      </div>

      {tipo === 'servicio' && (
        <div className={s.bloque}>
          <strong>Cada atención</strong>
          <div className={s.fila}>
            <label className={ui.field}>
              Cómo se llama
              <input className={ui.input} name="atencion_nombre" defaultValue={vitrina?.atencion_nombre ?? ''} maxLength={30} placeholder="Ej: Entrega del equipo, Corte, Clase" />
            </label>
            <label className={ui.field}>
              Cuánto dura
              <select className={s.select} name="atencion_min" defaultValue={String(vitrina?.atencion_min ?? 60)} style={{ minHeight: 52 }}>
                {DURACIONES.map((d) => (
                  <option key={d.min} value={d.min}>
                    {d.texto}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className={ui.field}>
            <span>
              Comentario <span className={ui.hint}>(opcional)</span>
            </span>
            <textarea
              className={`${ui.input} ${s.textarea}`}
              name="atencion_nota"
              defaultValue={vitrina?.atencion_nota ?? ''}
              maxLength={200}
              placeholder="Ej: La reparación toma 24 horas hábiles según el equipo."
            />
          </label>
          <span className={ui.hint}>Con esto armamos las horas que ven tus vecinos al agendar.</span>
        </div>
      )}
      {aviso && (
        <p className={aviso.ok ? s.ok : s.error} role="status">
          {aviso.texto}
        </p>
      )}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="submit" className={ui.bigBtn} disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        {onCancelar && (
          <button type="button" className={ui.bigBtnOutline} onClick={onCancelar} disabled={guardando}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}

/** Datos del puesto ya guardados, en chico, con botón para volver a editarlos. */
function ResumenPuesto({ vitrina, onEditar }: { vitrina: VitrinaFila; onEditar: () => void }) {
  const categoria = CATEGORIAS.find((c) => c.id === vitrina.categoria)?.nombre
  const duracion = DURACIONES.find((d) => d.min === vitrina.atencion_min)?.texto
  const horario =
    vitrina.hora_desde && vitrina.hora_hasta && vitrina.dias.length
      ? describirHorario({ dias: [...vitrina.dias].sort(), desde: vitrina.hora_desde.slice(0, 5), hasta: vitrina.hora_hasta.slice(0, 5) })
      : 'Sin horario'
  return (
    <section className={`${s.tarjeta} ${s.resumen}`} aria-labelledby="resumen-puesto">
      <div className={s.resumenCabeza}>
        <span className={s.guardado}>
          <Icon name="check" size={16} /> Guardado
        </span>
        <h2 id="resumen-puesto" className={s.h2} style={{ marginRight: 'auto' }}>
          {vitrina.nombre}
        </h2>
        <button type="button" className={ui.bigBtnOutline} onClick={onEditar}>
          Editar datos
        </button>
      </div>
      {vitrina.aprobada ? (
        <p className={s.ok} style={{ margin: 0 }}>
          A la vista en <Link to={`/${vitrina.slug}`} className={s.link}>barriovertical.cl/{vitrina.slug}</Link>
        </p>
      ) : (
        <p className={s.error} style={{ margin: 0, background: '#f7e6bf', color: '#6b4a0c' }}>
          Tu vitrina está pausada por la administración. Escríbenos si no sabes por qué.
        </p>
      )}
      <dl className={s.datos}>
        <dt>Tipo</dt>
        <dd>
          {vitrina.tipo === 'servicio' ? 'Doy un servicio' : 'Vendo productos'}
          {categoria ? ` · ${categoria}` : ''}
        </dd>
        <dt>Atiendes</dt>
        <dd>
          {horario}
          {vitrina.atiende_festivos ? ' · también festivos' : ''}
        </dd>
        {vitrina.tipo === 'servicio' && (
          <>
            <dt>Cada atención</dt>
            <dd>{[vitrina.atencion_nombre, duracion].filter(Boolean).join(' · ') || 'Sin datos'}</dd>
          </>
        )}
        <dt>WhatsApp</dt>
        <dd>{vitrina.whatsapp ?? 'Falta tu WhatsApp'}</dd>
      </dl>
    </section>
  )
}

const DURACIONES = [
  { min: 15, texto: '15 minutos' },
  { min: 30, texto: '30 minutos' },
  { min: 45, texto: '45 minutos' },
  { min: 60, texto: '1 hora' },
  { min: 90, texto: '1 hora y media' },
  { min: 120, texto: '2 horas' },
  { min: 180, texto: '3 horas' },
  { min: 240, texto: '4 horas' },
]

const FRANJAS = [
  { nombre: 'Mañana', desde: '08:00', hasta: '12:00' },
  { nombre: 'Tarde', desde: '12:00', hasta: '19:00' },
  { nombre: 'Noche', desde: '19:00', hasta: '23:00' },
]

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
  const [promo, setPromo] = useState(false)
  const [cuando, setCuando] = useState<'siempre' | 'horario'>('siempre')
  const [franja, setFranja] = useState<Horario>({ dias: [1, 2, 3, 4, 5, 6], desde: '12:00', hasta: '19:00' })
  const [icono, setIcono] = useState<IlusKind | null>(null)
  const [guardada, setGuardada] = useState<{ nombre: string; copia: boolean } | null>(null)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const nombreRef = useRef<HTMLInputElement>(null)
  const palabra = vitrina.tipo === 'servicio' ? 'servicio' : 'producto'

  // El aviso de guardado se va solo después de un rato
  useEffect(() => {
    if (!guardada) return
    const t = window.setTimeout(() => setGuardada(null), 12000)
    return () => window.clearTimeout(t)
  }, [guardada])

  function agregarOtro() {
    setGuardada(null)
    nombreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    nombreRef.current?.focus({ preventScroll: true })
  }

  async function duplicar(p: PublicacionFila) {
    try {
      await crearPublicacion({
        vitrina_id: p.vitrina_id,
        tipo: p.tipo,
        nombre: `${p.nombre} (copia)`.slice(0, 80),
        descripcion: p.descripcion,
        precio: p.precio,
        precio_tipo: p.precio_tipo,
        foto: p.foto,
        stock: p.stock,
        es_promo: p.es_promo,
        promo_nota: p.promo_nota,
        modo: p.modo,
        horario: p.horario,
        publicar_desde: p.publicar_desde,
        ilus: p.ilus,
      })
      await recargar()
      setGuardada({ nombre: `${p.nombre} (copia)`, copia: true })
    } catch {
      setError('No pudimos duplicarlo. Prueba de nuevo.')
    }
  }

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
      const stockTxt = String(f.get('stock') ?? '').replace(/\D/g, '')
      const desde = String(f.get('publicar_desde') ?? '')
      await crearPublicacion({
        vitrina_id: vitrina.id,
        tipo: vitrina.tipo === 'servicio' ? 'servicio' : 'producto',
        nombre,
        descripcion: String(f.get('descripcion') ?? '').trim() || null,
        precio: precioTipo === 'a_convenir' || !precioTxt ? null : Number(precioTxt),
        precio_tipo: precioTipo,
        foto,
        stock: vitrina.tipo === 'venta' && stockTxt ? Number(stockTxt) : null,
        es_promo: promo,
        promo_nota: promo ? String(f.get('promo_nota') ?? '').trim() || null : null,
        modo: cuando,
        horario: cuando === 'horario' ? { ...franja, dias: [...franja.dias].sort() } : null,
        publicar_desde: desde ? new Date(desde).toISOString() : null,
        ilus: icono,
      })
      form.reset()
      setArchivo(null)
      setIcono(null)
      setGuardada({ nombre, copia: false })
      setPromo(false)
      setCuando('siempre')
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
              {p.foto ? <img src={fotoPublica(p.foto)} alt="" className={s.miniatura} /> : <span className={s.miniatura} aria-hidden="true">{p.ilus && <Ilus kind={p.ilus as IlusKind} color="var(--accion)" />}</span>}
              <span className={s.itemTexto}>
                <strong>{p.nombre}</strong>
                <span className={ui.hint}>{p.precio != null ? (p.precio_tipo === 'desde' ? `Desde ${clp(p.precio)}` : clp(p.precio)) : 'A convenir'}</span>
                <span className={s.etiquetas}>
                  {p.es_promo && <span className={s.etiqueta}>Promo{p.promo_nota ? `: ${p.promo_nota}` : ''}</span>}
                  {p.stock != null && <span className={s.etiqueta}>Stock: {p.stock}</span>}
                  {p.modo === 'horario' && p.horario && <span className={s.etiqueta}>{describirHorario(p.horario)}</span>}
                  {p.publicar_desde && new Date(p.publicar_desde) > new Date() && (
                    <span className={s.etiqueta}>Se muestra desde el {new Date(p.publicar_desde).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  )}
                </span>
              </span>
              <select className={s.select} aria-label={`Estado de ${p.nombre}`} value={p.estado} onChange={(e) => estado(p, e.target.value as EstadoOferta)}>
                {ESTADOS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
              <button type="button" className={s.textoBtn} onClick={() => setEditandoId(editandoId === p.id ? null : p.id)} aria-expanded={editandoId === p.id}>
                Editar
              </button>
              <button type="button" className={s.textoBtn} onClick={() => duplicar(p)} aria-label={`Duplicar ${p.nombre}`}>
                Duplicar
              </button>
              <button type="button" className={s.quitar} onClick={() => quitar(p)} aria-label={`Borrar ${p.nombre}`}>
                Borrar
              </button>
              {editandoId === p.id && (
                <EditarPublicacion
                  p={p}
                  conStock={vitrina.tipo === 'venta'}
                  onCancelar={() => setEditandoId(null)}
                  onGuardada={async (nombre) => {
                    setEditandoId(null)
                    await recargar()
                    setGuardada({ nombre, copia: false })
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={agregar} style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
        <strong>Agregar</strong>
        <label className={ui.field}>
          Nombre
          <input ref={nombreRef} className={ui.input} name="nombre" maxLength={80} placeholder={vitrina.tipo === 'servicio' ? 'Ej: Manicure simple' : 'Ej: Empanada de pino'} />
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
        <label className={ui.field}>
          <span>
            Detalle <span className={ui.hint}>(opcional)</span>
          </span>
          <input className={ui.input} name="descripcion" maxLength={300} placeholder={vitrina.tipo === 'servicio' ? 'Ej: incluye limpieza interna' : 'Ej: horneadas el mismo día'} />
        </label>
        {vitrina.tipo === 'venta' && (
          <label className={ui.field}>
            <span>
              Stock <span className={ui.hint}>(opcional, déjalo vacío si no llevas inventario)</span>
            </span>
            <input className={ui.input} name="stock" inputMode="numeric" placeholder="Ej: 12" />
          </label>
        )}
        <label className={s.check}>
          <input type="checkbox" checked={promo} onChange={(e) => setPromo(e.target.checked)} />
          <span>Es una promoción</span>
        </label>
        {promo && (
          <label className={ui.field}>
            Texto de la promo
            <input className={ui.input} name="promo_nota" maxLength={60} placeholder="Ej: 2 por $4.000" />
          </label>
        )}
        <div className={ui.field}>
          ¿Cuándo se muestra?
          <div className={s.opciones}>
            <button type="button" className={s.opcion} aria-pressed={cuando === 'siempre'} onClick={() => setCuando('siempre')}>
              Siempre
            </button>
            <button type="button" className={s.opcion} aria-pressed={cuando === 'horario'} onClick={() => setCuando('horario')}>
              En un horario
            </button>
          </div>
        </div>
        {cuando === 'horario' && (
          <div className={s.bloque} style={{ borderTop: 0, paddingTop: 0 }}>
            <div className={s.chips} role="group" aria-label="Momento del día">
              {FRANJAS.map((fr) => (
                <button
                  key={fr.nombre}
                  type="button"
                  className={s.chip}
                  aria-pressed={franja.desde === fr.desde && franja.hasta === fr.hasta}
                  onClick={() => setFranja({ ...franja, desde: fr.desde, hasta: fr.hasta })}
                >
                  {fr.nombre}
                </button>
              ))}
            </div>
            <div className={s.chips} role="group" aria-label="Días">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={s.chip}
                  aria-pressed={franja.dias.includes(d)}
                  onClick={() => setFranja({ ...franja, dias: franja.dias.includes(d) ? franja.dias.filter((x) => x !== d) : [...franja.dias, d] })}
                >
                  {DIAS_CORTOS[d]}
                </button>
              ))}
            </div>
            <div className={s.fila}>
              <label className={ui.field}>
                Desde
                <input className={ui.input} type="time" value={franja.desde} onChange={(e) => setFranja({ ...franja, desde: e.target.value })} />
              </label>
              <label className={ui.field}>
                Hasta
                <input className={ui.input} type="time" value={franja.hasta} onChange={(e) => setFranja({ ...franja, hasta: e.target.value })} />
              </label>
            </div>
            <span className={ui.hint}>Fuera de ese horario tus vecinos lo ven como «vuelve a las…».</span>
          </div>
        )}
        <label className={ui.field}>
          <span>
            Publicar desde <span className={ui.hint}>(opcional, para programar el lanzamiento)</span>
          </span>
          <input className={ui.input} type="datetime-local" name="publicar_desde" />
        </label>
        <label className={s.archivo}>
          <input type="file" accept="image/*" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
          <span className={s.archivoBtn}>
            <Icon name="camera" /> {archivo ? archivo.name : 'Foto (opcional)'}
          </span>
        </label>
        <span className={ui.hint}>Al guardar, la foto se achica sola para la web.</span>
        {!archivo && (
          <div className={ui.field}>
            <span>
              Sin foto, ¿qué ícono le ponemos? <span className={ui.hint}>(opcional)</span>
            </span>
            <ElegirIcono valor={icono} onCambio={setIcono} ninguno="El de siempre" />
          </div>
        )}
        {error && (
          <p className={s.error} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={ui.bigBtn} disabled={guardando}>
          {guardando ? 'Guardando…' : `Guardar ${palabra}`}
        </button>
      </form>
      {guardada && (
        <div className={s.guardado} role="status">
          <div className={s.guardadoTexto}>
            <strong>{guardada.copia ? 'Listo, lo duplicamos' : `Listo, tu ${palabra} quedó guardado`}</strong>
            <span>«{guardada.nombre}» ya se ve en tu vitrina.{guardada.copia ? ' Cámbiale el nombre o bórralo si no lo necesitas.' : ''}</span>
          </div>
          <div className={s.guardadoBotones}>
            <button type="button" className={ui.bigBtn} onClick={agregarOtro}>
              Agregar otro {palabra}
            </button>
            <Link to={`/${vitrina.slug}`} className={ui.bigBtnOutline}>
              Ver mi vitrina
            </Link>
            <button type="button" className={s.textoBtn} onClick={() => setGuardada(null)}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

const haceCuanto = (iso: string) => {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 1) return 'recién'
  if (min < 60) return `hace ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} h`
  return new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })
}

/** Cada vez que alguien aprieta «Pedir por WhatsApp» en tu vitrina. No se guarda quién fue. */
function PasaronPorTuVitrina({ vitrinaId }: { vitrinaId: string }) {
  const [lista, setLista] = useState<PedidoWhatsapp[] | null>(null)
  const [ocupado, setOcupado] = useState<string | null>(null)
  const cargar = () => pedidosDeMiVitrina(vitrinaId).then(setLista, () => setLista([]))
  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vitrinaId])

  async function decidir(p: PedidoWhatsapp, vendido: boolean) {
    setOcupado(p.id)
    try {
      await confirmarPedido(p.id, vendido)
      await cargar()
    } finally {
      setOcupado(null)
    }
  }

  if (!lista) return null
  return (
    <section id="pasaron" className={s.tarjeta} style={{ marginTop: 16 }}>
      <h2 className={s.h2}>Pasaron por tu vitrina</h2>
      <p className={ui.hint} style={{ margin: 0 }}>
        Cada vez que alguien aprieta «Pedir por WhatsApp», aparece acá lo que eligió y te llega un correo. No guardamos quién fue: eso lo ves en tu WhatsApp. Si se vende, márcalo y se descuenta del stock.
      </p>
      {lista.length === 0 ? (
        <p className={ui.hint} style={{ margin: 0 }}>Todavía nadie ha pedido. Comparte tu link para que te encuentren.</p>
      ) : (
        <ul className={s.pasaron}>
          {lista.map((p) => (
            <li key={p.id}>
              <span className={s.pasaronTexto}>
                <span>{p.resumen}</span>
                <span className={ui.hint}>
                  {haceCuanto(p.creada_en)}
                  {p.estado === 'vendido' && ' · Vendido'}
                  {p.estado === 'no_concretado' && ' · No se concretó'}
                </span>
              </span>
              {p.estado === 'pendiente' && (
                <span className={s.pasaronBotones}>
                  <button type="button" className={ui.softBtn} disabled={ocupado === p.id} onClick={() => decidir(p, true)}>
                    {p.items.length > 0 ? 'Se vendió (baja el stock)' : 'Se vendió'}
                  </button>
                  <button type="button" className={s.textoBtn} disabled={ocupado === p.id} onClick={() => decidir(p, false)}>
                    No se concretó
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** Editar algo ya publicado: nombre, precio, detalle, stock, promo e ícono. */
function EditarPublicacion({
  p,
  conStock,
  onCancelar,
  onGuardada,
}: {
  p: PublicacionFila
  conStock: boolean
  onCancelar: () => void
  onGuardada: (nombre: string) => void
}) {
  const [icono, setIcono] = useState<IlusKind | null>((p.ilus as IlusKind | null) ?? null)
  const [promo, setPromo] = useState(p.es_promo)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const nombre = String(f.get('nombre') ?? '').trim()
    if (nombre.length < 2) return setError('Escribe el nombre.')
    const precioTxt = String(f.get('precio') ?? '').replace(/\D/g, '')
    const precioTipo = String(f.get('precio_tipo')) as PrecioTipo
    const stockTxt = String(f.get('stock') ?? '').replace(/\D/g, '')
    setGuardando(true)
    setError('')
    try {
      await actualizarPublicacion(p.id, {
        nombre,
        descripcion: String(f.get('descripcion') ?? '').trim() || null,
        precio: precioTipo === 'a_convenir' || !precioTxt ? null : Number(precioTxt),
        precio_tipo: precioTipo,
        stock: conStock && stockTxt ? Number(stockTxt) : null,
        es_promo: promo,
        promo_nota: promo ? String(f.get('promo_nota') ?? '').trim() || null : null,
        ilus: icono,
      })
      onGuardada(nombre)
    } catch {
      setError('No pudimos guardar los cambios. Prueba de nuevo.')
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} className={s.editar}>
      <label className={ui.field}>
        Nombre
        <input className={ui.input} name="nombre" defaultValue={p.nombre} maxLength={80} />
      </label>
      <div className={s.fila}>
        <label className={ui.field}>
          Precio
          <input className={ui.input} name="precio" inputMode="numeric" defaultValue={p.precio ?? ''} />
        </label>
        <label className={ui.field}>
          Tipo de precio
          <select className={s.select} name="precio_tipo" defaultValue={p.precio_tipo} style={{ minHeight: 52 }}>
            <option value="fijo">Precio fijo</option>
            <option value="desde">Desde</option>
            <option value="a_convenir">A convenir</option>
          </select>
        </label>
      </div>
      <label className={ui.field}>
        <span>
          Detalle <span className={ui.hint}>(opcional)</span>
        </span>
        <input className={ui.input} name="descripcion" defaultValue={p.descripcion ?? ''} maxLength={300} />
      </label>
      {conStock && (
        <label className={ui.field}>
          <span>
            Stock <span className={ui.hint}>(vacío si no llevas inventario)</span>
          </span>
          <input className={ui.input} name="stock" inputMode="numeric" defaultValue={p.stock ?? ''} />
        </label>
      )}
      <label className={s.check}>
        <input type="checkbox" checked={promo} onChange={(e) => setPromo(e.target.checked)} /> Es promo
      </label>
      {promo && (
        <label className={ui.field}>
          Nota de la promo
          <input className={ui.input} name="promo_nota" defaultValue={p.promo_nota ?? ''} maxLength={60} placeholder="Ej: solo esta semana" />
        </label>
      )}
      {!p.foto && (
        <div className={ui.field}>
          Ícono
          <ElegirIcono valor={icono} onCambio={setIcono} ninguno="El de siempre" />
        </div>
      )}
      {error && <p className={s.error}>{error}</p>}
      <div className={s.guardadoBotones}>
        <button type="submit" className={ui.bigBtn} disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
        <button type="button" className={s.textoBtn} onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
