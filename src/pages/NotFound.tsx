import { Link } from 'react-router'
import { Footer } from '../components/Bits'
import { Toldo } from '../components/Ilus'
import ui from '../components/ui.module.css'

export default function NotFound() {
  return (
    <div className={ui.page} data-theme="plataforma">
      <main className={ui.wrap} style={{ paddingTop: 40 }}>
        <div style={{ background: 'var(--paper)', borderRadius: 24, paddingTop: 14, overflow: 'hidden', maxWidth: 640, margin: '0 auto' }}>
          <div style={{ height: 84 }}>
            <Toldo color="#B4553B" />
          </div>
          <div style={{ padding: '24px 24px 28px', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            <span className={ui.eyebrow} style={{ color: 'var(--accion)' }}>
              Cerrado
            </span>
            <h1 className={ui.h2} style={{ fontSize: 34 }}>
              Esta vitrina no existe.
            </h1>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: 'var(--muted)' }}>
              Puede que el link esté mal escrito o que la tienda ya no esté publicada.
            </p>
            <Link to="/" className={ui.bigBtn}>
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
