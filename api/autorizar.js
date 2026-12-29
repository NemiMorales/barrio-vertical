// Autoriza una solicitud de «Quiero mi vitrina» y le avisa por correo a la persona.
// La autorización la hace la base con el token de quien aprieta el botón: si no es la administración, falla.
// La clave de Resend vive solo aquí, en el servidor (RESEND_API_KEY).

import { enviarCorreo, escapar, plantilla, SITIO, supabase, tokenDe } from './_comun.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' })
  const token = tokenDe(req)
  const id = req.body?.id
  if (!token) return res.status(401).json({ error: 'sin_sesion' })
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'id' })

  // 1. La base revisa que quien pide sea la administración y autoriza el correo
  const aut = await supabase('/rest/v1/rpc/autorizar_solicitud', token, { method: 'POST', body: JSON.stringify({ p_id: id }) })
  if (!aut.ok) return res.status(aut.status === 401 ? 401 : 403).json({ error: 'no_autorizado' })

  // 2. Datos de la solicitud (solo la administración puede leerlos)
  const sol = await supabase(`/rest/v1/solicitudes?id=eq.${id}&select=nombre_negocio,email`, token)
  const fila = Array.isArray(sol.datos) ? sol.datos[0] : null
  if (!fila) return res.status(200).json({ autorizada: true, correo: 'no_enviado' })

  // 3. Aviso por correo. Si falla, la autorización igual queda hecha.
  const cuerpo = `<p style="margin:0 0 14px">Ya puedes armar la vitrina de <strong>${escapar(fila.nombre_negocio)}</strong>. Apenas la guardes, tus vecinos la van a ver.</p>
<p style="margin:0 0 22px">Entra con tu cuenta de Google usando este correo: <strong>${escapar(fila.email)}</strong>. Con otra cuenta no vas a poder crearla.</p>`
  const enviado = await enviarCorreo({
    para: fila.email,
    asunto: `Ya puedes armar la vitrina de ${fila.nombre_negocio}`,
    html: plantilla('Tu vitrina está autorizada', cuerpo, { url: `${SITIO}/entrar`, texto: 'Armar mi vitrina' }).replace(
      'porque tienes una vitrina en',
      'porque pediste una vitrina en',
    ),
    clave: `autorizada-${id}`,
  })
  return res.status(200).json({ autorizada: true, correo: enviado ? 'enviado' : 'no_enviado' })
}
