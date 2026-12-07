import type { Oferta } from '../data/types'

export function clp(n: number): string {
  return '$' + Math.round(n).toLocaleString('es-CL')
}

export function precioTexto(o: Pick<Oferta, 'precio' | 'precioTipo' | 'unidad'>): string {
  if (o.precioTipo === 'a_convenir' || o.precio == null) return 'A convenir'
  const base = (o.precioTipo === 'desde' ? 'Desde ' : '') + clp(o.precio)
  return o.unidad ? `${base} / ${o.unidad}` : base
}

export function primerNombre(nombre: string): string {
  return nombre.trim().split(/\s+/)[0] ?? nombre
}
