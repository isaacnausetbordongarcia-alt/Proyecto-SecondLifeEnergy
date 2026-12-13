import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import Icon, { type IconName } from './Icon'
import { SECTION_THEME, type SectionTone } from './sectionTheme'

interface Crumb {
    label: string
    to?: string
}

interface PageHeaderProps {
    title: string
    description?: string
    breadcrumb?: Crumb[]
    /** Icono de la sección (mismo que en las tarjetas del Inicio). */
    icon?: IconName
    /** Color de la sección (mismo que en el menú y en las tarjetas del Inicio). */
    tone?: SectionTone
}

/** Cabecera de las páginas interiores, teñida con el color de su sección para orientarse de un vistazo. */
export default function PageHeader({ title, description, breadcrumb = [], icon, tone = 'blue' }: PageHeaderProps) {
    const theme = SECTION_THEME[tone]

    return (
        <header className={`relative flex flex-col gap-4 overflow-hidden rounded-lg border py-6 pr-5 pl-7 sm:pr-8 sm:pl-10 lg:gap-5 lg:py-8 lg:pr-10 lg:pl-12 ${theme.panel}`}>
            <span className={`absolute inset-y-0 left-0 w-1.5 ${theme.bar}`} aria-hidden="true" />

            {breadcrumb.length > 0 && (
                <nav aria-label="Migas de pan">
                    <ol className="flex items-center gap-2 text-xs leading-5 text-ink-soft">
                        {breadcrumb.map((crumb, index) => (
                            <Fragment key={crumb.label}>
                                {index > 0 && (
                                    <li aria-hidden="true">
                                        <Icon name="chevron" size={12} className="-rotate-90" />
                                    </li>
                                )}
                                <li>
                                    {crumb.to ? (
                                        <Link to={crumb.to} className="hover:text-ink hover:underline">
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <span aria-current="page" className={`font-semibold ${theme.text}`}>
                                            {crumb.label}
                                        </span>
                                    )}
                                </li>
                            </Fragment>
                        ))}
                    </ol>
                </nav>
            )}

            <div className="flex items-center gap-4">
                {icon && (
                    <span className={`flex size-11 shrink-0 items-center justify-center rounded-md lg:size-12 ${theme.icon}`} aria-hidden="true">
                        <Icon name={icon} size={24} strokeWidth={1.6} />
                    </span>
                )}
                <h1 className="font-display text-3xl leading-10 font-semibold text-ink lg:text-5xl lg:leading-[1.15]">{title}</h1>
            </div>
            {description && <p className="max-w-2xl text-base leading-7 text-ink-soft">{description}</p>}
        </header>
    )
}
