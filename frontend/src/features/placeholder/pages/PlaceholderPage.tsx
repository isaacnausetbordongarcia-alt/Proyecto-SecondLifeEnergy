import { useLocation } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import { ButtonLink } from '../../../components/ui/Button'
import DetailSection from '../../../components/ui/DetailSection'
import Icon, { type IconName } from '../../../components/ui/Icon'
import RelatedLinks from '../../../components/ui/RelatedLinks'
import { SECTION_THEME, type SectionTone } from '../../../components/ui/sectionTheme'
import { ROUTES } from '../../../config/routes'

interface PlaceholderPageProps {
    title: string
    /** Qué contendrá la página cuando esté lista. */
    description?: string
    icon?: IconName
    /** Color de la sección (el mismo del menú y de las tarjetas del Inicio). */
    tone?: SectionTone
    /** Página de error 404 en lugar de "Próximamente". */
    notFound?: boolean
}

// Secciones que ya funcionan, para que el visitante no se quede sin salida.
const AVAILABLE = [
    { label: 'Explorar kits y componentes', section: 'Catálogo', to: ROUTES.catalog },
    { label: 'Consultar guías, PDF y vídeos', section: 'Biblioteca de recursos', to: ROUTES.resources },
]

/** Página provisional (secciones aún sin diseño) y página de "no encontrada". */
export default function PlaceholderPage({ title, description, icon = 'info', tone = 'slate', notFound = false }: PlaceholderPageProps) {
    const theme = SECTION_THEME[notFound ? 'navy' : tone]
    const { pathname } = useLocation()
    // En la administración no se ofrecen enlaces a la parte pública: sacarían al usuario del panel.
    const inAdmin = pathname.startsWith(ROUTES.admin)
    const links = inAdmin ? [] : AVAILABLE.filter(link => link.to !== pathname)

    return (
        <div className="flex flex-col gap-8">
            <section
                aria-labelledby="placeholder-title"
                className={`relative flex flex-col items-start gap-5 overflow-hidden rounded-lg border py-10 pr-5 pl-7 sm:pr-8 sm:pl-10 lg:py-12 lg:pr-12 lg:pl-14 ${theme.panel}`}
            >
                <span className={`absolute inset-y-0 left-0 w-1.5 ${theme.bar}`} aria-hidden="true" />

                {notFound ? (
                    <p
                        aria-hidden="true"
                        className="font-display text-6xl leading-none font-bold text-ink/30 lg:text-8xl"
                    >
                        404
                    </p>
                ) : (
                    <span className={`flex size-12 items-center justify-center rounded-md ${theme.icon}`} aria-hidden="true">
                        <Icon name={icon} size={26} strokeWidth={1.5} />
                    </span>
                )}

                <Badge>{notFound ? 'Error 404' : 'Próximamente'}</Badge>
                <h1 id="placeholder-title" className="font-display text-4xl leading-tight font-semibold text-ink lg:text-5xl">
                    {title}
                </h1>
                <p className="max-w-2xl text-base leading-7 text-ink-soft">
                    {notFound
                        ? 'La dirección solicitada no existe o ha cambiado. Puede volver al inicio o consultar las secciones disponibles.'
                        : (description ?? 'Esta sección se encuentra en preparación.')}
                </p>
                {!notFound && description && (
                    <p className="flex items-center gap-2 text-sm text-ink-soft">
                        <Icon name="info" size={16} className="text-action" /> Esta sección todavía está en desarrollo.
                    </p>
                )}

                <div className="flex flex-col gap-2 self-stretch sm:flex-row sm:gap-3 sm:self-start">
                    <ButtonLink to={ROUTES.home} className="w-full sm:w-auto">
                        Volver al inicio
                    </ButtonLink>
                    {!inAdmin && (
                        <ButtonLink to={ROUTES.catalog} variant="secondary" className="w-full sm:w-auto">
                            Explorar catálogo
                        </ButtonLink>
                    )}
                </div>
            </section>

            {links.length > 0 && (
                <div className="max-w-xl">
                    <DetailSection icon="arrow" title="Secciones disponibles">
                        <RelatedLinks links={links} />
                    </DetailSection>
                </div>
            )}
        </div>
    )
}
