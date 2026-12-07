// Capa de datos. Hoy lee del seed en memoria; mañana estas mismas funciones
// van a consultar Supabase y los componentes no se enteran del cambio.
import { avisos, categorias, condominios, negocios, ofertas, vecinos } from './seed'
import type { Aviso, Categoria, Condominio, Negocio, Oferta, Vecino } from './types'

const later = <T,>(value: T): Promise<T> => Promise.resolve(structuredClone(value))

export const CONDOMINIO_DEMO = 'c1'

export function getCondominio(id = CONDOMINIO_DEMO): Promise<Condominio | undefined> {
  return later(condominios.find((c) => c.id === id))
}

export function listCategorias(): Promise<Categoria[]> {
  return later(categorias)
}

export function listNegocios(): Promise<Negocio[]> {
  return later(negocios)
}

export function getNegocioBySlug(slug: string): Promise<Negocio | undefined> {
  return later(negocios.find((n) => n.slug === slug.toLowerCase()))
}

export function listOfertas(negocioId?: string): Promise<Oferta[]> {
  return later(negocioId ? ofertas.filter((o) => o.negocioId === negocioId) : ofertas)
}

export function listVecinos(): Promise<Vecino[]> {
  return later(vecinos)
}

export function getVecino(id: string): Promise<Vecino | undefined> {
  return later(vecinos.find((v) => v.id === id))
}

export function listAvisos(): Promise<Aviso[]> {
  return later(avisos)
}
