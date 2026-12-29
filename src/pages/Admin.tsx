import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Footer } from '../components/Bits'
import { Cabecera } from '../components/Cabecera'
import ui from '../components/ui.module.css'
import { autorizarSolicitud, listarSolicitudes, rechazarSolicitud, soyAdmin, type SolicitudFila } from '../data/api'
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
