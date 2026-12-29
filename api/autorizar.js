// Autoriza una solicitud de «Quiero mi vitrina» y le avisa por correo a la persona.
// La autorización la hace la base con el token de quien aprieta el botón: si no es la administración, falla.
// La clave de Resend vive solo aquí, en el servidor (RESEND_API_KEY).

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
const RESEND_KEY = process.env.RESEND_API_KEY
const SITIO = 'https://barriovertical.cl'
const REMITENTE = 'Barrio Vertical <hola@barriovertical.cl>'

const escapar = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

async function supabase(ruta, token, init = {}) {
  const r = await fetch(`${SUPABASE_URL}${ruta}`, {
    ...init,
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  })
  const texto = await r.text()
  return { ok: r.ok, status: r.status, datos: texto ? JSON.parse(texto) : null }
}

function correoHtml(negocio, email) {
  const n = escapar(negocio)
  const e = escapar(email)
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Tu vitrina está autorizada</title></head>
<body style="margin:0;background:#ffffff;font-family:Helvetica,Arial,sans-serif;color:#2d3128">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="padding:0 0 18px;border-bottom:3px solid #5c6b45;font-family:Georgia,serif;font-size:18px;font-weight:bold;color:#3e4a2e">Barrio Vertical</td></tr>
<tr><td style="padding:22px 0 0;font-size:16px;line-height:1.6">
<p style="margin:0 0 14px">Hola,</p>
<p style="margin:0 0 14px">Ya puedes armar la vitrina de <strong>${n}</strong>. Apenas la guardes, tus vecinos la van a ver.</p>
<p style="margin:0 0 22px">Entra con tu cuenta de Google usando este correo: <strong>${e}</strong>. Con otra cuenta no vas a poder crearla.</p>
<a href="${SITIO}/entrar" style="display:inline-block;background:#5c6b45;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 24px;border-radius:10px">Armar mi vitrina</a>
<p style="margin:26px 0 0">Saludos,<br>Noemí, de Barrio Vertical</p>
</td></tr>
<tr><td style="padding:28px 0 0;font-size:12px;line-height:1.5;color:#8a8f82">Te llegó este correo porque pediste una vitrina en barriovertical.cl.</td></tr>
</table>
</td></tr></table>
</body></html>`
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' })
  const token = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '')
  const id = req.body?.id
  if (!token) return res.status(401).json({ error: 'sin_sesion' })
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'id' })

  // 1. La base revisa que quien pide sea la administración y autoriza el correo
  const aut = await supabase('/rest/v1/rpc/autorizar_solicitud', token, { method: 'POST', body: JSON.stringify({ p_id: id }) })
  if (!aut.ok) return res.status(aut.status === 401 ? 401 : 403).json({ error: 'no_autorizado' })

  // 2. Datos de la solicitud (solo la administración puede leerlos)
  const sol = await supabase(`/rest/v1/solicitudes?id=eq.${id}&select=nombre_negocio,email`, token)
  const fila = Array.isArray(sol.datos) ? sol.datos[0] : null
  if (!fila || !RESEND_KEY) return res.status(200).json({ autorizada: true, correo: 'no_enviado' })

  // 3. Aviso por correo. Si falla, la autorización igual queda hecha.
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `autorizada-${id}` },
      body: JSON.stringify({
        from: REMITENTE,
        to: [fila.email],
        subject: `Ya puedes armar la vitrina de ${String(fila.nombre_negocio).replace(/\s+/g, " ").trim()}`,
        html: correoHtml(fila.nombre_negocio, fila.email),
      }),
    })
    return res.status(200).json({ autorizada: true, correo: r.ok ? 'enviado' : 'no_enviado' })
  } catch {
    return res.status(200).json({ autorizada: true, correo: 'no_enviado' })
  }
}
