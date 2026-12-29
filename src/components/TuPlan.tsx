import { useEffect, useState } from 'react'
import ui from './ui.module.css'
import { elegirPlan, miPlan, PLANES_INFO, type PlanFila, type PlanId } from '../data/api'
import s from '../pages/Formulario.module.css'

const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })
const diasHasta = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000))

/** Prueba gratis y plan de la vitrina, en Mi cuenta. Los datos para pagar llegan solo por correo. */
export function TuPlan({ vitrinaId }: { vitrinaId: string }) {
  const [plan, setPlan] = useState<PlanFila | null | undefined>(undefined)
  const [elegido, setElegido] = useState<PlanId | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null)

  useEffect(() => {
    miPlan(vitrinaId).then(
      (p) => {
        setPlan(p)
        setElegido(p?.plan ?? null)
      },
      () => setPlan(null),
    )
  }, [vitrinaId])

  async function guardar() {
    if (!elegido) return
    setOcupado(true)
    setAviso(null)
    try {
      const r = await elegirPlan(elegido)
      setPlan(await miPlan(vitrinaId))
      setAviso({
        ok: true,
        texto:
          r.correo === 'enviado'
            ? 'Listo, guardamos tu plan. Te mandamos un correo con el detalle y los datos para pagar.'
            : 'Listo, guardamos tu plan. El correo no salió, pero te escribiremos con los datos para pagar.',
      })
    } catch {
      setAviso({ ok: false, texto: 'No pudimos guardar tu plan. Prueba de nuevo.' })
    } finally {
      setOcupado(false)
    }
  }

  if (plan === undefined) return <section className={s.tarjeta}><p className={ui.hint}>Cargando tu plan…</p></section>
  if (plan === null) return null

  const enPrueba = new Date(plan.prueba_hasta).getTime() > Date.now()
  const pagado = plan.pagado_hasta && new Date(plan.pagado_hasta).getTime() > Date.now()
  const dias = diasHasta(plan.prueba_hasta)
  const actual = PLANES_INFO.find((p) => p.id === plan.plan)

  return (
    <section className={s.tarjeta}>
      <h2 className={s.h2}>Tu plan</h2>
      {pagado ? (
        <p className={s.ok} style={{ margin: 0 }}>
          Plan {actual?.nombre} pagado hasta el {fecha(plan.pagado_hasta!)}.
        </p>
      ) : enPrueba ? (
        <div className={s.prueba}>
          <strong>
            Te {dias === 1 ? 'queda 1 día' : `quedan ${dias} días`} de prueba gratis
          </strong>
          <span>
            Hasta el {fecha(plan.prueba_hasta)} usas tu vitrina completa, sin pagar nada. Elige tu plan para seguir después.
          </span>
        </div>
      ) : (
        <p className={s.error} style={{ margin: 0 }}>
          Tu prueba gratis terminó el {fecha(plan.prueba_hasta)}. Elige tu plan y paga para seguir con tu vitrina.
        </p>
      )}
      <div className={s.planesElegir} role="radiogroup" aria-label="Elige tu plan">
        {PLANES_INFO.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={elegido === p.id} className={s.planOpcion} onClick={() => setElegido(p.id)}>
            <span>{p.nombre}</span>
            <strong>{p.precio}</strong>
            <span className={ui.hint}>{p.nota}</span>
          </button>
        ))}
      </div>
      {actual && <span className={ui.hint}>Tu plan actual: {actual.nombre}.</span>}
      {aviso && (
        <p className={aviso.ok ? s.ok : s.error} role="status" style={{ margin: 0 }}>
          {aviso.texto}
        </p>
      )}
      <button type="button" className={ui.bigBtn} onClick={guardar} disabled={!elegido || ocupado || elegido === plan.plan} style={{ alignSelf: 'flex-start' }}>
        {ocupado ? 'Guardando…' : plan.plan ? 'Cambiar mi plan' : 'Elegir este plan'}
      </button>
      <span className={ui.hint}>Los datos para pagar te llegan por correo. No se piden ni se muestran en la página.</span>
    </section>
  )
}
