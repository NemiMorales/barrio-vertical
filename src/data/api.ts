// Capa de datos: la única puerta a Supabase. Los componentes solo llaman a estas funciones.
import { fotoPublica, supabase } from '../lib/supabase'
import { estiloInfo } from './estilos'
import type { EstadoOferta, Estilo, Horario, IlusKind, Negocio, Oferta, PrecioTipo } from './types'

export interface VitrinaFila {
  id: string
  owner_id: string
  slug: string
  nombre: string
  tipo: 'venta' | 'servicio'
  categoria: string | null
  eslogan: string | null
  bajada: string | null
  descripcion: string | null
  datos: string[]
  estilo: Estilo
  ilus: string | null
  whatsapp: string | null
  instagram: string | null
  portada: string | null
  visible: boolean
  aprobada: boolean
}

export type VitrinaEditable = Pick<
  VitrinaFila,
  'slug' | 'nombre' | 'tipo' | 'categoria' | 'eslogan' | 'bajada' | 'descripcion' | 'estilo' | 'whatsapp' | 'instagram'
>

export interface PublicacionFila {
  id: string
  vitrina_id: string
  tipo: 'producto' | 'servicio'
  nombre: string
  descripcion: string | null
  ilus: string | null
  foto: string | null
  precio: number | null
  precio_tipo: PrecioTipo
  unidad: string | null
  modo: 'siempre' | 'horario'
  horario: Horario | null
  estado: EstadoOferta
  agotado_el: string | null
  es_promo: boolean
  promo_nota: string | null
  orden: number
}

export type NuevaPublicacion = Pick<PublicacionFila, 'vitrina_id' | 'tipo' | 'nombre' | 'precio' | 'precio_tipo' | 'foto'>

/** Slugs que la web usa para sus propias páginas. */
export const SLUGS_RESERVADOS = ['panel', 'cuenta', 'entrar', 'privacidad', 'quiero-mi-vitrina', 'como-vender', 'admin', 'api']

const COLUMNAS_VITRINA =
  'id, owner_id, slug, nombre, tipo, categoria, eslogan, bajada, descripcion, datos, estilo, ilus, whatsapp, instagram, portada, visible, aprobada'

const hoy = () => new Date().toISOString().slice(0, 10)

const iniciales = (nombre: string) =>
  nombre
    .split(/\s+/)
    .filter((p) => p.length > 2 || /^[A-ZÁÉÍÓÚÑ]/.test(p))
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || nombre.slice(0, 2).toUpperCase()

export function aNegocio(v: VitrinaFila): Negocio {
  return {
    id: v.id,
    vecinoId: v.owner_id,
    categoriaId: v.categoria ?? '',
    slug: v.slug,
    nombre: v.nombre,
    tipo: v.tipo,
    iniciales: iniciales(v.nombre),
    eslogan: v.eslogan ?? '',
    bajada: v.bajada ?? '',
    descripcion: v.descripcion ?? '',
    datos: v.datos ?? [],
    ilus: (v.ilus as IlusKind | null) ?? estiloInfo(v.estilo).ilus,
    estilo: v.estilo,
    visibilidad: 'publico',
    whatsapp: v.whatsapp ?? '',
    whatsappAfuera: true,
    redes: v.instagram ? { instagram: v.instagram } : {},
    activoHasta: '',
  }
}

export function aOferta(p: PublicacionFila, estilo: Estilo): Oferta {
  // «Se acabó hoy» vuelve solo al día siguiente
  const estado: EstadoOferta = p.estado === 'agotado_hoy' && p.agotado_el && p.agotado_el < hoy() ? 'disponible' : p.estado
  return {
    id: p.id,
    negocioId: p.vitrina_id,
    tipo: p.tipo,
    nombre: p.nombre,
    descripcion: p.descripcion ?? undefined,
    ilus: (p.ilus as IlusKind | null) ?? estiloInfo(estilo).ilus,
    foto: p.foto ? fotoPublica(p.foto) : undefined,
    precio: p.precio,
    precioTipo: p.precio_tipo,
    unidad: p.unidad ?? undefined,
    modo: p.modo,
    horario: p.horario ?? undefined,
    estado,
    esPromo: p.es_promo,
    promoNota: p.promo_nota ?? undefined,
  }
}

function falla(error: { message: string } | null): void {
  if (error) throw new Error(error.message)
}

/* ───────────── Lectura pública ───────────── */

export async function listVitrinasPublicas(): Promise<Negocio[]> {
  const { data, error } = await supabase.from('vitrinas').select(COLUMNAS_VITRINA).eq('aprobada', true).eq('visible', true).order('nombre')
  falla(error)
  return (data as VitrinaFila[]).map(aNegocio)
}

export async function getNegocioBySlug(slug: string): Promise<Negocio | undefined> {
  const { data, error } = await supabase.from('vitrinas').select(COLUMNAS_VITRINA).eq('slug', slug.toLowerCase()).maybeSingle()
  falla(error)
  return data ? aNegocio(data as VitrinaFila) : undefined
}

export async function listOfertas(negocio: Pick<Negocio, 'id' | 'estilo'>): Promise<Oferta[]> {
  const { data, error } = await supabase.from('publicaciones').select('*').eq('vitrina_id', negocio.id).order('orden').order('creada_en')
  falla(error)
  return (data as PublicacionFila[]).map((p) => aOferta(p, negocio.estilo))
}

/* ───────────── Panel de quien vende ───────────── */

export async function miVitrina(): Promise<VitrinaFila | null> {
  const { data: u } = await supabase.auth.getUser()
  if (!u.user) return null
  const { data, error } = await supabase.from('vitrinas').select(COLUMNAS_VITRINA).eq('owner_id', u.user.id).maybeSingle()
  falla(error)
  return (data as VitrinaFila | null) ?? null
}

/** Traduce los errores de la base a algo que se entienda. */
export function mensajeError(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e)
  if (/duplicate key|vitrinas_slug_key/.test(m)) return 'Ese link ya lo usa otra vitrina. Prueba con otro.'
  if (/row-level security/.test(m)) return 'Tu correo todavía no está autorizado para tener vitrina.'
  if (/whatsapp_check|vitrinas_whatsapp/.test(m)) return 'Revisa tu WhatsApp: usa solo números, como +56 9 1234 5678.'
  if (/slug_check|reservado/.test(m)) return 'El link solo puede tener minúsculas, números y guiones, de 3 a 30 caracteres.'
  return 'Algo falló al guardar. Prueba de nuevo en un rato.'
}

export async function guardarVitrina(datos: VitrinaEditable, id?: string): Promise<VitrinaFila> {
  const q = id
    ? supabase.from('vitrinas').update(datos).eq('id', id).select(COLUMNAS_VITRINA).single()
    : supabase.from('vitrinas').insert(datos).select(COLUMNAS_VITRINA).single()
  const { data, error } = await q
  falla(error)
  return data as VitrinaFila
}

export async function misPublicaciones(vitrinaId: string): Promise<PublicacionFila[]> {
  const { data, error } = await supabase.from('publicaciones').select('*').eq('vitrina_id', vitrinaId).order('orden').order('creada_en')
  falla(error)
  return data as PublicacionFila[]
}

export async function crearPublicacion(p: NuevaPublicacion): Promise<void> {
  const { error } = await supabase.from('publicaciones').insert(p)
  falla(error)
}

export async function cambiarEstado(id: string, estado: EstadoOferta): Promise<void> {
  const { error } = await supabase
    .from('publicaciones')
    .update({ estado, agotado_el: estado === 'agotado_hoy' ? hoy() : null })
    .eq('id', id)
  falla(error)
}

export async function borrarPublicacion(p: Pick<PublicacionFila, 'id' | 'foto'>): Promise<void> {
  const { error } = await supabase.from('publicaciones').delete().eq('id', p.id)
  falla(error)
  if (p.foto) await supabase.storage.from('fotos').remove([p.foto])
}

/** Sube una foto ya achicada y devuelve su ruta dentro del bucket. */
export async function subirFoto(bucket: 'fotos' | 'solicitudes', carpeta: string, blob: Blob, extension: string): Promise<string> {
  const ruta = `${carpeta}/${crypto.randomUUID()}.${extension}`
  const { error } = await supabase.storage.from(bucket).upload(ruta, blob, { contentType: blob.type, upsert: false })
  falla(error)
  return ruta
}

/* ───────────── Quiero mi vitrina ───────────── */

export interface Solicitud {
  nombre_negocio: string
  tipo: 'venta' | 'servicio'
  que_ofrece: string
  whatsapp: string
  instagram: string
  email: string
  foto: string | null
}

export async function enviarSolicitud(s: Solicitud): Promise<void> {
  const { error } = await supabase.from('solicitudes').insert(s)
  falla(error)
}

/* ───────────── Datos y cuenta ───────────── */

export interface PedidoDatos {
  nombre: string
  contacto: string
  pedido: 'ver' | 'corregir' | 'borrar' | 'otro'
  mensaje: string
}

/** Pedido de alguien sin cuenta para ver, corregir o borrar sus datos. */
export async function enviarPedidoDatos(p: PedidoDatos): Promise<void> {
  const { error } = await supabase.from('pedidos_datos').insert(p)
  falla(error)
}

async function borrarCarpeta(carpeta: string): Promise<void> {
  const { data, error } = await supabase.storage.from('fotos').list(carpeta, { limit: 1000 })
  falla(error)
  const rutas = (data ?? []).map((f) => `${carpeta}/${f.name}`)
  if (rutas.length) {
    const { error: e2 } = await supabase.storage.from('fotos').remove(rutas)
    falla(e2)
  }
}

/** Borra la vitrina, sus publicaciones y sus fotos. La cuenta sigue. */
export async function borrarMiVitrina(vitrinaId: string, carpeta: string): Promise<void> {
  await borrarCarpeta(carpeta)
  const { error } = await supabase.from('vitrinas').delete().eq('id', vitrinaId)
  falla(error)
}

/** Borra las fotos y luego la cuenta completa (vitrina y publicaciones se van con ella). */
export async function eliminarMiCuenta(carpeta: string): Promise<void> {
  await borrarCarpeta(carpeta)
  const { error } = await supabase.rpc('eliminar_mi_cuenta')
  falla(error)
  await supabase.auth.signOut({ scope: 'local' })
}
