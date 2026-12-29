import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import Cuenta from './pages/Cuenta'
import Entrar from './pages/Entrar'
import Inicio from './pages/Inicio'
import Vitrinear from './pages/Vitrinear'
import Admin from './pages/Admin'
import MiPerfil from './pages/MiPerfil'
import NegocioPage from './pages/Negocio'
import NotFound from './pages/NotFound'
import Panel from './pages/Panel'
import Privacidad from './pages/Privacidad'
import QuieroMiVitrina from './pages/QuieroMiVitrina'
import Root from './Root'
import Soporte from './pages/Soporte'
import './styles/global.css'

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/quiero-mi-vitrina', element: <QuieroMiVitrina /> },
      { path: '/como-vender', element: <Navigate to="/quiero-mi-vitrina" replace /> },
      { path: '/entrar', element: <Entrar /> },
      { path: '/panel', element: <Panel /> },
      { path: '/cuenta', element: <Cuenta /> },
      { path: '/perfil', element: <MiPerfil /> },
      { path: '/vitrinear', element: <Vitrinear /> },
      { path: '/admin', element: <Admin /> },
      { path: '/privacidad', element: <Privacidad /> },
      { path: '/soporte', element: <Soporte /> },
      { path: '/:slug', element: <NegocioPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
