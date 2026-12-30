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
  dias: number[]
  hora_desde: string | null
  hora_hasta: string | null
  atiende_festivos: boolean
  atencion_nombre: string | null
  atencion_min: number | null
  atencion_nota: string | null
}

export type VitrinaEditable = Pick<
  VitrinaFila,
  | 'slug'
  | 'nombre'
  | 'tipo'
  | 'categoria'
  | 'eslogan'
  | 'bajada'
  | 'descripcion'
  | 'estilo'
  | 'whatsapp'
  | 'instagram'
  | 'dias'
  | 'hora_desde'
  | 'hora_hasta'
  | 'atiende_festivos'
  | 'atencion_nombre'
  | 'atencion_min'
  | 'atencion_nota'
  | 'ilus'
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
  stock: number | null
  publicar_desde: string | null
}

export type NuevaPublicacion = Pick<
  PublicacionFila,
  | 'vitrina_id'
  | 'tipo'
  | 'nombre'
  | 'descripcion'
  | 'precio'
  | 'precio_tipo'
  | 'foto'
  | 'stock'
  | 'es_promo'
  | 'promo_nota'
  | 'modo'
  | 'horario'
  | 'publicar_desde'
  | 'ilus'
>

/** Slugs que la web usa para sus propias páginas. */
export const SLUGS_RESERVADOS = ['panel', 'cuenta', 'perfil', 'vitrinear', 'entrar', 'privacidad', 'quiero-mi-vitrina', 'como-vender', 'admin', 'api', 'soporte']

const COLUMNAS_VITRINA =
  'id, owner_id, slug, nombre, tipo, categoria, eslogan, bajada, descripcion, datos, estilo, ilus, whatsapp, instagram, portada, visible, aprobada, dias, hora_desde, hora_hasta, atiende_festivos, atencion_nombre, atencion_min, atencion_nota'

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
    icono: (v.ilus as IlusKind | null) ?? null,
    estilo: v.estilo,
    visibilidad: 'publico',
    whatsapp: v.whatsapp ?? '',
    whatsappAfuera: true,
    redes: v.instagram ? { instagram: v.instagram } : {},
    activoHasta: '',
    dias: v.dias ?? [1, 2, 3, 4, 5, 6],
    horaDesde: v.hora_desde ?? undefined,
    horaHasta: v.hora_hasta ?? undefined,
    atiendeFestivos: v.atiende_festivos ?? false,
    atencionNombre: v.atencion_nombre ?? undefined,
    atencionMin: v.atencion_min ?? undefined,
    atencionNota: v.atencion_nota ?? undefined,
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
    stock: p.stock,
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
  const { data, error } = await supabase
    .from('publicaciones')
    .select('*')
    .eq('vitrina_id', negocio.id)
    .or(`publicar_desde.is.null,publicar_desde.lte.${new Date().toISOString()}`)
    .order('orden')
    .order('creada_en')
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

export type CambiosPublicacion = Partial<Pick<PublicacionFila, 'nombre' | 'descripcion' | 'precio' | 'precio_tipo' | 'stock' | 'ilus' | 'es_promo' | 'promo_nota'>>

export async function actualizarPublicacion(id: string, cambios: CambiosPublicacion): Promise<void> {
  const { error } = await supabase.from('publicaciones').update(cambios).eq('id', id)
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

/* ───────────── Perfil (comprador o vendedor) ───────────── */

export interface Perfil {
  id: string
  rol: 'comprador' | 'vendedor'
  nombre: string | null
  torre: string | null
  gustos: string[]
  color: Estilo
  tutorial_visto: boolean
}

export async function miPerfil(): Promise<Perfil | null> {
  const { data, error } = await supabase.from('perfiles').select('id, rol, nombre, torre, gustos, color, tutorial_visto').maybeSingle()
  falla(error)
  return (data as Perfil | null) ?? null
}

export type CambiosPerfil = Partial<Pick<Perfil, 'nombre' | 'torre' | 'gustos' | 'color' | 'tutorial_visto'>>

export async function actualizarPerfil(id: string, p: CambiosPerfil): Promise<Perfil> {
  const { data, error } = await supabase.from('perfiles').update(p).eq('id', id).select('id, rol, nombre, torre, gustos, color, tutorial_visto').single()
  falla(error)
  return data as Perfil
}

export interface NuevoPerfil {
  rol: Perfil['rol']
  codigo?: string
  nombre?: string
  torre?: string
  gustos?: string[]
  color?: Estilo
}

/** Crea el perfil. Vendedor: correo autorizado. Comprador: código del edificio. */
export async function crearMiPerfil(p: NuevoPerfil): Promise<void> {
  const { error } = await supabase.rpc('crear_mi_perfil', {
    p_rol: p.rol,
    p_codigo: p.codigo ?? null,
    p_nombre: p.nombre ?? null,
    p_torre: p.torre ?? null,
    p_gustos: p.gustos ?? [],
    p_color: p.color ?? 'horno',
  })
  if (!error) return
  if (/codigo_invalido/.test(error.message)) throw new Error('codigo_invalido')
  if (/no_autorizado/.test(error.message)) throw new Error('no_autorizado')
  throw new Error(error.message)
}

/* ───────────── Administración ───────────── */

export interface SolicitudFila extends Solicitud {
  id: string
  estado: 'nueva' | 'aprobada' | 'rechazada'
  creada_en: string
}

export async function soyAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('soy_admin')
  if (error) return false
  return data === true
}

export async function listarSolicitudes(): Promise<SolicitudFila[]> {
  const { data, error } = await supabase
    .from('solicitudes')
    .select('id, nombre_negocio, tipo, que_ofrece, whatsapp, instagram, email, foto, estado, creada_en')
    .order('creada_en', { ascending: false })
  falla(error)
  return (data ?? []) as SolicitudFila[]
}

/** Autoriza el correo de la solicitud y le manda el aviso «¡Tu vitrina está autorizada!». */
export async function autorizarSolicitud(id: string): Promise<{ correo: 'enviado' | 'no_enviado' }> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('sin_sesion')
  const r = await fetch('/api/autorizar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id }),
  })
  if (!r.ok) throw new Error('no_autorizado')
  const j = (await r.json()) as { correo?: string }
  return { correo: j.correo === 'enviado' ? 'enviado' : 'no_enviado' }
}

export async function rechazarSolicitud(id: string): Promise<void> {
  const { error } = await supabase.rpc('rechazar_solicitud', { p_id: id })
  falla(error)
}

/* ───────────── Planes ───────────── */

export type PlanId = 'mensual' | 'semestral' | 'anual'

export const PLANES_INFO: { id: PlanId; nombre: string; precio: string; nota: string }[] = [
  { id: 'mensual', nombre: 'Mensual', precio: '$2.500', nota: 'al mes' },
  { id: 'semestral', nombre: 'Semestral', precio: '$13.500', nota: 'cada 6 meses, 10% menos' },
  { id: 'anual', nombre: 'Anual', precio: '$25.500', nota: 'al año, 15% menos' },
]

export interface PlanFila {
  vitrina_id: string
  plan: PlanId | null
  elegido_en: string | null
  prueba_hasta: string
  pagado_hasta: string | null
}

export async function miPlan(vitrinaId: string): Promise<PlanFila | null> {
  const { data, error } = await supabase
    .from('planes')
    .select('vitrina_id, plan, elegido_en, prueba_hasta, pagado_hasta')
    .eq('vitrina_id', vitrinaId)
    .maybeSingle()
  falla(error)
  return (data as PlanFila | null) ?? null
}

/** Guarda el plan y manda el correo con los datos para pagar (los datos solo van en el correo). */
export async function elegirPlan(plan: PlanId): Promise<{ correo: 'enviado' | 'no_enviado' }> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('sin_sesion')
  const r = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ plan }),
  })
  if (!r.ok) throw new Error('no_guardado')
  const j = (await r.json()) as { correo?: string }
  return { correo: j.correo === 'enviado' ? 'enviado' : 'no_enviado' }
}

export interface PlanAdmin {
  vitrina_id: string
  nombre: string
  slug: string
  correo: string | null
  plan: PlanId | null
  elegido_en: string | null
  prueba_hasta: string | null
  pagado_hasta: string | null
}

export async function adminPlanes(): Promise<PlanAdmin[]> {
  const { data, error } = await supabase.rpc('admin_planes')
  falla(error)
  return (data as PlanAdmin[] | null) ?? []
}

export async function registrarPago(vitrinaId: string): Promise<string> {
  const { data, error } = await supabase.rpc('registrar_pago', { p_vitrina: vitrinaId })
  falla(error)
  return data as string
}

/* ───────────── Link de afuera ───────────── */

/** Una sola vitrina por su link, para quien no tiene sesión. Viene sin WhatsApp ni dueña. */
export async function vitrinaDeAfuera(slug: string): Promise<{ negocio: Negocio; ofertas: Oferta[] } | null> {
  const { data, error } = await supabase.rpc('vitrina_de_afuera', { p_slug: slug.toLowerCase() })
  falla(error)
  if (!data) return null
  const d = data as { vitrina: Partial<VitrinaFila>; publicaciones: PublicacionFila[] }
  const fila = { ...d.vitrina, owner_id: '', whatsapp: '', visible: true, aprobada: true } as VitrinaFila
  const negocio = aNegocio(fila)
  return { negocio, ofertas: d.publicaciones.map((p) => aOferta(p, negocio.estilo)) }
}

/* ───────────── Soporte ───────────── */

export type TipoSoporte = 'icono' | 'problema' | 'idea' | 'otro'

/** Guarda el mensaje y le avisa por correo a la administración. */
export async function enviarSoporte(tipo: TipoSoporte, mensaje: string): Promise<void> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('sin_sesion')
  const r = await fetch('/api/soporte', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ tipo, mensaje }),
  })
  if (!r.ok) throw new Error('no_enviado')
}

export interface SoporteFila {
  id: string
  correo: string | null
  tipo: TipoSoporte
  mensaje: string
  estado: 'nuevo' | 'resuelto'
  creada_en: string
}

export async function listarSoporte(): Promise<SoporteFila[]> {
  const { data, error } = await supabase.from('soporte').select('id, correo, tipo, mensaje, estado, creada_en').order('creada_en', { ascending: false }).limit(50)
  falla(error)
  return data as SoporteFila[]
}

export async function marcarSoporte(id: string, estado: 'nuevo' | 'resuelto'): Promise<void> {
  const { error } = await supabase.from('soporte').update({ estado }).eq('id', id)
  falla(error)
}

/* ───────────── Pedidos por WhatsApp (anónimos) ───────────── */

/** Se llama al apretar «Pedir por WhatsApp». No guarda quién fue. Si falla, no importa: el WhatsApp igual se abre. */
export function registrarPedidoWhatsapp(vitrinaId: string, resumen: string, items: { id: string; cantidad: number }[] = []): void {
  void supabase.auth.getSession().then(({ data }) => {
    const token = data.session?.access_token
    if (!token) return
    return fetch('/api/pedido', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ vitrina: vitrinaId, resumen, items }),
    }).then(
      () => undefined,
      () => undefined,
    )
  })
}

export interface PedidoWhatsapp {
  id: string
  resumen: string
  creada_en: string
  estado: 'pendiente' | 'vendido' | 'no_concretado'
  items: { id: string; cantidad: number }[]
}

/** La dueña dice si el pedido se vendió (descuenta el stock) o no se concretó. */
export async function confirmarPedido(id: string, vendido: boolean): Promise<void> {
  const { error } = await supabase.rpc('confirmar_pedido', { p_pedido: id, p_vendido: vendido })
  falla(error)
}

export async function pedidosDeMiVitrina(vitrinaId: string): Promise<PedidoWhatsapp[]> {
  const { data, error } = await supabase.from('pedidos_whatsapp').select('id, resumen, creada_en, estado, items').eq('vitrina_id', vitrinaId).order('creada_en', { ascending: false }).limit(20)
  falla(error)
  return data as PedidoWhatsapp[]
}
