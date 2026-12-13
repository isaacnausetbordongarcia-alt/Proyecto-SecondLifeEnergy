import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ROUTES } from './config/routes'
import LoginPage from './features/auth/pages/LoginPage'
import CatalogPage from './features/catalog/pages/CatalogPage'
import HomePage from './features/home/pages/HomePage'
import InvitationPage from './features/invitation/pages/InvitationPage'
import LibraryPage from './features/library/pages/LibraryPage'
import PlaceholderPage from './features/placeholder/pages/PlaceholderPage'
import AdminLayout from './layouts/AdminLayout'
import PublicLayout from './layouts/PublicLayout'

// Mapa de rutas de la aplicación. Cada página nueva se registra aquí.
export const router = createBrowserRouter([
    {
        element: <PublicLayout />,
        children: [
            { path: ROUTES.home, element: <HomePage /> },
            { path: ROUTES.catalog, element: <CatalogPage /> },
            { path: ROUTES.resources, element: <LibraryPage /> },
            {
                path: ROUTES.simulators,
                element: <PlaceholderPage title="Simuladores" icon="cpu" tone="amber" description="Práctica de circuitos con CircuitJS1 (Falstad) y Wokwi en sus sitios externos." />,
            },
            {
                path: ROUTES.forum,
                element: <PlaceholderPage title="Foro" icon="chat" tone="navy" description="Preguntas y respuestas de la comunidad. Para abrir un hilo o responder se requerirá una cuenta invitada." />,
            },
            {
                path: ROUTES.project,
                element: <PlaceholderPage title="Proyecto y contacto" icon="clipboard" tone="slate" description="Información del proyecto Second Life Energy y un formulario para enviar consultas al equipo." />,
            },
            { path: ROUTES.help, element: <PlaceholderPage title="Ayuda" icon="info" description="Respuestas a las dudas más habituales sobre el uso de la plataforma." /> },
            { path: ROUTES.privacy, element: <PlaceholderPage title="Privacidad" icon="shield" description="Cómo se tratan los datos personales en Second Life Energy." /> },
            { path: ROUTES.terms, element: <PlaceholderPage title="Términos de uso" icon="file" description="Condiciones de uso de la plataforma y de sus contenidos." /> },
            { path: ROUTES.cookies, element: <PlaceholderPage title="Cookies" icon="info" description="Qué cookies utiliza la web y para qué sirven." /> },
            { path: ROUTES.login, element: <LoginPage /> },
            { path: '*', element: <PlaceholderPage title="Página no encontrada" notFound /> },
        ],
    },
    {
        path: ROUTES.admin,
        element: <AdminLayout />,
        children: [
            { index: true, element: <Navigate to="roles" replace /> },
            { path: 'roles', element: <PlaceholderPage title="Roles" /> },
            { path: 'permissions', element: <PlaceholderPage title="Permisos" /> },
            { path: 'user-role', element: <PlaceholderPage title="Usuarios y roles" /> },
            { path: 'role-permissions', element: <PlaceholderPage title="Permisos por rol" /> },
            { path: 'kit-components', element: <PlaceholderPage title="Componentes del kit" /> },
            { path: 'article-image', element: <PlaceholderPage title="Imágenes de artículos" /> },
            { path: 'invitations', element: <InvitationPage /> },
            { path: 'stock-movements', element: <PlaceholderPage title="Movimientos de stock" /> },
        ],
    },
])
