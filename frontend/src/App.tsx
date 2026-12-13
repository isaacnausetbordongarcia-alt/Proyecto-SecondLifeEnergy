import { RouterProvider } from 'react-router-dom'
import { router } from './router'

// El enrutado está en `router.tsx`; las plantillas en `layouts/` y cada página en `features/<dominio>/pages/`.
export default function App() {
    return <RouterProvider router={router} />
}
