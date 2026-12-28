/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Si se define, todos los pedidos de la demo llegan a este número (ej. 56912345678). */
  readonly VITE_DEMO_WHATSAPP?: string
  /** WhatsApp de Barrio Vertical para el botón «Quiero mi vitrina» (ej. 56912345678). */
  readonly VITE_CONTACTO_WHATSAPP?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
