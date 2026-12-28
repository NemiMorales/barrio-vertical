/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Si se define, todos los pedidos llegan a este número (ej. 56912345678). Solo para pruebas. */
  readonly VITE_DEMO_WHATSAPP?: string
  /** WhatsApp de Barrio Vertical para consultas (ej. 56912345678). */
  readonly VITE_CONTACTO_WHATSAPP?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
