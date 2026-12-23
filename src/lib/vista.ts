import { useSearchParams } from 'react-router'
import type { Negocio, Visibilidad } from '../data/types'

/**
 * En la demo no hay login: `?vista=afuera` muestra la vitrina como la ve
 * alguien que no vive en el edificio. En la versión real sale de la sesión.
 */
export function useVistaAfuera(): boolean {
  const [params] = useSearchParams()
  return params.get('vista') === 'afuera'
}

/** Lo que el vendedor decide en el panel sobre quién ve qué. */
export interface AjustesVitrina {
  visibilidad: Visibilidad
  whatsappAfuera: boolean
}

export const ajustesKey = (negocioId: string) => `bv:ajustes:${negocioId}`

/** En la demo, lo elegido en el panel vive en localStorage y manda por sobre el seed. */
export function conAjustes(n: Negocio): Negocio {
  try {
    const raw = localStorage.getItem(ajustesKey(n.id))
    if (!raw) return n
    const a = JSON.parse(raw) as Partial<AjustesVitrina>
    return {
      ...n,
      visibilidad: a.visibilidad === 'edificio' || a.visibilidad === 'publico' ? a.visibilidad : n.visibilidad,
      whatsappAfuera: typeof a.whatsappAfuera === 'boolean' ? a.whatsappAfuera : n.whatsappAfuera,
    }
  } catch {
    return n
  }
}
