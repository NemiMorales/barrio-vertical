import type { Horario, Oferta } from '../data/types'

export const DIAS_CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
export const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** ¿Está abierta la franja ahora? Soporta franjas que cruzan la medianoche (20:00 a 00:00). */
export function enVentana(h: Horario, now: Date): boolean {
  const dia = now.getDay()
  const min = now.getHours() * 60 + now.getMinutes()
  const a = toMin(h.desde)
  const b = toMin(h.hasta)
  if (a < b) return h.dias.includes(dia) && min >= a && min < b
  // cruza medianoche: abre el día listado y sigue hasta "b" del día siguiente
  return (h.dias.includes(dia) && min >= a) || (h.dias.includes((dia + 6) % 7) && min < b)
}

/** Próximo inicio de la franja a partir de ahora. */
export function proximaApertura(h: Horario, now: Date): Date | null {
  const a = toMin(h.desde)
  for (let i = 0; i < 8; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    d.setHours(Math.floor(a / 60), a % 60, 0, 0)
    if (h.dias.includes(d.getDay()) && d > now) return d
  }
  return null
}

export function describirHorario(h: Horario): string {
  const dias =
    h.dias.length === 7
      ? 'Todos los días'
      : h.dias.length === 5 && [1, 2, 3, 4, 5].every((d) => h.dias.includes(d))
        ? 'Lun a vie'
        : h.dias.map((d) => DIAS_CORTOS[d]).join(' y ')
  return `${dias.charAt(0).toUpperCase()}${dias.slice(1)} · ${h.desde} a ${h.hasta}`
}

function cuando(fecha: Date, now: Date): string {
  const hoy = new Date(now)
  hoy.setHours(0, 0, 0, 0)
  const f = new Date(fecha)
  f.setHours(0, 0, 0, 0)
  const diff = Math.round((f.getTime() - hoy.getTime()) / 86400000)
  const hora = fecha.toTimeString().slice(0, 5)
  if (diff === 0) return `Hoy ${hora}`
  if (diff === 1) return `Mañana ${hora}`
  return `${DIAS_CORTOS[fecha.getDay()].replace(/^./, (c) => c.toUpperCase())} ${hora}`
}

export type EstadoVisible = {
  key: 'disponible' | 'agotado_hoy' | 'agotado' | 'fuera'
  label: string
  puedePedir: boolean
}

/** Lo que ve el vecino, combinando el estado que puso el vendedor con el horario. */
export function estadoVisible(o: Oferta, now: Date): EstadoVisible {
  if (o.estado === 'agotado' || o.stock === 0) return { key: 'agotado', label: 'No hay por ahora', puedePedir: false }
  if (o.modo === 'horario' && o.horario && !enVentana(o.horario, now)) {
    const prox = proximaApertura(o.horario, now)
    return { key: 'fuera', label: prox ? `Vuelve ${cuando(prox, now).toLowerCase()}` : 'Fuera de horario', puedePedir: false }
  }
  if (o.estado === 'agotado_hoy') return { key: 'agotado_hoy', label: 'Se acabó por hoy', puedePedir: false }
  const hasta = o.modo === 'horario' && o.horario ? ` · hasta ${o.horario.hasta}` : ''
  const quedan = o.stock != null && o.stock <= 5 ? ` · quedan ${o.stock}` : ''
  return { key: 'disponible', label: `Hay${hasta}${quedan}`, puedePedir: true }
}
