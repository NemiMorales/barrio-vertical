// Datos de DEMO. Todo es ficticio: nombres, deptos y teléfonos inventados.
// Cuando un vecino acepte ser fundador, recién ahí se carga su info real (en Supabase).
import type { Aviso, Categoria, Condominio, Negocio, Oferta, Vecino } from './types'

export const condominios: Condominio[] = [
  { id: 'c1', nombre: 'Condominio Demo', codigoInvitacion: 'DEMO-2026' },
]

export const vecinos: Vecino[] = [
  { id: 'v1', condominioId: 'c1', depto: '803', nombre: 'Lucho' },
  { id: 'v2', condominioId: 'c1', depto: 'Local 2', nombre: 'Marta' },
  { id: 'v3', condominioId: 'c1', depto: '1107', nombre: 'Javiera' },
  { id: 'v4', condominioId: 'c1', depto: '1204', nombre: 'Noemi' },
  { id: 'v5', condominioId: 'c1', depto: '305', nombre: 'Pedro' },
  { id: 'v6', condominioId: 'c1', depto: '1410', nombre: 'Carmen' },
  { id: 'v7', condominioId: 'c1', depto: '702', nombre: 'Ámbar' },
  { id: 'v8', condominioId: 'c1', depto: '410', nombre: 'Rosa' },
  { id: 'v9', condominioId: 'c1', depto: '509', nombre: 'Tomás' },
  { id: 'v10', condominioId: 'c1', depto: '1203', nombre: 'Fernanda' },
]

export const categorias: Categoria[] = [
  { id: 'almacen', nombre: 'Almacén', ilus: 'bolsa', paleta: 'oliva' },
  { id: 'comida', nombre: 'Comida', ilus: 'papas', paleta: 'frambuesa' },
  { id: 'hogar', nombre: 'Hogar y deco', ilus: 'vela', paleta: 'frambuesa' },
  { id: 'servicios', nombre: 'Servicios', ilus: 'termo', paleta: 'cielo' },
  { id: 'tecnologia', nombre: 'Tecnología', ilus: 'notebook', paleta: 'cielo' },
  { id: 'bienestar', nombre: 'Bienestar', ilus: 'tarot', paleta: 'oliva' },
]

const WA = '56900000000'
const HASTA = '2027-06-30'

export const negocios: Negocio[] = [
  {
    id: 'n1', vecinoId: 'v1', categoriaId: 'comida', slug: 'dondeellucho', nombre: 'Donde el Lucho',
    tipo: 'venta', iniciales: 'DL', eslogan: 'Lo que necesitas, a un piso.',
    bajada: 'Bebidas, pilas, cargadores y papas fritas caseras los fines de semana.',
    descripcion: 'De todo un poco para el edificio. Si no lo tengo, pregunta y te lo consigo. Retiras en el depto o te lo bajo si estoy disponible.',
    ilus: 'papas', paleta: 'frambuesa', visibilidad: 'publico', whatsapp: WA,
    redes: { instagram: 'dondeellucho', tiktok: 'dondeellucho' }, activoHasta: HASTA,
  },
  {
    id: 'n2', vecinoId: 'v2', categoriaId: 'almacen', slug: 'minimarket', nombre: 'Minimarket 1er piso',
    tipo: 'venta', iniciales: 'MM', eslogan: 'El almacén de la esquina, adentro.',
    bajada: 'Pan, lácteos, abarrotes y lo que se te olvidó en el súper.',
    descripcion: 'Abierto todos los días. Pan amasado en la mañana.',
    ilus: 'bolsa', paleta: 'oliva', visibilidad: 'edificio', whatsapp: WA, redes: {}, activoHasta: HASTA,
  },
  {
    id: 'n3', vecinoId: 'v3', categoriaId: 'hogar', slug: 'velas-javi', nombre: 'Velas Javi',
    tipo: 'venta', iniciales: 'VJ', eslogan: 'Tu depto, oliendo rico.',
    bajada: 'Velas de soya hechas a mano, en frasco reutilizable.',
    descripcion: 'Hago las velas en mi depto con cera de soya y aromas suaves. Encargos para regalo con 3 días de anticipación.',
    ilus: 'vela', paleta: 'frambuesa', visibilidad: 'publico', whatsapp: WA,
    redes: { instagram: 'velasjavi' }, activoHasta: HASTA,
  },
  {
    id: 'n4', vecinoId: 'v4', categoriaId: 'tecnologia', slug: 'noemitech', nombre: 'Noemi · notebooks',
    tipo: 'servicio', iniciales: 'NM', eslogan: 'Tu notebook, como nuevo.',
    bajada: 'Me lo dejas en el depto. Primero diagnóstico, después decides.',
    descripcion: 'Limpieza interna, cambio de pasta térmica, cambio de piezas y optimización. Listo en 24 horas.',
    ilus: 'notebook', paleta: 'cielo', visibilidad: 'publico', whatsapp: WA,
    redes: { instagram: 'noemimorales.dev', web: 'https://noemimorales.dev' }, activoHasta: HASTA,
  },
  {
    id: 'n5', vecinoId: 'v5', categoriaId: 'servicios', slug: 'termos-pedro', nombre: 'Mantención de termos',
    tipo: 'servicio', iniciales: 'MT', eslogan: 'Agua caliente sin sustos.',
    bajada: 'Mantención y revisión de termos eléctricos a domicilio.',
    descripcion: 'Voy a tu depto, reviso ánodo, resistencia y válvula. Te explico todo antes de cambiar algo.',
    ilus: 'termo', paleta: 'cielo', visibilidad: 'edificio', whatsapp: WA, redes: {}, activoHasta: HASTA,
  },
  {
    id: 'n6', vecinoId: 'v6', categoriaId: 'servicios', slug: 'limpieza-carmen', nombre: 'Limpieza de deptos',
    tipo: 'servicio', iniciales: 'LC', eslogan: 'Llegas y está todo listo.',
    bajada: 'Limpieza por visita, con o sin productos.',
    descripcion: 'Trabajo en el edificio hace años. Limpieza general, profunda y de fin de arriendo.',
    ilus: 'limpieza', paleta: 'oliva', visibilidad: 'edificio', whatsapp: WA, redes: {}, activoHasta: HASTA,
  },
  {
    id: 'n7', vecinoId: 'v7', categoriaId: 'bienestar', slug: 'tarot-ambar', nombre: 'Tarot con Ámbar',
    tipo: 'servicio', iniciales: 'TA', eslogan: 'Una pausa para mirarte.',
    bajada: 'Lecturas de tarot presenciales en mi depto u online.',
    descripcion: 'Sesiones tranquilas, sin apuro. Puedes venir con una pregunta o sin ninguna.',
    ilus: 'tarot', paleta: 'frambuesa', visibilidad: 'publico', whatsapp: WA,
    redes: { instagram: 'tarotambar' }, activoHasta: HASTA,
  },
  {
    id: 'n8', vecinoId: 'v8', categoriaId: 'comida', slug: 'cocina-rosa', nombre: 'La cocina de Rosa',
    tipo: 'venta', iniciales: 'CR', eslogan: 'Hecho en casa, a dos pisos.',
    bajada: 'Sopaipillas en la semana y empanadas de pino los sábados.',
    descripcion: 'Cocino con receta de mi mamá. Avísame con tiempo si quieres por cantidad.',
    ilus: 'empanada', paleta: 'oliva', visibilidad: 'edificio', whatsapp: WA, redes: {}, activoHasta: HASTA,
  },
]

const FINDE = { dias: [5, 6], desde: '20:00', hasta: '00:00' }

export const ofertas: Oferta[] = [
  // Donde el Lucho
  { id: 'o1', negocioId: 'n1', tipo: 'producto', nombre: 'Papas fritas caseras', ilus: 'papas', precio: 2500, precioTipo: 'fijo', modo: 'horario', horario: FINDE, estado: 'disponible' },
  { id: 'o2', negocioId: 'n1', tipo: 'producto', nombre: 'Salchipapas', ilus: 'papas', precio: 3000, precioTipo: 'fijo', modo: 'horario', horario: FINDE, estado: 'agotado_hoy' },
  { id: 'o3', negocioId: 'n1', tipo: 'producto', nombre: 'Combo papas + bebida', ilus: 'papas', precio: 3500, precioTipo: 'fijo', modo: 'horario', horario: FINDE, estado: 'disponible', esPromo: true, promoNota: 'Solo viernes y sábado' },
  { id: 'o4', negocioId: 'n1', tipo: 'producto', nombre: 'Bebida 1,5 L', ilus: 'bebida', precio: 1800, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  { id: 'o5', negocioId: 'n1', tipo: 'producto', nombre: 'Pilas AA x4', ilus: 'pila', precio: 2500, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  { id: 'o6', negocioId: 'n1', tipo: 'producto', nombre: 'Cargador USB-C', ilus: 'cargador', precio: 5000, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  { id: 'o7', negocioId: 'n1', tipo: 'producto', nombre: 'Helado de agua', ilus: 'helado', precio: 700, precioTipo: 'fijo', modo: 'siempre', estado: 'agotado' },
  // Minimarket
  { id: 'o10', negocioId: 'n2', tipo: 'producto', nombre: 'Pan amasado (1/2 kg)', ilus: 'bolsa', precio: 1600, precioTipo: 'fijo', modo: 'horario', horario: { dias: [0, 1, 2, 3, 4, 5, 6], desde: '07:30', hasta: '11:00' }, estado: 'disponible' },
  { id: 'o11', negocioId: 'n2', tipo: 'producto', nombre: '2 bebidas 1,5 L', ilus: 'bebida', precio: 3000, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible', esPromo: true, promoNota: 'Hasta el domingo' },
  { id: 'o12', negocioId: 'n2', tipo: 'producto', nombre: 'Bebida 1,5 L', ilus: 'bebida', precio: 1700, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  { id: 'o13', negocioId: 'n2', tipo: 'producto', nombre: 'Pilas AAA x4', ilus: 'pila', precio: 2700, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  // Velas Javi
  { id: 'o20', negocioId: 'n3', tipo: 'producto', nombre: 'Vela lavanda 200 g', ilus: 'vela', precio: 8000, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  { id: 'o21', negocioId: 'n3', tipo: 'producto', nombre: 'Vela vainilla 200 g', ilus: 'vela', precio: 8000, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  { id: 'o22', negocioId: 'n3', tipo: 'producto', nombre: 'Set regalo x3 mini', ilus: 'regalo', precio: 12000, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible', esPromo: true, promoNota: 'Para Navidad' },
  { id: 'o23', negocioId: 'n3', tipo: 'producto', nombre: 'Vela eucalipto 200 g', ilus: 'vela', precio: 8000, precioTipo: 'fijo', modo: 'siempre', estado: 'agotado' },
  // Noemi (precios reales del servicio)
  { id: 'o30', negocioId: 'n4', tipo: 'servicio', nombre: 'Limpieza + pasta térmica', descripcion: 'Incluye diagnóstico de fallas · listo en 24 h', ilus: 'notebook', precio: 20000, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  { id: 'o31', negocioId: 'n4', tipo: 'servicio', nombre: 'Cambio de piezas', descripcion: 'Por pieza, más el repuesto', ilus: 'cargador', precio: 5000, precioTipo: 'fijo', unidad: 'pieza', modo: 'siempre', estado: 'disponible' },
  { id: 'o32', negocioId: 'n4', tipo: 'servicio', nombre: 'Notebook lento', descripcion: 'Optimización del sistema', ilus: 'notebook', precio: null, precioTipo: 'a_convenir', modo: 'siempre', estado: 'disponible' },
  // Termos
  { id: 'o40', negocioId: 'n5', tipo: 'servicio', nombre: 'Mantención de termo', descripcion: 'Revisión completa a domicilio', ilus: 'termo', precio: 25000, precioTipo: 'desde', modo: 'siempre', estado: 'disponible' },
  { id: 'o41', negocioId: 'n5', tipo: 'servicio', nombre: 'Diagnóstico', descripcion: 'Si no calienta o gotea', ilus: 'termo', precio: 10000, precioTipo: 'fijo', modo: 'siempre', estado: 'disponible' },
  // Limpieza
  { id: 'o50', negocioId: 'n6', tipo: 'servicio', nombre: 'Limpieza general', descripcion: 'Depto de 1 a 2 dormitorios', ilus: 'limpieza', precio: 30000, precioTipo: 'desde', unidad: 'visita', modo: 'siempre', estado: 'disponible' },
  { id: 'o51', negocioId: 'n6', tipo: 'servicio', nombre: 'Limpieza profunda', descripcion: 'Cocina, baños y vidrios', ilus: 'limpieza', precio: null, precioTipo: 'a_convenir', modo: 'siempre', estado: 'disponible' },
  // Tarot
  { id: 'o60', negocioId: 'n7', tipo: 'servicio', nombre: 'Lectura de tarot', descripcion: 'Sesión de 45 minutos', ilus: 'tarot', precio: 15000, precioTipo: 'fijo', unidad: 'sesión', modo: 'siempre', estado: 'disponible' },
  // Rosa
  { id: 'o70', negocioId: 'n8', tipo: 'producto', nombre: 'Sopaipillas', ilus: 'sopaipilla', precio: 300, precioTipo: 'fijo', unidad: 'unidad', modo: 'horario', horario: { dias: [1, 2, 3, 4, 5], desde: '18:00', hasta: '21:00' }, estado: 'agotado_hoy' },
  { id: 'o71', negocioId: 'n8', tipo: 'producto', nombre: 'Empanadas de pino', ilus: 'empanada', precio: 2000, precioTipo: 'fijo', unidad: 'unidad', modo: 'horario', horario: { dias: [6], desde: '12:00', hasta: '15:00' }, estado: 'disponible' },
]

export const avisos: Aviso[] = [
  { id: 'a1', vecinoId: 'v9', tipo: 'pulgas', titulo: 'Bicicleta aro 20', descripcion: 'Usada, frenos nuevos.', precio: 25000, ilus: 'bici', expiraEn: '2027-01-15' },
  { id: 'a2', vecinoId: 'v10', tipo: 'regalo', titulo: 'Coche de bebé', descripcion: 'Funciona bien, retirar en el depto.', precio: null, ilus: 'regalo', expiraEn: '2027-01-10' },
  { id: 'a3', vecinoId: 'v3', tipo: 'regalo', titulo: 'Frascos de vidrio', descripcion: 'Una bolsa con 12 frascos limpios.', precio: null, ilus: 'vela', expiraEn: '2027-01-05' },
]
