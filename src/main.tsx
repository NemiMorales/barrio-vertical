import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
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
