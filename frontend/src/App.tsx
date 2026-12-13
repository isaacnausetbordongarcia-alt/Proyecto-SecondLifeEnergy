// src/App.tsx
import { useEffect, useState } from 'react'
import AuthPage from './features/auth/pages/AuthPage.tsx'
import InvitationPage from './features/invitation/pages/InvitationPage.tsx'
import ForumPage from './features/forum/pages/ForumPage.tsx'
import SimulatorsPage from './features/simulators/pages/SimulatorsPage.tsx'
import ContactPage from './features/contact/pages/ContactPage.tsx'
import SiteHeader from './components/layout/SiteHeader.tsx'
import SiteFooter from './components/layout/SiteFooter.tsx'
import { clearSession, getSession, SESSION_EVENT } from './services/session'

// Cuando tengas cada página, impórtala aquí y úsala en `pages`:
// import RolePermissionsPage from './features/role-permission/pages/RolePermissionsPage'

type PageId =
  | 'roles'
  | 'permissions'
  | 'user-role'
  | 'role-permissions'
  | 'kit-components'
  | 'article-image'
  | 'invitations'
  | 'stock-movements'
  | 'forum'
  | 'simulators'
  | 'contact'

// Secciones públicas con el layout del sitio (cabecera + pie), accesibles por hash
const PUBLIC_ROUTES = {
  foro: '#/foro',
  simuladores: '#/simuladores',
  proyecto: '#/proyecto',
} as const
type PublicRouteId = keyof typeof PUBLIC_ROUTES

const isPublicRoute = (id: string): id is PublicRouteId => id in PUBLIC_ROUTES
const routeFromHash = (): PublicRouteId | null =>
  (Object.keys(PUBLIC_ROUTES) as PublicRouteId[]).find(id => PUBLIC_ROUTES[id] === window.location.hash) ?? null

const NAV: { id: PageId; label: string }[] = [
  { id: 'roles', label: 'Roles' },
  { id: 'permissions', label: 'Permisos' },
  { id: 'user-role', label: 'Usuarios y roles' },
  { id: 'role-permissions', label: 'Permisos por rol' },
  { id: 'kit-components', label: 'Componentes del kit' },
  { id: 'article-image', label: 'Imágenes' },
  { id: 'invitations', label: 'Invitaciones' },
  { id: 'stock-movements', label: 'Stock' },
  { id: 'forum', label: 'Foro' },
  { id: 'simulators', label: 'Simuladores' },
  { id: 'contact', label: 'Proyecto y contacto' }
]

// Página provisional hasta que exista la real
function Placeholder({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-slate-600">Página pendiente de desarrollar.</p>
    </main>
  )
}

function App() {
  const [session, setSession] = useState(getSession)
  const [page, setPage] = useState<PageId>('roles')
  const [publicRoute, setPublicRoute] = useState<PublicRouteId | null>(routeFromHash)

  useEffect(() => {
    const syncHash = () => setPublicRoute(routeFromHash())
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [])

  const openPublic = (id: PublicRouteId) => { window.location.hash = PUBLIC_ROUTES[id] }
  const leavePublic = () => { window.location.hash = '' }
  // Destinos aún sin página (Inicio, Catálogo, Biblioteca...) vuelven al acceso/administración
  const navigatePublic = (id: string) => (isPublicRoute(id) ? openPublic(id) : leavePublic())

  useEffect(() => {
    const sync = () => setSession(getSession())
    window.addEventListener(SESSION_EVENT, sync)
    return () => window.removeEventListener(SESSION_EVENT, sync)
  }, [])

  useEffect(() => {
    if (!session) return
    const timeout = window.setTimeout(clearSession, Math.max(0, session.expiresAt - Date.now()))
    return () => window.clearTimeout(timeout)
  }, [session])

  // Las secciones públicas tienen su propio layout (cabecera + pie) y son de lectura pública
  if (publicRoute) {
    return (
      <div className="flex min-h-screen flex-col bg-sle-base text-sle-text">
        <SiteHeader
          activeId={publicRoute}
          session={session}
          onNavigate={navigatePublic}
          onLogin={leavePublic}
          onLogout={() => { clearSession(); leavePublic() }}
        />
        <div className="flex-1">
          {publicRoute === 'foro' && <ForumPage onLogin={leavePublic} />}
          {publicRoute === 'simuladores' && <SimulatorsPage onNavigate={navigatePublic} />}
          {publicRoute === 'proyecto' && <ContactPage onNavigate={navigatePublic} />}
        </div>
        <SiteFooter onNavigate={navigatePublic} />
      </div>
    )
  }

  if (!session) return <AuthPage />

  // Aquí sustituyes cada Placeholder por tu página real
  const pages: Record<PageId, React.ReactNode> = {
    'roles': <Placeholder title="Roles" />,
    'permissions': <Placeholder title="Permisos" />,
    'user-role': <Placeholder title="Usuarios y roles" />,
    'role-permissions': <Placeholder title="Permisos por rol" />,
    'kit-components': <Placeholder title="Componentes del kit" />,
    'article-image': <Placeholder title="Imágenes de artículos" />,
    'invitations': <InvitationPage />,
    'stock-movements': <Placeholder title="Movimientos de stock" />,
    'forum': null, // se renderiza arriba con su propio layout
    'simulators': null,
    'contact': null
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
        <span className="font-semibold text-sle-green-strong">Second Life Energy · {session.username}</span>
        <button
          type="button"
          onClick={clearSession}
          className="rounded border border-sle-blue px-4 py-2 text-sle-navy hover:bg-sle-base"
        >
          Cerrar sesión
        </button>
      </header>

      <nav aria-label="Administración" className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pt-6 sm:px-6">
        {NAV.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-current={page === id ? 'page' : undefined}
            onClick={() => (id === 'forum' ? openPublic('foro') : id === 'simulators' ? openPublic('simuladores') : id === 'contact' ? openPublic('proyecto') : setPage(id))}
            className={`rounded px-4 py-2 ${page === id ? 'bg-sle-blue-strong text-white' : 'bg-sle-base text-sle-navy hover:bg-sle-info-bg'}`}
          >
            {label}
          </button>
        ))}
      </nav>

      {pages[page]}
    </>
  )
}

export default App