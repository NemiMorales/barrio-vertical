// Tipos con la misma forma que tendrán las tablas en Supabase.
// En la base irán en snake_case (codigo_invitacion); acá en camelCase.

/** Estilo visual de cada tienda (toldo, fondos, botones). La marca Barrio Vertical va aparte. */
export type Estilo = 'horno' | 'tierra' | 'botanica' | 'glow' | 'pro' | 'noche' | 'lavanda' | 'sol'
export type Visibilidad = 'edificio' | 'publico'
export type EstadoOferta = 'disponible' | 'agotado_hoy' | 'agotado'
export type PrecioTipo = 'fijo' | 'desde' | 'a_convenir'

export type IlusKind =
  | 'papas'
  | 'bebida'
  | 'vela'
  | 'pila'
  | 'cargador'
  | 'notebook'
  | 'termo'
  | 'tarot'
  | 'limpieza'
  | 'bolsa'
  | 'empanada'
  | 'sopaipilla'
  | 'bici'
  | 'regalo'
  | 'casa'
  | 'helado'
  | 'pan'
  | 'planta'
  | 'esmalte'
  | 'ovillo'
  | 'cupcake'
  | 'jugo'
  | 'tabla'

export interface Condominio {
  id: string
  nombre: string
  codigoInvitacion: string
}

export interface Vecino {
  id: string
  condominioId: string
  depto: string
  nombre: string
}

export interface Categoria {
  id: string
  nombre: string
  /** Estilo que sugerimos al crear una tienda de esta categoría */
  estiloSugerido: Estilo
}

export interface Redes {
  instagram?: string
  tiktok?: string
  facebook?: string
  web?: string
}

export interface Negocio {
  id: string
  vecinoId: string
  categoriaId: string
  slug: string
  nombre: string
  tipo: 'venta' | 'servicio'
  iniciales: string
  eslogan: string
  bajada: string
  descripcion: string
  /** Datos prácticos visibles en la fachada: retiro, pago, etc. */
  datos: string[]
  ilus: IlusKind
  /** Ícono elegido en vez de logo: si no hay, el letrero muestra las iniciales. */
  icono?: IlusKind | null
  estilo: Estilo
  visibilidad: Visibilidad
  whatsapp: string
  /** Con vitrina pública: si quien entra desde afuera ve el WhatsApp. Adentro del edificio siempre se ve. */
  whatsappAfuera: boolean
  redes: Redes
  activoHasta: string
  /** Días que atiende: 0 = domingo … 6 = sábado */
  dias: number[]
  horaDesde?: string
  horaHasta?: string
  atiendeFestivos: boolean
  /** Servicios: cómo se llama la cita (Entrega, Atención, Clase) y cuánto dura */
  atencionNombre?: string
  atencionMin?: number
  atencionNota?: string
}

export interface Horario {
  /** 0 = domingo … 6 = sábado */
  dias: number[]
  desde: string
  hasta: string
}

export interface Oferta {
  id: string
  negocioId: string
  tipo: 'producto' | 'servicio'
  nombre: string
  descripcion?: string
  ilus: IlusKind
  /** Foto subida por el vendedor; si no hay, se muestra el ícono */
  foto?: string
  precio: number | null
  precioTipo: PrecioTipo
  unidad?: string
  modo: 'siempre' | 'horario'
  horario?: Horario
  estado: EstadoOferta
  esPromo?: boolean
  promoNota?: string
  /** null o undefined: sin inventario */
  stock?: number | null
}

export interface Aviso {
  id: string
  vecinoId: string
  tipo: 'pulgas' | 'regalo'
  titulo: string
  descripcion: string
  precio: number | null
  ilus: IlusKind
  expiraEn: string
}
