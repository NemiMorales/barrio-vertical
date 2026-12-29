// La dueña de una vitrina elige su plan. Se guarda en la base y le llega un correo con los datos para pagar.
// Los datos de pago viven solo en la variable DATOS_DEPOSITO de Vercel: nunca en la página ni en el código.
import { enviarCorreo, escapar, plantilla, SITIO, supabase, tokenDe } from './_comun.js'

const PLANES = {
  mensual: { nombre: 'Mensual', precio: '$2.500 al mes' },
  semestral: { nombre: 'Semestral', precio: '$13.500 cada 6 meses' },
  anual: { nombre: 'Anual', precio: '$25.500 al año' },
}

const fecha = (iso) => new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Santiago' })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'metodo' })
  const token = tokenDe(req)
  const plan = req.body?.plan
  if (!token) return res.status(401).json({ error: 'sin_sesion' })
  if (!PLANES[plan]) return res.status(400).json({ error: 'plan' })

  const r = await supabase('/rest/v1/rpc/elegir_plan', token, { method: 'POST', body: JSON.stringify({ p_plan: plan }) })
  if (!r.ok) return res.status(r.status === 401 ? 401 : 400).json({ error: 'no_guardado' })
  const { nombre, prueba_hasta } = r.datos

  const yo = await supabase('/auth/v1/user', token)
  const correo = yo.ok ? yo.datos?.email : null
  if (!correo) return res.status(200).json({ guardado: true, correo: 'no_enviado' })

  const p = PLANES[plan]
  const deposito = process.env.DATOS_DEPOSITO
  const pago = deposito
    ? `<p style="margin:0 0 8px">Cuando termine tu prueba, puedes pagar con una transferencia a:</p>
<p style="margin:0 0 14px;padding:12px 14px;background:#f4f1e8;border-radius:10px;white-space:pre-line">${escapar(deposito)}</p>
<p style="margin:0 0 22px">Cuando la recibamos, te confirmamos por correo.</p>`
    : `<p style="margin:0 0 22px">Antes de que termine tu prueba te escribimos con los datos para pagar.</p>`
  const cuerpo = `<p style="margin:0 0 14px">Quedaste con el plan <strong>${p.nombre}</strong> (${p.precio}) para <strong>${escapar(nombre)}</strong>.</p>
<p style="margin:0 0 14px">Tu prueba gratis sigue hasta el <strong>${fecha(prueba_hasta)}</strong>. Hasta esa fecha no pagas nada y tu vitrina funciona completa.</p>
${pago}`
  const enviado = await enviarCorreo({
    para: correo,
    asunto: `Tu plan ${p.nombre} para ${nombre}`,
    html: plantilla(`Tu plan ${p.nombre}`, cuerpo, { url: `${SITIO}/cuenta`, texto: 'Ver mi cuenta' }),
    clave: `plan-${plan}-${correo}-${new Date().toISOString().slice(0, 13)}`,
  })
  return res.status(200).json({ guardado: true, correo: enviado ? 'enviado' : 'no_enviado' })
}
