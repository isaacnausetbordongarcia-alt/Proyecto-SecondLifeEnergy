import { Navigate } from 'react-router-dom'
import { ROUTES } from '../../../config/routes'
import AuthPage from './AuthPage'
import { useSession } from '../../../hooks/useSession'

/** Ruta /login: si ya hay sesión, lleva directamente a la administración. */
export default function LoginPage() {
    const session = useSession()
    if (session) return <Navigate to={ROUTES.admin} replace />
    return <AuthPage />
}
