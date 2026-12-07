import { Link } from 'react-router'
import { Footer } from '../components/Bits'
import { Ilus } from '../components/Ilus'
import ui from '../components/ui.module.css'

export default function NotFound() {
  return (
    <div className={ui.page} data-theme="plataforma">
      <div className={ui.heroWrap} style={{ paddingTop: 48 }}>
        <div className={ui.hero} style={{ alignItems: 'flex-start' }}>
          <span className={ui.eyebrow}>Ups</span>
          <h1 className={ui.display}>Esta vitrina no existe.</h1>
          <p className={ui.heroText}>Puede que el link esté mal escrito o que la tienda ya no esté publicada.</p>
          <Link to="/" className={ui.pillPrimary}>
            Ir al inicio <span aria-hidden="true">→</span>
          </Link>
          <span className={ui.heroArt}>
            <Ilus kind="casa" />
          </span>
        </div>
      </div>
      <Footer />
    </div>
  )
}
