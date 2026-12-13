import { Navigate, NavLink, Outlet } from 'react-router-dom'
import Logo from '../components/layout/Logo'
import Icon from '../components/ui/Icon'
import { ROUTES } from '../config/routes'
import { useSession } from '../hooks/useSession'
import { clearSession } from '../services/session'

const ADMIN_NAV = [
    { path: 'roles', label: 'Roles' },
    { path: 'permissions', label: 'Permisos' },
    { path: 'user-role', label: 'Usuarios y roles' },
    { path: 'role-permissions', label: 'Permisos por rol' },
    { path: 'kit-components', label: 'Componentes del kit' },
    { path: 'article-image', label: 'Imágenes' },
    { path: 'invitations', label: 'Invitaciones' },
    { path: 'stock-movements', label: 'Stock' },
] as const

/** Plantilla del área privada: exige sesión, muestra el usuario y el menú de administración. */
export default function AdminLayout() {
    const session = useSession()
    if (!session) return <Navigate to={ROUTES.login} replace />

    return (
        <div className="min-h-screen bg-page font-sans text-ink">
            <header className="border-b border-line bg-surface">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <Logo />
                    <div className="flex items-center gap-3">
                        <span className="hidden items-center gap-2 rounded-full bg-page py-1 pr-3 pl-1 text-sm sm:flex">
                            <span className="flex size-7 items-center justify-center rounded-full bg-action text-xs font-semibold text-white uppercase" aria-hidden="true">
                                {session.username.charAt(0)}
                            </span>
                            {session.username}
                        </span>
                        <button
                            type="button"
                            onClick={clearSession}
                            className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:border-action/40 hover:bg-info-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                        >
                            <Icon name="logout" size={18} />
                            Cerrar sesión
                        </button>
                    </div>
                </div>

                <nav aria-label="Administración" className="mx-auto max-w-6xl px-4 sm:px-6">
                    <ul className="-mb-px flex gap-1 overflow-x-auto">
                        {ADMIN_NAV.map(({ path, label }) => (
                            <li key={path} className="shrink-0">
                                <NavLink
                                    to={path}
                                    className={({ isActive }) =>
                                        `block border-b-2 px-3 py-3 text-sm whitespace-nowrap transition-colors ${isActive ? 'border-action font-semibold text-action' : 'border-transparent text-ink-soft hover:border-line hover:text-ink'}`
                                    }
                                >
                                    {label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
                <Outlet />
            </main>
        </div>
    )
}
