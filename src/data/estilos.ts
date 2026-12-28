import type { Estilo, IlusKind } from './types'

export interface EstiloInfo {
  id: Estilo
  nombre: string
  /** Color del toldo: el de la tabla original */
  toldo: string
  /** Versión profunda para textos y botones con texto blanco (contraste AA) */
  primario: string
  suave: string
  fondo: string
  ilus: IlusKind
  ideal: string
}

export const ESTILOS: EstiloInfo[] = [
  { id: 'horno', nombre: 'Horno & Hogar', toldo: '#C85A32', primario: '#A8471F', suave: '#F6DED3', fondo: '#FDF8F5', ilus: 'pan', ideal: 'Comida casera, panadería, café' },
  { id: 'tierra', nombre: 'Tierra & Calma', toldo: '#8C7A6B', primario: '#6E5E50', suave: '#EAE3DC', fondo: '#F9F7F4', ilus: 'ovillo', ideal: 'Tejidos, deco, ropa, bazar' },
  { id: 'botanica', nombre: 'Botánica', toldo: '#5B7A5E', primario: '#4A6A4D', suave: '#DFE9DF', fondo: '#F4F7F4', ilus: 'planta', ideal: 'Plantas, cosmética natural, mascotas' },
  { id: 'glow', nombre: 'Estudio & Glow', toldo: '#C46D7E', primario: '#9E4E5E', suave: '#F6DDE2', fondo: '#FDF6F7', ilus: 'esmalte', ideal: 'Uñas, belleza, regalos, papelería' },
  { id: 'pro', nombre: 'Confianza Pro', toldo: '#2B5B6C', primario: '#2B5B6C', suave: '#DBE7EC', fondo: '#F3F7F9', ilus: 'notebook', ideal: 'Servicios técnicos, clases, reparaciones' },
  { id: 'noche', nombre: 'Noche Gourmet', toldo: '#222222', primario: '#222222', suave: '#E6E4DF', fondo: '#F5F5F5', ilus: 'tabla', ideal: 'Tablas, licores, barbería, electrónica' },
  { id: 'lavanda', nombre: 'Lavanda Suave', toldo: '#7A689C', primario: '#5E4D80', suave: '#E6E0F0', fondo: '#F7F5FA', ilus: 'cupcake', ideal: 'Terapias, bienestar, repostería dulce' },
  { id: 'sol', nombre: 'Sol de Barrio', toldo: '#D49A2A', primario: '#8A6110', suave: '#F7E6BF', fondo: '#FEFBF3', ilus: 'jugo', ideal: 'Bazar general, colaciones, jugos' },
]

export const estiloInfo = (id: Estilo) => ESTILOS.find((e) => e.id === id) ?? ESTILOS[0]

/** Íconos sugeridos según el estilo de la tienda (el primero es el del estilo). */
export const ICONOS_POR_ESTILO: Record<Estilo, IlusKind[]> = {
  horno: ['pan', 'empanada', 'sopaipilla', 'papas', 'cupcake'],
  tierra: ['ovillo', 'vela', 'regalo', 'bolsa'],
  botanica: ['planta', 'limpieza', 'vela'],
  glow: ['esmalte', 'regalo', 'vela'],
  pro: ['notebook', 'termo', 'cargador', 'pila', 'limpieza'],
  noche: ['tabla', 'bebida', 'regalo'],
  lavanda: ['cupcake', 'tarot', 'vela'],
  sol: ['jugo', 'bebida', 'papas', 'helado', 'pila'],
}

/** Íconos que sirven para cualquier tienda. */
export const ICONOS_GENERICOS: IlusKind[] = ['bolsa', 'regalo', 'bebida', 'pan', 'helado', 'cargador', 'bici', 'casa']

export const NOMBRE_ICONO: Record<IlusKind, string> = {
  papas: 'Papas fritas', bebida: 'Bebida', vela: 'Vela', pila: 'Pila', cargador: 'Cargador', notebook: 'Notebook',
  termo: 'Termo', tarot: 'Tarot', limpieza: 'Limpieza', bolsa: 'Bolsa de compras', empanada: 'Empanada',
  sopaipilla: 'Sopaipilla', bici: 'Bicicleta', regalo: 'Regalo', casa: 'Casa', helado: 'Helado', pan: 'Pan',
  planta: 'Planta', esmalte: 'Esmalte', ovillo: 'Ovillo', cupcake: 'Cupcake', jugo: 'Jugo', tabla: 'Tabla',
}

/** Categorías de la identidad v3. El estilo sugerido se propone al elegirla en el panel. */
export const CATEGORIAS: { id: string; nombre: string; estiloSugerido: Estilo }[] = [
  { id: 'comida', nombre: 'Comida', estiloSugerido: 'horno' },
  { id: 'almacen', nombre: 'Almacén y bazar', estiloSugerido: 'sol' },
  { id: 'hogar', nombre: 'Hogar y deco', estiloSugerido: 'tierra' },
  { id: 'belleza', nombre: 'Belleza', estiloSugerido: 'glow' },
  { id: 'plantas', nombre: 'Plantas', estiloSugerido: 'botanica' },
  { id: 'servicios', nombre: 'Servicios', estiloSugerido: 'pro' },
  { id: 'bienestar', nombre: 'Bienestar', estiloSugerido: 'lavanda' },
]
