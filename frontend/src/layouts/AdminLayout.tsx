import { useEffect, useRef } from 'react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import AccessDenied from '../components/admin/AccessDenied'
import Logo from '../components/layout/Logo'
import Icon from '../components/ui/Icon'
import Notice from '../components/ui/Notice'
import { ADMIN_NAV, ROUTES } from '../config/routes'
import { PermissionsContext, useLoadPermissions } from '../hooks/usePermissions'
import { useSession } from '../hooks/useSession'
import { clearSession } from '../services/session'

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action ${
        isActive ? 'bg-info-soft font-semibold text-action' : 'text-ink-soft hover:bg-page hover:text-ink'
    }`

const ROLE_LABELS: Record<string, string> = {
    ADMIN: 'Administración',
    TEACHER: 'Docente',
    CLIENT: 'Cliente',
    GUEST: 'Invitado',
    STUDENT: 'Alumnado',
    EXAMINATOR: 'Soporte técnico',
}

/**
 * Requires a session, loads the user's permissions and shows only the sections the role can read
 * (`<resource>:read`).
 */
export default function AdminLayout() {
    const session = useSession()
    const permissions = useLoadPermissions(session?.token)
    const { pathname } = useLocation()
    const navRef = useRef<HTMLElement>(null)

    // On mobile the menu scrolls horizontally: keep the current section in view.
    useEffect(() => {
        navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
    }, [pathname, permissions.status])

    if (!session) return <Navigate to={ROUTES.login} replace />

    const nav = ADMIN_NAV
        .map(group => ({ ...group, links: group.links.filter(link => permissions.can(`${link.resource}:read`)) }))
        .filter(group => group.links.length > 0)
    const firstLink = nav[0]?.links[0]
    const section = pathname.slice(ROUTES.admin.length).split('/')[1] ?? ''
    const current = ADMIN_NAV.flatMap(group => group.links).find(link => link.path === section)
    const roles = permissions.user?.roles.map(role => ROLE_LABELS[role] ?? role).join(' · ')

    function content() {
        if (permissions.status === 'loading') {
            return <p role="status" className="py-12 text-center text-sm text-ink-soft">Comprobando sus permisos…</p>
        }
        // /admin with no section: go to the first one the user can see.
        if (!section) return firstLink ? <Navigate to={firstLink.path} replace /> : <AccessDenied />
        if (current && !permissions.can(`${current.resource}:read`)) return <AccessDenied fallback={firstLink} />
        return <Outlet />
    }

    return (
        <PermissionsContext.Provider value={permissions}>
            <div className="min-h-screen bg-page font-sans text-ink">
                <header className="border-b border-line bg-surface">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                        <Logo />
                        <div className="flex items-center gap-3">
                            <span className="hidden items-center gap-2 rounded-full bg-page py-1 pr-3 pl-1 text-sm sm:flex">
                                <span className="flex size-7 items-center justify-center rounded-full bg-action text-xs font-semibold text-white uppercase" aria-hidden="true">
                                    {session.username.charAt(0)}
                                </span>
                                <span className="flex flex-col leading-tight">
                                    {session.username}
                                    {roles && <span className="text-xs text-ink-soft">{roles}</span>}
                                </span>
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
                </header>

                <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8 lg:py-8">
                    <nav ref={navRef} aria-label="Administración" className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:px-0">
                        <div className="flex gap-6 lg:sticky lg:top-6 lg:flex-col">
                            {nav.map(group => (
                                <div key={group.title} className="flex shrink-0 flex-col gap-1">
                                    <p className="px-3 text-xs font-semibold tracking-[0.12em] text-ink-soft uppercase">{group.title}</p>
                                    <ul className="flex gap-1 lg:flex-col">
                                        {group.links.map(({ path, label }) => (
                                            <li key={path}>
                                                <NavLink to={path} className={linkClass}>{label}</NavLink>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </nav>

                    <main className="flex min-w-0 flex-col gap-6">
                        {permissions.status === 'unknown' && (
                            <Notice title="No se han podido comprobar sus permisos">
                                Se muestran todas las secciones. El servidor seguirá rechazando las acciones que su rol no tenga permitidas.
                            </Notice>
                        )}
                        {content()}
                    </main>
                </div>
            </div>
        </PermissionsContext.Provider>
    )
}
