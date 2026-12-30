// Cuando alguien aprieta «Pedir por WhatsApp»: se guarda el pedido (sin decir quién fue) y se le avisa por correo a la dueña.
// El correo de la dueña lo entrega la base solo con la clave del servidor (AVISOS_CLAVE), nunca al navegador.
import { enviarCorreo, escapar, plantilla, SITIO, supabase, tokenDe } from './_comun.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' })
  const token = tokenDe(req)
  const { vitrina, resumen, items } = req.body ?? {}
  if (!token) return res.status(401).json({ error: 'sin_sesion' })
  if (typeof vitrina !== 'string' || !/^[0-9a-f-]{36}$/i.test(vitrina)) return res.status(400).json({ error: 'vitrina' })

  const r = await supabase('/rest/v1/rpc/registrar_pedido_whatsapp', token, {
    method: 'POST',
    body: JSON.stringify({ p_vitrina: vitrina, p_resumen: String(resumen ?? '').slice(0, 500), p_items: Array.isArray(items) ? items.slice(0, 50) : [] }),
  })
  const pedido = r.ok ? r.datos : null
  const clave = process.env.AVISOS_CLAVE
  if (!pedido || !clave) return res.status(200).json({ guardado: Boolean(pedido), correo: 'no_enviado' })

  // Con la clave publicable, sin la sesión de quien compra: la base revisa la clave
  const a = await supabase('/rest/v1/rpc/aviso_pedido', process.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
    method: 'POST',
    body: JSON.stringify({ p_pedido: pedido, p_clave: clave }),
  })
  const aviso = a.ok ? a.datos : null
  if (!aviso?.correo) return res.status(200).json({ guardado: true, correo: 'no_enviado' })

  const cuerpo = `<p style="margin:0 0 14px">Alguien pasó por <strong>${escapar(aviso.nombre)}</strong> y apretó «Pedir por WhatsApp» con esto:</p>
<p style="margin:0 0 14px;padding:12px 14px;background:#f4f1e8;border-radius:10px">${escapar(aviso.resumen)}</p>
<p style="margin:0 0 22px">Revisa tu WhatsApp para ver su mensaje. Si se concreta, márcalo como vendido en tu panel y se descuenta del stock.</p>`
  const enviado = await enviarCorreo({
    para: aviso.correo,
    asunto: `Alguien pasó por ${aviso.nombre}`,
    html: plantilla('Pasaron por tu vitrina', cuerpo, { url: `${SITIO}/panel#pasaron`, texto: 'Ver en mi panel' }),
    clave: `pedido-${pedido}`,
  })
  return res.status(200).json({ guardado: true, correo: enviado ? 'enviado' : 'no_enviado' })
}
