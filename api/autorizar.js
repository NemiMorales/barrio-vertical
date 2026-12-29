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
  const franjas = ['#b4553b', '#fffdf9', '#b4553b', '#fffdf9', '#b4553b', '#fffdf9', '#b4553b', '#fffdf9']
    .map((c) => `<td style="background:${c};height:18px;width:12.5%"></td>`)
    .join('')
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>¡Tu vitrina está autorizada!</title></head>
<body style="margin:0;background:#f7f2e8;font-family:Helvetica,Arial,sans-serif;color:#2d3128">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f2e8;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffdf9;border-radius:20px;overflow:hidden">
<tr>${franjas}</tr>
<tr><td colspan="8" style="padding:28px 28px 8px">
<p style="margin:0 0 6px;font-size:13px;font-weight:bold;letter-spacing:.12em;text-transform:uppercase;color:#5c6b45">Barrio Vertical</p>
<h1 style="margin:0;font-family:Georgia,serif;font-size:28px;line-height:1.15;color:#3e4a2e">¡Tu vitrina está autorizada!</h1>
</td></tr>
<tr><td colspan="8" style="padding:12px 28px 4px;font-size:16px;line-height:1.55">
<p style="margin:0 0 14px">Ya puedes armar la vitrina de <strong>${n}</strong> en Barrio Vertical. Apenas la guardes, tus vecinos la van a ver.</p>
<p style="margin:0 0 18px">Entra con tu cuenta de Google usando este correo: <strong>${e}</strong>. Con otra cuenta no vas a poder crearla.</p>
</td></tr>
<tr><td colspan="8" style="padding:4px 28px 24px">
<a href="${SITIO}/entrar" style="display:inline-block;background:#b4553b;color:#fffdf9;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 26px;border-radius:999px">Armar mi vitrina</a>
</td></tr>
<tr><td colspan="8" style="padding:0 28px 26px;font-size:14px;line-height:1.5;color:#4d5345">
<p style="margin:0">Tienes 3 meses gratis por ser de los primeros negocios del edificio. Tu depto nunca aparece en la página: solo se ve tu WhatsApp para pedidos.</p>
</td></tr>
<tr><td colspan="8" style="background:#3e4a2e;padding:16px 28px;color:#e9e4d6;font-size:13px">
Barrio Vertical · un lugar para vitrinear sin salir de tu depto<br>
<a href="${SITIO}/privacidad" style="color:#f2c45a">Privacidad</a>
</td></tr>
</table>
</td></tr></table>
</body></html>`
}

function correoTexto(negocio, email) {
  return `¡Tu vitrina está autorizada!

Ya puedes armar la vitrina de ${negocio} en Barrio Vertical. Apenas la guardes, tus vecinos la van a ver.

Entra con tu cuenta de Google usando este correo: ${email}. Con otra cuenta no vas a poder crearla.

Armar mi vitrina: ${SITIO}/entrar

Barrio Vertical · un lugar para vitrinear sin salir de tu depto
Privacidad: ${SITIO}/privacidad`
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
        subject: '¡Tu vitrina está autorizada!',
        html: correoHtml(fila.nombre_negocio, fila.email),
        text: correoTexto(fila.nombre_negocio, fila.email),
      }),
    })
    return res.status(200).json({ autorizada: true, correo: r.ok ? 'enviado' : 'no_enviado' })
  } catch {
    return res.status(200).json({ autorizada: true, correo: 'no_enviado' })
  }
}
