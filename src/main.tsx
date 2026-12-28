import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import ComoVender from './pages/ComoVender'
import Home from './pages/Home'
import NegocioPage from './pages/Negocio'
import NotFound from './pages/NotFound'
import Panel from './pages/Panel'
import Root from './Root'
import './styles/global.css'

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/panel', element: <Panel /> },
      { path: '/como-vender', element: <ComoVender /> },
      // Sin login por ahora: /entrar vuelve al inicio
      { path: '/entrar', element: <Navigate to="/" replace /> },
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
