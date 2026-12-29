// Mensajes de «Ayuda y soporte»: se guardan en la base y le llegan por correo a la administración.
// El correo de destino vive solo en la variable SOPORTE_PARA de Vercel.
import { enviarCorreo, escapar, plantilla, SITIO, supabase, tokenDe } from './_comun.js'

const TIPOS = { icono: 'Pedir un ícono', problema: 'Algo no funciona', idea: 'Una idea', otro: 'Otra cosa' }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' })
  const token = tokenDe(req)
  const tipo = req.body?.tipo
  const mensaje = String(req.body?.mensaje ?? '').trim()
  if (!token) return res.status(401).json({ error: 'sin_sesion' })
  if (!TIPOS[tipo] || mensaje.length < 3 || mensaje.length > 2000) return res.status(400).json({ error: 'datos' })

  const r = await supabase('/rest/v1/rpc/enviar_soporte', token, { method: 'POST', body: JSON.stringify({ p_tipo: tipo, p_mensaje: mensaje }) })
  if (!r.ok) return res.status(r.status === 401 ? 401 : 400).json({ error: 'no_guardado' })

  const para = process.env.SOPORTE_PARA
  let enviado = false
  if (para) {
    const yo = await supabase('/auth/v1/user', token)
    const correo = yo.ok ? yo.datos?.email : '—'
    const cuerpo = `<p style="margin:0 0 14px">Llegó un mensaje nuevo a soporte: <strong>${TIPOS[tipo]}</strong>.</p>
<p style="margin:0 0 6px"><strong>De:</strong> ${escapar(correo)}</p>
<p style="margin:0 0 22px;padding:12px 14px;background:#f4f1e8;border-radius:10px;white-space:pre-line">${escapar(mensaje)}</p>`
    enviado = await enviarCorreo({
      para,
      asunto: `Soporte: ${TIPOS[tipo]}`,
      html: plantilla('Soporte', cuerpo, { url: `${SITIO}/admin`, texto: 'Ver en Solicitudes' }).replace(
        'porque tienes una vitrina en',
        'porque administras',
      ),
      clave: `soporte-${r.datos}`,
    })
  }
  return res.status(200).json({ guardado: true, correo: enviado ? 'enviado' : 'no_enviado' })
}
