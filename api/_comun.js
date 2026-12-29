// Piezas compartidas de las funciones del servidor. El guion bajo hace que Vercel no lo publique como ruta.

export const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
const RESEND_KEY = process.env.RESEND_API_KEY
export const SITIO = 'https://barriovertical.cl'
const REMITENTE = 'Barrio Vertical <hola@barriovertical.cl>'

export const escapar = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/** Llama a Supabase con el token de quien usa la página: las reglas de la base deciden qué puede hacer. */
export async function supabase(ruta, token, init = {}) {
  const r = await fetch(`${SUPABASE_URL}${ruta}`, {
    ...init,
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  })
  const texto = await r.text()
  let datos = null
  try {
    datos = texto ? JSON.parse(texto) : null
  } catch {
    datos = texto
  }
  return { ok: r.ok, status: r.status, datos }
}

export const tokenDe = (req) => (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '')

/** Correo con la misma cara sobria del aviso de autorización. `cuerpo` ya viene en HTML escapado. */
export function plantilla(titulo, cuerpo, boton) {
  const btn = boton
    ? `<a href="${boton.url}" style="display:inline-block;background:#5c6b45;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 24px;border-radius:10px">${escapar(boton.texto)}</a>`
    : ''
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapar(titulo)}</title></head>
<body style="margin:0;background:#ffffff;font-family:Helvetica,Arial,sans-serif;color:#2d3128">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:0 0 18px;border-bottom:3px solid #5c6b45;font-family:Georgia,serif;font-size:18px;font-weight:bold;color:#3e4a2e">Barrio Vertical</td></tr>
<tr><td style="padding:22px 0 0;font-size:16px;line-height:1.6">
<p style="margin:0 0 14px">Hola,</p>
${cuerpo}
${btn}
<p style="margin:26px 0 0">Saludos,<br>Noemí, de Barrio Vertical</p>
</td></tr>
<tr><td style="padding:28px 0 0;font-size:12px;line-height:1.5;color:#8a8f82">Te llegó este correo porque tienes una vitrina en barriovertical.cl.</td></tr>
</table>
</td></tr></table>
</body></html>`
}

export async function enviarCorreo({ para, asunto, html, clave }) {
  if (!RESEND_KEY) return false
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': clave },
      body: JSON.stringify({ from: REMITENTE, to: [para], subject: asunto.replace(/\s+/g, ' ').trim(), html }),
    })
    return r.ok
  } catch {
    return false
  }
}
