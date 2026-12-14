import type { SectionTone } from '../components/ui/sectionTheme'

// Single source of app routes: the menu, footer and router all read from here.
export const ROUTES = {
    home: '/',
    catalog: '/catalogo',
    resources: '/recursos',
    simulators: '/simuladores',
    forum: '/foro',
    project: '/proyecto',
    help: '/ayuda',
    privacy: '/privacidad',
    terms: '/terminos',
    cookies: '/cookies',
    login: '/login',
    admin: '/admin',
} as const

export interface NavLinkItem {
    to: string
    label: string
}

export const MAIN_NAV: NavLinkItem[] = [
    { to: ROUTES.home, label: 'Inicio' },
    { to: ROUTES.catalog, label: 'Catálogo' },
    { to: ROUTES.resources, label: 'Biblioteca de recursos' },
    { to: ROUTES.simulators, label: 'Simuladores' },
    { to: ROUTES.forum, label: 'Foro' },
    { to: ROUTES.project, label: 'Proyecto y contacto' },
]

export const FOOTER_NAV: { title: string; links: NavLinkItem[] }[] = [
    {
        title: 'Explorar',
        links: MAIN_NAV.slice(0, 4),
    },
    {
        title: 'Comunidad',
        links: [
            { to: ROUTES.forum, label: 'Foro' },
            { to: ROUTES.project, label: 'Proyecto y contacto' },
            { to: ROUTES.help, label: 'Ayuda' },
        ],
    },
    {
        title: 'Información legal',
        links: [
            { to: ROUTES.privacy, label: 'Privacidad' },
            { to: ROUTES.terms, label: 'Términos de uso' },
            { to: ROUTES.cookies, label: 'Cookies' },
        ],
    },
]

export const SECTION_TONE: Record<string, SectionTone> = {
    [ROUTES.home]: 'navy',
    [ROUTES.catalog]: 'green',
    [ROUTES.resources]: 'blue',
    [ROUTES.simulators]: 'amber',
    [ROUTES.forum]: 'navy',
    [ROUTES.project]: 'slate',
}

export interface AdminLink {
    /** Path relative to /admin. */
    path: string
    /** API resource; the section is shown if the user has `<resource>:read`. */
    resource: string
    label: string
}

export const ADMIN_NAV: { title: string; links: AdminLink[] }[] = [
    {
        title: 'Gestión de accesos',
        links: [
            { path: 'users', resource: 'user', label: 'Usuarios' },
            { path: 'roles', resource: 'role', label: 'Roles' },
            { path: 'permissions', resource: 'permission', label: 'Permisos' },
            { path: 'user-role', resource: 'user-role', label: 'Usuarios y roles' },
            { path: 'role-permissions', resource: 'role-permission', label: 'Permisos por rol' },
            { path: 'invitations', resource: 'invitation', label: 'Invitaciones' },
        ],
    },
    {
        title: 'Catálogo',
        links: [
            { path: 'requests', resource: 'request', label: 'Solicitudes' },
            { path: 'kit-components', resource: 'kit-component', label: 'Componentes del kit' },
            { path: 'article-image', resource: 'article-image', label: 'Imágenes' },
            { path: 'stock-movements', resource: 'stock-movement', label: 'Movimientos de stock' },
        ],
    },
    {
        title: 'Contenido',
        links: [
            { path: 'tags', resource: 'tag', label: 'Etiquetas' },
            { path: 'simulations', resource: 'simulation', label: 'Simulaciones' },
            { path: 'forum-categories', resource: 'forum-category', label: 'Categorías del foro' },
        ],
    },
]
