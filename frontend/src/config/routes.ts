import type { SectionTone } from '../components/ui/sectionTheme'

// Rutas de la aplicación en un único sitio: el menú, el pie y el router las leen de aquí.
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

/** Menú principal de la cabecera. */
export const MAIN_NAV: NavLinkItem[] = [
    { to: ROUTES.home, label: 'Inicio' },
    { to: ROUTES.catalog, label: 'Catálogo' },
    { to: ROUTES.resources, label: 'Biblioteca de recursos' },
    { to: ROUTES.simulators, label: 'Simuladores' },
    { to: ROUTES.forum, label: 'Foro' },
    { to: ROUTES.project, label: 'Proyecto y contacto' },
]

/** Columnas de enlaces del pie de página. */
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

/** Color de cada sección (ver `components/ui/sectionTheme.ts`). Lo usan el menú, las tarjetas y las cabeceras. */
export const SECTION_TONE: Record<string, SectionTone> = {
    [ROUTES.home]: 'navy',
    [ROUTES.catalog]: 'green',
    [ROUTES.resources]: 'blue',
    [ROUTES.simulators]: 'amber',
    [ROUTES.forum]: 'navy',
    [ROUTES.project]: 'slate',
}
