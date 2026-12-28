import { createClient, type Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** true si la web tiene las variables de Supabase (en Vercel: Settings → Environment Variables). */
export const supabaseListo = Boolean(url && key)

export const supabase = createClient(url || 'https://sin-configurar.supabase.co', key || 'sin-configurar', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
})

/** URL pública de una foto guardada en el bucket "fotos". */
export function fotoPublica(path: string): string {
  return supabase.storage.from('fotos').getPublicUrl(path).data.publicUrl
}

/** Sesión actual: undefined mientras carga, null si no hay nadie dentro. */
export function useSesion(): Session | null | undefined {
  const [sesion, setSesion] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    let vivo = true
    supabase.auth.getSession().then(({ data }) => vivo && setSesion(data.session))
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSesion(s))
    return () => {
      vivo = false
      data.subscription.unsubscribe()
    }
  }, [])
  return sesion
}
