import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Footer } from '../components/Bits'
import { Cabecera } from '../components/Cabecera'
import ui from '../components/ui.module.css'
import {
  adminPlanes,
  listarSoporte,
  marcarSoporte,
  type SoporteFila,
  autorizarSolicitud,
  listarSolicitudes,
  PLANES_INFO,
  rechazarSolicitud,
  registrarPago,
  soyAdmin,
  type PlanAdmin,
  type SolicitudFila,
} from '../data/api'
import { useSesion } from '../lib/supabase'
import s from './Formulario.module.css'

const fecha = (iso: string) =>
  new Date(iso).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** Solicitudes de «Quiero mi vitrina». Solo la administración la ve. */
export default function Admin() {
  const sesion = useSesion()
  const [admin, setAdmin] = useState<boolean | undefined>(undefined)
  const [lista, setLista] = useState<SolicitudFila[] | null>(null)
  const [error, setError] = useState('')
  const [ocupada, setOcupada] = useState<string | null>(null)
  const [verTodas, setVerTodas] = useState(false)
  const [aviso, setAviso] = useState('')

  const cargar = () => listarSolicitudes().then(setLista, () => setError('No pudimos cargar las solicitudes. Prueba recargando.'))

  useEffect(() => {
    if (!sesion) return
    soyAdmin().then((ok) => {
      setAdmin(ok)
      if (ok) cargar()
    })
  }, [sesion])

  async function decidir(sol: SolicitudFila, autorizar: boolean) {
    if (!autorizar && !window.confirm(`¿Rechazar la solicitud de ${sol.nombre_negocio}?`)) return
    setOcupada(sol.id)
    setError('')
    setAviso('')
    try {
      if (autorizar) {
        const r = await autorizarSolicitud(sol.id)
        setAviso(
          r.correo === 'enviado'
            ? `Autorizada. Le mandamos el correo a ${sol.email}.`
            : `Autorizada, pero el correo a ${sol.email} no salió. Avísale por WhatsApp que ya puede entrar.`,
        )
      } else {
        await rechazarSolicitud(sol.id)
        setAviso(`Rechazaste la solicitud de ${sol.nombre_negocio}.`)
      }
      await cargar()
    } catch {
      setError('No se pudo guardar. Prueba de nuevo.')
    } finally {
      setOcupada(null)
    }
  }

  const nuevas = (lista ?? []).filter((x) => x.estado === 'nueva')
  const resto = (lista ?? []).filter((x) => x.estado !== 'nueva')

  return (
    <div className={ui.page} data-theme="plataforma">
      <Cabecera aqui="Solicitudes" />
      <main className={`${ui.wrap} ${s.main}`}>
        {sesion === null && (
          <p className={ui.hint}>
            <Link to="/entrar" className={s.link}>Entra</Link> para ver esta página.
          </p>
        )}
        {sesion && admin === false && <p className={ui.hint}>Esta página es solo para la administración de Barrio Vertical.</p>}
        {sesion && admin && (
          <>
            <h1 className={s.titulo}>Solicitudes de vitrina</h1>
            <p className={ui.hint} style={{ margin: 0, fontSize: 16 }}>
              Al autorizar, ese Gmail ya puede entrar y armar su vitrina, y le llega un correo avisándole. Su vitrina sale a la vista apenas la guarde. Las no autorizadas se borran a los 3 meses.
            </p>
            {error && <p className={s.error}>{error}</p>}
            {aviso && (
              <p className={s.ok} role="status">
                {aviso}
              </p>
            )}
            {lista === null && !error && <p className={ui.hint}>Cargando…</p>}
            {lista && nuevas.length === 0 && <p className={s.ok}>No hay solicitudes nuevas.</p>}
            <div className={s.solicitudes}>
              {nuevas.map((sol) => (
                <Tarjeta key={sol.id} sol={sol} ocupada={ocupada === sol.id} onDecidir={(a) => decidir(sol, a)} />
              ))}
            </div>
            {resto.length > 0 && (
              <>
                <button type="button" className={s.textoBtn} onClick={() => setVerTodas(!verTodas)} style={{ alignSelf: 'flex-start' }}>
                  {verTodas ? 'Ocultar las ya revisadas' : `Ver las ya revisadas (${resto.length})`}
                </button>
                {verTodas && (
                  <div className={s.solicitudes}>
                    {resto.map((sol) => (
                      <Tarjeta key={sol.id} sol={sol} ocupada={false} />
                    ))}
                  </div>
                )}
              </>
            )}
            <MensajesSoporte />
            <Planes />
          </>
        )}
        {sesion && admin === undefined && <p className={ui.hint}>Cargando…</p>}
      </main>
      <Footer />
    </div>
  )
}

function Tarjeta({ sol, ocupada, onDecidir }: { sol: SolicitudFila; ocupada: boolean; onDecidir?: (autorizar: boolean) => void }) {
  return (
    <article className={s.tarjeta} style={{ gap: 12 }}>
      <div className={s.resumenCabeza}>
        <h2 className={s.h2} style={{ marginRight: 'auto' }}>
          {sol.nombre_negocio}
        </h2>
        {sol.estado !== 'nueva' && (
          <span className={s.guardado} data-estado={sol.estado}>
            {sol.estado === 'aprobada' ? 'Autorizada' : 'Rechazada'}
          </span>
        )}
      </div>
      <dl className={s.datos}>
        <dt>Tipo</dt>
        <dd>{sol.tipo === 'servicio' ? 'Da un servicio' : 'Vende productos'}</dd>
        <dt>Qué ofrece</dt>
        <dd>{sol.que_ofrece || 'Sin detalle'}</dd>
        <dt>WhatsApp</dt>
        <dd>{sol.whatsapp}</dd>
        <dt>Instagram</dt>
        <dd>{sol.instagram || 'No puso'}</dd>
        <dt>Gmail</dt>
        <dd>{sol.email}</dd>
        <dt>Foto</dt>
        <dd>{sol.foto ? 'Subió una foto' : 'Sin foto'}</dd>
        <dt>Llegó</dt>
        <dd>{fecha(sol.creada_en)}</dd>
      </dl>
      {onDecidir && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className={ui.bigBtn} disabled={ocupada} onClick={() => onDecidir(true)}>
            {ocupada ? 'Guardando…' : 'Autorizar'}
          </button>
          <button type="button" className={ui.bigBtnOutline} disabled={ocupada} onClick={() => onDecidir(false)}>
            Rechazar
          </button>
        </div>
      )}
    </article>
  )
}

const fechaCorta = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

/** Plan y prueba de cada vitrina. «Registrar pago» suma el periodo del plan cuando llega la transferencia. */
function Planes() {
  const [planes, setPlanes] = useState<PlanAdmin[] | null>(null)
  const [error, setError] = useState('')
  const [ocupada, setOcupada] = useState<string | null>(null)

  useEffect(() => {
    adminPlanes().then(setPlanes, () => setError('No pudimos cargar los planes.'))
  }, [])

  async function pagar(p: PlanAdmin) {
    const plan = PLANES_INFO.find((x) => x.id === p.plan)
    if (!plan || !window.confirm(`¿Registrar el pago de ${plan.precio} (${plan.nombre}) de ${p.nombre}?`)) return
    setOcupada(p.vitrina_id)
    try {
      await registrarPago(p.vitrina_id)
      setPlanes(await adminPlanes())
    } catch {
      setError('No pudimos registrar el pago. Prueba de nuevo.')
    } finally {
      setOcupada(null)
    }
  }

  return (
    <>
      <h2 className={s.h2} style={{ marginTop: 24 }}>Planes de las vitrinas</h2>
      {error && <p className={s.error}>{error}</p>}
      {planes === null && !error && <p className={ui.hint}>Cargando…</p>}
      {planes && planes.length === 0 && <p className={ui.hint}>Todavía no hay vitrinas.</p>}
      <div className={s.solicitudes}>
        {(planes ?? []).map((p) => {
          const plan = PLANES_INFO.find((x) => x.id === p.plan)
          const enPrueba = p.prueba_hasta && new Date(p.prueba_hasta).getTime() > Date.now()
          return (
            <article key={p.vitrina_id} className={s.tarjeta}>
              <h3 className={s.h2} style={{ margin: 0 }}>{p.nombre}</h3>
              <dl className={s.datos}>
                <dt>Correo</dt>
                <dd>{p.correo ?? '—'}</dd>
                <dt>Plan</dt>
                <dd>{plan ? `${plan.nombre} · ${plan.precio}` : 'Sin elegir'}</dd>
                <dt>Prueba gratis</dt>
                <dd>{enPrueba ? `hasta el ${fechaCorta(p.prueba_hasta)}` : `terminó el ${fechaCorta(p.prueba_hasta)}`}</dd>
                <dt>Pagado hasta</dt>
                <dd>{fechaCorta(p.pagado_hasta)}</dd>
              </dl>
              <button type="button" className={ui.bigBtnOutline} disabled={!plan || ocupada === p.vitrina_id} onClick={() => pagar(p)} style={{ alignSelf: 'flex-start' }}>
                {ocupada === p.vitrina_id ? 'Guardando…' : 'Registrar pago'}
              </button>
            </article>
          )
        })}
      </div>
    </>
  )
}

const TIPO_SOPORTE: Record<SoporteFila['tipo'], string> = { icono: 'Pedir un ícono', problema: 'Algo no funciona', idea: 'Una idea', otro: 'Otra cosa' }

/** Lo que llega por «Ayuda y soporte». */
function MensajesSoporte() {
  const [lista, setLista] = useState<SoporteFila[] | null>(null)
  const [verResueltos, setVerResueltos] = useState(false)
  const cargar = () => listarSoporte().then(setLista, () => setLista([]))
  useEffect(() => {
    cargar()
  }, [])
  if (!lista) return null
  const nuevos = lista.filter((m) => m.estado === 'nuevo')
  const mostrar = verResueltos ? lista : nuevos
  return (
    <>
      <h2 className={s.h2} style={{ marginTop: 24 }}>Soporte {nuevos.length > 0 && `(${nuevos.length} nuevos)`}</h2>
      {mostrar.length === 0 && <p className={ui.hint}>No hay mensajes nuevos de soporte.</p>}
      <div className={s.solicitudes}>
        {mostrar.map((m) => (
          <article key={m.id} className={s.tarjeta}>
            <strong>{TIPO_SOPORTE[m.tipo]}</strong>
            <span className={ui.hint}>
              {m.correo ?? '—'} · {fechaCorta(m.creada_en)}
            </span>
            <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{m.mensaje}</p>
            <button
              type="button"
              className={ui.bigBtnOutline}
              style={{ alignSelf: 'flex-start' }}
              onClick={async () => {
                await marcarSoporte(m.id, m.estado === 'nuevo' ? 'resuelto' : 'nuevo').catch(() => undefined)
                cargar()
              }}
            >
              {m.estado === 'nuevo' ? 'Marcar resuelto' : 'Volver a nuevo'}
            </button>
          </article>
        ))}
      </div>
      {lista.length > nuevos.length && (
        <button type="button" className={s.textoBtn} onClick={() => setVerResueltos(!verResueltos)} style={{ alignSelf: 'flex-start' }}>
          {verResueltos ? 'Ocultar los resueltos' : `Ver los resueltos (${lista.length - nuevos.length})`}
        </button>
      )}
    </>
  )
}
