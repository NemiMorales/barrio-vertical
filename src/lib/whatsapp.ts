import { clp, primerNombre } from './format'

const DEMO_NUMBER = import.meta.env.VITE_DEMO_WHATSAPP

/** Link wa.me con el mensaje listo. En la demo, VITE_DEMO_WHATSAPP redirige todo a un número de prueba. */
export function waLink(numero: string, mensaje: string): string {
  const n = (DEMO_NUMBER || numero).replace(/\D/g, '')
  return `https://wa.me/${n}?text=${encodeURIComponent(mensaje)}`
}

export interface Comprador {
  nombre: string
  depto: string
  /** Escribe alguien de afuera del edificio (link público) */
  afuera?: boolean
}

function saludo(vendedor: string, c: Comprador): string {
  const quien = c.nombre.trim() ? `soy ${c.nombre.trim()}` : c.afuera ? 'vi tu vitrina' : 'soy tu vecino/a'
  const depto = c.depto.trim() ? ` del depto ${c.depto.trim()}` : ''
  return `Hola ${primerNombre(vendedor)}, ${quien}${depto}.`
}

export interface LineaPedido {
  nombre: string
  cantidad: number
  precio: number
}

export function mensajePedido(vendedor: string, c: Comprador, lineas: LineaPedido[]): string {
  if (lineas.length === 0) return `${saludo(vendedor, c)} ¿Qué tienes disponible hoy?`
  const lista = lineas.map((l) => `• ${l.cantidad} × ${l.nombre} (${clp(l.precio * l.cantidad)})`).join('\n')
  const total = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0)
  return `${saludo(vendedor, c)} Te pido por Barrio Vertical:\n${lista}\nTotal: ${clp(total)}\n¿Me confirmas?`
}

export function mensajeReserva(vendedor: string, c: Comprador, servicio: string, cuando: string): string {
  return `${saludo(vendedor, c)} Quiero reservar por Barrio Vertical:\n• ${servicio}\n• ${cuando}\n¿Te acomoda?`
}
