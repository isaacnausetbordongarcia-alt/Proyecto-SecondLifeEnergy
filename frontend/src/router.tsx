import { createBrowserRouter } from 'react-router-dom'
import { ROUTES } from './config/routes'
import ArticleImagesPage from './features/article-image/pages/ArticleImagesPage'
import LoginPage from './features/auth/pages/LoginPage'
import CatalogPage from './features/catalog/pages/CatalogPage'
import ContactPage from './features/contact/pages/ContactPage'
import ForumCategoriesPage from './features/forum-category/pages/ForumCategoriesPage'
import ForumPage from './features/forum/pages/ForumPage'
import HomePage from './features/home/pages/HomePage'
import InvitationPage from './features/invitation/pages/InvitationPage'
import KitComponentsPage from './features/kit-component/pages/KitComponentsPage'
import LibraryPage from './features/library/pages/LibraryPage'
import PermissionsPage from './features/permissions/pages/PermissionsPage'
import PlaceholderPage from './features/placeholder/pages/PlaceholderPage'
import RequestsPage from './features/requests/pages/RequestsPage'
import RolePermissionsPage from './features/role-permission/pages/RolePermissionsPage'
import RolesPage from './features/role/pages/RolesPage'
import SimulationsPage from './features/simulation/pages/SimulationsPage'
import SimulatorsPage from './features/simulators/pages/SimulatorsPage'
import StockMovementsPage from './features/stock-movement/pages/StockMovementsPage'
import TagsPage from './features/tag/pages/TagsPage'
import UserRolesPage from './features/user-role/pages/UserRolesPage'
import UsersPage from './features/users/pages/UsersPage'
import AdminLayout from './layouts/AdminLayout'
import PublicLayout from './layouts/PublicLayout'

export const router = createBrowserRouter([
    {
        element: <PublicLayout />,
        children: [
            { path: ROUTES.home, element: <HomePage /> },
            { path: ROUTES.catalog, element: <CatalogPage /> },
            { path: ROUTES.resources, element: <LibraryPage /> },
            { path: ROUTES.simulators, element: <SimulatorsPage /> },
            { path: ROUTES.forum, element: <ForumPage /> },
            { path: ROUTES.project, element: <ContactPage /> },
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
            // /admin index is handled by AdminLayout (first section the role can see)
            // Access management
            { path: 'users', element: <UsersPage /> },
            { path: 'roles', element: <RolesPage /> },
            { path: 'permissions', element: <PermissionsPage /> },
            { path: 'user-role', element: <UserRolesPage /> },
            { path: 'role-permissions', element: <RolePermissionsPage /> },
            { path: 'invitations', element: <InvitationPage /> },
            // Catalog
            { path: 'requests', element: <RequestsPage /> },
            { path: 'kit-components', element: <KitComponentsPage /> },
            { path: 'article-image', element: <ArticleImagesPage /> },
            { path: 'stock-movements', element: <StockMovementsPage /> },
            // Content
            { path: 'tags', element: <TagsPage /> },
            { path: 'simulations', element: <SimulationsPage /> },
            { path: 'forum-categories', element: <ForumCategoriesPage /> },
            { path: '*', element: <PlaceholderPage title="Página no encontrada" notFound /> },
        ],
    },
])
